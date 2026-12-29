import { destroySession } from "../../lib/auth.js";
import { send, method, handleError } from "../../lib/http.js";

export default async function handler(req, res) {
  if (!method(req, res, ["POST"])) return;
  try {
    await destroySession(req, res, false);
    send(res, 200, { ok: true });
  } catch (err) { handleError(res, err); }
}
