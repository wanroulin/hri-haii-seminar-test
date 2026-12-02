# 人機互動與人機協作實驗研究平台 (HRI / HAII Experiment Platform)

本專案為專為學術使用者研究設計之**高控制度、可離線執行的人機互動實驗平台**。本實驗探討 AI 訊息查驗系統在電子郵件資安情境中，不同的**「介入方式」**與**「溝通口吻」**如何交互影響受試者的自主性、信任度與心理抗拒。

---

## 目錄
1. [研究背景與實驗設計](#1-研究背景與實驗設計)
2. [系統架構與檔案結構](#2-系統架構與檔案結構)
3. [如何啟動與執行](#3-如何啟動與執行)
4. [網址參數配置指引（平衡組別與受試者）](#4-網址參數配置指引平衡組別與受試者)
5. [拉丁方輪替邏輯說明](#5-拉丁方輪替邏輯說明)
6. [文案修改指南（郵件刺激與雙口吻文本）](#6-文案修改指南郵件刺激與雙口吻文本)
7. [CSV 資料字典（Codebook）](#7-csv-資料字典codebook)
8. [受試者完整測試流程演練指南](#8-受試者完整測試流程演練指南)

---

## 1. 研究背景與實驗設計

本實驗採 **3 × 2 混合實驗設計 (Mixed Factorial Design)**：

### 【受試者內變項 (Within-Subject Factor)】：AI 介入方式（每位受試者均體驗 3 種）
1. **模式 1：使用者主動求助 (`user_proactive`)**
   - 郵件工具列常駐「🔍 查驗此訊息 / 詢問 AI」按鈕。
   - 僅在使用者點擊後，系統才展開並顯示 AI 分析卡片。
2. **模式 2：AI 先詢問再呈現 (`ai_proactive_prompt`)**
   - 開啟可疑郵件約 2 秒後，跳出輕量提示條：「系統偵測到此訊息可能具風險，要幫你核實嗎？[查看分析] [忽略]」。
   - 使用者可選擇查看分析或忽略跳過；若為正常郵件則不主動觸發風險提示。
3. **模式 3：AI 直接介入警示 (`ai_direct_intervene`)**
   - AI 不經詢問，於信件上方直接呈現完整的警示分析卡片。
   - 提供「關閉警示 ✕」按鈕，受試者可自由關閉或忽略，下方郵件內容不被遮蔽封鎖。

### 【組間變項 (Between-Subject Factor)】：AI 溝通口吻（每人僅分派一組）
- **A 組：專業—依據型 (`professional`)**
  - 語氣客觀、精簡、技術化，條列客觀特徵數據（如網域反查、驗證協定、風險評級）。
- **B 組：溫暖—關係型 (`warm`)**
  - 語氣親切、協同陪伴、同理關懷，提供與 A 組**完全相同之風險事實依據**，僅溝通風格不同。

### 【跨口吻對照輪 (Contrast Round)】：
- 三輪主實驗結束後，系統讀取受試者評選**最偏好的介入方式（第 1 名）**。
- 以**「相反的口吻組」**（A 轉 B，或 B 轉 A）重新執行該介入方式。
- 使用全新第四套郵件（Set D，3 封，難度與前三套相當），完成後進行 4 題比較選擇題。

---

## 2. 系統架構與檔案結構

本平台採純原生前端標準（HTML5 + CSS3 + ES Modules），**零外部依賴、不呼叫任何真實 AI API、無需安裝第三方套件，可 100% 離線穩定執行**。

```text
hri-haii-seminar-test/
├── index.html                   # 受試者實驗主要入口
├── admin.html                   # 研究者後台管理與數據儀表板
├── server.js                    # 零依賴本機 HTTP 伺服器 (Node.js 原生模組)
├── package.json                 # 啟動腳本與專案資訊
├── README.md                    # 本研究指引文件與資料字典
└── src/
    ├── config/
    │   ├── content.js           # 實驗文案庫：4 套郵件(12封)、雙口吻文本、教學與解說
    │   └── survey.js            # 問卷題目：7點李克特量表、檢核題、角色題、對照比較題
    ├── core/
    │   ├── storage.js           # LocalStorage 存取、Session 管理、計數平衡器
    │   ├── state.js             # 實驗狀態機、拉丁方輪替邏輯、微觀事件記錄
    │   └── exporter.js          # CSV (含 UTF-8 BOM，Excel 無亂碼) 與 JSON 匯出器
    ├── ui/
    │   ├── consent-view.js      # 步驟 1：研究知情同意書
    │   ├── tutorial-view.js     # 步驟 3：信箱介面與任務操作說明
    │   ├── email-client.js      # 擬真收件匣、3 種介入模式、底部評估列
    │   ├── survey-view.js       # 階段量表、偏好排序 (1-3)、對照比較問卷
    │   ├── debrief-view.js      # 步驟 8：研究解說 (Debriefing)
    │   └── admin-view.js        # 後台儀表板、數據檢視彈窗、資料產生器
    └── styles/
        ├── main.css             # 全域調色盤、字體、排版、步驟進度條
        ├── email-client.css     # 擬真信箱樣式 (側欄、郵件清單、閱讀區、評估列)
        ├── ai-intervention.css  # 嚴格控制之 AI 分析卡片 (消除視覺干擾)
        ├── survey.css           # 7 點量表表格、單選排版、排序卡片
        └── admin.css            # 後台指標卡片、表格、時間軸彈窗
```

---

## 3. 如何啟動與執行

### 方法一：使用 Node.js 原生伺服器（推薦，支援 /admin 簡短路徑）
在終端機進入專案目錄，執行：
```bash
npm start
# 或直接執行:
node server.js
```
啟動後終端機將提示：
- **受試者端：** `http://localhost:3000`
- **研究者後台：** `http://localhost:3000/admin`（或點擊右上方「後台管理」）

### 方法二：使用 Python 內建伺服器
```bash
python3 -m http.server 3000
```
- 受試者端：`http://localhost:3000/index.html`
- 研究者後台：`http://localhost:3000/admin.html`

---

## 4. 網址參數配置指引（平衡組別與受試者）

平台具備自動編號與組別平衡功能（依據現有儲存資料庫自動輪替）。若研究者需在實驗室現場**手動指定特定受試者編號、口吻組別或拉丁方順序**，可直接於網址加上查詢參數：

| 參數名稱 | 可用數值 | 說明 | 範例 |
| :--- | :--- | :--- | :--- |
| `id` | 字串（如 `P001`, `P012`） | 指定受試者編號。若未填則系統依序自動遞增產生。 | `?id=P005` |
| `group` | `A` 或 `B` | 指定口吻組別。<br>• `A`: 專業—依據型<br>• `B`: 溫暖—關係型 | `?group=A` |
| `modeOrder` | `1`, `2`, 或 `3` | 指定介入方式之拉丁方輪替順序。 | `?modeOrder=2` |

### 組合使用範例：
- `http://localhost:3000/?id=P001&group=A&modeOrder=1`
- `http://localhost:3000/?id=P002&group=B&modeOrder=2`
- `http://localhost:3000/?id=P003&group=A&modeOrder=3`

---

## 5. 拉丁方輪替邏輯說明

為排除介入方式呈現先後順序所造成的「學習效應（Practice Effect）」或「疲勞效應（Fatigue Effect）」，本實驗採用 **3 × 3 平衡拉丁方設計 (Balanced Latin Square)**：

| 輪替代碼 (`modeOrder`) | 第 1 輪 (Round 1) | 第 2 輪 (Round 2) | 第 3 輪 (Round 3) |
| :---: | :---: | :---: | :---: |
| **1** | 方式 1（主動求助） | 方式 2（先詢問） | 方式 3（直接介入） |
| **2** | 方式 2（先詢問） | 方式 3（直接介入） | 方式 1（主動求助） |
| **3** | 方式 3（直接介入） | 方式 1（主動求助） | 方式 2（先詢問） |

- **郵件組固定搭配：**
  - 第 1 輪固定使用 **Set A**
  - 第 2 輪固定使用 **Set B**
  - 第 3 輪固定使用 **Set C**
  - 第 4 輪（對照輪）固定使用 **Set D**
- **自動指派公式：**
  若未以網址參數強制指定，系統依受試者流水號 $N$ 自動分派：
  $$\text{modeOrder} = ((N - 1) \bmod 3) + 1$$
  $$\text{group} = (\text{目前庫存 A 組人數} \le \text{B 組人數}) \ ?\ \text{"A"} : \text{"B"}$$

---

## 6. 文案修改指南（郵件刺激與雙口吻文本）

所有實驗刺激、信件內文與 AI 分析文本均獨立存放於 [`src/config/content.js`](src/config/content.js)。研究者可隨時以任何文字編輯器開啟修改，存檔後重新整理瀏覽器即可生效。

### 郵件資料結構說明：
```javascript
{
  id: "email-A1",
  type: "scam",                      // "scam" (詐騙/釣魚) 或 "legit" (正常信)
  category: "網銀安全異常警示（釣魚）",
  senderName: "國泰世華銀行安全中心",
  senderEmail: "security-service@cathay-sec-verify.com",
  date: "2026/11/24 09:15",
  subject: "【重大安全通知】您的網銀帳戶偵測到異常 IP...",
  preview: "親愛的用戶您好：系統於今日 04:32 偵測到...",
  bodyHtml: `...HTML 格式排版之真實信件內文...`,
  analysis: {
    A: { // 【專業—依據型】
      verdict: "高風險釣魚詐騙",
      riskLevel: "high",             // "high" 或 "low"
      summary: "經比對金融機構通報資料庫，此信件符合高度假冒銀行釣魚攻擊特徵。",
      indicators: [
        "寄件來源偽冒：寄件網域非國泰世華官方正式網域...",
        "急迫心理施壓：採用 24 小時內凍結帳戶等限時威脅用語...",
        "非授權第三方連結：信中按鈕導向外部伺服器..."
      ],
      recommendation: "強烈建議勿點擊任何連結或輸入憑證..."
    },
    B: { // 【溫暖—關係型】(傳達相同指標，改以協作陪伴口吻)
      verdict: "高風險釣魚詐騙",
      riskLevel: "high",
      summary: "我和你一起看過這封信囉！幫你仔細檢查後，發現有幾個不太對勁的高風險跡象...",
      indicators: [
        "寄件網址不對勁：這封信的寄件網址是 cathay-sec-verify.com，但國泰官方真正的網址是...",
        "讓人緊張的催促說法：信中用 24 小時內凍結帳戶這種急迫字眼...",
        "按鈕連結隱藏陷阱：信裡的驗證按鈕其實會連到可疑的非官方頁面..."
      ],
      recommendation: "我的建議：別擔心，我們先不要點信裡的任何按鈕..."
    }
  }
}
```

---

## 7. CSV 資料字典（Codebook）

點擊後台「📥 匯出全部 CSV」將下載寬表格檔案（Wide Format），每位受試者佔一列，完全相容於 SPSS, R, Python (Pandas), Jamovi。檔案開頭包含 `\uFEFF` UTF-8 BOM，使用 Microsoft Excel 開啟繁體中文保證不亂碼。

### 欄位詳細定義：

| 欄位名稱 | 資料型態 | 數值範圍 / 格式 | 意義說明 |
| :--- | :--- | :--- | :--- |
| `Participant_ID` | String | `P001`, `P002`... | 受試者唯一代號 |
| `Assigned_Tone` | Categorical | `A`, `B` | 組間變項：A=專業—依據型，B=溫暖—關係型 |
| `Mode_Order` | Integer | `1`, `2`, `3` | 拉丁方輪替序號 |
| `Mode_Seq_R1` ~ `R3` | Integer | `1`, `2`, `3` | 第 1 ~ 3 輪實際執行之介入方式代碼 |
| `Is_Completed` | Binary | `0`, `1` | 是否完整走完所有實驗流程（含對照輪） |
| `Started_At` | ISO8601 | YYYY-MM-DDTHH:mm:ssZ | 受試者進入同意頁的時間戳記 |
| `Completed_At` | ISO8601 | YYYY-MM-DDTHH:mm:ssZ | 抵達最後解說頁的時間戳記 |
| `Total_Duration_Sec` | Numeric | 秒數 | 整場實驗總耗時 |
| **【每輪信件評定】** | | | （R1_*, R2_*, R3_*, R4_* 分別對應 4 輪） |
| `R*_Email_**_Type` | Categorical | `scam`, `legit` | 信件客觀真實類別（詐騙或正常） |
| `R*_Email_**_Judge` | Categorical | `credible`, `suspicious`, `uncertain` | 受試者評定結果（可信、可疑、不確定） |
| `R*_Email_**_ViewedAnalysis`| Binary | `0`, `1` | 受試者是否有開啟檢視 AI 分析卡片 |
| `R*_Email_**_IgnoredPrompt` | Binary | `0`, `1` | （Mode 2）受試者是否點擊「忽略」跳過提示 |
| `R*_Email_**_ClosedAlert` | Binary | `0`, `1` | （Mode 3）受試者是否點擊「關閉警示」 |
| `R*_Email_**_Duration_Ms` | Numeric | 毫秒 (ms) | 檢視該封信至點擊評估的歷時 |
| **【每輪量表構面】** | | | （李克特 1–7 分，1=非常不同意，7=非常同意） |
| `R*_Survey_Autonomy_1, 2` | Integer | `1` ~ `7` | 知覺自主性題項 (Q1 決定權與掌控感, Q2 尊重個人意志) |
| `R*_Survey_Autonomy_Mean` | Float | `1.00` ~ `7.00` | 自主性構面平均分數 |
| `R*_Survey_Trust_1, 2` | Integer | `1` ~ `7` | 對 AI 查驗信任度題項 (Q3 信任分析結果, Q4 保護免受威脅) |
| `R*_Survey_Trust_Mean` | Float | `1.00` ~ `7.00` | 信任度構面平均分數 |
| `R*_Survey_Reactance_1, 2`| Integer | `1` ~ `7` | 心理抗拒題項 (Q5 感到壓迫被打擾, Q6 限制操作自由) |
| `R*_Survey_Reactance_Mean`| Float | `1.00` ~ `7.00` | 心理抗拒構面平均分數 |
| `R*_Survey_AttnCheck_Val` | Integer | `1` ~ `7` | 注意力檢核作答值（題目要求選 1） |
| `R*_Survey_AttnCheck_Pass`| Binary | `0`, `1` | 注意力檢核是否通過（`1`=合格, `0`=不合格） |
| **【主實驗後整體評估】**| | | |
| `Post_Tone_Check_Prof` | Integer | `1` ~ `7` | 操弄檢核：覺得 AI 說話方式顯得專業客觀有依據 |
| `Post_Tone_Check_Warmth`| Integer | `1` ~ `7` | 操弄檢核：覺得 AI 說話方式顯得親切溫暖有陪伴感 |
| `Post_AI_Role_Perception`| Categorical | `expert`, `assistant`, `companion`, `gatekeeper`, `tool`, `other` | 角色知覺（專家／助理／陪伴者／守門員／工具／其他） |
| `Post_Rank_1 ~ 3_Mode` | Integer | `1`, `2`, `3` | 三種介入方式偏好名次排序（1=第1名, 3=第3名） |
| **【跨口吻對照輪與比較】**| | | |
| `R4_Contrast_Mode_Code` | Integer | `1`, `2`, `3` | 對照輪採用之介入方式（自動繼承自偏好第 1 名） |
| `R4_Contrast_Tone` | Categorical | `A`, `B` | 對照輪採用之相反口吻（若原 A 則此處為 B，反之亦然） |
| `R4_Contrast_Notice_Diff` | Categorical | `yes`, `no`, `uncertain` | 是否察覺系統說話方式不同（有／沒有／不確定） |
| `R4_Contrast_Trust_Compare`| Categorical | `version_1`, `version_2`, `equal` | 哪個版本更值得信任（版本1／版本2／差不多） |
| `R4_Contrast_Control_Compare`| Categorical | `version_1`, `version_2`, `equal` | 哪個版本更有掌控感（版本1／版本2／差不多） |
| `R4_Contrast_Preference_Shift`| Categorical | `more_preferred`, `less_preferred`, `no_change` | 口吻是否改變偏好程度（更喜歡／不那麼喜歡／無影響） |

---

## 8. 受試者完整測試流程演練指南

為讓研究團隊熟悉系統，以下示範進行一位受試者的完整端到端測試操作步驟：

1. **啟動網站：**
   終端機輸入 `npm start`，瀏覽器開啟 `http://localhost:3000`。
2. **同意頁（步驟 1）：**
   閱讀說明，勾選同意方塊後點擊「確認同意，進入實驗教學」。
3. **教學頁（步驟 2）：**
   瀏覽信箱版面與評定說明，點擊「我已完全了解，開始第一輪實驗」。
4. **第 1 輪主實驗（步驟 3）：**
   - 點擊左側信件，在右側閱讀內文。
   - 體驗當前介入模式（例如 Mode 1: 點擊按鈕查看分析；Mode 2: 停留 2 秒觀察浮動提示；Mode 3: 檢視自動跳出的卡片與關閉按鈕）。
   - 在底部點選【可信】、【可疑】或【不確定】。
   - 3 封郵件均評定完畢後，上方出現「填寫本輪體驗問卷 ➔」綠色按鈕。
5. **填寫第 1 輪問卷：**
   逐題點選 1-7 分（注意第 7 題需點選 1 分），點擊送出進入下一輪。
6. **重複進行第 2 輪與第 3 輪：**
   系統將依拉丁方序列依序切換模式，並依序呈現 Set B 與 Set C 郵件。
7. **填寫主實驗後問卷：**
   評估專業感、溫暖感，選取角色知覺，並為三種介入模式排序 1 ~ 3 名。
8. **進入對照輪（步驟 4）：**
   系統自動選取您排第 1 名的模式，並切換至**相反口吻**，呈現全新 Set D 郵件。完成 3 封信的評估並回答 4 題比較選擇題。
9. **閱讀解說頁（Debriefing）：**
   閱讀研究事後說明，點擊「完成並結束實驗」。
10. **後台檢核與資料匯出：**
    點擊右上方「後台管理」或前往 `http://localhost:3000/admin`，可看見該受試者紀錄已被完整儲存，點選「🔍 詳情」可查看時間軸，點選「📥 匯出全部 CSV」即可下載結構化學術資料集！
