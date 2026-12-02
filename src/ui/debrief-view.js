/**
 * debrief-view.js
 * 步驟 8：研究解說 (Debriefing) 與感謝頁面元件
 */

import { EXPERIMENT_CONTENT } from "../config/content.js";

export class DebriefView {
  constructor(session, onFinished) {
    this.session = session;
    this.onFinished = onFinished;
  }

  render(container) {
    const debrief = EXPERIMENT_CONTENT.debrief;
    const sessionData = this.session.data;

    container.innerHTML = `
      <div class="card-container">
        <div class="card-header">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
            <span style="font-size: 32px;">🎓</span>
            <span class="participant-pill" style="font-size: 13px;">受試者代碼：${sessionData.participantId}</span>
          </div>
          <h2 class="card-title">${debrief.title}</h2>
          <p class="card-subtitle">${debrief.subtitle}</p>
        </div>

        <div class="card-body">
          <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 18px; margin-bottom: 24px;">
            <h4 style="color: #15803d; font-size: 15px; margin-bottom: 6px;">🎉 恭喜！您已圓滿完成所有實驗流程</h4>
            <p style="font-size: 13.5px; color: #166534; line-height: 1.6;">
              感謝您撥冗參與本項人機互動學術研究。您的操作歷程與回饋數據已妥善記錄，這對我們理解人類使用者如何看待智慧輔助科技具有極高的學術價值。
            </p>
          </div>

          ${debrief.sections.map(section => `
            <div style="margin-bottom: 22px;">
              <h4 style="color: var(--text-main); font-size: 15px; margin-bottom: 6px;">${section.title}</h4>
              <div style="font-size: 13.5px; color: #334155; line-height: 1.65;">${section.content}</div>
            </div>
          `).join("")}

          <div style="background: #f8fafc; border: 1px solid var(--border-color); border-radius: 8px; padding: 16px; margin-top: 24px; font-size: 12.5px; color: #64748b;">
            <p><strong>研究者小提醒：</strong> 若您是本場實驗的研究人員或主試者，可隨時前往 <a href="/admin" style="color: var(--primary-color); font-weight: bold; text-decoration: underline;">研究者管理後台</a> 檢視這筆紀錄並一鍵匯出全體數據。</p>
          </div>
        </div>

        <div class="card-footer">
          <button class="btn btn-primary" id="btn-finish-all">
            ${debrief.buttonText} ✓
          </button>
        </div>
      </div>
    `;

    container.querySelector("#btn-finish-all").addEventListener("click", () => {
      this.session.logEvent("SESSION_CONCLUDED");
      if (this.onFinished) {
        this.onFinished();
      } else {
        alert("實驗已正式結束，感謝您的參與！您可以安全關閉此瀏覽器視窗。");
      }
    });
  }
}
