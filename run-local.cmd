@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Install Node.js 24 LTS first. & pause & exit /b 1)
if not exist node_modules (
  call npm ci || goto :failed
)
call npm run build || goto :failed
node standalone-config.mjs local || goto :failed
call npx wrangler d1 migrations apply DB --config dist/server/wrangler.standalone.json --local --persist-to .wrangler/state || goto :failed
echo Open http://127.0.0.1:8787/
call npx wrangler dev --config dist/server/wrangler.standalone.json --local --persist-to .wrangler/state --ip 127.0.0.1 --port 8787
exit /b %errorlevel%
:failed
echo Setup failed. Check the error above.
pause
exit /b 1
