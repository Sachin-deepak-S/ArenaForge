import { publicPage, errorPage } from '../lib/launch-pages';
import { feedbackAPI } from '../lib/feedback';
import { secureResponse, errorResponse } from '../lib/security';
import handler from "vinext/server/fetch-handler";
import { runWithConnectorBinding } from "../lib/connector-context";
import type { ConnectorBinding } from "../lib/connector-contract.mjs";

const worker = {
  async fetch(request: Request, env: Cloudflare.Env, ctx: ExecutionContext<{ CONNECTORS?: ConnectorBinding }>) {
    const url = new URL(request.url);
    if (url.protocol === 'http:' && url.hostname.endsWith('.workers.dev')) {
      url.protocol = 'https:';
      return Response.redirect(url.href, 308);
    }
    if (url.pathname === '/studio/') return Response.redirect(new URL('/studio' + url.search, url).href, 308);
    if (url.pathname === '/api/feedback') return secureResponse(request, await feedbackAPI(request, env));
    const page = publicPage(request);
    if (page) return secureResponse(request, page);
    let binding = ctx.props?.CONNECTORS;
    // Local preview emulates the same request-scoped capability. This branch and
    // the auxiliary service binding are absent from production builds.
    if (import.meta.env.DEV && !binding && env.CONNECTORS) {
      const preview = env.CONNECTORS;
      const expiresAt = Date.now() + 60_000;
      binding = {
        async getContext() {
          if (Date.now() >= expiresAt) return { status: "request_context_expired" };
          return preview.getContext?.() ?? { status: "binding_unavailable" };
        },
        async invoke(connectorId, actionName, args) {
          if (Date.now() >= expiresAt) {
            return { status: "request_context_expired", message: "This request has expired. Please try again." };
          }
          return preview.invoke(connectorId, actionName, args);
        },
      };
    }
    try {
      const result = await runWithConnectorBinding(binding, () => handler.fetch(request, env, ctx));
      if (result.status === 404 && ['GET','HEAD'].includes(request.method) && !url.pathname.startsWith('/api/') && (request.headers.get('accept')?.includes('text/html') || !url.pathname.split('/').at(-1)?.includes('.'))) {
        return secureResponse(request, errorPage(request,404));
      }
      return secureResponse(request, result);
    } catch (e) {
      return secureResponse(request,url.pathname.startsWith('/api/')?errorResponse(e):errorPage(request,503));
    }
  },
};

export default worker;
