// Keys are labels emitted by the editor. Keep project data and translation separate.
(() => {
  'use strict';
  const picker = document.getElementById('locale');
  const languages = ['zh-CN', 'zh-Hant', 'en', 'ja'];
  const originalText = new WeakMap();
  const placeholders = new WeakMap();
  const terms = new Map([
    ['记录出手', ['記錄出手', 'Mark attack', '攻撃開始']],
    ['请先定位到出手帧。', ['請先移至出手影格。','Go to the attack frame first.','攻撃開始のフレームを選んでください。']],
    ['出手帧选武器，通知帧再写入', ['出手時選武器，通知出現再寫入','Mark the splat when the notice appears.','撃破通知の時点で記録します。']],
    ['出手', ['出手','Attack','攻撃開始']],
    ["宽滚筒", ["寬滾筒", "Big Swig Roller", "ワイドローラー"]],
    ["回旋泼桶", ["迴旋潑桶", "Sloshing Machine", "スクリュースロッシャー"]],
    ["远距爆破枪", ["遠距爆破槍", "Range Blaster", "ロングブラスター"]],
    ["宽滚筒击倒", ["寬滾筒擊倒", "Big Swig Roller splat", "ワイドローラーで撃破"]],
    ["回旋泼桶击倒", ["迴旋潑桶擊倒", "Sloshing Machine splat", "スクリュースロッシャーで撃破"]],
    ["远距爆破枪击倒", ["遠距爆破槍擊倒", "Range Blaster splat", "ロングブラスターで撃破"]],

    ["入镜已有", ["入鏡已有", "Prior splats", "開始時の撃破数"]],
    ["确认起数", ["確認起始數", "Set starting count", "開始数を設定"]],
    ["本镜主武器原图", ["本鏡主武器原圖", "Main weapon image", "メイン画像"]],
    ["新增", ["新增", "New", "追加"]],
    ["累计", ["累計", "Total", "累計"]],
    ["碳刷", ["碳刷", "Carbon Roller", "カーボンローラー"]],
    ["碳刷击倒", ["碳刷擊倒", "Carbon Roller splat", "カーボンローラーで撃破"]],
    ["只承接已核实的同一波本人击倒。确认后按顺序重排本镜累计，起数不补音效。", ["只計入已確認的同一波個人擊倒。設定時會重排本鏡累計，起始數不補音效。", "Only include verified earlier splats in this streak. This renumbers this clip without adding a hit sound.", "同じ連続撃破で確認済みの数だけ指定します。累計のみを振り直し、効果音は追加しません。"]],
    ["图标和动作仍在补全。只用有权使用的非商用图片或 GIF。", ["圖示與動作仍在補齊。僅使用有權用於非商業展示的圖片或 GIF。", "Some icons and actions are pending. Use only images and GIFs cleared for noncommercial use.", "一部のアイコン・動作は未対応です。非商用利用の権利がある画像・GIF のみ使用してください。"]],
    ["仅限非商用。使用他人动图前请核对授权并署名。", ["僅限非商用。使用他人動圖前請確認授權並標明作者。", "Noncommercial use only. Check permission and credit GIF creators.", "非商用限定。GIF の使用許諾を確認し、作者を明記してください。"]],

    ["Invalid project path", ["專案路徑無效。","Invalid project path.","プロジェクトの場所が無効です。"]],
    ["Invalid number of shots", ["鏡頭數量無效。","Invalid clip count.","カット数が無効です。"]],
    ["Too many events", ["事件數量超出上限。","Too many events.","イベント数が上限を超えています。"]],
    ["Lyric line is too long", ["單行歌詞過長。","Lyric line is too long.","歌詞の行が長すぎます。"]],
    ["Title is too long", ["標題過長。","Title is too long.","タイトルが長すぎます。"]],
    ["Invalid scale", ["縮放值無效。","Invalid scale.","倍率が無効です。"]],
    ["Unknown export", ["找不到本次匯出。","Export not found.","書き出し情報が見つかりません。"]],
    ["Invalid frame count", ["影格數無效。","Invalid frame count.","フレーム数が無効です。"]],
    ["Missing frames", ["圖層缺少影格。","Missing frames.","フレームが不足しています。"]],
    ["Unknown operation", ["未知操作。","Unknown operation.","不明な操作です。"]],
    ["缺少图层长度。", ["缺少圖層長度。","Missing layer length.","レイヤーの長さが不明です。"]],
    ["图层大小异常。", ["圖層大小異常。","Invalid layer dimensions.","レイヤーのサイズが無効です。"]],
    ["应为 1280×218 的 PNG。", ["應為 1280×218 的 PNG。","Expected a 1280×218 PNG.","1280×218 の PNG が必要です。"]],
    ["缺少有效的 8 位透明通道。", ["缺少有效的 8 位透明色版。","Missing 8-bit alpha channel.","8 ビットのアルファチャンネルが必要です。"]],
    ["原始时间表不匹配，请重新打开工程。", ["原始時間表不符，請重新開啟專案。","Video timing differs. Reopen the project.","時刻が一致しません。プロジェクトを開き直してください。"]],
    ["04 需要本镜四次个人击倒。", ["04 需要本鏡四次個人擊倒。","04 requires four personal splats in this clip.","04 にはこのカットで自分の撃破が 4 件必要です。"]],
    ["导出中断。请检查可用空间和工程文件。", ["匯出中斷。請檢查可用空間和專案檔案。","Export stopped. Check free space and project files.","書き出しが中断しました。空き容量とプロジェクトファイルを確認してください。"]],
    ["爆破枪", ["爆破槍","Blaster","ブラスター"]],
    ["爆破枪击倒", ["爆破槍擊倒","Blaster splat","ブラスターで撃破"]],
    ["刮水刀", ["刮水刀","Splatana","ワイパー"]],
    ["刮水刀击倒", ["刮水刀擊倒","Splatana splat","ワイパーで撃破"]],
    ["polo / 对战剪辑台", ["PoloHUD · 對戰剪輯台","PoloHUD · Battle editor","PoloHUD · バトル編集"]],
    ["委托助手", ["委託助手","Agent brief","AI に依頼"]],
    ["打开工程", ["開啟專案","Load project","プロジェクトを開く"]],
    ["保存工程", ["儲存專案","Save project","保存"]],
    ["导出", ["匯出","Export","書き出す"]],
    ["底片", ["原始影片","Source","元映像"]],
    ["调界面", ["調整介面","Edit HUD","HUD 編集"]],
    ["看合成", ["查看成片","View export","書き出し結果"]],
    ["播放", ["播放","Play","再生"]],
    ["暂停", ["暫停","Pause","一時停止"]],
    ["关闭", ["關閉","Close","閉じる"]],
    ["正在载入镜头与声音…", ["正在載入鏡頭與聲音…","Loading footage and audio…","映像と音声を読み込んでいます…"]],
    ["涂地", ["塗地","Turf War","ナワバリ"]],
    ["区域", ["區域","Splat Zones","エリア"]],
    ["蛤蜊", ["蛤蜊","Clam Blitz","アサリ"]],
    ["推塔", ["推塔","Tower Control","ヤグラ"]],
    ["鱼虎", ["魚虎","Rainmaker","ホコ"]],
    ["潜墨", ["潛墨","Dive","潜る"]],
    ["出墨", ["出墨","Surface","浮上"]],
    ["蹬墙", ["蹬牆","Wall jump","壁ジャンプ"]],
    ["游动", ["游動","Swim","泳ぐ"]],
    ["滚行", ["滾行","Squid Roll","イカロール"]],
    ["开火", ["開火","Fire","撃つ"]],
    ["投掷", ["投擲","Throw","投げる"]],
    ["标记器", ["標線器","Marker","マーカー"]],
    ["抬炮", ["舉炮","Aim Trizooka","ウルショ構え"]],
    ["出膛", ["發射","Launch","発射"]],
    ["小枪击倒", ["射擊槍擊倒","Shooter splat","シューターで撃破"]],
    ["大招击倒", ["特殊武器擊倒","Special splat","スペシャルで撃破"]],
    ["滚筒击倒", ["滾筒擊倒","Roller splat","ローラーで撃破"]],
    ["副武器击倒", ["副武器擊倒","Sub splat","サブで撃破"]],
    ["狙击倒", ["蓄力狙擊槍擊倒","Charger splat","チャージャーで撃破"]],
    ["在场", ["在場","Active","生存"]],
    ["阵亡", ["陣亡","Splatted","やられた"]],
    ["就绪", ["就緒","Ready","準備完了"]],
    ["发动", ["發動","Use special","発動"]],
    ["我方队列", ["我方隊列","Your team","味方の表示"]],
    ["敌方队列", ["敵方隊列","Opponents","相手の表示"]],
    ["时间", ["時間","Timer","タイマー"]],
    ["左声谱", ["左側頻譜","Left spectrum","左のスペクトラム"]],
    ["右声谱", ["右側頻譜","Right spectrum","右のスペクトラム"]],
    ["大招盘", ["特殊武器盤","Special gauge","スペシャルゲージ"]],
    ["歌词", ["歌詞","Lyrics","歌詞"]],
    ["赤金四叉", ["赤金四叉","Four red-gold Xs","赤金の連続クロス"]],
    ["墨压波", ["墨壓波","Ink surge","インクの波"]],
    ["四杀 04", ["四連殺 04","Quad 04","4 人撃破 04"]],
    ["浮雕掠光", ["浮雕掠光","Embossed sweep","レリーフの光"]],
    ["本次最近一次导出的 MP4。修改后需再次导出。", ["本次最近匯出的 MP4。修改後請重新匯出。","Latest MP4 from this session. Export again to see changes.","今回の最新 MP4 です。変更後は再度書き出してください。"]],
    ["底片保留原生界面。配乐与实机声沿用本片时间。", ["原始影片保留遊戲介面。音軌沿用本片時間。","Original game UI with this project's audio timing.","元映像のゲーム表示を、編集中の音声に合わせて確認できます。"]],
    ["实时预览 HUD。全屏特效与逐字动画请看导出的 MP4。", ["即時預覽 HUD。請在匯出的 MP4 查看全螢幕特效與逐字動畫。","Live HUD preview. Check full-screen effects and timed text animation in the MP4.","HUD をプレビュー中。全画面エフェクトと歌詞のアニメーションは書き出した MP4 で確認できます。"]],
    ["音频未连接", ["尚未連接音訊","Audio unavailable.","音声に接続できません。"]],
    ["已修改。用「保存工程」保留这次调整。", ["已修改。請按「儲存專案」保留變更。","Changes made. Click Save project to keep them.","変更しました。「保存」で変更を残せます。"]],
    ["定位到本镜的记录", ["定位到本鏡的紀錄","Jump to a marker","このカットの記録に移動"]],
    ["对局", ["對戰","Match","バトル"]],
    ["队列", ["隊列","Teams","チーム"]],
    ["动作", ["動作","Actions","アクション"]],
    ["大招", ["特殊武器","Special","スペシャル"]],
    ["音乐", ["音樂","Music","音楽"]],
    ["团灭", ["團滅","Wipeout","全滅"]],
    ["图层", ["圖層","Layers","レイヤー"]],
    ["工程", ["專案","Project","プロジェクト"]],
    ["这一局的布局", ["本場配置","Match layout","バトルのレイアウト"]],
    ["导入默认涂地。按实机选择模式，再核对原生比分与叠层的位置。", ["預設為塗地。依影片選擇模式，再檢查分數與疊圖的位置。","Choose your mode. Check that the new score clears the original game UI.","初期設定はナワバリです。ルールを選び、元のスコアとの重なりを確認してください。"]],
    ["模式", ["模式","Mode","ルール"]],
    ["我方", ["我方","Us","味方"]],
    ["敌方", ["敵方","Them","相手"]],
    ["时钟", ["時鐘","Timer","時間"]],
    ["全片倒计时", ["全片倒數","Video countdown","動画の残り時間"]],
    ["正计时", ["正計時","Count up","経過時間"]],
    ["不叠加时钟", ["保留原時鐘","Keep original","元の時計を使う"]],
    ["加时", ["延長賽","Overtime","延長"]],
    ["剩余", ["剩餘","Left","残り"]],
    ["记分", ["記分","Set score","記録"]],
    ["显示 / 隐藏比分", ["顯示 / 隱藏比分","Show / hide score","点数の表示を切替"]],
    ["罚时", ["罰時","Penalty","ペナルティ"]],
    ["写入", ["寫入","Set","記録"]],
    ["涂地保留原生点数，声谱与中央动作自动退场。", ["塗地保留原始點數，頻譜與中央動作會自動隱藏。","Turf War keeps the original points and hides the spectrum and center icon.","ナワバリでは元のポイントを残し、スペクトラムと中央アイコンを隠します。"]],
    ["持有", ["持有","Held","所持数"]],
    ["记蛤蜊", ["記蛤蜊","Set clams","記録"]],
    ["当前帧切新局", ["從這格切到新對戰","Split match here","ここでバトルを分割"]],
    ["当前位置已有切点。", ["這裡已有剪接點。","There's already a cut here.","ここにはすでにカットがあります。"]],
    ["撤销", ["復原","Undo","元に戻す"]],
    ["选槽位，再标状态", ["先選欄位，再標狀態","Choose a slot, then mark its state","枠を選んで状態を記録"]],
    ["入镜时", ["入鏡時","At cut","カット開始時"]],
    ["槽位中心", ["欄位中心","Center X","中心 X"]],
    ["校准", ["校準","Align","位置を調整"]],
    ["换这一格的图", ["更換此欄圖片","Change slot image","枠の画像を変更"]],
    ["还原", ["還原","Restore","元に戻す"]],
    ["武器原图来自本局，替换图影响全片同号槽。先看上方变暗，再看下方是不是自己的通知。", ["原圖取自本場。替換會套用到全片同一欄位。看上方哪一格變暗，再核對下方是誰擊倒的。","Replacing a slot affects that slot in every clip. Check the dimmed icon above, then look for your own splat notice below.","画像の変更は全カットの同じ枠に反映されます。上のアイコンが暗くなったら、下に自分の撃破通知が出るか確認しましょう。"]],
    ["动作当帧 · 先标出手", ["動作發生時先標出手","Mark the frame the action starts","動き始めたフレームで記録"]],
    ["看到本人通知，再加击倒", ["看到自己的通知再加擊倒","Log a splat when your notice appears","自分の通知が出たら撃破を記録"]],
    ["小枪", ["射擊槍","Shooter","シューター"]],
    ["副武器", ["副武器","Sub","サブ"]],
    ["滚筒", ["滾筒","Roller","ローラー"]],
    ["狙击", ["蓄力狙擊槍","Charger","チャージャー"]],
    ["同一炮产生两条通知，就在两个起显帧写入。入镜已有的通知不重记。", ["一炮出現兩條通知，請分別在各自出現的首格寫入。入鏡時已有的通知略過。","Two notices from one shot? Mark the first frame of each. Skip notices already on screen at the cut.","1 発で 2 人倒したら、通知が出たフレームを個別に記録します。カット開始時に残っていた通知は数えません。"]],
    ["外圈跟本局，中心换唱片", ["外圈跟隨實機，中心換唱片","Keep the ring, change the cover","外周を残してジャケットを変更"]],
    ["显示", ["顯示","Display","表示"]],
    ["本局原盘", ["原始能量盤","Original gauge","元のゲージ"]],
    ["唱盘与唱臂", ["唱盤與唱臂","Turntable","レコードと針"]],
    ["独立能量盘", ["獨立能量盤","Custom gauge","独立ゲージ"]],
    ["换图 / GIF", ["換圖 / GIF","Image / GIF","画像 / GIF"]],
    ["从本镜换面", ["從本鏡換面","Apply from this clip","このカットから変更"]],
    ["沿用上一镜", ["沿用上一鏡","Use previous","前のカットを継承"]],
    ["回看换面", ["回看換面","Replay change","切替を再生"]],
    ["选择封面后点「从本镜换面」，再点「换图 / GIF」。同一面在全片共用。", ["選擇封面後點「從本鏡換面」，再點「換圖 / GIF」。同一面在全片共用。","Choose a cover, click Apply from this clip, then Image / GIF. Clips using that cover share its image.","ジャケットを選んで「このカットから変更」→「画像 / GIF」。同じ番号の画像は全カットで共有されます。"]],
    ["当前还没有换面，请在新的镜头选择另一面。", ["目前還沒換面，請在新鏡頭選另一面。","Choose a different cover in the next clip to preview a change.","次のカットで別のジャケットを選ぶと切替を再生できます。"]],
    ["GIF 需要支持动画解码的 Chrome 或 Edge。", ["GIF 需要支援動畫解碼的 Chrome 或 Edge。","Use Chrome or Edge with animated GIF decoding.","GIF の再生にはアニメーションのデコードに対応した Chrome または Edge が必要です。"]],
    ["图片过大，请缩小后再试。", ["圖片過大，請縮小後再試。","Image too large. Resize it and try again.","画像を小さくして、もう一度お試しください。"]],
    ["无法读取图片，请更换文件。", ["無法讀取圖片，請更換檔案。","Can't open this image. Choose a different file.","画像を読み込めません。別のファイルを選択してください。"]],
    ["工程数据无效，请重新选择。", ["專案資料無效，請重新選擇。","Invalid project. Choose another file.","プロジェクトのデータが無効です。選び直してください。"]],
    ["导入的工程超过 16 MB。", ["匯入的專案超過 16 MB。","Project file exceeds 16 MB.","プロジェクトのサイズが 16 MB を超えています。"]],
    ["正在读取图片…", ["正在讀取圖片…","Loading image…","画像を読み込んでいます…"]],
    ["电量 %", ["能量 %","Charge %","ゲージ %"]],
    ["记电量", ["記能量","Set charge","記録"]],
    ["满槽", ["滿槽","Full","満タン"]],
    ["耗尽", ["耗盡","Empty","使い切る"]],
    ["入镜已经发动时保留余量。唱针抬起再落回，与满槽是两件事。", ["入鏡時若已發動，保留剩餘能量。唱針動作和滿槽各自獨立。","If a special is active at the cut, enter its remaining charge. Needle movement is independent of charge.","発動中から始まる場合は残量を記録します。針の上下とゲージ満タンは別の動きです。"]],
    ["音乐与画面共用一条时间线", ["音樂與畫面共用時間軸","Music and picture timing","映像と音楽のタイミング"]],
    ["声谱增益", ["頻譜增益","Spectrum gain","振れ幅"]],
    ["歌名", ["歌名","Title","曲名"]],
    ["歌手", ["歌手","Artist","アーティスト"]],
    ["显示歌名", ["顯示歌名","Show title","曲名を表示"]],
    ["从当前帧进来的字或词", ["從這格出現的字詞","Word or phrase starting here","ここから表示する文字"]],
    ["起伏", ["起伏","Wave","ウェーブ"]],
    ["滑入", ["滑入","Slide","スライド"]],
    ["落下", ["落下","Drop","落下"]],
    ["弹起", ["彈起","Pop","ポップ"]],
    ["开新句", ["開新句","New line","新しい行"]],
    ["加到本句", ["加到本句","Append","行に追加"]],
    ["收句", ["收句","End line","行を終了"]],
    ["逐字定位 · 点一个字回看", ["逐字定位 · 點字回看","Click a word to review its timing","文字を選んでタイミングを確認"]],
    ["完整合成会按字头入场，再用本人的击倒时刻强调已经唱出的词。LRC 由本地准备工具读取。", ["合成後歌詞隨字頭出現，擊倒時強調已唱出的詞。LRC 在本機讀取。","The export reveals each word on cue and accents words already sung when you land a splat. LRC files are read locally.","歌い出しに合わせて文字を表示し、撃破時に歌唱済みの文字を強調します。LRC はこの PC で読み込みます。"]],
    ["本镜未标团灭", ["本鏡尚未標記團滅","No wipeout marked","このカットに全滅の記録はありません"]],
    ["把复亮放在当前帧", ["在這格重新亮起","Mark flash here","ここで再点灯"]],
    ["需要四条本人的确认，先检查动作页。", ["請先在「動作」確認自己的四次擊倒。","Check Actions for all four of your splats first.","「アクション」で自分の撃破が 4 件そろっているか確認してください。"]],
    ["撤掉", ["移除","Remove","解除"]],
    ["找原生 WIPEOUT 字样。整队清空用赤金叉，破罩信息密集时试墨压波，04 只给实际四杀。每镜最多一组。", ["先找遊戲的 WIPEOUT。全滅用赤金四叉，破罩時可試墨壓波，04 留給本人四連殺。每鏡最多一組。","Find the game's WIPEOUT first. Use red-gold Xs for a team wipe or Ink surge over a broken barrier. Reserve 04 for four personal splats. One effect per clip.","ゲーム内の WIPEOUT を確認します。チームの全滅には赤金のクロス、バリア破壊にはインクの波。04 は自分で 4 人倒した時に使います。各カットにつき 1 回です。"]],
    ["实时页只看 HUD。完整演出和字幕请在导出的 MP4 里看。", ["即時預覽只顯示 HUD。請在匯出的 MP4 看完整效果與字幕。","Check the HUD here. Play the exported MP4 for full effects and captions.","ここで HUD を確認し、書き出した MP4 で演出と字幕を確認します。"]],
    ["整体与单独移动", ["整體和個別調整","Move and scale layers","レイヤーの移動と拡大縮小"]],
    ["整套缩放", ["整組縮放","HUD scale","全体の倍率"]],
    ["当前层", ["目前圖層","Layer","対象"]],
    ["隐藏这一层", ["隱藏這一層","Hide layer","非表示にする"]],
    ["显示这一层", ["顯示這一層","Show layer","表示する"]],
    ["归位", ["歸位","Reset","初期位置"]],
    ["水平", ["水平","Horizontal","左右"]],
    ["垂直", ["垂直","Vertical","上下"]],
    ["大小", ["大小","Scale","倍率"]],
    ["隐藏签名", ["隱藏簽名","Hide signature","サインを隠す"]],
    ["显示签名", ["顯示簽名","Show signature","サインを表示"]],
    ["签名读取 input/sign.png，左下横条出现时才贴入。唱臂与唱盘为同一组。顶层超出画面须重新检查。", ["簽名讀取 input/sign.png，左下橫條出現時才顯示。唱臂與唱盤同組。請檢查頂層是否被裁切。","The signature uses input/sign.png when the lower-left bar is visible. Arm and disc move together. Check the top edge for clipping.","左下のバーが見える時に input/sign.png を表示します。針と盤は一緒に動きます。上部の見切れを確認してください。"]],
    ["本镜原始入点", ["本鏡原始入點","Clip start","カットの開始"]],
    ["先按镜头跳转，再点列表里的动作。点 −1f、+1f 确认开头。保存的 JSON 记录时间、队色和事件，外部换图要重新连接。", ["先選鏡頭，再點清單中的動作。用 −1f、+1f 確認起點。JSON 會記錄時間、隊色和事件，外部圖片需重新連結。","Select a clip and an event. Step with −1f or +1f. The JSON keeps timing, team colors and events. Relink external images when reopening.","カットを選び、一覧から動作を選択します。−1f、+1f で開始位置を確認できます。JSON に時間、チームカラー、イベントを保存します。画像は開き直した時に再設定してください。"]],
    ["回退一步", ["復原上一步","Undo last change","1 つ戻す"]],
    ["另存工程", ["另存專案","Save a copy","別名で保存"]],
    ["本镜事件", ["本鏡事件","Clip events","このカットの記録"]],
    ["分数", ["分數","Score","カウント"]],
    ["导出到本地", ["匯出至本機","Export to this computer","この PC に書き出す"]],
    ["MP4 含画面与音乐。透明 MOV 只有 HUD、歌词与已启用的签名。请保持窗口打开。", ["MP4 含畫面與音樂。透明 MOV 只有 HUD、歌詞與啟用中的簽名。請保持視窗開啟。","MP4 includes video and sound. Transparent MOV contains the HUD, lyrics and optional signature. Keep this window open.","MP4 は映像と音声付きです。透過 MOV には HUD、歌詞、有効なサインが入ります。完了まで画面を開いてください。"]],
    ["带声成片 MP4", ["有聲成片 MP4","MP4 with audio","音声付き MP4"]],
    ["透明界面 MOV", ["透明介面 MOV","Transparent MOV","透過 MOV"]],
    ["开始导出", ["開始匯出","Start export","書き出し開始"]],
    ["正在生成透明层…", ["正在產生透明圖層…","Rendering transparent overlay…","透過レイヤーを書き出しています…"]],
    ["正在合成底片、战况、歌词和声音…", ["正在合成影片、戰況、歌詞與音訊…","Combining video, HUD, lyrics and audio…","映像、戦況、歌詞、音声を合成しています…"]],
    ["请打开与本底片配套的工程 JSON", ["請開啟此影片對應的專案 JSON","Open a project JSON saved for this recording.","この動画で保存したプロジェクト JSON を選んでください。"]],
    ["给本地助手的委托", ["給本機助手的委託","Instructions for a local agent","ローカル AI への依頼"]],
    ["复制委托", ["複製委託","Copy brief","依頼文をコピー"]],
    ["已复制到剪贴板", ["已複製到剪貼簿","Copied to clipboard.","クリップボードにコピーしました。"]],
    ["本次进度留在 export", ["本次進度保留於 export","Progress saved in export.","作業内容を export に保存しました。"]],
    ["请求大小异常", ["請求大小異常","Invalid request size.","リクエストのサイズが無効です。"]],
    ["底片时间表不匹配", ["影片時間表不符","Video timing does not match.","映像のタイミングが一致しません。"]],
    ["导出编号错误", ["匯出編號錯誤","Invalid export ID.","書き出し ID が無効です。"]],
    ["HUD 尺寸不正确", ["HUD 尺寸不正確","Incorrect HUD dimensions.","HUD サイズが正しくありません。"]],
    ["未知请求", ["未知請求","Unknown request.","不明なリクエストです。"]],
    ["工程时间表无效。", ["專案時間表無效。","Invalid project timing.","タイムラインが無効です。"]],
    ["工程帧时间重复或倒退。", ["專案影格時間重複或倒退。","Duplicate or out-of-order frame times.","フレームの時刻が重複または逆転しています。"]],
    ["原片时间表和工程不匹配。", ["原片時間表和專案不符。","Footage and project timing differ.","録画とプロジェクトの時刻が一致しません。"]],
    ["原片时基和工程的取帧记录不一致。", ["原片時基和專案的取格紀錄不一致。","Video time base differs from the project.","元動画の時間単位がプロジェクトと異なります。"]],
    ["启用签名时需要 input/clean.mp4 核对十字键是否显示。", ["啟用簽名時需用 input/clean.mp4 核對十字鍵。","The signature requires input/clean.mp4 to detect the D-pad.","サインを表示するには十字ボタンの確認用に input/clean.mp4 が必要です。"]],
    ["核对签名用的底片帧数与工程不匹配。", ["簽名用的原始影片影格數與專案不符。","Frame count mismatch during signature check.","サイン確認時にフレーム数が一致しません。"]],
    ["核对签名时，底片和工程未对齐。", ["核對簽名時，影片和專案未對齊。","Timing mismatch during signature check.","サイン確認時に時刻が一致しません。"]],
    ["透明输出需要 .mov 后缀。", ["透明輸出需要 .mov 副檔名。","Transparent output requires a .mov file.","透過形式には .mov 拡張子が必要です。"]],
    ["请检查第一局的开始时间和场次顺序。", ["請檢查第一場的開始時間與順序。","Check the first clip start and clip order.","先頭カットの時刻と順番を確認してください。"]],
    ["ProRes 编码后的帧时间与原片不一致。", ["ProRes 編碼後的影格時間與原片不符。","ProRes timing differs from the source.","ProRes の時刻が元動画と一致しません。"]],
    ["图层序列比工程长，请重新导出。", ["圖層序列比專案長，請重新匯出。","Overlay exceeds the timeline. Export again.","レイヤーが長すぎます。再度書き出してください。"]],
    ["导出帧数不符。", ["匯出影格數不符。","Export frame count mismatch.","書き出しフレーム数が一致しません。"]],
    ["请安装可用的 Windows 字体。", ["請安裝可用的 Windows 字型。","Install a supported Windows font.","Windows フォントを確認してください。"]],
    ["04 必须与四条个人通知对应", ["04 須對應四條個人通知","04 requires four personal splats.","04 には自分の撃破通知が 4 件必要です。"]],
    ["冰壶炸弹", ["冰壺炸彈","Curling Bomb","カーリングボム"]],
    ["跳跃信标", ["跳躍信標","Squid Beakon","ジャンプビーコン"]],
    ["斯普拉炸弹", ["斯普拉炸彈","Splat Bomb","スプラッシュボム"]],
    ["鱼雷", ["魚雷","Torpedo","トーピード"]],
    ["快速炸弹", ["快速炸彈","Burst Bomb","クイックボム"]],
    ["吸盘炸弹", ["吸盤炸彈","Suction Bomb","キューバンボム"]],
    ["毒雾", ["毒霧","Toxic Mist","ポイズンミスト"]],
    ["碳酸炸弹", ["碳酸炸彈","Fizzy Bomb","タンサンボム"]],
    ["洒墨器", ["灑墨器","Sprinkler","スプリンクラー"]],
    ["斯普拉防护墙", ["斯普拉防護牆","Splash Wall","スプラッシュシールド"]],
    ["机器人炸弹", ["機器人炸彈","Autobomb","ロボットボム"]],
    ["标线器", ["標線器","Angle Shooter","ラインマーカー"]],
    ["定点侦测器", ["定點偵測器","Point Sensor","ポイントセンサー"]],
    ["墨汁陷阱", ["墨汁陷阱","Ink Mine","トラップ"]],
    ["终极印章", ["終極印章","Ultra Stamp","ウルトラハンコ"]],
    ["喇叭镭射5.1ch", ["喇叭鐳射5.1ch","Killer Wail 5.1","メガホンレーザー5.1ch"]],
    ["巨大防护罩", ["巨大防護罩","Big Bubbler","グレートバリア"]],
    ["弹跳声呐", ["彈跳聲納","Wave Breaker","ホップソナー"]],
    ["螃蟹坦克", ["螃蟹坦克","Crab Tank","カニタンク"]],
    ["三重龙卷风", ["三重龍捲風","Triple Inkstrike","トリプルトルネード"]],
    ["墨雨云", ["墨雨雲","Ink Storm","アメフラシ"]],
    ["鲨鱼坐骑", ["鯊魚坐騎","Reefslider","サメライド"]],
    ["赞气弹", ["讚氣彈","Booyah Bomb","ナイスダマ"]],
    ["浮墨幕墙", ["浮墨幕牆","Splattercolor Screen","スミナガシート"]],
    ["终极发射", ["終極發射","Trizooka","ウルトラショット"]],
    ["帝王鱿鱼", ["帝王魷魚","Kraken Royale","テイオウイカ"]],
    ["能量站", ["能量站","Tacticooler","エナジースタンド"]],
    ["诱饵烟花", ["誘餌煙花","Super Chump","デコイチラシ"]],
    ["多重导弹", ["多重導彈","Tenta Missiles","マルチミサイル"]],
    ["吸墨机", ["吸墨機","Ink Vac","キューインキ"]],
    ["终极着陆", ["終極著陸","Triple Splashdown","ウルトラチャクチ"]],
    ["喷射背包", ["噴射背包","Inkjet","ジェットパック"]],
    ["触手喷射", ["觸手噴射","Zipcaster","ショクワンダー"]],
  ]);

  function preferredLanguage() {
    const language = navigator.language;
    if (/^ja\b/i.test(language)) return 'ja';
    if (/^zh-(Hant|TW|HK|MO)\b/i.test(language)) return 'zh-Hant';
    return /^zh\b/i.test(language) ? 'zh-CN' : 'en';
  }

  function local(cn, tw, en, ja) {
    return [cn, tw, en, ja][picker.selectedIndex];
  }

  function term(text) {
    const choices = terms.get(text);
    return choices ? local(text, ...choices) : text;
  }

  function agentBrief(text) {
    return local(text,
      '請先讀「先读.md」與 docs/Guide.zh-Hant.md。只在本機處理我指定的素材。用「开始使用.cmd」匯入錄影、選用的音訊和 LRC，或開啟上次的錄影。請檢查 sessions/current.txt 指向的專案、原始影片與時序。\n逐鏡核對模式、隊色、分數和隊列，分開標出出手、對方變暗、本人通知與真正的團滅。不確定的畫面請留給我看。缺少逐字時間時請依歌聲定位，別平均分配。\n若能操作本機網頁，請儲存獨立的專案 JSON。等我確認再匯出並檢查影格與聲音。請列出未核實項目，保留原始檔並在本機處理。',
      'Read docs/Guide.en.md. Work locally with the files I select. Open 开始使用.cmd and import my recording, optional audio and LRC, or reopen the latest session. Check the footage and timing in the session named in sessions/current.txt.\nFor each clip, check mode, ink colors, scores and team slots. Log firing, the opposing slot going dark, my own splat notices and the game’s WIPEOUT separately. Flag unclear frames for me. Follow the vocal onsets instead of dividing a line evenly.\nIf you can operate the local editor, save a separate project JSON. Wait for my review before exporting, then check frame timing and sound. List any checks you could not perform. Keep the originals and all media on this computer.',
      'docs/Guide.ja.md を読んでください。指定した素材だけをこの PC で扱います。「开始使用.cmd」から録画と任意の音声・LRC を読み込むか、直近の録画を開いてください。sessions/current.txt に記載のプロジェクトで映像と時刻を確認します。\nカットごとにルール、インクの色、カウント、両チームの状態を確認。発射、相手のアイコンが暗くなる瞬間、自分の撃破通知、ゲームの WIPEOUT を別々に記録します。判断できない箇所は私に見せてください。歌詞は均等に割らず、歌い出しに合わせます。\nブラウザ操作が可能なら JSON を別名で保存し、私の確認後に書き出してフレーム時刻と音声を確認してください。確認できなかった箇所も報告し、元ファイルはこの PC に保管してください。'
    );
  }

  function formatLabel(value) {
    if (picker.value === 'zh-CN') return value;
    const frame = value.match(/^第 (\d+) 帧(.+)$/);
    if (frame) return local(value, '第 ' + frame[1] + ' 格', 'Frame ' + frame[1] + ' · ', 'フレーム ' + frame[1] + ' · ') + term(frame[2]);
    if (terms.has(value)) return term(value);
    if (value.startsWith('请在解压目录阅读') || value.startsWith('请先读')) return agentBrief(value);

    let m = value.match(/^(我的录像|我的錄影|My recording|録画)\s*\/\s*(.+)$/);
    if (m) return local(value,'我的錄影','My recording','録画') + ' / ' + m[2];
    m = value.match(/^镜 (\d+)　(.+?)　(.*)$/);
    if (m) return local(value,'鏡頭','Clip','カット') + ' ' + m[1] + ' · ' + term(m[2]) + ' · ' + m[3];
    m = value.match(/^(\d+) (涂地|区域|推塔|蛤蜊|鱼虎)$/);
    if (m) return m[1] + ' ' + term(m[2]);
    m = value.match(/^(我|敌)([1-4])$/);
    if (m) return term(m[1] + '方') + ' ' + m[2];
    m = value.match(/^([我敌])(剩余|罚时|持有) (\d+)$/);
    if (m) return term(m[1] + '方') + ' · ' + term(m[2]) + ' ' + m[3];
    m = value.match(/^([我敌]\d) · (.+)$/);
    if (m) return formatLabel(m[1]) + ' · ' + term(m[2]);
    m = value.match(/^(\d+\.\d+)　(.+)$/);
    if (m) return m[1] + '　' + formatLabel(m[2]);
    m = value.match(/^(.+?)\s+×(\d+)$/);
    if (m) return term(m[1]) + ' ×' + m[2];
    m = value.match(/^第 (\d+) 面$/);
    if (m) return local(value,'第 ' + m[1] + ' 面','Side ' + m[1], m[1] + ' 面');
    m = value.match(/^封面 (\d+)$/);
    if (m) return local(value,'封面','Cover','ジャケット') + ' ' + m[1];
    m = value.match(/^本镜 · (.+)$/);
    if (m) return local(value,'本鏡','This clip','このカット') + ' · ' + term(m[1]);
    m = value.match(/^本镜新增 (\d+) 条本人通知$/);
    if (m) return local(value,'本鏡新增 ' + m[1] + ' 條本人通知','Your splats in this clip · ' + m[1], '自分の撃破通知 ' + m[1] + ' 件');
    m = value.match(/^([\d.]+) 秒( · 定位复亮)?$/);
    if (m) return m[1] + local(value,' 秒',' s',' 秒') + (m[2] ? local(value,' · 定位復亮',' · Go to flash',' · 再点灯に移動') : '');
    m = value.match(/^界面　(.+)$/);
    if (m) return 'HUD　' + m[1];
    m = value.match(/^已(?:导出|合成)　(.+)$/);
    if (m) return local(value, '已匯出', 'Saved', '書き出し完了') + '　' + m[1];
    m = value.match(/^(视频无法播放 |加载失败：|导出中断。)(.*)$/);
    if (m) {
      const message = {
        '视频无法播放 ': ['無法播放影片', 'Playback failed', '再生できません'],
        '加载失败：': ['載入失敗', 'Load failed', '読み込み失敗'],
        '导出中断。': ['匯出中斷', 'Export stopped', '書き出し中断']
      }[m[1]];
      return local(value, ...message) + ' · ' + formatLabel(m[2]);
    }
    return value;
  }

  function translateText(node) {
    const parent = node.parentElement;
    if (!parent || parent.closest('script, style, #locale, textarea')) return;
    // Lyrics are user content even if a word happens to equal a control label.
    if (parent.closest('#panel > div:not(.grid):not(.row) > button')) return;
    if (parent.closest('#events button') && document.querySelector('#pages > button:nth-child(5).sel')) return;
    let record = originalText.get(node);
    if (!record || record.rendered !== node.data) {
      if (!/[\u3400-\u9fff]/.test(node.data)) return;
      record = { source: node.data };
      originalText.set(node, record);
    }
    record.rendered = formatLabel(record.source);
    if (record.rendered !== node.data) node.data = record.rendered;
  }

  function translate(node) {
    if (node.nodeType === Node.TEXT_NODE) return translateText(node);
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    if (node.hasAttribute('placeholder')) {
      if (!placeholders.has(node)) placeholders.set(node, node.placeholder);
      node.placeholder = term(placeholders.get(node));
    }
    for (const child of node.childNodes) translate(child);
  }

  function applyLanguage() {
    document.documentElement.lang = picker.value;
    picker.setAttribute('aria-label', local('语言', '語言', 'Language', '言語'));
    translate(document.documentElement);
  }

  picker.value = preferredLanguage();
  picker.addEventListener('change', applyLanguage);
  applyLanguage();
  const observer = new MutationObserver(records => {
    for (const change of records) {
      if (change.type === 'characterData') translateText(change.target);
      for (const added of change.addedNodes) {
        if (added.isConnected) translate(added);
      }
    }
  });
  observer.observe(document.documentElement, {childList: true, characterData: true, subtree: true});
  window.PoloLocale = { agentBrief };
})();