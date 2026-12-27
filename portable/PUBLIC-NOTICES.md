# PoloHUD 36 / Third-party notices

The official [CPython 3.14.11 embeddable distribution for Windows x64](https://www.python.org/downloads/release/python-31411/) is included under the Python Software Foundation license and accompanying notices in [LICENSE.txt](LICENSE.txt). Its binary files and standard library are unchanged. The python314._pth configuration lists app-local vendor directories for the packages retrieved at first run. PoloHUD adds the launcher, bootstrap script, and dependency lock.

The first launch downloads a total of about 137 MB from the Python Package Index file service over HTTPS. bootstrap-lock.json identifies each release, its SHA-256 fingerprint and its upstream source. These components are obtained directly on this computer and stored locally. Keep the original release ZIP for sharing. The extracted folder will contain your own installed components and projects after first run.

- [PyAV](https://github.com/PyAV-Org/PyAV/tree/v19.1.0) includes dynamically loaded codec libraries from the [PyAV FFmpeg vendor build](https://github.com/PyAV-Org/pyav-ffmpeg/tree/9.1-2).
- [ImageIO FFmpeg](https://github.com/imageio/imageio-ffmpeg/blob/v0.8.2/tools/ffmpeg-sources.json) supplies the [Gyan 9.0.2 Essentials standalone FFmpeg executable](https://github.com/GyanD/codexffmpeg/releases/tag/9.0.2). See [FFmpeg licensing](https://ffmpeg.org/legal.html) and the [GPL v3](https://www.gnu.org/licenses/gpl-3.0.html).
- NumPy, Pillow, OpenCV and PyAV install their original licensing notices alongside their modules. Setup skips the unused OpenCV video plugin and Pillow ImageMath parts. PyPI packages retain their own license terms.

## 简体中文

本包内附官方 CPython 3.14.11 及许可。仅调整模块搜索目录，保留官方程序和标准库。第一次启动将从 PyPI 下载约 137 MB 的运行组件，逐项校验后存入本机目录，以后可离线使用。建议分享下载的原始 ZIP，使用后的目录会包含运行组件和个人工程。

## 繁體中文

本包內附官方 CPython 與授權條款。首次啟動會從 PyPI 下載約 137 MB 的元件，驗證後存入本機。建議分享原始 ZIP，使用過的資料夾會包含個人工程。

## 日本語

公式の CPython とライセンスを同梱しています。初回起動時に約 137 MB の部品を PyPI から取得し、検証後に保存します。使用後のフォルダーには個人のデータもあるため、共有時は元の ZIP を使ってください。