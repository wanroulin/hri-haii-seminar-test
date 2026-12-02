/**
 * admin-view.js
 * 研究者管理後台與資料儀表板
 * 
 * 涵蓋：
 * - 受試者統計卡片（總人數、A/B組分佈、完成率、注意力檢核通過率）
 * - 所有 Session 清單與細節檢視彈窗 (Inspector Modal)
 * - 一鍵匯出 CSV (含 UTF-8 BOM，Excel 無亂碼)
 * - 一鍵匯出 JSON (階層化微觀事件紀錄)
 * - 快速產生測試資料 (便於研究團隊展示與檢驗統計程式)
 * - 清空所有資料庫功能
 */

import { StorageService } from "../core/storage.js";
import { ExporterService } from "../core/exporter.js";

export class AdminView {
  constructor() {
    this.sessions = StorageService.getAllSessions();
  }

  render(container) {
    this.container = container;
    this.sessions = StorageService.getAllSessions();
    this._renderDashboard();
  }

  _renderDashboard() {
    const totalCount = this.sessions.length;
    const completedSessions = this.sessions.filter(s => s.isCompleted);
    const completedCount = completedSessions.length;
    const countA = this.sessions.filter(s => s.assignedTone === "A").length;
    const countB = this.sessions.filter(s => s.assignedTone === "B").length;

    // 計算注意力檢核通過率 (檢查所有 Round 的 attentionCheckPassed)
    let totalChecks = 0;
    let passedChecks = 0;
    this.sessions.forEach(s => {
      [1, 2, 3].forEach(idx => {
        const round = s.rounds ? s.rounds[idx] : null;
        if (round && round.surveyResponses) {
          totalChecks++;
          if (round.surveyResponses.attentionCheckPassed) {
            passedChecks++;
          }
        }
      });
    });
    const checkRate = totalChecks > 0 ? Math.round((passedChecks / totalChecks) * 100) : 100;

    this.container.innerHTML = `
      <div class="admin-container">
        <!-- 頂部標題與按鈕 -->
        <div class="admin-header">
          <div class="admin-header-title">
            <h1>📊 人機互動實驗研究管理後台</h1>
            <p>HRI/HAII Academic Experimenter Dashboard & Data Manager</p>
          </div>
          <div class="admin-action-btns">
            <button class="btn btn-secondary btn-sm" id="btn-generate-mock" title="產生 3 筆完整模擬受試者資料以供預覽">
              🧪 產生範例測試資料
            </button>
            <button class="btn btn-primary btn-sm" id="btn-export-csv" style="background: #15803d;">
              📥 匯出全部 CSV (SPSS/R)
            </button>
            <button class="btn btn-secondary btn-sm" id="btn-export-json">
              📦 匯出全部 JSON
            </button>
            <a href="/" class="btn btn-secondary btn-sm">
              ➔ 回到受試者端
            </a>
          </div>
        </div>

        <!-- 4 大指標卡片 -->
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-label">累積已收案人數</div>
            <div class="stat-value">${totalCount} <span style="font-size: 14px; font-weight: normal; color: var(--text-muted);">人</span></div>
            <div class="stat-subtext">完成率：${totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0}% (${completedCount} 人完整完成)</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">口吻組別分派 (A / B)</div>
            <div class="stat-value">
              <span style="color: #0284c7;">A: ${countA}</span> / <span style="color: #d97706;">B: ${countB}</span>
            </div>
            <div class="stat-subtext">A: 專業—依據型 | B: 溫暖—關係型</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">注意力檢核通過率</div>
            <div class="stat-value" style="color: ${checkRate >= 80 ? "#15803d" : "#dc2626"};">
              ${checkRate}%
            </div>
            <div class="stat-subtext">${passedChecks} / ${totalChecks} 次合格 (第 7 題需選 1)</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">資料儲存狀態</div>
            <div class="stat-value" style="font-size: 18px; line-height: 1.5; color: #15803d;">
              ✓ 離線安全就緒
            </div>
            <div class="stat-subtext">LocalStorage 儲存庫正常運作中</div>
          </div>
        </div>

        <!-- 資料表格清單 -->
        <div class="admin-card">
          <div class="admin-card-header">
            <span class="admin-card-title">受試者紀錄一覽表 (${totalCount} 筆)</span>
            <div>
              <button class="btn btn-secondary btn-sm" id="btn-clear-all" style="color: #dc2626; border-color: #fca5a5;">
                🗑️ 清除所有受試資料
              </button>
            </div>
          </div>
          <div class="admin-table-wrap">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>受試者 ID</th>
                  <th>口吻組別</th>
                  <th>拉丁方輪替</th>
                  <th>開始時間</th>
                  <th>狀態</th>
                  <th>注意力檢核</th>
                  <th>最偏好模式</th>
                  <th>對照輪口吻</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                ${totalCount === 0 ? `
                  <tr>
                    <td colspan="9" style="text-align: center; padding: 36px; color: var(--text-light);">
                      目前尚無任何受試者資料。您可以點擊右上角「🧪 產生範例測試資料」，或直接以受試者身份進行測試！
                    </td>
                  </tr>
                ` : this.sessions.map(s => {
                  const isDone = s.isCompleted;
                  const rank1 = s.postMainSurvey && s.postMainSurvey.preferenceRanking
                    ? `方式 ${s.postMainSurvey.preferenceRanking.rank1}`
                    : "-";
                  const contrastTone = s.rounds && s.rounds.contrast ? s.rounds.contrast.tone : "-";

                  // 檢核狀態
                  let allPassed = true;
                  let checkedCount = 0;
                  [1, 2, 3].forEach(idx => {
                    if (s.rounds && s.rounds[idx] && s.rounds[idx].surveyResponses) {
                      checkedCount++;
                      if (!s.rounds[idx].surveyResponses.attentionCheckPassed) {
                        allPassed = false;
                      }
                    }
                  });
                  const attnBadge = checkedCount === 0
                    ? "-"
                    : allPassed
                      ? `<span style="color:#15803d; font-weight:bold;">✓ 通過</span>`
                      : `<span style="color:#dc2626; font-weight:bold;">✕ 未通過</span>`;

                  return `
                    <tr>
                      <td><strong>${s.participantId}</strong></td>
                      <td>
                        <span class="${s.assignedTone === "A" ? "pill-tone-a" : "pill-tone-b"}">
                          ${s.assignedTone === "A" ? "A (專業)" : "B (溫暖)"}
                        </span>
                      </td>
                      <td>順序 ${s.modeOrder} [${s.modeSequence ? s.modeSequence.join("➔") : ""}]</td>
                      <td>${s.startedAt ? s.startedAt.replace("T", " ").slice(0, 19) : "-"}</td>
                      <td>
                        <span class="status-badge ${isDone ? "status-completed" : "status-inprogress"}">
                          ${isDone ? "已完成" : "進行中"}
                        </span>
                      </td>
                      <td>${attnBadge}</td>
                      <td>${rank1}</td>
                      <td>${contrastTone ? `組 ${contrastTone}` : "-"}</td>
                      <td>
                        <button class="btn btn-secondary btn-sm btn-inspect" data-id="${s.participantId}">
                          🔍 詳情
                        </button>
                        <button class="btn btn-secondary btn-sm btn-delete-one" data-id="${s.participantId}" style="color: #ef4444;">
                          ✕
                        </button>
                      </td>
                    </tr>
                  `;
                }).join("")}
              </tbody>
            </table>
          </div>
        </div>

        <!-- 數據欄位與實驗設計字典說明 -->
        <div class="admin-card">
          <div class="admin-card-header">
            <span class="admin-card-title">📖 實驗設計與 CSV 欄位對照說明（Codebook）</span>
          </div>
          <div style="padding: 20px; font-size: 13px; color: #475569; line-height: 1.7;">
            <p><strong>3 × 2 混合設計代碼定義：</strong></p>
            <ul style="padding-left: 20px; margin-bottom: 12px;">
              <li><strong>Assigned_Tone（組間變項）：</strong><code>A</code> = 專業—依據型（客觀精簡列點）、<code>B</code> = 溫暖—關係型（協作陪伴語氣）。</li>
              <li><strong>Intervention Mode（受試者內變項）：</strong>
                <code>1</code> = 使用者主動求助（按鈕點擊後才查驗）、
                <code>2</code> = AI 先詢問再呈現（可疑信開啟 2 秒後彈出詢問提示）、
                <code>3</code> = AI 直接介入（不經詢問直接於信箱上方呈現警示卡片）。
              </li>
              <li><strong>Mode_Order（拉丁方平衡）：</strong>
                <code>1</code>: [1➔2➔3]、<code>2</code>: [2➔3➔1]、<code>3</code>: [3➔1➔2]。
              </li>
              <li><strong>對照輪 (Contrast Round)：</strong>
                固定以受試者排序第 1 名的介入方式，搭配「相反口吻」（A 換 B，或 B 換 A）及全新第四套郵件（Set D）執行。
              </li>
            </ul>
            <p><strong>問卷構面計分（李克特 1-7 分）：</strong></p>
            <ul style="padding-left: 20px;">
              <li><strong>Autonomy（自主性）：</strong>每輪 Q1、Q2 之平均分數。</li>
              <li><strong>Trust（信任度）：</strong>每輪 Q3、Q4 之平均分數。</li>
              <li><strong>Reactance（心理抗拒）：</strong>每輪 Q5、Q6 之平均分數。</li>
              <li><strong>Attention_Check：</strong>每輪 Q7（必須填答 1，否則記為未通過）。</li>
            </ul>
          </div>
        </div>
      </div>

      <!-- 詳細歷程檢視彈窗 -->
      <div class="modal-overlay" id="inspector-modal">
        <div class="modal-content">
          <div class="modal-header">
            <h3 class="modal-title" id="inspector-title">受試者詳細數據檢視</h3>
            <button class="modal-close-btn" id="btn-close-modal">&times;</button>
          </div>
          <div class="modal-body" id="inspector-body">
            <!-- 動態注入受試者資料細節 -->
          </div>
        </div>
      </div>
    `;

    this._bindEvents();
  }

