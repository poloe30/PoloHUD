# PoloHUD 36 · Windows x64 public archive

Use Python 3.11 or newer on a Windows x64 **build** computer. For a public release use the following command from the repository root. Choose a new destination outside both the source and the cache.

```bat
python -B portable/public_build.py --source . --cache ..\runtime-cache --output ..\release-36
```

Add `--offline` when the official CPython embeddable ZIP is already in the build cache. The output contains the folder `PoloHUD`, `PoloHUD-36-Windows-x64.zip` and its SHA-256 file. Publish the original ZIP and its digest. Keep any directory used to launch the tool private.

## First run on the player's computer

Extract the ZIP into a new, writable directory and open `开始使用.cmd`. The first run needs an internet connection. Setup requests five Windows x64 wheels from `files.pythonhosted.org` over HTTPS, checks each against its pinned SHA-256, and installs only app-local files. Approximately 137 MB of downloads become about 362 MB of installed files including the embedded interpreter. Video projects and exports require extra space.

Each downloaded wheel is verified in memory before extraction. Setup checks the installed file names and bytes again on later launches. The network request contains only the public component URL and the application version in its user-agent. Media selection happens after setup. No pip, system Python, system FFmpeg or administrator privileges are required.

- Concurrent launches wait for the first setup process to finish.
- On interrupted downloads, setup retries twice. Completed components are reused on the next attempt.
- Component folders under construction have unique temporary names. They become importable only after successful verification. Interruption can leave a temporary folder behind.
- If integrity verification fails, obtain the official release and extract to a fresh folder. Preserve any existing sessions separately.
- After setup, test offline readiness with `runtime\python.exe -I -B runtime\bootstrap.py --offline` from the extracted folder.
- For verification, `SHA256SUMS.txt` covers the original archive contents. The pinned post-install metadata lives in `runtime/bootstrap-lock.json`.

## Release maintenance

- Read [PUBLIC-NOTICES.md](PUBLIC-NOTICES.md). Keep CPython's original license file, Python.org's official download digest in `packages.json`, and a summary of the module-path modification. The [PSF terms](https://docs.python.org/3.14/license.html) apply to the embedded interpreter.
- Synchronize the four Python library wheels, ImageIO FFmpeg, the exact upstream archive hashes, the hash of the extracted FFmpeg executable, file counts, and directory digests in `bootstrap-lock.json` with `packages.json`. Regenerate the digest in `bootstrap.py` after reviewing lock changes. The lock hash uses UTF-8 with LF endings.
- Keep the exclusion of the unused Pillow ImageMath extension until upgrading past GHSA-rr9w-vmjp-9cg9. The optional OpenCV video plugin is also excluded. A regular pip installation of the upstream wheels has a different file set.
- Python's executable has a Python Software Foundation signature. The downloaded FFmpeg executable and PoloHUD launchers do not carry an Authenticode publisher signature. Verify the ZIP with its trusted release digest.
- Validate each release from a fresh extraction. Exercise the first run with native file selection, a second offline launch, and MP4 and MOV export. Confirm the documentation and the source files match the release tag.

## Historical local build

`portable/build.py` creates the older all-in-one development build for isolated internal testing. Its embedded wheel binaries, vendor notices and source archives differ from the v36 public ZIP. Keep its output local. Use `portable/public_build.py` for all v36 public release assets.
