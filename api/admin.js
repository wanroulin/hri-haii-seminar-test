import { createClient } from "@supabase/supabase-js";

const send = (res, status, body) => res.status(status).json(body);
const getDb = () => {
  const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env;
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) throw new Error("Missing Supabase server environment variables.");
  return createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
};

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return send(res, 503, { error: "ADMIN_PASSWORD is not configured." });
  if (req.headers["x-admin-password"] !== expected) return send(res, 401, { error: "Unauthorized." });

  try {
    const db = getDb();
    if (req.method === "GET") {
      const rows = [];
      const pageSize = 1000;
      for (let from = 0; ; from += pageSize) {
        const { data, error } = await db
          .from("experiment_sessions")
          .select("participant_id, assigned_tone, mode_order, session_data, created_at, updated_at")
          .order("participant_number", { ascending: true })
          .range(from, from + pageSize - 1);
        if (error) throw error;
        rows.push(...(data || []));
        if (!data || data.length < pageSize) break;
      }
      return send(res, 200, { sessions: rows.map(row => ({
        ...row.session_data,
        participantId: row.participant_id,
        assignedTone: row.assigned_tone,
        modeOrder: row.mode_order
      })) });
    }

    if (req.method === "DELETE") {
      const participantId = req.body?.participantId;
      let query = db.from("experiment_sessions").delete();
      if (participantId) query = query.eq("participant_id", participantId);
      const { error } = await query;
      if (error) throw error;
      return send(res, 200, { ok: true });
    }

    return send(res, 405, { error: "Method not allowed." });
  } catch (error) {
    console.error("Admin API error:", error.message);
    return send(res, 500, { error: "Unable to load or update research data." });
  }
}
