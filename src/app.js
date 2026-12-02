/**
 * app.js
 * 實驗平台總控制器與路由分派器
 */

import { ExperimentSession, STAGES } from "./core/state.js";
import { ConsentView } from "./ui/consent-view.js";
import { TutorialView } from "./ui/tutorial-view.js";
import { EmailClientView } from "./ui/email-client.js";
import { SurveyView } from "./ui/survey-view.js";
import { DebriefView } from "./ui/debrief-view.js";

export class AppController {
  constructor() {
    this.session = new ExperimentSession({ resume: true });
    this.appViewContainer = document.getElementById("app-main-view");
    this.participantBadge = document.getElementById("participant-badge-text");
    this.progressContainer = document.getElementById("stage-progress-bar");
  }

  init() {
    this._renderCurrentStage();
  }

  _renderCurrentStage() {
    const stage = this.session.stage;
    const sessionData = this.session.data;

    // 更新頂部資訊徽章
    if (this.participantBadge) {
      this.participantBadge.innerText = `受試者：${sessionData.participantId}（組別：${sessionData.assignedTone}）`;
    }

    // 更新進度條
    this._renderProgressBar(stage);

    // 清空主畫面並根據 stage 分派渲染
    this.appViewContainer.innerHTML = "";

    switch (stage) {
      case STAGES.CONSENT:
        new ConsentView(this.session, () => {
          this.session.setStage(STAGES.TUTORIAL);
          this._renderCurrentStage();
        }).render(this.appViewContainer);
        break;

      case STAGES.TUTORIAL:
        new TutorialView(this.session, () => {
          this.session.setStage(STAGES.ROUND_1);
          this._renderCurrentStage();
        }).render(this.appViewContainer);
        break;

      case STAGES.ROUND_1:
        new EmailClientView(this.session, 1, () => {
          this.session.setStage(STAGES.SURVEY_1);
          this._renderCurrentStage();
        }).render(this.appViewContainer);
        break;

      case STAGES.SURVEY_1:
        new SurveyView(this.session).renderRoundSurvey(this.appViewContainer, 1, () => {
          this.session.setStage(STAGES.ROUND_2);
          this._renderCurrentStage();
        });
        break;

      case STAGES.ROUND_2:
        new EmailClientView(this.session, 2, () => {
          this.session.setStage(STAGES.SURVEY_2);
          this._renderCurrentStage();
        }).render(this.appViewContainer);
        break;

      case STAGES.SURVEY_2:
        new SurveyView(this.session).renderRoundSurvey(this.appViewContainer, 2, () => {
          this.session.setStage(STAGES.ROUND_3);
          this._renderCurrentStage();
        });
        break;

      case STAGES.ROUND_3:
        new EmailClientView(this.session, 3, () => {
          this.session.setStage(STAGES.SURVEY_3);
          this._renderCurrentStage();
        }).render(this.appViewContainer);
        break;

      case STAGES.SURVEY_3:
        new SurveyView(this.session).renderRoundSurvey(this.appViewContainer, 3, () => {
          this.session.setStage(STAGES.POST_MAIN_SURVEY);
          this._renderCurrentStage();
        });
        break;

      case STAGES.POST_MAIN_SURVEY:
        new SurveyView(this.session).renderPostMainSurvey(this.appViewContainer, () => {
          this.session.setStage(STAGES.CONTRAST_INTRO);
          this._renderCurrentStage();
        });
        break;

      case STAGES.CONTRAST_INTRO:
        new SurveyView(this.session).renderContrastIntro(this.appViewContainer, () => {
          this.session.setStage(STAGES.CONTRAST_ROUND);
          this._renderCurrentStage();
        });
        break;

      case STAGES.CONTRAST_ROUND:
        new EmailClientView(this.session, "contrast", () => {
          this.session.setStage(STAGES.CONTRAST_SURVEY);
          this._renderCurrentStage();
        }).render(this.appViewContainer);
        break;

      case STAGES.CONTRAST_SURVEY:
        new SurveyView(this.session).renderContrastSurvey(this.appViewContainer, () => {
          this.session.setStage(STAGES.DEBRIEF);
          this._renderCurrentStage();
        });
        break;

      case STAGES.DEBRIEF:
        new DebriefView(this.session, () => {
          // 重新整理或返回首頁重啟
          if (confirm("是否要重設此瀏覽器階段並回到首頁？")) {
            localStorage.removeItem("haii_experiment_current_session_v1");
            window.location.href = "/";
          }
        }).render(this.appViewContainer);
        break;

      default:
        console.error("未知實驗階段：", stage);
        break;
    }

    // 視窗自動滾動至頂部
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  _renderProgressBar(currentStage) {
    if (!this.progressContainer) return;

    const steps = [
      { id: STAGES.CONSENT, name: "知情同意" },
      { id: STAGES.TUTORIAL, name: "任務說明" },
      { id: STAGES.ROUND_1, name: "第一輪" },
      { id: STAGES.ROUND_2, name: "第二輪" },
      { id: STAGES.ROUND_3, name: "第三輪" },
      { id: STAGES.POST_MAIN_SURVEY, name: "偏好排序" },
      { id: STAGES.CONTRAST_ROUND, name: "對照輪" },
      { id: STAGES.DEBRIEF, name: "研究解說" }
    ];

    // 計算當前進度對應的索引
    let currentIdx = 0;
    if (currentStage === STAGES.CONSENT) currentIdx = 0;
    else if (currentStage === STAGES.TUTORIAL) currentIdx = 1;
    else if (currentStage === STAGES.ROUND_1 || currentStage === STAGES.SURVEY_1) currentIdx = 2;
    else if (currentStage === STAGES.ROUND_2 || currentStage === STAGES.SURVEY_2) currentIdx = 3;
    else if (currentStage === STAGES.ROUND_3 || currentStage === STAGES.SURVEY_3) currentIdx = 4;
    else if (currentStage === STAGES.POST_MAIN_SURVEY) currentIdx = 5;
    else if (currentStage === STAGES.CONTRAST_INTRO || currentStage === STAGES.CONTRAST_ROUND || currentStage === STAGES.CONTRAST_SURVEY) currentIdx = 6;
    else if (currentStage === STAGES.DEBRIEF) currentIdx = 7;

    this.progressContainer.innerHTML = `
      <div class="step-indicator">
        ${steps.map((step, idx) => {
          let statusClass = "";
          if (idx < currentIdx) statusClass = "completed";
          else if (idx === currentIdx) statusClass = "active";

          return `
            <div class="step-item ${statusClass}">
              <span class="step-num">${idx < currentIdx ? "✓" : idx + 1}</span>
              <span>${step.name}</span>
            </div>
            ${idx < steps.length - 1 ? `<span class="step-divider">›</span>` : ""}
          `;
        }).join("")}
      </div>
    `;
  }
}

// 啟動主程式
document.addEventListener("DOMContentLoaded", () => {
  const app = new AppController();
  app.init();
});
