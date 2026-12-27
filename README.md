# PoloHUD 36 · 对战录像剪辑

[简体中文](README.md) · [繁體中文](README.zh-Hant.md) · [English](README.en.md) · [日本語](README.ja.md)

**[下载 Windows x64 版](https://github.com/poloe30/PoloHUD/releases/latest)**　[操作手册](docs/使用教程.md)　[开发计划](ROADMAP.md)　[权利与联系](USAGE.md)

**[跟视频练习 · 约 212 MB](https://github.com/poloe30/PoloHUD/releases/download/v36.0.1/PoloHUD-Practice-Kit.zip)**　解压后打开「跟练.html」。包里有带游戏声的录像、逐字练习、五张动图和标好的五镜工程。想用《咏春》，选自己的 DJAh Remix 版录音和歌词，页面会在本机对齐时间。

给自己的对战录像做一套会跟着操作变化的界面。先标出手，再标个人击倒。宽滚筒只甩一下也能记两次击倒，碳刷的推进、回旋泼桶的墨团和长热的延迟爆开各有自己的动作。

![宽滚筒、碳刷、回旋泼桶、长热、斯普拉炸弹和滚行的动作演示](https://raw.githubusercontent.com/poloe30/PoloHUD/main/docs/media/actions.gif)

<p>
  <img src="https://raw.githubusercontent.com/poloe30/PoloHUD/main/docs/media/record.gif" width="27%" alt="整张黑胶离座翻面">
  <img src="https://raw.githubusercontent.com/poloe30/PoloHUD/main/docs/media/roster.gif" width="59%" alt="队列就绪和阵亡">
</p>

## 从下载到第一段成片

1. 在 Assets 里选择 **PoloHUD-36-Windows-x64.zip**。完整解压到可写文件夹，双击 **开始使用.cmd**。首次启动从 PyPI 文件服务下载并核验约 137 MB 的运行组件，准备好以后可离线工作。无需自行安装 Python、FFmpeg 或购买 API。
2. 选一条横版 16∶9 MP4。想保留录像声音时，第二个窗口点「取消」。选其他音轨将替换原声。第三个窗口可选带时间的 UTF-8 歌词文件。
3. 在浏览器中点「对局」，逐镜设置模式、队色、时钟和分数。先检查实机已有的文字，避免叠在一起。点「队列」分别标记就绪、离场和复活。
4. 到「动作」页选武器，停在攻击起势，点「记录出手」。底部出现本人击倒通知后，核对累计次数，点「写入」。同一波在剪口前有过击倒，请先回看原片，确认后填「入镜已有」。
5. 下一局的第一帧点「当前帧切新局」。到「大招」选「唱盘与唱臂」，选不同的封面编号和「从本镜换面」，再点「换图 / GIF」。点「回看换面」看黑胶翻转。请使用有权使用的图像。
6. 保存工程 JSON，选择带声 MP4 或透明 MOV 导出。新导入按源片尺寸输出，最高 3840×2160。旧工程已经压成 720p 的底片，需要用原录像重新导入才能恢复高清。文件在 `sessions/工程编号/export/导出编号/`。

推荐让平时使用且信任的本地 Agent 协助。点「委托助手」，把要求和工程目录一起交给它。请它先核对原片、武器和个人通知，再给你看第一段。手动操作也能完成全流程。

## 适用范围

- 战况由人标记，声谱从导入音轨计算，歌词按 LRC 或手动时间入场。用于录像后期。OBS、蛤蜊个人持有、鱼虎换手和完整武器库列在[开发计划](ROADMAP.md)。
- 原创部分仅限非商业使用。素材使用和联系方式见[使用说明](USAGE.md)。项目独立制作，与任天堂无隶属关系。
- 分享原始 ZIP 或下载链接。已使用的文件夹里有本地运行库、个人素材和工程。[安全说明](SECURITY.md) · [组件来源](https://github.com/poloe30/PoloHUD/blob/main/portable/PUBLIC-NOTICES.md)