/**
 * storage.js
 * 本機 LocalStorage 資料管理與事件紀錄模組
 * 支援：
 * - 儲存每一位受試者的完整 Session 歷程與問卷資料
 * - 微觀互動事件時間軸紀錄（點擊、切換、開啟、忽略、判定、作答）
 * - 取得歷史 Sessions 清單與計數
 * - 清空或刪除特定測試資料
 */

const STORAGE_KEY_SESSIONS = "haii_experiment_sessions_v1";
const STORAGE_KEY_CURRENT = "haii_experiment_current_session_v1";

export class StorageService {
  /**
   * 取得所有已儲存的 sessions
   */
  static getAllSessions() {
    try {
      const data = localStorage.getItem(STORAGE_KEY_SESSIONS);
      return data ? JSON.parse(data) : [];
    } catch (err) {
      console.error("無法讀取 Sessions 資料：", err);
      return [];
    }
  }

  /**
   * 取得指定 ID 的 session
   */
  static getSessionById(participantId) {
    const sessions = this.getAllSessions();
    return sessions.find(s => s.participantId === participantId) || null;
  }

  /**
   * 儲存或更新一筆 session
   */
  static saveSession(sessionData) {
    try {
      const sessions = this.getAllSessions();
      const index = sessions.findIndex(s => s.participantId === sessionData.participantId);
      
      sessionData.updatedAt = new Date().toISOString();

      if (index >= 0) {
        sessions[index] = sessionData;
      } else {
        sessions.push(sessionData);
      }

      localStorage.setItem(STORAGE_KEY_SESSIONS, JSON.stringify(sessions));
      localStorage.setItem(STORAGE_KEY_CURRENT, JSON.stringify(sessionData));
      return true;
    } catch (err) {
      console.error("儲存 Session 失敗：", err);
      return false;
    }
  }

  /**
   * 刪除指定 session
   */
  static deleteSession(participantId) {
    try {
      let sessions = this.getAllSessions();
      sessions = sessions.filter(s => s.participantId !== participantId);
      localStorage.setItem(STORAGE_KEY_SESSIONS, JSON.stringify(sessions));
      
      const current = this.getCurrentSession();
      if (current && current.participantId === participantId) {
        localStorage.removeItem(STORAGE_KEY_CURRENT);
      }
      return true;
    } catch (err) {
      console.error("刪除 Session 失敗：", err);
      return false;
    }
  }

  /**
   * 清除所有 session 資料
   */
  static clearAllSessions() {
    try {
      localStorage.removeItem(STORAGE_KEY_SESSIONS);
      localStorage.removeItem(STORAGE_KEY_CURRENT);
      return true;
    } catch (err) {
      console.error("清除 Sessions 失敗：", err);
      return false;
    }
  }

  /**
   * 取得當前正在進行的 session
   */
  static getCurrentSession() {
    try {
      const data = localStorage.getItem(STORAGE_KEY_CURRENT);
      return data ? JSON.parse(data) : null;
    } catch (err) {
      return null;
    }
  }

  /**
   * 產生下一個受試者預設 ID (P001, P002, ...)
   */
  static getNextParticipantId() {
    const sessions = this.getAllSessions();
    if (sessions.length === 0) return "P001";
    
    // 找出目前所有以 P 開頭的數字編號
    const numbers = sessions
      .map(s => {
        const match = String(s.participantId).match(/^P(\d+)$/i);
        return match ? parseInt(match[1], 10) : 0;
      })
      .filter(n => !isNaN(n));
    
    const maxNum = numbers.length > 0 ? Math.max(...numbers) : 0;
    const nextNum = maxNum + 1;
    return "P" + String(nextNum).padStart(3, "0");
  }

  /**
   * 計算目前分組人數以供平衡分派
   */
  static getGroupCounts() {
    const sessions = this.getAllSessions();
    const countA = sessions.filter(s => s.assignedTone === "A").length;
    const countB = sessions.filter(s => s.assignedTone === "B").length;
    
    const modeOrders = { 1: 0, 2: 0, 3: 0 };
    sessions.forEach(s => {
      if (s.modeOrder && modeOrders[s.modeOrder] !== undefined) {
        modeOrders[s.modeOrder]++;
      }
    });

    return {
      total: sessions.length,
      toneA: countA,
      toneB: countB,
      modeOrders
    };
  }
}
