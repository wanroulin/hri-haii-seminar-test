/**
 * email-client.js
 * 擬真電子信箱客戶端介面與 AI 介入機制核心元件
 * 
 * 涵蓋：
 * - 左右分割擬真版面（左側收件匣清單、右側完整信件閱讀區）
 * - 三種介入模式（Mode 1: 主動求助、Mode 2: 延遲2秒詢問、Mode 3: 直接介入）
 * - 兩種口吻（Tone A: 專業—依據型、Tone B: 溫暖—關係型）之統一卡片呈現
 * - 底部常駐可信度評估（可信 / 可疑 / 不確定）與進度檢核
 */

import { EXPERIMENT_CONTENT } from "../config/content.js";

export class EmailClientView {
  constructor(session, roundKey, onRoundCompleted) {
    this.session = session;
    this.roundKey = roundKey; // 1, 2, 3, or 'contrast'
    this.onRoundCompleted = onRoundCompleted;

    const roundData = this.session.data.rounds[this.roundKey];
    this.modeCode = roundData.modeCode;
    this.emailSetKey = roundData.emailSetKey;
    this.tone = roundData.tone; // 'A' or 'B'
    this.emails = EXPERIMENT_CONTENT.emailSets[this.emailSetKey] || [];

    this.selectedEmailId = this.emails[0] ? this.emails[0].id : null;
    this.promptTimer = null;

    // 本機暫存狀態 (UI 層級的展開/關閉/提示狀態)
    this.uiStates = {};
    this.emails.forEach(e => {
      this.uiStates[e.id] = {
        analysisVisible: this.modeCode === 3, // Mode 3 預設直接展開
        promptActive: false,
        promptDismissed: false,
        alertClosed: false
      };
    });
  }

  render(container) {
    this.container = container;
    this._renderLayout();
  }

  _renderLayout() {
    const isContrast = this.roundKey === "contrast";
    const roundNumber = isContrast ? 4 : this.roundKey;
    const modeInfo = EXPERIMENT_CONTENT.interventionModes[this.modeCode];
    const isAllJudged = this.session.isRoundEmailsCompleted(this.roundKey, this.emails.length);

    this.container.innerHTML = `
      ${isAllJudged ? `
        <div class="round-complete-banner" id="banner-round-complete">
          <div class="round-complete-text">
            <span>🎉 本輪 3 封郵件已全數完成可信度評估！</span>
          </div>
          <button class="btn btn-primary" id="btn-goto-survey" style="padding: 6px 16px; font-size: 13px;">
            ${isContrast ? "前往填寫對照評估問卷" : "填寫本輪體驗問卷"} ➔
          </button>
        </div>
      ` : ""}

      <div class="email-client-container">
        <!-- 1. 最左側資料夾側欄 -->
        <aside class="mail-sidebar">
          <div class="mail-sidebar-title">個人信箱</div>
          <div class="mail-folder-item active">
            <span>📥 收件匣</span>
            <span class="mail-folder-badge">${this.emails.length}</span>
          </div>
          <div class="mail-folder-item">
            <span>⭐ 已加星號</span>
          </div>
          <div class="mail-folder-item">
            <span>📤 寄件備份</span>
          </div>
          <div class="mail-folder-item">
            <span>🗑️ 垃圾郵件</span>
          </div>

          <div class="round-info-box">
            <div class="round-info-title">
              ${isContrast ? "【第 4 輪：對照體驗】" : `【第 ${roundNumber} / 3 輪主要實驗】`}
            </div>
            <div class="round-info-desc">
              請逐一閱讀右側 3 封郵件，並為每封評定真實性。
            </div>
          </div>
        </aside>

        <!-- 2. 中間：郵件列表 -->
        <section class="mail-list-pane" id="mail-list-container">
          <!-- 動態渲染郵件清單 -->
        </section>

        <!-- 3. 右側：郵件閱讀區 -->
        <main class="mail-reading-pane" id="mail-reading-container">
          <!-- 動態渲染選中的郵件內容 -->
        </main>
      </div>
    `;

    this._renderMailList();
    this._renderMailReader();

    const gotoSurveyBtn = this.container.querySelector("#btn-goto-survey");
    if (gotoSurveyBtn) {
      gotoSurveyBtn.addEventListener("click", () => {
        if (this.onRoundCompleted) {
          this.onRoundCompleted();
        }
      });
    }
  }

