/**
 * tutorial-view.js
 * 步驟 3：操作教學與任務說明頁面元件
 */

import { EXPERIMENT_CONTENT } from "../config/content.js";

export class TutorialView {
  constructor(session, onTutorialCompleted) {
    this.session = session;
    this.onTutorialCompleted = onTutorialCompleted;
  }

  render(container) {
    const tutorial = EXPERIMENT_CONTENT.tutorial;

    container.innerHTML = `
      <div class="card-container">
        <div class="card-header">
          <h2 class="card-title">${tutorial.title}</h2>
          <p class="card-subtitle">${tutorial.description}</p>
        </div>

        <div class="card-body">
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 24px;">
            ${tutorial.steps.map(step => `
              <div style="background: #f8fafc; border: 1px solid var(--border-color); border-radius: 8px; padding: 18px;">
                <div style="font-size: 26px; margin-bottom: 8px;">${step.icon}</div>
                <h4 style="font-size: 15px; color: var(--text-main); margin-bottom: 6px;">${step.title}</h4>
                <p style="font-size: 13px; color: #475569; line-height: 1.5;">${step.text}</p>
              </div>
            `).join("")}
          </div>

          <!-- 介面圖解提示 -->
          <div style="background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; padding: 16px; margin-bottom: 20px;">
            <h4 style="color: #1e40af; font-size: 14px; margin-bottom: 6px;">💡 重要決策說明：</h4>
            <ul style="padding-left: 20px; font-size: 13px; color: #1e3a8a; line-height: 1.6;">
              <li><strong>【可信】：</strong>您判斷此郵件為合法正常之官方通知，無欺瞞意圖。</li>
              <li><strong>【可疑】：</strong>您判斷此郵件疑似為釣魚、詐騙、惡意偽造或企圖竊取個資。</li>
              <li><strong>【不確定】：</strong>現有資訊不足以讓您做出肯定結論，或抱持高度存疑。</li>
            </ul>
          </div>

          <div style="background: #f1f5f9; padding: 12px 16px; border-radius: 6px; font-size: 13px; color: #334155;">
            ${tutorial.notice}
          </div>
        </div>

        <div class="card-footer">
          <button class="btn btn-primary" id="btn-start-experiment">
            ${tutorial.startButton} ➔
          </button>
        </div>
      </div>
    `;

    const startBtn = container.querySelector("#btn-start-experiment");
    startBtn.addEventListener("click", () => {
      this.session.logEvent("TUTORIAL_COMPLETED");
      if (this.onTutorialCompleted) {
        this.onTutorialCompleted();
      }
    });
  }
}
