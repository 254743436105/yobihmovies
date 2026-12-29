import { query } from "../db.js";
import { send, fail, body, method, handleError, cleanText, isHttpUrl } from "../http.js";

// Local Creators: anyone can submit a film they own; it stays "pending"
// until the admin approves it. Only approved films are listed publicly.
export default async function handler(req, res) {
  if (!method(req, res, ["GET", "POST"])) return;
  try {
    if (req.method === "GET") {
      let rows;
      try { ({ rows } = await query(
        `select id, title, creator, genre, description, video_url as url, poster_url as poster, created_at
           from creator_movies where status = 'approved'
          order by created_at desc limit 200`
      )); } catch (err) {
        console.error(err);
        return send(res, 200, { ok: true, creators: [], backendWarning: String(err?.message || err) });
      }
      return send(res, 200, { ok: true, creators: rows });
    }
    const b = body(req);
    const title = cleanText(b.title, 160);
    const creator = cleanText(b.creator, 120);
    const url = cleanText(b.url, 1000);
    const poster = cleanText(b.poster, 1000);
    if (!title || !creator) return fail(res, 400, "Film title and creator name are required.");
    if (!isHttpUrl(url)) return fail(res, 400, "Add a direct MP4/WebM link or a YouTube link for the film.");
    if (poster && !isHttpUrl(poster)) return fail(res, 400, "Poster must be an image link (https://…).");
    if (!b.rightsConfirmed) return fail(res, 400, "Confirm you own this film or have permission to share it.");
    const { rows } = await query(
      `insert into creator_movies (title, creator, genre, description, video_url, poster_url, status)
       values ($1,$2,$3,$4,$5,$6,'pending') returning id, title, status`,
      [title, creator, cleanText(b.genre, 40) || "Drama", cleanText(b.description, 600), url, poster]
    );
    send(res, 201, { ok: true, film: rows[0], message: "Submitted. Yobih Developer will review it before it appears for everyone." });
  } catch (err) { handleError(res, err); }
}