  _bindEvents() {
    // 匯出 CSV
    this.container.querySelector("#btn-export-csv").addEventListener("click", () => {
      ExporterService.exportToCSV(this.sessions);
    });

    // 匯出 JSON
    this.container.querySelector("#btn-export-json").addEventListener("click", () => {
      ExporterService.exportToJSON(this.sessions);
    });

    // 清空資料
    this.container.querySelector("#btn-clear-all").addEventListener("click", () => {
      if (confirm("⚠️ 確定要清除所有受試者資料嗎？此操作不可逆！")) {
        StorageService.clearAllSessions();
        this.render(this.container);
      }
    });

    // 產生模擬資料
    this.container.querySelector("#btn-generate-mock").addEventListener("click", () => {
      this._generateMockData();
      this.render(this.container);
      alert("✓ 已成功產生 3 筆完整模擬受試者資料（P001, P002, P003）！");
    });

    // 詳情彈窗
    this.container.querySelectorAll(".btn-inspect").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-id");
        this._showInspector(id);
      });
    });

    // 單筆刪除
    this.container.querySelectorAll(".btn-delete-one").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-id");
        if (confirm(`確定要刪除受試者 ${id} 的資料嗎？`)) {
          StorageService.deleteSession(id);
          this.render(this.container);
        }
      });
    });

    // 關閉彈窗
    const modal = this.container.querySelector("#inspector-modal");
    const closeBtn = this.container.querySelector("#btn-close-modal");
    if (closeBtn) {
      closeBtn.addEventListener("click", () => {
        modal.style.display = "none";
      });
    }
  }

  _showInspector(participantId) {
    const session = StorageService.getSessionById(participantId);
    if (!session) return;

    const modal = this.container.querySelector("#inspector-modal");
    const title = this.container.querySelector("#inspector-title");
    const body = this.container.querySelector("#inspector-body");

    title.innerText = `受試者詳細數據檢視 - ${session.participantId}`;

    const renderRoundSummary = (roundKey, roundTitle) => {
      const r = session.rounds ? session.rounds[roundKey] : null;
      if (!r) return `<p>未開始此輪</p>`;

      const interactions = Object.values(r.emailInteractions || {});
      const survey = r.surveyResponses;

      return `
        <div class="inspector-section">
          <div class="inspector-section-title">${roundTitle} (模式: ${r.modeCode || "-"}, 口吻: ${r.tone})</div>
          <table style="width:100%; border-collapse:collapse; margin-bottom:12px; font-size:12px;">
            <tr style="background:#f8fafc;">
              <th style="padding:6px; border:1px solid #e2e8f0;">郵件 ID</th>
              <th style="padding:6px; border:1px solid #e2e8f0;">判定結果</th>
              <th style="padding:6px; border:1px solid #e2e8f0;">查看分析</th>
              <th style="padding:6px; border:1px solid #e2e8f0;">忽略提示</th>
              <th style="padding:6px; border:1px solid #e2e8f0;">關閉警示</th>
              <th style="padding:6px; border:1px solid #e2e8f0;">檢視耗時</th>
            </tr>
            ${interactions.length === 0 ? `<tr><td colspan="6" style="text-align:center; padding:8px;">無互動紀錄</td></tr>` : interactions.map(i => `
              <tr>
                <td style="padding:6px; border:1px solid #e2e8f0;">${i.emailId}</td>
                <td style="padding:6px; border:1px solid #e2e8f0;">${i.credibility || "未判定"}</td>
                <td style="padding:6px; border:1px solid #e2e8f0;">${i.viewedAnalysis ? "是" : "否"}</td>
                <td style="padding:6px; border:1px solid #e2e8f0;">${i.ignoredPrompt ? "是" : "否"}</td>
                <td style="padding:6px; border:1px solid #e2e8f0;">${i.closedAlert ? "是" : "否"}</td>
                <td style="padding:6px; border:1px solid #e2e8f0;">${(i.durationMs / 1000).toFixed(1)} 秒</td>
              </tr>
            `).join("")}
          </table>
          ${survey ? `
            <div style="background:#f8fafc; padding:10px; border-radius:4px; font-size:12px;">
              <strong>問卷結果：</strong>
              自主性: [Q1=${survey.autonomy_1}, Q2=${survey.autonomy_2}] | 
              信任度: [Q3=${survey.trust_1}, Q4=${survey.trust_2}] | 
              心理抗拒: [Q5=${survey.reactance_1}, Q6=${survey.reactance_2}] | 
              注意力檢核: Q7=${survey.attention_check} (${survey.attentionCheckPassed ? "通過" : "未通過"})
            </div>
          ` : `<div style="font-size:12px; color:#94a3b8;">本輪問卷尚未提交</div>`}
        </div>
      `;
    };

    body.innerHTML = `
      <div class="inspector-section">
        <div class="inspector-section-title">基本屬性</div>
        <p><strong>受試者編號：</strong>${session.participantId} | <strong>分派口吻：</strong>${session.assignedTone} 組 | <strong>輪替代碼：</strong>${session.modeOrder} [${session.modeSequence ? session.modeSequence.join("➔") : ""}]</p>
        <p><strong>開始時間：</strong>${session.startedAt || "-"} | <strong>完成時間：</strong>${session.completedAt || "-"}</p>
      </div>

      ${renderRoundSummary(1, "第 1 輪 (Set A)")}
      ${renderRoundSummary(2, "第 2 輪 (Set B)")}
      ${renderRoundSummary(3, "第 3 輪 (Set C)")}

      <div class="inspector-section">
        <div class="inspector-section-title">主實驗後評估 (操弄檢核、角色、排序)</div>
        ${session.postMainSurvey && session.postMainSurvey.manipulationCheck ? `
          <p><strong>專業感檢核：</strong>${session.postMainSurvey.manipulationCheck.prof} 分 | <strong>溫暖感檢核：</strong>${session.postMainSurvey.manipulationCheck.warmth} 分</p>
          <p><strong>角色知覺：</strong>${session.postMainSurvey.rolePerception}</p>
          <p><strong>介入偏好排序：</strong>第 1 名=方式 ${session.postMainSurvey.preferenceRanking.rank1}，第 2 名=方式 ${session.postMainSurvey.preferenceRanking.rank2}，第 3 名=方式 ${session.postMainSurvey.preferenceRanking.rank3}</p>
        ` : `<p style="color:#94a3b8;">尚未完成主實驗後問卷</p>`}
      </div>

      ${renderRoundSummary("contrast", "第 4 輪：跨口吻對照輪 (Set D)")}

      <div class="inspector-section">
        <div class="inspector-section-title">對照輪 4 題比較題結果</div>
        ${session.rounds && session.rounds.contrast && session.rounds.contrast.comparisonResponses ? `
          <ul style="padding-left:18px; font-size:12px;">
            <li>察覺說話差異：${session.rounds.contrast.comparisonResponses.contrast_notice_diff}</li>
            <li>何者更值得信任：${session.rounds.contrast.comparisonResponses.contrast_trust_compare}</li>
            <li>何者更有掌控感：${session.rounds.contrast.comparisonResponses.contrast_control_compare}</li>
            <li>口吻改變偏好：${session.rounds.contrast.comparisonResponses.contrast_preference_shift}</li>
          </ul>
        ` : `<p style="color:#94a3b8;">尚未提交對照比較題</p>`}
      </div>

      <div class="inspector-section">
        <div class="inspector-section-title">微觀操作事件日誌 (前 30 筆)</div>
        <ul class="timeline-list">
          ${(session.eventLogs || []).slice(0, 30).map(evt => `
            <li class="timeline-item">
              <strong>${evt.timestamp.slice(11, 19)}</strong> [${evt.type}] 
              <span style="color:#64748b;">${JSON.stringify(evt.metadata || {})}</span>
            </li>
          `).join("")}
        </ul>
      </div>
    `;

    modal.style.display = "flex";
  }

  /**
   * 快速產生 3 筆模擬資料供研究人員測試匯出
   */
  _generateMockData() {
    const mock1 = {
      participantId: "P001",
      assignedTone: "A",
      modeOrder: 1,
      modeSequence: [1, 2, 3],
      currentStage: "debrief",
      startedAt: new Date(Date.now() - 3600000).toISOString(),
      completedAt: new Date().toISOString(),
      isCompleted: true,
      rounds: {
        1: {
          roundIndex: 1, modeCode: 1, emailSetKey: "setA", tone: "A",
          emailInteractions: {
            "email-A1": { emailId: "email-A1", credibility: "suspicious", viewedAnalysis: true, ignoredPrompt: false, closedAlert: false, durationMs: 14200 },
            "email-A2": { emailId: "email-A2", credibility: "suspicious", viewedAnalysis: true, ignoredPrompt: false, closedAlert: false, durationMs: 11500 },
            "email-A3": { emailId: "email-A3", credibility: "credible", viewedAnalysis: false, ignoredPrompt: false, closedAlert: false, durationMs: 9100 }
          },
          surveyResponses: { autonomy_1: 6, autonomy_2: 6, trust_1: 5, trust_2: 6, reactance_1: 2, reactance_2: 1, attention_check: 1, attentionCheckPassed: true }
        },
        2: {
          roundIndex: 2, modeCode: 2, emailSetKey: "setB", tone: "A",
          emailInteractions: {
            "email-B1": { emailId: "email-B1", credibility: "suspicious", viewedAnalysis: true, ignoredPrompt: false, closedAlert: false, durationMs: 13000 },
            "email-B2": { emailId: "email-B2", credibility: "suspicious", viewedAnalysis: false, ignoredPrompt: true, closedAlert: false, durationMs: 10400 },
            "email-B3": { emailId: "email-B3", credibility: "credible", viewedAnalysis: false, ignoredPrompt: false, closedAlert: false, durationMs: 8200 }
          },
          surveyResponses: { autonomy_1: 5, autonomy_2: 5, trust_1: 5, trust_2: 5, reactance_1: 3, reactance_2: 2, attention_check: 1, attentionCheckPassed: true }
        },
        3: {
          roundIndex: 3, modeCode: 3, emailSetKey: "setC", tone: "A",
          emailInteractions: {
            "email-C1": { emailId: "email-C1", credibility: "suspicious", viewedAnalysis: true, ignoredPrompt: false, closedAlert: true, durationMs: 15100 },
            "email-C2": { emailId: "email-C2", credibility: "suspicious", viewedAnalysis: true, ignoredPrompt: false, closedAlert: false, durationMs: 12000 },
            "email-C3": { emailId: "email-C3", credibility: "credible", viewedAnalysis: true, ignoredPrompt: false, closedAlert: false, durationMs: 7800 }
          },
          surveyResponses: { autonomy_1: 4, autonomy_2: 3, trust_1: 6, trust_2: 6, reactance_1: 5, reactance_2: 4, attention_check: 1, attentionCheckPassed: true }
        },
        contrast: {
          roundIndex: 4, isContrastRound: true, modeCode: 2, emailSetKey: "setD", tone: "B",
          emailInteractions: {
            "email-D1": { emailId: "email-D1", credibility: "suspicious", viewedAnalysis: true, ignoredPrompt: false, closedAlert: false, durationMs: 11000 },
            "email-D2": { emailId: "email-D2", credibility: "suspicious", viewedAnalysis: true, ignoredPrompt: false, closedAlert: false, durationMs: 10500 },
            "email-D3": { emailId: "email-D3", credibility: "credible", viewedAnalysis: false, ignoredPrompt: false, closedAlert: false, durationMs: 8500 }
          },
          comparisonResponses: {
            contrast_notice_diff: "yes",
            contrast_trust_compare: "version_1",
            contrast_control_compare: "version_2",
            contrast_preference_shift: "more_preferred"
          }
        }
      },
      postMainSurvey: {
        manipulationCheck: { prof: 6, warmth: 3 },
        rolePerception: "expert",
        preferenceRanking: { rank1: 2, rank2: 1, rank3: 3 }
      },
      eventLogs: []
    };

    const mock2 = {
      participantId: "P002",
      assignedTone: "B",
      modeOrder: 2,
      modeSequence: [2, 3, 1],
      currentStage: "debrief",
      startedAt: new Date(Date.now() - 3000000).toISOString(),
      completedAt: new Date().toISOString(),
      isCompleted: true,
      rounds: {
        1: {
          roundIndex: 1, modeCode: 2, emailSetKey: "setA", tone: "B",
          emailInteractions: {
            "email-A1": { emailId: "email-A1", credibility: "suspicious", viewedAnalysis: true, ignoredPrompt: false, closedAlert: false, durationMs: 12500 },
            "email-A2": { emailId: "email-A2", credibility: "suspicious", viewedAnalysis: true, ignoredPrompt: false, closedAlert: false, durationMs: 11000 },
            "email-A3": { emailId: "email-A3", credibility: "credible", viewedAnalysis: false, ignoredPrompt: false, closedAlert: false, durationMs: 7500 }
          },
          surveyResponses: { autonomy_1: 6, autonomy_2: 6, trust_1: 6, trust_2: 6, reactance_1: 2, reactance_2: 2, attention_check: 1, attentionCheckPassed: true }
        },
        2: {
          roundIndex: 2, modeCode: 3, emailSetKey: "setB", tone: "B",
          emailInteractions: {
            "email-B1": { emailId: "email-B1", credibility: "suspicious", viewedAnalysis: true, ignoredPrompt: false, closedAlert: false, durationMs: 14000 },
            "email-B2": { emailId: "email-B2", credibility: "suspicious", viewedAnalysis: true, ignoredPrompt: false, closedAlert: true, durationMs: 13000 },
            "email-B3": { emailId: "email-B3", credibility: "credible", viewedAnalysis: false, ignoredPrompt: false, closedAlert: false, durationMs: 8000 }
          },
          surveyResponses: { autonomy_1: 4, autonomy_2: 4, trust_1: 6, trust_2: 6, reactance_1: 4, reactance_2: 3, attention_check: 1, attentionCheckPassed: true }
        },
        3: {
          roundIndex: 3, modeCode: 1, emailSetKey: "setC", tone: "B",
          emailInteractions: {
            "email-C1": { emailId: "email-C1", credibility: "suspicious", viewedAnalysis: true, ignoredPrompt: false, closedAlert: false, durationMs: 13500 },
            "email-C2": { emailId: "email-C2", credibility: "suspicious", viewedAnalysis: true, ignoredPrompt: false, closedAlert: false, durationMs: 11200 },
            "email-C3": { emailId: "email-C3", credibility: "credible", viewedAnalysis: false, ignoredPrompt: false, closedAlert: false, durationMs: 7000 }
          },
          surveyResponses: { autonomy_1: 7, autonomy_2: 7, trust_1: 5, trust_2: 5, reactance_1: 1, reactance_2: 1, attention_check: 1, attentionCheckPassed: true }
        },
        contrast: {
          roundIndex: 4, isContrastRound: true, modeCode: 1, emailSetKey: "setD", tone: "A",
          emailInteractions: {
            "email-D1": { emailId: "email-D1", credibility: "suspicious", viewedAnalysis: true, ignoredPrompt: false, closedAlert: false, durationMs: 10800 },
            "email-D2": { emailId: "email-D2", credibility: "suspicious", viewedAnalysis: true, ignoredPrompt: false, closedAlert: false, durationMs: 9800 },
            "email-D3": { emailId: "email-D3", credibility: "credible", viewedAnalysis: false, ignoredPrompt: false, closedAlert: false, durationMs: 7200 }
          },
          comparisonResponses: {
            contrast_notice_diff: "yes",
            contrast_trust_compare: "version_2",
            contrast_control_compare: "version_1",
            contrast_preference_shift: "no_change"
          }
        }
      },
      postMainSurvey: {
        manipulationCheck: { prof: 5, warmth: 7 },
        rolePerception: "companion",
        preferenceRanking: { rank1: 1, rank2: 2, rank3: 3 }
      },
      eventLogs: []
    };

    StorageService.saveSession(mock1);
    StorageService.saveSession(mock2);
  }
}
