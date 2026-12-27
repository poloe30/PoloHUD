# PoloHUD 35

[简体中文](README.md)　·　[繁體中文](README.zh-Hant.md)　·　[English](README.en.md)　·　[日本語](README.ja.md)

给《斯普拉遁 3》的对战录像加一套会动的界面。把大招盘换成自己的 GIF，给每次击倒和滚行标时间，让声谱跟着音乐走。

**[下载 Windows x64 免安装版](https://github.com/poloe30/PoloHUD/releases/download/v35.0.0/PoloHUD-35-Windows-x64.zip)**　·　[分步教程](docs/使用教程.md)　·　[发布说明和校验值](https://github.com/poloe30/PoloHUD/releases/tag/v35.0.0)

<p align="center">
  <img src="https://raw.githubusercontent.com/poloe30/PoloHUD/v35.0.0/docs/media/record.gif" width="26%" alt="换镜头时唱针抬起、两面动图交接、唱针落回">
  <img src="https://raw.githubusercontent.com/poloe30/PoloHUD/v35.0.0/docs/media/roster.gif" width="60%" alt="队友就绪、阵亡和回场">
</p>
<p align="center">
  <img src="https://raw.githubusercontent.com/poloe30/PoloHUD/v35.0.0/docs/media/spectrum.gif" width="66%" alt="左右声谱和逐字歌词">
</p>

动图使用原创图形示范。自己的实机画面可以沿用原生武器，也可以替换图片。

## 第一次用

1. 从发布页的 **Assets** 下载 **PoloHUD-35-Windows-x64.zip**。解压到可写文件夹，双击 **开始使用.cmd**。包内已经配好 Python 和 FFmpeg。
2. 先选一段 16∶9 的 MP4。音频窗口点「取消」保留录像原声。想同时保留枪声和配乐，选择提前混好的音轨。歌词窗口可选 UTF-8 LRC，也可取消。
3. 保持命令窗口打开，在 Chrome 或 Edge 编辑。右上角能切换简中、繁中、英语、日语。选「对局」设模式和队色。
4. 在下一镜的第一帧点「当前帧切新局」。让两镜都用「唱盘与唱臂」，分别选封面 1 和 2，依次点「从本镜换面」和「换图 / GIF」。点「回看换面」看抬针、换盘和落针。
5. 在敌方格子变暗时标「阵亡」。见到下方新出现的本人通知，再到「动作」选武器和次数，点「写入」。同一炮两条提示，记两次。
6. 点「保存工程」保留设置，再点「导出」。输出在 `sessions/工程编号/export/导出编号/`。导出的 MP4 可以直接播放。透明 MOV 放在原录像上方并对齐首帧。

## 常用操作

| 想做的事 | 打开面板 | 观察位置 |
| --- | --- | --- |
| 倒计时、跳分和持有数 | 对局 | 涂地、区域、塔楼、鱼虎、蛤蜊各有自己的布局 |
| 就绪、阵亡和复活 | 队列 | 从时钟右边第一格开始数敌方槽位 |
| 滚行、出手、击倒、连击 | 动作 | 分开看实机动作和下方本人通知 |
| GIF 切换和蓄力 | 大招 | 盘心显示表情，外圈展示能量，唱臂跟着切点动 |
| 歌名、歌词与声谱 | 音乐 | 音轨决定声谱，LRC 或手标决定何时出字 |
| 赤金四叉、墨压波、四杀 04 | 团灭 | 先确认原生 WIPEOUT，04 还要核对四条本人击倒 |
| 独立移动、隐藏或复位 | 图层 | 选择单独的层，或调整整套缩放 |

## 使用边界

- 这是录像后期工具。战况由你标记，OBS 实时识别需要另行适配。用自己的录像时，原来录进去的 HUD 依然可见，重叠区域可提前清底。
- 画面输出 1280×720，按源画面时间戳处理。带声 MP4 含底片和全屏团灭演出，透明 MOV 只含叠层。透明视频和中间帧会占用较多空间，建议先试几秒。
- 编辑器和音频分析在本机运行，手动操作无需账号、API 或网络。你需要自备素材。外选图像与 GIF 重新打开时需要再连接。
- 适用环境为 Windows x64 和支持本地 H.264、AAC 的浏览器。分享时直接发原版 ZIP。用户工程里有私人的录像、混音和歌词。
- [安全说明](SECURITY.md)　·　[从源码构建](https://github.com/poloe30/PoloHUD/tree/v35.0.0/portable)　·　[第三方组件](https://github.com/poloe30/PoloHUD/blob/v35.0.0/portable/NOTICES.md)

PoloHUD 是个人创作工具，与任天堂没有隶属关系。