"""Native Windows dialogs for the self-contained edition."""
from pathlib import Path
import ctypes
from ctypes import wintypes
import os

user = ctypes.WinDLL("user32", use_last_error=True)
dialogs = ctypes.WinDLL("comdlg32", use_last_error=True)
kernel = ctypes.WinDLL("kernel32", use_last_error=True)
language_id = kernel.GetUserDefaultUILanguage()
primary = language_id & 0x3FF
language = (1 if language_id in (0x404, 0xc04, 0x1404) else 0) if primary == 4 else 2 if primary == 17 else 3
LANG = os.environ.get("POLO_LANG", "")
if LANG in ("zh-CN", "zh-TW", "ja", "en"):
    language = ("zh-CN", "zh-TW", "ja", "en").index(LANG)

def tr(*strings):
    return strings[language]

class FileDialog(ctypes.Structure):
    _fields_ = [
        ("size", wintypes.DWORD), ("owner", wintypes.HWND), ("instance", wintypes.HINSTANCE),
        ("filter", wintypes.LPCWSTR), ("custom_filter", wintypes.LPWSTR),
        ("custom_length", wintypes.DWORD), ("index", wintypes.DWORD),
        ("file", wintypes.LPWSTR), ("capacity", wintypes.DWORD),
        ("filename", wintypes.LPWSTR), ("filename_length", wintypes.DWORD),
        ("directory", wintypes.LPCWSTR), ("title", wintypes.LPCWSTR),
        ("flags", wintypes.DWORD), ("offset", wintypes.WORD), ("extension", wintypes.WORD),
        ("default_extension", wintypes.LPCWSTR), ("data", wintypes.LPARAM),
        ("hook", ctypes.c_void_p), ("template", wintypes.LPCWSTR),
        ("reserved", ctypes.c_void_p), ("reserved_word", wintypes.DWORD),
        ("more_flags", wintypes.DWORD),
    ]

dialogs.GetOpenFileNameW.argtypes = [ctypes.POINTER(FileDialog)]
dialogs.GetOpenFileNameW.restype = wintypes.BOOL
user.MessageBoxW.argtypes = [wintypes.HWND, wintypes.LPCWSTR, wintypes.LPCWSTR, wintypes.UINT]
kernel.GetConsoleWindow.restype = wintypes.HWND

def ask():
    question = tr("是　导入新录像\n否　打开上次录像\n取消　退出",
                  "是　匯入新影片\n否　開啟上次影片\n取消　離開",
                  "はい　新しい動画を読み込む\nいいえ　前回の動画を開く\nキャンセル　終了",
                  "Yes    Import a new recording\nNo     Open the last project\nCancel    Exit")
    answer = user.MessageBoxW(kernel.GetConsoleWindow(), question, "PoloHUD 35", 0x10023)
    if answer not in (6, 7):
        raise SystemExit(0)
    return "import" if answer == 6 else "open"

def choose_files():
    folder = str(Path.cwd())
    def choose(title, label, extensions):
        nonlocal folder
        buf = ctypes.create_unicode_buffer(32768)
        spec = FileDialog()
        spec.size = ctypes.sizeof(spec)
        spec.owner = kernel.GetConsoleWindow()
        spec.file = ctypes.cast(buf, wintypes.LPWSTR)
        spec.capacity = len(buf)
        spec.index = 1
        spec.filter = label + "\0" + extensions + "\0\0"
        spec.directory = folder
        spec.title = "PoloHUD 35   ·   " + title
        # Existing local file, Explorer dialog, no working-directory or recent list changes.
        spec.flags = 0x80000 | 0x1000 | 0x800 | 0x8 | 0x02000000 | 0x4
        if not dialogs.GetOpenFileNameW(ctypes.byref(spec)):
            error = dialogs.CommDlgExtendedError()
            if error:
                raise OSError("Windows file dialog error " + str(error))
            return ""
        folder = str(Path(buf.value).parent)
        return buf.value
    video = choose(tr("1/3  选择横版 16∶9 录像", "1/3  選擇橫向 16∶9 影片",
                      "1/3  16:9 の動画を選択", "1/3  Select a 16:9 recording"), "MP4", "*.mp4")
    if not video:
        raise SystemExit(0)
    song = choose(tr("2/3  选择替换音轨　取消保留原声", "2/3  選擇替換音軌　取消保留原聲",
                     "2/3  音声を入れ替える　キャンセルで元の音声を使用", "2/3  Replace audio · Cancel to keep original sound"),
                  "Audio", "*.wav;*.mp3;*.m4a;*.aac;*.flac;*.ogg;*.opus;*.aif;*.aiff")
    lyrics = choose(tr("3/3  选择 UTF-8 歌词　取消跳过", "3/3  選擇 UTF-8 歌詞　取消略過",
                       "3/3  歌詞を選択　キャンセルでスキップ", "3/3  Select lyrics · Cancel to skip"), "UTF-8 LRC", "*.lrc")
    return video, song, lyrics
