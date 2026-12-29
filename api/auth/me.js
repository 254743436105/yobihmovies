import { getSession, publicUser } from "../../lib/auth.js";
import { send, method, handleError } from "../../lib/http.js";

export default async function handler(req, res) {
  if (!method(req, res, ["GET"])) return;
  try {
    const session = await getSession(req, false);
    send(res, 200, { ok: true, user: session ? publicUser(session) : null });
  } catch (err) { handleError(res, err); }
}
