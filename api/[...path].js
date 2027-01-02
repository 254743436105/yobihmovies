import claims from "../lib/handlers/claims.js";
import creators from "../lib/handlers/creators.js";
import proxy from "../lib/handlers/proxy.js";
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
import { fail } from "../lib/http.js";
const ROUTES = {
  "claims": claims,
  "creators": creators,
  "proxy": proxy,
  "bera": bera,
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
};
export default async function handler(req, res) {
  let route = String(req.query?.route || "");
  if (!route) {
    const parts = req.query?.path;
    route = Array.isArray(parts) ? parts.join("/") : String(parts || "");
  }
  route = decodeURIComponent(route).replace(/^\/+|\/+$/g, "");
  if (!route) {
    try { route = new URL(req.url, "http://x").pathname.replace(/^\/api\//, ""); } catch {}
  }
  if (route === "bera" || route.startsWith("bera/")) {
    return bera(req, res);
  }
  const fn = ROUTES[route];
  if (!fn) return fail(res, 404, "Not found.");
  return fn(req, res);
}
