/**
 * survey-view.js
 * 階段量表與問卷元件
 * 
 * 涵蓋：
 * 1. 每輪 7 點李克特問卷（自主性、信任、心理抗拒、注意力檢核）
 * 2. 三輪主實驗後問卷（口吻操弄檢核、角色知覺、介入方式 1-3 偏好排序）
 * 3. 跨口吻對照輪前後過渡與 4 題比較問卷
 * （無任何開放式問答，嚴格資料驗證確保無漏答）
 */

import { SURVEY_CONFIG } from "../config/survey.js";
import { EXPERIMENT_CONTENT } from "../config/content.js";

export class SurveyView {
  constructor(session) {
    this.session = session;
  }

  /**
   * 1. 渲染每輪 7 點李克特體驗問卷
   */
  renderRoundSurvey(container, roundIndex, onSubmitted) {
    const config = SURVEY_CONFIG.roundSurvey;
    const roundData = this.session.data.rounds[roundIndex];
    const modeInfo = EXPERIMENT_CONTENT.interventionModes[roundData.modeCode];

    container.innerHTML = `
      <div class="survey-wrapper">
        <div class="survey-header-box">
          <h2 class="survey-title">第 ${roundIndex} / 3 輪體驗問卷</h2>
          <p class="survey-subtitle">${config.subtitle}</p>
          <div style="margin-top: 8px; font-size: 12px; color: var(--primary-color); font-weight: 600;">
            剛才體驗的介入方式：【${modeInfo.name}】
          </div>
        </div>

        <div class="survey-error-alert" id="survey-error-msg">
          ⚠️ 您尚有題目未作答，請完整填答所有項目後再按送出。
        </div>

        <form id="round-survey-form">
          <div class="likert-table-container">
            <table class="likert-table">
              <thead>
                <tr>
                  <th class="col-question">問卷題目</th>
                  ${SURVEY_CONFIG.likert7Labels.map(l => `<th>${l.value}<br><span style="font-size:10px; font-weight:normal;">${l.label.split(" ")[0]}</span></th>`).join("")}
                </tr>
              </thead>
              <tbody>
                ${config.questions.map(q => `
                  <tr class="likert-row" id="row-${q.id}">
                    <td class="col-question">
                      ${q.text}
                    </td>
                    ${[1, 2, 3, 4, 5, 6, 7].map(val => `
                      <td>
                        <div class="likert-radio-wrap">
                          <input type="radio" name="${q.id}" value="${val}" class="likert-radio" required>
                        </div>
                      </td>
                    `).join("")}
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>

          <div class="card-footer" style="padding-top: 24px;">
            <button type="submit" class="btn btn-primary" id="btn-submit-round-survey">
              提交問卷並進入下一階段 ➔
            </button>
          </div>
        </form>
      </div>
    `;

    const form = container.querySelector("#round-survey-form");
    const errorAlert = container.querySelector("#survey-error-msg");

    form.addEventListener("submit", (e) => {
      e.preventDefault();

      const responses = {};
      let hasError = false;

      config.questions.forEach(q => {
        const selected = form.querySelector(`input[name="${q.id}"]:checked`);
        const row = container.querySelector(`#row-${q.id}`);

        if (!selected) {
          hasError = true;
          row.classList.add("has-error");
        } else {
          row.classList.remove("has-error");
          responses[q.id] = parseInt(selected.value, 10);
        }
      });

      if (hasError) {
        errorAlert.style.display = "block";
        errorAlert.scrollIntoView({ behavior: "smooth" });
        return;
      }

      errorAlert.style.display = "none";
      this.session.saveRoundSurvey(roundIndex, responses);

      if (onSubmitted) {
        onSubmitted();
      }
    });
  }

  /**
   * 2. 渲染三輪主實驗後整體問卷（操弄檢核、角色知覺、偏好排序）
   */
  renderPostMainSurvey(container, onSubmitted) {
    const postConfig = SURVEY_CONFIG.postMainSurvey;

    container.innerHTML = `
      <div class="survey-wrapper">
        <div class="survey-header-box">
          <h2 class="survey-title">${postConfig.title}</h2>
          <p class="survey-subtitle">${postConfig.subtitle}</p>
        </div>

        <div class="survey-error-alert" id="post-survey-error-msg">
          ⚠️ 請確認所有評估項目、角色選擇與偏好排序均已填答完整。
        </div>

        <form id="post-main-survey-form">
          <!-- 1. 口吻操弄檢核 (1-7 Likert) -->
          <div class="survey-section">
            <h3 class="survey-section-title">${postConfig.manipulationCheck.title}</h3>
            <p class="survey-section-instruction">${postConfig.manipulationCheck.instruction}</p>

            <div class="likert-table-container">
              <table class="likert-table">
                <thead>
                  <tr>
                    <th class="col-question">項目</th>
                    ${[1, 2, 3, 4, 5, 6, 7].map(n => `<th>${n}分</th>`).join("")}
                  </tr>
                </thead>
                <tbody>
                  ${postConfig.manipulationCheck.questions.map(q => `
                    <tr class="likert-row" id="row-${q.id}">
                      <td class="col-question">${q.text}</td>
                      ${[1, 2, 3, 4, 5, 6, 7].map(val => `
                        <td>
                          <div class="likert-radio-wrap">
                            <input type="radio" name="${q.id}" value="${val}" class="likert-radio" required>
                          </div>
                        </td>
                      `).join("")}
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          </div>

          <!-- 2. AI 角色知覺 (單選) -->
          <div class="survey-section">
            <h3 class="survey-section-title">${postConfig.rolePerception.title}</h3>
            <p class="survey-section-instruction">${postConfig.rolePerception.instruction}</p>

            <div class="choice-options-list" id="role-options-group">
              ${postConfig.rolePerception.options.map(opt => `
                <label class="choice-label-item" for="role-${opt.value}">
                  <input type="radio" name="ai_role" id="role-${opt.value}" value="${opt.value}" required>
                  <span>${opt.label}</span>
                </label>
              `).join("")}
            </div>
          </div>

          <!-- 3. 三種介入方式偏好排序 (排 1-3) -->
          <div class="survey-section">
            <h3 class="survey-section-title">${postConfig.preferenceRanking.title}</h3>
            <p class="survey-section-instruction">${postConfig.preferenceRanking.instruction}</p>

            <div class="ranking-container">
              ${postConfig.preferenceRanking.modes.map(mode => `
                <div class="ranking-card">
                  <div>
                    <div class="ranking-card-title">${mode.name}</div>
                    <div class="ranking-card-desc">${mode.desc}</div>
                  </div>
                  <div class="ranking-select-wrap">
                    <label class="ranking-select-label">選擇偏好名次：</label>
                    <select class="ranking-select" name="rank_mode_${mode.code}" required>
                      <option value="">-- 請選擇名次 --</option>
                      <option value="1">🥇 第 1 名（最喜歡）</option>
                      <option value="2">🥈 第 2 名（次喜歡）</option>
                      <option value="3">🥉 第 3 名（最不喜歡）</option>
                    </select>
                  </div>
                </div>
              `).join("")}
            </div>
            <div id="ranking-dup-error" style="color: #dc2626; font-size: 12.5px; font-weight: 600; margin-top: 10px; display: none;">
              ⚠️ 三種介入方式的名次不能重複（必須剛好各選第 1、2、3 名）。
            </div>
          </div>

          <div class="card-footer" style="padding-top: 24px;">
            <button type="submit" class="btn btn-primary" id="btn-submit-post-survey">
              完成送出，進入下一環節 ➔
            </button>
          </div>
        </form>
      </div>
    `;

    const form = container.querySelector("#post-main-survey-form");
    const errorAlert = container.querySelector("#post-survey-error-msg");
    const rankError = container.querySelector("#ranking-dup-error");

    // 點選 radio 時增加選中樣式
    container.querySelectorAll(".choice-label-item").forEach(label => {
      const radio = label.querySelector("input[type='radio']");
      radio.addEventListener("change", () => {
        container.querySelectorAll(".choice-label-item").forEach(l => l.classList.remove("selected"));
        if (radio.checked) label.classList.add("selected");
      });
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();

      // 檢查操弄檢核
      const profInput = form.querySelector('input[name="manipulation_prof"]:checked');
      const warmthInput = form.querySelector('input[name="manipulation_warmth"]:checked');
      const roleInput = form.querySelector('input[name="ai_role"]:checked');

      if (!profInput || !warmthInput || !roleInput) {
        errorAlert.style.display = "block";
        errorAlert.scrollIntoView({ behavior: "smooth" });
        return;
      }

      // 檢查排序名次是否有效且不重複
      const rank1Sel = form.querySelector('select[name="rank_mode_1"]').value;
      const rank2Sel = form.querySelector('select[name="rank_mode_2"]').value;
      const rank3Sel = form.querySelector('select[name="rank_mode_3"]').value;

      if (!rank1Sel || !rank2Sel || !rank3Sel) {
        errorAlert.style.display = "block";
        rankError.style.display = "block";
        rankError.scrollIntoView({ behavior: "smooth" });
        return;
      }

      const ranks = [rank1Sel, rank2Sel, rank3Sel];
      const uniqueRanks = new Set(ranks);
      if (uniqueRanks.size !== 3) {
        rankError.style.display = "block";
        errorAlert.style.display = "block";
        rankError.scrollIntoView({ behavior: "smooth" });
        return;
      }

      rankError.style.display = "none";
      errorAlert.style.display = "none";

      // 建立排名對照字典：rank1 對應哪個 modeCode
      const preferenceRanking = {};
      [1, 2, 3].forEach(code => {
        const rankVal = form.querySelector(`select[name="rank_mode_${code}"]`).value;
        preferenceRanking[`rank${rankVal}`] = code;
      });

      const manipulationCheck = {
        prof: parseInt(profInput.value, 10),
        warmth: parseInt(warmthInput.value, 10)
      };

      this.session.savePostMainSurvey(manipulationCheck, roleInput.value, preferenceRanking);

      if (onSubmitted) {
        onSubmitted();
      }
    });
  }

  /**
   * 3. 跨口吻對照輪過渡引導說明
   */
  renderContrastIntro(container, onProceed) {
    const contrastRound = this.session.data.rounds.contrast;
    const topModeCode = contrastRound.modeCode;
    const modeInfo = EXPERIMENT_CONTENT.interventionModes[topModeCode];

    container.innerHTML = `
      <div class="card-container">
        <div class="card-header">
          <h2 class="card-title">最後階段：跨版本對照體驗</h2>
          <p class="card-subtitle">依據您剛才填答的偏好排序，進行最後一次信件檢視任務</p>
        </div>

        <div class="card-body">
          <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 20px; margin-bottom: 24px;">
            <h4 style="color: #15803d; font-size: 16px; margin-bottom: 8px;">
              🎯 您剛才評選最偏好的介入方式為：【${modeInfo.name}】
            </h4>
            <p style="font-size: 13.5px; color: #166534; line-height: 1.6;">
              在接下來的最後一個體驗環節中，系統將**以您最偏好的這個介入方式**，搭配一組全新的 3 封日常郵件供您審視與評估。<br>
              請同樣逐一閱讀每封郵件，並為其評定【可信】、【可疑】或【不確定】。
            </p>
          </div>

          <p style="font-size: 14px; color: #475569; line-height: 1.6;">
            完成這 3 封郵件的評估後，請協助回答最後 4 題比較選擇題，即可完成整場實驗。感謝您的耐心參與！
          </p>
        </div>

        <div class="card-footer">
          <button class="btn btn-primary" id="btn-start-contrast">
            進入對照體驗輪 ➔
          </button>
        </div>
      </div>
    `;

    container.querySelector("#btn-start-contrast").addEventListener("click", () => {
      this.session.logEvent("CONTRAST_INTRO_PROCEEDED");
      if (onProceed) {
        onProceed();
      }
    });
  }

  /**
   * 4. 跨口吻對照輪完成後的 4 題比較問卷
   */
  renderContrastSurvey(container, onSubmitted) {
    const contrastConfig = SURVEY_CONFIG.contrastComparison;

    container.innerHTML = `
      <div class="survey-wrapper">
        <div class="survey-header-box">
          <h2 class="survey-title">${contrastConfig.title}</h2>
          <p class="survey-subtitle">${contrastConfig.subtitle}</p>
        </div>

        <div class="survey-error-alert" id="contrast-survey-error-msg">
          ⚠️ 請回答所有比較問題後再進行送出。
        </div>

        <form id="contrast-survey-form">
          ${contrastConfig.questions.map(q => `
            <div class="survey-question-block" id="block-${q.id}">
              <div class="survey-question-text">${q.text}</div>
              <div class="choice-options-list">
                ${q.options.map(opt => `
                  <label class="choice-label-item" for="${q.id}-${opt.value}">
                    <input type="radio" name="${q.id}" id="${q.id}-${opt.value}" value="${opt.value}" required>
                    <span>${opt.label}</span>
                  </label>
                `).join("")}
              </div>
            </div>
          `).join("")}

          <div class="card-footer" style="padding-top: 24px;">
            <button type="submit" class="btn btn-primary" id="btn-submit-contrast-survey">
              完成評估，查看實驗解說 ➔
            </button>
          </div>
        </form>
      </div>
    `;

    const form = container.querySelector("#contrast-survey-form");
    const errorAlert = container.querySelector("#contrast-survey-error-msg");

    // 點選 radio 時增加選中效果
    container.querySelectorAll(".choice-label-item").forEach(label => {
      const radio = label.querySelector("input[type='radio']");
      radio.addEventListener("change", () => {
        const name = radio.name;
        container.querySelectorAll(`input[name="${name}"]`).forEach(r => {
          r.closest(".choice-label-item").classList.remove("selected");
        });
        if (radio.checked) label.classList.add("selected");
      });
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();

      const responses = {};
      let hasError = false;

      contrastConfig.questions.forEach(q => {
        const selected = form.querySelector(`input[name="${q.id}"]:checked`);
        const block = container.querySelector(`#block-${q.id}`);

        if (!selected) {
          hasError = true;
          block.style.borderColor = "#fca5a5";
        } else {
          block.style.borderColor = "#edf2f7";
          responses[q.id] = selected.value;
        }
      });

      if (hasError) {
        errorAlert.style.display = "block";
        errorAlert.scrollIntoView({ behavior: "smooth" });
        return;
      }

      errorAlert.style.display = "none";
      this.session.saveContrastSurvey(responses);

      if (onSubmitted) {
        onSubmitted();
      }
    });
  }
}
