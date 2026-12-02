/**
 * consent-view.js
 * 步驟 1：研究說明與知情同意書頁面元件
 */

import { EXPERIMENT_CONTENT } from "../config/content.js";

export class ConsentView {
  constructor(session, onConsentConfirmed) {
    this.session = session;
    this.onConsentConfirmed = onConsentConfirmed;
  }

  render(container) {
    const consent = EXPERIMENT_CONTENT.consent;
    const sessionData = this.session.data;

    container.innerHTML = `
      <div class="card-container">
        <div class="card-header">
          <h2 class="card-title">${consent.title}</h2>
          <p class="card-subtitle">${consent.subtitle}</p>
        </div>
        
        <div class="card-body">
          <div style="background: #f8fafc; border-left: 4px solid var(--primary-color); padding: 14px; margin-bottom: 20px; border-radius: 0 4px 4px 0;">
            <p style="margin-bottom: 4px;"><strong>執行單位：</strong>${consent.institution}</p>
            <p style="margin-bottom: 4px;"><strong>研究主持人：</strong>${consent.pi}</p>
            <p style="margin: 0;"><strong>預計耗時：</strong>${consent.duration}</p>
          </div>

          <h4 style="color: var(--text-main); margin-bottom: 8px;">一、研究目的與背景</h4>
          <p style="margin-bottom: 16px;">${consent.purpose}</p>

          <h4 style="color: var(--text-main); margin-bottom: 8px;">二、實驗步驟與任務</h4>
          <ul style="padding-left: 20px; margin-bottom: 16px;">
            ${consent.procedure.map(step => `<li style="margin-bottom: 6px;">${step}</li>`).join("")}
          </ul>

          <h4 style="color: var(--text-main); margin-bottom: 8px;">三、受試者權益與資料保密</h4>
          <p style="margin-bottom: 12px;">${consent.risksAndBenefits}</p>
          <p style="margin-bottom: 16px;">${consent.voluntaryRights}</p>

          <!-- 勾選同意區塊 -->
          <label class="consent-checkbox-wrap" id="consent-label">
            <input type="checkbox" id="consent-checkbox">
            <span class="consent-checkbox-label">${consent.checkboxLabel}</span>
          </label>

          <!-- 研究者參數除錯提示 (小字) -->
          <div style="margin-top: 16px; font-size: 11.5px; color: #94a3b8; display: flex; justify-content: space-between;">
            <span>受試者代號：<strong>${sessionData.participantId}</strong>（組別：${sessionData.assignedTone} 組，輪替序號：${sessionData.modeOrder}）</span>
            <span>支援網址參數手動配置：?group=A&modeOrder=2</span>
          </div>
        </div>

        <div class="card-footer">
          <button class="btn btn-primary" id="btn-submit-consent" disabled>
            ${consent.submitButton} ➔
          </button>
        </div>
      </div>
    `;

    // 事件綁定
    const checkbox = container.querySelector("#consent-checkbox");
    const submitBtn = container.querySelector("#btn-submit-consent");

    checkbox.addEventListener("change", (e) => {
      submitBtn.disabled = !e.target.checked;
    });

    submitBtn.addEventListener("click", () => {
      this.session.logEvent("CONSENT_CONFIRMED", {
        participantId: sessionData.participantId,
        timestamp: new Date().toISOString()
      });
      if (this.onConsentConfirmed) {
        this.onConsentConfirmed();
      }
    });
  }
}