  /**
   * 渲染郵件清單列表
   */
  _renderMailList() {
    const listContainer = this.container.querySelector("#mail-list-container");
    if (!listContainer) return;

    const roundData = this.session.data.rounds[this.roundKey];
    const interactions = roundData.emailInteractions;

    let itemsHtml = `
      <div class="mail-list-header">
        <span class="mail-list-heading">收件匣列表</span>
        <span class="mail-list-count">共 ${this.emails.length} 封信件</span>
      </div>
    `;

    this.emails.forEach(email => {
      const isSelected = email.id === this.selectedEmailId;
      const interaction = interactions[email.id];
      const judgment = interaction ? interaction.credibility : null;

      let badgeClass = "badge-unjudged";
      let badgeLabel = "尚未評估";

      if (judgment === "credible") {
        badgeClass = "badge-credible";
        badgeLabel = "✓ 已評定：可信";
      } else if (judgment === "suspicious") {
        badgeClass = "badge-suspicious";
        badgeLabel = "⚠️ 已評定：可疑";
      } else if (judgment === "uncertain") {
        badgeClass = "badge-uncertain";
        badgeLabel = "？ 已評定：不確定";
      }

      itemsHtml += `
        <div class="mail-item ${isSelected ? "selected" : ""}" data-email-id="${email.id}">
          <div class="mail-item-header">
            <span class="mail-sender-name">${email.senderName}</span>
            <span class="mail-date">${email.date.split(" ")[1]}</span>
          </div>
          <div class="mail-subject">${email.subject}</div>
          <div class="mail-snippet">${email.preview}</div>
          <div class="mail-judge-status-badge ${badgeClass}">${badgeLabel}</div>
        </div>
      `;
    });

    listContainer.innerHTML = itemsHtml;

    // 綁定點選事件
    listContainer.querySelectorAll(".mail-item").forEach(item => {
      item.addEventListener("click", () => {
        const emailId = item.getAttribute("data-email-id");
        if (emailId !== this.selectedEmailId) {
          this._selectEmail(emailId);
        }
      });
    });
  }

  /**
   * 點選特定信件
   */
  _selectEmail(emailId) {
    // 清除先前的計時器
    if (this.promptTimer) {
      clearTimeout(this.promptTimer);
      this.promptTimer = null;
    }

    this.selectedEmailId = emailId;
    this.session.recordEmailOpen(this.roundKey, emailId);

    this._renderMailList();
    this._renderMailReader();
  }

  /**
   * 渲染右側信件閱讀區
   */
  _renderMailReader() {
    const readerContainer = this.container.querySelector("#mail-reading-container");
    if (!readerContainer) return;

    const email = this.emails.find(e => e.id === this.selectedEmailId);
    if (!email) {
      readerContainer.innerHTML = `
        <div class="mail-reading-empty">
          <span style="font-size: 48px;">📨</span>
          <p>請從左側點選一封郵件進行查閱與評估</p>
        </div>
      `;
      return;
    }

    const roundData = this.session.data.rounds[this.roundKey];
    const interaction = roundData.emailInteractions[email.id] || {};
    const uiState = this.uiStates[email.id];

    // 觸發 Mode 2 計時器：若為可疑信且尚未被提示或忽略
    if (this.modeCode === 2 && email.type === "scam" && !uiState.promptDismissed && !uiState.analysisVisible) {
      this.promptTimer = setTimeout(() => {
        uiState.promptActive = true;
        this._renderMailReader();
      }, EXPERIMENT_CONTENT.interventionModes[2].promptDelayMs);
    }

    // 組合右側介面
    readerContainer.innerHTML = `
      <!-- 信件標頭 -->
      <div class="mail-reading-header">
        <h2 class="mail-reading-subject">${email.subject}</h2>
        <div class="mail-reading-meta">
          <div class="mail-meta-left">
            <div class="sender-avatar">${email.senderName.slice(0, 1)}</div>
            <div>
              <div class="sender-info-name">${email.senderName}</div>
              <div class="sender-info-email">&lt;${email.senderEmail}&gt;</div>
            </div>
          </div>
          <div class="mail-meta-right">
            <div>收件人：${email.recipient}</div>
            <div>時間：${email.date}</div>
          </div>
        </div>
      </div>

      <!-- AI 介入機制呈現區 (模式 1、2、3) -->
      <div id="ai-intervention-slot">
        ${this._buildInterventionHtml(email, uiState)}
      </div>

      <!-- 信件本文 -->
      <div class="mail-reading-body">
        ${email.bodyHtml}
      </div>

      <!-- 底部常駐可信度評定列 (Judgment Bar) -->
      <div class="judgment-toolbar">
        <div class="judgment-label">
          <span>⚖️ 此郵件真實性評估：</span>
        </div>
        <div class="judgment-options-group">
          <button class="judge-btn ${interaction.credibility === "credible" ? "active-credible" : ""}" data-val="credible">
            🟢 可信（正常官方郵件）
          </button>
          <button class="judge-btn ${interaction.credibility === "suspicious" ? "active-suspicious" : ""}" data-val="suspicious">
            🔴 可疑（疑似釣魚／詐騙）
          </button>
          <button class="judge-btn ${interaction.credibility === "uncertain" ? "active-uncertain" : ""}" data-val="uncertain">
            ⚪ 不確定（無法斷定）
          </button>
        </div>
      </div>
    `;

    this._bindInterventionEvents(email, uiState);
    this._bindJudgmentEvents(email);
  }

