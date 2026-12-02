/**
 * storage.js
 * Supabase 中央儲存 API；瀏覽器僅保存續作憑證，不保存研究資料主檔。
 */
const TOKEN_KEY = "haii_experiment_participant_token_v2";
const PARTICIPANT_KEY = "haii_experiment_participant_id_v2";
let saveQueue = Promise.resolve();

async function postParticipant(payload, keepalive = false) {
  const response = await fetch("/api/participants", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    cache: "no-store",
    keepalive: keepalive && JSON.stringify(payload).length < 60000
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || "雲端資料服務暫時無法使用。");
  return result;
}

export class StorageService {
  static getCredentials() {
    return { token: localStorage.getItem(TOKEN_KEY), participantId: localStorage.getItem(PARTICIPANT_KEY) };
  }

  static async restoreSession() {
    const credentials = this.getCredentials();
    if (!credentials.token || !credentials.participantId) return null;
    try {
      const result = await postParticipant({ action: "resume", ...credentials });
      return result.session || (result.assignment ? { __allocated: true, ...result.assignment } : null);
    } catch (error) {
      if (error.message === "Session authorization failed.") this.clearCredentials();
      else throw error;
      return null;
    }
  }

  static async allocateParticipant() {
    const result = await postParticipant({ action: "allocate" });
    localStorage.setItem(TOKEN_KEY, result.token);
    localStorage.setItem(PARTICIPANT_KEY, result.participant_id);
    return { participantId: result.participant_id, assignedTone: result.assigned_tone, modeOrder: result.mode_order };
  }

  static saveSession(sessionData) {
    const snapshot = JSON.parse(JSON.stringify(sessionData));
    const task = saveQueue.catch(() => {}).then(async () => {
      const { token, participantId } = this.getCredentials();
      if (!token || participantId !== snapshot.participantId) {
        throw new Error("找不到此受試者的續作憑證，為保護研究資料已停止儲存。");
      }
      await postParticipant({ action: "save", participantId, token, session: snapshot }, true);
      window.dispatchEvent(new Event("experiment-storage-saved"));
      return true;
    });
    saveQueue = task;
    return task;
  }

  static clearCredentials() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(PARTICIPANT_KEY);
  }
}
