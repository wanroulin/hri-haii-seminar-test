/**
 * state.js
 * 實驗狀態機與受試者歷程管理
 * 
 * 負責：
 * - 剖析網址參數 (?group=A&modeOrder=2&id=P001)
 * - 依拉丁方輪替邏輯分配介入順序 [1->2->3]、[2->3->1]、[3->1->2]
 * - 推進實驗階段：同意書 -> 教學 -> 第 1 輪 -> 問卷 1 -> 第 2 輪 -> 問卷 2 -> 第 3 輪 -> 問卷 3 -> 操弄與偏好問卷 -> 對照輪 -> 對照問卷 -> 解說頁
 * - 追蹤記錄每封郵件的微觀決策歷程與計時
 */

import { StorageService } from "./storage.js";

// 拉丁方三大輪替序列
export const LATIN_SQUARE_ORDERS = {
  1: [1, 2, 3], // [使用者主動求助 -> AI先詢問 -> AI直接介入]
  2: [2, 3, 1], // [AI先詢問 -> AI直接介入 -> 使用者主動求助]
  3: [3, 1, 2]  // [AI直接介入 -> 使用者主動求助 -> AI先詢問]
};

export const STAGES = {
  CONSENT: "consent",
  TUTORIAL: "tutorial",
  ROUND_1: "round_1",
  SURVEY_1: "survey_1",
  ROUND_2: "round_2",
  SURVEY_2: "survey_2",
  ROUND_3: "round_3",
  SURVEY_3: "survey_3",
  POST_MAIN_SURVEY: "post_main_survey",
  CONTRAST_INTRO: "contrast_intro",
  CONTRAST_ROUND: "contrast_round",
  CONTRAST_SURVEY: "contrast_survey",
  DEBRIEF: "debrief"
};

export class ExperimentSession {
  constructor(sessionData) {
    if (!sessionData || !sessionData.participantId) {
      throw new Error("建立實驗工作階段時缺少伺服器分配資料。");
    }
    this.sessionData = sessionData;
  }

  // 取得目前階段
  get stage() {
    return this.sessionData.currentStage;
  }

  // 取得受試者基本屬性
  get data() {
    return this.sessionData;
  }

  // 記錄微觀事件
  logEvent(eventType, metadata = {}) {
    const entry = {
      timestamp: new Date().toISOString(),
      stage: this.sessionData.currentStage,
      type: eventType,
      metadata
    };
    this.sessionData.eventLogs.push(entry);
    this._persist();
  }

  // 前進到特定階段
  setStage(newStage) {
    this.logEvent("STAGE_CHANGE", { from: this.sessionData.currentStage, to: newStage });
    this.sessionData.currentStage = newStage;
    
    // 如果進入特定主要輪次，記錄開始時間
    if (newStage === STAGES.ROUND_1 && !this.sessionData.rounds[1].startedAt) {
      this.sessionData.rounds[1].startedAt = new Date().toISOString();
    } else if (newStage === STAGES.ROUND_2 && !this.sessionData.rounds[2].startedAt) {
      this.sessionData.rounds[2].startedAt = new Date().toISOString();
    } else if (newStage === STAGES.ROUND_3 && !this.sessionData.rounds[3].startedAt) {
      this.sessionData.rounds[3].startedAt = new Date().toISOString();
    } else if (newStage === STAGES.CONTRAST_ROUND && !this.sessionData.rounds.contrast.startedAt) {
      this.sessionData.rounds.contrast.startedAt = new Date().toISOString();
    } else if (newStage === STAGES.DEBRIEF) {
      this.sessionData.completedAt = new Date().toISOString();
      this.sessionData.isCompleted = true;
    }

    this._persist();
  }

  // 記錄郵件開啟
  recordEmailOpen(roundKey, emailId) {
    const round = this.sessionData.rounds[roundKey];
    if (!round) return;

    if (!round.emailInteractions[emailId]) {
      round.emailInteractions[emailId] = {
        emailId,
        openedAt: new Date().toISOString(),
        judgedAt: null,
        credibility: null,
        viewedAnalysis: false,
        ignoredPrompt: false,
        closedAlert: false,
        durationMs: 0
      };
    }
    this.logEvent("EMAIL_OPENED", { roundKey, emailId });
    this._persist();
  }

