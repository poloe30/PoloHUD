# Windows x64 portable build

Use Python 3.11 or later on Windows x64 to make the archive. The computer running the final application only needs Windows x64 and a compatible local browser. The runtime uses Python 3.14.11 from the Python Software Foundation and FFmpeg 9.0.2 Essentials carried by the imageio-ffmpeg wheel. All runtime packages are extracted from prebuilt archives with SHA-256 validation. The builder uses only the Python standard library.

From the repository root, choose an empty output path that does not exist yet. Keep cache and output outside the source directory.

```bat
python -B portable/build.py --source . --cache ..\runtime-cache --output ..\build-1
```

For an offline build after populating the cache, use a fresh destination.

```bat
python -B portable/build.py --source . --cache ..\runtime-cache --output ..\build-2 --offline
```

The output contains a ready-to-use PoloHUD directory, PoloHUD-35.1-Windows-x64.zip and its SHA-256 file. The archive is generated exclusively from the application manifest, the approved documentation paths, the dependency locks and the static launchers. The SHA256SUMS.txt inside the package can help diagnose damaged files after unpacking.

The release builder verifies Python path isolation and checks H.264, ProRes and AAC encoders. Check the ZIP and validate it by opening the first-run launcher, importing a short sample, and exporting both MP4 and transparent MOV before publishing a build.

## Updating dependencies

- Review Python.org, PyPI metadata, upstream release notes and security advisories before replacing package versions and SHA-256 values in packages.json. Update ../requirements-windows-py314.lock to match. The latter records the source wheel versions. The archive builder also verifies the SHA-256 of ffmpeg.exe against the [imageio-ffmpeg upstream build manifest](https://github.com/imageio/imageio-ffmpeg/blob/v0.8.2/tools/ffmpeg-sources.json).
- Keep sources.json, licenses/ and NOTICES.md synchronized with actual vendor builds. Review each linked library's redistributable terms. This project includes FFmpeg source and PyAV build scripts together with corresponding upstream URLs for third-party libraries.
- Keep the exclusion of the unused Pillow ImageMath extension until upgrading to a release resolving GHSA-rr9w-vmjp-9cg9. The portable build deliberately leaves this module out. A regular pip install of Pillow from the wheel would still include it. The optional OpenCV FFmpeg video plugin is also excluded because the application uses PyAV for video.
- The official Python executable is signed by the Python Software Foundation. The separate FFmpeg binary and the application are not Authenticode signed. Hash verification requires a trusted reference hash.
