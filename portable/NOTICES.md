# PoloHUD for Windows · Bundled software

The portable application uses code from [FFmpeg](https://ffmpeg.org/) and ships local copies of the two FFmpeg source archives beside this file. The application does not need to connect to these links. Package hashes and upstream URLs are in ../packages.json and sources.json. Original licenses and notices are retained with the installed files under ../Lib/site-packages. The separate components retain their respective terms.

## Windows runtime

- [CPython 3.14.11 x64](https://www.python.org/downloads/release/python-31411/) in the Windows embedded distribution, PSF and other licenses at ../LICENSE.txt. Only its Python path configuration was changed. The Python Software Foundation signs the interpreter. This signature covers that file.
- [NumPy 2.5.5](https://pypi.org/project/numpy/2.5.5/), BSD and bundled library licenses in numpy-2.5.5.dist-info/licenses.
- [Pillow 13.0.0](https://pypi.org/project/pillow/13.0.0/), MIT-CMU, see pillow-13.0.0.dist-info/licenses. This distribution omits the unused ImageMath module and its native extension. [Upstream advisory](https://github.com/advisories/GHSA-rr9w-vmjp-9cg9).
- [OpenCV Python headless 5.1.0.95](https://pypi.org/project/opencv-python-headless/5.1.0.95/). See cv2/LICENSE.txt and cv2/LICENSE-3RD-PARTY.txt, including the OpenCV Apache 2.0 terms. Its optional video I/O plugin is omitted. This app uses PyAV for video I/O.
- [PyAV 19.1.0](https://pypi.org/project/av/19.1.0/), BSD-3-Clause. See av-19.1.0.dist-info/licenses. The unmodified wheel contains FFmpeg and other linked library files under av.libs. Its upstream [vendor manifest](https://github.com/PyAV-Org/PyAV/blob/v19.1.0/scripts/ffmpeg-latest.json) identifies [pyav-ffmpeg 9.1-2](https://github.com/PyAV-Org/pyav-ffmpeg/tree/9.1-2). See ffmpeg-9.1.tar.xz and pyav-ffmpeg-9.1-2.tar.gz in this directory. Build scripts, patch files, codec/library revisions and corresponding upstream source links are included in the latter, particularly scripts/pkg.py.
- The standalone FFmpeg 9.0.2 x64 Essentials command line program is taken unchanged from [imageio-ffmpeg 0.8.2](https://github.com/imageio/imageio-ffmpeg/blob/v0.8.2/tools/ffmpeg-sources.json). See ../imageio-ffmpeg-LICENSE.txt for the wrapper's BSD license. The actual executable is [GyanD's Windows build](https://github.com/GyanD/codexffmpeg/releases/tag/9.0.2), from [FFmpeg source revision 946fcce07b](https://github.com/FFmpeg/FFmpeg/commit/946fcce07b). Its GPLv3 license and source are available in GPL-3.0.txt and ffmpeg-9.0.2.tar.xz. Its configuration is printed in ../FFmpeg-build.txt.

The FFmpeg components include GPL-enabled codecs such as x264 and x265. The GPL license texts are included, together with LGPL-2.1.txt for the libraries to which it applies. Upstream projects supply their own binaries, source and license terms. Review the [FFmpeg license page](https://ffmpeg.org/legal.html) and the individual libraries’ terms when redistributing. The supplied source archives cover FFmpeg itself and PyAV's vendor build files. Separate source packages for all transitive libraries are not bundled.

## 简体中文

免安装包在本机使用嵌入式 Python、NumPy、Pillow、OpenCV、PyAV 和 FFmpeg。包中含两个 FFmpeg 源码归档、构建资料和第三方许可。具体项目及上游链接见上文。FFmpeg 程序本身没有 Windows 发布者签名。可用下载页校验值检查 ZIP。