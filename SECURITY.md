# PoloHUD 安全说明 · Security

首次启动仅从 PyPI 文件服务下载锁定的运行组件，逐个比对 SHA-256。请保留完整目录。电脑已有本机视频服务在运行时，应尽快完成工作并关闭窗口。建议使用最新的 Windows x64 便携包。请从本仓库的 Releases 获取 ZIP 和同名 .sha256 文件。用 PowerShell 在下载目录核对摘要。

```powershell
Get-FileHash -LiteralPath .\PoloHUD-36-Windows-x64.zip -Algorithm SHA256
```

- 便携版使用随包提供的独立运行时，普通用户权限即可运行。下载包未使用个人发布者证书签名。若系统拦截，请核对下载来源、校验值和本机安全提示，保留系统防护。
- 服务仅绑定本机回环，使用随机访问路径。请将编辑地址留在本机。关闭服务窗口即可结束本次访问。会话中保存的剪辑素材和导出文件仍在电脑上，使用共享电脑时请使用自己的 Windows 账户。
- 工具只加载安装目录中的程序文件。录像、音频、歌词、动图和工程 JSON 请使用可信来源。外部 AI 助手需要你自行选择，其授权和联网设置独立于工具。
- 请勿将 sessions 目录、私密录像、登录信息或含访问地址的截图发到公开 Issue。报告问题时附版本、复现步骤及脱敏错误信息即可。

## English

Use the current release from this repository. Verify its SHA-256 digest before extraction. The portable package includes a private runtime and runs as a standard user. The archive has no publisher signature. Keep Windows protection on. The editor uses a private loopback address. Close the console after editing. Keep session data, private URLs, tokens and personal footage out of public reports. Use trusted media and project files.

## 日本語

配布 ZIP の SHA-256 を確認してから展開してください。発行元署名はありません。Windows の保護機能を有効にしたままご利用ください。編集用 URL と sessions フォルダーには個人の情報が含まれます。共有の際は元の ZIP をお使いください。

## 繁體中文

下載後請先核對 SHA-256。便攜包沒有發行者簽章，請保持 Windows 防護開啟。編輯網址與 sessions 資料夾只供本機使用，請分享原始 ZIP。