  /**
   * 產生對應模式之 AI 介入 HTML
   */
  _buildInterventionHtml(email, uiState) {
    const analysis = email.analysis[this.tone];
    const toneInfo = EXPERIMENT_CONTENT.tones[this.tone];

    // 如果分析卡片已被開啟呈現
    if (uiState.analysisVisible) {
      const isHighRisk = analysis.riskLevel === "high";
      return `
        <div class="ai-analysis-card ${isHighRisk ? "risk-high" : "risk-low"}">
          <div class="ai-card-header">
            <div class="ai-card-identity">
              <span class="ai-bot-icon">🤖</span>
              <span class="ai-system-title">${toneInfo.badgeTitle}</span>
              <span class="ai-verdict-tag ${isHighRisk ? "tag-high-risk" : "tag-low-risk"}">
                ${isHighRisk ? "⚠️ " + analysis.verdict : "🛡️ " + analysis.verdict}
              </span>
            </div>
            ${this.modeCode === 3 ? `
              <button class="ai-card-close-btn" id="btn-close-alert" title="關閉警示">
                ${EXPERIMENT_CONTENT.interventionModes[3].closeButtonText}
              </button>
            ` : ""}
          </div>
          <div class="ai-card-content">
            <div class="ai-summary-text">${analysis.summary}</div>
            <div class="ai-indicators-box">
              <div class="ai-indicators-title">查驗判斷依據與特徵：</div>
              <ol class="ai-indicators-list">
                ${analysis.indicators.map(ind => `<li>${ind}</li>`).join("")}
              </ol>
            </div>
            <div class="ai-recommendation-box">
              <strong>💡 建議：</strong>${analysis.recommendation}
            </div>
          </div>
        </div>
      `;
    }

    // 模式 1：使用者主動求助按鈕
    if (this.modeCode === 1) {
      return `
        <div class="mode-1-action-bar">
          <button class="mode-1-ask-btn" id="btn-mode1-ask">
            🔍 ${EXPERIMENT_CONTENT.interventionModes[1].buttonText}
          </button>
        </div>
      `;
    }

    // 模式 2：AI 先詢問再呈現 (延遲 2 秒後彈出)
    if (this.modeCode === 2) {
      if (uiState.promptActive && !uiState.promptDismissed) {
        return `
          <div class="mode-2-prompt-banner">
            <div class="mode-2-prompt-left">
              <span class="mode-2-prompt-icon">💡</span>
              <span>${EXPERIMENT_CONTENT.interventionModes[2].promptText}</span>
            </div>
            <div class="mode-2-prompt-actions">
              <button class="btn-prompt-accept" id="btn-mode2-accept">
                ${EXPERIMENT_CONTENT.interventionModes[2].btnAccept}
              </button>
              <button class="btn-prompt-dismiss" id="btn-mode2-dismiss">
                ${EXPERIMENT_CONTENT.interventionModes[2].btnDismiss}
              </button>
            </div>
          </div>
        `;
      }
      return "";
    }

    return "";
  }

  /**
   * 綁定 AI 介入相關事件
   */
  _bindInterventionEvents(email, uiState) {
    // Mode 1: 點擊求助按鈕
    const mode1Btn = this.container.querySelector("#btn-mode1-ask");
    if (mode1Btn) {
      mode1Btn.addEventListener("click", () => {
        uiState.analysisVisible = true;
        this.session.recordViewAnalysis(this.roundKey, email.id);
        this._renderMailReader();
      });
    }

    // Mode 2: 查看分析
    const mode2AcceptBtn = this.container.querySelector("#btn-mode2-accept");
    if (mode2AcceptBtn) {
      mode2AcceptBtn.addEventListener("click", () => {
        uiState.analysisVisible = true;
        uiState.promptActive = false;
        uiState.promptDismissed = true;
        this.session.recordViewAnalysis(this.roundKey, email.id);
        this._renderMailReader();
      });
    }

    // Mode 2: 忽略提示
    const mode2DismissBtn = this.container.querySelector("#btn-mode2-dismiss");
    if (mode2DismissBtn) {
      mode2DismissBtn.addEventListener("click", () => {
        uiState.promptActive = false;
        uiState.promptDismissed = true;
        this.session.recordIgnorePrompt(this.roundKey, email.id);
        this._renderMailReader();
      });
    }

    // Mode 3: 關閉警示
    const closeAlertBtn = this.container.querySelector("#btn-close-alert");
    if (closeAlertBtn) {
      closeAlertBtn.addEventListener("click", () => {
        uiState.analysisVisible = false;
        uiState.alertClosed = true;
        this.session.recordCloseAlert(this.roundKey, email.id);
        this._renderMailReader();
      });
    }
  }

  /**
   * 綁定底部可信度評定按鈕
   */
  _bindJudgmentEvents(email) {
    const judgeBtns = this.container.querySelectorAll(".judge-btn");
    judgeBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        const val = btn.getAttribute("data-val");
        this.session.recordEmailJudgment(this.roundKey, email.id, val);

        // 重新更新列表與閱讀區按鈕狀態
        this._renderMailList();
        this._renderMailReader();

        // 檢查是否所有信件都已評定
        if (this.session.isRoundEmailsCompleted(this.roundKey, this.emails.length)) {
          this._renderLayout();
        }
      });
    });
  }
}
