# PoloHUD 35.1 · From your recording to a finished overlay

**Noncommercial use only.** Some main, sub, special and action icons are pending. Five tutorial shark-cat GIFs by Weibo artist **yogin幺了个菁**, used by polo for a noncommercial demonstration. Verify rights before using GIFs. Contact polo through Issues about rights concerns. We recommend your usual trusted local agent for marking and checking clips. Different covers lift and flip the whole record. For a verified ongoing streak set Prior splats before recording new notifications. One prior plus three new splats gives four.

Clip 4 in this tutorial carries in one verified splat. Log 2, 3 and 4. Clips 9, 14 and 16 below refer to the older 16-clip demo only.

[素材署名 · Credits · 利用条件](../USAGE.md)

[简体中文](使用教程.md) · [繁體中文](Guide.zh-Hant.md) · [English](Guide.en.md) · [日本語](Guide.ja.md)

## 1. Open a clip

Download **PoloHUD-35.1-Windows-x64.zip** under [Release assets](https://github.com/poloe30/PoloHUD/releases/tag/v35.1.0). Extract the whole folder onto a local drive where you can save files. It includes Python, FFmpeg and the required libraries. The separate Source code archive is for development.

Double-click `开始使用.cmd`. On later launches choose **Yes** to import a new recording or **No** to reopen the last one. The three file pickers follow your Windows display language.

| Picker | Select | Cancel |
| --- | --- | --- |
| Video | One 16:9 MP4. Try a short fight first. | Stop the import |
| Audio | A full-length replacement track aligned with frame one | Keep the original game sound or silence |
| Lyrics | A UTF-8 LRC file timed to the chosen track | Add words manually later |

To keep both hits and music, mix them first and select that mix in the audio picker. A song by itself replaces the game sound.

Keep the command window open. If the browser does not open, copy the entire local URL, including the part after the port, into Chrome or Edge. Select English at the top right. You can also use `导入.cmd` to import only and `启动.cmd` to open the latest session.

## 2. Mark your first splat

1. Select **Source**. Find the four opposing slots to the right of the clock. Count outwards from the clock, looking for the one that goes dark.
2. Drag the playhead close and use **−1f** or **+1f** to find the first dark frame. Under **Edit HUD → Match**, choose the actual mode. For this exercise use a ranked match so the center icon is visible.
3. In **Teams** select that slot and press **Splatted**. Adjust **Center X** and click **Align** if the overlay is off. Use **Project → Undo last change** to undo a mark.
4. Step forward until a new notice for your own splat appears at the bottom. In **Actions** choose the weapon type, enter 1 and click **Set**.
5. Click the event time to review it. Check the X on the team bar against the slot going dark, then check the center icon against your own notice.

A teammate can take down an opponent. The icons alone tell you who left play. Count only new personal notices, skipping any that were on screen when the clip began.

## 3. Split matches and enter scores

Stop at the first frame of the next shot, then click **Match → Split match here**. Use the numbered buttons below the video to return to a clip. A new recording starts with one clip. Check the colors, timer and starting team states after every cut.

| Mode | Settings |
| --- | --- |
| Turf War | Keeps the original points and hides the spectrum and action window |
| Splat Zones | Enter both remaining counts and click **Set score**. Record penalties separately. |
| Clam Blitz | Set the counts and penalties, then record the outside pair under **Held → Set clams**. |
| Tower Control or Rainmaker | Choose the right mode. Record both counts when they change. |

For example, a Clam Blitz screen may show 80 and 59 remaining, penalties of 10 and 13, and held totals of 6 and 10. When the left team picks up a clam, update only **Held** to 7 and 10.

**Video countdown** follows the full edit. **Keep original** leaves the clock in the footage. If the two displays overlap, hide the added layer or clean the original area in your video editor before import. Toggle **Source** and **Edit HUD** on both sides of each cut.

## 4. Sync movement, charge and cover changes

- **Teams**. Set the status at the cut. Click **Ready** on the first visible sparkle, **Use special** on activation and **Active** on respawn. Each slot has its own markers. A replacement image affects the same slot throughout the project.
- **Actions**. Mark a dive, roll, wall jump, throw or launch when it starts. Keep the splat count through a weapon change in the same clip.
- **Special**. Select **Custom gauge** to choose a sub and a special. Set charge at changes, then use **Full**, **Use special** and **Empty** when each state appears. If the special is already active, start with its actual remaining charge.
- **Layers**. **HUD scale** changes the whole overlay. Select **Lyrics** and drag **Vertical** to move only the words. **Reset** returns the layer to its starting position. The turntable and arm move together. The top overlay is exported in the first 280 pixels, so check for clipping after moving elements.
- For a signature, add a transparent `input/sign.png` to the active session, then click **Show signature**. Check the lower-left D-pad bar in the export.

### Switch between two GIFs

1. In the first clip choose **Special → Turntable**. Pick **Cover 1**, click **Apply from this clip**, then **Image / GIF** and choose the first image.
2. Split at the next shot or select an existing clip. Choose **Cover 2** and click **Apply from this clip** before loading the second image. If you replace Cover 1, every clip using that number will change together.
3. Click **Replay change**. Watch the needle and the disc center at the cut. The second animation should continue after the handoff. **Use previous** restores the preceding cover.
4. Reuse any of the six covers. A choice lasts until the next explicit change. If an image is too large, reduce the size or frame count before loading. Keep those files to reconnect after reopening.

## 5. Add timed text

Import analyzes the chosen audio. Adjust **Music → Spectrum gain** to change the height of the spectrum. For a music-only spectrum, use the song to generate a transparent MOV and mix in game sound in your video editor.

Enter the title and artist and click **Show title** at the desired frame. The title stays for about 2.44 seconds. For lyrics, use line-level or word-level times. These examples use invented text.

```text
[00:01.20]Ready to go
[00:03.00]<00:03.00>Blue <00:03.35>ink
```

The first line appears at once. The second uses absolute times within the audio track. When trimming an intro, shift the LRC by the same amount.

For manual timing, remove the existing line if needed. At the first syllable, enter the word, choose a motion and click **New line**. Move to the next onset and use **Append**. Insert spaces for English as needed. Click **End line** at the end. Click any word to check its timing. Inspect the full animation in the exported MP4.

## 6. Pick a wipeout effect

Find the game's WIPEOUT. In **Wipeout** choose the effect, seek to the frame where the icons should light again and click **Mark flash here**. Use one effect per clip.

| Example from the Wing Chun edit | What to mark |
| --- | --- |
| Clip 9 · Four red-gold Xs | Three opponents were already down. Mark Squid Roll at 21.268 s, slot 2 at 23.427 s, one new shooter splat at 23.585 s and the flash at 23.752 s. |
| Clip 14 · Ink surge | Slot 1 was already down. Three personal notices appear. Set the effect at 47.271 s, keeping the barrier message readable. |
| Clip 16 · Quad 04 | Three launches produce four notices. Set the counts to 1, 2, 3 and 4 at 54.605, 54.622, 55.964 and 57.497 s. Set 04 at 57.622 s. |

The first two notices in clip 16 are just two frames apart. The counter suggests 2 immediately after the first entry. Wait for the second notice before clicking **Set** again. Use your own footage to choose the actual times.

## 7. Save, export and reopen

**Save project** downloads a JSON with your settings. Open the same session and use **Load project** to restore edits. Choose the external images again. Each new import makes a new session. To open an earlier one, run `启动.cmd SESSION_ID` from the folder containing the launcher.

Click **Export**, choose a format and click **Start export**. Leave the window open. Look under `sessions/<session>/export/<export>/`.

- **PoloHUD.mp4** includes footage, sound, HUD and full-screen effects. Click **View export** to review.
- **PoloHUD.mov** is a silent transparent ProRes 4444 overlay for your editor. Place it above the original, starting on the same frame. It carries the HUD, lyrics and enabled signature. Full-screen color effects require the MP4.

Both outputs are 1280×720. Allow space for intermediate files and the transparent layer. Use a short trial to check alignment and file size.

## 8. Optional local agent

Click **Agent brief → Copy brief**. Give your agent the app and footage folders along with the instructions. File and command access covers import. Editing controls requires local browser access. Frame checks require video viewing and vocal timing requires audio support.

Manual editing works locally without an API key. Keep the local editor URL and sessions folder private. An external agent may have its own account, network and payment requirements. OBS recognition would require a separate integration.