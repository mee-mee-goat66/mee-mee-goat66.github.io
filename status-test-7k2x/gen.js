/* ステータスメーカー 生成ロジック（実行時AIなし・名前ハッシュで決定的）
* ブラウザでは window.StatusGen、Node では module.exports として使う。
* イースターエッグ辞書はこのファイル内の EASTER_EGGS / EGG_RULES に分離してあり、
* enabled:false で個別に無効化できる。後から追加する場合はここだけ触る。 */
(function (global) {
'use strict';

// ---------- ハッシュ＆乱数（決定的） ----------
function fnv1a(str) {
let h = 0x811c9dc5;
for (let i = 0; i < str.length; i++) {
h ^= str.charCodeAt(i);
h = Math.imul(h, 0x01000193);
}
return h >>> 0;
}
function mulberry32(seed) {
let a = seed >>> 0;
return function () {
a |= 0; a = (a + 0x6d2b79f5) | 0;
let t = Math.imul(a ^ (a >>> 15), 1 | a);
t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
}

// ---------- ステータス定義 ----------
var STAT_DEFS = [
{ key: 'magic', label: '魔力'},
{ key: 'blessing', label: '加護'},
{ key: 'fate', label: '運命'},
{ key: 'soul', label: '魂格'},
{ key: 'affinity', label: '転生適性'},
];

// ---------- 部品プール ----------
var CATCH_COPIES = [
'静かに燃える、天界公認の実力者。',
'その笑顔、実は最終兵器です。',
'歩くたび、運がついてくる人。',
'のんびり屋の皮をかぶった策士。',
'転生の間の女神も思わず二度見した。',
'寝てる間に強くなるタイプです。',
'その存在、すでに伝説の予感。',
'小さな奇跡を量産する人です。',
'マイペースこそ最強の武器です。',
'気づけば主役になっている人。',
'ほんわかオーラで敵を無力化。',
'努力の音がしない努力家です。',
'運命の女神も思わず味方する。',
'今日も平和に、でも確実に前進。',
'笑顔の裏に、策が三つあります。',
'転生の間で思わずざわついた。',
'のびしろしかない、伸び盛り。',
'静けさの中に、炎を隠し持つ。',
'誰もが振り返る、後ろ姿の主。',
'ゆるさと強さの二刀流です。',
];

var SKILL_HEADS = [
'疾風の', '静寂の', '黄金の', '深夜の', '満月の',
'朝露の', '雷鳴の', '花吹雪の', '星屑の', '琥珀の',
'真・', '超・', '極・', '伝説の', '無敵の',
'ほんわか', 'どっしり', 'きらめく', '眠れる', '笑顔の',
];
var SKILL_CORES = [
'昼寝', 'おやつ確保', '二度寝', '早起き', 'お茶汲み',
'肩たたき', '道案内', '荷物持ち', '笑顔', 'あいさつ',
'物忘れ封じ', '転倒回避', '雨宿り', '星読み', '歌声',
'手際', '勘の良さ', '寝坊救済', 'お使い', '掃除',
'洗濯物たたみ', '買い物', '節約', '貯金', '体力温存',
'空気読み', '場つなぎ', 'お土産選び', '靴ひも結び', '地図読み',
];
var SKILL_SUFFIXES = ['', '', 'の術', '改', '・極', ' EX', '（仮）'];

var SCENE_NOUNS = [
'雨の日', '月曜日', '初対面の場', '締め切り前夜', '迷子の多い交差点',
'満員電車', '大掃除の日', '宴会の席', '朝の市場', '旅の宿',
'雨上がりの路地', '祭りの夜', '図書室の片隅', '港町の朝', '雪の日の駅前',
'夕方の商店街', '山頂の見晴らし台', '川辺の散歩道', '古い喫茶店', '星空の丘',
];
var ABILITY_TEMPLATES = [
'{n}でも、なぜか場の空気ごと味方につける。',
'ピンチのときほど、静かに本領を発揮する。',
'使うたびに周囲の人の肩の力が抜けていく不思議な力。',
'{n}で発動すると、通りすがりの人まで笑顔になる。',
'一見地味だが、積み重なると誰にも真似できない域に達する。',
'本人が本気を出す前に、だいたいの問題が片づいている。',
'{n}では無類の強さを誇る。条件が揃ったときが一番輝く。',
'発動条件は「なんとなく」。それでも結果は確実に出る。',
'周囲のざわめきを、すっと静けさに変える力。',
'{n}の空気を読み、最適な一手を静かに置く。',
'誰かが困った瞬間、ちょうどよくそこに居合わせる。',
'力の入れどころと抜きどころを本能で知っている。',
'{n}でも焦らない。その落ち着きが周囲を救う。',
'小さな成功を、雪だるま式に大きくしていく。',
'目立たないが、記録を見ると実績がずらりと並んでいる。',
'{n}でこそ真価を発揮する、遅れて咲くタイプの力。',
'使うほどに味が出る。ベテランの技に近い何か。',
'本人の自覚は薄いが、周囲の評価はうなぎ上り。',
'{n}のピンチを、なぜか好機に変えてしまう。',
'静かに、しかし確実に。積み重ねの魔法。',
'誰も見ていないところで、世界を少しだけ良くしている。',
'{n}では天性の勘が冴えわたる。',
'力を抜いた一撃が、いちばんよく届く不思議。',
'使うたび、まわりの人の運まで少し上がる気がする。',
];

var TRAITS = [
'周囲からは「一緒にいると落ち着く人」と評判。',
'マイペースだが、締め切りだけは死守するタイプ。',
'お茶の好みにこだわりがある、と周囲は語る。',
'初対面でも、なぜか昔からの知り合いのような空気を出す。',
'静かだが、ここぞの場面では声がよく通る。',
'小さな約束を忘れない人、と近所で評判。',
'笑うと場が和む。それが一番の武器らしい。',
'準備は念入り、本番はのびのび、が信条の人。',
'困っている人を見ると、つい声をかけてしまう。',
'趣味の話になると、目が急に輝くと評判。',
'歩く速度はゆっくり、決断は速い、と周囲の証言。',
'雨の日ほど機嫌がいい、不思議な人。',
'人の名前を覚えるのが得意で、周囲を驚かせる。',
'荷物はいつも最小限。身軽さが自慢の人。',
'早寝早起きの鑑、と近所のうわさ。',
'好きなものへの情熱は、誰にも負けない。',
'静かな自信家。本人は謙遜するが目は笑っている。',
'おいしいものへの嗅覚が鋭い、と友人談。',
'計画表を作るのが好きで、眺めて満足する人。',
'ここぞで運を引き寄せる、と周囲は口を揃える。',
'人の話を最後まで聞く。その姿勢が信頼の源。',
'失敗しても引きずらない。切り替えの早さが評判。',
'季節の変わり目に敏感で、服装はいつも先取り。',
'笑顔の作り置きができる人。いつも安定供給。',
];

var BLESSINGS = [
'週に一度は、好きなお茶をゆっくりどうぞ。',
'雨の日は無理をせず、半分の時間で切り上げること。',
'いいことがあった日は、空を見上げて深呼吸を三回。',
'おやつは午後三時。時間を守ると力が増します。',
'月曜の朝は、好きな曲を一曲だけ聴くこと。',
'困ったときは、まず座って温かいものを飲むこと。',
'週末の昼寝は二十分まで。それ以上は女神が起こします。',
'笑顔の在庫を切らさないよう、鏡の前で点検を。',
'大事な決断は、よく寝た翌朝にすること。',
'月に一度は、新しい道を歩いてみること。',
'感謝はその日のうちに伝えること。効き目が違います。',
'荷物は軽く、心は温かく。それが合言葉です。',
'頑張りすぎた日は、お風呂で歌を一曲。',
'星が見える日は、願い事を一つだけに絞ること。',
'お気に入りの靴で出かける日を、月に二日作ること。',
'人の話は最後まで。途中で頷きすぎないこと。',
'冷蔵庫のプリンは、頑張った日のご褒美に限定。',
'朝の光を三分浴びること。地味ですが効きます。',
'メモは大きく書くこと。小さい字は運を逃がします。',
'月に一度、誰かに手紙を書くこと（送らなくても可）。',
'深呼吸は四秒吸って八秒吐く。それだけ守ること。',
'いい匂いのする場所に、長居しすぎないこと。',
'休む日は完全に休む。中途半端が一番の毒です。',
'笑った回数を数えないこと。数えると減ります。',
];

var ROLES = [
'転生先での役割：宿屋の看板娘（実質オーナー）',
'転生先での役割：旅商人の右腕（荷物は持たない）',
'転生先での役割：村の相談役（お茶付き）',
'転生先での役割：図書室の守り人（居眠り公認）',
'転生先での役割：港町の天気読み',
'転生先での役割：祭りの屋台の呼び込み係',
'転生先での役割：王宮の裏口に強い人',
'転生先での役割：迷子案内の名手',
'転生先での役割：温泉宿の常連（顔パス）',
'転生先での役割：ドラゴンへの挨拶係（無事保証なし）',
'転生先での役割：魔王城の門番と顔なじみ',
'転生先での役割：ギルドの受付の裏の受付',
'転生先での役割：旅人の荷物預かり所の番人',
'転生先での役割：朝市の顔（行けば何かもらえる）',
'転生先での役割：星読みの弟子（見習い期間は長い）',
'転生先での役割：橋のたもとの茶屋の常連客第一号',
'転生先での役割：村祭りの太鼓係（本番に強い）',
'転生先での役割：古地図の読み手',
'転生先での役割：宿場町の伝令（足は速くないが確実）',
'転生先での役割：魔法学院の用務員（実は顔が広い）',
'転生先での役割：宝箱の鍵の管理人（開けない約束）',
'転生先での役割：雨乞いの踊り手（成功率は内緒）',
'転生先での役割：辺境の村の名誉村長（非常勤）',
'転生先での役割：天界直通の連絡係（自称）',
];

// ---------- 転生先・特典・前世の死因（v0.2：転生許可証の実物） ----------
// 世界名16種 × 形態16種。ハッシュ決定的に1つずつ選ぶ。
var WORLDS = [
'ルナティア王国', 'エルドリア帝国', '蒼玉の浮遊大陸', '霧の森の小国',
'砂漠の交易都市国家', '氷雪の北国', '竜の棲む山脈国家', '海底都市アクアマリン',
'天空の島々', '魔法学院の学園都市', '精霊の森の隠れ里', '月の都セレーネ',
'滅びかけの辺境領', '剣と盾の傭兵国家', '時の止まった古都', '雲の上の市場都市',
];
var FORMS = [
'エルフ', '人間（転生者）', '獣人（猫耳）', 'スライム',
'竜の雛', '吸血鬼の末裔', '天使の見習い', '悪魔の末裔',
'妖精', 'ゴーレム', '魔法使いの弟子', '騎士見習い',
'商人の息子', '農家の三男', '吟遊詩人', '錬金術師の助手',
];
// 転生特典24種（1つだけ付与）
var PERKS = [
'一度だけ死を回避できる', 'どんな言語でも話せる', '毎日一度だけ時間を3秒戻せる',
'お腹がすかない体', '雨に濡れない', '迷子にならない',
'どんな本でも一度読めば覚えられる', '動物と会話ができる', '料理の腕だけは一流',
'眠らなくても平気な体', '地図が頭に浮かぶ（方向音痴は治らない）', '困ったときにだけ都合よく人が現れる',
'傷が治るのが少しだけ早い', '嘘を見抜く目', '宝箱の罠だけは見抜ける',
'乗り物酔いをしない', 'どんな酒でも酔わない', '朝すっきり起きられる',
'靴がすり減らない', '髪型が一日崩れない', '占いが当たる確率が少し高い',
'釣りだけは異常に上手い', '迷宮の出口だけはなんとなく分かる', 'どんなに食べても太らない',
];
// 前世の死因20種（笑える方向。グロ・悲惨な表現は避ける）
var DEATH_CAUSES = [
'トラックに轢かれた', '階段で滑って転んだ', '餅を喉に詰まらせた',
'スマホを見ながら歩いて溝に落ちた', '昼寝のしすぎで寝過ごした', 'くしゃみをした拍子に転んだ',
'お風呂でうたた寝した', '雪だるま作りに夢中になって凍えた', '激辛ラーメンに挑んで撃沈した',
'階段を三段飛ばしで下りて転んだ', '猫に足を引っかけられた', '自転車のチェーンが外れて転んだ',
'風船を追いかけて塀を乗り越えた', '寝ぼけて壁に激突した', '傘をさして強風に飛ばされた',
'プリンを取り合って椅子から転げ落ちた', '満員電車で押されてホームに転んだ',
'階段の踊り場で足を滑らせた', '昼寝中に布団に巻き込まれた', '夕飯の買い出し中に転んだ',
];

// オール低ステータス救済（全項目2以下）
var RESCUE_ROLES = [
'転生先での役割：省エネ型の隠れ切り札（出番は最後）',
'転生先での役割：動かない守護者（いるだけで場が落ち着く）',
'転生先での役割：温存の達人（力は使うときまで秘密）',
];
var RESCUE_CATCHES = [
'動かざること、山のごとしです。',
'省エネこそ、最強の生存戦略。',
];
var RESCUE_LINES = [
'あら……全部ひくい、じゃなくて、全部「温存」ね。省エネ型の鑑よ。最後まで残るのは、こういう魂なの。',
'まあ……数値は控えめ。でもね、力を出し惜しみできる魂は、実は長持ちするの。悪くないわ。',
'ふん、全項目ひかえめ。……でも、いるだけで場が落ち着く魂って、確かにあるのよね。',
];

// 女神のランク帯別リアクション（態度が変わるのが核）
var REACTIONS = {
SS: [
'ま、まあ……！ 規格外という言葉は、こういう魂のためにあるのね。……わたくし、光栄だわ。',
'ちょっと待って、記録が光って……！ こんな数値、転生の間でも滅多に見ないわ。',
],
S: [
'あらあら……これはこれは。転生の間の態度を改めるレベルの数値ね。ようこそ、いらっしゃいませ。',
'まあ……！ 丁寧にお迎えするわ。こういう魂は、天界でも噂になるの。',
],
A: [
'ふん、悪くないわ。……いえ、素直に褒めるのは癪だけど、悪くない。',
'あら、上出来ね。転生先でも、かなりやれる口だと思うわ。',
],
B: [
'ええ、標準的ね。でも標準って、実は一番バランスがいいのよ。',
'ふん、堅実な数値。派手さはないけど、長持ちするタイプね。',
],
C: [
'まあ、こんなものかしら。伸びしろがたっぷり、とも言うわね。',
'ええと……うん、個性的、と言っておくわ。',
],
D: [
'ふーん……。まあ、魂に貴賤なし、と天界の規則にもあるし。',
'あらあら。……まあ、転生先で伸びる余地しかない、ということね。',
],
E: [
'あら、珍しい。下には下がいるものね……って、失礼。記録はしておくわ。',
'ええと……この欄、滅多に使わないのよね。ある意味、希少よ。',
],
};
var REACTION_POSES = {
SS: 'worship', S: 'demure', A: 'normal', B: 'normal',
C: 'normal', D: 'haughty', E: 'haughty',
};

// ---------- イースターエッグ（分離した辞書。enabled:false で無効化可） ----------
// 実在の人物・ネットミーム人名は入れない（仕様v2 #4）。
var EASTER_EGGS = {
'神': {
enabled: true,
hidden: { label: '神格', value: 5},
forceRank: 'SS',
pose: 'worship',
line: '……！ そのお名前、転生の間では両手を合わせる決まりなの。理由は聞かないでちょうだい。',
},
'テスト': {
enabled: true,
hidden: { label: '観察眼', value: 5},
pose: 'normal',
line: 'テスト、ね。……ええ、ちゃんと全部動いているわよ。たぶん。',
},
'あああ': {
enabled: true,
hidden: { label: '潔さ', value: 5},
pose: 'normal',
line: '『あああ』……潔いわ。余分なものを全部そぎ落とした名前ね。',
},
'無職': {
enabled: true,
hidden: { label: '自由の翼', value: 5},
pose: 'demure',
line: '無職、ね。ふふ、肩書きに縛られない、自由な魂ということね。',
},
'転生者': {
enabled: true,
hidden: { label: '転生者の貫禄', value: 5},
pose: 'normal',
line: '転生者、ね。ふふ、この窓口の常連の肩書きだわ。手続きは慣れているはずよね。',
},
'最強': {
enabled: true,
hidden: { label: '最強の称号', value: 5},
pose: 'demure',
line: '「最強」と名乗る魂……！ ふふ、転生の間ではまず丁寧に扱う決まりなの。',
},
'無敵': {
enabled: true,
hidden: { label: '無敵の加護', value: 5},
pose: 'demure',
line: '無敵、ですって？ ……まあ、その自信に見合う許可を考えてあげる。',
},
'ざまぁ': {
enabled: true,
hidden: { label: 'ざまぁの因果', value: 5},
pose: 'haughty',
line: '『ざまぁ』……ふん、その言葉、因果が巡る響きがするわね。転生先では気をつけなさい。',
},
'神様': {
enabled: true,
hidden: { label: '神格', value: 5},
forceRank: 'SS',
pose: 'worship',
line: 'か、神様……！？ わたくし、転生の間の女神でございます。……ど、どうぞこちらへ。',
},
};
// キーワード型エッグ（部分一致）。名前にキーワードを含むと女神が特別な反応をする。
// 配列の並び順がそのまま優先度（具体的な語ほど先に置く。「魔王」は「王」より先、
// 「神」は最も汎用的なので最後）。該当時は通常の名前読み上げ台詞をこの台詞に差し替える
// （replaceNameLine は detectEgg が付与する）。{name} は名前に置換される。
var KEYWORD_EGGS = [
{ keyword: 'ドラゴン', hidden: { label: '竜の威厳', value: 5}, pose: 'demure',
line: '「{name}」……ドラゴン、ですって？ 竜を名乗る魂は久しぶりね。……少し、丁寧に扱ってあげる。'},
{ keyword: 'スライム', hidden: { label: 'ぷるぷる度', value: 5}, pose: 'demure',
line: '「{name}」……スライム？ ふふ、最弱の名乗りね。……でも、ぷるぷるした魂は、嫌いじゃないわ。'},
{ keyword: '魔王', hidden: { label: '魔王の威圧', value: 5}, pose: 'haughty',
line: '「{name}」……魔王、ですって？ ふ、ふん！ 転生の間で暴れる気なら、許可は出さないわよ！'},
{ keyword: '勇者', hidden: { label: '勇者の資質', value: 5}, pose: 'demure',
line: '「{name}」……勇者を名乗る魂ね。ふふ、転生の間では一番モテる肩書きよ。期待してあげる。'},
{ keyword: '賢者', hidden: { label: '知恵の輝き', value: 5}, pose: 'normal',
line: '「{name}」……賢者、ね。物知りな魂は申請書も読みやすいはず。……期待してるわよ。'},
{ keyword: '天使', hidden: { label: '天使の羽根', value: 5}, pose: 'demure',
line: '「{name}」……天使？ 同業者じゃない。……まあ、身内みたいなものね。丁寧に扱ってあげる。'},
{ keyword: '悪魔', hidden: { label: '悪魔の魅力', value: 5}, pose: 'haughty',
line: '「{name}」……悪魔、ですって？ ふん、天界の窓口に悪魔が来るなんて、図々しい魂ね。'},
{ keyword: '主人公', hidden: { label: '主人公補正', value: 5}, pose: 'normal',
line: '「{name}」……主人公、と自分で名乗るのね。ふふ、その自信、嫌いじゃないわ。'},
{ keyword: 'チート', hidden: { label: '規格外の気配', value: 5}, pose: 'normal',
line: '「{name}」……チート、ですって？ 規格外は天界の規則で別枠審査よ。……ふん、面白いじゃない。'},
{ keyword: '転生', hidden: { label: '転生者の貫禄', value: 5}, pose: 'normal',
line: '「{name}」……転生を名乗る魂ね。ふふ、この窓口の意味、よく分かっているじゃない。'},
{ keyword: '姫', hidden: { label: '高貴な気品', value: 5}, pose: 'demure',
line: '「{name}」……あら、お姫様？ それならこちらも、それなりの作法でお迎えするわ。'},
{ keyword: '猫', hidden: { label: 'にゃん度', value: 5}, pose: 'demure',
line: '「{name}」……猫、ですって？ ふふ、猫の魂は気まぐれだけど……撫でたくなるのよね。'},
{ keyword: '王', hidden: { label: '王者の風格', value: 5}, pose: 'demure',
line: '「{name}」……王を名乗る魂ね。ふん、転生の間では平民も王も同じ列。……でも、少しだけ丁寧にしてあげる。'},
{ keyword: '神', hidden: { label: '神格の気配', value: 5}, pose: 'worship',
line: '「{name}」……神、という字が入っているわね。……失礼のないよう、扱わせていただくわ。'},
];
// ルール型エッグ（回文・長文）。優先度は 完全一致 > キーワード部分一致 > 回文 > 長文。
// 複数該当した場合は、優先度が一番高いものだけが発動する。
var EGG_RULES = [
{
id: 'palindrome', enabled: true,
test: function (name) {
if (name.length < 2) return false;
var rev = name.split('').reverse().join('');
return rev === name;
},
hidden: { label: '対称性', value: 5},
pose: 'normal',
line: 'あら、この名前、後ろから読んでも同じ。転生の間の記録に、星印をつけておくわ。',
},
{
id: 'longname', enabled: true,
test: function (name) { return name.length >= 10;},
hidden: { label: '長文耐性', value: 5},
pose: 'normal',
line: '長いお名前ね……申請書の欄、はみ出したじゃない。まあ、格は十分よ。',
},
];

function detectEgg(name) {
if (Object.prototype.hasOwnProperty.call(EASTER_EGGS, name)) {
var e = EASTER_EGGS[name];
if (e.enabled) return Object.assign({ id: 'exact:' + name}, e);
}
for (var k = 0; k < KEYWORD_EGGS.length; k++) {
var kw = KEYWORD_EGGS[k];
if (name.indexOf(kw.keyword) !== -1) {
return {
id: 'keyword:' + kw.keyword,
hidden: kw.hidden,
pose: kw.pose,
line: kw.line.replace('{name}', name),
replaceNameLine: true,
};
}
}
for (var i = 0; i < EGG_RULES.length; i++) {
var r = EGG_RULES[i];
if (r.enabled && r.test(name)) return r;
}
return null;
}

// ---------- 生成本体 ----------
function pick(rng, arr) { return arr[Math.floor(rng() * arr.length)];}

function drawStats(rng, min, max) {
var stats = {};
for (var i = 0; i < STAT_DEFS.length; i++) {
stats[STAT_DEFS[i].key] = min + Math.floor(rng() * (max - min + 1));
}
return stats;
}
function totalOf(stats) {
return STAT_DEFS.reduce(function (s, d) { return s + stats[d.key];}, 0);
}

function generate(rawName) {
var name = (rawName == null? '': String(rawName)).trim() || '名無しの魂';
var rng = mulberry32(fnv1a(name));

// ランク帯を先に引く（分布：SS 0.4% / S 1.5% / E 3.1% / 通常 95%）
var roll = rng();
var rank, stats;
if (roll < 0.004) {
rank = 'SS';
stats = drawStats(rng, 4, 5);
// 5が3つ未満なら引き上げる
var keys = STAT_DEFS.map(function (d) { return d.key;});
var fives = keys.filter(function (k) { return stats[k] === 5;}).length;
var guard = 0;
while (fives < 3 && guard++ < 20) {
var k = pick(rng, keys);
if (stats[k]!== 5) { stats[k] = 5; fives++;}
}
} else if (roll < 0.019) {
rank = 'S';
stats = drawStats(rng, 3, 5);
guard = 0;
while (totalOf(stats) < 19 && guard++ < 20) {
var k2 = pick(rng, STAT_DEFS.map(function (d) { return d.key;}));
if (stats[k2] < 5) stats[k2]++;
}
} else if (roll < 0.05) {
rank = 'E';
stats = drawStats(rng, 1, 2);
} else {
stats = drawStats(rng, 1, 5);
var total = totalOf(stats);
rank = total >= 21? 'A': total >= 17? 'B': total >= 13? 'C': 'D';
}

var egg = detectEgg(name);
if (egg && egg.forceRank) {
rank = egg.forceRank;
if (rank === 'SS') {
STAT_DEFS.forEach(function (d) { stats[d.key] = 5;});
}
}

var values = STAT_DEFS.map(function (d) { return stats[d.key];});
var isAllLow = Math.max.apply(null, values) <= 2;

// 部品の組み合わせ
var skillName = pick(rng, SKILL_HEADS) + pick(rng, SKILL_CORES) + pick(rng, SKILL_SUFFIXES);
var abilityText = pick(rng, ABILITY_TEMPLATES).replace('{n}', pick(rng, SCENE_NOUNS));
var trait = pick(rng, TRAITS);
var blessing = pick(rng, BLESSINGS);
var world = pick(rng, WORLDS);
var form = pick(rng, FORMS);
var perk = pick(rng, PERKS);
var deathCause = pick(rng, DEATH_CAUSES);
var role = isAllLow? pick(rng, RESCUE_ROLES): pick(rng, ROLES);
var catchCopy = isAllLow? pick(rng, RESCUE_CATCHES): pick(rng, CATCH_COPIES);
var hidden = egg? egg.hidden: (isAllLow? { label: '温存の才', value: 5}: null);

// 女神の会話（名前確認→死因確認→エッグ→反応→締め）
// ※ ページを開いた直後の導入台詞は index.html 側の導入シーンが担当する。
// キーワード型エッグ該当時は、名前読み上げ台詞そのものを専用台詞に差し替える。
var dialogue = [];
if (egg && egg.replaceNameLine) {
dialogue.push({ text: egg.line, pose: egg.pose || 'normal'});
} else {
dialogue.push({
text: '申請書は受け取ったわ。「' + name + '」ね。……ふん、悪くない名前じゃない。',
pose: 'normal',
});
}
dialogue.push({
text: '前世の死因を確認するわね。……「' + deathCause + '」。ふん、まあ、よくある死に方よ。油断は禁物、とだけ言っておくわ。',
pose: 'normal',
});
if (egg && !egg.replaceNameLine) dialogue.push({ text: egg.line, pose: egg.pose || 'normal'});
if (isAllLow) {
dialogue.push({ text: pick(rng, RESCUE_LINES), pose: 'demure'});
} else {
dialogue.push({ text: pick(rng, REACTIONS[rank]), pose: REACTION_POSES[rank]});
}
var highBand = (rank === 'SS' || rank === 'S');
dialogue.push({
text: highBand
? '転生許可証を発行するわ。……大切にしなさい。あなたの魂、天界公認よ。'
: '転生許可証を発行するわ。なくさないでね。それが転生先での、あなたの証明よ。',
pose: highBand? 'demure': 'normal',
});

var shareText = '' + name + 'は「' + world + '」に「' + form + '」として転生許可。'
+ '転生特典は「' + skillName + '」（' + perk + '）、魂の格は' + rank + '。'
+ catchCopy + ' #転生許可証 #ステータスメーカー';

return {
name: name,
rank: rank,
stats: stats,
total: totalOf(stats),
skillName: skillName,
abilityText: abilityText,
trait: trait,
blessing: blessing,
world: world,
form: form,
perk: perk,
deathCause: deathCause,
role: role,
catchCopy: catchCopy,
hidden: hidden,
isAllLow: isAllLow,
eggId: egg? egg.id: null,
dialogue: dialogue,
shareText: shareText,
};
}

var StatusGen = {
generate: generate,
fnv1a: fnv1a,
detectEgg: detectEgg,
EASTER_EGGS: EASTER_EGGS,
KEYWORD_EGGS: KEYWORD_EGGS,
EGG_RULES: EGG_RULES,
STAT_DEFS: STAT_DEFS,
POOLS: {
CATCH_COPIES: CATCH_COPIES,
SKILL_HEADS: SKILL_HEADS,
SKILL_CORES: SKILL_CORES,
ABILITY_TEMPLATES: ABILITY_TEMPLATES,
TRAITS: TRAITS,
BLESSINGS: BLESSINGS,
ROLES: ROLES,
WORLDS: WORLDS,
FORMS: FORMS,
PERKS: PERKS,
DEATH_CAUSES: DEATH_CAUSES,
},
};
if (typeof module!== 'undefined' && module.exports) module.exports = StatusGen;
global.StatusGen = StatusGen;
})(typeof window!== 'undefined'? window: globalThis);
