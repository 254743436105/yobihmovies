// Single Vercel serverless function for the whole backend.
// Vercel Hobby allows max 12 functions per deployment, so all routes
// (/api/auth/login, /api/admin/overview, /api/proxy, ...) are dispatched
// here to handlers in lib/handlers/. URLs are unchanged for the frontend.
import claims from "../lib/handlers/claims.js";
import creators from "../lib/handlers/creators.js";
import proxy from "../lib/handlers/proxy.js";
import amodb, { downloadHandler as amodbDownload } from "../lib/handlers/amodb.js";
import bera from "../lib/handlers/bera.js";
import settings from "../lib/handlers/settings.js";
import adminAction from "../lib/handlers/admin-action.js";
import adminKeyStatus from "../lib/handlers/admin-key-status.js";
import adminLogin from "../lib/handlers/admin-login.js";
import adminLogout from "../lib/handlers/admin-logout.js";
import adminOverview from "../lib/handlers/admin-overview.js";
import authLogin from "../lib/handlers/auth-login.js";
import authLogout from "../lib/handlers/auth-logout.js";
import authMe from "../lib/handlers/auth-me.js";
import authRegister from "../lib/handlers/auth-register.js";
import { stkHandler, statusHandler, callbackHandler } from "../lib/handlers/payments.js";
import { fail } from "../lib/http.js";

const ROUTES = {
  "claims": claims,
  "creators": creators,
  "proxy": proxy,
  "amodb": amodb,
  "bera": bera,
  "amodb/download": amodbDownload,
  "settings": settings,
  "admin/action": adminAction,
  "admin/key-status": adminKeyStatus,
  "admin/login": adminLogin,
  "admin/logout": adminLogout,
  "admin/overview": adminOverview,
  "auth/login": authLogin,
  "auth/logout": authLogout,
  "auth/me": authMe,
  "auth/register": authRegister,
  "payments/stk": stkHandler,
  "payments/status": statusHandler,
  "payments/callback": callbackHandler,
};

export default async function handler(req, res) {
  // Two-segment routes (/api/auth/me, /api/admin/overview) arrive via the
  // vercel.json rewrite as ?route=auth/me, because a plain Vercel
  // [...path] function only matches ONE segment. Prefer that.
  let route = String(req.query?.route || "");
  if (!route) {
    const parts = req.query?.path;
    route = Array.isArray(parts) ? parts.join("/") : String(parts || "");
  }
  route = decodeURIComponent(route).replace(/^\/+|\/+$/g, "");
  if (!route) { // fallback if the platform does not fill req.query
    try { route = new URL(req.url, "http://x").pathname.replace(/^\/api\//, ""); } catch {}
  }
  const fn = ROUTES[route];
  if (!fn) return fail(res, 404, "Not found.");
  return fn(req, res);
}
