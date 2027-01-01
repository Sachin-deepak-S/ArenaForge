declare namespace Cloudflare {
  interface Env {
    DB?: D1Database;
    FEEDBACK_ADMIN_TOKEN?: string;
    BUCKET?: R2Bucket;
  }
}
