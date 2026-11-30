# AI教師工作流研習學習站

2026-12-02錦湖國小13:30–16:00；陳賢宗／黑熊老師。

[正式網站](https://prayer168.github.io/ai-teacher-workflow-workshop/)

新版2026-11-30-illustrated包含80張獨立完整圖像投影片、同頁序PDF／PPTX（含講師備忘）、圖像ZIP與逐頁文字稿、來源、提示詞。原版2026-09-24完整80頁另行保留。四次實作對應新版16、34、45、55頁。

播放器支援原生Fullscreen API、填滿視窗備援、可隱藏控制列、縮圖、頁碼跳轉、鍵盤左右鍵／Home／End／Esc、自動播放及末頁停止、放大與載入重試。手機／平板RWD等比例顯示，文字稿及配套可展開。頁碼保留於sessionStorage；26欄學習單保存在localStorage，保留既有JSON備份、Markdown與列印功能。

全部學生作品、對話與介面為自編示例或流程示意。數據為教學用模擬資料，非學生實測；不能作研究證據。本站不公開私人技能原檔，不接收學習單或呼叫付費AI模型。

生成工具為Codex內建image_gen；內部模型版本未揭露。每頁規格及重製提示詞在authoring/；逐頁狀態與檔案雜湊在qa/。完整修訂、測試結果及實機測試限制見[驗收紀錄](downloads/acceptance-report.md)。

本機以HTTP伺服器開啟，例如 `python -m http.server 8937`。JavaScript語法檢查：`node --check app.js`、`node --check deck-player.js`。觸控邏輯測試：`node authoring/test-player.cjs`。下載內容比對：`python authoring/validate-downloads.py`（需製作工作區的.build/slides JPEG來源）。
