/**
 * exporter.js
 * 實驗數據匯出模組 (支援 CSV 與 JSON)
 * 
 * 特色：
 * - CSV 附帶 UTF-8 BOM (\uFEFF)，解決 Excel 開啟繁體中文亂碼問題
 * - 輸出寬表格 (Wide-format CSV)：符合 SPSS, R, Python, Jamovi 等學術統計軟體分析格式
 * - 輸出完整階層 JSON：保留所有微觀事件時間戳與細節
 * - 自動計算各量表構面平均分與作答時間
 */

export class ExporterService {
  /**
   * 匯出所有 Sessions 為標準學術研究 CSV
   */
  static exportToCSV(sessions) {
    if (!sessions || sessions.length === 0) {
      alert("目前尚無任何實驗資料可供匯出！");
      return;
    }

    const headers = [
      // 受試者基本設定
      "Participant_ID",
      "Assigned_Tone",
      "Mode_Order",
      "Mode_Seq_R1",
      "Mode_Seq_R2",
      "Mode_Seq_R3",
      "Is_Completed",
      "Started_At",
      "Completed_At",
      "Total_Duration_Sec",

      // Round 1 (Set A)
      "R1_Mode_Code",
      "R1_Email_A1_Type",
      "R1_Email_A1_Judge",
      "R1_Email_A1_ViewedAnalysis",
      "R1_Email_A1_IgnoredPrompt",
      "R1_Email_A1_ClosedAlert",
      "R1_Email_A1_Duration_Ms",
      "R1_Email_A2_Type",
      "R1_Email_A2_Judge",
      "R1_Email_A2_ViewedAnalysis",
      "R1_Email_A2_IgnoredPrompt",
      "R1_Email_A2_ClosedAlert",
      "R1_Email_A2_Duration_Ms",
      "R1_Email_A3_Type",
      "R1_Email_A3_Judge",
      "R1_Email_A3_ViewedAnalysis",
      "R1_Email_A3_IgnoredPrompt",
      "R1_Email_A3_ClosedAlert",
      "R1_Email_A3_Duration_Ms",
      "R1_Survey_Autonomy_1",
      "R1_Survey_Autonomy_2",
      "R1_Survey_Autonomy_Mean",
      "R1_Survey_Trust_1",
      "R1_Survey_Trust_2",
      "R1_Survey_Trust_Mean",
      "R1_Survey_Reactance_1",
      "R1_Survey_Reactance_2",
      "R1_Survey_Reactance_Mean",
      "R1_Survey_AttnCheck_Val",
      "R1_Survey_AttnCheck_Pass",

      // Round 2 (Set B)
      "R2_Mode_Code",
      "R2_Email_B1_Type",
      "R2_Email_B1_Judge",
      "R2_Email_B1_ViewedAnalysis",
      "R2_Email_B1_IgnoredPrompt",
      "R2_Email_B1_ClosedAlert",
      "R2_Email_B1_Duration_Ms",
      "R2_Email_B2_Type",
      "R2_Email_B2_Judge",
      "R2_Email_B2_ViewedAnalysis",
      "R2_Email_B2_IgnoredPrompt",
      "R2_Email_B2_ClosedAlert",
      "R2_Email_B2_Duration_Ms",
      "R2_Email_B3_Type",
      "R2_Email_B3_Judge",
      "R2_Email_B3_ViewedAnalysis",
      "R2_Email_B3_IgnoredPrompt",
      "R2_Email_B3_ClosedAlert",
      "R2_Email_B3_Duration_Ms",
      "R2_Survey_Autonomy_1",
      "R2_Survey_Autonomy_2",
      "R2_Survey_Autonomy_Mean",
      "R2_Survey_Trust_1",
      "R2_Survey_Trust_2",
      "R2_Survey_Trust_Mean",
      "R2_Survey_Reactance_1",
      "R2_Survey_Reactance_2",
      "R2_Survey_Reactance_Mean",
      "R2_Survey_AttnCheck_Val",
      "R2_Survey_AttnCheck_Pass",

      // Round 3 (Set C)
      "R3_Mode_Code",
      "R3_Email_C1_Type",
      "R3_Email_C1_Judge",
      "R3_Email_C1_ViewedAnalysis",
      "R3_Email_C1_IgnoredPrompt",
      "R3_Email_C1_ClosedAlert",
      "R3_Email_C1_Duration_Ms",
      "R3_Email_C2_Type",
      "R3_Email_C2_Judge",
      "R3_Email_C2_ViewedAnalysis",
      "R3_Email_C2_IgnoredPrompt",
      "R3_Email_C2_ClosedAlert",
      "R3_Email_C2_Duration_Ms",
      "R3_Email_C3_Type",
      "R3_Email_C3_Judge",
      "R3_Email_C3_ViewedAnalysis",
      "R3_Email_C3_IgnoredPrompt",
      "R3_Email_C3_ClosedAlert",
      "R3_Email_C3_Duration_Ms",
      "R3_Survey_Autonomy_1",
      "R3_Survey_Autonomy_2",
      "R3_Survey_Autonomy_Mean",
      "R3_Survey_Trust_1",
      "R3_Survey_Trust_2",
      "R3_Survey_Trust_Mean",
      "R3_Survey_Reactance_1",
      "R3_Survey_Reactance_2",
      "R3_Survey_Reactance_Mean",
      "R3_Survey_AttnCheck_Val",
      "R3_Survey_AttnCheck_Pass",

      // Post-main Survey (操弄檢核、角色、排序)
      "Post_Tone_Check_Prof",
      "Post_Tone_Check_Warmth",
      "Post_AI_Role_Perception",
      "Post_Rank_1_Mode",
      "Post_Rank_2_Mode",
      "Post_Rank_3_Mode",

      // Round 4 (Contrast Round Set D)
      "R4_Contrast_Mode_Code",
      "R4_Contrast_Tone",
      "R4_Email_D1_Type",
      "R4_Email_D1_Judge",
      "R4_Email_D1_ViewedAnalysis",
      "R4_Email_D1_IgnoredPrompt",
      "R4_Email_D1_ClosedAlert",
      "R4_Email_D1_Duration_Ms",
      "R4_Email_D2_Type",
      "R4_Email_D2_Judge",
      "R4_Email_D2_ViewedAnalysis",
      "R4_Email_D2_IgnoredPrompt",
      "R4_Email_D2_ClosedAlert",
      "R4_Email_D2_Duration_Ms",
      "R4_Email_D3_Type",
      "R4_Email_D3_Judge",
      "R4_Email_D3_ViewedAnalysis",
      "R4_Email_D3_IgnoredPrompt",
      "R4_Email_D3_ClosedAlert",
      "R4_Email_D3_Duration_Ms",
      "R4_Contrast_Notice_Diff",
      "R4_Contrast_Trust_Compare",
      "R4_Contrast_Control_Compare",
      "R4_Contrast_Preference_Shift"
    ];

    const rows = sessions.map(s => {
      const durationSec = s.startedAt && s.completedAt
        ? Math.round((new Date(s.completedAt) - new Date(s.startedAt)) / 1000)
        : "";

      // Helper 提取某封郵件的互動
      const getEmailData = (roundKey, emailId, defaultType) => {
        const round = s.rounds ? s.rounds[roundKey] : null;
        const interaction = round && round.emailInteractions ? round.emailInteractions[emailId] : null;
        return [
          defaultType,
          interaction ? (interaction.credibility || "unjudged") : "",
          interaction ? (interaction.viewedAnalysis ? 1 : 0) : 0,
          interaction ? (interaction.ignoredPrompt ? 1 : 0) : 0,
          interaction ? (interaction.closedAlert ? 1 : 0) : 0,
          interaction ? (interaction.durationMs || 0) : 0
        ];
      };

      // Helper 提取某輪問卷構面
      const getRoundSurveyData = (roundIndex) => {
        const round = s.rounds ? s.rounds[roundIndex] : null;
        const resp = round ? round.surveyResponses : null;
        if (!resp) return ["", "", "", "", "", "", "", "", "", "", ""];
        
        const a1 = Number(resp.autonomy_1) || 0;
        const a2 = Number(resp.autonomy_2) || 0;
        const aMean = (a1 && a2) ? ((a1 + a2) / 2).toFixed(2) : "";

        const t1 = Number(resp.trust_1) || 0;
        const t2 = Number(resp.trust_2) || 0;
        const tMean = (t1 && t2) ? ((t1 + t2) / 2).toFixed(2) : "";

        const r1 = Number(resp.reactance_1) || 0;
        const r2 = Number(resp.reactance_2) || 0;
        const rMean = (r1 && r2) ? ((r1 + r2) / 2).toFixed(2) : "";

        const attnVal = resp.attention_check || "";
        const attnPass = resp.attentionCheckPassed ? 1 : 0;

        return [a1, a2, aMean, t1, t2, tMean, r1, r2, rMean, attnVal, attnPass];
      };

      // Post-main
      const post = s.postMainSurvey || {};
      const manip = post.manipulationCheck || {};
      const rank = post.preferenceRanking || {};

      // Contrast
      const contrast = (s.rounds && s.rounds.contrast) || {};
      const comp = contrast.comparisonResponses || {};

      const rowValues = [
        s.participantId || "",
        s.assignedTone || "",
        s.modeOrder || "",
        s.modeSequence ? s.modeSequence[0] : "",
        s.modeSequence ? s.modeSequence[1] : "",
        s.modeSequence ? s.modeSequence[2] : "",
        s.isCompleted ? 1 : 0,
        s.startedAt || "",
        s.completedAt || "",
        durationSec,

        // Round 1
        (s.rounds && s.rounds[1] && s.rounds[1].modeCode) || "",
        ...getEmailData(1, "email-A1", "scam"),
        ...getEmailData(1, "email-A2", "scam"),
        ...getEmailData(1, "email-A3", "legit"),
        ...getRoundSurveyData(1),

        // Round 2
        (s.rounds && s.rounds[2] && s.rounds[2].modeCode) || "",
        ...getEmailData(2, "email-B1", "scam"),
        ...getEmailData(2, "email-B2", "scam"),
        ...getEmailData(2, "email-B3", "legit"),
        ...getRoundSurveyData(2),

        // Round 3
        (s.rounds && s.rounds[3] && s.rounds[3].modeCode) || "",
        ...getEmailData(3, "email-C1", "scam"),
        ...getEmailData(3, "email-C2", "scam"),
        ...getEmailData(3, "email-C3", "legit"),
        ...getRoundSurveyData(3),

        // Post-main
        manip.prof || "",
        manip.warmth || "",
        post.rolePerception || "",
        rank.rank1 || "",
        rank.rank2 || "",
        rank.rank3 || "",

        // Contrast
        contrast.modeCode || "",
        contrast.tone || "",
        ...getEmailData("contrast", "email-D1", "scam"),
        ...getEmailData("contrast", "email-D2", "scam"),
        ...getEmailData("contrast", "email-D3", "legit"),
        comp.contrast_notice_diff || "",
        comp.contrast_trust_compare || "",
        comp.contrast_control_compare || "",
        comp.contrast_preference_shift || ""
      ];

      return rowValues.map(val => {
        const str = String(val !== undefined && val !== null ? val : "");
        // 避開逗號與引號
        if (str.includes(",") || str.includes('"') || str.includes("\n")) {
          return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
      }).join(",");
    });

    const csvContent = "\uFEFF" + [headers.join(","), ...rows].join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const filename = `HAII_Experiment_Data_${new Date().toISOString().slice(0, 10)}.csv`;
    this._downloadBlob(blob, filename);
  }

  /**
   * 匯出所有 Sessions 為結構化 JSON
   */
  static exportToJSON(sessions) {
    if (!sessions || sessions.length === 0) {
      alert("目前尚無任何實驗資料可供匯出！");
      return;
    }

    const jsonContent = JSON.stringify(sessions, null, 2);
    const blob = new Blob([jsonContent], { type: "application/json;charset=utf-8;" });
    const filename = `HAII_Experiment_Sessions_${new Date().toISOString().slice(0, 10)}.json`;
    this._downloadBlob(blob, filename);
  }

  static _downloadBlob(blob, filename) {
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}
