/**
 * app.js
 * 實驗平台總控制器與路由分派器
 */
import { ExperimentSession, STAGES, LATIN_SQUARE_ORDERS } from "./core/state.js";
import { StorageService } from "./core/storage.js";
import { ConsentView } from "./ui/consent-view.js";
import { TutorialView } from "./ui/tutorial-view.js";
import { EmailClientView } from "./ui/email-client.js";
import { SurveyView } from "./ui/survey-view.js";
import { DebriefView } from "./ui/debrief-view.js";

export class AppController {
  constructor() {
    this.session = null;
    this.appViewContainer = document.getElementById("app-main-view");
    this.participantBadge = document.getElementById("participant-badge-text");
    this.progressContainer = document.getElementById("stage-progress-bar");
  }

  async init() {
    window.addEventListener("experiment-storage-error", event => {
      const message = event.detail || "雲端儲存失敗";
      this._showMessage(`資料同步發生問題：${message}。請先不要關閉頁面，確認網路後重新整理；若仍無法恢復，請聯絡研究人員。`);
    });
    try {
      this._showMessage("正在安全載入實驗資料…");
      const existing = await StorageService.restoreSession();
      if (existing && existing.__allocated) {
        this.session = new ExperimentSession(this._createInitialSession(existing));
      } else if (existing && !existing.isCompleted) {
        this.session = new ExperimentSession(existing);
      } else {
        if (existing?.isCompleted) StorageService.clearCredentials();
        // Do not create a participant record until the person has agreed to participate.
        this.session = new ExperimentSession(this._createInitialSession({
          participantId: "待同意",
          assignedTone: "-",
          modeOrder: 1
        }));
      }
      this._renderCurrentStage();
    } catch (error) {
      console.error(error);
      this._showMessage("目前無法連線至實驗資料庫。請確認網路連線後重新整理；若問題持續，請聯絡研究人員。");
    }
  }

  _showMessage(message) {
    if (this.appViewContainer) this.appViewContainer.innerHTML = `<div class="card-container"><div class="card-body"><p>${message}</p></div></div>`;
  }

  _createInitialSession(assignment) {
    const { participantId, assignedTone, modeOrder } = assignment;
    const modeSequence = LATIN_SQUARE_ORDERS[modeOrder];
    return {
      participantId, assignedTone, modeOrder, modeSequence,
      currentStage: STAGES.CONSENT,
      startedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      completedAt: null, isCompleted: false,
      rounds: {
        1: { roundIndex: 1, modeCode: modeSequence[0], emailSetKey: "setA", tone: assignedTone, emailInteractions: {}, surveyResponses: null, startedAt: null, completedAt: null },
        2: { roundIndex: 2, modeCode: modeSequence[1], emailSetKey: "setB", tone: assignedTone, emailInteractions: {}, surveyResponses: null, startedAt: null, completedAt: null },
        3: { roundIndex: 3, modeCode: modeSequence[2], emailSetKey: "setC", tone: assignedTone, emailInteractions: {}, surveyResponses: null, startedAt: null, completedAt: null },
        contrast: { roundIndex: 4, isContrastRound: true, modeCode: null, emailSetKey: "setD", tone: assignedTone === "A" ? "B" : "A", emailInteractions: {}, comparisonResponses: null, startedAt: null, completedAt: null }
      },
      postMainSurvey: { manipulationCheck: null, rolePerception: null, preferenceRanking: null, completedAt: null },
      eventLogs: []
    };
  }

