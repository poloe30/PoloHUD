# PoloHUD 35 · Windows x64 版

[简体中文](README.md) · [繁體中文](README.zh-Hant.md) · [English](README.en.md) · [日本語](README.ja.md)

為《斯普拉遁 3》的對戰影片加上動態介面。你可以分開記錄出手、對方倒下和自己收到通知的時間，讓兩側頻譜跟著音樂起伏，並在換鏡時切換特殊武器盤中的 GIF。

[取得免安裝版](https://github.com/poloe30/PoloHUD/releases/tag/v35.0.0) · [完整操作手冊](docs/Guide.zh-Hant.md)

1. 在 **Assets** 下載 **PoloHUD-35-Windows-x64.zip**，完整解壓縮到可寫入的本機資料夾。套件已包含 Python 和 FFmpeg。
2. 雙擊 `开始使用.cmd`，選一小段 16∶9 MP4。想保留遊戲聲音，在音訊視窗按「取消」。需要配樂時可選已混好的音軌，再視需要加入 UTF-8 LRC。
3. 保持命令視窗開啟，用 Chrome 或 Edge 操作。從右上角選繁體中文，在「對戰」選模式。「隊列」記錄對方倒下的時間，「動作」則記自己收到擊倒通知的時間。
4. 點「儲存專案」下載 JSON。點「匯出」選有聲 MP4 或透明 ProRes 4444 MOV。解析度是 1280×720，成品放在 `sessions/專案編號/export/匯出編號/`。

### 使用自己的影片

錄影中原有的遊戲介面會保留。遇到重疊，請關閉對應圖層，或先用剪輯軟體處理舊畫面。圖片、音訊和歌詞需自行準備，戰況由你逐格標記。OBS 直播辨識需要另外串接。日常操作在本機完成，無需 API 金鑰。請保留私人連結和 sessions 資料夾，分享時請用下載的原始 ZIP。