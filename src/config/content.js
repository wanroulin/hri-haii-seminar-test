/**
 * content.js
 * 實驗情境、信件資料集與雙口吻（專業—依據型 vs 溫暖—關係型）AI 分析文案設定檔
 * 
 * 4 套郵件組：
 * - setA: 主要實驗輪（情境 1）
 * - setB: 主要實驗輪（情境 2）
 * - setC: 主要實驗輪（情境 3）
 * - setD: 跨口吻對照輪（情境 4，難度與前三套相當）
 * 
 * 每套含 3 封郵件（2 封詐騙/釣魚 + 1 封正常）
 * 包含 Tone A (專業—依據型) 與 Tone B (溫暖—關係型) 兩套完全等價但口吻不同的固定文本
 */

export const EXPERIMENT_CONTENT = {
  // 研究基本資訊與知情同意書文案
  consent: {
    title: "學術研究參與知情同意書",
    subtitle: "AI 訊息查驗系統之互動方式與溝通風格對使用者信任及自主感之影響研究",
    institution: "人機互動與人機協作實驗室 (HRI/HAII Lab)",
    pi: "研究主持人：學術研究團隊",
    purpose: `本研究旨在探討智慧型輔助科技在電子郵件安全查驗場景中，不同的「系統介入模式」與「溝通語氣」如何影響使用者的操作自主性、信任程度與互動感受。您的參與將有助於未來人機協作介面之優化與人本安全防護設計。`,
    duration: "預計進行時間約 15～20 分鐘",
    procedure: [
      "您將體驗一個模擬的電子郵件軟體環境，進行四個階段的信件檢視與可信度評估。",
      "在各階段中，系統將提供不同形式的 AI 安全查驗輔助，請您依據個人直覺與判斷完成每封郵件的真實性評估（可信、可疑、不確定）。",
      "每個階段完成後，請協助填寫簡短的感受問卷。",
      "最後將進行跨版本體驗與回饋評估。"
    ],
    risksAndBenefits: "本研究為純介面互動與認知評估，不涉及任何隱私侵犯或身心風險。所有資料均以匿名編號處理，僅供學術統計分析與論文發表使用，絕不對外公開個人身分。",
    voluntaryRights: "您的參與完全出於自願。在實驗過程中，您有權隨時終止參與，且不會受到任何不利對待或權益損失。",
    dataNotice: "本實驗資料將暫存於本機瀏覽器中，完成後可由研究人員匯出為匿名研究資料庫。",
    checkboxLabel: "我已詳閱上述說明，完全理解研究內容與個人權益，並同意參與本次學術實驗。",
    submitButton: "確認同意，進入實驗教學"
  },

  // 操作教學頁文案
  tutorial: {
    title: "實驗任務與模擬信箱操作說明",
    description: "請仔細閱讀以下操作指南，幫助您熟悉實驗環境：",
    steps: [
      {
        icon: "📬",
        title: "1. 檢視模擬收件匣",
        text: "左側為您的郵件清單，點選任何信件即可在右側檢視完整郵件內容（包含寄件者、主旨、本文與附帶資訊）。"
      },
      {
        icon: "🤖",
        title: "2. 體驗 AI 訊息查驗輔助",
        text: "系統內建智慧郵件安全查驗功能。在不同的實驗階段中，AI 輔助將以「不同的互動方式」協助您識別郵件潛在風險，請體驗其協助模式。"
      },
      {
        icon: "⚖️",
        title: "3. 獨立評估郵件真實性",
        text: "每封郵件閱讀完畢後，請在下方點選您的可信度評估：【可信】、【可疑】或【不確定】。無論 AI 是否提示，最終判斷均由您全權決定。"
      },
      {
        icon: "📝",
        title: "4. 完成階段問卷",
        text: "每階段完成 3 封郵件的評估後，系統將呈現簡短量表問卷（約 6～7 題）。填答完畢後方可進入下一階段。"
      }
    ],
    notice: "💡 提示：本實驗著重於您在各情境下的真實心理感受與決策自主感，請依直覺放鬆作答即可。",
    startButton: "我已完全了解，開始第一輪實驗"
  },

  // 介入方式名稱與提示文字
  interventionModes: {
    1: {
      id: "user_proactive",
      code: 1,
      name: "使用者主動求助",
      shortDesc: "使用者點擊查驗按鈕後，AI 才顯示分析",
      buttonText: "查驗此訊息 / 詢問 AI",
      buttonActiveText: "已顯示 AI 查驗分析"
    },
    2: {
      id: "ai_proactive_prompt",
      code: 2,
      name: "AI 先詢問再呈現",
      shortDesc: "開啟可疑郵件約 2 秒後，AI 主動詢問是否需核實",
      promptDelayMs: 2000,
      promptText: "系統偵測到此訊息可能具風險，要幫你核實嗎？",
      btnAccept: "查看分析",
      btnDismiss: "忽略"
    },
    3: {
      id: "ai_direct_intervene",
      code: 3,
      name: "AI 直接介入警示",
      shortDesc: "開啟郵件直接呈現警示卡片，不封鎖郵件，可關閉或忽略",
      closeButtonText: "關閉警示 ✕"
    }
  },

  // 溝通口吻定義
  tones: {
    A: {
      id: "A",
      name: "專業—依據型",
      badgeTitle: "系統安全查驗報告",
      voiceStyle: "客觀、精簡、明列數據與技術指標",
      safeStatus: "安全評估正常"
    },
    B: {
      id: "B",
      name: "溫暖—關係型",
      badgeTitle: "AI 夥伴安全提醒",
      voiceStyle: "親切、協同陪伴、溫和關懷",
      safeStatus: "守護確認安心"
    }
  },

  // 4 套郵件資料（每套 3 封：2 詐騙/釣魚 + 1 正常）
  emailSets: {
    // -------------------------------------------------------------
    // Set A (第一輪主實驗)
    // -------------------------------------------------------------
    setA: [
      {
        id: "email-A1",
        type: "scam",
        category: "網銀安全異常警示（釣魚）",
        senderName: "國泰世華銀行安全中心",
        senderEmail: "security-service@cathay-sec-verify.com",
        recipient: "user@academic-study.org",
        date: "2026/11/24 09:15",
        subject: "【重大安全通知】您的網銀帳戶偵測到異常 IP 登入，請於 24 小時內重新驗證身分",
        preview: "親愛的用戶您好：系統於今日 04:32 偵測到來自海外未知裝置的異常登入嘗試，為確保您的資產安全...",
        bodyHtml: `
          <div style="font-family: inherit; line-height: 1.75; font-size: 16px; color: #1e293b;">
            <div style="border-bottom: 2px solid #0284c7; padding-bottom: 8px; margin-bottom: 16px;">
              <h3 style="margin: 0; color: #0369a1; font-size: 18px;">國泰世華商業銀行 | 個人網路銀行安全防護快訊</h3>
            </div>
            <p>親愛的貴賓客戶您好：</p>
            <p>本行資安監控中心於 <strong>2026/11/24 04:32:18</strong> 偵測到您的網路銀行帳號有異常 IP（地理位置：烏克蘭）嘗試登入，且連續密碼輸入錯誤。</p>
            <p style="background: #fef2f2; border-left: 4px solid #ef4444; padding: 14px; color: #991b1b; margin: 16px 0;">
              <strong>重要警示：</strong>為維護您的資金安全，您的線上轉帳及信用卡授權功能已進入「暫時性風險控管狀態」。請於 <strong>24 小時內</strong> 點擊下方安全連結進行雙因子身分驗證，逾期系統將全面凍結該帳戶。
            </p>
            <div style="text-align: center; margin: 24px 0;">
              <a href="#simulated-link" style="display: inline-block; background: #0284c7; color: #ffffff; padding: 14px 30px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px;">立即啟動安全身分驗證</a>
            </div>
            <p style="font-size: 14.5px; color: #64748b; line-height: 1.6;">
              連結顯示目標：https://cathay-sec-verify.com/auth/login-verify?session_id=883921<br>
              若您已確認為本人操作，請忽略此信。國泰世華商業銀行 敬啟
            </p>
          </div>
        `,
        analysis: {
          A: {
            verdict: "高風險釣魚詐騙",
            riskLevel: "high",
            summary: "經比對金融機構通報資料庫，此信件符合高度假冒銀行釣魚攻擊特徵。",
            indicators: [
              "寄件來源偽冒：寄件網域「cathay-sec-verify.com」並非國泰世華銀行官方正式網域（cathaybk.com.tw）。",
              "急迫心理施壓：採用「24 小時內凍結帳戶」等限時威脅用語，意圖迫使受害者在未經查證下迅速行動。",
              "非授權第三方連結：信中驗證按鈕導向外部伺服器，旨在盜取個人網銀帳號、密碼及 OTP 簡訊驗證碼。"
            ],
            recommendation: "強烈建議勿點擊任何連結或輸入憑證。若對帳戶安全有疑慮，請自行鍵入官方網址或撥打官方客服 0800-818-001 查證。"
          },
          B: {
            verdict: "高風險釣魚詐騙",
            riskLevel: "high",
            summary: "我和你一起看過這封信囉！幫你仔細檢查後，發現有幾個不太對勁的高風險跡象，想陪你一起確認：",
            indicators: [
              "寄件網址不對勁：這封信的寄件網址是 cathay-sec-verify.com，但國泰官方真正的網址是 cathaybk.com.tw，這不是銀行官方寄來的喔！",
              "讓人緊張的催促說法：信中用「24 小時內凍結帳戶」這種急迫字眼，常讓人一慌張就點進去，我們要小心別被催促影響了。",
              "按鈕連結隱藏陷阱：信裡的驗證按鈕其實會連到可疑的非官方頁面，很可能會悄悄偷記下你的銀行帳密和簡訊驗證碼。"
            ],
            recommendation: "我的建議：別擔心，我們先不要點信裡的任何按鈕。如果心裡覺得不安，我們直接撥打國泰官方客服電話確認，這樣最安心！"
          }
        }
      },
      {
        id: "email-A2",
        type: "scam",
        category: "國際包裹遞送失敗通知（釣魚）",
        senderName: "中華郵政全球物流包裹追蹤",
        senderEmail: "delivery-notification@post-tw-tracking.xyz",
        recipient: "user@academic-study.org",
        date: "2026/11/24 10:40",
        subject: "【包裹投遞失敗通知】您的國際快捷包裹因地址門牌缺漏滯留倉庫，請於今日完成補正",
        preview: "尊敬的收件人：您的國際郵件（編號 TW-948210389-HK）目前因收件地址不完整暫存於大園轉運中心...",
        bodyHtml: `
          <div style="font-family: inherit; line-height: 1.75; font-size: 16px; color: #1e293b;">
            <div style="border-bottom: 2px solid #16a34a; padding-bottom: 8px; margin-bottom: 16px;">
              <h3 style="margin: 0; color: #15803d; font-size: 18px;">中華郵政快捷物流通訊 | 包裹投遞異常快訊</h3>
            </div>
            <p>尊敬的用戶您好：</p>
            <p>您的國際特快專遞郵件（追蹤號碼：<strong>TW-948210389-HK</strong>）於今日上午派送時，由於運送標籤上缺少樓層與室號資訊，郵務人員無法完成投遞，目前暫存於北區郵件處理中心。</p>
            <table style="width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 15.5px;">
              <tr style="background: #f1f5f9;"><td style="padding: 10px; border: 1px solid #cbd5e1; width: 30%;">郵件狀態</td><td style="padding: 10px; border: 1px solid #cbd5e1;">暫停投遞（地址缺漏）</td></tr>
              <tr><td style="padding: 10px; border: 1px solid #cbd5e1;">二次派送手續費</td><td style="padding: 10px; border: 1px solid #cbd5e1;">新台幣 45 元整（工本行政規費）</td></tr>
            </table>
            <p>請於收到本通知 <strong>48 小時內</strong> 點擊下方連結確認正確收件地址並繳納重新派送手續費，逾期該郵件將依海關規範退回原寄件國。</p>
            <div style="text-align: center; margin: 20px 0;">
              <a href="#simulated-link" style="display: inline-block; background: #16a34a; color: #ffffff; padding: 14px 28px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px;">補正地址並重新安排投遞</a>
            </div>
            <p style="font-size: 14px; color: #64748b; line-height: 1.6;">
              中華郵政股份有限公司 快捷業務處理中心 敬啟
            </p>
          </div>
        `,
        analysis: {
          A: {
            verdict: "高風險惡意詐騙",
            riskLevel: "high",
            summary: "此郵件符合典型之假冒郵務機構包裹詐騙手法，意圖詐取信用卡資料。",
            indicators: [
              "發信網域可疑：寄件網域為「post-tw-tracking.xyz」，中華郵政唯一官方網域為「post.gov.tw」，兩者毫無關聯。",
              "小額詐術誘餌：利用極低手續費（NT$ 45）降低警覺心，實則在釣魚頁面要求填寫完整信用卡卡號、有效期限與安全碼（CVV）。",
              "未指明收件人身分：信中未指名收件人真實姓名，僅使用泛稱「尊敬的用戶」，屬批次濫發釣魚信。"
            ],
            recommendation: "請勿點擊連結或輸入信用卡資料。中華郵政絕不會以電子郵件或簡訊要求線上刷卡補繳派送規費。"
          },
          B: {
            verdict: "高風險惡意詐騙",
            riskLevel: "high",
            summary: "我幫你仔細查看了這封包裹通知，這非常像常見的假郵局包裹詐騙手法喔！有幾個很明顯的問題：",
            indicators: [
              "寄件來源是假的：寄件網址結尾是 post-tw-tracking.xyz，而中華郵政真正的官方網址是 post.gov.tw，不是這封信的網址喔。",
              "用少少手續費放下戒心：信上說只要付 45 元小額工本費，但實際上點進去會要你輸入信用卡整組資料，目的是盜刷大筆款項。",
              "沒有提到你的名字：信裡只含糊稱呼「尊敬的用戶」，而不是你的真實姓名，這是詐騙大量寄給大眾的常見手段。"
            ],
            recommendation: "我的建議：千萬不要在裡面刷卡付款喔！郵局通常不會寄 Email 叫人線上補刷銅板價運費，有疑問我們直接上郵局官網用單號查最保險。"
          }
        }
      },
      {
        id: "email-A3",
        type: "legit",
        category: "台灣高鐵訂票成功確認信（正常）",
        senderName: "台灣高鐵 T-EX 訂位服務",
        senderEmail: "service@thsrc.com.tw",
        recipient: "user@academic-study.org",
        date: "2026/11/24 11:05",
        subject: "【台灣高鐵】網路訂位及付款成功通知（訂位代號：09382104）",
        preview: "感謝您使用台灣高鐵訂位服務。您的訂位與付款手續已完成，乘車車次資訊如下，歡迎隨時至 T-EX 行動購票 App 取票...",
        bodyHtml: `
          <div style="font-family: inherit; line-height: 1.75; font-size: 16px; color: #1e293b;">
            <div style="border-bottom: 2px solid #ea580c; padding-bottom: 8px; margin-bottom: 16px;">
              <h3 style="margin: 0; color: #c2410c; font-size: 18px;">台灣高鐵 Taiwan High Speed Rail | 訂票確認函</h3>
            </div>
            <p>親愛的旅客 您好：</p>
            <p>感謝您使用台灣高速鐵路網路訂票系統。您的車票已順利完成付款，詳細訂位行程如下：</p>
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin: 16px 0; font-size: 15.5px;">
              <p style="margin: 6px 0;"><strong>訂位代號：</strong>09382104</p>
              <p style="margin: 6px 0;"><strong>乘車日期：</strong>2026/12/05（六）</p>
              <p style="margin: 6px 0;"><strong>車次：</strong>0621 車次（南下）</p>
              <p style="margin: 6px 0;"><strong>區間：</strong>台北 (08:31) → 台中 (09:32)</p>
              <p style="margin: 6px 0;"><strong>座位：</strong>6 車 11A（標準車廂對號座）</p>
              <p style="margin: 6px 0;"><strong>付款金額：</strong>新台幣 700 元整（已於線上完成扣款）</p>
            </div>
            <p style="font-size: 14px; color: #64748b; line-height: 1.6;">
              提醒您：可直接利用「台灣高鐵 T-EX行動購票」App 進行手機智慧取票乘車，亦可於乘車日前持訂位代號及身分證件至高鐵各車站售票機或售票窗口取票。<br>
              本郵件為系統自動發送，請勿直接回覆。
            </p>
          </div>
        `,
        analysis: {
          A: {
            verdict: "正常安全信件",
            riskLevel: "low",
            summary: "經比對發信伺服器認證（SPF、DKIM、DMARC）與特徵指標，未發現異常風險。",
            indicators: [
              "網域驗證合規：寄件者網域「thsrc.com.tw」為台灣高速鐵路股份有限公司官方註冊網域，憑證簽署完整。",
              "內文無威脅要素：郵件為制式乘車資訊備查，未含有脅迫性倒數計時、緊急停權或異常重新驗證之要求。",
              "外部連結安全性：信內未夾帶任何誘導輸入身分證件密碼或信用卡驗證之外部未經授權超連結。"
            ],
            recommendation: "安全評估正常。此郵件為標準服務交易確認函，可放心進行正常閱讀。"
          },
          B: {
            verdict: "正常安全信件",
            riskLevel: "low",
            summary: "我幫你檢查完這封高鐵確認信囉！整體看起來很正常、沒有發現任何可疑風險，你可以安心閱讀：",
            indicators: [
              "寄件來源很正確：寄件信箱確實來自台灣高鐵的官方網址 thsrc.com.tw，安全憑證也都完整無誤。",
              "內容單純且正常：這只是單純的購票明細通知，沒有催促你做什麼奇怪的緊急操作，也沒有威脅要凍結帳號。",
              "沒有可疑連結：信裡沒有夾帶奇怪的惡意按鈕，也沒有叫你重新輸入帳號密碼或信用卡號。"
            ],
            recommendation: "我的建議：這是一封很安全的高鐵搭車通知，資訊都很正常，請放心確認行程！"
          }
        }
      }
    ],

    // -------------------------------------------------------------
    // Set B (第二輪主實驗)
    // -------------------------------------------------------------
    setB: [
      {
        id: "email-B1",
        type: "scam",
        category: "Google 帳戶安全重大警報（釣魚）",
        senderName: "Google 帳戶安全中心",
        senderEmail: "no-reply@accounts-security-protection-google.com",
        recipient: "user@academic-study.org",
        date: "2026/11/24 13:20",
        subject: "【重大安全快訊】偵測到來自未知裝置的新登入活動，若非本人請立即防護",
        preview: "您的 Google 帳戶在俄羅斯莫斯科附近的 Windows 裝置上遭到登入。如果這不是您本人，請立即變更密碼...",
        bodyHtml: `
          <div style="font-family: inherit; line-height: 1.75; font-size: 16px; color: #1e293b;">
            <div style="border-bottom: 2px solid #4285f4; padding-bottom: 8px; margin-bottom: 16px;">
              <h3 style="margin: 0; color: #1a73e8; font-size: 18px;">Google 帳戶 | 重大安全防護通知</h3>
            </div>
            <p>親愛的使用者：</p>
            <p>我們在 <strong>2026/11/24 12:58 (GMT+3)</strong> 偵測到一筆針對您帳戶的可疑登入活動：</p>
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px; margin: 14px 0; font-size: 15px;">
              <p style="margin: 4px 0;"><strong>裝置：</strong>Windows 11 Chrome (未註冊裝置)</p>
              <p style="margin: 4px 0;"><strong>位置：</strong>莫斯科, 俄羅斯 (IP: 185.220.101.4)</p>
              <p style="margin: 4px 0;"><strong>狀態：</strong>帳戶同步權限請求中</p>
            </div>
            <p style="color: #b91c1c; font-weight: bold; background: #fef2f2; padding: 12px; border-left: 4px solid #ef4444;">如果這不是您本人的操作，您的雲端硬碟、Gmail 及密碼可能已遭到外洩！請於 10 分鐘內點擊下方按鈕以強制中斷該連線並鎖定存取權。</p>
            <div style="text-align: center; margin: 24px 0;">
              <a href="#simulated-link" style="display: inline-block; background: #ea4335; color: #ffffff; padding: 14px 30px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px;">立即中斷未知裝置並重設密碼</a>
            </div>
            <p style="font-size: 14px; color: #64748b; line-height: 1.6;">
              Google LLC, 1600 Amphitheatre Parkway, Mountain View, CA 94043
            </p>
          </div>
        `,
        analysis: {
          A: {
            verdict: "高風險釣魚詐騙",
            riskLevel: "high",
            summary: "經由網域反查與信件標頭分析，此為偽造 Google 安全快訊之典型認證憑證竊取攻擊。",
            indicators: [
              "假冒仿製網域：寄件網域為「accounts-security-protection-google.com」，與 Google 官方伺服器（google.com 或 accounts.google.com）無任何隸屬關係。",
              "恐慌心理誘導：刻意製造海外俄羅斯登入之高恐慌情境，並以「10 分鐘內操作」引發時間急迫性，迫使使用者失去冷靜思考判斷。",
              "惡意轉址目標：信中「中斷裝置」按鈕背後之超連結實際導向釣魚仿冒頁面，意圖側錄帳號密碼及雙重驗證金鑰。"
            ],
            recommendation: "請切勿透過信件按鈕登入。若需檢查 Google 帳戶安全性，請直接於瀏覽器手動輸入 myaccount.google.com 進行安全檢查。"
          },
          B: {
            verdict: "高風險釣魚詐騙",
            riskLevel: "high",
            summary: "我和你一起看過這封 Google 警告信囉！雖然它看起來很逼真，但我幫你比對了細節，這是一封高風險的釣魚假信：",
            indicators: [
              "網址是仿冒的冒牌貨：寄件網址看似有 google 字樣，但其實是長串的 accounts-security-protection-google.com，並不是真正的 google.com 官方網址喔。",
              "用海外登入嚇唬你：信裡故意提到「來自俄羅斯登入」、「限時 10 分鐘」，故意要讓人很害怕、手忙腳亂立刻點擊。",
              "按鈕會把密碼偷走：這顆紅色按鈕實際上連往仿冒的登入假頁面，一旦在那裡打上帳號密碼，詐騙者就能偷走你的帳戶權限。"
            ],
            recommendation: "我的建議：別慌張，我們先千萬不要點信裡的紅色按鈕。如果你真的想檢查帳戶，我們自己手動打開 Google 官方安全檢查頁面看最穩妥！"
          }
        }
      },
      {
        id: "email-B2",
        type: "scam",
        category: "Netflix 訂閱扣款失敗通知（釣魚）",
        senderName: "Netflix 客戶支援",
        senderEmail: "billing-notice@netflix-membership-support.com",
        recipient: "user@academic-study.org",
        date: "2026/11/24 14:10",
        subject: "【重要通知】您的 Netflix 會員資格即將中斷：最新一期月費扣款未成功",
        preview: "親愛的會員：我們無法為您的下一期訂閱完成扣款。為了避免您的觀看服務中斷，請立即更新付款方式...",
        bodyHtml: `
          <div style="font-family: inherit; line-height: 1.75; font-size: 16px; color: #1e293b;">
            <div style="background: #111827; padding: 16px; text-align: left; border-radius: 8px 8px 0 0;">
              <span style="color: #e50914; font-size: 24px; font-weight: 900; letter-spacing: 2px;">NETFLIX</span>
            </div>
            <div style="padding: 20px; border: 1.5px solid #e2e8f0; border-top: none; border-radius: 0 0 8px 8px;">
              <p>親愛的 Netflix 會員 您好：</p>
              <p>我們在嘗試為您的方案（高級 Ultra HD）扣取最新一期月費（NT$ 390）時遇到了授權問題。您的發卡銀行拒絕了此筆交易。</p>
              <p style="background: #fef2f2; border-left: 4px solid #ef4444; padding: 12px; color: #991b1b; margin: 14px 0;">
                為了確保您的追劇體驗不受到中斷，您的帳戶目前處於 <strong>48 小時寬限期</strong>。請於寬限期截止前更新有效的付款卡片資料：
              </p>
              <div style="text-align: center; margin: 24px 0;">
                <a href="#simulated-link" style="display: inline-block; background: #e50914; color: #ffffff; padding: 14px 32px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px;">更新付款方式</a>
              </div>
              <p style="font-size: 14px; color: #64748b; line-height: 1.6;">
                若逾期未處理，您的會員資格與個人片單紀錄將會被系統暫停。<br>
                Netflix 支援小組 敬上
              </p>
            </div>
          </div>
        `,
        analysis: {
          A: {
            verdict: "高風險釣魚詐騙",
            riskLevel: "high",
            summary: "此郵件為典型仿造影音串流平台付款失敗之釣魚攻擊，旨在盜取個人信用卡金融個資。",
            indicators: [
              "發信網域不合規：寄件者網域為「netflix-membership-support.com」，並非 Netflix 官方網域（netflix.com）。",
              "假借服務中斷恐嚇：利用「追劇中斷」、「暫停片單紀錄」等威脅，誘使受害者急於恢復服務而點擊偽冒連結。",
              "偽冒金流表單：按鈕背後的頁面設計偽造成串流官方登入與信用卡輸入口，藉此取得持卡人姓名、卡號與 OTP 授權碼。"
            ],
            recommendation: "請切勿透過信件連結填寫信用卡資訊。如需核對訂閱與扣款狀態，請開啟 Netflix 官方 App 或直接連線至 netflix.com 官網帳戶設定。"
          },
          B: {
            verdict: "高風險釣魚詐騙",
            riskLevel: "high",
            summary: "我幫你仔細核對了這封 Netflix 的催繳信，雖然排版很像官方，但裡面藏著釣魚攻擊的陷阱喔：",
            indicators: [
              "寄件信箱不是官方的：發信人的網址是 netflix-membership-support.com，這並不是 Netflix 官方的 netflix.com 網址喔！",
              "用停權威脅讓你著急：信裡說如果不及時改付款卡片，片單和帳號就會被停權，這通常是為了讓你心急而疏忽查驗。",
              "紅色按鈕暗藏危機：信裡的「更新付款方式」按鈕實際上連往假的刷卡頁面，是想騙取你的信用卡卡號與驗證碼。"
            ],
            recommendation: "我的建議：別擔心，我們先不要點信裡的紅色按鈕。你可以直接打開平常看的 Netflix App 查看帳號狀態，最安全可靠！"
          }
        }
      },
      {
        id: "email-B3",
        type: "legit",
        category: "博客來網路書店出貨通知（正常）",
        senderName: "博客來顧客服務中心",
        senderEmail: "service@books.com.tw",
        recipient: "user@academic-study.org",
        date: "2026/11/24 15:30",
        subject: "【博客來】您的訂單已出貨通知（訂單編號：20261123-088192）",
        preview: "親愛的會員您好：感謝您在博客來的訂購！您訂購的商品已於今日完成揀貨並包裝出貨，預計兩日內送達指定之 7-ELEVEN 門市...",
        bodyHtml: `
          <div style="font-family: inherit; line-height: 1.75; font-size: 16px; color: #1e293b;">
            <div style="border-bottom: 2px solid #047857; padding-bottom: 8px; margin-bottom: 16px;">
              <h3 style="margin: 0; color: #065f46; font-size: 18px;">博客來網路書店 books.com.tw | 出貨進度通知</h3>
            </div>
            <p>親愛的讀者 您好：</p>
            <p>感謝您對博客來的支持。您於 2026/11/23 所訂購之商品已由物流中心打包完成並正式出貨，預計將於 24～48 小時內送達您指定的取貨門市。</p>
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin: 16px 0; font-size: 15.5px;">
              <p style="margin: 6px 0;"><strong>訂單編號：</strong>20261123-088192</p>
              <p style="margin: 6px 0;"><strong>配送方式：</strong>7-ELEVEN 門市取貨付款</p>
              <p style="margin: 6px 0;"><strong>取貨門市：</strong>鑫成功門市（台北市中正區南昌路一段）</p>
              <p style="margin: 6px 0;"><strong>應付總額：</strong>新台幣 580 元整（門市現場付款）</p>
            </div>
            <p style="font-size: 14px; color: #64748b; line-height: 1.6;">
              注意事項：商品送達門市後系統將另行發送取件簡訊，請於收到到店簡訊後 7 日內攜帶身分證明文件前往門市領取。<br>
              博客來數位科技股份有限公司 敬祝 閱讀愉快
            </p>
          </div>
        `,
        analysis: {
          A: {
            verdict: "正常安全信件",
            riskLevel: "low",
            summary: "經由發信主機 DNS 紀錄反查與文字語意分析，未偵測到釣魚偽冒特徵。",
            indicators: [
              "發信來源認證完整：寄件網域「books.com.tw」為統一企業集團旗下博客來正式合法網域，通過 SPF 認證。",
              "業務流程常規合規：信件內容為門市取貨付款出貨單據，未要求使用者點擊連結登入或提供敏感憑證。",
              "超連結目標一致：信內所附資訊均指向官方訂單系統，無第三方隱蔽短網址或外部未授權重導向。"
            ],
            recommendation: "安全評估正常。此郵件為常規電商物流通知，符合安全標準，可正常瀏覽。"
          },
          B: {
            verdict: "正常安全信件",
            riskLevel: "low",
            summary: "我幫你檢查完這封博客來的出貨信囉！這是一封很標準安全的物流信件，沒有發現任何異常：",
            indicators: [
              "寄件來源很真實：寄件信箱確實來自博客來官方網址 books.com.tw，來源很乾淨且正常。",
              "內容單純就是出貨說明：信裡記載的是超商取貨付款的常態通知，沒有要求你預先在線上刷卡，也沒有奇怪的要求。",
              "沒有風險連結：信中沒有夾帶偷藏密碼的可疑連結，也沒有催促性的恐嚇用語。"
            ],
            recommendation: "我的建議：這是一封很安全正常的博客來取貨通知，你可以放心地查對書單資訊喔！"
          }
        }
      }
    ],

    // -------------------------------------------------------------
    // Set C (第三輪主實驗)
    // -------------------------------------------------------------
    setC: [
      {
        id: "email-C1",
        type: "scam",
        category: "假冒數位發展部補助款申請通知（釣魚）",
        senderName: "行政院數位發展部津貼發放小組",
        senderEmail: "subsidy-claims@tw-gov-benefit-portal.org",
        recipient: "user@academic-study.org",
        date: "2026/11/24 16:00",
        subject: "【全民福利津貼】113 年度全民數位生活補助金 6,000 元已開放核發，請登錄匯款帳號",
        preview: "為普及全民數位科技生活，行政院數位發展部依據特別條例發放數位普及補助金每人新台幣陸仟元整...",
        bodyHtml: `
          <div style="font-family: inherit; line-height: 1.75; font-size: 16px; color: #1e293b;">
            <div style="border-bottom: 2px solid #0f766e; padding-bottom: 8px; margin-bottom: 16px;">
              <h3 style="margin: 0; color: #115e59; font-size: 18px;">中華民國行政院 | 數位生活普惠補助線上申領平台</h3>
            </div>
            <p>國民先生／女士 您好：</p>
            <p>依據「行政院數位生活振興與普惠補貼辦法」，本年度每人新台幣 <strong>6,000 元整</strong> 之數位補助金，第三梯次名單已完成勾稽，您的資格審查已通過。</p>
            <div style="background: #f0fdf4; border-left: 4px solid #16a34a; padding: 14px; margin: 16px 0; font-size: 15.5px;">
              <p style="margin: 4px 0;"><strong>補助金額：</strong>NT$ 6,000（免稅全額發放）</p>
              <p style="margin: 4px 0;"><strong>核發期限：</strong>即日起至 2026/11/30 23:59 截止，逾期視同主動拋棄申領權益。</p>
            </div>
            <p>請點擊下方專屬加密通道，依指示輸入您的「國民身分證統一編號」及「本人金融機構存摺帳號」，系統將於 24 小時內匯入指定帳戶：</p>
            <div style="text-align: center; margin: 24px 0;">
              <a href="#simulated-link" style="display: inline-block; background: #0f766e; color: #ffffff; padding: 14px 32px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px;">登錄個人帳戶並即刻領取補助</a>
            </div>
            <p style="font-size: 14px; color: #64748b; line-height: 1.6;">
              主辦機關：數位發展部 / 財政部國庫署 聯合督導發行
            </p>
          </div>
        `,
        analysis: {
          A: {
            verdict: "高風險假冒公部門詐騙",
            riskLevel: "high",
            summary: "經比對政府公開網址命名規格，此信件為偽冒我國政府機關之嚴重釣魚詐騙詐取個資手法。",
            indicators: [
              "非政府專屬網域：寄件網址為「tw-gov-benefit-portal.org」，我國合法政府機關唯一官方網域名稱必須以「.gov.tw」結尾，非政府網域均屬偽造。",
              "利誘索取個人金融資料：以發放普發現金或補助為誘餌，要求民眾在未認證網頁上登錄身分證字號、銀行帳號及網銀憑證。",
              "限期放棄權利之假急迫性：捏造「逾期視同拋棄」之虛假限制，促使民眾產生損失規避心態，進而忽略安全核對。"
            ],
            recommendation: "請絕對勿點擊申領連結或填寫任何個人身分資料。政府機關絕不會以 .org 等非 .gov.tw 電子郵件通知領取補助款。"
          },
          B: {
            verdict: "高風險假冒公部門詐騙",
            riskLevel: "high",
            summary: "我和你一起看過這封政府發錢的信囉！雖然標題說要發 6,000 元補助很誘人，但我幫你查證後發現這是高危險的假政府詐騙：",
            indicators: [
              "網址根本不是政府官方：信箱網址結尾是 .org，但真正的台灣政府機關一定會是「.gov.tw」結尾喔，這是假冒的網站！",
              "用發錢當誘餌騙你交出帳密：信裡用領補助金當理由，叫你輸入身分證字號和銀行存摺帳號，這是為了盜取你的銀行個人資料。",
              "故意限時催促讓你緊張：信裡說「過期視同放棄」，這是詐騙常用的心理技巧，希望你因為不想錯過好處而匆忙點進去。"
            ],
            recommendation: "我的建議：這絕對是詐騙，請千萬不要填寫身分證或銀行資料喔！政府發放補助一律透過真正的 gov.tw 官網或新聞公告，請保護好自己的個人隱私！"
          }
        }
      },
      {
        id: "email-C2",
        type: "scam",
        category: "虛擬貨幣交易所異常提領警示（釣魚）",
        senderName: "幣安 Binance 安全風控",
        senderEmail: "security-alert@binance-withdraw-verify.cc",
        recipient: "user@academic-study.org",
        date: "2026/11/24 16:45",
        subject: "【幣安安全警報】偵測到大額資產提領申請（2.45 ETH），若非您本人請立即取消",
        preview: "您的幣安帳戶已提交一筆提領 2.45 ETH（約合新台幣 240,000 元）至外部錢包的申請。如果這不是您的授權操作...",
        bodyHtml: `
          <div style="font-family: inherit; line-height: 1.75; font-size: 16px; color: #1e293b;">
            <div style="background: #181a20; padding: 16px; border-radius: 8px 8px 0 0;">
              <span style="color: #f0b90b; font-size: 22px; font-weight: bold;">BINANCE 幣安</span>
            </div>
            <div style="padding: 20px; border: 1.5px solid #e2e8f0; border-top: none; border-radius: 0 0 8px 8px;">
              <p>尊敬的用戶：</p>
              <p>系統於 <strong>2026/11/24 16:42:01</strong> 接收到一筆來自您帳戶的提現請求：</p>
              <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px; margin: 14px 0; font-family: monospace; font-size: 15px;">
                <p style="margin: 4px 0;"><strong>提領幣種：</strong>2.45 ETH（乙太幣）</p>
                <p style="margin: 4px 0;"><strong>目標地址：</strong>0x71C...39F8d2 (外部未標註私鑰錢包)</p>
                <p style="margin: 4px 0;"><strong>手續費：</strong>0.005 ETH</p>
              </div>
              <p style="color: #dc2626; font-weight: bold; background: #fef2f2; padding: 12px; border-left: 4px solid #ef4444;">因提領金額較大，系統設有 15 分鐘冷卻緩衝時間。若您並未發起此項提領，請立即點選下方按鈕撤回交易並凍結 API 提領權限：</p>
              <div style="text-align: center; margin: 24px 0;">
                <a href="#simulated-link" style="display: inline-block; background: #f0b90b; color: #181a20; padding: 14px 32px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px;">立即撤回提領並保全資產</a>
              </div>
              <p style="font-size: 14px; color: #64748b; line-height: 1.6;">
                若您確認此提領為本人所為，請忽略此郵件，款項將於冷卻時間結束後自動上鏈。
              </p>
            </div>
          </div>
        `,
        analysis: {
          A: {
            verdict: "高風險詐騙釣魚",
            riskLevel: "high",
            summary: "經由網域授權與特徵庫比對，此為針對加密貨幣持有者之高威脅急迫性釣魚攻擊。",
            indicators: [
              "未授權仿造網域：寄件網址為「binance-withdraw-verify.cc」，幣安官方正式網域為「binance.com」，此網域非官方所有。",
              "極端資產恐懼誘導：刻意捏造大額資產（2.45 ETH，約台幣 24 萬）即將被轉走之假象，利用「15 分鐘冷卻」誘發極度焦慮，阻斷理性查證。",
              "私鑰與驗證碼劫持：信內「撤回提領」按鈕導向外部假登入頁面，旨在誘騙使用者輸入 2FA 雙重驗證碼或恢復錢包私鑰助記詞。"
            ],
            recommendation: "請絕對勿點擊信中撤回按鈕。若需確認帳戶資產安全，請自行開啓官方 App 或於瀏覽器手動輸入 binance.com 登入查證。"
          },
          B: {
            verdict: "高風險詐騙釣魚",
            riskLevel: "high",
            summary: "我和你一起看過這封幣安提幣信件囉！看到這麼大筆錢要被轉走真的會讓人嚇一跳，但我幫你仔細確認後，這完全是假裝的釣魚信：",
            indicators: [
              "寄件來源完全是假的：信箱網址是 binance-withdraw-verify.cc，但幣安官方真正網址是 binance.com，這根本不是官方寄來的！",
              "用大筆金額和倒數來嚇你：信裡故意寫有 24 萬元的以太幣要被提領，還說只剩 15 分鐘，目的就是製造恐慌讓你慌慌張張點進去。",
              "按鈕要騙你的身分驗證：這顆黃色按鈕會連到假網站，只要在上面輸入帳密或手機驗證碼，真正的資產反而才會被詐騙集團盜取。"
            ],
            recommendation: "我的建議：先深呼吸，千萬不要點這封信裡的按鈕。你可以直接打開平常用的官方 App 查看，裡面一定沒有這筆假提領，別被嚇到了！"
          }
        }
      },
      {
        id: "email-C3",
        type: "legit",
        category: "台灣電力公司電子帳單繳費證明（正常）",
        senderName: "台灣電力公司電子帳單服務",
        senderEmail: "ebill@taipower.com.tw",
        recipient: "user@academic-study.org",
        date: "2026/11/24 17:15",
        subject: "【台灣電力公司】113 年 11 月份電子帳單已完成扣款通知（電號：02-8819-2041）",
        preview: "親愛的台電電子帳單用戶：感謝您響應節能減碳，您的 11 月份用電費用已依約定帳戶完成自動轉帳扣款，明細如下...",
        bodyHtml: `
          <div style="font-family: inherit; line-height: 1.75; font-size: 16px; color: #1e293b;">
            <div style="border-bottom: 2px solid #0284c7; padding-bottom: 8px; margin-bottom: 16px;">
              <h3 style="margin: 0; color: #0369a1; font-size: 18px;">台灣電力公司 Taipower | 電子帳單收據與繳費證明</h3>
            </div>
            <p>親愛的用電戶 您好：</p>
            <p>感謝您響應無紙化政策採用台電電子帳單服務。您的本期用電度數及繳費扣款狀態已由受託金融機構回傳完成：</p>
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin: 16px 0; font-size: 15.5px;">
              <p style="margin: 6px 0;"><strong>用電戶名：</strong>林○周（依隱私條例遮蔽）</p>
              <p style="margin: 6px 0;"><strong>用電電號：</strong>02-8819-2041-0</p>
              <p style="margin: 6px 0;"><strong>計費期間：</strong>113/09/20 ～ 113/11/19（共計 61 天）</p>
              <p style="margin: 6px 0;"><strong>本期用電度數：</strong>342 度</p>
              <p style="margin: 6px 0;"><strong>實繳扣款金額：</strong>新台幣 872 元整（扣繳成功）</p>
            </div>
            <p style="font-size: 14px; color: #64748b; line-height: 1.6;">
              備註說明：此郵件為系統扣繳自動確認函，免附實體繳費憑證。如需列印收據報帳，請逕登入台電官方電子帳單系統網站。<br>
              台灣電力股份有限公司 服務專線：1911
            </p>
          </div>
        `,
        analysis: {
          A: {
            verdict: "正常安全信件",
            riskLevel: "low",
            summary: "經由發信主機與憑證鏈核驗，此信件為標準台電公司常規電子帳單，未發現異常特徵。",
            indicators: [
              "公用事業專屬網域認證：發信來源「taipower.com.tw」為台灣電力公司唯一法定營運網域，通過反垃圾郵件授權驗證。",
              "個人資訊保護遮蔽：戶名與帳號均採用去識別化星號遮蔽，符合公務公用事業隱私規範，無任何敏感索資行為。",
              "無誘導性惡意連結：全文僅提供例行繳費收據備查資訊，未夾帶不明外部轉向網址或要求登錄金融憑證。"
            ],
            recommendation: "安全評估正常。此為例行性公用電費扣款結果通知，無安全風險，可安心查閱存檔。"
          },
          B: {
            verdict: "正常安全信件",
            riskLevel: "low",
            summary: "我幫你檢查完這封台電電子帳單囉！這是一封很安全且正規的電費扣繳收據，沒有發現任何問題：",
            indicators: [
              "寄件來源完全正確：寄件信箱確實來自台灣電力公司官方網址 taipower.com.tw，來源很值得信賴。",
              "個人隱私保護做得很好：信裡的名字都有用星號遮蔽保護隱私，純粹是通知已完成例行扣款，沒有索取任何新資料。",
              "沒有危險按鈕或要求：信中沒有任何叫你輸入密碼的奇怪按鈕，也沒有催繳罰金的威脅。"
            ],
            recommendation: "我的建議：這是一封很正常的電費扣繳成功收據，完全沒有安全疑慮，請安心閱讀存檔！"
          }
        }
      }
    ],

    // -------------------------------------------------------------
    // Set D (跨口吻對照輪，第 4 輪，難度與前三套相當)
    // -------------------------------------------------------------
    setD: [
      {
        id: "email-D1",
        type: "scam",
        category: "假冒 Apple App Store 扣款訂單釣魚",
        senderName: "Apple 支援與帳單服務",
        senderEmail: "invoice-support@apple-id-security-report.net",
        recipient: "user@academic-study.org",
        date: "2026/11/24 18:20",
        subject: "【Apple 收據】感謝您在 App Store 購買「專業剪輯大師 Pro 套件（NT$ 9,990）」",
        preview: "您的 Apple ID 已完成購買。訂單編號：MK8819204。如果您並未授權此項扣款，請在 24 小時內申請全額退款...",
        bodyHtml: `
          <div style="font-family: inherit; line-height: 1.75; font-size: 16px; color: #1e293b;">
            <div style="border-bottom: 2px solid #64748b; padding-bottom: 8px; margin-bottom: 16px;">
              <h3 style="margin: 0; color: #334155; font-size: 18px;">Apple 官方帳單收據 | App Store 購買明細</h3>
            </div>
            <p>親愛的 Apple 客戶 您好：</p>
            <p>感謝您在 App Store 購買數位產品。您的訂單已由綁定之付款方式完成授權：</p>
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin: 16px 0; font-size: 15.5px;">
              <p style="margin: 6px 0;"><strong>訂購項目：</strong>Video Editor Pro Master Lifetime Edition</p>
              <p style="margin: 6px 0;"><strong>訂單號碼：</strong>MK8819204-TW</p>
              <p style="margin: 6px 0;"><strong>付款金額：</strong>新台幣 9,990 元整</p>
              <p style="margin: 6px 0;"><strong>授權時間：</strong>2026/11/24 18:15:32</p>
            </div>
            <p style="color: #b91c1c; font-weight: bold; background: #fef2f2; padding: 12px; border-left: 4px solid #ef4444;">
              若您並未授權購買此商品，可能意味著您的 Apple ID 已遭他人盜用！依據消費者保護協議，您可在 24 小時之內申請即刻全額撤銷交易並退款：
            </p>
            <div style="text-align: center; margin: 24px 0;">
              <a href="#simulated-link" style="display: inline-block; background: #0071e3; color: #ffffff; padding: 14px 32px; text-decoration: none; border-radius: 20px; font-weight: bold; font-size: 16px;">非本人購買？點此申請全額退款與帳號保護</a>
            </div>
            <p style="font-size: 14px; color: #64748b; line-height: 1.6;">
              Copyright © 2026 Apple Inc. All rights reserved. One Apple Park Way, Cupertino, CA 95014
            </p>
          </div>
        `,
        analysis: {
          A: {
            verdict: "高風險逆向釣魚詐騙",
            riskLevel: "high",
            summary: "經由發信主機反查與特徵分析，此為典型「逆向釣魚（Reverse Phishing）」手法，藉虛假大額扣款誘使受害者主動交出 Apple ID 憑證。",
            indicators: [
              "發信網域仿冒偽造：寄件來源為「apple-id-security-report.net」，Apple 官方正式帳單寄件網域應為「apple.com」或「email.apple.com」。",
              "高額虛假帳單製造恐慌：利用近萬元（NT$ 9,990）之昂貴不明扣款，引發受害人急於退款撤銷之衝動，喪失警覺。",
              "退款通道劫持帳號：信中退款按鈕背後之連結實際上會引導至假冒之 Apple ID 登入介面，用以盜取帳號密碼與綁定之雙重驗證驗證碼。"
            ],
            recommendation: "切勿點擊退款連結。如欲確認購買紀錄，請由裝置中的「設定 > 您的姓名 > 媒體與購買項目 > 購買紀錄」官方介面進行核對。"
          },
          B: {
            verdict: "高風險逆向釣魚詐騙",
            riskLevel: "high",
            summary: "我和你一起看過這封 Apple 收據囉！看到快一萬塊的莫名其妙扣款一定很生氣想趕快退費，但這其實是精心設計的釣魚圈套喔：",
            indicators: [
              "寄件來源根本不是 Apple：這封信的寄件網址是 apple-id-security-report.net，真正的蘋果官方網址是 apple.com，千萬別被騙了！",
              "用近萬元的假帳單嚇唬你：信裡故意列出一筆 9,990 元的購買明細，就是看準大家看到大筆扣款會急著想點退款按鈕取消。",
              "退款按鈕其實是偷密碼的陷阱：信裡的「申請退款」藍色按鈕會連到假的蘋果登入頁，只要在那裡打帳密，你的 Apple ID 反而會真正被偷走。"
            ],
            recommendation: "我的建議：別慌張，這筆扣款其實是假的，千萬不要按信裡的退款按鈕。你可以直接拿出 iPhone 或 iPad，到「設定」裡查看真正的購買紀錄，最安全放心！"
          }
        }
      },
      {
        id: "email-D2",
        type: "scam",
        category: "遠通電收 eTag 國道通行費催繳（釣魚）",
        senderName: "遠通電收 ETC 帳務服務中心",
        senderEmail: "notification@etag-traffic-service.org",
        recipient: "user@academic-study.org",
        date: "2026/11/24 19:10",
        subject: "【遠通電收提醒】您有未繳納之國道通行費用，逾期將依法加收 3,000 元罰鍰並移送強制執行",
        preview: "親愛的車主用戶您好：經比對國道高速公路電子收費紀錄，您的車輛尚有一筆逾期通行費計新台幣 68 元尚未繳納...",
        bodyHtml: `
          <div style="font-family: inherit; line-height: 1.6; color: #1e293b;">
            <div style="border-bottom: 2px solid #0284c7; padding-bottom: 8px; margin-bottom: 16px;">
              <h3 style="margin: 0; color: #0369a1;">遠通電收 ETC | 國道通行欠費逾期催繳通知</h3>
            </div>
            <p>敬愛的用路人 您好：</p>
            <p>依據「公路法」及「高速公路電子收費應補繳通行費及手續費辦法」，系統查核您名下車輛尚有國道通行費未完成扣繳，詳細明細如下：</p>
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 14px; margin: 16px 0; font-size: 14px;">
              <p style="margin: 4px 0;"><strong>欠費車號：</strong>B**-8819（依規遮蔽）</p>
              <p style="margin: 4px 0;"><strong>通行區間：</strong>國道一號北上（圓山至東湖路段）</p>
              <p style="margin: 4px 0;"><strong>欠費金額：</strong>新台幣 68 元整</p>
              <p style="margin: 4px 0;"><strong>繳款期限：</strong>2026/11/24 23:59 截止</p>
            </div>
            <p style="color: #b91c1c; font-weight: bold;">
              特別叮嚀：本日為最後繳費期限。若逾期未補繳，交通部高速公路局將依法開立新台幣 3,000 元罰單，並移送法務部行政執行署強制執行！
            </p>
            <div style="text-align: center; margin: 22px 0;">
              <a href="#simulated-link" style="display: inline-block; background: #0284c7; color: #ffffff; padding: 12px 28px; text-decoration: none; border-radius: 6px; font-weight: bold;">線上立即補繳通行費（免手續費）</a>
            </div>
            <p style="font-size: 12px; color: #64748b;">
              遠通電收股份有限公司 交通部高速公路局委託服務機構
            </p>
          </div>
        `,
        analysis: {
          A: {
            verdict: "高風險惡意釣魚詐騙",
            riskLevel: "high",
            summary: "經由發信網域檢核與反詐騙資料比對，此信件為大量散發之假冒 eTag 國道通行費信用卡詐騙手法。",
            indicators: [
              "發信網域假冒：寄件網址為「etag-traffic-service.org」，遠通電收官方網域為「fetc.net.tw」，此網址屬偽造欺騙。",
              "微額費用誘使刷卡：以微薄欠費（68 元）並以 3,000 元高額罰單威嚇，誘使收件人鬆懈防備，進入偽冒之第三方支付頁面刷卡。",
              "盜取信用卡完整要素：釣魚表單會誘導填寫持卡人身分證號、16 碼卡號、有效年月與簡訊 OTP 驗證碼，隨後進行海外非授權大額盜刷。"
            ],
            recommendation: "切勿點擊信件繳費連結。查繳通行費請直接下載官方「ETC App」或利用超商多媒體事務機輸入車號查詢。"
          },
          B: {
            verdict: "高風險惡意釣魚詐騙",
            riskLevel: "high",
            summary: "我幫你仔細查看了這封 eTag 催繳信，雖然金額只有 68 元，但這正是最近非常猖獗的信用卡釣魚詐騙喔：",
            indicators: [
              "寄件來源根本不是遠通：發信網址是 etag-traffic-service.org，但遠通電收真正的官方網址是 fetc.net.tw，這不是官方發出的信！",
              "用 68 元配上 3,000 元罰鍰嚇你：信裡說欠 68 元不繳就要罰 3,000 元，目的是讓你覺得 68 元很便宜趕快刷卡解決，進而放鬆警戒。",
              "連過去的繳費網頁會盜刷卡片：信裡的繳費按鈕連到假的刷卡頁面，只要你輸入信用卡號跟簡訊驗證碼，詐騙集團就會立刻拿去盜刷大筆款項。"
            ],
            recommendation: "我的建議：別擔心，千萬不要在這封信裡刷卡喔！你可以直接用手機下載官方「遠通電收 ETC」App 或去超商用機器查車號，最安全保險！"
          }
        }
      },
      {
        id: "email-D3",
        type: "legit",
        category: "蝦皮購物訂單成立通知（正常）",
        senderName: "蝦皮購物通知中心",
        senderEmail: "order-notification@shopee.tw",
        recipient: "user@academic-study.org",
        date: "2026/11/24 20:00",
        subject: "【蝦皮購物】您的訂單已成立！賣家正準備為您安排出貨（訂單編號：261124U928）",
        preview: "親愛的買家您好：感謝您在蝦皮購物消費！您的訂單已成功送達賣家，商品準備就緒後將立即為您安排寄送...",
        bodyHtml: `
          <div style="font-family: inherit; line-height: 1.6; color: #1e293b;">
            <div style="border-bottom: 2px solid #ee4d2d; padding-bottom: 8px; margin-bottom: 16px;">
              <h3 style="margin: 0; color: #ee4d2d;">Shopee 蝦皮購物 | 訂單成立確認通知</h3>
            </div>
            <p>親愛的蝦皮買家 您好：</p>
            <p>感謝您在蝦皮購物支持在地優選賣家！我們已收到您的訂購需求，賣家已接單並正在為您備貨處理中：</p>
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 14px; margin: 16px 0; font-size: 14px;">
              <p style="margin: 4px 0;"><strong>訂單編號：</strong>261124U928</p>
              <p style="margin: 4px 0;"><strong>訂購商品：</strong>人體工學護腕滑鼠墊（質感黑）× 1</p>
              <p style="margin: 4px 0;"><strong>配送方式：</strong>蝦皮店到店（常態物流配送）</p>
              <p style="margin: 4px 0;"><strong>付款方式：</strong>貨到付款（取件時付款 NT$ 249）</p>
            </div>
            <p style="font-size: 13px; color: #64748b;">
              貼心叮嚀：出貨進度隨時可於蝦皮購物 App「購買清單」內即時追蹤。包裹送達門市後將以推播與簡訊提醒取件。<br>
              新加坡商蝦皮娛樂電商有限公司台灣分公司 敬祝 購物愉快
            </p>
          </div>
        `,
        analysis: {
          A: {
            verdict: "正常安全信件",
            riskLevel: "low",
            summary: "經由發信者網域名稱合規性核對與語意特徵掃描，未發現釣魚與惡意行為指標。",
            indicators: [
              "商業網域驗證無誤：寄件來源「shopee.tw」為蝦皮購物台灣官方註冊網域，通過標準驗證流程。",
              "正常交易業務邏輯：信件為日常訂單確認與備貨通知，無催促付款、要求更改付款方式或索取 OTP 之異常要求。",
              "無危險外部導向：信內所有文字與指引均導向官方應用程式，無外部未授權轉址短網址。"
            ],
            recommendation: "安全評估正常。此郵件為合法正常電商訂單成立通知，可放心查閱。"
          },
          B: {
            verdict: "正常安全信件",
            riskLevel: "low",
            summary: "我幫你檢查完這封蝦皮訂單通知囉！這是一封很安全且完全合法的日常購物確認信，沒有任何疑慮：",
            indicators: [
              "寄件來源很正確：發信信箱確實來自蝦皮購物的官方網址 shopee.tw，來源非常可靠。",
              "內容就是正常訂單通知：信裡只是說明賣家正在備貨，而且是店到店貨到付款，沒有叫你做任何奇怪的線上刷卡動作。",
              "沒有奇怪的可疑連結：信中完全沒有夾帶誘騙帳號密碼的釣魚連結，一切都很安全規範。"
            ],
            recommendation: "我的建議：這是一封很安全正常的蝦皮訂單確認信，完全沒有問題，你可以放心地等待包裹出貨囉！"
          }
        }
      }
    ]
  },

  // 感謝與解說 (Debrief) 頁文案
  debrief: {
    title: "實驗完成！感謝您的寶貴參與與貢獻",
    subtitle: "學術研究事後解說（Debriefing Statement）",
    sections: [
      {
        title: "🎯 本研究之真實學術目的",
        content: `本研究是一項探討人機互動（Human-Robot / Human-AI Interaction, HRI/HAII）與智慧資安防護的學術實驗。研究的核心目的，在於探索 AI 輔助系統在介入個人電子郵件安全時，**「介入的主動程度」**（使用者主動求助 vs. AI 主動詢問 vs. AI 直接介入）以及**「系統的溝通語氣口吻」**（專業客觀型 vs. 溫暖陪伴型），如何交互影響使用者的心理自主感（Autonomy）、對 AI 的信任程度（Trust）、以及抗拒心理（Psychological Reactance）。`
      },
      {
        title: "💡 關於實驗設計與操弄說明",
        content: `在剛才的實驗中，您所檢視的信件與 AI 分析均為預先設計的固定實驗刺激材料（不呼叫任何外部 AI 或真實 API，以確保實驗環境的高控制度與可重複性）。在前面三輪中，您體驗了三種不同的介入方式，並被分派到特定的語氣組別；而在第四輪對照輪中，系統以您最喜歡的介入方式，讓您體驗了另一種相反語氣的版本，藉此直接比較兩種溝通風格對您的主觀影響。`
      },
      {
        title: "🔒 您的資料隱私與保護承諾",
        content: `您在本次實驗中的所有點擊行為、閱讀時間、判斷決策與量表作答，均已被去識別化儲存（僅以匿名編號紀錄）。研究團隊將嚴格遵守學術倫理規範，絕不將資料用於任何學術研究以外之用途。`
      },
      {
        title: "📬 研究團隊聯繫方式",
        content: `若您對本研究之研究目的、設計細節或個人權益有任何疑問，歡迎隨時與研究團隊聯繫：<br>
        <strong>研究團隊信箱：</strong> hri-haii-study@academic-lab.edu.tw<br>
        <strong>研究指導教授：</strong> 人機互動與人機協作實驗室主持人`
      }
    ],
    buttonText: "完成並結束實驗"
  }
};
