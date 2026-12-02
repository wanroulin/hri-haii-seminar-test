import { createClient } from "@supabase/supabase-js";
import { createHash, randomBytes } from "node:crypto";

const supabase = () => {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Missing Supabase server environment variables.");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
};

const hashToken = token => createHash("sha256").update(token).digest("hex");
const send = (res, status, body) => {
  res.status(status).json(body);
};

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return send(res, 405, { error: "Method not allowed" });

  try {
    const db = supabase();
    const { action } = req.body || {};

    if (action === "allocate") {
      const token = randomBytes(32).toString("hex");
      const { data, error } = await db.rpc("allocate_experiment_participant", {
        p_token_hash: hashToken(token)
      });
      if (error) throw error;
      const assignment = data?.[0];
      if (!assignment) throw new Error("Participant allocation returned no result.");
      return send(res, 201, { ...assignment, token });
    }


    if (action === "resume") {
      const { participantId, token } = req.body || {};
      if (!participantId || !token) return send(res, 400, { error: "Missing participant credentials." });
      const { data, error } = await db.from("experiment_sessions")
        .select("participant_id, assigned_tone, mode_order, session_data")
        .eq("participant_id", participantId)
        .eq("token_hash", hashToken(token))
        .maybeSingle();
      if (error) throw error;
      if (!data) return send(res, 401, { error: "Session authorization failed." });
      return send(res, 200, {
        session: data.session_data?.participantId ? data.session_data : null,
        assignment: { participantId: data.participant_id, assignedTone: data.assigned_tone, modeOrder: data.mode_order }
      });
    }

    if (action === "save") {
      const { participantId, token, session } = req.body || {};
      if (!participantId || !token || !session || session.participantId !== participantId) {
        return send(res, 400, { error: "Invalid session payload." });
      }
      const { data: owner, error: lookupError } = await db
        .from("experiment_sessions")
        .select("participant_id, assigned_tone, mode_order")
        .eq("participant_id", participantId)
        .eq("token_hash", hashToken(token))
        .maybeSingle();
      if (lookupError) throw lookupError;
      if (!owner) return send(res, 401, { error: "Session authorization failed." });

      // The database remains authoritative for the assigned experimental condition.
      const safeSession = {
        ...session,
        participantId: owner.participant_id,
        assignedTone: owner.assigned_tone,
        modeOrder: owner.mode_order,
        modeSequence: owner.mode_order === 1 ? [1, 2, 3] : owner.mode_order === 2 ? [2, 3, 1] : [3, 1, 2]
      };
      const { data: saved, error } = await db
        .from("experiment_sessions")
        .update({ session_data: safeSession, updated_at: new Date().toISOString() })
        .eq("participant_id", participantId)
        .eq("token_hash", hashToken(token))
        .select("participant_id")
        .maybeSingle();
      if (error) throw error;
      if (!saved) return send(res, 401, { error: "Session authorization failed." });
      return send(res, 200, { ok: true });
    }

    return send(res, 400, { error: "Unknown action." });
  } catch (error) {
    console.error("Participant API error:", error.message);
    return send(res, 500, { error: "Unable to process participant data." });
  }
}