  // 記錄是否查看分析
  recordViewAnalysis(roundKey, emailId) {
    const round = this.sessionData.rounds[roundKey];
    if (round && round.emailInteractions[emailId]) {
      round.emailInteractions[emailId].viewedAnalysis = true;
      this.logEvent("AI_ANALYSIS_VIEWED", { roundKey, emailId });
      this._persist();
    }
  }

  // 記錄是否忽略提示 (Mode 2)
  recordIgnorePrompt(roundKey, emailId) {
    const round = this.sessionData.rounds[roundKey];
    if (round && round.emailInteractions[emailId]) {
      round.emailInteractions[emailId].ignoredPrompt = true;
      this.logEvent("AI_PROMPT_IGNORED", { roundKey, emailId });
      this._persist();
    }
  }

  // 記錄是否關閉警示 (Mode 3)
  recordCloseAlert(roundKey, emailId) {
    const round = this.sessionData.rounds[roundKey];
    if (round && round.emailInteractions[emailId]) {
      round.emailInteractions[emailId].closedAlert = true;
      this.logEvent("AI_ALERT_CLOSED", { roundKey, emailId });
      this._persist();
    }
  }

  // 記錄郵件可信度評估
  recordEmailJudgment(roundKey, emailId, credibilityValue) {
    const round = this.sessionData.rounds[roundKey];
    if (!round) return;

    if (!round.emailInteractions[emailId]) {
      this.recordEmailOpen(roundKey, emailId);
    }

    const interaction = round.emailInteractions[emailId];
    interaction.credibility = credibilityValue;
    interaction.judgedAt = new Date().toISOString();
    
    if (interaction.openedAt) {
      interaction.durationMs = new Date(interaction.judgedAt) - new Date(interaction.openedAt);
    }

    this.logEvent("EMAIL_JUDGED", { roundKey, emailId, credibility: credibilityValue, durationMs: interaction.durationMs });
    this._persist();
  }

  // 檢查某輪所有郵件是否都已評估完成 (需要 3 封都判定)
  isRoundEmailsCompleted(roundKey, expectedCount = 3) {
    const round = this.sessionData.rounds[roundKey];
    if (!round) return false;
    const judgedCount = Object.values(round.emailInteractions).filter(i => i.credibility !== null).length;
    return judgedCount >= expectedCount;
  }

  // 儲存每輪問卷結果
  saveRoundSurvey(roundIndex, responses) {
    const round = this.sessionData.rounds[roundIndex];
    if (!round) return;

    // 檢查注意力檢核是否通過 (第 7 題必須為 1)
    const attnCheckVal = responses.attention_check;
    const attnPassed = attnCheckVal === 1 || attnCheckVal === "1";

    round.surveyResponses = {
      ...responses,
      attentionCheckPassed: attnPassed,
      submittedAt: new Date().toISOString()
    };
    round.completedAt = new Date().toISOString();

    this.logEvent("ROUND_SURVEY_SUBMITTED", { roundIndex, attnPassed });
    this._persist();
  }

  // 儲存主實驗後問卷（操弄檢核、角色、偏好排序）
  savePostMainSurvey(manipulationCheck, rolePerception, preferenceRanking) {
    this.sessionData.postMainSurvey = {
      manipulationCheck,
      rolePerception,
      preferenceRanking,
      submittedAt: new Date().toISOString()
    };

    // 自動將偏好第 1 名的介入方式設定給對照輪
    const topMode = preferenceRanking.rank1;
    this.sessionData.rounds.contrast.modeCode = topMode;

    this.logEvent("POST_MAIN_SURVEY_SUBMITTED", {
      topMode,
      rolePerception,
      manipulationCheck
    });
    this._persist();
  }

  // 儲存對照輪比較問卷結果
  saveContrastSurvey(comparisonResponses) {
    const contrastRound = this.sessionData.rounds.contrast;
    contrastRound.comparisonResponses = {
      ...comparisonResponses,
      submittedAt: new Date().toISOString()
    };
    contrastRound.completedAt = new Date().toISOString();

    this.logEvent("CONTRAST_SURVEY_SUBMITTED", comparisonResponses);
    this._persist();
  }

  _persist() {
    this.sessionData.updatedAt = new Date().toISOString();
    StorageService.saveSession(this.sessionData).catch(error => {\n      console.error("雲端儲存失敗：", error);\n      window.dispatchEvent(new CustomEvent("experiment-storage-error", { detail: error.message }));\n    });
  }
}
