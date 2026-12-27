# PoloHUD 35.1 · Windows x64

**Noncommercial use only.** Some main, sub, special and action icons are pending. Five tutorial shark-cat GIFs by Weibo artist **yogin幺了个菁**, used by polo for a noncommercial demonstration. Verify rights before using GIFs. Contact polo through Issues about rights concerns. We recommend your usual trusted local agent for marking and checking clips. Different covers lift and flip the whole record. For a verified ongoing streak set Prior splats before recording new notifications. One prior plus three new splats gives four.

[素材署名 · Credits · 利用条件](USAGE.md)

[简体中文](README.md) · [繁體中文](README.zh-Hant.md) · [English](README.en.md) · [日本語](README.ja.md)

Add a reactive HUD to recorded Splatoon 3 battles. Mark actions, team states and splats on their own frames. The two spectrum displays follow your audio, and the turntable in the special gauge can switch animated covers at a cut.

[Download the portable release](https://github.com/poloe30/PoloHUD/releases/tag/v35.1.0) · [Step-by-step guide](docs/Guide.en.md)

1. Under **Assets**, download **PoloHUD-35.1-Windows-x64.zip**. Extract it completely to a writable local folder. The package includes the video tools and Python runtime.
2. Double-click `开始使用.cmd`. Choose a short 16:9 MP4. Cancel the optional audio picker to keep your game sound, or select a mix that already includes both music and sound effects. Add an optional UTF-8 LRC file.
3. Keep the command window open. Use Chrome or Edge. Pick **English** at the top right, select **Match**, and set the game mode. Choose **Teams** to mark a player going down. In **Actions**, mark your own splat when the notice appears.
4. **Save project** downloads a JSON file. **Export** creates a 1280×720 MP4 with sound or a silent transparent ProRes 4444 MOV for compositing. Look under `sessions/<session>/export/<export>/`.

### Using your own footage

Recorded game graphics remain in the footage. Hide overlapping layers or clean up those areas in your editor. You supply the art, audio and lyric timing. Event marking is manual. OBS automation requires separate integration. The editor runs locally without an API key. Keep the local URL and session files private. To share the tool, send the original release ZIP.

The GitHub source archive contains the project code. The portable download is the named ZIP under Assets.