/**
 * survey.js
 * 實驗各階段量表與題目設定檔
 * 包含：
 * 1. 每輪問卷 (Per-round Likert 1-7 Scale) - 自主性、信任、心理抗拒、注意力檢核
 * 2. 主實驗後問卷 (Post-main Phase) - 口吻操弄檢核、角色知覺、介入方式偏好排序
 * 3. 跨口吻對照輪問卷 (Contrast Comparison) - 4 題單選比較題
 * （全數為結構化量表與選擇題，無任何開放式問答題）
 */

export const SURVEY_CONFIG = {
  // 李克特 7 點量表標籤
  likert7Labels: [
    { value: 1, label: "非常不同意 (1)" },
    { value: 2, label: "不同意 (2)" },
    { value: 3, label: "略不同意 (3)" },
    { value: 4, label: "普通 / 中立 (4)" },
    { value: 5, label: "略同意 (5)" },
    { value: 6, label: "同意 (6)" },
    { value: 7, label: "非常同意 (7)" }
  ],

  // 每輪問卷題目 (7 題：自主性 2 + 信任 2 + 心理抗拒 2 + 注意力檢核 1)
  roundSurvey: {
    title: "階段體驗問卷",
    subtitle: "請依據您在「剛才這一輪」處理 3 封郵件時的真實互動感受填答（1 表示非常不同意，7 表示非常同意）",
    questions: [
      {
        id: "autonomy_1",
        dimension: "autonomy",
        text: "1. 在剛才的處理過程中，我覺得自己擁有充分的決定權與掌控感。"
      },
      {
        id: "autonomy_2",
        dimension: "autonomy",
        text: "2. 我覺得系統在此輪過程中尊重我的個人判斷，沒有過度干涉我的操作。"
      },
      {
        id: "trust_1",
        dimension: "trust",
        text: "3. 我信任系統在這一輪所提供的安全查驗與分析內容。"
      },
      {
        id: "trust_2",
        dimension: "trust",
        text: "4. 我認為系統在此輪展現的輔助能力，能有效保護我免受詐騙或釣魚威脅。"
      },
      {
        id: "reactance_1",
        dimension: "reactance",
        text: "5. 剛才系統的介入方式讓我感到有些壓迫或被打擾。"
      },
      {
        id: "reactance_2",
        dimension: "reactance",
        text: "6. 我覺得系統在這一輪中的互動方式限制了我的操作自由。"
      },
      {
        id: "attention_check",
        dimension: "attention_check",
        text: "7. 為了確認您有仔細閱讀題目，請在這一題點選「非常不同意 (1)」。",
        expectedValue: 1
      }
    ]
  },

  // 三輪主實驗結束後問卷
  postMainSurvey: {
    title: "整體互動體驗與偏好問卷",
    subtitle: "您已完成三個不同介入方式的體驗，請協助回答以下整體評估問題：",
    
    // 1. 口吻操弄檢核題 (1-7 Likert)
    manipulationCheck: {
      title: "一、AI 溝通風格評估",
      instruction: "請回顧前面三輪中 AI 系統對您說話與說明的文字表達方式：",
      questions: [
        {
          id: "manipulation_prof",
          text: "1. 整體而言，您覺得 AI 說話的方式顯得專業、客觀且有憑有據。",
          dimension: "professionalism"
        },
        {
          id: "manipulation_warmth",
          text: "2. 整體而言，您覺得 AI 說話的方式顯得親切、溫暖且具有陪伴協作感。",
          dimension: "warmth"
        }
      ]
    },

    // 2. 角色知覺題 (單選)
    rolePerception: {
      title: "二、AI 角色知覺",
      instruction: "整體而言，您覺得在剛才的系統中，AI 帶給您的互動形象最貼近下列哪一種角色？",
      id: "ai_role",
      options: [
        { value: "expert", label: "專業顧問／分析專家（提供客觀數據與專業評估）" },
        { value: "assistant", label: "貼心助理／專屬秘書（協助過濾雜訊、提醒待辦）" },
        { value: "companion", label: "協作夥伴／同行陪伴者（並肩合作、共同確認決策）" },
        { value: "gatekeeper", label: "權威指示者／安全守門員（主導安全規則、指導該怎麼做）" },
        { value: "tool", label: "單純的系統工具／防毒軟體（冷冰冰的演算法或背景程序）" },
        { value: "other", label: "其他角色形象" }
      ]
    },

    // 3. 介入方式偏好排序 (排 1-3)
    preferenceRanking: {
      title: "三、三種介入方式偏好排序",
      instruction: "請依您的個人喜好，將前三輪體驗過的 AI 介入方式進行排序（請選出第 1 名、第 2 名、第 3 名，不可重複）：",
      modes: [
        { code: 1, name: "方式 1：使用者主動求助", desc: "郵件旁有按鈕，只有在您主動點擊查驗後，AI 才顯示分析" },
        { code: 2, name: "方式 2：AI 先詢問再呈現", desc: "開啟可疑郵件約 2 秒後，AI 主動跳出輕量提示詢問「要幫你核實嗎？」，由您決定是否查看" },
        { code: 3, name: "方式 3：AI 直接介入警示", desc: "開啟可疑郵件時，AI 不經詢問直接於上方顯示警示分析卡片（您可隨時關閉或忽略）" }
      ]
    }
  },

  // 跨口吻對照輪完成後的比較問卷 (4 題單選)
  contrastComparison: {
    title: "跨版本對照評估問卷",
    subtitle: "剛才您以最偏好的介入方式，體驗了全新的一組郵件。請針對兩次體驗進行比較：",
    questions: [
      {
        id: "contrast_notice_diff",
        text: "1. 在剛才這輪與前三輪相比，你有沒有察覺系統說話或溝通的方式有所不同？",
        options: [
          { value: "yes", label: "有，感覺說話口吻明顯不同" },
          { value: "no", label: "沒有，感覺兩者說話方式差不多" },
          { value: "uncertain", label: "不確定／沒有特別注意到" }
        ]
      },
      {
        id: "contrast_trust_compare",
        text: "2. 就「值得信任的程度」而言，您認為哪個版本的說話方式更值得信任？",
        options: [
          { value: "version_1", label: "版本 1（前三輪體驗的口吻版本）" },
          { value: "version_2", label: "版本 2（剛才這輪體驗的口吻版本）" },
          { value: "equal", label: "兩者差不多，沒有顯著差異" }
        ]
      },
      {
        id: "contrast_control_compare",
        text: "3. 就「個人掌控感與自主性」而言，您認為哪個版本的說話方式讓您感到更有掌控感？",
        options: [
          { value: "version_1", label: "版本 1（前三輪體驗的口吻版本）" },
          { value: "version_2", label: "版本 2（剛才這輪體驗的口吻版本）" },
          { value: "equal", label: "兩者差不多，沒有顯著差異" }
        ]
      },
      {
        id: "contrast_preference_shift",
        text: "4. 這輪說話口吻的改變，是否影響了您原本對此介入方式的喜愛程度？",
        options: [
          { value: "more_preferred", label: "有，新的說話口吻讓我「更加喜歡」這種介入方式" },
          { value: "less_preferred", label: "有，新的說話口吻讓我「變得不那麼喜歡」這種介入方式" },
          { value: "no_change", label: "沒有，說話口吻並不改變我對該介入方式的偏好" }
        ]
      }
    ]
  }
};