  _renderCurrentStage() {
    const stage = this.session.stage;
    const sessionData = this.session.data;
    if (this.participantBadge) {
      this.participantBadge.innerText = `受試者：${sessionData.participantId}（組別：${sessionData.assignedTone}）`;
    }
    this._renderProgressBar(stage);
    this.appViewContainer.innerHTML = "";
    switch (stage) {
      case STAGES.CONSENT:
        new ConsentView(this.session, async () => {
          try {
            if (this.session.data.participantId === "待同意") {
              const assignment = await StorageService.allocateParticipant();
              this.session = new ExperimentSession(this._createInitialSession(assignment));
            }
            this.session.logEvent("CONSENT_CONFIRMED", { timestamp: new Date().toISOString() });
            await StorageService.saveSession(this.session.data);
            this.session.setStage(STAGES.TUTORIAL);
            this._renderCurrentStage();
          } catch (error) {
            alert("無法建立實驗紀錄：" + error.message + "。請確認網路後再試一次。");
          }
        }).render(this.appViewContainer); break;
      case STAGES.TUTORIAL:
        new TutorialView(this.session, () => { this.session.setStage(STAGES.ROUND_1); this._renderCurrentStage(); }).render(this.appViewContainer); break;
      case STAGES.ROUND_1:
        new EmailClientView(this.session, 1, () => { this.session.setStage(STAGES.SURVEY_1); this._renderCurrentStage(); }).render(this.appViewContainer); break;
      case STAGES.SURVEY_1:
        new SurveyView(this.session).renderRoundSurvey(this.appViewContainer, 1, () => { this.session.setStage(STAGES.ROUND_2); this._renderCurrentStage(); }); break;
      case STAGES.ROUND_2:
        new EmailClientView(this.session, 2, () => { this.session.setStage(STAGES.SURVEY_2); this._renderCurrentStage(); }).render(this.appViewContainer); break;
      case STAGES.SURVEY_2:
        new SurveyView(this.session).renderRoundSurvey(this.appViewContainer, 2, () => { this.session.setStage(STAGES.ROUND_3); this._renderCurrentStage(); }); break;
      case STAGES.ROUND_3:
        new EmailClientView(this.session, 3, () => { this.session.setStage(STAGES.SURVEY_3); this._renderCurrentStage(); }).render(this.appViewContainer); break;
      case STAGES.SURVEY_3:
        new SurveyView(this.session).renderRoundSurvey(this.appViewContainer, 3, () => { this.session.setStage(STAGES.POST_MAIN_SURVEY); this._renderCurrentStage(); }); break;
      case STAGES.POST_MAIN_SURVEY:
        new SurveyView(this.session).renderPostMainSurvey(this.appViewContainer, () => { this.session.setStage(STAGES.CONTRAST_INTRO); this._renderCurrentStage(); }); break;
      case STAGES.CONTRAST_INTRO:
        new SurveyView(this.session).renderContrastIntro(this.appViewContainer, () => { this.session.setStage(STAGES.CONTRAST_ROUND); this._renderCurrentStage(); }); break;
      case STAGES.CONTRAST_ROUND:
        new EmailClientView(this.session, "contrast", () => { this.session.setStage(STAGES.CONTRAST_SURVEY); this._renderCurrentStage(); }).render(this.appViewContainer); break;
      case STAGES.CONTRAST_SURVEY:
        new SurveyView(this.session).renderContrastSurvey(this.appViewContainer, () => { this.session.setStage(STAGES.DEBRIEF); this._renderCurrentStage(); }); break;
      case STAGES.DEBRIEF:
        new DebriefView(this.session, () => {
          alert("實驗已正式結束，感謝您的參與！您可以安全關閉此瀏覽器視窗。");
        }).render(this.appViewContainer); break;
      default:
        console.error("未知實驗階段：", stage);
        this._showMessage("實驗階段資料異常，請聯絡研究人員。");
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  _renderProgressBar(currentStage) {
    if (!this.progressContainer) return;
    const steps = [
      { id: STAGES.CONSENT, name: "知情同意" }, { id: STAGES.TUTORIAL, name: "任務說明" },
      { id: STAGES.ROUND_1, name: "第一輪" }, { id: STAGES.ROUND_2, name: "第二輪" },
      { id: STAGES.ROUND_3, name: "第三輪" }, { id: STAGES.POST_MAIN_SURVEY, name: "偏好排序" },
      { id: STAGES.CONTRAST_ROUND, name: "對照輪" }, { id: STAGES.DEBRIEF, name: "研究解說" }
    ];
    let currentIdx = 0;
    if (currentStage === STAGES.TUTORIAL) currentIdx = 1;
    else if ([STAGES.ROUND_1, STAGES.SURVEY_1].includes(currentStage)) currentIdx = 2;
    else if ([STAGES.ROUND_2, STAGES.SURVEY_2].includes(currentStage)) currentIdx = 3;
    else if ([STAGES.ROUND_3, STAGES.SURVEY_3].includes(currentStage)) currentIdx = 4;
    else if (currentStage === STAGES.POST_MAIN_SURVEY) currentIdx = 5;
    else if ([STAGES.CONTRAST_INTRO, STAGES.CONTRAST_ROUND, STAGES.CONTRAST_SURVEY].includes(currentStage)) currentIdx = 6;
    else if (currentStage === STAGES.DEBRIEF) currentIdx = 7;
    this.progressContainer.innerHTML = `<div class="step-indicator">${steps.map((step, idx) => {
      const statusClass = idx < currentIdx ? "completed" : idx === currentIdx ? "active" : "";
      return `<div class="step-item ${statusClass}"><span class="step-num">${idx < currentIdx ? "✓" : idx + 1}</span><span>${step.name}</span></div>${idx < steps.length - 1 ? '<span class="step-divider">›</span>' : ""}`;
    }).join("")}</div>`;
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  const app = new AppController();
  await app.init();
});
