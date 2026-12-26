
let gameState = {
    currentNode: 'start',
    history: [],
    scores: {},
    pendingEcho: '',
    atEnding: false,
    atPatientRegistration: false
};

const gameContainer = document.getElementById('game-container');
const titleScreen = document.getElementById('title-screen');
const warningScreen = document.getElementById('warning-screen');
const phoneScreen = document.getElementById('phone-screen');
const gameplayScreen = document.getElementById('gameplay-screen');
const settingsScreen = document.getElementById('settings-screen');
const galleryScreen = document.getElementById('gallery-screen');
const charsScreen = document.getElementById('chars-screen');
const textContainer = document.getElementById('text-container');
const currentTextEl = document.getElementById('current-text');
const historyLogEl = document.getElementById('history-log');
const choicesContainer = document.getElementById('choices-container');
const phaseIndicator = document.getElementById('phase-indicator');
const sceneLocationEl = document.getElementById('scene-location');
const gameplayStageEl = document.getElementById('gameplay-stage');
const advancePromptEl = document.getElementById('advance-prompt');
const caret = document.getElementById('caret');
const logOverlay = document.getElementById('log-overlay');
const logContent = document.getElementById('log-content');
const bugFloodContainer = document.getElementById('bug-flood-container');

const btnEnter = document.getElementById('btn-enter');
const btnOpenArchive = document.getElementById('btn-open-archive');
const btnSkipChat = document.getElementById('btn-skip-chat');
const btnStart = document.getElementById('btn-start');
const btnLoad = document.getElementById('btn-load');
const btnSettings = document.getElementById('btn-settings');
const btnBackSettings = document.getElementById('btn-back-settings');
const btnGallery = document.getElementById('btn-gallery');
const btnBackGallery = document.getElementById('btn-back-gallery');
const btnChars = document.getElementById('btn-chars');
const btnBackChars = document.getElementById('btn-back-chars');
const btnAuto = document.getElementById('btn-auto');
const btnLog = document.getElementById('btn-log');
const btnMenu = document.getElementById('btn-menu');
const btnGameSettings = document.getElementById('btn-game-settings');
const btnCloseLog = document.getElementById('btn-close-log');
const btnFullscreen = document.getElementById('btn-fullscreen');
const btnClearSave = document.getElementById('btn-clear-save');
const btnSave = document.getElementById('btn-save');
const btnSaveSettings = document.getElementById('btn-save-settings');
const btnLoadSlot = document.getElementById('btn-load-slot');
const btnDeleteSlot = document.getElementById('btn-delete-slot');
const saveSlotGrid = document.getElementById('save-slot-grid');
const saveSlotInfo = document.getElementById('save-slot-info');
const quickSaveOverlay = document.getElementById('quick-save-overlay');
const quickSaveGrid = document.getElementById('quick-save-grid');
const btnCloseQuickSave = document.getElementById('btn-close-quick-save');
const whiteDoorScene = document.getElementById('white-door-scene');
const btnWhiteDoor = document.getElementById('btn-white-door');
const supportDoorPanel = document.getElementById('support-door-panel');
const supportDoorLink = document.getElementById('support-door-link');
const supportDoorStatus = document.getElementById('support-door-status');

const SUPPORT_PROJECT_URL = 'https://github.com/ruinamstudio/WARD_13';

const brightnessSlider = document.getElementById('brightness-slider');
const typespeedSlider = document.getElementById('typespeed-slider');
const autospeedSlider = document.getElementById('autospeed-slider');

let typingInterval;
let isTyping = false;
let typeSpeed = 33;
let autoPlay = false;
let autoPlayInterval;
let autoPlayDelay = 2000;
let activeSaveSlot = parseInt(localStorage.getItem('ward13_active_slot') || '1', 10);
const SAVE_SLOT_COUNT = 12;
let currentRenderedText = '';
let choiceRevealPending = false;
let settingsReturnScreen = titleScreen;
let archiveReaderId = '';
let archiveVisitCount = 0;
let phoneMessageIndex = 0;
let choiceHauntTimer = null;
let interfaceHauntTimer = null;
let wardErrorTimer = null;
let virusIncidentCount = 0;

const INTERFACE_HAUNTS = {
    end_mizore: {
        sig: '和歌', fullName: '空木和歌', className: 'haunt-mizore',
        returnTexts: ['妳回來得正好。下一幕裡，我本來就寫了妳會回來。', '歡迎回來，蒔前輩。我擅自替空著的座位保留了台詞。', '剛才沒有觀眾，我還是把妳喜歡的那一幕演完了。'],
        waitTexts: ['選不出來的話，我可以把正確台詞念給妳聽。', '這不是試鏡，不必選最漂亮的答案。請說妳真正想說的。', '前輩一直看著選項……是在等導演喊卡嗎？'],
        rivalTexts: ['別把前輩當道具。她有權臨時改詞。', '如果妳們都想當女主角，那我來演願意退場的人。……只是演而已。']
    },
    end_yura: {
        sig: '珠希', fullName: '各務珠希', className: 'haunt-yura',
        returnTexts: ['剛才黑掉的鏡子裡，還是只有我最好看，對吧？', '蒔前輩回來得太慢了！珠希都快可愛到過期了。', '哼，我才沒有一直刷新頁面。是頁面自己想看珠希。'],
        waitTexts: ['蒔前輩在比較誰比較可愛嗎？好過分。再看久一點。', '先說好，不選珠希也不能選得一臉鬆了一口氣。', '猶豫這麼久……是在想怎麼不傷害大家？真貪心。'],
        rivalTexts: ['不准趁珠希眨眼的時候增加好感度！', '可愛不是犯規。讓前輩只看我才是——欸，這句刪掉！']
    },
    end_roro: {
        sig: '史季', fullName: '波多野史季', className: 'haunt-roro',
        returnTexts: ['妳不在的時間，也已經存檔了。', '平板上寫著：其實有一點放心。', '離席時間已計算。想念的數值……不公開。'],
        waitTexts: ['猶豫比回答更誠實。', '讀取失敗。蒔前輩的表情和選項沒有對應。', '可以慢慢選。沉默也有資料，只是我不會拿去傷害妳。'],
        rivalTexts: ['多人同時寫入。平板：有點吃醋。', '警告，大家都在假裝這不是競爭。資料不同意。']
    },
    end_zetsu: {
        sig: '花火', fullName: '赤羽花火', className: 'haunt-zetsu',
        returnTexts: ['逃去哪了？高潮還沒演完，觀眾不准先退場。', '回來了就繼續！妳的「喜歡」還沒大聲到讓病房聽見！', '我知道妳需要喘氣。喘完了嗎？那就一起把天花板燒穿！'],
        waitTexts: ['選啊。最糟的那個才配叫活著。', '「大好き」不能只放在心裡！答案也是！', '如果每個答案都會受傷，那至少選一個妳真正熱愛的！'],
        rivalTexts: ['喜歡就要堂堂正正競爭！偷偷改 UI 太卑鄙了！', '我不會叫妳們退場。但主舞台只有一個！']
    },
    end_ekuro: {
        sig: '小春', fullName: '綿貫小春', className: 'haunt-ekuro',
        returnTexts: ['外面太吵了吧？回來，這裡可以把妳包好。', '歡迎回來。先不用解釋，坐下來喝點熱的吧。', '妳不在的時候，這裡一直替妳留著可以安心呼吸的地方喔。'],
        waitTexts: ['不必選。一直當需要照顧的孩子，也沒有關係。', '每個人都希望被選呢。可是妳不需要因此把自己分成十份。', '選不出來就先抱一下吧……啊，太緊了嗎？對不起。'],
        rivalTexts: ['不要拉她。想留下的人，不需要被抓住。', '大家靠近一點也可以，但要留一條讓她呼吸的縫喔。']
    },
    end_mahiru: {
        sig: '琥珀', fullName: '晝間琥珀', className: 'haunt-mahiru',
        returnTexts: ['歡迎回來！我一直亮著，所以完全沒有寂寞喔！', '蒔蒔回來啦！剛才是離開頁面，還是離太陽遠一點？……琥珀式冷笑話！', '妳一回來畫面就亮了。這句沒有雙關，是真的。'],
        waitTexts: ['再想下去就會冷掉了。笑一個，隨便選！', '選項卡住了？那是「選」在休息——好冷！快選一個救場！', '別勉強笑喔。琥珀看得出哪種笑聲像揉爛的鋁箔紙。'],
        rivalTexts: ['大家都想獨占蒔蒔？這是「光」太多，還是太刺眼？', '喂喂，爭寵可以，別把氣氛弄到連笑話都照不亮啦。']
    },
    end_sai: {
        sig: '仁那', fullName: '氷室仁那', className: 'haunt-sai',
        returnTexts: ['妳回來了。別誤會，我只是碰巧走回同一個頁面。', '我沒有迷路。這條走廊只是擅自把出口換了位置。', '歡迎回來。成熟的女人不會追問行蹤……至少先不問。'],
        waitTexts: ['延遲作答亦屬觀察資料。不過妳可以不表現正常。', '需要我帶路嗎？先說好，我只保證走得很有自信。', '每個選項都像岔路。真奇怪，我明明很擅長看穿人心。'],
        rivalTexts: ['別擠。越著急的人，越容易在感情裡迷路。', '我沒有要搶她，只是不想把她交給連方向都不確認的人。']
    },
    end_yoi: {
        sig: '依織', fullName: '湊依織', className: 'haunt-yoi',
        returnTexts: ['噓……外面累了就回來。這裡不要求妳保持清醒。', '歡迎回來～……依織剛好夢到妳也回來了。', '妳離開的時間夠睡一小覺。可惜沒有夢到結局。'],
        waitTexts: ['答案都太尖了。要不要先睡一下，醒來就不用選了。', '慢慢來喔。照顧自己不是把所有問題留給醒來後的自己。', '如果一定要選，選一個明天醒來不會討厭今天自己的答案吧。'],
        rivalTexts: ['小聲一點，她已經很累了。吃醋也要輪班喔。', '大家都不睡，是想守著她，還是怕她在夢裡選別人呢？']
    },
    end_hina: {
        sig: '瑠璃', fullName: '鳥飼瑠璃', className: 'haunt-hina',
        returnTexts: ['回來就好。妳浪費掉的時間，我可以替妳買回來。', '終於回來了。時間不是錢，但妳總把兩樣都送給不值得的人。', '我沒有等妳。我只是把所有出口的租約都買下來了。'],
        waitTexts: ['價格不是問題。告訴我，妳想成為哪一種收藏品？', '選擇成本太高？那就別付。讓她們自己證明值得。', '妳又想選最不麻煩別人的答案。真是廉價又昂貴的習慣。'],
        rivalTexts: ['爭吧。最後留下來的未必最有錢，但一定最不肯放手。', '別把她叫獎品。收藏品至少還有拒絕展示的權利。']
    },
    end_rinbaku: {
        sig: '結衣', fullName: '戶成結衣', className: 'haunt-rinbaku',
        returnTexts: ['……歡迎回來。我沒有問妳去了哪裡。妳看，我很乖吧？', '妳回來了。嗯，只要這樣就好。我沒有數秒數。', '我本來想說「別再離開」。可是那樣妳下次就不敢回來了吧。'],
        waitTexts: ['妳是在怕選錯，還是在等誰替妳負責？', '不用選最愛妳的人。選一個不會拿愛逼妳留下的人。', '我希望妳選我。……但這句話不能偷偷藏在「為妳好」裡面。'],
        rivalTexts: ['我會吃醋。但我不會替妳把門鎖上。至少今天不會。', '妳們可以喜歡她。不要把她需要我們，說成她屬於我們。']
    }
};

const LYRIC_FRAGMENTS = [
    { text: '腦袋像開了很多關不掉的分頁，直到精疲力竭為止。' },
    { text: '我認為愛是有條件的，只要我不夠好就不配被愛。' },
    { text: '兩個妹妹一直以為家庭美滿，不知道是我獨自承擔了一切。' },
    { text: '因為先被愛才遭受痛苦——原本什麼都不做，也能被愛。' },
    { text: '原來吃什麼都可以，原來幾點睡都不會被罵，原來我能有自己的空間。' },
    { text: '我最害怕失去的，是思想上的自由。' },
    { text: '我不只是愛著她，我想成為她；其實我早就以她的形式在愛自己了。' },
    { text: '沒辦法當鳳凰，就只能當家裡的垃圾桶與出氣筒。' },
    { text: '他不是希望我安穩，是希望我「可控」。' },
    { text: '我現在活得不像他、思考得不像他，這就是我最大的反抗。' },
    { text: '被扭曲的愛愛得太深，沒達成期望就等同於一支賠錢的股票。' },
    { text: '夢裡一句話都說不出口，或許也沒有開口權限。' },
    { text: '副作用是日夜顛倒。我沒有在開玩笑喔。' },
    { text: '夢境兩班制，天庭排班中。' },
    { text: '無法理解，我就解離；解離不能，我就創造自己。' },
    { text: '高速思考的壓迫，逼我把痛煉成作品。' },
    { text: '目中無人，只有孤獨的自己；我不是人，但更多人比我不像人。' },
    { text: '我說想當狗，不是當資本主義的走狗。' },
    { text: '曠日廢時的鬧劇，不小心動了真心。' },
    { text: '我會為了妳，演到最後一幕。' },
    { text: '把我當成會回聲的峽谷就好。' },
    { text: '活人都太吵，我的腦子天天在開趴。' },
    { text: '我不是 overthinking，我是在深海煉金。' },
    { text: '人生是三坪房，把宇宙塞進來；我不需要豪宅，只需要好窄。' },
    { text: '我是路人甲，劇本背得比妳熟。' },
    { text: '賠償金賠不了我的心，被說死要錢只讓我心更死。' },
    { text: '我不是幸運，我是倖存；死因報告我自己來寫。' },
    { text: '我精神三變搞了三遍，秋葉蒔如是說。' },
    { text: '光線太刺眼，我只剩回音；我治不好夢，也治不好自己。' },
    { text: '我說我缺愛，妳說我變態；變態，拆開也還是戀愛。' },
    { text: '冷氣的霉味比昨晚的夢還誠實。' },
    { text: '吃掉我的不安與恐懼，屬於我的季節就讓我任性吧。' },
    { text: '妳把所有萌屬性都彩排；數據庫裡的霸道，吻卻帶著淚的鹹淡。' },
    { text: '血色黃昏，白花隕落。' }
];

let audioCtx = null;
function getAudioCtx() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    return audioCtx;
}

const ENDINGS = {
    end_mizore: {
        id: 'end_mizore',
        startNode: 'end_mizore',
        cardId: 'card-mizore',
        finalNode: 'end_mizore_5'
    },
    end_yura: {
        id: 'end_yura',
        startNode: 'end_yura',
        cardId: 'card-yura',
        finalNode: 'end_yura_7'
    },
    end_roro: {
        id: 'end_roro',
        startNode: 'end_roro',
        cardId: 'card-roro',
        finalNode: 'end_roro_6'
    },
    end_zetsu: {
        id: 'end_zetsu',
        startNode: 'end_zetsu',
        cardId: 'card-zetsu',
        finalNode: 'end_zetsu_6'
    },
    end_ekuro: {
        id: 'end_ekuro',
        startNode: 'end_ekuro',
        cardId: 'card-ekuro',
        finalNode: 'end_ekuro_6'
    },
    end_mahiru: {
        id: 'end_mahiru',
        startNode: 'end_mahiru',
        cardId: 'card-mahiru',
        finalNode: 'end_mahiru_6'
    },
    end_sai: {
        id: 'end_sai',
        startNode: 'end_sai',
        cardId: 'card-sai',
        finalNode: 'end_sai_6'
    },
    end_yoi: {
        id: 'end_yoi',
        startNode: 'end_yoi',
        cardId: 'card-yoi',
        finalNode: 'end_yoi_6'
    },
    end_hina: {
        id: 'end_hina',
        startNode: 'end_hina',
        cardId: 'card-hina',
        finalNode: 'end_hina_6'
    },
    end_rinbaku: {
        id: 'end_rinbaku',
        startNode: 'end_rinbaku_cage',
        cardId: 'card-rinbaku',
        finalNode: 'end_rinbaku_cage_6'
    },
    end_rinbaku_good_mother: {
        id: 'end_rinbaku_good_mother',
        startNode: 'end_rinbaku',
        cardId: 'card-rinbaku-good-mother',
        finalNode: 'end_rinbaku_9',
        requires: 'all_bad'
    }
};

const REQUIRED_BAD_ENDINGS = [
    'end_mizore',
    'end_yura',
    'end_roro',
    'end_zetsu',
    'end_ekuro',
    'end_mahiru',
    'end_sai',
    'end_yoi',
    'end_hina',
    'end_rinbaku'
];

const WHITE_DOOR_FRAGMENT_THRESHOLD = REQUIRED_BAD_ENDINGS.length;

const SCORE_KEYS = [...REQUIRED_BAD_ENDINGS];


const CAST = {
    mizore: { seat: 1, name: '空木和歌', kana: 'うつぎ・わか', color: '#4FC3D9', job: '戲劇組', item: '總是抱著劇本', end: 'end_mizore',
        before: '白洋裝，藍眼睛，身上有著繡球花香氣。很會讀懂別人的心情，卻不太知道自己想要什麼。她每次都會問：「今天的我是誰？」',
        after: '空木，是空心的木頭。她會說的每一句話都是我寫的。我想要一個不會離開、不會罵我的人，於是她連搖頭都不會了。' },
    yura: { seat: 2, name: '各務珠希', kana: 'かがみ・たまき', color: '#D9B92E', job: '宣傳組', item: '手上有一面化妝鏡', end: 'end_yura',
        before: '黑髮底下藏著金色，愛漂亮，愛撒嬌。說「珠希最可愛」的時候，會偷看妳有沒有在看她。',
        after: '鏡子裡罵人的從來不是她。我長得像那個人，所以不敢照鏡子，就把鏡子當成了一個很吵的女孩。' },
    roro: { seat: 3, name: '波多野史季', kana: 'はたの・しき', color: '#A9B0AE', job: '紀錄組', item: '用平板代替表情', end: 'end_roro',
        before: '灰白短髮，很安靜。說話都寫在平板上，什麼都要存檔。人數不對的時候，只有她不覺得奇怪。',
        after: '那一晚我只能把一切記下來。她是我為了活下去開啟的錄音模式。後來我忘了怎麼關掉。' },
    zetsu: { seat: 4, name: '赤羽花火', kana: 'あかばね・はなび', color: '#D9433A', job: '舞台組', item: '紅外套，很長的紅髮', end: 'end_zetsu',
        before: '聲音永遠比場合音量大一格。相信只要喜歡得夠大聲，屋頂就會掀開。有時候她做的便當是紫色的。',
        after: '我沒有喊出來的那一聲，全部存在她的喉嚨裡。' },
    ekuro: { seat: 5, name: '綿貫小春', kana: 'わたぬき・こはる', color: '#8FA65A', job: '生活組', item: '綠色披肩，很會抱人', end: 'end_ekuro',
        before: '亞麻色長髮，身上有奶油和蘋果的味道。擁抱之前會先問妳冷不冷，抱住之後就不太放開。',
        after: '長女沒有當過小孩。所以我替自己做了一個媽媽，她什麼都替我做，連「不要」都替我說了。' },
    mahiru: { seat: 6, name: '晝間琥珀', kana: 'ひるま・こはく', color: '#F07A1F', job: '活動組', item: '講冷笑話，笑得很亮', end: 'end_mahiru',
        before: '小麥色皮膚，橘色長馬尾，充滿活力。冷場的時候一定會跳出來。她不喜歡房間裡太安靜。很擅長察言觀色。',
        after: '只要我先笑，就沒有人能笑我。她是我說過的每一個玩笑，加起來的亮度。' },
    sai: { seat: 7, name: '氷室仁那', kana: 'ひむろ・にな', color: '#5B84C9', job: '服裝組', item: '深藍長裙，手指很冰', end: 'end_sai',
        before: '成熟，從容，常常在同一層樓迷路。替人整理衣領的時候，不准對方躲。',
        after: '大家都希望我變得好照顧一點。她是那個答應幫忙的人：會痛的地方，全部拿掉就好了。' },
    yoi: { seat: 8, name: '湊依織', kana: 'みなと・いおり', color: '#9A7CC4', job: '作曲組', item: '淡紫長髮，永遠想睡', end: 'end_yoi',
        before: '不知為何時常在打瞌睡，會分妳一半枕頭。她從來不催人，她的口頭禪是「醒來再說吧」。',
        after: '她不是休息。真正的休息會有人叫妳起床吃飯。她只是把明天收走，然後說這樣比較溫柔。' },
    hina: { seat: 9, name: '鳥飼瑠璃', kana: 'とりかい・るり', color: '#E58B78', job: '校外顧問', item: '黑手套，什麼都買得起', end: 'end_hina',
        before: '優雅昂貴的壞女人。「世界以痛吻我，要我報之以歌。」她會選擇報復世界。',
        after: '家裡什麼都有價錢，連我受的傷也有。她付得起。有人出價，至少表示我值錢。',
        truth: '她是真的。她偶爾會來，最後一次留下一張紙，說要把我買走。' },
    rinbaku: { seat: 10, name: '戶成結衣', kana: 'となり・ゆい', color: '#D98A9A', job: '青梅竹馬', item: '手帕、針線盒、溫熱的手', end: 'end_rinbaku',
        before: '住在隔壁，從小一起長大。大家都不記得她什麼時候加入的。只有她的手是熱的。',
        after: '她很愛我，也很怕我好起來。她還想帶我回家。她記得的那個家很漂亮，有水果。她說的都是真的，所以我怎麼講都沒有用。',
        truth: '扣掉我，十二格裡只有兩個人是真的，每天都來的只有她。為了能進來看我，她去考了看護助理。' },
    akiba_mai: { seat: 11, name: '秋葉蒔', kana: 'あきば・まい', color: '#f3e3cb', job: '製作人', item: '抗噪耳機，口袋裡一張黑卡', end: 'end_rinbaku_good_mother',
        before: '就是我。最近常常在放學後留得太晚。制服的袖子好像變短了。',
        after: '二十三歲。學校是很久以前的事了。我把自己拆成八個人，因為一個人裝不下。她們像誰，我其實知道。只是不想說出來。' },
    akiba_mai_lost: { seat: 12, name: '＿＿＿', trueName: '秋葉蒔', kana: '', color: '#FFC06B', job: '', item: '名字被鉛筆塗黑了', end: 'end_rinbaku_good_mother',
        before: '最底下的一格。鉛筆塗了很多層，紙都快破了。沒有人看過她出席。',
        after: '還被愛著的那一天的我。想畫畫，想寫歌，按下空白鍵就以為自己贏了全世界。她只是一直沒有被點到名。' }
};
const SEAT_ORDER = Object.keys(CAST).sort((a, b) => CAST[a].seat - CAST[b].seat);
const SEAT_CN = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'];

const ENDING_LIST = [
    ['end_mizore', 'mizore', '玩偶屋'], ['end_yura', 'yura', '病房女王'], ['end_roro', 'roro', '錄音機'], ['end_zetsu', 'zetsu', '殉道者'], ['end_ekuro', 'ekuro', '永遠的嬰兒'],
    ['end_mahiru', 'mahiru', '燒壞的太陽'], ['end_sai', 'sai', '標本'], ['end_yoi', 'yoi', '睡美人'], ['end_hina', 'hina', '金絲雀'], ['end_rinbaku', 'rinbaku', '沒有門的黃昏'],
    ['end_rinbaku_good_mother', 'rinbaku', '疼痛的黃昏']
];

const CHAT = [
    { d: '昨天 18:07' },
    { w: 'mahiru', t: '蒔蒔～妳中午又沒吃對吧？我這裡還有章魚燒喔！' },
    { me: 1, t: '咀嚼好麻煩', r: '已讀 9' },
    { w: 'mahiru', t: '出現了，年度最爛理由！明天我直接塞妳嘴裡！' },
    { w: 'yura', t: '前輩！珠希也有做麵包！……是做壞的才給妳的喔，不要誤會！' },
    { w: 'roro', t: '做壞的麵包，六個。全部都是前輩的臉。〔平板：偷笑〕' },
    { w: 'yura', t: '史季子妳很吵！！！' },
    { w: 'mizore', t: '那些既然是做壞的……最漂亮的那一個，我就先幫蒔前輩拿走了喔。' },
    { w: 'yura', t: '那個不是做壞的！！還給珠希！！' },
    { w: 'mizore', t: '咦？可是珠希同學剛剛說，全部都是呀。' },
    { me: 1, t: '放桌上 我等一下一次吃六個 不准說會變胖', r: '已讀 9' },
    { w: 'roro', t: '那是三天份的熱量。不可以。……我可以幫妳吃三個。〔平板：生氣〕' },
    { w: 'zetsu', t: '小蒔！！昨晚那集妳看了嗎！！主角手都斷了還是站起來那邊！！我哭了三次！！' },
    { me: 1, t: '看了 作畫監督應該加薪', r: '已讀 9' },
    { w: 'zetsu', t: '妳懂！！！果然只有妳懂！！！' },
    { w: 'sai', t: '誰來接我一下。我在……有樓梯的地方。' },
    { me: 1, t: '哪一棟', r: '已讀 9' },
    { w: 'sai', t: '呵。這就是成熟女人的神祕感喔。' },
    { w: 'mahiru', t: '她又迷路了' },
    { d: '昨天 23:52' },
    { w: 'mizore', t: '蒔前輩，還醒著嗎？外面下雨了。……我很喜歡這個聲音，所以把窗戶開了一點點。' },
    { w: 'mizore', t: '濕氣有點重……不過沒關係，我想跟蒔前輩聽一樣的雨聲。' },
    { w: 'yoi', t: '依織也還醒著喔～……騙妳的，已經睡著了～' },
    { w: 'ekuro', t: 'Ciao，小蒔。睡不著的話，我熱了蜂蜜牛奶喔。不想喝也沒關係，拿著，手會暖。' },
    { w: 'hina', t: '這麼晚還不睡，是在等誰說晚安嗎？小流浪貓。' },
    { me: 1, t: '我在等妳們先睡', r: '已讀 9' },
    { w: 'hina', t: '真巧。我們也都在等妳呢。' },
    { s: '「戶成結衣」已加入群組', e: 'join' },
    { me: 1, t: '誰加的', r: '已讀 9' },
    { w: 'roro', t: '不是我們。這個群組，只有前輩可以加人。〔平板：　　　〕' },
    { w: 'mizore', t: '那個……蒔前輩。我剛剛才發現，我們好像都沒有彼此的聯絡方式。只有前輩的。' },
    { d: '今天 02:41' },
    { w: 'rinbaku', t: '小蒔，今天有好好吃飯嗎？我多做了一份，放在門口。冷掉了也不要丟，我再熱。', type: '戶成結衣正在輸入……' },
    { w: 'rinbaku', t: '妳又在跟誰說話了呢？' },
    { me: 1, t: '群組啊 大家都在', r: '已讀 1' },
    { s: '戶成結衣收回了一則訊息', type: '戶成結衣正在輸入……' },
    { w: 'rinbaku', t: '小蒔。妳手上沒有手機喔。', type: '秋葉蒔正在輸入……' },
    { w: 'akiba_mai_lost', n: '秋葉蒔', t: '噓', c: 1 },
    { s: '在線 0　已讀 1', c: 1 },
    { s: '附件：病歷_00.html', c: 1, a: 1 }
];





function getArgProgress() {
    const manifest = window.WARD13_ARG_MANIFEST;
    const storageKey = manifest?.storageKey || 'ward13_arg_state_v3';
    const completeKey = manifest?.completeKey || 'ward13_arg_complete_v3';
    let argState = { clues: [], beautySeen: false };
    try { argState = { ...argState, ...JSON.parse(localStorage.getItem(storageKey) || '{}') }; } catch { }
    const clues = Array.isArray(argState.clues) ? argState.clues : [];
    const clueSet = new Set(clues);
    const query = new URLSearchParams(window.location.search);
    return {
        complete: localStorage.getItem(completeKey) === '1' || Boolean(argState.completedAt),
        clues,
        has: (id) => clueSet.has(id),
        clueCount: clues.length,
        totalClues: manifest?.clues?.length || 23,
        hasCaseParam: query.get('case') === '13',
        hasBreachParam: query.get('breach') === '1' || localStorage.getItem('ward13_hospital_collapsed') === '1',
        hasSeagull: clueSet.has('seagull_marker'),
        hasAkibaRecognized: clueSet.has('akiba_mai_recognized'),
        hasBeauty: Boolean(argState.beautySeen) || clueSet.has('beautiful_note')
    };
}

const SCENE_LOCATIONS = {
    day_open: '社辦門口', day_pick1: '走廊・剛放學', day_mid1: '走廊・五點', day_mid2: '走廊', day_pick3: '走廊・最後一次', day_sign: '走廊', day_sign_b: '走廊', day_turn: '走廊', day_turn_b: '走廊',
    day_mizore: '圖書室', day_yura: '洗手台', day_roro: '電腦教室', day_zetsu: '視聽教室', day_ekuro: '家政教室', day_mahiru: '樓梯間', day_sai: '二樓走廊', day_yoi: '保健室', day_hina: '走廊的長椅', day_hina_2: '走廊的長椅', day_rinbaku: '校門口',
    start: '頂樓入口',
    p1_2: '頂樓',
    p1_3: '頂樓',
    p1_recording: '頂樓',
    p1_4: '頂樓',
    p1_5: '二樓走廊盡頭',
    p1_6: '二樓走廊',
    p1_verify: '二樓走廊',
    p1_recoil: '二樓走廊',
    p2_1: '走廊',
    p2_vanity: '走廊轉角',
    p2_2: '走廊轉角',
    p2_mirror_cover: '走廊轉角',
    p2_mirror_repeat: '走廊轉角',
    p2_mirror_smile: '走廊轉角',
    p2_stairs: '樓梯間',
    p2_3: '同好會社辦',
    p2_4: '走廊轉角',
    p3_rehearsal: '藥效侵蝕',
    p3_1: '社辦長桌',
    p3_2: '社辦',
    p3_hina: '社辦出口',
    p3_contract_read: '社辦出口',
    p3_contract_keep: '社辦出口',
    p3_contract_delegate: '社辦出口',
    p3_3: '社辦',
    p3_4: '走廊廣播',
    p4_linen: '保護室',
    p4_1: '保護室',
    p4_waiting: '處置室',
    p4_2: '處置台',
    p4_statement: '處置台',
    p4_witness: '處置台',
    p4_form: '處置台',
    p4_3: '保護室門前',
    diagnosis: '最終歸檔',
    white_door_ask: '黑暗盡頭',
    white_door: '黑暗盡頭'
};

function getSceneLocation(nodeId) {
    if (nodeId.startsWith('aside_')) return SCENE_LOCATIONS[gameState.history.at(-1)?.node] || SCENE_LOCATIONS[Object.keys(story).find(k => story[k].next === nodeId)] || '';
    if (SCENE_LOCATIONS[nodeId]) return SCENE_LOCATIONS[nodeId];
    if (nodeId === 'end_rinbaku_9') return '病房・深夜';
    if (nodeId.startsWith('end_rinbaku_cage')) return '沒有門的房間';
    if (nodeId.startsWith('end_rinbaku')) return '病房・傍晚';
    const names = { end_mizore: '海邊的洋房', end_yura: '鏡子前面', end_roro: '三坪大的和室', end_zetsu: '走廊・警報', end_ekuro: '軟墊室', end_mahiru: '無影燈底下', end_sai: '處置室', end_yoi: '紫色的床', end_hina: '頂樓的豪宅' };
    return Object.entries(names).find(([key]) => nodeId.startsWith(key))?.[1] || '';
}

const loadedImages = new Set();
function preloadImage(src) { if (loadedImages.has(src)) return; loadedImages.add(src); new Image().src = src; }
function preloadScene(nodeId) {
    const node = story[nodeId]; if (!node) return;
    const { id, mood } = inferNodeSpeaker(nodeId, node);
    if (SCENE_CG[nodeId]) [].concat(SCENE_CG[nodeId]).forEach(k => preloadImage(cgSrc(k)));
    else if (id !== 'akiba_mai') preloadImage(portraitSrc(id, mood));
}
function preloadAround(nodeId, node, id) {
    [node.next, ...(node.choices || []).map(c => c.next)].filter(Boolean).forEach(preloadScene); window.W13Ready?.ahead(nodeId);
    if (id && id !== 'akiba_mai' && id !== 'akiba_mai_lost') { preloadImage(portraitSrc(id, 'corrupted')); window.W13Face?.warm(id); }
}
function portraitSrc(id, mood) { return `assets/portraits/${id}_${mood}.webp`; }
function getMet() { try { return new Set(JSON.parse(localStorage.getItem('ward13_met') || '[]')); } catch { return new Set(); } }
function markMet(id) { const met = getMet(); if (!met.has(id)) { met.add(id); localStorage.setItem('ward13_met', JSON.stringify([...met])); } }
function getRead() { try { return new Set(JSON.parse(localStorage.getItem('ward13_read') || '[]')); } catch { return new Set(); } }

const SCENE_MOODS = {
    aside_mizore: 'smile', aside_yura: 'smile', aside_roro: 'sad', aside_zetsu: 'sad', aside_ekuro: 'sad', aside_mahiru: 'sad', aside_sai: 'sad', aside_yoi: 'smile', aside_hina: 'angry', aside_rinbaku: 'sad',
    p1_3: 'blush', p1_recording: 'sad', p1_6: 'smile', p1_verify: 'smile', p1_recoil: 'sad', p2_1: 'angry', p2_vanity: 'smile', p2_mirror_cover: 'sad', p2_mirror_repeat: 'laugh', p2_mirror_smile: 'smile',
    p3_rehearsal: 'angry', p3_contract_read: 'angry', p3_contract_keep: 'angry', p3_contract_delegate: 'smile', p4_linen: 'smile', p4_waiting: 'smile', p4_witness: 'sad', p4_form: 'smile', p4_3: 'sad',
    end_mizore_2: 'laugh', end_mizore_2b: 'angry', end_mizore_3: 'smile', end_mizore_3b: 'blush', end_mizore_4: 'angry', end_mizore_method: 'smile',
    end_yura_2: 'angry', end_yura_3: 'sad', end_yura_4: 'sad', end_yura_5: 'sad', end_yura_6: 'laugh', end_yura_method: 'laugh', end_roro_4: 'sad', end_roro_method: 'sad',
    end_zetsu: 'laugh', end_zetsu_2: 'angry', end_zetsu_3: 'angry', end_zetsu_5: 'smile', end_zetsu_method: 'laugh', end_ekuro: 'smile', end_ekuro_2: 'smile', end_ekuro_4: 'blush', end_ekuro_5: 'angry', end_ekuro_method: 'smile',
    end_mahiru: 'laugh', end_mahiru_3: 'laugh', end_mahiru_4: 'sad', end_mahiru_5: 'smile', end_mahiru_method: 'laugh', end_sai: 'smile', end_sai_1b: 'smile', end_sai_2: 'smile', end_sai_2b: 'angry', end_sai_3: 'laugh', end_sai_5: 'sad', end_sai_method: 'smile',
    end_yoi: 'smile', end_yoi_2: 'smile', end_yoi_3: 'smile', end_yoi_3b: 'laugh', end_yoi_4: 'angry', end_yoi_method: 'laugh', end_hina: 'smile', end_hina_2: 'smile', end_hina_3: 'blush', end_hina_3b: 'angry', end_hina_5: 'smile', end_hina_method: 'laugh',
    end_rinbaku: 'smile', end_rinbaku_3: 'laugh', end_rinbaku_4: 'smile', end_rinbaku_4b: 'sad', end_rinbaku_5: 'angry', end_rinbaku_6: 'angry', end_rinbaku_7: 'smile', end_rinbaku_8: 'blush', end_rinbaku_request: 'sad', end_rinbaku_silence: 'smile',
    end_rinbaku_cage: 'smile', end_rinbaku_cage_2: 'smile', end_rinbaku_cage_3: 'sad', end_rinbaku_cage_5: 'laugh', white_door: 'sad'
};
const SCENE_CG = {
    p1_2: 'rooftop', p1_4: 'eyes', p1_5: 'yui', p2_2: 'mirror', p2_3: 'sun', p2_4: 'arms', p3_1: 'fire', p3_2: 'stage', p3_hina: 'card', p3_3: ['reality', 'realize'], p4_1: 'padded', p4_2: 'table',
    day_mizore: 'd_mizore', day_yura: 'd_yura', day_roro: 'd_roro', day_zetsu: 'd_zetsu', day_ekuro: 'd_ekuro', day_mahiru: 'd_mahiru', day_sai: 'd_sai', day_yoi: 'd_yoi', day_hina: 'd_hina', day_hina_2: 'd_hina', day_rinbaku: 'd_rinbaku', day_turn: 'd_turn', day_turn_b: 'd_turn',
    end_mizore_method: 'e_mizore2', end_hina_5: 'e_hina2', end_rinbaku_9: 'e_last',
    end_mizore: 'e_mizore', end_yura: 'e_yura', end_roro_5: 'e_roro', end_zetsu_4: 'e_zetsu', end_ekuro_3: 'e_ekuro', end_mahiru_2: 'e_mahiru', end_sai_4: 'e_sai', end_yoi_5: 'e_yoi', end_hina_4: 'e_hina', end_rinbaku_2: 'e_rinbaku', end_rinbaku_cage_4: 'e_cage'
};
const CG_CUE = { day_mizore: 10, day_zetsu: 1, day_mahiru: 12, day_sai: 10, day_yoi: 15, day_hina: 25, day_hina_2: 13, day_rinbaku: 2, day_turn: 9, day_turn_b: 10, end_mizore_method: 1, end_hina_5: 3, end_rinbaku_9: 1 };
const CG_FOCUS = { rooftop: .34, eyes: .42, yui: .45, mirror: .45, sun: .5, arms: .46, fire: .42, card: .32, table: .43, e_roro: .46, e_zetsu: .68, e_ekuro: .42, e_mahiru: .4, e_sai: .43, e_yoi: .4, e_cage: .36, e_mizore: .46, dawn: .42, d_mizore: .35, d_yura: .31, d_roro: .44, d_zetsu: .35, d_ekuro: .39, d_mahiru: .31, d_sai: .33, d_yoi: .24, d_hina: .5, d_rinbaku: .34, d_turn: .35, e_mizore2: .37, e_hina2: .37, e_last: .34 };
const CG_FOCUS_TALL = { sun: .33, padded: .33 };
const CG_ORDER = ['d_mizore', 'd_yura', 'd_roro', 'd_zetsu', 'd_ekuro', 'd_mahiru', 'd_sai', 'd_yoi', 'd_hina', 'd_rinbaku', 'd_turn', 'rooftop', 'eyes', 'yui', 'mirror', 'sun', 'arms', 'fire', 'stage', 'card', 'reality', 'realize', 'padded', 'table', 'e_mizore', 'e_mizore2', 'e_yura', 'e_roro', 'e_zetsu', 'e_ekuro', 'e_mahiru', 'e_sai', 'e_yoi', 'e_hina', 'e_hina2', 'e_rinbaku', 'e_last', 'e_cage'];
function cgSrc(key, small) { return `assets/cg/${key}${small ? '_s' : ''}.webp`; }
function getSeenCG() { try { return JSON.parse(localStorage.getItem('ward13_cg') || '[]'); } catch { return []; } }
let cgTimer = null;
function renderCGWall() {
    const wall = document.getElementById('cg-wall'); if (!wall) return;
    const seen = getSeenCG(); wall.innerHTML = '';
    document.getElementById('cg-count').textContent = `${CG_ORDER.filter(k => seen.includes(k)).length} / ${CG_ORDER.length}`;
    CG_ORDER.forEach((key, i) => {
        const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'cg-thumb'; btn.setAttribute('aria-label', String(i + 1));
        if (seen.includes(key)) { btn.style.backgroundImage = `url(${cgSrc(key, true)})`; btn.onclick = () => openCG(key); } else btn.disabled = true;
        wall.append(btn);
    });
}
function openCG(key) {
    const seen = CG_ORDER.filter(k => getSeenCG().includes(k)), back = document.activeElement, box = document.createElement('div'); let at = seen.indexOf(key);
    box.className = 'cg-view'; box.tabIndex = -1; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.innerHTML = '<img alt=""><button type="button" class="btn">關閉</button>';
    const img = box.firstChild, show = i => { at = (i + seen.length) % seen.length; img.src = cgSrc(seen[at]); }, close = () => { box.remove(); back?.focus(); };
    box.lastChild.onclick = close; box.onclick = e => { if (e.target !== box.lastChild) show(at + (e.clientX < innerWidth / 3 ? -1 : 1)); };
    box.onkeydown = e => { e.stopPropagation(); if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') show(at + 1); if (e.key === 'ArrowLeft') show(at - 1); };
    show(at); document.body.append(box); box.focus();
}
function cueSceneCG() {
    const nodeId = gameState.currentNode, at = CG_CUE[nodeId];
    if (at === undefined || parasShown <= at || gameplayScreen.classList.contains('has-cg')) return;
    const stage = document.getElementById('character-stage'); updateSceneCG(nodeId, true); if (!stage.classList.contains('hidden')) stage.classList.add('behind-cg');
}
function updateSceneCG(nodeId, cued) {
    const box = document.getElementById('scene-cg'); if (!box) return false;
    clearTimeout(cgTimer);
    const keys = CG_CUE[nodeId] !== undefined && !cued ? [] : [].concat(SCENE_CG[nodeId] || []);
    box.classList.toggle('on', keys.length > 0);
    gameplayScreen.classList.toggle('has-cg', keys.length > 0);
    if (!keys.length) return false;
    const seen = getSeenCG(), more = keys.filter(k => !seen.includes(k)); if (more.length) localStorage.setItem('ward13_cg', JSON.stringify([...seen, ...more]));
    const lay = key => { const old = [...box.children]; if (old.at(-1)?.dataset.key === key) return; const img = document.createElement('img'); img.alt = ''; img.dataset.key = key; img.style.setProperty('--f', (innerWidth < innerHeight && CG_FOCUS_TALL[key]) || CG_FOCUS[key] || .5); img.src = cgSrc(key); box.append(img); setTimeout(() => old.forEach(o => o.remove()), 1500); };
    if (box.lastElementChild && !keys.includes(box.lastElementChild.dataset.key) && !box.dataset.was) box.replaceChildren();
    lay(keys[0]);
    if (keys[1]) cgTimer = setTimeout(() => { if (gameState.currentNode === nodeId) lay(keys[1]); }, 7000);
    return true;
}
function inferNodeSpeaker(nodeId, node) {
    const who = whoIsHere(nodeId, node);
    return { id: who.id, mood: who.id === 'akiba_mai' ? 'surface' : SCENE_MOODS[nodeId.replace(/^(aside_[a-z]+)_\d$/, '$1')] || 'surface' };
}
function whoIsHere(nodeId, node) {
    if (node?.speaker) return { id: node.speaker, mood: 'surface' };
    const map = [
        ['end_mizore', 'mizore'],
        ['end_yura', 'yura'],
        ['end_roro', 'roro'],
        ['end_zetsu', 'zetsu'],
        ['end_ekuro', 'ekuro'],
        ['end_mahiru', 'mahiru'],
        ['end_sai', 'sai'],
        ['end_yoi', 'yoi'],
        ['end_hina', 'hina'],
        ['end_rinbaku', 'rinbaku'],
        ['p1_recording', 'roro'],
        ['p1_recoil', 'rinbaku'],
        ['p2_vanity', 'yura'],
        ['p2_mirror_', 'yura'],
        ['p3_rehearsal', 'zetsu'],
        ['p3_contract_', 'hina'],
        ['p4_linen', 'ekuro'],
        ['p4_waiting', 'sai'],
        ['p4_statement', 'sai'],
        ['p4_witness', 'rinbaku'],
        ['p4_form', 'sai']
    ];
    for (const [prefix, id] of map) {
        if (nodeId.startsWith(prefix)) return { id, mood: 'surface' };
    }
    return { id: 'akiba_mai', mood: 'surface' };
}

function updateCharacterStage(nodeId, node) {
    const stage = document.getElementById('character-stage');
    const plate = document.getElementById('nameplate');
    if (sceneLocationEl) sceneLocationEl.textContent = getSceneLocation(nodeId);
    if (!stage) return;
    const { id, mood } = inferNodeSpeaker(nodeId, node);
    const drawn = updateSceneCG(nodeId);
    preloadAround(nodeId, node, id);
    const cast = CAST[id];
    const alone = /^white_door/.test(nodeId) || !cast || id === 'akiba_mai';
    gameplayStageEl?.classList.toggle('solo-mode', alone);
    plate?.classList.toggle('hidden', alone);
    if (alone) { stage.classList.add('hidden'); return; }
    markMet(id);
    stage.classList.toggle('behind-cg', drawn);
    const img = document.getElementById('character-portrait-img');
    const sameFace = stage.dataset.char === id && !stage.classList.contains('hidden');
    const changed = stage.dataset.char !== id || stage.dataset.mood !== mood || stage.classList.contains('hidden');
    gameplayScreen.style.setProperty('--char', cast.color);
    stage.dataset.char = id;
    stage.dataset.mood = mood;
    stage.classList.remove('hidden');
    document.getElementById('character-name').textContent = id === 'akiba_mai_lost' ? '＿＿＿' : (cast.trueName || cast.name);
    document.getElementById('character-role').textContent = id === 'akiba_mai_lost' ? '第十二席' : `${nodeId.startsWith('end_rinbaku') && !nodeId.includes('cage') && id === 'rinbaku' ? '看護助理，從小住在隔壁' : window.W13Aside?.mark(id, cast.job + ({ en: ' · ', ja: '、', ko: ', ' }[document.documentElement.lang] || '，') + cast.item)}`;
    if (img && changed) {
        const src = portraitSrc(id, mood), turn = img.turn = {};
        img.alt = cast.name;
        if (sameFace) img.src = src;
        else {
            // 圖準備好之前先空著，不留上一個人
            img.classList.add('not-yet'); stage.classList.remove('enter'); img.src = src;
            const show = () => { if (img.turn !== turn) return; img.classList.remove('not-yet'); void stage.offsetWidth; stage.classList.add('enter'); };
            img.decode().then(show, () => { if (img.complete) show(); else img.addEventListener('load', show, { once: true }); });
        }
    }
}

function isArchivePolluted() {
    return localStorage.getItem('ward13_polluted') === '1' || Object.keys(getUnlockedEndings()).length > 0;
}

function installArchiveMotifs() {
}

function kidsPlays(id) { try { return JSON.parse(localStorage.getItem('ward13_kids') || '{}')[id] || 0; } catch { return 0; } }
function buildArgLinkNote(nodeId) {
    const arg = getArgProgress();
    const visited = localStorage.getItem('ward13_visited') === '1';
    let said = [];
    try { said = JSON.parse(localStorage.getItem('ward13_visit_said') || '[]'); } catch { }
    const notes = [];
    const add = (when, text) => { if (when) notes.push(`<span class='from-hospital'>${text}</span>`); };
    const has = arg.has, side = (() => { try { return Object.keys(JSON.parse(localStorage.getItem('ward13_odd') || '{}')).length >= 5; } catch { return false; } })();
    const ate = localStorage.getItem('ward13_sausage') === '1', seen = window.W13Timed?.caught() || {};
    if (nodeId === 'end_yura_2') add(seen.slit, '門縫後面的那隻眼睛，她還記得。她用口紅，把它也畫在鏡子上了。');
    if (nodeId === 'end_sai_2') add(seen.round || seen.breath, '「妳上次躲在哪裡，姊姊都記得。」她先摸了摸我的腳踝。');
    if (nodeId === 'end_rinbaku_cage_3') add(seen.sneak || seen.flee, '床邊多了一張椅子，剛好擋在我和門的中間。她說，是怕我跌倒。');
    const traces = window.W13Traces, trace = Object.entries(traces?.LIST || {}).find(([, t]) => t.node === nodeId);
    if (trace) add(traces.found()[trace[0]], trace[1].echo);
    let odd = {}; try { odd = JSON.parse(localStorage.getItem('ward13_odd')) || {}; } catch { }
    if (nodeId === 'start') add(odd.call, '昨天有一通電話。對方沒有掛斷，聽我講完了。我不記得自己說了什麼，只記得講完之後，睡了一下。');
    if (nodeId === 'p1_5') add(odd.staff, '我在醫院的合照裡看過她。她站在最旁邊，一直看著鏡頭。');
    if (nodeId === 'p2_4') add(odd.shoe, '服務台收著一隻一模一樣的，左腳。有人去領了，簽的是我的名字。');
    if (nodeId === 'p4_waiting') add(odd.wish, '大廳的竹子還沒有拆。有人把一枚短冊翻了過來，讀完，又幫我掛回去。');
    if (nodeId === 'p4_2') add(odd.table, '牆上的看診表是空的。剩下的字，是我的筆跡。');
    if (nodeId === 'end_roro') add(odd.form, '有人替我寫了「我沒事」。不到一秒，系統就收了。');
    if (nodeId === 'diagnosis') add(odd.letters, '有人回過信。字我認不得，可是我把它摺好，放在枕頭底下。');
    switch (nodeId) {
        case 'end_yoi_2': add(ate, '我說我不要。這次沒有人再問我了。所以才會有一點想吃。'); break;
        case 'end_rinbaku_3': add(localStorage.getItem('ward13_family') === '1', '我在候診區玩過一個煮飯的遊戲。結衣也有來。她問我去哪裡了，大家說，我吃過了。'); break;
        case 'end_rinbaku_4b': add(ate, '我還記得空白鍵的聲音。他說，再按，再按。'); break;
        case 'start':
            add(visited, '門把是溫的。昨天夜裡，好像有人沿著一條很長的走廊走到這裡，喊了我的名字。');
            add(has('archive_13_exists'), '我想起醫院的樓層表。十二樓上面，直接就是十四樓。');
            break;
        case 'p1_2': add(has('alias_utsugi') || has('record_case_00'), '空木和歌。我在別的地方看過這個名字。那張病歷上寫著：附隨人偶，以患者本人的聲音回應。'); break;
        case 'end_mizore_3': { const played = Number(localStorage.getItem('ward13_dress') || 0); add(played >= 2, '這支湯匙我認得。候診區的換裝遊戲裡，也有一支一模一樣的。'); add(played === 1, '候診區有一個換裝遊戲。那時候的衣服，她還穿得下。'); break; }
        case 'end_sai_3': add(kidsPlays('doctor') >= 2, '「右邊的盒子放不要的。」我會。候診區的遊戲裡，我練習過。'); break;
        case 'end_ekuro_4': add(kidsPlays('sleep') >= 2, '這首搖籃曲，候診區也在放。只有三個音，一直繞。'); break;
        case 'end_yura_4': add(kidsPlays('mirror') >= 2, '候診區有一個找不同的遊戲。最後一題，我怎麼找都找不到不一樣的地方。'); break;
        case 'end_mizore_2': add(Number(localStorage.getItem('ward13_dress') || 0) >= 3, '和歌替我扣好釦子。「上次也是我幫前輩換的呀。」她說。'); break;
        case 'p1_3': add(has('maintenance_crt_w13') || has('cicada_channel'), '這不是夏天的蟬。是一台拔掉電源的螢幕，每天早上五點十三分還在發出聲音。'); break;
        case 'p1_4': add(has('photo_subjects_identical'), '醫院的合照裡有六個人，地上卻有七道影子。'); break;
        case 'p1_5':
            add(visited, '「昨天晚上有人來看妳喔。」結衣說。「可是登記簿上，寫的是妳自己的名字。」');
            add(has('staff_override') || has('date_0715'), '牆上的時鐘停在五點十三分。');
            break;
        case 'p2_1': add(has('trauma_conditional_love'), '我在精神科填過一張表。「無條件的關心」那一欄，選項只有「不提供」。'); break;
        case 'p2_2':
            add(said.length, `${said.map(x => `「${x}。」`).join('')}護理站的人也是這樣說的。原來到哪裡都一樣。`);
            add(has('trauma_firstborn'), '醫院的檔案裡，長女的那一格寫著「回收率低於預期」。');
            add(arg.hasBeauty, '鏡子背面貼滿了紙條。紅色的字，全部都一樣：真華美啊。');
            break;
        case 'p2_3': add(has('trauma_panic'), '同時響的警報太多，病歷上就會寫：態度問題。'); break;
        case 'p2_4': add(has('trauma_dissociation'), '不會喊痛的病人，病歷上會寫：耐受良好。'); break;
        case 'p3_1': add(has('trauma_many_tabs'), '腦袋裡有幾十個關不掉的分頁。家屬說，是我不夠努力。'); break;
        case 'p3_2': add(has('photo_subjects_identical'), '台下的每一張臉，都打著馬賽克。'); break;
        case 'p3_hina': add(has('trauma_compensation_collateral'), '連我受的傷都可以拿去周轉。所以有人開價的時候，我差點忘了把紙翻過來看。'); break;
        case 'p3_3': add(has('trauma_body_evidence'), '我留下的證據，在別人的紀錄裡，變成了「自願」。'); break;
        case 'p3_4': add(has('terminal_patient_zero'), '醫院的電腦說過：來訪者與病患，是同一筆資料。'); break;
        case 'p4_1': add(has('trauma_testimony_overwritten'), '我動不了。病歷上會寫成：沒有反抗。'); break;
        case 'p4_waiting': add(visited, '推床經過電梯。樓層燈停在十三。'); break;
        case 'p4_2': add(has('trauma_dissociation') || has('photo_subjects_identical'), '我好像在照片裡看過這個房間。那時候台上蓋著白布。'); break;
        case 'end_rinbaku_8':
            add(side, '摘要最底下，有人用鉛筆寫了一行字：「她沒有說謊。」\n不是結衣的字，也不是我的。');
            break;
        case 'p4_3':
            add(side, '門外好像不只結衣一個人。還有一個人，沒有說話，也沒有走。');
            add(has('final_open_door') || arg.complete, '關上這份紀錄的權限，一直都在病患自己手上。我讀過這一行，只是不敢相信。'); break;
        case 'diagnosis': add(arg.hasBeauty, '第十二格的背面，黏著一張小小的紙條。真華美啊。'); break;
        case 'end_yura': add(arg.hasBeauty, '每一片碎玻璃的背面，都寫著：真華美啊。'); break;
        case 'end_roro': add(has('maintenance_crt_w13'), '她頭上那台螢幕，資產編號是 CRT-W13。'); break;
        case 'end_rinbaku_9': add(visited, '我認得那條走廊。昨天夜裡有人走到這裡，喊了我的名字。我也沒有回頭。'); break;
    }
    return notes.join('\n\n');
}


let rosterReturn = titleScreen;
function init() {
    try {
        installArchiveMotifs();
        initArchiveLayer();
        if (btnEnter) {
            btnEnter.addEventListener('click', () => {
                warningScreen.classList.remove('active');
                warningScreen.classList.add('hidden');
                revealTitleScreen();
            });
        }
        const btnEnterOld = document.getElementById('btn-nter');
        if (btnEnterOld && !btnEnter) {
            btnEnterOld.addEventListener('click', () => {
                warningScreen.classList.remove('active');
                warningScreen.classList.add('hidden');
                titleScreen.classList.remove('hidden');
                setTimeout(() => titleScreen.classList.add('active'), 100);
            });
        }

        if (btnStart) btnStart.addEventListener('click', startGame);
        if (btnLoad) btnLoad.addEventListener('click', loadGame);
        if (btnOpenArchive) btnOpenArchive.addEventListener('click', showContentWarning);
        if (btnSkipChat) btnSkipChat.addEventListener('click', showContentWarning);
        if (phoneScreen) {
            phoneScreen.addEventListener('click', (event) => {
                if (event.target.closest('button')) return;
                revealNextPhoneMessage();
            });
            phoneScreen.addEventListener('keydown', (event) => {
                if (event.key !== 'Enter' && event.key !== ' ') return;
                event.preventDefault();
                revealNextPhoneMessage();
            });
        }

        if (gameplayScreen) {
            gameplayScreen.addEventListener('click', (e) => {
                const whiteDoorButton = e.target.closest('#btn-white-door');
                if (whiteDoorButton) {
                    e.preventDefault();
                    e.stopPropagation();
                    tryWhiteDoor();
                    return;
                }
                const anomaly = e.target.closest('.anomaly-trigger');
                if (anomaly) {
                    e.preventDefault();
                    showInlineAnomaly(anomaly.dataset.anomaly);
                    return;
                }
                const archiveLink = e.target.closest('a.archive-link');
                if (archiveLink) {
                    saveGame();
                    sessionStorage.setItem('ward13_return_from_404', '1');
                    return;
                }
                if (e.target.closest('a')) return;
                if (e.target.closest('button')) return;
                if (e.target.closest('.choices-container')) return;
                if (e.target.closest('.ui-controls')) return;
                if (e.target.closest('.log-overlay')) return;

                if (choicesContainer.classList.contains('active')) return;
                skipMode = skipAfter = false; updateSkipButton();

                if (isTyping) {
                    rushText();
                } else {
                    advanceStory();
                }
            });
        }
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Tab') { keepFocus(event); return; }
            if (event.key === 'Escape' && ![...document.querySelectorAll('[role="dialog"][aria-modal="true"], .interlude')].some(n => n.getClientRects().length) && gameplayScreen.classList.contains('hidden')) {
                const close = charsScreen?.classList.contains('active') ? charsScreen.querySelector('#roster-detail:not(.hidden) .face-close') || btnBackChars : galleryScreen?.classList.contains('active') ? btnBackGallery : settingsScreen?.classList.contains('active') ? btnBackSettings : null;
                if (close) { event.preventDefault(); close.click(); return; }
            }
            if (event.key === 'Escape' && quickSaveOverlay && !quickSaveOverlay.classList.contains('hidden')) {
                hideQuickSaveOverlay();
                return;
            }
            if ((event.key === 'Enter' || event.key === ' ') && gameplayScreen.classList.contains('active') && !gameplayScreen.classList.contains('hidden')
                && logOverlay.classList.contains('hidden') && quickSaveOverlay.classList.contains('hidden') && !choicesContainer.classList.contains('active') && !document.querySelector('.interlude') && !event.target.closest?.('button,a,input')) {
                event.preventDefault();
                if (isTyping) rushText(); else advanceStory();
            }
        });

        if (btnMenu) btnMenu.addEventListener('click', showTitleScreen);
        if (btnAuto) btnAuto.addEventListener('click', toggleAuto);
        if (btnLog) btnLog.addEventListener('click', toggleLog);
        const logClosed = () => logOverlay.classList.contains('hidden') && gameplayScreen.classList.contains('active') && !document.querySelector('.interlude') && quickSaveOverlay.classList.contains('hidden');
        gameplayScreen.addEventListener('wheel', e => { if (logClosed() && e.deltaY < -20 && (textContainer.scrollTop <= 0 || !e.target.closest('#text-container'))) toggleLog(); }, { passive: true });
        let touchY = null;
        gameplayScreen.addEventListener('touchstart', e => { touchY = logClosed() && textContainer.scrollTop <= 0 ? e.touches[0].clientY : null; }, { passive: true });
        gameplayScreen.addEventListener('touchend', e => { if (touchY !== null && e.changedTouches[0].clientY - touchY > 110) toggleLog(); touchY = null; }, { passive: true });
        document.addEventListener('keydown', e => {
            if (!gameplayScreen.classList.contains('active') || e.target.closest?.('input')) return;
            if (e.key.toLowerCase() === 'l' || (e.key === 'Escape' && !logOverlay.classList.contains('hidden'))) { if (e.key === 'Escape' || logClosed() || !logOverlay.classList.contains('hidden')) toggleLog(); }
        });
        document.getElementById('log-top')?.addEventListener('click', () => { logContent.scrollTo({ top: 0, behavior: 'smooth' }); });
        document.getElementById('btn-skip')?.addEventListener('click', toggleSkip);
        document.querySelector('.ui-controls')?.addEventListener('click', e => { if (e.detail) e.target.closest('button')?.blur(); });
        document.getElementById('btn-roster')?.addEventListener('click', () => {
            updateCharacterCards();
            rosterReturn = gameplayScreen;
            showScreen(charsScreen, gameplayScreen);
        });
        const soundButton = document.createElement('button');
        soundButton.className = 'btn';
        const soundLabel = () => { soundButton.textContent = window.W13Sound?.on ? '聲音：開' : '聲音：關'; };
        soundButton.addEventListener('click', () => { window.W13Sound?.toggle(); soundLabel(); });
        soundLabel();
        const streamButton = document.createElement('button');
        streamButton.className = 'btn';
        const timedButton = document.createElement('button');
        timedButton.className = 'btn';
        timedButton.type = 'button';
        const timedLabel = () => { timedButton.textContent = localStorage.getItem('ward13_timed') === '0' ? '限時小遊戲：關' : '限時小遊戲：開'; };
        timedButton.addEventListener('click', () => { localStorage.setItem('ward13_timed', localStorage.getItem('ward13_timed') === '0' ? '1' : '0'); timedLabel(); });
        timedLabel();
        const softButton = document.createElement('button'); softButton.className = 'btn'; softButton.type = 'button';
        const soft = () => localStorage.getItem('ward13_soft') === '1', softLabel = () => { softButton.textContent = soft() ? '減少閃爍：開' : '減少閃爍：關'; softButton.setAttribute('aria-pressed', soft()); document.documentElement.classList.toggle('soft-flash', soft() || matchMedia('(prefers-reduced-motion: reduce)').matches); };
        softButton.addEventListener('click', () => { localStorage.setItem('ward13_soft', soft() ? '0' : '1'); softLabel(); }); softLabel();
        const streamLabel = () => { streamButton.textContent = isStreamerMode() ? '實況主模式：開' : '實況主模式：關'; document.documentElement.classList.toggle('streamer', isStreamerMode()); };
        streamButton.addEventListener('click', () => { localStorage.setItem('ward13_streamer', isStreamerMode() ? '0' : '1'); streamLabel(); });
        streamLabel();
        document.querySelector('.setting-buttons')?.prepend(soundButton, streamButton, timedButton, softButton);
        if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') btnEnter?.addEventListener('click', () => { DeviceMotionEvent.requestPermission().catch(() => { }); });
        if (btnCloseLog) btnCloseLog.addEventListener('click', toggleLog);
        if (btnSave) btnSave.addEventListener('click', showQuickSaveOverlay);
        if (btnCloseQuickSave) btnCloseQuickSave.addEventListener('click', hideQuickSaveOverlay);
        if (btnWhiteDoor) btnWhiteDoor.onclick = (event) => {
            event.preventDefault();
            event.stopPropagation();
            tryWhiteDoor();
        };
        if (quickSaveOverlay) quickSaveOverlay.addEventListener('click', (event) => {
            event.stopPropagation();
            if (event.target === quickSaveOverlay) hideQuickSaveOverlay();
        });

        if (btnSettings) btnSettings.addEventListener('click', () => {
            settingsReturnScreen = titleScreen;
            applySpeedSettings();
            renderSaveSlots();
            showScreen(settingsScreen, titleScreen);
        });
        if (btnGameSettings) btnGameSettings.addEventListener('click', () => {
            settingsReturnScreen = gameplayScreen;
            saveGame();
            applySpeedSettings();
            renderSaveSlots();
            showScreen(settingsScreen, gameplayScreen);
        });
        if (btnBackSettings) btnBackSettings.addEventListener('click', () => showScreen(settingsReturnScreen, settingsScreen));

        if (btnGallery) btnGallery.addEventListener('click', () => {
            updateGalleryCards();
            showScreen(galleryScreen, titleScreen);
        });
        if (btnBackGallery) btnBackGallery.addEventListener('click', () => showScreen(titleScreen, galleryScreen));

        if (btnChars) btnChars.addEventListener('click', () => {
            updateCharacterCards();
            rosterReturn = titleScreen;
            showScreen(charsScreen, titleScreen);
        });
        if (btnBackChars) btnBackChars.addEventListener('click', () => showScreen(rosterReturn, charsScreen));

        if (brightnessSlider) brightnessSlider.addEventListener('input', (e) => {
            updateBrightness(e.target.value);
        });

        if (typespeedSlider) typespeedSlider.addEventListener('input', (e) => {
            localStorage.setItem('ward13_cps', e.target.value);
            applySpeedSettings();
        });

        if (autospeedSlider) autospeedSlider.addEventListener('input', (e) => {
            localStorage.setItem('ward13_autowait', e.target.value);
            applySpeedSettings();
        });

        document.querySelectorAll('[data-pace]').forEach(b => b.addEventListener('click', () => { const [c, w] = PACE[b.dataset.pace]; localStorage.setItem('ward13_cps', c); localStorage.setItem('ward13_autowait', w); applySpeedSettings(); }));
        if (btnFullscreen) btnFullscreen.addEventListener('click', toggleFullscreen);

        if (btnSaveSettings) btnSaveSettings.addEventListener('click', () => {
            if (getSaveSlots()[activeSaveSlot] && !confirm('這一格已經有存檔了。要蓋過去嗎？')) return;
            manualSave();
        });
        if (btnLoadSlot) btnLoadSlot.addEventListener('click', () => loadManualSlot(activeSaveSlot));
        if (btnDeleteSlot) btnDeleteSlot.addEventListener('click', () => deleteManualSlot(activeSaveSlot));

        if (btnClearSave) btnClearSave.addEventListener('click', clearSave);

        loadSettings();
        bindVolume();
        renderSaveSlots();

        if (btnLoad && !hasAnySave()) {
            btnLoad.style.display = 'none';
        }
        if (new URLSearchParams(window.location.search).get('breach') === '1') {
            localStorage.setItem('ward13_hospital_collapsed', '1');
        }
        preloadScene('p1_2');
        initHorrorEasterEggs();

        const returnFrom404 = sessionStorage.getItem('ward13_return_from_404') === '1';
        let returnSave = null;
        try { returnSave = JSON.parse(localStorage.getItem('ward13_save')); } catch { }
        if (returnFrom404 && usable(returnSave)) {
            sessionStorage.removeItem('ward13_return_from_404');
            phoneScreen?.classList.add('hidden');
            warningScreen?.classList.add('hidden');
            titleScreen.classList.remove('hidden');
            titleScreen.classList.add('active');
            loadState(returnSave);
        } else {
            sessionStorage.removeItem('ward13_return_from_404');
            showPhonePrologue();
        }
    } catch (err) {
        console.error('WARD_13 init FAILED:', err);
    }
}


function hasFinishedOnce() { return Object.keys(getUnlockedEndings()).length > 0; }
function bindVolume() {
    [['bed', 'volume-bed'], ['fx', 'volume-fx']].forEach(([name, id]) => {
        const input = document.getElementById(id), label = document.getElementById(`${id}-val`);
        const show = () => { label.textContent = `${input.value}%`; };
        input.value = window.W13Sound?.volume(name) ?? 70;
        show();
        input.addEventListener('input', () => { window.W13Sound?.volume(name, input.value); show(); });
        input.addEventListener('change', () => { if (name === 'fx') { window.W13Sound?.squelch(1); window.W13Stay?.volume(Number(input.value)); } });
    });
}
const PACE = { slow: [18, 4], normal: [30, 2.5], fast: [45, 1.5] };
let sampleTimer = null;
function playSpeedSample() {
    clearTimeout(sampleTimer);
    const el = document.getElementById('speed-sample'); if (!el || !settingsScreen?.classList.contains('active')) return;
    const text = el.dataset.text; let n = 0;
    const tick = () => {
        if (!settingsScreen.classList.contains('active')) return;
        if (typeSpeed === 0) n = text.length; else n += Math.max(1, Math.round(12 / typeSpeed));
        el.textContent = text.slice(0, n); const done = n >= text.length;
        if (done) n = 0;
        sampleTimer = setTimeout(tick, done ? autoPlayDelay : Math.max(12, typeSpeed) + breathAfter(text, n));
    };
    tick();
}
function applySpeedSettings() {
    const free = hasFinishedOnce();
    typespeedSlider.max = free ? 201 : 45;
    autospeedSlider.min = free ? 0.2 : 1.5;
    const cps = Math.min(Number(typespeedSlider.max), Number(localStorage.getItem('ward13_cps')) || 30);
    const pause = Math.max(Number(autospeedSlider.min), Number(localStorage.getItem('ward13_autowait')) || 2.5);
    typespeedSlider.value = cps;
    autospeedSlider.value = pause;
    typeSpeed = cps > 200 ? 0 : 1000 / cps;
    autoPlayDelay = pause * 1000;
    document.getElementById('typespeed-val').textContent = cps > 200 ? '瞬間' : `每秒 ${cps} 字`;
    document.getElementById('autospeed-val').textContent = `${pause.toFixed(1)} 秒`;
    document.querySelectorAll('[data-pace]').forEach(b => { const [c, w] = PACE[b.dataset.pace]; b.setAttribute('aria-pressed', c === cps && w === pause); });
    playSpeedSample();
    const note = document.getElementById('speed-note');
    if (note) note.textContent = free ? '' : '第一次請慢慢聽她們說。看完任何一種結局之後，會解鎖更快的文字、瞬間顯示和快轉。';
}
function loadSettings() {
    const light = Number(localStorage.getItem('ward13_light')) || 100;
    if (brightnessSlider) brightnessSlider.value = light;
    updateBrightness(light);
    applySpeedSettings();
}

function updateBrightness(val) {
    document.body.style.filter = Number(val) === 100 ? '' : `brightness(${val / 100})`;
    localStorage.setItem('ward13_light', val);
    const label = document.getElementById('brightness-val');
    if (label) label.textContent = `${val}%`;
}

function toggleFullscreen() {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => { });
    } else {
        document.exitFullscreen().catch(() => { });
    }
}

function clearSave() {
    const confirmed = confirm('確定要刪除所有存檔與結局解鎖嗎？\n此操作無法復原。');
    if (confirmed) {
        const KEEP = /^ward13_(lang|lang_pick|light|vol_.*|bed|sound|cps|autowait|soft|timed|streamer|scar)$/;
        Object.keys(localStorage).filter(k => k.startsWith('ward13_') && !KEEP.test(k)).forEach(k => localStorage.removeItem(k));
        localStorage.setItem('ward13_scar', String(Number(localStorage.getItem('ward13_scar') || 0) + 1));
        sessionStorage.removeItem('ward13_return_from_404');
        activeSaveSlot = 1;
        renderSaveSlots();
        updateGalleryCards();
        updateCharacterCards();
        window.W13Eleventh?.dress();
        document.getElementById('lost-line')?.remove();
        if (btnLoad) btnLoad.style.display = 'none';
        alert('所有存檔已刪除。');
        location.replace(`${location.pathname}?story=1`);
    }
}

// 我搬出去實習，領著連法律最低時薪都不足的薪水，只為了畢業。然後我意識到這一切都太可笑了。
// 我住在三坪不到的小房間，床邊放著兩個尿壺。
// 我把自己當狗養，我好養，沒人能幫我撓癢。
const INTERLUDES = {
    junior: { title: '國中', pages: [
        '當時我國中。\n\n▓他手上有我的照片。\n他用照片威脅我，也用他自己的命威脅我。',
        '有人拿自己的死來威脅妳的時候，\n妳會忘記害怕的人是自己。',
        '後來寄來一張紙。\n\n▓「抱歉，就算是未成年▇▇，\n依然證據不足，不起訴。」',
        '那之後，我的成績一路往下掉。\n掉得比股票還快。',
        '大學的時候，我終於鼓起勇氣，把這件事說出口。\n\n爸媽說，我是在找藉口。',
        '好幾年沒有聯絡。\n據說，他成了線上遊戲裡的女裝詐騙犯。\n\n很好笑吧。\n笑啊。',
        '所以那一晚之後，我一點都不意外。\n\n說出來，也不會怎樣。\n我早就學過一次了。'] },
    room: { title: '三坪', pages: [
        '床邊放著兩個尿壺。\n\n一個是滿的。一個是我不想承認它滿了。',
        '我搬出去實習，領著連最低時薪都不到的薪水，只為了畢業。\n有一天我突然覺得很好笑，就辭職了。\n\n延畢的大學生。社會敗類。隨便大家怎麼叫。',
        '室友的頭髮塞在浴室排水孔，一團，濕濕的，像有人把臉埋在裡面。\n我有輕微潔癖。\n所以我不去浴室。所以我尿在瓶子裡。\n\n這個邏輯，我覺得很完整。',
        '我去健身房，想把身體練壯一點，這樣下次就跑得掉。\n教練捏著我的手臂說，妳這種體質要買五十堂。\n我跟他說了為什麼。\n\n可是教練不在乎那些，他們只想要我的錢。\n……幸好我不吃素。',
        '▓我用被強暴的錢，付了被羞辱的錢。',
        '我把自己當狗養。\n我很好養。給水，給飯，不罵就可以。\n\n只是背後有一個地方很癢，自己抓不到。'] },
    sister: { title: '語音留言', pages: [
        '您有一則新的語音留言。\n\n「姊，妳什麼時候回來？\n我問媽，她就去洗碗。」',
        '「我今天掃客廳，妳的那些娃娃都還坐在桌子上。\n我幫妳把她們收進櫃子裡了，一個一個都有擺好。」',
        '「我以前都覺得我們家很好。\n妳每次都說沒事，我就真的以為沒事。」',
        '「姊。\n\n爸昨天罵的是我。」',
        '「三個小時。\n\n……原來妳都是一個人聽的。」',
        '留言播放完畢。\n要保存，請按一。要刪除，請按二。\n\n我按不下去。我手上沒有手機。',
        '我曾經想過，如果我沒有其他兄弟姊妹的話，是不是反而會比較輕鬆？\n但這更像在抹除我兩個妹妹的存在，有時我對這樣的想法感到噁心。',
        '不對，我有妹妹嗎？'] },
    childhood: { title: '指甲', pages: [
        '小學的時候，我家的門禁是六點。結衣家沒有門禁。\n結衣家也沒有人。',
        '她每天坐在我家樓下的階梯等我。\n我問她等多久了。她說剛到。\n她的膝蓋上，被蚊子咬了十七個包。',
        '有一天我在咬指甲，咬到流血。\n她把我的手拿過去，從書包拿出一把很小的指甲刀，一片一片幫我修好。\n\n「妳不要弄壞自己。」她說。「弄壞的話，我就沒有人可以等了。」',
        '我那時候覺得，好開心。\n\n第一次有人需要我，而且不用考一百分。',
        '她把剪下來的指甲包在衛生紙裡，放進口袋。\n\n「要丟掉嗎？」我問。\n「嗯。」她說。\n\n她從小就不太會說謊。'] },
    seagull: { title: '海鷗', pages: [
        '「前輩，我可以介紹一個人給妳嗎？」\n和歌把《海鷗》攤在我們中間，往我這邊推了一點。\n\n「她叫妮娜，很想當女演員。有個寫小說的人看著她，在筆記本上寫：有個女孩，像海鷗一樣愛著湖。有個男人來了，因為無聊，就把她毀了。」',
        '後來，她真的變成那樣了。\n演得很差，睡在很冷的旅館，連自己是誰都會說錯。\n\n和歌站起來，把側髮撥到耳後。她沒有換衣服，也沒有換聲音。\n「我是海鷗——不，不是，我是女演員。」\n\n頂樓的風，忽然變得好冷。',
        '「大家都說妮娜很可憐。」她坐回來，好像剛才什麼事都沒有發生。「可是，我好喜歡她。她說錯了，又自己改回來。……很了不起，對吧？」\n\n她把袖子拉長一點點，遞過來。我才發現自己在哭。\n「前輩也是喔。」',
        '我是路人甲。\n只是劇本背得比誰都熟。\n\n「我不是那個角色。」\n\n那我是誰？\n角色名那一格，還是空的。'] },
    ophelia: { title: '水', pages: [
        '她應該要漂在水上。\n頭髮散開，手裡有花，嘴裡還在唱歌。\n每一幅畫都是這樣畫的。',
        '這裡沒有水。\n\n地板是塑膠的，會黏腳。床單上有一塊洗不掉的印子。\n花是隔壁床的，假的，灰塵很厚。',
        '我張開嘴想唱歌。\n出來的是口水。',
        '沒有人灑花瓣，也沒有誰流著淚，把我抱在懷裡。\n畫她的那些人，有沒有問過她冷不冷啊？',
        '我不要很美。\n我好冷。\n\n有沒有人，可以幫我拿一條毯子。'] },
    selfmade: { title: '終章', pages: [
        '燈光暗下來。掌聲像雨。\n\n我想通了。\n全部都想通了。原來痛苦是有意義的，原來一切都是為了今天。',
        '爸爸在第一排站起來。媽媽在哭。\n他們說：對不起。\n他們說：妳一直都很棒。',
        '我鞠躬。\n幕落下來。\n\n謝謝大家。這就是我的故事。',
        '……\n\n怎麼沒有人喊卡？',
        '第一排是空的。\n\n沒有人站起來過。\n也沒有人說對不起。'] }
};
const SIDE = ['seagull', 'ophelia', 'selfmade'];
function sideSeen() { try { return JSON.parse(localStorage.getItem('ward13_side') || '[]'); } catch { return []; } }
function keepSide(kind) { const s = sideSeen(); if (SIDE.includes(kind) && !s.includes(kind)) localStorage.setItem('ward13_side', JSON.stringify([...s, kind])); }
function showInterlude(kind, done) {
    const data = INTERLUDES[kind];
    if (!data || document.querySelector('.interlude')) return;
    clearTimeout(autoPlayInterval);
    keepSide(kind);
    const el = document.createElement('div');
    el.className = `interlude interlude-${kind}`;
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.tabIndex = 0;
    let page = -1;
    const turn = () => {
        page += 1;
        if (page >= data.pages.length) { el.remove(); done?.(); return; }
        if (kind === 'selfmade' && page === 3) window.W13Sound?.cut();
        el.innerHTML = `<div><p>${coverLines(data.pages[page]).replace(/\n/g, '<br>')}</p></div>`;
    };
    el.addEventListener('click', e => { e.stopPropagation(); turn(); });
    el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); turn(); } });
    (gameplayScreen.classList.contains('active') ? gameplayScreen : document.body).appendChild(el);
    turn();
    el.focus();
}
function showFalseFinaleAnomaly() {
    showInterlude('selfmade', () => showTitleScreen());
}

function showStaffRollModal() {
    const existing = document.querySelector('.staff-roll-overlay');
    if (existing) { existing.remove(); return; }
    const done = Boolean(getUnlockedEndings().end_rinbaku_good_mother);
    if (done && window.W13Curtain) { window.W13Curtain.play(); return; }
    const jobs = ['企劃', '劇本', '美術', '演出', '空木和歌', '各務珠希', '波多野史季', '赤羽花火', '綿貫小春', '晝間琥珀', '氷室仁那', '湊依織', '護理站', '走廊盡頭的人', '觀眾'];
    const overlay = document.createElement('div');
    overlay.className = 'staff-roll-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.innerHTML = `<div class="staff-roll-panel"><h2>工作人員</h2><dl>${jobs.map(x => `<dt>${x}</dt><dd>秋葉蒔</dd>`).join('')}${done ? '<dt>鳥飼瑠璃</dt><dd>鳥飼瑠璃</dd><dt>戶成結衣</dt><dd>戶成結衣</dd>' : '<dt>鳥飼瑠璃</dt><dd></dd><dt>戶成結衣</dt><dd></dd>'}</dl>
        <p>${done ? '「我不只是愛著她，我想成為她……其實我早就以她的形式，在愛自己了。」' : '感謝您的觀看。<br>觀眾席目前有一人。'}</p><button type="button" class="btn">關閉</button></div>`;
    overlay.addEventListener('click', (e) => { if (e.target === overlay || e.target.closest('button')) overlay.remove(); });
    document.body.appendChild(overlay);
}

function showInlineAnomaly(kind) {
    if (kind === 'false_finale') { showFalseFinaleAnomaly(); return; }
    if (kind === 'staff_roll') { showStaffRollModal(); return; }
    if (INTERLUDES[kind]) { showInterlude(kind); return; }
    const notes = {
        attendance: '點名。十個。十一個。十二個。<br>沒有人走進來，人數卻一直變多。',
        subtitle: '「不要醒來」<br>這一句被人改成了「早安」。筆跡是我的。',
        esperanto: 'Kie mi estas? 我在哪裡？<br>Tiu ĉi korpo ne apartenas al mi. 這個身體不是我的。',
        ward_rule: '廣播沒有臉，也不需要說服你。<br>它只需要你按時張開嘴。'
    };
    showSlip(notes[kind] || notes.subtitle);
}
function showSlip(html) {
    document.querySelector('.slip')?.remove();
    const slip = document.createElement('div');
    slip.className = 'slip';
    slip.setAttribute('role', 'status');
    slip.innerHTML = html;
    document.body.appendChild(slip);
    window.W13Sound?.scratch();
    setTimeout(() => slip.remove(), 5200);
}

function revealTitleScreen() {
    updateSupportDoor();
    titleScreen.classList.remove('hidden');
    setTimeout(() => titleScreen.classList.add('active'), 100);
}

function updateSupportDoor() {
    window.W13Bridge?.();
    const unlocked = getUnlockedEndings();
    const isVisible = !!unlocked.end_rinbaku_good_mother;
    supportDoorPanel?.classList.toggle('hidden', !isVisible);
    supportDoorPanel?.setAttribute('aria-hidden', String(!isVisible));
    const pay = (window.W13_SUPPORT || [])[0];
    if (supportDoorLink) { supportDoorLink.hidden = !pay; if (pay) supportDoorLink.href = pay.url; }
    if (supportDoorStatus) supportDoorStatus.hidden = !pay;
    document.getElementById('support-door-soon')?.toggleAttribute('hidden', !!pay);
    const next = getOpeningNode();
    if (btnStart) btnStart.textContent = next === 'white_door_ask' ? '白色的門' : Object.keys(unlocked).length ? '再來一次' : '開始';
    const count = Object.keys(unlocked).length;
    titleScreen.dataset.stage = count >= 7 ? '3' : count >= 3 ? '2' : count ? '1' : '0';
    titleScreen.querySelectorAll('.wall-note').forEach(n => n.remove());
    for (let i = 0; i < Math.min(10, count) * 2; i++) {
        const note = document.createElement('span');
        note.className = 'wall-note';
        note.setAttribute('aria-hidden', 'true');
        note.innerHTML = '<i></i>';
        note.style.cssText = `right:${(i * 37) % 46}%;top:${window.innerWidth < 860 ? (i * 23) % 40 + 16 : (i * 23) % 78 + 4}%;--rot:${(i * 17) % 30 - 15}deg`;
        titleScreen.appendChild(note);
    }
}
function getOpeningNode() {
    const unlocked = getUnlockedEndings();
    if (shouldShowWhiteDoor()) return 'white_door_ask';
    return 'day_open';
}

function updateIdentityDisplay() {
    const clearance = document.getElementById('reader-clearance');
    const hour = new Date().getHours();
    if (clearance) {
        clearance.textContent = hour >= 2 && hour < 6 ? '這個時間，她通常還醒著。'
            : archiveVisitCount > 1 ? `您來過 ${archiveVisitCount} 次了。她都記得。` : '';
    }
}

function showPatientRegistrationScene() {
    gameState.atEnding = false;
    gameState.atPatientRegistration = true;
    saveGame();
    document.getElementById('character-stage')?.classList.add('hidden');
    document.getElementById('nameplate')?.classList.add('hidden');
    currentTextEl.innerHTML = '<p class="now">……</p>';
    currentTextEl.innerHTML = '<p class="now">點名簿翻到新的一頁。</p><p class="now">謝謝你看到最後。這一格留給你。<br>名字，由你自己寫。</p>';
    saveGame();
}

function showPhonePrologue() {
    if (!phoneScreen) { revealTitleScreen(); return; }
    const chat = document.getElementById('phone-chat');
    chat.innerHTML = '';
    phoneScreen.classList.remove('hidden');
    setTimeout(() => phoneScreen.classList.add('active'), 50);
    phoneMessageIndex = 0;
    if (btnOpenArchive) btnOpenArchive.disabled = true;
    revealNextPhoneMessage();
    revealNextPhoneMessage();
}

function revealNextPhoneMessage() {
    if (!phoneScreen || phoneScreen.classList.contains('hidden') || phoneMessageIndex >= CHAT.length) return;
    const m = CHAT[phoneMessageIndex++];
    const chat = document.getElementById('phone-chat');
    const row = document.createElement('div');
    row.className = m.d ? 'chat-date' : m.s ? `chat-system${m.a ? ' chat-file' : ''}` : m.me ? 'chat-row mine' : 'chat-row';
    if (m.c) { row.classList.add('corrupted'); phoneScreen.classList.add('phone-corrupted'); }
    if (m.d || m.s) row.textContent = m.d || m.s;
    else {
        const cast = CAST[m.w];
        if (cast) { row.style.setProperty('--char', cast.color); row.innerHTML = `<img src="${portraitSrc(m.w, 'face')}" alt=""><div><b></b><p class="now"></p></div>`; row.querySelector('b').textContent = m.n || cast.name; }
        else row.innerHTML = '<small></small><p class="now"></p>';
        row.querySelector('p').textContent = m.t;
        if (m.r) row.querySelector('small').textContent = m.r;
    }
    chat.appendChild(row);
    row.scrollIntoView({ block: 'end' });
    const group = document.getElementById('phone-group-name');
    const online = document.getElementById('phone-online-count');
    if (m.e === 'join') { group.textContent = '同好會（12）'; online.textContent = '10 人在線上'; window.W13Sound?.cut(); }
    if (m.c) { group.textContent = '（1）'; online.textContent = ''; window.W13Sound?.thud(); }
    const typing = document.getElementById('phone-typing');
    typing.classList.toggle('hidden', !m.type);
    document.getElementById('phone-typing-text').textContent = m.type || '';
    if (phoneMessageIndex >= CHAT.length) {
        if (btnOpenArchive) btnOpenArchive.disabled = false;
        const hint = document.getElementById('phone-tap-hint');
        if (hint) hint.textContent = '';
    }
}

function showContentWarning() {
    if (phoneScreen) {
        phoneScreen.classList.remove('active');
        phoneScreen.classList.add('hidden');
    }
    if (warningScreen) {
        warningScreen.classList.remove('hidden');
        setTimeout(() => warningScreen.classList.add('active'), 50);
    }
}

function initArchiveLayer() {
    archiveReaderId = localStorage.getItem('ward13_reader_id') || createArchiveReaderId();
    localStorage.setItem('ward13_reader_id', archiveReaderId);

    archiveVisitCount = parseInt(localStorage.getItem('ward13_visit_count') || '0', 10) + 1;
    localStorage.setItem('ward13_visit_count', archiveVisitCount);

    updateIdentityDisplay();

    const returnMessages = [
        'WARD_13／虫單蟲虫虫虫',
        'WARD_13／你上次沒有讀完',
        '（1）戶成結衣：小蒔，妳還在嗎？'
    ];
    const restoreArchiveTitle = () => {
        document.title = getUnlockedEndings().end_rinbaku_good_mother
            ? '（1）戶成結衣：慢慢來。'
            : returnMessages[Math.min(archiveVisitCount - 1, returnMessages.length - 1)];
    };
    window._ward13RestoreArchiveTitle = restoreArchiveTitle;
    restoreArchiveTitle();

    console.log('%c你在找什麼？', 'font-size:20px');
    console.log('她把沒有說出口的話寫在紙的背面。輸入 turnOver() 翻一張。一共七張。');
    const backs = [
        '「有沒有人來過？」沒有。登記簿上只有我自己的名字。',
        '報案的時候，警察問我他長什麼樣子。我說我只看得到下巴。鬍子沒刮乾淨，左邊有一顆痘痘，快要破了。',
        '媽媽說，不要跟別人說，很丟臉。她沒有說是誰丟臉。',
        '我洗澡的時候會把燈關掉。不是怕看到傷口。是怕看到沒有傷口。',
        '有人說，拿了錢就算了吧。我去提款機查餘額，數字很長。我對著螢幕吐了，後面的人說小姐妳還要多久。',
        '我學會在哭之前先道歉。',
        '門是從外面鎖的。但鑰匙是我自己給她的。'
    ];
    let backIndex = 0;
    window.turnOver = () => {
        const line = backs[backIndex % backs.length];
        backIndex += 1;
        showSlip(line);
        return `${line}（${((backIndex - 1) % backs.length) + 1} / ${backs.length}）`;
    };
}

function createArchiveReaderId() {
    const seed = `${Date.now()}-${Math.random()}-${navigator.userAgent.length}`;
    let hash = 0;
    for (let i = 0; i < seed.length; i += 1) {
        hash = ((hash << 5) - hash + seed.charCodeAt(i)) | 0;
    }
    return Math.abs(hash).toString(16).toUpperCase().padStart(6, '0').slice(0, 6);
}

function getSaveSlots() {
    const data = localStorage.getItem('ward13_save_slots');
    if (!data) return {};
    try {
        return JSON.parse(data) || {};
    } catch {
        return {};
    }
}

function setSaveSlots(slots) {
    localStorage.setItem('ward13_save_slots', JSON.stringify(slots));
}

function getSlotLabel(slotIndex) {
    return `第 ${slotIndex} 格`;
}

function getNodeLabel(nodeId) {
    return getSceneLocation(nodeId) || '病房';
}

const slotPlace = data => data.before ? '說出口以前' : getNodeLabel(data.state?.currentNode || '');

function formatSlotTime(timestamp) {
    if (!timestamp) return '空的';
    const date = new Date(timestamp);
    if (Number.isNaN(date.getTime())) return '時間不明';
    return date.toLocaleString(window.W13_LANG === 'zh-Hans' ? 'zh-CN' : window.W13_LANG || 'zh-TW', {
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function hasAnySave() {
    const slots = getSaveSlots();
    return !!localStorage.getItem('ward13_save') || Object.keys(slots).length > 0;
}

function getLatestManualSlot() {
    const slots = getSaveSlots();
    let latest = null;
    Object.entries(slots).forEach(([slot, data]) => {
        if (!data?.timestamp) return;
        if (!latest || data.timestamp > latest.timestamp) {
            latest = { slot: parseInt(slot, 10), ...data };
        }
    });
    return latest;
}

function renderSaveSlots() {
    if (!saveSlotGrid) return;
    const slots = getSaveSlots();
    saveSlotGrid.innerHTML = '';

    for (let i = 1; i <= SAVE_SLOT_COUNT; i++) {
        const data = slots[i];
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'save-slot-btn';
        btn.classList.toggle('active', i === activeSaveSlot);
        btn.classList.toggle('filled', !!data);
        btn.innerHTML = `<span>${getSlotLabel(i)}</span><small>${data ? formatSlotTime(data.timestamp) : '空的'}</small>`;
        btn.addEventListener('click', () => {
            activeSaveSlot = i;
            localStorage.setItem('ward13_active_slot', String(i));
            renderSaveSlots();
            updateQuickSaveControl();
        });
        saveSlotGrid.appendChild(btn);
    }

    if (saveSlotInfo) {
        const data = slots[activeSaveSlot];
        saveSlotInfo.textContent = data
            ? `${getSlotLabel(activeSaveSlot)}　${slotPlace(data)}　${formatSlotTime(data.timestamp)}`
            : `${getSlotLabel(activeSaveSlot)}　空的`;
    }
    updateQuickSaveControl();
    window.W13Stay?.slots(saveSlotGrid);
}

function updateQuickSaveControl() {
    if (btnSave && !btnSave.classList.contains('active')) btnSave.textContent = '存檔';
}

function keepFocus(e) {
    const box = [...document.querySelectorAll('[role="dialog"][aria-modal="true"], .quick-save-overlay:not(.hidden), .log-overlay:not(.hidden), .roster-detail:not(.hidden)')].filter(b => b.offsetParent !== null || getComputedStyle(b).position === 'fixed').at(-1); if (!box) return;
    const list = [...box.querySelectorAll('button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])')].filter(n => !n.disabled && n.getClientRects().length); if (!list.length) { e.preventDefault(); return; }
    const at = list.indexOf(document.activeElement); if (at < 0 || (e.shiftKey ? at === 0 : at === list.length - 1)) { e.preventDefault(); (e.shiftKey ? list.at(-1) : list[0]).focus(); }
}
function showQuickSaveOverlay() {
    if (!quickSaveOverlay || !quickSaveGrid) return;
    const slots = getSaveSlots();
    quickSaveGrid.innerHTML = '';
    for (let i = 1; i <= SAVE_SLOT_COUNT; i++) {
        const data = slots[i];
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'save-slot-btn';
        button.classList.toggle('filled', !!data);
        button.innerHTML = `<span>${getSlotLabel(i)}</span><small>${data ? `${slotPlace(data)} ${formatSlotTime(data.timestamp)}` : '空的'}</small>`;
        button.addEventListener('click', () => {
            if (data && !confirm('這一格已經有存檔了。要蓋過去嗎？')) return;
            manualSave(i);
            hideQuickSaveOverlay();
        });
        quickSaveGrid.appendChild(button);
    }
    quickSaveOverlay.classList.remove('hidden');
    quickSaveOverlay.classList.add('active');
}

function hideQuickSaveOverlay() {
    if (!quickSaveOverlay) return;
    quickSaveOverlay.classList.add('hidden');
    quickSaveOverlay.classList.remove('active');
}


// 一次只留一頁。後按的算數
let screenTurn = 0;
function onlyScreen(show) {
    [titleScreen, settingsScreen, galleryScreen, charsScreen, gameplayScreen].forEach(s => { if (s && s !== show) { s.classList.remove('active'); s.classList.add('hidden'); } });
    show.classList.remove('hidden');
    show.classList.add('active');
}
function showScreen(show, hide) {
    const turn = ++screenTurn;
    hide.classList.remove('active');
    setTimeout(() => {
        hide.classList.add('hidden');
        if (turn !== screenTurn) return;
        onlyScreen(show);
        if (show === settingsScreen) playSpeedSample();
    }, 220);
}

function showGameplay(callback) {
    const turn = ++screenTurn;
    titleScreen.classList.remove('active');
    setTimeout(() => {
        if (turn === screenTurn) onlyScreen(gameplayScreen);
        if (callback) callback();
    }, 500);
}

function showTitleScreen() {
    skipMode = skipAfter = false; updateSkipButton();
    window.W13Scares?.stop();
    document.querySelectorAll('.face-scare, .face-ghost, .word-scare, .ping').forEach(el => el.remove());
    saveGame();
    clearInterval(typingInterval); clearTimeout(autoPlayInterval); isTyping = false; beats = [];
    choicesContainer.classList.add('hidden'); choicesContainer.classList.remove('active'); clearTimeout(choiceHauntTimer);
    window.W13Sound?.hush();
    hideIdleWatcher();
    clearTimeout(idleWatcherTimer);
    gameplayScreen.classList.remove('active');
    logOverlay.classList.add('hidden');
    const turn = ++screenTurn;
    setTimeout(() => {
        if (turn !== screenTurn) return;
        const currentFilter = document.body.style.filter;
        document.body.className = '';
        document.body.style.filter = currentFilter;
        updateSupportDoor();
        onlyScreen(titleScreen);
        updateIdentityDisplay();
        if (btnLoad && localStorage.getItem('ward13_save')) {
            btnLoad.style.display = '';
        }
    }, 500);
}


function startGame() {
    if (window.W13Stay?.due()) { window.W13Stay.play(startGame); return; }
    gameState = {
        currentNode: getOpeningNode(),
        history: [],
        scores: createInitialScores(),
        socialMemory: createSocialMemory(),
        errorFlags: {},
        pendingEcho: '',
        atEnding: false,
        atPatientRegistration: false
    };
    showGameplay(() => {
        renderNode(gameState.currentNode);
    });
}

function usable(state) { return !!(state && typeof state === 'object' && (story[state.currentNode] || state.currentNode === 'end_rinbaku_1b')); }
function loadGame() {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem('ward13_save')); } catch { }
    if (usable(saved)) { loadState(saved); return; }
    const latest = getLatestManualSlot();
    if (usable(latest?.state)) { loadState(JSON.parse(JSON.stringify(latest.state))); return; }
    startGame();
}

function saveGame() {
    try { localStorage.setItem('ward13_save', JSON.stringify(gameState)); } catch { }
}

function loadState(state) {
    if (document.querySelector('.trap')) { document.querySelectorAll('.trap').forEach(el => el.remove()); window.W13Sound?.heartbeat(0); }
    gameState = state;
    if (!gameState.history) gameState.history = [];
    if (gameState.history[gameState.history.length - 1]?.node === gameState.currentNode) gameState.history.pop();
    if (!gameState.scores) gameState.scores = createInitialScores();
    if (!gameState.socialMemory) gameState.socialMemory = createSocialMemory();
    if (!gameState.errorFlags) gameState.errorFlags = {};
    if (gameState.pendingEcho === undefined) gameState.pendingEcho = '';
    if (gameState.atEnding === undefined) gameState.atEnding = false;
    if (gameState.atPatientRegistration === undefined) gameState.atPatientRegistration = false;
    renderSaveSlots();
    showGameplay(() => {
        renderNode(gameState.currentNode);
    });
}

function manualSave(slotIndex = activeSaveSlot) {
    activeSaveSlot = slotIndex;
    localStorage.setItem('ward13_active_slot', String(activeSaveSlot));
    const slots = getSaveSlots();
    slots[activeSaveSlot] = {
        timestamp: Date.now(),
        nodeLabel: getNodeLabel(gameState.currentNode),
        before: [gameState.currentNode, ...gameState.history.map(h => h.node)].some(n => /^aside_/.test(n || '')) || undefined,
        state: JSON.parse(JSON.stringify(gameState))
    };
    setSaveSlots(slots);
    saveGame();
    renderSaveSlots();
    if (btnLoad) btnLoad.style.display = '';

    gameState.socialMemory = gameState.socialMemory || createSocialMemory();
    gameState.socialMemory.manualSaves += 1;
    if (gameState.socialMemory.manualSaves === 2) {
        const rivals = getInterfaceRivals();
        const lead = INTERFACE_HAUNTS[rivals[0]];
        const second = INTERFACE_HAUNTS[rivals[1]];
        setTimeout(() => showWardError({
            title: '要保存哪一個你？',
            detail: `${lead?.sig || '有人'}說這一格是她的。${second ? `${second.sig}不同意。` : ''}（存檔成功了。）`
        }), 350);
    }

    if (btnSave) {
        const original = btnSave.textContent;
        btnSave.textContent = '存好了';
        btnSave.classList.add('active');
        setTimeout(() => {
            btnSave.textContent = original;
            btnSave.classList.remove('active');
        }, 1500);
    }
    if (btnSaveSettings) {
        const original = btnSaveSettings.textContent;
        btnSaveSettings.textContent = '存好了';
        setTimeout(() => {
            btnSaveSettings.textContent = original;
        }, 1200);
    }
}

function loadManualSlot(slotIndex) {
    if (window.W13Stay?.objects(slotIndex)) return;
    const slot = getSaveSlots()[slotIndex];
    if (!usable(slot?.state)) {
        alert(`${getSlotLabel(slotIndex)} 是空的。`);
        return;
    }
    rememberRewind(slot.state);
    settingsScreen.classList.remove('active');
    settingsScreen.classList.add('hidden');
    loadState(JSON.parse(JSON.stringify(slot.state)));
}

function deleteManualSlot(slotIndex) {
    const slots = getSaveSlots();
    if (!slots[slotIndex]) {
        alert(`${getSlotLabel(slotIndex)} 已經是空的。`);
        return;
    }
    const confirmed = confirm(`確定刪除 ${getSlotLabel(slotIndex)} 嗎？`);
    if (!confirmed) return;
    delete slots[slotIndex];
    setSaveSlots(slots);
    renderSaveSlots();
    if (btnLoad && !hasAnySave()) btnLoad.style.display = 'none';
}

const PINGS = {
    idle: [
        ['rinbaku', '小蒔，妳還在嗎？……沒事，我只是想聽妳應一聲。'], ['yura', '前輩～～已讀不回很沒禮貌喔！……珠希才沒有一直盯著手機看。才看了二十次而已。'], ['mizore', '那個……如果前輩累了，我可以自己把這一幕演完。'], ['roro', '滑鼠沒有移動。沒關係，我也沒有移動。〔平板：陪伴〕'],
        ['mahiru', '蒔蒔！妳盯著同一個地方好久了喔！是在看我嗎？……不是？哈哈哈，好吧！'], ['yoi', '睡著了嗎～？那依織把燈關掉囉。……留一盞好了。小蒔會怕。'], ['ekuro', '妳的背有點駝喔。……坐很久了吧？靠過來一點，我當妳的椅背。'], ['hina', '不用急。我最貴的，就是等妳的時間。……這個不收費。'],
        ['sai', '我在妳房間門口。……好像又走錯了。是妳的房間沒錯吧？'], ['akiba_mai_lost', '後面'], ['akiba_mai_lost', '不要回頭 她會以為你想聊天']
    ],
    wait: [
        ['yura', '選珠希嘛！……要選別人也可以啦。可是不准對她笑得那麼好看喔。'], ['mizore', '慢慢選，沒關係。……前輩在猶豫吧？不要著急，我等妳。'], ['zetsu', '快選！！！！……選錯也沒差！！我跟妳一起錯！！畢竟我們是夥伴嘛！'], ['hina', '妳想選的那個，剛剛被我買走了。'], ['rinbaku', '不想選的話，可以不要選喔。我們回家。'],
        ['roro', '妳的游標在第二個上面停了比較久。〔平板：記下來了〕'], ['akiba_mai_lost', '都一樣']
    ],
    away: [['rinbaku', '妳剛剛去哪裡了？'], ['yura', '妳去看別的網頁了對不對。珠希不夠可愛嗎？'], ['roro', '離開畫面。已記錄。'], ['akiba_mai_lost', '你不在的時候她動了']]
};
const MOUSE = new Set(['滑鼠沒有移動。沒關係，我也沒有移動。〔平板：陪伴〕', '妳的游標在第二個上面停了比較久。〔平板：記下來了〕']);
let choiceSpoken = false;
let pingTimer = null;
let pingCount = 0;
let lastPing = '';
const inGame = () => gameplayScreen?.classList.contains('active') && !document.hidden && !document.querySelector('.interlude, .face-scare');
function ping(kind) {
    const here = document.getElementById('character-stage')?.dataset.char;
    if (!inGame() || cornerQuiet() || cornerOwner() || (gameState.pings || 0) >= 5 || (kind === 'wait' && choiceSpoken) || document.querySelector('.interface-haunt.visible, .ward-error.visible, .sc') || (window.W13Scares && !window.W13Scares.mayInterrupt())) return;
    const met = getMet();
    const pool = PINGS[kind].filter(([who, text]) => text !== lastPing && who !== here && sayable(text) && !(matchMedia('(hover: none)').matches && MOUSE.has(text)) && (who === 'akiba_mai_lost' ? isArchivePolluted() : met.has(who) || who === 'rinbaku'));
    if (!pool.length) return;
    const [who, text] = pool[Math.floor(Math.random() * pool.length)];
    lastPing = text;
    window.W13Scares?.mark('o:ping');
    pingCount += 1;
    gameState.pings = (gameState.pings || 0) + 1;
    if (kind === 'wait') choiceSpoken = true;
    document.querySelector('.ping')?.remove();
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'ping';
    el.style.setProperty('--char', CAST[who].color);
    el.innerHTML = `<img src="${portraitSrc(who, 'face')}" alt=""><span><b>${CAST[who].trueName || CAST[who].name}</b><i>現在</i><br>${text}</span>`;
    el.onclick = event => { event.stopPropagation(); el.innerHTML = '<span>已讀。</span>'; window.W13Sound?.breath(); setTimeout(() => el.remove(), 900); };
    gameplayScreen.appendChild(el);
    window.W13Sound?.ping();
    navigator.vibrate?.([40, 60, 40]);
    haunTitle(`（${pingCount}）${CAST[who].trueName || CAST[who].name}：${text}`);
    setTimeout(() => el.remove(), 7000);
}
function resetPing() {
    clearTimeout(pingTimer);
    if (!gameplayScreen?.classList.contains('active')) return;
    const wait = () => { pingTimer = setTimeout(() => { ping(choicesContainer.classList.contains('active') ? 'wait' : 'idle'); wait(); }, 35000 + Math.random() * 35000); };
    wait();
}
const TITLES = ['好想逃', '笑啊，露出笑容啊', '不能死 會給人添麻煩', '她在看你', '不要關掉', '病房｜有人在裡面', '（1）', '真華美啊', '你是第幾次了', '秋葉蒔 正在輸入……', '門沒有鎖', '門鎖著', '把聲音開大一點'];
let titleTimer = null;
function haunTitle(text) {
    clearTimeout(titleTimer);
    document.title = text;
    titleTimer = setTimeout(() => window._ward13RestoreArchiveTitle?.(), 6500);
}
setInterval(() => { if (gameplayScreen?.classList.contains('active') && isArchivePolluted() && Math.random() < 0.5) haunTitle(TITLES[Math.floor(Math.random() * TITLES.length)]); }, 24000);

function getGrudge() {
    try { return { loads: 0, places: [], picks: {}, betrayed: {}, ...JSON.parse(localStorage.getItem('ward13_grudge') || '{}') }; }
    catch { return { loads: 0, places: [], picks: {}, betrayed: {} }; }
}
function setGrudge(g) { localStorage.setItem('ward13_grudge', JSON.stringify(g)); }
const shortLine = text => { const s = (text.match(/[「“]([^」”]+)[」”]/)?.[1] || text).replace(/[「」『』“”]/g, ''); const n = { en: 110, ko: 60, ja: 60 }[window.W13_LANG] || 40; return s.length > n ? s.slice(0, n) + '…' : s; };
let memoryTimer = null;
function speakFromMemory(key, text, delay = 1500) {
    if (!INTERFACE_HAUNTS[key]) return;
    clearTimeout(memoryTimer);
    let tries = 0;
    const tell = () => {
        if (cornerQuiet() || !gameplayScreen.classList.contains('active') || document.querySelector('.interlude, .face-scare, .word-scare, .sc, .slip, .ward-error.visible')) { if (tries++ < 80) memoryTimer = setTimeout(tell, 500); return; }
        window.W13Sound?.breath(); showInterfaceHaunt(INTERFACE_HAUNTS[key], text);
    };
    memoryTimer = setTimeout(tell, delay);
}
function rememberRewind(target) {
    let now = null;
    try { now = JSON.parse(localStorage.getItem('ward13_save') || 'null'); } catch { }
    const from = target.history?.length || 0, live = gameState?.history?.length >= from && gameState.history[gameState.history.length - 1]?.pick;
    if (live) now = gameState;
    const at = now?.history?.length || 0;
    if (!now?.history || !live && (from > at || from === at && target.currentNode === now.currentNode)) return;
    const g = getGrudge();
    g.loads += 1;
    g.places.push(getSceneLocation(target.currentNode) || '病房');
    g.places = g.places.slice(-12);
    g.rewound = true;
    setGrudge(g);
    const n = g.loads;
    const who = now.choiceTrail?.slice(-1)[0] || 'end_mizore';
    const lines = { end_rinbaku: `小蒔，這句話妳剛剛說過了喔。……第 ${n} 次了。`, end_roro: `讀檔。第 ${n} 次。地點：${g.places.slice(-1)[0]}。已存檔。`, end_yura: '妳剛剛不是從這裡走掉了嗎？……是珠希不夠可愛嗎？', end_mizore: '這一幕，我們演過了呢。……是我哪一句，讓前輩難過了嗎？', end_hina: '後悔了？時間我可以替妳買回來，記憶可不行。', end_zetsu: '喂！！剛剛那個不算嗎！！……我可是認真喊的耶！！', end_ekuro: '又回來啦？沒關係，坐吧。……妳剛剛坐過的地方，還是溫的。', end_mahiru: '這個笑話我剛剛講過了耶！……妳那時候有笑喔。我記得。', end_sai: '妳也迷路了？……這條路，妳剛剛走過了。姊姊有看到。', end_yoi: '嗯～？依織夢過這一段了……夢裡面，妳選的不是這個喔。' };
    speakFromMemory(who, lines[who] || `你回來了。剛剛那個結果，你不喜歡嗎？（第 ${n} 次）`);
}
function rememberChoice(nodeId, choice, lead) {
    const g = getGrudge();
    const old = g.picks[nodeId];
    if (g.rewound && old?.who && lead && old.who !== lead) {
        const b = g.betrayed[old.who] || (g.betrayed[old.who] = { times: 0 });
        b.times += 1; b.said = old.text; b.place = getSceneLocation(nodeId); b.left = lead;
        speakFromMemory(old.who, old.who === 'end_rinbaku' ? '……小蒔？妳剛剛，本來是要跟我說別的話吧。' : `「${old.text}」<br>你剛剛是這樣跟我說的。`, 1100);
        g.rewound = false;
    }
    if (lead) g.picks[nodeId] = { who: lead, text: shortLine(choice.text) };
    const wounds = [['把黑卡塞進她手裡。「這張給妳。今天可以多喜歡我一點嗎？」', 'end_mizore'], ['「把她還給我！！」用力甩開結衣的手。', 'end_rinbaku'], ['「閉嘴！！」把整面鏡子翻過去。', 'end_yura'], ['搶走史季的板子，把心跳改成 0。', 'end_roro'], ['「還我！！」撲上去搶卡夾。', 'end_hina']];
    wounds.forEach(([piece, who]) => {
        if (choice.text !== piece) return;
        const b = g.betrayed[who] || (g.betrayed[who] = { times: 0 });
        b.hurt = shortLine(choice.text); b.place = b.place || getSceneLocation(nodeId);
    });
    setGrudge(g);
}
function buildMemoryNote(nodeId) {
    const g = getGrudge();
    const say = text => `<span class='grudge'>${text}</span>`;
    const name = key => INTERFACE_HAUNTS[key]?.fullName || '';
    const erased = Number(localStorage.getItem('ward13_scar') || 0);
    const left = Number(localStorage.getItem('ward13_fails') || 0);
    if (nodeId === 'diagnosis' && left && !g.loads) return `點名簿的邊緣有鉛筆字：\n<span class='grudge pencil'>她輸了 ${left} 次。大家都說好，要假裝沒看到。</span>`;
    if (nodeId === 'start' && erased) return say(`牆上有擦過的痕跡。有人把我們全部刪掉過${erased > 1 ? ` ${erased} 次` : ''}。擦得不太乾淨。`);
    const list = Object.entries(g.betrayed);
    const vow = localStorage.getItem('ward13_stay');
    if (vow === 'yes' && /^end_[a-z]+$/.test(nodeId) && nodeId !== 'end_mizore' && ENDINGS[nodeId]) return say(`有人在後面小聲地說：「你說過好的。」\n${name(nodeId)}沒有聽見。那句話不是說給她聽的。`);
    if (vow === 'free' && nodeId === 'end_mizore') return say('「你把門打開了，我就可以不用待在這裡了。」和歌看著螢幕這邊。「……可是我想再看一次你的臉。」');
    if (vow && nodeId === 'end_mizore') return say(vow === 'yes' ? '「你真的有回來。」和歌看著螢幕這邊。\n「……你答應過我的。那今天，可不可以只看我一個人？」\n她說完，自己先低下頭。「我知道我很任性……可是，這次我不想道歉。」' : '「我一點也不好。」和歌說。「我好希望你永遠待在我身邊，哪怕那只是我幼稚又愚蠢的慾望。」');
    if (nodeId === 'diagnosis') {
        const out = [];
        if (g.loads) out.push(`點名簿的邊緣有鉛筆字：<span class='pencil'>重來 ${g.loads} 次。${[...new Set(g.places)].slice(-3).join('、')}。</span>`);
        list.filter(([, b]) => b.times).slice(0, 3).forEach(([key, b]) => out.push(`${name(key)}那一格寫著：「在${b.place}，她先選了我。然後她重來了。」`));
        return out.length ? say(out.join('\n')) : '';
    }
    const key = Object.keys(ENDINGS).find(k => ENDINGS[k].startNode === nodeId);
    const b = key && g.betrayed[key];
    if (b && key !== 'end_rinbaku_good_mother') {
        if (key === 'end_rinbaku') return say(b.times ? '「小蒔今天沒有重來呢。」她說。「以前妳都會重來。重來的時候，妳都選別人。」' : `「妳甩開我的那一次，」她說，「我的手背撞到門，瘀青了兩個禮拜。沒關係喔。」`);
        if (b.times) return say(`${name(key)}看著我，不是看著蒔，是看著螢幕外面。\n「${b.said}」她把我說過的話，一個字一個字還給我。「然後你讀檔了。你去找${name(b.left)}了。${b.times > 1 ? `${b.times} 次。` : ''}」\n「你以為讀檔以後，我就會忘記嗎？」`);
        if (b.hurt) return say(`「${b.hurt}」${name(key)}說。「我背起來了喔。」`);
    }
    if (nodeId === 'white_door' && (g.loads || list.length)) return say(`螢幕前面的那個人，你也算在內。\n${g.loads ? `妳重來了 ${g.loads} 次。` : ''}她死掉的時候，妳都在看。\n${g.loads > 4 ? '妳不是想救她。妳只是想看不一樣的死法。' : '妳有想過要按離開嗎？'}`);
    return '';
}

let sceneRead = false;
let skipMode = false, skipAfter = false;
let beats = [];
let narrativeAmbientTimer;
let narrativeSceneVersion = 0;

function renderNode(nodeId) {
    if (nodeId === 'end_rinbaku_1b') nodeId = 'end_rinbaku_2';
    narrativeSceneVersion++;
    clearTimeout(narrativeAmbientTimer);
    for (const id of ['ward-error', 'lyric-ghost', 'interface-haunt']) document.getElementById(id)?.classList.remove('visible');
    const node = story[nodeId];
    if (!node) {
        console.error('Node not found:', nodeId);
        return;
    }

    if (skipAfter) { skipAfter = false; skipMode = getRead().has(nodeId); updateSkipButton(); }
    if (window.W13Board?.due(nodeId)) { window.W13Board.enter(nodeId, () => renderNode(nodeId)); return; }
    window.W13Day?.prepare(nodeId);
    gameState.currentNode = nodeId;
    gameState.atEnding = false;
    gameState.atPatientRegistration = false;
    saveGame();
    if (whiteDoorScene) {
        whiteDoorScene.classList.toggle('hidden', nodeId !== 'white_door');
        whiteDoorScene.classList.toggle('active', nodeId === 'white_door');
        btnWhiteDoor?.classList.remove('held');
        document.getElementById('door-note')?.remove();
    }

    const displayText = composeNodeText(nodeId, node);
    currentRenderedText = displayText;
    if (skipMode) window.W13Pace?.grab?.(nodeId);
    window.W13Aside?.enter(nodeId);
    window.W13Aside?.later(nodeId);

    const { id: whoId, mood: whoMood } = inferNodeSpeaker(nodeId, node);
    gameState.history.push({
        node: nodeId, who: whoId, mood: whoMood, place: getSceneLocation(nodeId),
        snap: JSON.parse(JSON.stringify({ scores: gameState.scores, choiceTrail: gameState.choiceTrail || [], narrativeMemory: gameState.narrativeMemory || {}, socialMemory: gameState.socialMemory })),
        phase: node.phase || '',
        text: displayText
    });

    sceneRead = getRead().has(nodeId);
    { const read = getRead(); read.add(nodeId); localStorage.setItem('ward13_read', JSON.stringify([...read])); }
    updatePhase(node.phase);
    playSceneShock(nodeId);
    updateCharacterStage(nodeId, node);

    choicesContainer.innerHTML = '';
    choicesContainer.classList.add('hidden');
    choicesContainer.classList.remove('active');
    advancePromptEl?.classList.add('hidden');
    choiceRevealPending = false;
    clearTimeout(choiceHauntTimer);
    if (textContainer) textContainer.scrollTop = 0;
    resetIdleWatcher();

    if (nodeId === 'p1_3') {
        triggerBugFlood();
    }


    typeText(displayText, () => {
        finishNodePresentation(nodeId, node);
    });
}

function composeNodeText(nodeId, node) {
    const echo = gameState.pendingEcho;
    gameState.pendingEcho = '';
    const delayedConsequence = buildDelayedConsequence(nodeId);
    const argNote = [buildLoopNote(nodeId), buildArgLinkNote(nodeId), buildMemoryNote(nodeId)].filter(Boolean).join('\n\n');
    return [echo ? `<span class='choice-echo'>${echo}</span>` : '', coverLines(nodeId === 'p2_1' && gameState.history.some(h => /^aside_rinbaku/.test(h.node)) ? node.text.replace(/(<span class='ask'>)[^<]*/, '$1「……我可以陪妳去嗎？」結衣輕聲問。她站得比平常遠一步。') : nodeId === 'end_zetsu_method' && getUnlockedEndings().end_zetsu ? node.text.replace(/(<span class='five'>)[^<]*/, '$1「我說我不要！！！！」') : nodeId === 'end_zetsu_method' ? node.text.replace(/(<span class='five'>)[^<]*/, (m, a) => `${a}「${'　'.repeat(5)}${'！'.repeat(4)}」`) : getUnlockedEndings().end_roro ? node.text : node.text.replace(/(<span class='hush'>)([^<]*)/g, (m, a, t) => `${a}「${'　'.repeat(Math.min(16, Math.max(8, t.length - 2)))}」`)),
        delayedConsequence ? `<span class='choice-echo'>${delayedConsequence}</span>` : '',
        nodeId === 'p4_linen' && !getGrudge().loads ? speakOut() : nodeId === 'p4_linen' ? `<span class='grudge'>妳換了一個選。我知道，我也換過。\n現在知道我的感受了吧？</span>` : '',
        argNote].filter(Boolean).join('\n\n');
}

function speakOut() {
    const pick = [...gameState.history].reverse().find(h => h.node === 'p3_4')?.pick;
    const said = pick ? `你剛才選的是『${pick.replace(/<[^>]+>/g, '').split('「').join('〈').split('」').join('〉')}』對吧？\n我看到了。` : '';
    return ['……喂。\n不是小春，我在跟你講話。對，螢幕前面那個。', `${said}你停了一下才選的，你有認真想，你以為選對就可以救我。`, '沒有用喔。\n那三個，不管選哪一個，都會走到這裡。\n我也選過。我選了「不要」，選了好多次，每一次都有人幫我改成「好」。', '現在知道我的感受了吧？', '……欸，不要關掉啦。我沒有在怪你。\n我只是有一點羨慕。\n你隨時都可以關掉。'].map(t => `<span class='grudge'>${t}</span>`).join('\n\n');
}

function buildLoopNote(nodeId) {
    const n = REQUIRED_BAD_ENDINGS.filter(key => getUnlockedEndings()[key]).length;
    const pick = steps => { const hit = steps.filter(([min]) => n >= min).pop(); return hit ? `<span class='loop'>${hit[1]}</span>` : ''; };
    const table = {
        start: [[1, '昨天也是黃昏。前天也是。'], [3, '門牌上的「十三」比昨天淺了一點。好像是我每天摸掉的。'], [5, '我記得我推開過這扇門。我記得她接下來要說什麼。'], [7, '夕陽掛在同一個位置。沒有動過。\n我從來沒有看過這裡天黑。'], [9, '「歡迎回來。」門板說。\n……是我說的。']],
        p1_2: [[2, '她手上的劇本，翻到的是同一頁。'], [5, '我在她開口之前，就先把她的台詞說完了。她的嘴唇慢了半拍才跟上。'], [8, '風停了。她的頭髮還在飄。']],
        p1_5: [[2, '「今天是四十分鐘喔。」結衣說。「比昨天久。」'], [5, '「今天是兩個小時。」結衣說。她的眼睛很腫。「我叫了妳好幾次。」'], [8, '結衣沒有說今天是多久。她只是把我的手指，一根一根，從牆上掰下來。']],
        p2_vanity: [[4, '走廊上的學生都穿著拖鞋。每一雙都一樣。']],
        p2_3: [[4, '圓桌旁邊的人，每一個都坐在輪椅上。我眨了一下眼睛，又變回了椅子。']],
        p2_4: [[6, '依織的外套背面，印著洗衣房的編號。']],
        p3_1: [[4, '社辦的窗戶外面有鐵欄杆。以前就有嗎？']],
        p3_hina: [[6, '瑠璃的高跟鞋沒有聲音。可是她有影子。其他人都沒有。']],
        diagnosis: [[3, '這本點名簿，我好像已經翻完很多次了。'], [8, '紅筆的墨水快用完了。']]
    };
    return table[nodeId] ? pick(table[nodeId]) : '';
}

function buildDelayedConsequence(nodeId) {
    return WARD13_NARRATIVE.recall(story[nodeId], gameState.narrativeMemory);
}

function createInitialScores() {
    return SCORE_KEYS.reduce((scores, key) => {
        scores[key] = 0;
        return scores;
    }, {});
}

function shouldShowWhiteDoor() {
    const unlocked = getUnlockedEndings();
    const fragments = REQUIRED_BAD_ENDINGS.filter(key => unlocked[key]).length;
    return fragments >= WHITE_DOOR_FRAGMENT_THRESHOLD && !unlocked.end_rinbaku_good_mother;
}

function applyChoiceEffects(choice) {
    WARD13_NARRATIVE.remember(gameState, choice, getDominantChoiceEffect(choice));
    if (!gameState.scores) gameState.scores = createInitialScores();
    if (!choice.effects) return;

    const memory = gameState.socialMemory || createSocialMemory();
    const previousLead = memory.lastChoiceLead;
    const choiceLead = getDominantChoiceEffect(choice);
    memory.choices += 1;
    memory.previousChoiceLead = previousLead;
    memory.lastChoiceLead = choiceLead;
    if (choiceLead === previousLead) {
        memory.streak += 1;
    } else {
        memory.streak = 1;
        if (previousLead) memory.switches += 1;
    }
    memory.attention[choiceLead] = (memory.attention[choiceLead] || 0) + 1;
    gameState.socialMemory = memory;

    Object.entries(choice.effects).forEach(([key, value]) => {
        if (gameState.scores[key] === undefined) gameState.scores[key] = 0;
        gameState.scores[key] += value;
    });
}

function getDominantChoiceEffect(choice) {
    const effects = Object.entries(choice.effects || {});
    if (!effects.length) return '';

    return effects.reduce((selected, current) => {
        return current[1] > selected[1] ? current : selected;
    })[0];
}



function createSocialMemory() {
    return {
        choices: 0,
        hesitations: 0,
        switches: 0,
        streak: 0,
        lastChoiceLead: '',
        previousChoiceLead: '',
        manualSaves: 0,
        attention: {}
    };
}

function buildLivingReaction(chosenKey) {
    const memory = gameState.socialMemory || createSocialMemory();
    const chosen = INTERFACE_HAUNTS[chosenKey];
    const previous = INTERFACE_HAUNTS[memory.previousChoiceLead];
    const rivals = getInterfaceRivals().filter(key => key !== chosenKey);
    const rival = INTERFACE_HAUNTS[rivals[0]];
    if (!chosen) return null;

    const chosenName = chosen.fullName || chosen.sig;
    const prevName = previous?.fullName || previous?.sig || '某人';
    const rivalName = rival?.fullName || rival?.sig || '某人';

    if (memory.streak >= 3) {
        return {
            haunt: chosen,
            text: `又是我。`,
            rebuttal: `${rivalName}：「妳不要說得像她已經選了妳。」`
        };
    }
    if (memory.previousChoiceLead && memory.previousChoiceLead !== chosenKey && memory.switches >= 2) {
        return {
            haunt: chosen,
            text: `${prevName}沒有看我。${chosenName}卻像早就知道我會改口，替我留好了位置。`,
            rebuttal: ''
        };
    }
    if ((memory.attention[chosenKey] || 0) === 1 && memory.choices > 3) {
        return {
            haunt: chosen,
            text: `原來妳看得到我。`,
            rebuttal: '其他人的呼吸同時停了半拍。'
        };
    }
    return null;
}

function chooseEndingByScores() {
    if (!gameState.scores) gameState.scores = createInitialScores();
    const trail = gameState.choiceTrail || [gameState.socialMemory?.lastChoiceLead].filter(Boolean);
    return WARD13_NARRATIVE.chooseRoute(gameState.scores, SCORE_KEYS, trail);
}

function finishNodePresentation(nodeId, node) {
    if (nodeId === 'white_door') return;
    if (nodeId === 'white_door_ask') { skipMode = false; updateSkipButton(); setTimeout(() => { if (gameState.currentNode === nodeId) askWhoIsReal(); }, 700); return; }
    const open = window.W13Aside ? window.W13Aside.choices(nodeId, node) : node.choices;
    if (open) {
        skipAfter = skipMode; skipMode = false; updateSkipButton();
        showChoices(open);
        scheduleNarrativeError(nodeId);
        return;
    }
    if (node.next !== null && !node.adjudicate && !skipMode) {
        if (!scheduleNarrativeError(nodeId)) scheduleLyricGhost(nodeId);
    }
    if (node.adjudicate) {
        const endingKey = chooseEndingByScores();
        skipAfter = skipMode; skipMode = false; updateSkipButton();
        setTimeout(() => { if (gameState.currentNode === nodeId) rollCall(endingKey); }, 900);
    } else if (node.next === null) {
        skipMode = false; updateSkipButton();
        unlockEnding(nodeId);
        gameState.atEnding = true;
        setPrompt(nodeId === 'end_rinbaku_9' ? '翻到下一頁' : '合上這一頁');
    } else {
        setPrompt('繼續');
        scheduleAdvance();
    }
}
function askWhoIsReal() {
    const scene = narrativeSceneVersion;
    choicesContainer.innerHTML = '';
    advancePromptEl?.classList.add('hidden');
    choicesContainer.classList.remove('hidden');
    choicesContainer.classList.add('active', 'roll-call');
    SCORE_KEYS.forEach(key => {
        const btn = document.createElement('button');
        btn.className = 'choice-btn';
        btn.textContent = CAST[key.slice(4)].name;
        btn.onclick = () => {
            btn.disabled = true;
            window.W13Sound?.scratch();
            if (key === 'end_hina') { btn.classList.add('half'); showSlip('她也是真的。<br>可是那些東西，不是她留的。'); return; }
            if (key !== 'end_rinbaku') { btn.classList.add('crossed'); return; }
            btn.classList.add('circled');
            choicesContainer.querySelectorAll('button').forEach(b => { b.disabled = true; });
            setTimeout(() => {
                if (scene !== narrativeSceneVersion) return;
                choicesContainer.classList.add('hidden');
                choicesContainer.classList.remove('active', 'roll-call');
                renderNode('white_door');
            }, 1500);
        };
        choicesContainer.appendChild(btn);
    });
    if (textContainer) requestAnimationFrame(() => { textContainer.scrollTop = textContainer.scrollHeight; });
}
function tryWhiteDoor() {
    if (!btnWhiteDoor || btnWhiteDoor.classList.contains('held')) return;
    const scene = narrativeSceneVersion, S = () => window.W13Sound, later = (ms, fn) => setTimeout(() => { if (scene === narrativeSceneVersion) fn(); }, ms);
    if (isTyping) completeText();
    btnWhiteDoor.classList.add('held'); S()?.thud();
    const note = document.createElement('div'); note.className = 'door-note'; note.id = 'door-note'; note.setAttribute('role', 'dialog'); note.setAttribute('aria-label', '門縫底下的紙'); note.addEventListener('click', e => e.stopPropagation());
    const line = (t, cls = '') => { const p = document.createElement('p'); p.className = cls; p.textContent = t; note.append(p); return p; };
    later(700, () => { document.getElementById('gameplay-screen').append(note); line('門沒有鎖。'); });
    later(2100, () => line('門把轉到一半，停住了。外面有人握著。'));
    later(3900, () => { line('門把是溫的。'); S()?.breath(); });
    later(6000, () => {
        line('門縫底下，塞進來一張紙。'); S()?.scratch();
        const sheet = document.createElement('div'); sheet.className = 'door-code'; window.W13Door.lines().forEach(w => { const p = document.createElement('p'); p.textContent = w; sheet.append(p); }); note.append(sheet);
        line('虫很短。單很長。', 'door-hint');
        line('留著。以後有一扇門會問你。', 'door-hint');
        const row = document.createElement('div'); row.className = 'door-row';
        const copy = document.createElement('button'), go = document.createElement('button'); copy.type = go.type = 'button'; copy.className = go.className = 'btn'; copy.textContent = '抄下來'; go.textContent = '鬆手';
        copy.onclick = () => { navigator.clipboard?.writeText(window.W13Door.lines().join(' / ')).then(() => { copy.textContent = '抄好了'; }, () => { }); };
        go.onclick = () => { S()?.thud(); renderNode('end_rinbaku'); };
        row.append(copy, go); note.append(row); try { localStorage.setItem('ward13_door', '1'); } catch { }
        go.scrollIntoView({ block: 'nearest' }); later(900, () => window.W13Door.play());
    });
}
function rollCall(endingKey) {
    const scene = narrativeSceneVersion, still = () => scene === narrativeSceneVersion;
    choicesContainer.innerHTML = '';
    advancePromptEl?.classList.add('hidden');
    choicesContainer.classList.remove('hidden');
    choicesContainer.classList.add('active', 'roll-call');
    const rows = SCORE_KEYS.map(key => {
        const btn = document.createElement('button');
        btn.className = 'choice-btn';
        btn.textContent = CAST[key.slice(4)].name;
        btn.onclick = () => {
            rows.forEach(([, b]) => { b.disabled = true; });
            const real = rows.find(([k]) => k === endingKey)[1], wrong = key !== endingKey;
            btn.classList.add('picked');
            window.W13Sound?.scratch();
            if (wrong) setTimeout(() => { if (still()) { btn.classList.add('crossed'); window.W13Sound?.scratch(); } }, 900);
            setTimeout(() => { if (still()) { real.classList.add('circled'); window.W13Sound?.scratch(); } }, wrong ? 1700 : 500);
            setTimeout(() => {
                if (!still()) return;
                choicesContainer.classList.add('hidden');
                choicesContainer.classList.remove('active', 'roll-call');
                renderNode(ENDINGS[endingKey].startNode);
            }, wrong ? 3300 : 2100);
        };
        choicesContainer.appendChild(btn);
        return [key, btn];
    });
    if (textContainer) requestAnimationFrame(() => { textContainer.scrollTop = textContainer.scrollHeight; });
}
function setPrompt(text) {
    if (!advancePromptEl) return;
    advancePromptEl.querySelector('span').textContent = text;
    advancePromptEl.classList.remove('hidden');
}
function scheduleAdvance() {
    clearTimeout(autoPlayInterval);
    if (skipMode) {
        if (sceneRead) autoPlayInterval = setTimeout(advanceStory, 16);
        else { skipMode = false; updateSkipButton(); }
    } else if (autoPlay) autoPlayInterval = setTimeout(advanceStory, autoWait());
}
function updateSkipButton() { document.getElementById('btn-skip')?.classList.toggle('active', skipMode || skipAfter); }
function toggleSkip() {
    if (skipAfter) { skipAfter = false; updateSkipButton(); return; }
    if (window.W13Aside?.held(gameState.currentNode)) { showSlip('這一段，不能跳過。'); return; }
    if (!hasFinishedOnce()) { showSlip('先聽她們說完一次。'); return; }
    if (!skipMode && window.W13Held?.skip()) return;
    if (!skipMode && !sceneRead) { showSlip('這一段，你還沒有讀過。'); return; }
    skipMode = !skipMode;
    updateSkipButton();
    if (skipMode) { if (isTyping) completeText(); scheduleAdvance(); }
}
function triggerMishearing() {
    currentTextEl.querySelectorAll('.now .mishear:not(.heard)').forEach(el => {
        el.classList.add('heard');
        setTimeout(() => { if (el.isConnected) { el.textContent = '「' + el.dataset.heard + '」'; el.classList.add('wrong'); window.W13Sound?.scratch(); } }, 900);
    });
}
const FOOTAGE_READY = [];
const FOOTAGE = { p1_6: '01_wall.mp4', p3_2: '02_blackcards.mp4', p4_1: '03_mask.mp4', end_mizore_4: '04_pillow.mp4', end_yura_6: '05_mirror.mp4' };
function playFootage(nodeId) {
    document.querySelector('.footage')?.remove();
    const file = FOOTAGE[nodeId];
    if (!file || !FOOTAGE_READY.includes(file)) return;
    const video = document.createElement('video');
    video.className = 'footage';
    Object.assign(video, { src: `assets/footage/${file}`, autoplay: true, loop: true, muted: true, playsInline: true });
    gameplayScreen.insertBefore(video, gameplayStageEl);
}
function isStreamerMode() { return localStorage.getItem('ward13_streamer') === '1'; }
localStorage.removeItem('ward13_calm');
document.documentElement.classList.toggle('streamer', isStreamerMode());
function coverLines(html) {
    return html.split('\n').map(line => line.includes('▓') ? line.replace('▓', '').replace(/<[^>]*>|[^<]+/g, x => x[0] === '<' ? x : `<span class='sd'>${x}</span>`) : line).join('\n');
}

function announceHospital(nodeId) {
    const news = { p2_2: '醫院網站的公告變多了。有一張海報被撕走了。', p3_hina: '醫院網站多了一位醫師。沒有照片。', diagnosis: '醫院網站上，有人在寫妳的護理紀錄。' }[nodeId];
    if (!news) return;
    setTimeout(() => { if (gameState.currentNode === nodeId) showSlip(`${news}　<a href="arg/${nodeId === 'p3_hina' ? 'doctors' : nodeId === 'diagnosis' ? 'records' : 'news'}.html" target="_blank" rel="noopener">去看</a>`); }, nodeId === 'p2_2' ? 16000 : 1200);
}
function playSceneShock(nodeId) {
    window.W13Scares?.stop();
    window.W13Real?.scene(nodeId);
    gameplayScreen.dataset.phase = story[nodeId]?.phase || '';
    gameplayScreen.classList.toggle('calm', nodeId === 'p2_stairs');
    playFootage(nodeId);
    const sound = window.W13Sound;
    const node = story[nodeId];
    const bed = /^(white_door|p2_stairs)/.test(nodeId) ? '' : nodeId === 'end_rinbaku_9' ? 'dawn' : { 'phase-1': 'dusk', 'phase-2': 'red', 'phase-3': 'mania', 'phase-4': 'cold' }[node.phase];
    if (bed) sound?.bed(bed); else sound?.hush();
    gameplayScreen.style.setProperty('--near', String(1 + Math.min(gameState.history.length, 60) * 0.006));
    window.W13Timed?.remind(nodeId);
    if (skipMode) return;
    if (nodeId === 'p3_3' || nodeId === 'end_rinbaku_8') sound?.cut();
    if (nodeId === 'p4_1' || nodeId === 'end_yoi_5') sound?.heartbeat(nodeId === 'p4_1' ? 760 : 2200);
    else sound?.heartbeat(0);
    announceHospital(nodeId);
    if (nodeId === 'p1_4' || nodeId === 'p2_3' || nodeId === 'end_mizore_3') setTimeout(() => { if (gameState.currentNode === nodeId) sound?.cicada(); }, 700);
    const todo = window.W13Pace?.decide(nodeId, window.W13Scares?.own(nodeId), sceneRead) || '';
    if (todo === 'game') { if (window.W13Feel?.scene(nodeId) || window.W13Timed?.scene(nodeId)) return; }
    if (todo === 'own' || todo === 'tee') { window.W13Scares?.scene(nodeId); return; }
    if (todo === 'ear') { setTimeout(() => earScare(nodeId), 2600 + Math.random() * 5000); return; }
    if (!todo) quietWrongness(nodeId, node);
}
const WORD_SCARES = { p4_1: '不要', end_roro_2: '嗯', end_yura_2: '都是妳的錯', end_ekuro_5: '很好喔' };
const EAR_SCARES = { p1_3: 'cicada', end_mizore_3b: 'breath', end_zetsu_3: 'tear', end_ekuro_2: 'squelch' };
function scareBlocked(nodeId) { return gameState.currentNode !== nodeId || !gameplayScreen.classList.contains('active') || !logOverlay.classList.contains('hidden') || document.querySelector('.face-scare, .interlude, .word-scare, .sc'); }
function wordScare(nodeId) {
    if (scareBlocked(nodeId)) return;
    window.W13Scares?.mark('o:word');
    const word = WORD_SCARES[nodeId];
    const sound = window.W13Sound;
    const el = document.createElement('div');
    el.className = 'word-scare';
    el.setAttribute('aria-hidden', 'true');
    const box = textContainer.getBoundingClientRect();
    const host = gameplayScreen.getBoundingClientRect();
    const column = document.createElement('p');
    column.className = 'word-column';
    column.style.cssText = `left:${box.left - host.left}px;top:${box.top - host.top}px;width:${box.width}px;height:${box.height}px`;
    column.textContent = `${word}　`.repeat(Math.ceil(box.width * box.height / (word.length + 1) / 500));
    el.appendChild(column);
    gameplayScreen.appendChild(el);
    sound?.cut();
    const late = Math.random() ** 1.5 * 1200 - 900;
    setTimeout(() => {
        const wall = document.createElement('p');
        wall.className = 'word-wall';
        wall.textContent = word.repeat(Math.ceil(1400 / word.length));
        el.appendChild(wall);
        sound?.scream();
        sound?.crunch();
        navigator.vibrate?.([60, 30, 60, 30, 200]);
    }, 1150 + late);
    setTimeout(() => { el.innerHTML = `<p class="word-last">${word}</p>`; sound?.cut(); }, 2050 + late);
    setTimeout(() => el.remove(), 3300 + late);
}
const THOUGHTS = {
    p3_4: { lines: ['殺了我', '好想死', '「妳憑什麼想死？」', '好想逃', '「不知足」', '不能死'], turn: '不能死', last: '不能死，死了會給人添麻煩。' }
};
function thoughtFlood(nodeId, set = THOUGHTS[nodeId]) {
    if (!set || scareBlocked(nodeId)) return;
    window.W13Scares?.mark('o:flood');
    const sound = window.W13Sound;
    const small = window.innerWidth < 860;
    const total = small ? 46 : 80;
    const el = document.createElement('div');
    el.className = 'word-scare thoughts';
    el.setAttribute('aria-hidden', 'true');
    gameplayScreen.appendChild(el);
    let n = 0;
    const gone = () => { if (gameState.currentNode === nodeId && gameplayScreen.classList.contains('active')) return false; el.remove(); return true; };
    const add = () => {
        if (gone()) return;
        const line = document.createElement('p');
        line.textContent = set.lines[n % set.lines.length];
        const size = (small ? 20 : 26) + Math.random() * (small ? 16 : 30) + n * (small ? 0.4 : 0.6);
        window.W13Scrawl?.(line, 0.42);
        line.style.cssText = `left:${Math.random() * 100}%;translate:-50% 0;top:${Math.random() * 98 - 3}%;font-size:${size}px;--rot:${Math.random() * 16 - 8}deg`;
        el.appendChild(line);
        if (n % 9 === 0) sound?.breath();
        else if (n % 4 === 0) sound?.tap();
        n += 1;
        if (n < total) setTimeout(add, Math.max(12, 330 * 0.84 ** n));
        else setTimeout(() => {
            if (gone()) return;
            el.classList.add('turned');
            el.querySelectorAll('p').forEach(p => { p.textContent = set.turn; delete p.dataset.scrawl; window.W13Scrawl?.(p, 0.42); });
            sound?.scream();
            navigator.vibrate?.([80, 30, 240]);
            setTimeout(() => { if (gone()) return; sound?.cut(); el.className = 'word-scare'; el.innerHTML = `<p class="word-last">${set.last}</p>`; setTimeout(() => el.remove(), 2600); }, 900);
        }, 60 + Math.random() * 400);
    };
    add();
}
function earScare(nodeId) {
    if (scareBlocked(nodeId)) return;
    window.W13Scares?.mark('o:ear');
    const sound = window.W13Sound;
    const kind = EAR_SCARES[nodeId];
    sound?.cut();
    const wait = 200 + Math.random() * 3200;
    if (kind === 'cicada') { setTimeout(() => { if (gameState.currentNode === nodeId) sound?.cicada(); }, wait); return; }
    [0, 1000 + Math.random() * 900, 1900 + Math.random() * 1500, 3600 + Math.random() * 2600].map(at => at + wait).forEach((at, i) => setTimeout(() => { if (gameState.currentNode === nodeId) { sound?.[kind]?.(); if (i === 3) sound?.thud(); } }, at));
}
const TRAPS = {
    p2_2: { who: 'yura', ask: '妳到底能幹嘛？', clock: true,
        options: ['對不起', '我知道錯了', '我會改', '我沒有', '不是那樣', '我有在聽', '你不要生氣', '我可以解釋', '是我不好', '我會努力', '我沒有在哭', '我不敢了', '你說的對', '（不說話）'],
        replies: ['找藉口。', '不回話是不是？', '妳這是什麼態度？', '大聲一點。', '再說一次。', '哭什麼哭？', '不知足。', '妳憑什麼想死？', '家裡的貓都比妳有用。', '說啊，怎麼不說了？', '我在跟妳講話！', '妳這輩子就這樣了。'], end: '都是我的錯' },
    p4_2: { who: 'sai', ask: '請選擇您同意的方式。',
        options: ['同意', '我同意', '非常同意', '自願同意', '沒有意見', '隨便', '好', '嗯', '不要', '我不要', '等一下', '謝謝'],
        replies: ['已登錄：同意。', '「不要」已登錄為：同意。', '沉默已登錄為：同意。', '眨眼已登錄為：同意。', '發抖已登錄為：同意。', '感謝您的配合。', '您剛才也同意了。', '您上次也同意了。'], end: '同意' },
    end_rinbaku_cage: { who: null, ask: '「妳需要我，對吧？」',
        options: ['嗯', '需要', '很需要', '只需要妳', '我想出去', '門可以開嗎', '明天呢', '謝謝妳'],
        replies: ['「太好了。」', '「再說一次好不好？」', '「等妳好一點喔。」', '「今天風大。」', '「我也是。」', '「妳剛剛是不是停了一下？」'], end: '嗯' }
};
function trapChoices(nodeId, done) {
    const trap = TRAPS[nodeId];
    window.W13Scares?.mark('o:wall');
    const sound = window.W13Sound;
    const el = document.createElement('div');
    el.className = `interlude trap${trap.who ? '' : ' trap-soft'}`;
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.innerHTML = `<div class="trap-ask">${trap.clock ? '<time>00:00:00</time>' : ''}<p aria-live="assertive">${trap.ask}</p></div>`;
    const ask = el.querySelector('p');
    const small = window.innerWidth < 860;
    const limit = small ? 34 : 64;
    let clicks = 0;
    let over = false;
    const spawn = (n, size) => {
        for (let i = 0; i < n && el.querySelectorAll('button').length < limit; i++) {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'trap-choice';
            b.textContent = trap.options[Math.floor(Math.random() * trap.options.length)];
            let x, y;
            do { x = Math.random() * (small ? 64 : 84) + 1; y = Math.random() * 88 + 2; } while (y > 34 && y < 58 && (small || x > 18 && x < 74));
            b.style.cssText = `left:${x}%;top:${y}%;--rot:${Math.random() * 14 - 7}deg;font-size:${size + Math.random() * 10}px`;
            el.appendChild(b);
        }
    };
    const finish = () => {
        if (over) return;
        over = true;
        clearInterval(clock);
        clearInterval(crowd);
        sound?.heartbeat(0);
        if (!el.isConnected) return;
        el.querySelectorAll('button').forEach(b => { b.textContent = trap.end; b.disabled = true; });
        setTimeout(() => {
            sound?.cut();
            el.classList.add('trap-dark');
            setTimeout(() => {
                el.remove();
                setTimeout(done, trap.who ? faceScare(trap.who) : 0);
            }, trap.who ? 350 + Math.random() ** 1.4 * 3000 : 700);
        }, 1500);
    };
    el.addEventListener('click', event => {
        event.stopPropagation();
        const b = event.target.closest('.trap-choice');
        if (!b || over) return;
        clicks += 1;
        b.remove();
        el.querySelector('.trap-choice')?.focus({ preventScroll: true });
        ask.textContent = trap.replies[Math.floor(Math.random() * trap.replies.length)];
        ask.style.setProperty('--grow', String(1 + clicks * 0.07));
        if (trap.who) { sound?.thud(); navigator.vibrate?.(50); spawn(small ? 4 : 7, 15 + clicks); } else { sound?.breath(); spawn(3, 15); }
        if (clicks >= 9) finish();
    });
    let seconds = 0;
    const clock = setInterval(() => { seconds += 97; const time = el.querySelector('time'); if (time) time.textContent = [3600, 60, 1].map((d, i) => String(Math.floor(seconds / d) % (i ? 60 : 99)).padStart(2, '0')).join(':'); if (seconds >= 10800) finish(); }, 180);
    const crowd = setInterval(() => spawn(trap.who ? 2 : 1, 15), 900);
    gameplayScreen.appendChild(el);
    spawn(3, 18);
    if (trap.who) sound?.heartbeat(700);
    el.querySelector('button')?.focus({ preventScroll: true });
}
function faceScare(who, kind = '', now) {
    if (!gameplayScreen.classList.contains('active') || document.querySelector('.face-scare, .interlude')) return 0;
    if (window.W13Pace && !W13Pace.gore()) return window.W13Scares.hit(who === 'akiba_mai_lost' ? 'akiba_mai' : who);
    return window.W13Face.run(who === 'akiba_mai_lost' ? 'akiba_mai' : who, kind, gameplayScreen, now);
}
function flashWrong(nodeId, delay) {
    setTimeout(() => {
        const img = document.getElementById('character-portrait-img');
        const who = document.getElementById('character-stage')?.dataset.char;
        if (gameState.currentNode !== nodeId || !img || !CAST[who]) return;
        const usual = img.src;
        const wrong = new Image();
        wrong.src = portraitSrc(who === 'rinbaku' || Math.random() < 0.25 ? 'akiba_mai' : who, 'corrupted');
        wrong.decode().then(() => {
            if (gameState.currentNode !== nodeId) return;
            img.src = wrong.src;
            window.W13Scares?.mark('o:flash');
            window.W13Sound?.glitch?.();
            setTimeout(() => { if (img.src === wrong.src) img.src = usual; }, 240);
        }).catch(() => {});
    }, delay);
}
function quietWrongness(nodeId, node) {
    if (node.phase === 'phase-1' && !isArchivePolluted()) return;
    const dice = Math.random();
    const id = document.getElementById('character-stage')?.dataset.char;
    if (dice < 0.01 && CAST[id] && node.phase !== 'phase-1') flashWrong(nodeId, 2500 + Math.random() * 4000);
    else if (dice < 0.08 + 0.03 * (window.W13Pace?.week?.() || 0)) setTimeout(() => { if (gameState.currentNode === nodeId) window.W13Sound?.breath(); }, 3000 + Math.random() * 5000);
}
const WET = { p1_4: 'crunch', p2_2: 'chew', p2_4: 'squelch', p3_2: 'snip', p4_1: 'squelch', end_mizore_3: 'squelch', end_mizore_3b: 'breath', end_yura_3: 'staple', end_yura_4: 'squelch', end_yura_6: 'tear', end_roro_2: 'breath', end_roro_5: 'snip', end_zetsu_3: 'tear', end_ekuro_2: 'breath', end_ekuro_4: 'crunch', end_ekuro_5: 'squelch', end_mahiru_4: 'staple', end_mahiru_5: 'squelch', end_sai_2: 'snip', end_sai_2b: 'squelch', end_sai_4: 'flies', end_yoi_2: 'squelch', end_yoi_3: 'squelch', end_hina_3: 'breath', end_rinbaku_5: 'retch', end_rinbaku_cage_4: 'snip' };
function beatSound() { gameplayScreen.classList.add('reading'); window.W13Scares?.subtle(); const kind = WET[gameState.currentNode]; if (kind && !skipMode) window.W13Sound?.[kind]?.(); const cue = CUES[gameState.currentNode]; if (cue && !skipMode && gored !== gameState.currentNode) { gored = gameState.currentNode; cue.forEach((c, i) => setTimeout(() => { if (gameState.currentNode !== gored) return; if (c in CAST) window.W13Voices?.say(c); else if (window.W13Voices?.gores.includes(c)) window.W13Voices.gore(c); else window.W13Sound?.[c]?.(); }, 900 + i * 2600)); } }
let gored = '';
const CUES = {
    p1_4: ['cicada'], p2_3: ['bowl'], p2_4: ['zetsu'], p3_hina: ['zetsu'], p4_2: ['cicada'], p4_waiting: ['ekuro'],
    end_mizore_3: ['bowl', 'cicada'], end_mizore_4: ['cicada'], end_yura_3: ['grind'], end_yura_6: ['peel'], end_yura_method: ['peel'], end_roro_4: ['roro'], end_zetsu_choice_a: ['zetsu'], end_zetsu_choice_b: ['zetsu'],
    end_ekuro_2: ['ekuro'], end_ekuro_4: ['gurgle'], end_ekuro_5: ['needle'], end_mahiru_4: ['bulb'], end_mahiru_5: ['peel'], end_sai_2: ['gurgle'], end_sai_3: ['zap'], end_yoi_3: ['ring'], end_yoi_4: ['yoi'], end_rinbaku_4: ['gurgle']
};

// 轉了方向、字變大了，也要停在最後一句
if (textContainer && window.ResizeObserver) { let tall = 0; new ResizeObserver(() => { const h = textContainer.clientHeight, w = textContainer.clientWidth, now = h * 1e4 + w; if (now === tall) return; tall = now; if (gameplayScreen.classList.contains('active') && beatNodes.length) requestAnimationFrame(() => { textContainer.scrollTop = textContainer.scrollHeight; }); }).observe(textContainer); }
gameplayScreen?.addEventListener('scroll', () => { if (gameplayScreen.scrollTop || gameplayScreen.scrollLeft) gameplayScreen.scrollTo(0, 0); });
function updatePhase(phase) {
    const currentFilter = document.body.style.filter;
    document.body.className = phase || '';
    document.body.style.filter = currentFilter;
    if (['phase-2', 'phase-3', 'phase-4'].includes(phase)) localStorage.setItem('ward13_polluted', '1');
    const id = gameState.currentNode;
    phaseIndicator.textContent = id.startsWith('end_') ? '病歷的背面' : ({ 'phase-1': '一　黃昏', 'phase-2': '二　紅', 'phase-3': '三　燃燒', 'phase-4': '四　冷' }[phase] || '');
}


function splitBeats(html) {
    const tokens = html.split(/(<[^>]*>|\n{2,})/).filter(Boolean);
    const paras = [];
    let open = [], buffer = '';
    const flush = () => { if (buffer.replace(/<[^>]*>/g, '').trim()) paras.push(buffer + open.slice().reverse().map(tag => `</${tag.match(/<(\w+)/)[1]}>`).join('')); buffer = open.join(''); };
    tokens.forEach(token => {
        if (/^\n{2,}$/.test(token)) { flush(); return; }
        if (/^<\//.test(token)) open.pop(); else if (/^<(?!br)/.test(token)) open.push(token);
        buffer += token;
    });
    flush();
    const out = [];
    let group = [], size = 0;
    paras.forEach(p => {
        const n = p.replace(/<[^>]*>/g, '').length;
        if (group.length && size + n > 90) { out.push(group); group = []; size = 0; }
        group.push(p); size += n;
    });
    if (group.length) out.push(group);
    return out;
}
const NAME_RULES = [['mizore', '空木和歌|和歌'], ['yura', '各務珠希|珠希'], ['roro', '波多野史季|小史季|史季'], ['zetsu', '赤羽花火|花火'], ['ekuro', '綿貫小春|小春'], ['mahiru', '晝間琥珀|琥珀'], ['sai', '氷室仁那'], ['yoi', '湊依織|(?<!春)依織'], ['hina', '鳥飼瑠璃|瑠璃'], ['rinbaku', '戶成結衣|(?<!束)結衣(?![帶衣])']];
const NAME_REGEX = new RegExp(NAME_RULES.map(([, r]) => `(${r})`).join('|'), 'g');
function colourNames(html) {
    return html.split(/(<[^>]*>)/).map(part => part.startsWith('<') ? part : part.replace(NAME_REGEX, (m, ...g) => {
        const i = g.slice(0, NAME_RULES.length).findIndex(Boolean);
        return i < 0 ? m : `<b class="who" style="--who:${CAST[NAME_RULES[i][0]].color}">${m}</b>`;
    })).join('');
}
let beatDone = null;
let beatNodes = [];
let parasShown = 0;
function typeText(text, callback) {
    clearInterval(typingInterval);
    clearTimeout(autoPlayInterval);
    currentTextEl.innerHTML = '';
    beats = splitBeats(text);
    parasShown = 0;
    beatDone = callback;
    if (skipMode && sceneRead) { while (beats.length > 1) showBeat(true); }
    showBeat(skipMode && sceneRead);
}
// 唸到那一段的那個地方，響一次：段落, 聲音, 唸到幾成
const TAPES = {
    p1_5: [[12, 'wall', 0.3]], p3_rehearsal: [[1, 'syrup', 0.4]], p4_1: [[7, 'eggs', 0.1]], end_mizore_2b: [[5, 'gulp', 0.6]], end_sai_2: [[8, 'swarm', 0.35]], end_sai_4: [[3, 'fly', 0.45]], end_hina_method: [[12, 'swarm', 0.65]], end_rinbaku_4: [[1, 'apple', 0.05], [1, 'gulp', 0.6]]
};
let tapes = [], tapeNode = '';
function cueTapes(ps) {
    const id = gameState.currentNode, plan = TAPES[id]; if (tapeNode !== id) { tapes = []; tapeNode = id; } if (!plan || skipMode) return;
    const src = story[id].text.split(/\n{2,}/), bare = t => t.replace(/<[^>]*>/g, '').replace(/\s+/g, '');
    ps.forEach(p => { const own = bare(p.textContent); plan.forEach(([at, name, when]) => { if (own && bare(src[at] || '').slice(0, 14) === own.slice(0, 14)) tapes.push({ p, name, left: Math.floor(p.textContent.length * when) }); }); });
}
function runTapes(p, n) { tapes = tapes.filter(t => { if (t.p !== p) return true; t.left -= n; if (t.left > 0) return true; window.W13Sound?.[t.name]?.(); return false; }); }
function showBeat(instant = false) {
    const group = beats.shift();
    if (!group) { isTyping = false; beatDone?.(); return; }
    advancePromptEl?.classList.add('hidden');
    currentTextEl.querySelectorAll('.now').forEach(el => el.classList.remove('now'));
    beatNodes = [];
    group.forEach(html => {
        const p = document.createElement('p');
        p.className = 'now';
        p.innerHTML = colourNames(html.trim()).replace(/\n/g, '<br>');
        currentTextEl.appendChild(p);
        const walk = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
        while (walk.nextNode()) beatNodes.push({ node: walk.currentNode, full: walk.currentNode.data, p });
    });
    parasShown += group.length; cueSceneCG(); if (!instant) cueTapes([...currentTextEl.querySelectorAll('.now')]);
    if (instant) { if (!beats.length) { isTyping = false; beatDone?.(); } return; }
    if (!skipMode) window.W13Voices?.read(currentTextEl.querySelectorAll('.now').length ? [...currentTextEl.querySelectorAll('.now')].map(p => p.textContent).join('\n') : '');
    if (typeSpeed === 0) { isTyping = true; beatSound(); completeText(); return; }
    hurry = false;
    beatNodes.forEach(b => { b.node.data = ''; b.p.hidden = true; });
    isTyping = true;
    beatSound();
    let at = 0;
    let n = 0;
    const tick = () => {
        if (window.W13Pace?.held()) { typingInterval = setTimeout(tick, 80); return; }
        const b = beatNodes[at];
        if (!b) { completeText(); return; }
        b.p.hidden = false;
        const was = n;
        n += Math.max(1, Math.round(12 / typeSpeed)) * (hurry ? 3 : 1);
        b.node.data = b.full.slice(0, n);
        if (tapes.length) runTapes(b.p, Math.min(n, b.full.length) - was);
        const rest = hurry ? 0 : breathAfter(b.full, n);
        if (n >= b.full.length) { at += 1; n = 0; }
        textContainer.scrollTop = textContainer.scrollHeight;
        typingInterval = setTimeout(tick, Math.max(12, typeSpeed) + rest);
    };
    typingInterval = setTimeout(tick, Math.max(12, typeSpeed));
}

function breathAfter(text, n) {
    const c = text[n - 1], next = text[n];
    if (c === '…' || c === '—') return typeSpeed * 4;
    if (next && /[。！？!?.…」』”’"）)]/.test(next)) return 0;
    if (/[。！？!?]/.test(c) || c === '.' && (!next || /\s/.test(next)) || /[」』”’]/.test(c) && /[。！？!?.]/.test(text[n - 2] || '')) return Math.min(420, typeSpeed * 8);
    if (/[，、；：]/.test(c) || /[,;:]/.test(c) && /\s/.test(next || '')) return typeSpeed * 2;
    return 0;
}
const HOLD_STILL = new Set(['p1_4', 'end_yura_3', 'end_yura_6', 'end_mizore_3', 'end_roro_3', 'end_rinbaku_cage_5', 'white_door']);
let hurry = false;
function rushText() {
    if (window.W13Aside?.held(gameState.currentNode)) return;
    if (hasFinishedOnce() || sceneRead || hurry && !HOLD_STILL.has(gameState.currentNode)) completeText();
    else hurry = true;
}
function autoWait() {
    const text = [...currentTextEl.querySelectorAll('.now')].map(p => p.textContent).join(''), n = text.length / (/[\u3040-\u9fff]/.test(text) ? 1 : 2.2);
    return autoPlayDelay * Math.min(2, .5 + n / 90) + (typeSpeed === 0 || hurry ? n * 25 : 0);
}
function completeText() {
    clearInterval(typingInterval);
    isTyping = false;
    gameplayScreen.classList.remove('reading');
    beatNodes.forEach(b => { b.node.data = b.full; b.p.hidden = false; });
    if (tapes.length && !skipMode) window.W13Sound?.[tapes[0].name]?.(); tapes = [];
    textContainer.scrollTop = textContainer.scrollHeight;
    triggerMishearing();
    if (beats.length) { setPrompt('繼續'); scheduleAdvance(); }
    else beatDone?.();
}

function advanceStory() {
    clearTimeout(autoPlayInterval);
    if (gameState.atPatientRegistration) {
        gameState.atPatientRegistration = false;
        gameState.atEnding = true;
        if (window.W13Eleventh?.due()) { window.W13Eleventh.write(showTitleScreen); return; }
        showTitleScreen();
        return;
    }
    if (beats.length) { showBeat(); return; }
    if (gameState.atEnding) {
        if (gameState.currentNode === ENDINGS.end_rinbaku_good_mother.finalNode) { if (window.W13Curtain) window.W13Curtain.play(showPatientRegistrationScene); else showPatientRegistrationScene(); return; }
        showTitleScreen();
        return;
    }
    const node = story[gameState.currentNode];
    if (/^white_door/.test(gameState.currentNode) || !node || node.choices || choicesContainer.classList.contains('active') || node.adjudicate) return;
    if (window.W13Scares?.owed(gameState.currentNode)) return;
    if (node.next) renderNode(node.next);
}

function keepSaid(choice) {
    try { const all = JSON.parse(localStorage.getItem('ward13_said') || '[]').filter(x => x.t !== choice.text); all.push({ t: choice.text, h: choice.odd ? 1 : 0 }); localStorage.setItem('ward13_said', JSON.stringify(all.slice(-120))); } catch { }
}
function showChoices(choices) {
    setTimeout(() => window.W13Stay?.cover(choices), 700);
    choicesContainer.innerHTML = '';
    advancePromptEl?.classList.add('hidden');
    choicesContainer.classList.remove('hidden', 'roll-call', 'uneasy');
    choicesContainer.classList.add('active');
    if (textContainer) {
        requestAnimationFrame(() => {
            textContainer.scrollTop = textContainer.scrollHeight;
        });
    }

    clearTimeout(choiceHauntTimer);
    choiceSpoken = false;
    choiceHauntTimer = setTimeout(() => {
        if (choiceSpoken || cornerBusy() || cornerQuiet() || document.querySelector('.ping, .sc, .interlude, .ward-error.visible')) return;
        choiceSpoken = true;
        gameState.socialMemory = gameState.socialMemory || createSocialMemory();
        gameState.socialMemory.hesitations += 1;
        const rivals = getInterfaceRivals();
        const speaker = INTERFACE_HAUNTS[rivals[0]];
        const interruption = INTERFACE_HAUNTS[rivals[1]];
        if (!speaker || !choicesContainer.classList.contains('active')) return;
        const waitLine = pickHauntLine(speaker, 'waitTexts', gameState.socialMemory.hesitations);
        const rebuttal = interruption
            ? `${interruption.sig}：${pickHauntLine(interruption, 'rivalTexts', gameState.socialMemory.choices)}`
            : '';
        showInterfaceHaunt(speaker, waitLine, rebuttal);
        if (gameState.socialMemory.hesitations === 2) {
            setTimeout(() => showWardError({
                title: `${speaker.sig}想替你回答。`,
                detail: '你仍然可以自己選。'
            }), 900);
        }
    }, 26000);

    choices.forEach(choice => {
        const btn = document.createElement('button');
        btn.classList.add('choice-btn');
        if (choice.odd) { btn.classList.add('odd'); choicesContainer.classList.add('uneasy'); }
        btn.textContent = choice.text;
        const picks = JSON.parse(localStorage.getItem('ward13_picks') || '{}');
        if (picks[gameState.currentNode]?.includes(choice.next + choice.text.slice(0, 6))) { const old = document.createElement('small'); old.textContent = '你選過這個'; btn.appendChild(old); }
        if (choice.requires) {
            const unlocked = getUnlockedEndings();
            const available = choice.requires === 'all_bad'
                ? REQUIRED_BAD_ENDINGS.filter(key => unlocked[key]).length >= WHITE_DOOR_FRAGMENT_THRESHOLD
                : choice.requires === 'good_mother'
                    ? !!unlocked.end_rinbaku_good_mother
                    : true;
            if (!available) {
                btn.textContent = '（還不行）' + choice.text;
                btn.classList.add('locked');
                btn.disabled = true;
                choicesContainer.appendChild(btn);
                return;
            }
        }
        btn.onclick = () => {
            clearTimeout(choiceHauntTimer);
            const picks = JSON.parse(localStorage.getItem('ward13_picks') || '{}');
            const key = choice.next + choice.text.slice(0, 6);
            const list = picks[gameState.currentNode] || (picks[gameState.currentNode] = []);
            if (!list.includes(key)) { list.push(key); localStorage.setItem('ward13_picks', JSON.stringify(picks)); }
            applyChoiceEffects(choice);
            const leadKey = getDominantChoiceEffect(choice);
            rememberChoice(gameState.currentNode, choice, leadKey);
            const said = gameState.history[gameState.history.length - 1];
            if (said) said.pick = choice.text;
            keepSaid(choice);
            const livingReaction = leadKey && !cornerBusy() && !cornerQuiet() && !cornerQuiet(choice.next) ? buildLivingReaction(leadKey) : null;
            const baseEcho = choice.echo && choice.echo.trim() ? choice.echo : '';
            gameState.pendingEcho = baseEcho;
            choicesContainer.classList.add('hidden');
            choicesContainer.classList.remove('active');
            const from = gameState.currentNode, held = gameState;
            const go = () => {
                if (gameState !== held) return;
                renderNode(choice.next);
                if (livingReaction) {
                    setTimeout(() => {
                        showInterfaceHaunt(livingReaction.haunt, livingReaction.text, livingReaction.rebuttal);
                    }, 900);
                }
            };
            if (TRAPS[from] && !choice.odd && !skipAfter) trapChoices(from, go); else go();
        };
        choicesContainer.appendChild(btn);
    });
}

function toggleAuto() {
    autoPlay = !autoPlay;
    if (btnAuto) btnAuto.classList.toggle('active', autoPlay);
    if (autoPlay && !isTyping && !choicesContainer.classList.contains('active')) {
        advanceStory();
    }
    if (!autoPlay) {
        clearTimeout(autoPlayInterval);
    }
}


let logFilter = 'all';
function toggleLog() {
    const open = logOverlay.classList.contains('hidden');
    logOverlay.classList.toggle('hidden', !open);
    if (!open) return;
    clearTimeout(autoPlayInterval);
    if (isTyping) completeText();
    logFilter = 'all';
    renderLog();
    logContent.focus({ preventScroll: true });
}
const CHART = window.W13_CHART || {};
const SLIPS = {
    start: ['floor_13_omitted', '十二樓上面是十四樓。她每天說的「頂樓」，不在樓層表上。'],
    p1_2: ['alias_utsugi', '「空木和歌」：以患者本人的聲音回應。'],
    p1_3: ['cicada_channel', '蟬鳴。來源不是窗外。查無蟲體。'],
    p1_4: ['photo_subjects_identical', '每一張照片裡的人，都是同一個。'],
    p1_5: ['record_case_00', '編號 00。轉往何處：未填。觀察區：13。'],
    p2_1: ['trauma_conditional_love', '無條件的關心：不提供。'],
    p2_2: ['trauma_firstborn', '長女。投入成本過高，回收不如預期。'],
    p2_3: ['trauma_panic', '警報同時響太多次。改記為：個性問題。'],
    p2_4: ['trauma_dissociation', '沒有喊痛＝不痛。'],
    p3_1: ['trauma_many_tabs', '家屬意見：想太多，不夠努力。'],
    p3_2: ['seagull_marker', '「我不是那個角色。」這句台詞，不是她的。'],
    p3_hina: ['trauma_compensation_collateral', '00:13　傷害賠償金　改列：家庭流動資產。'],
    p3_3: ['trauma_body_evidence', '她留下來的證據，欄位名稱是「自願」。'],
    p3_4: ['terminal_patient_zero', '來訪者與病患，是同一筆資料。'],
    p4_1: ['trauma_testimony_overwritten', '不能動。登錄為：沒有反抗。'],
    p4_2: ['staff_override', '職員 041：出院手續，停止。'],
    p4_3: ['final_open_door', '關上這份紀錄的權限在病患手上。沒有人告訴她。'],
    diagnosis: ['terminal_not_discharged', '出院紀錄：無。觀察：持續中。'],
    end_yura: ['beautiful_note', '真華美啊'],
    end_roro: ['maintenance_crt_w13', '電源已拆除。每天 05:13 仍會亮。'],
    end_sai: ['date_0715', '05:13　重新同步。上一次的她，還留著。']
};
function addHospitalTraces(row, tools, main, entry, revealed) {
    const open = (kind, text) => {
        const same = row.dataset.open === kind;
        logContent.querySelectorAll('[data-open]').forEach(r => { r.removeAttribute('data-open'); r.querySelector('.log-paper')?.remove(); });
        if (same) return;
        row.dataset.open = kind;
        const paper = document.createElement('p');
        paper.className = 'log-paper';
        paper.textContent = text;
        main.querySelector('.log-head').after(paper);
        window.W13Sound?.scratch();
    };
    const add = (kind, label, text) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `log-${kind}`;
        b.textContent = label;
        b.onclick = event => { event.stopPropagation(); open(kind, text); };
        tools.appendChild(b);
    };
    const slip = SLIPS[entry.node];
    if (slip && getArgProgress().has(slip[0])) add('slip', '便條', slip[1]);
    if (revealed && CHART[entry.node]) add('ghost', '病歷', CHART[entry.node]);
}
const TAMPER = ['（這段對話發生時，病房裡只有一個人。）', '（病患當時沒有出聲。）', '（牆上的時鐘沒有走。）'];
function renderLog() {
    const history = gameState.history || [];
    const speakers = [...new Set(history.map(e => e.who).filter(id => id && CAST[id] && id !== 'akiba_mai'))];
    const tabs = document.getElementById('log-tabs');
    tabs.innerHTML = '';
    const tab = (key, label, color) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = label;
        b.setAttribute('aria-pressed', String(logFilter === key));
        if (color) b.style.setProperty('--char', color);
        b.onclick = () => { logFilter = key; renderLog(); };
        tabs.appendChild(b);
    };
    tab('all', '全部');
    if (history.some(e => e.pick)) tab('picks', '我選過的');
    speakers.forEach(id => tab(id, id === 'akiba_mai_lost' ? '＿＿＿' : CAST[id].name, CAST[id].color));
    tab('clues', '紙條');

    logContent.innerHTML = '';
    if (logFilter === 'clues') { appendResistanceAmendments(logContent); logContent.scrollTop = 0; return; }
    const polluted = isArchivePolluted();
    const revealed = polluted || history.some(e => e.node === 'p1_5');
    let place = null;
    history.forEach((entry, index) => {
        const last = index === history.length - 1;
        if (logFilter === 'picks' ? !entry.pick : logFilter !== 'all' && entry.who !== logFilter) return;
        if (entry.place && entry.place !== place) {
            place = entry.place;
            const mark = document.createElement('h3');
            mark.textContent = place;
            logContent.appendChild(mark);
        }
        const row = document.createElement('article');
        row.className = 'log-entry';
        const cast = CAST[entry.who];
        const speaks = cast && entry.who !== 'akiba_mai';
        if (speaks) row.style.setProperty('--char', cast.color);
        const shown = last ? [...currentTextEl.querySelectorAll('p')].map(p => p.innerHTML).join('\n') : colourNames(entry.text);
        const safe = shown.replace(/<a\b[^>]*>/g, '<span>').replace(/<\/a>/g, '</span>').replace(/anomaly-trigger|mishear/g, '').replace(/ (role|tabindex|data-anomaly)='[^']*'/g, '').replace(/ (role|tabindex|data-anomaly)="[^"]*"/g, '');
        const lines = safe.split(/\n+|(?:<br>)+/).filter(line => line.replace(/<[^>]*>/g, '').trim()).map(line => `<p>${line}</p>`).join('');
        row.innerHTML = `<div class="log-side">${speaks ? `<img src="${portraitSrc(entry.who, 'face')}" alt="" loading="lazy">` : ''}</div><div class="log-main"><div class="log-head">${speaks ? `<b>${entry.who === 'akiba_mai_lost' ? '＿＿＿' : cast.name}</b>` : ''}<span class="log-tools"></span></div>${logFilter === 'picks' ? '' : `<div class="log-text">${lines}</div>`}</div>`;
        const main = row.querySelector('.log-main');
        const tools = row.querySelector('.log-tools');
        if (polluted && history.length >= 4 && (index === 1 || index === history.length - 3)) main.insertAdjacentHTML('beforeend', `<span class="log-tamper-note">${TAMPER[index % TAMPER.length]}</span>`);
        if (logFilter !== 'picks' && !last) addHospitalTraces(row, tools, main, entry, revealed);
        if (entry.pick) { const pick = document.createElement('p'); pick.className = 'log-pick'; pick.textContent = entry.pick; main.appendChild(pick); }
        if (!last && entry.snap && entry.node) {
            const back = document.createElement('button');
            back.type = 'button';
            back.className = 'log-back';
            back.textContent = '回到這裡';
            back.onclick = event => {
                event.stopPropagation();
                if (back.dataset.sure !== '1') { back.dataset.sure = '1'; back.textContent = '確定嗎？她們會知道'; setTimeout(() => { back.dataset.sure = ''; back.textContent = '回到這裡'; }, 3500); return; }
                returnTo(index);
            };
            tools.prepend(back);
        }
        row.addEventListener('click', () => { const was = row.classList.contains('is-on'); logContent.querySelectorAll('.is-on').forEach(r => r.classList.remove('is-on')); row.classList.toggle('is-on', !was); });
        logContent.appendChild(row);
    });
    logContent.scrollTop = logContent.scrollHeight;
    requestAnimationFrame(() => { logContent.scrollTop = logContent.scrollHeight; });
}
function returnTo(index) {
    const entry = gameState.history[index];
    const state = JSON.parse(JSON.stringify({ currentNode: entry.node, history: gameState.history.slice(0, index), errorFlags: gameState.errorFlags || {}, pendingEcho: '', atEnding: false, atPatientRegistration: false, ...entry.snap }));
    state.history.forEach(e => { if (!e.snap) delete e.snap; });
    saveGame();
    rememberRewind(state);
    logOverlay.classList.add('hidden');
    choicesContainer.classList.add('hidden');
    choicesContainer.classList.remove('active');
    skipMode = skipAfter = false;
    updateSkipButton();
    gameState = state;
    renderNode(state.currentNode);
}


function getUnlockedEndings() {
    const data = localStorage.getItem('ward13_endings');
    return data ? JSON.parse(data) : {};
}

const NOTES = [
    ['家裡的事', '@phase-1', '她不是備用的大人', '平常說她是負擔。家裡出事的時候，又要她當大人。\n最能忍的那個人，不代表就該由她來扛。'],
    ['家裡的事', '@phase-2', '這不叫栽培', '先把一個人的自信踩碎，再怪她沒有自信。'],
    ['家裡的事', 'trauma_firstborn', '長女', '產婦人科的檔案。\n新生兒的欄位寫著：「家庭投資。回收率低於預期。」'],
    ['家裡的事', 'trauma_conditional_love', '無條件的關心', '精神科的問卷。這一題只有一個選項：\n「不提供。」'],
    ['家裡的事', 'trauma_compensation_collateral', '賠償金', '凌晨 00:13，她受傷換來的錢，被改列為「家庭流動資產」。'],
    ['那一晚', '@phase-3', '那不是同意', '因為害怕才配合，不可以事後補寫成自願。'],
    ['那一晚', '@phase-4', '她為什麼沒有逃', '不動、裝昏迷、對他笑、留下證據。\n這些都是為了活著走出來。'],
    ['那一晚', 'trauma_testimony_overwritten', '沒有反抗', '她說：「我怕他殺了我，所以不敢動。」\n家屬說明之後，紀錄改成：「合意。」'],
    ['那一晚', 'trauma_body_evidence', '她留下的證據', '她想盡辦法把證據留在自己身上。\n歸檔的時候，欄位名稱是「自願」。'],
    ['那一晚', 'trauma_dissociation', '沒有喊痛', '她的身體關掉了感覺，才撐過去。\n病歷寫：「未觀察到痛苦。」'],
    ['她的腦袋', 'alias_utsugi', '空木和歌', '病患隨身帶著的人偶。空心木頭。\n問它問題，回答的是病患自己的聲音。'],
    ['她的腦袋', 'cicada_channel', '蟬鳴', '十三樓那台螢幕，喇叭一直有蟬在叫。\n拆開來看，裡面沒有蟲。'],
    ['她的腦袋', 'trauma_panic', '警報', '太多種害怕同時響起來。\n病歷寫：「態度問題。」'],
    ['她的腦袋', 'trauma_many_tabs', '關不掉的分頁', '腦袋裡開著幾十個分頁，一個都關不掉。\n家屬說：「不夠努力。」'],
    ['她的腦袋', 'seagull_marker', '海鷗', '「我不是那個角色。」\n她一直在演別人寫的劇本。'],
    ['第十三樓', 'floor_13_omitted', '沒有十三樓', '樓層導覽從十二樓直接跳到十四樓。'],
    ['第十三樓', 'archive_13_exists', '關閉紀錄', '2013/09/13，第十三觀察區關閉。\n病患移送到哪裡：空白。'],
    ['第十三樓', 'date_0715', '05:13', '每天清晨 05:13，網站都會重新載入一次 2016/07/15。\n那一天沒有被刪掉。'],
    ['第十三樓', 'maintenance_crt_w13', '拔掉電源的螢幕', '編號 CRT-W13。電源已經拆了。\n每天 05:13 還是會亮。'],
    ['第十三樓', 'record_case_00', '編號 00', '姓名：AKIBA MAI。\n觀察區：13。沒有轉院，沒有出院。'],
    ['第十三樓', 'akiba_mai_recognized', '秋葉蒔', '醫院認得這個名字。\n它一直在等有人打對。'],
    ['第十三樓', 'staff_override', '職員 041', '有人停掉了她的出院手續，刪掉十三樓的入口，\n卻把電腦留著，一直沒有關。'],
    ['第十三樓', 'photo_subjects_identical', '舊照片', '每一張照片裡的人，都是同一個。'],
    ['第十三樓', 'beautiful_note', '真華美啊', '保管室的牆上貼滿紅字紙條，一共一百一十二張。\n每一張都寫同一句。'],
    ['第十三樓', 'terminal_patient_zero', '妳是誰', '醫院的電腦查了妳的身分。\n來訪者和病患，是同一份病歷。'],
    ['第十三樓', 'terminal_not_discharged', '出院', '她沒有出院過。\n觀察還在繼續。'],
    ['第十三樓', 'final_open_door', '門', '第十三觀察區不是一層樓。\n關上紀錄的權限，一直在病患自己手上。']
];
function appendResistanceAmendments(container) {
    const phases = new Set((gameState.history || []).map(entry => entry.phase));
    const arg = getArgProgress();
    const owned = key => key[0] === '@' ? phases.has(key.slice(1)) : arg.has(key);
    const wrap = document.createElement('div');
    wrap.className = 'notes';
    [...new Set(NOTES.map(note => note[0]))].forEach(group => {
        const mine = NOTES.filter(note => note[0] === group && owned(note[1]));
        if (!mine.length) return;
        const section = document.createElement('section');
        section.innerHTML = `<h3>${group}</h3><div class="note-grid">${mine.map(([, key, title, text]) => `<article class="note${key[0] === '@' ? ' note-pencil' : ''}"><h4>${title}</h4>${text.split('\n').map(line => `<p>${line}</p>`).join('')}</article>`).join('')}</div>`;
        wrap.appendChild(section);
        section.querySelectorAll('.note-pencil').forEach(card => { const worse = 0.28 + 0.14 * NOTES.filter(n => n[1][0] === '@').findIndex(n => n[2] === card.querySelector('h4').textContent); card.querySelectorAll('h4, p').forEach(el => window.W13Scrawl?.(el, worse)); });
    });
    const left = NOTES.filter(([, key]) => key[0] !== '@' && !owned(key)).length;
    const foot = document.createElement('p');
    foot.className = 'note-foot';
    foot.innerHTML = left ? `${wrap.children.length ? '' : '還沒有找到紙條。'}醫院裡還有 ${left} 張。<a href="arg/index.html" target="_blank" rel="noopener">去醫院找</a>` : '全部都找到了。她把它們按順序排好，壓在枕頭底下。';
    wrap.appendChild(foot);
    container.appendChild(wrap);
}

function isEndingAvailable(endingKey, unlocked) {
    const ending = ENDINGS[endingKey];
    if (!ending) return false;
    if (!ending.requires) return true;
    if (ending.requires === 'all_bad') {
        return REQUIRED_BAD_ENDINGS.filter(key => unlocked[key]).length >= WHITE_DOOR_FRAGMENT_THRESHOLD;
    }
    if (ending.requires === 'good_mother') {
        return !!unlocked.end_rinbaku_good_mother;
    }
    return true;
}

function unlockEnding(nodeId) {
    let endingKey = null;
    Object.keys(ENDINGS).forEach(key => {
        if (ENDINGS[key].finalNode === nodeId) endingKey = key;
    });

    if (endingKey) {
        const unlocked = getUnlockedEndings();
        unlocked[endingKey] = true;
        localStorage.setItem('ward13_endings', JSON.stringify(unlocked));
    }
}

function updateGalleryCards() {
    const unlocked = getUnlockedEndings();
    const progress = document.getElementById('ending-progress');
    renderCGWall();
    const grid = document.getElementById('gallery-grid');
    if (!grid) return;
    const bad = REQUIRED_BAD_ENDINGS.filter(key => unlocked[key]).length;
    if (progress) progress.textContent = `${ENDING_LIST.filter(([key]) => unlocked[key]).length} / ${ENDING_LIST.length}`;
    document.getElementById('gallery-hint').textContent = unlocked.end_rinbaku_good_mother ? '十張她寫的，一張別人寫的。最後一張還空著。'
        : bad >= 10 ? '〈給讀者的挑戰〉十份報告，每一份都有一個地方不對。這個房間裡還有誰？答案在白色的門後面。' : `寫在病歷的背面。她目前死了 ${bad} 次。`;
    grid.innerHTML = '';
    ENDING_LIST.forEach(([key, id, title], index) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'gallery-card';
        card.style.setProperty('--char', CAST[id].color);
        if (unlocked[key]) {
            const who = key === 'end_rinbaku_good_mother' ? '秋葉蒔' : CAST[id].name;
            card.innerHTML = `<img src="${portraitSrc(id, 'face')}" alt=""><strong>${title}</strong><small>${index < 10 ? '方法之' + SEAT_CN[index + 1] + '　' : ''}${who}</small>`;
            card.onclick = () => replayEnding(key);
        } else {
            card.disabled = true;
            card.innerHTML = index < 10 ? `<strong>方法之${SEAT_CN[index + 1]}</strong><small>尚未執行</small>` : '<strong>第十一張</strong><small></small>';
        }
        grid.appendChild(card);
    });
    const blank = document.createElement('div');
    blank.className = 'gallery-card blank';
    blank.innerHTML = unlocked.end_rinbaku_good_mother ? '<strong>還沒有寫</strong>' : '';
    window.W13Eleventh?.card(blank);
    grid.appendChild(blank);
    const side = document.getElementById('gallery-side'), found = sideSeen();
    side.innerHTML = '<h2>不算結局的</h2>';
    SIDE.forEach(kind => {
        const b = document.createElement('button'), got = found.includes(kind);
        b.type = 'button'; b.className = 'side-card'; b.disabled = !got;
        b.textContent = got ? INTERLUDES[kind].title : '　'; if (!got) b.setAttribute('aria-label', '還沒找到');
        b.onclick = () => showInterlude(kind, () => b.focus());
        side.appendChild(b);
    });
}

const cornerQuiet = (id = gameState.currentNode) => /^(p2_stairs|day_|aside_|white_door|diagnosis)|_method$/.test(id || '');
const cornerOwner = (id = gameState.currentNode) => (id || '').match(/^end_[a-z]+/)?.[0] || '';
const inWard = () => gameplayScreen?.dataset.phase === 'phase-4';
const sayable = text => (hasFinishedOnce() || !LATER.has(text)) && (hasFinishedOnce() || inWard() || !WARD_ONLY.has(text));
function getInterfaceRivals() {
    const own = cornerOwner(); if (own) return [own];
    const met = getMet(), all = rankInterfaceRivals(), known = all.filter(k => met.has(k.slice(4)));
    return known.length ? known : ['end_rinbaku'];
}
function rankInterfaceRivals() {
    const scores = gameState.scores || createInitialScores();
    const ranked = [...SCORE_KEYS].sort((a, b) => (scores[b] || 0) - (scores[a] || 0));
    const hasPreference = (scores[ranked[0]] || 0) > 0;
    if (hasPreference) return ranked;

    const memory = getInterfaceMemory();
    const offset = memory.returns % SCORE_KEYS.length;
    return [...SCORE_KEYS.slice(offset), ...SCORE_KEYS.slice(0, offset)];
}

function getInterfaceMemory() {
    try {
        return { returns: 0, leftAt: 0, ...JSON.parse(localStorage.getItem('ward13_interface_memory') || '{}') };
    } catch (_) {
        return { returns: 0, leftAt: 0 };
    }
}

function setInterfaceMemory(memory) {
    localStorage.setItem('ward13_interface_memory', JSON.stringify(memory));
}

let cornerLast = 0;
const cornerBusy = () => Date.now() - cornerLast < 150000;
function showInterfaceHaunt(haunt, text, rebuttal = '') {
    if (!gameplayScreen?.classList.contains('active') || cornerQuiet()) return;
    let notice = document.getElementById('interface-haunt');
    if (!notice) {
        notice = document.createElement('aside');
        notice.id = 'interface-haunt';
        notice.setAttribute('aria-live', 'polite');
        gameplayScreen.appendChild(notice);
    }

    cornerLast = Date.now();
    clearTimeout(interfaceHauntTimer);
    notice.className = `interface-haunt ${haunt.className}`;
    notice.innerHTML = `<b>${haunt.fullName}</b><p>${text}</p>${rebuttal ? `<small>${rebuttal}</small>` : ''}`;
    requestAnimationFrame(() => notice.classList.add('visible'));
    interfaceHauntTimer = setTimeout(() => notice.classList.remove('visible'), 6200);
}

function pickHauntLine(haunt, field, salt = 0) {
    const lines = (haunt?.[field] || []).filter(sayable);
    if (!lines.length) return '';
    const memory = getInterfaceMemory();
    const index = Math.abs((memory.returns || 0) + (gameState.history?.length || 0) + salt) % lines.length;
    return lines[index];
}

const LATER = new Set(['每個人都希望被選呢。可是妳不需要因此把自己分成十份。', '無法理解，我就解離；解離不能，我就創造自己。', '我不只是愛著她，我想成為她；其實我早就以她的形式在愛自己了。', '活人都太吵，我的腦子天天在開趴。', '目中無人，只有孤獨的自己；我不是人，但更多人比我不像人。', '聲音不是從外面來的。']);
const WARD_ONLY = new Set(['回來了就繼續！妳的「喜歡」還沒大聲到讓病房聽見！', '我在妳房間門口。……好像又走錯了。是妳的房間沒錯吧？', '副作用是日夜顛倒。我沒有在開玩笑喔。']);
const AFTER_MONEY = '賠償金賠不了我的心，被說死要錢只讓我心更死。';
function scheduleNarrativeError(nodeId) {
    const errors = {
        p1_4: { title: '名簿上有十二個人。', detail: '每一個都說，自己是最早認識妳的。' },
        p2_1: { title: '找不到「第一次見面」。', detail: '她記得一件在故事開始之前發生的事。' },
        p2_3: { title: '你已經戴上耳機了。', detail: '聲音不是從外面來的。' },
        p3_1: { title: '同時打開的情緒太多。', detail: '無法關閉任何一個。' },
        p3_3: { title: '這不是虛構的。', detail: '很想把它標成虛構。失敗。心臟還在跳。' },
        p4_1: { title: '「沒有反抗」不是「同意」。', detail: '這一行每次寫上去，都會被人擦掉。' }
    };
    const error = errors[nodeId];
    if (!error || gameState.errorFlags?.[nodeId] || !sayable(error.detail)) return false;
    const version = narrativeSceneVersion;
    narrativeAmbientTimer = setTimeout(() => {
        if (version !== narrativeSceneVersion || isTyping || !gameplayScreen.classList.contains('active') || document.querySelector('.interlude')) return;
        gameState.errorFlags = gameState.errorFlags || {};
        gameState.errorFlags[nodeId] = true;
        saveGame();
        showWardError(error);
    }, 3200);
    return true;
}

function showWardError({ title, detail }) {
    if (!gameplayScreen?.classList.contains('active')) return;
    let note = document.getElementById('ward-error');
    if (!note) {
        note = document.createElement('section');
        note.id = 'ward-error';
        note.setAttribute('role', 'status');
        gameplayScreen.appendChild(note);
    }
    clearTimeout(wardErrorTimer);
    note.className = 'ward-error';
    note.innerHTML = `<strong>${title}</strong><p>${detail || ''}</p>`;
    requestAnimationFrame(() => note.classList.add('visible'));
    wardErrorTimer = setTimeout(() => note.classList.remove('visible'), 6400);
}



function canShowNarrativeAmbient(version) {
    return version === narrativeSceneVersion && !isTyping &&
        gameplayScreen?.classList.contains('active') &&
        choicesContainer.classList.contains('hidden');
}

function scheduleLyricGhost(nodeId) {
    if (!gameplayScreen?.classList.contains('active')) return;
    const depth = gameState.history?.length || 0;
    if (depth < 2 || depth % 4 !== 0 || cornerQuiet(nodeId) || cornerOwner(nodeId)) return;
    const pool = LYRIC_FRAGMENTS.filter(l => sayable(l.text) && (l.text !== AFTER_MONEY || hasFinishedOnce() || gameState.history.some(h => h.node === 'p2_2')));
    const at = Number(localStorage.getItem('ward13_drift') || 0), fragment = pool[at % pool.length];
    const version = narrativeSceneVersion;
    narrativeAmbientTimer = setTimeout(() => {
        if (canShowNarrativeAmbient(version)) { showLyricGhost(fragment, depth); localStorage.setItem('ward13_drift', String(at + 1)); }
    }, 3600);
}

function showLyricGhost(fragment, seed) {
    let ghost = document.getElementById('lyric-ghost');
    if (!ghost) {
        ghost = document.createElement('div');
        ghost.id = 'lyric-ghost';
        ghost.className = 'lyric-ghost';
        ghost.setAttribute('aria-hidden', 'true');
        gameplayScreen.appendChild(ghost);
    }
    const corners = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];
    ghost.className = `lyric-ghost ${corners[seed % corners.length]}`;
    ghost.textContent = fragment.text;
    requestAnimationFrame(() => ghost.classList.add('visible'));
    setTimeout(() => ghost.classList.remove('visible'), 4800);
}

const AWAY_LINES = {
    end_mizore: ['我在這裡等妳', '外面冷不冷？', '慢慢來，不用急著回來喔'],
    end_yura: ['前輩在看誰？', '珠希比那個分頁可愛吧？', '珠希數到一百了喔……一百零一、一百零二……'],
    end_roro: ['離開 1 次。已記錄。', '妳不在的這段，也在錄', '……還會回來嗎？'],
    end_zetsu: ['喂！！回來！！', '不准把我關掉！！', '我喊到妳回來為止！！'],
    end_ekuro: ['乖，快回來', '妳的位子還是溫的', '不要自己一個人在外面'],
    end_mahiru: ['蒔蒔！跟妳說一個笑話！', '……怎麼沒有人笑？', '妳不在，就沒有觀眾了耶'],
    end_sai: ['還沒有結束喔。躺好', '姊姊數到妳的心跳了', '逃走的人，最後都會自己回來'],
    end_yoi: ['累了就睡在這裡嘛～', '再五分鐘就好～', '嗯～？妳去哪裡了？'],
    end_hina: ['離席也要計費喔', '妳的時間，我買下來了', '讓我等，可是很貴的'],
    end_rinbaku: ['不要把我留在這裡', '湯要冷掉了', '我過去找妳，好不好？']
};
let awayTimer = null, awayLast = '';
function awayTitle(who) {
    const met = getMet(), pool = Object.keys(AWAY_LINES).filter(k => k === 'end_rinbaku' || met.has(k.slice(4)) || getUnlockedEndings()[k]); let line = '', id = who;
    for (let i = 0; i < 6; i++) { id = who && AWAY_LINES[who] ? who : pool[Math.floor(Math.random() * pool.length)]; const all = AWAY_LINES[id]; line = `(1) ${CAST[id.slice(4)].name}${/^(en|ko)$/.test(window.W13_LANG) ? ': ' : '：'}${all[Math.floor(Math.random() * all.length)]}`; if (line !== awayLast) break; }
    awayLast = line; return line;
}
function initInterfaceHaunting() {
    ['pointerdown', 'keydown'].forEach(name => window.addEventListener(name, resetPing, { passive: true }));
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden && gameplayScreen?.classList.contains('active')) { resetPing(); }
        const memory = getInterfaceMemory();
        if (document.hidden) {
            memory.leftAt = Date.now();
            setInterfaceMemory(memory);
            if (gameplayScreen?.classList.contains('active')) {
                document.title = awayTitle(getInterfaceRivals()[0]);
            } else {
                document.title = awayTitle();
            }
            clearInterval(awayTimer); awayTimer = setInterval(() => { document.title = awayTitle(); }, 9000);
            return;
        }

        clearInterval(awayTimer);
        const absence = memory.leftAt ? Date.now() - memory.leftAt : 0;
        if (typeof window._ward13RestoreArchiveTitle === 'function') {
            window._ward13RestoreArchiveTitle();
        } else {
            document.title = 'WARD_13／虫單蟲虫虫虫';
        }
        if (absence < 1800 || !gameplayScreen?.classList.contains('active')) return;
        memory.returns += 1;
        memory.leftAt = 0;
        setInterfaceMemory(memory);
        if (cornerQuiet()) return;
        if (Math.random() < 0.35 && !cornerOwner()) { setTimeout(() => ping('away'), 1400); return; }
        const rivals = getInterfaceRivals();
        const lead = INTERFACE_HAUNTS[rivals[0]];
        const second = INTERFACE_HAUNTS[rivals[1]];
        if (lead) {
            const returnLine = pickHauntLine(lead, 'returnTexts', memory.returns);
            const rebuttal = memory.returns >= 2 && second
                ? `${second.sig}：${pickHauntLine(second, 'rivalTexts', memory.returns)}`
                : '';
            showInterfaceHaunt(lead, returnLine, rebuttal);
        }
    });

}

initInterfaceHaunting();



const SEEN_LINES = {
    mizore: '「前輩看過裡面了，還是把我的臉拼回去了呢。……手，有沒有割到？」',
    yura: '「這張臉比較可愛，對不對？……可是剛剛那張，妳也沒有把眼睛移開。笨蛋。」',
    roro: '〔平板：外觀已還原。妳剛才沒有逃走。這件事，我存了兩份。〕',
    zetsu: '「換回來也沒用啦！！手套底下還是沒有皮喔！！……欸，妳、妳不要哭啦！不痛！真的！！妳看我還超有精神！」',
    ekuro: '「不想看的話，閉上眼睛就好。我幫妳閉。」',
    mahiru: '「嚇到妳啦？哈哈哈！……欸，不要那個臉嘛。不痛啦。釘子很小支的。」',
    sai: '「遮起來，不等於治好。……不過，妳想遮的話，姊姊就先不看。」',
    yoi: '「嗯～哪一個都是依織呀。只是這一個比較新鮮。」',
    hina: '「想退貨？可惜。妳的每一張臉我都看過，我也沒有退呀。」',
    rinbaku: '「小蒔？我一直都是這張臉喔。妳剛剛……把我看成什麼了？」',
    akiba_mai: '換回來了。照片裡的人看起來很正常。大家都這樣說。',
    akiba_mai_lost: '椅子上沒有人。可是椅子是溫的。'
};
function getFaces() { try { return JSON.parse(localStorage.getItem('ward13_faces') || '{}'); } catch { return {}; } }
const faceNow = id => getFaces()[id] === 'true' ? 'wrong' : 'face';
function flickFace(img, id, ms = 170) {
    if (!img) return;
    const usual = img.src;
    const wrong = new Image();
    wrong.src = portraitSrc(id, img.src.includes('_surface') ? 'corrupted' : 'wrong');
    wrong.decode().then(() => { img.src = wrong.src; setTimeout(() => { if (img.src === wrong.src) img.src = usual; }, ms); }).catch(() => {});
}
setInterval(() => {
    const roster = document.getElementById('roster');
    if (!roster?.offsetParent || document.hidden) return;
    const back = Object.entries(getFaces()).filter(([, state]) => state === 'back').map(([id]) => id);
    if (!back.length || Math.random() < 0.35) return;
    const id = back[Math.floor(Math.random() * back.length)];
    const detail = document.getElementById('roster-detail');
    if (detail.classList.contains('hidden')) flickFace(roster.querySelector(`[data-id="${id}"] img`), id);
    else if (back.includes(detail.dataset.id) && faceNow(detail.dataset.id) === 'face') { flickFace(detail.querySelector('img'), detail.dataset.id, 220); window.W13Sound?.breath(); }
}, 4200);
function updateCharacterCards() {
    const roster = document.getElementById('roster');
    const detail = document.getElementById('roster-detail');
    if (!roster) return;
    const unlocked = getUnlockedEndings();
    const met = getMet();
    if (Object.keys(unlocked).length) SEAT_ORDER.forEach(id => met.add(id));
    const scrub = Math.max(0.08, 1 - Object.keys(unlocked).length / 11);
    document.getElementById('chars-subtitle').textContent = unlocked.end_rinbaku_good_mother ? '十二格都有字了。還是沒有人喊「有」。' : '忘記誰是誰的時候，就翻開來看。讀完她的路線，字會變得不一樣。';
    detail.classList.add('hidden');
    roster.innerHTML = '';
    SEAT_ORDER.forEach(id => {
        const cast = CAST[id];
        const done = Boolean(unlocked[cast.end]);
        const known = id === 'akiba_mai' || id === 'akiba_mai_lost' || met.has(id);
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = `seat${done ? ' done' : ''}${known ? '' : ' unknown'}${id === 'akiba_mai_lost' && !done ? ' scrubbed' : ''}`;
        cell.dataset.id = id;
        cell.style.setProperty('--char', cast.color);
        cell.style.setProperty('--scrub', scrub);
        const picked = window.W13Traces?.found()[id] && window.W13Traces.LIST[id];
        cell.innerHTML = `<span class="seat-no">${SEAT_CN[cast.seat]}</span>${known ? `<img src="${portraitSrc(id, done ? faceNow(id) : 'face')}" alt="">` : ''}<strong>${known ? (done && cast.trueName) || cast.name : '尚未見面'}</strong><small>${known ? cast.item : picked ? `在醫院撿到：${picked.item}` : ''}</small>`; if (!known && picked) cell.style.boxShadow = `inset 5px 0 ${cast.color}`;
        cell.disabled = !known;
        cell.onclick = () => {
            const draw = () => {
                const state = done ? getFaces()[id] : '';
                const truth = state === 'true';
                detail.dataset.id = id;
                detail.style.setProperty('--char', cast.color);
                detail.innerHTML = `<img src="${portraitSrc(id, truth ? 'corrupted' : 'surface')}" alt=""><div><h2>${(done && cast.trueName) || cast.name}</h2><p class="kana">${[cast.kana, cast.job].filter(Boolean).join('　')}</p><p>${cast.before}</p>${done ? `<p class="after">${cast.after}</p>` : ''}${done && cast.truth && getUnlockedEndings().end_rinbaku_good_mother ? `<p class="after">${cast.truth}</p>` : ''}${state === 'back' ? `<p class="seen-line">${SEEN_LINES[id]}</p>` : ''}${window.W13Aside?.note(id) ? `<p class="small-note"><span>${window.W13Aside.note(id)}</span></p>` : ''}<div class="roster-actions">${done ? `<button type="button" class="btn face-switch">${truth ? '換回平常的樣子' : '看原本的模樣'}</button>` : ''}<button type="button" class="btn face-close">蓋起來</button></div></div>`;
                detail.querySelectorAll('.small-note span').forEach(n => window.W13Scrawl?.(n, 0.2));
                detail.querySelector('.face-close').onclick = () => { detail.classList.add('hidden'); cell.querySelector('img').src = portraitSrc(id, done ? faceNow(id) : 'face'); cell.focus(); };
                const swap = detail.querySelector('.face-switch');
                if (swap) swap.onclick = () => {
                    const faces = getFaces();
                    faces[id] = truth ? 'back' : 'true';
                    localStorage.setItem('ward13_faces', JSON.stringify(faces));
                    if (truth) window.W13Sound?.breath(); else window.W13Sound?.squelch(2);
                    draw();
                    detail.querySelector('.face-switch').focus({ preventScroll: true });
                };
            };
            draw();
            detail.classList.remove('hidden');
            detail.querySelector('.face-close').focus({ preventScroll: true });
        };
        roster.appendChild(cell);
    });
}






function replayEnding(endingKey) {
    const ending = ENDINGS[endingKey];
    if (!ending) return;
    const unlocked = getUnlockedEndings();
    if (!unlocked[endingKey] && !isEndingAvailable(endingKey, unlocked)) return;

    gameState = {
        currentNode: ending.startNode,
        history: [],
        scores: createInitialScores(),
        pendingEcho: '',
        atEnding: false,
        atPatientRegistration: false
    };

    galleryScreen.classList.remove('active');
    setTimeout(() => {
        galleryScreen.classList.add('hidden');
        gameplayScreen.classList.remove('hidden');
        gameplayScreen.classList.add('active');
        renderNode(ending.startNode);
    }, 500);
}


function triggerBugFlood() {
    bugFloodContainer.innerHTML = '';
    const chars = ['虫', '單', '壳', '殳'];
    const count = 70;

    for (let i = 0; i < count; i++) {
        const span = document.createElement('span');
        span.classList.add('bug-char');
        span.textContent = chars[Math.floor(Math.random() * chars.length)];

        const size = 14 + Math.random() * 30;
        span.style.fontSize = size + 'px';

        const edge = Math.floor(Math.random() * 4);
        let startX, startY;
        switch (edge) {
            case 0: startX = Math.random() * 100; startY = -5; break;
            case 1: startX = 105; startY = Math.random() * 100; break;
            case 2: startX = Math.random() * 100; startY = 105; break;
            case 3: startX = -5; startY = Math.random() * 100; break;
        }
        span.style.left = startX + '%';
        span.style.top = startY + '%';

        const targetX = 30 + Math.random() * 40;
        const targetY = 30 + Math.random() * 40;
        const dx = (targetX - startX);
        const dy = (targetY - startY);

        span.style.setProperty('--dx', dx + 'vw');
        span.style.setProperty('--dy', dy + 'vh');
        span.style.setProperty('--rot', (Math.random() * 360 - 180) + 'deg');
        span.style.setProperty('--bug-opacity', (0.3 + Math.random() * 0.5).toString());
        span.style.setProperty('--crawl-duration', (1.5 + Math.random() * 2) + 's');
        span.style.setProperty('--crawl-delay', (Math.random() * 1.5) + 's');

        const g = 80 + Math.floor(Math.random() * 120);
        const r = Math.floor(Math.random() * 50);
        const bl = Math.floor(Math.random() * 40);
        span.style.color = `rgb(${r}, ${g}, ${bl})`;

        bugFloodContainer.appendChild(span);
    }

    setTimeout(() => {
        bugFloodContainer.innerHTML = '';
    }, 5000);
}


let idleWatcherTimer = null;
const IDLE_WATCHER_LINES = [
    '妳以為停下來，時間就會停嗎？',
    '不要回頭看走廊盡頭。',
    '畫面裡一直有十二個人的呼吸聲——包括那個被妳弄丟的自己。',
    '妳已經盯著這一行超過二十秒。她在數妳眨眼的次數。',
    '門沒鎖。只是門外也沒有出口。'
];

function hideIdleWatcher() {
    const watcher = document.getElementById('idle-watcher');
    if (!watcher) return;
    watcher.classList.remove('visible');
    watcher.classList.add('hidden');
}

function resetIdleWatcher() {
    clearTimeout(idleWatcherTimer);
    hideIdleWatcher();
    if (!gameplayScreen?.classList.contains('active')) return;
    const node = story[gameState.currentNode];
    if (!node || (node.phase === 'phase-1' && !isArchivePolluted())) return;
    idleWatcherTimer = setTimeout(() => {
        if (!gameplayScreen?.classList.contains('active')) return;
        const watcher = document.getElementById('idle-watcher');
        const textEl = document.getElementById('idle-watcher-text');
        if (!watcher || !textEl) return;
        const idx = Math.floor((Date.now() / 1000) % IDLE_WATCHER_LINES.length);
        textEl.textContent = IDLE_WATCHER_LINES[idx];
        watcher.classList.remove('hidden');
        requestAnimationFrame(() => watcher.classList.add('visible'));
    }, 38000);
}

let titleSecretBuffer = '';
const TITLE_SECRET_CODES = {
    ward13: '這裡沒有第十三間社辦。只有被劃掉的第十三樓。',
    mizore: '「前輩不看著我的時候，我就只是木頭。」',
    baku: '「我不是冒牌貨。妳每次忘記，我就再自我介紹一次。」',
    mai: '第十二席：「……有。」',
    '12': '多出來的那張椅子一直都在。上面坐著還沒壞掉的妳。',
    beautiful: '真華美啊　真華美啊　真華美啊　真華美啊'
};

function initHorrorEasterEggs() {
    ['pointermove', 'pointerdown', 'keydown', 'scroll'].forEach(evt => {
        window.addEventListener(evt, () => {
            if (gameplayScreen?.classList.contains('active')) resetIdleWatcher();
        }, { passive: true });
    });

    document.addEventListener('copy', (event) => {
        if (!gameplayScreen?.classList.contains('active')) return;
        const selection = window.getSelection()?.toString()?.trim();
        if (!selection) return;
        const node = story[gameState.currentNode];
        if (!isArchivePolluted() && node?.phase === 'phase-1') return;
        const stamp = '\n\n不要把她帶出去。';
        if (event.clipboardData) {
            event.preventDefault();
            event.clipboardData.setData('text/plain', selection + stamp);
        }
        const lead = INTERFACE_HAUNTS[getInterfaceRivals()[0]] || INTERFACE_HAUNTS.end_rinbaku;
        showInterfaceHaunt(lead, '妳把這段話複製出去了。她現在也在妳的剪貼簿裡。', '貼出來看看。');
    });

    const creditsEgg = document.getElementById('credits-easter-egg');
    if (creditsEgg) {
        creditsEgg.addEventListener('click', () => showStaffRollModal());
        creditsEgg.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                showStaffRollModal();
            }
        });
    }

    document.addEventListener('keydown', (event) => {
        if (!titleScreen?.classList.contains('active')) return;
        if (event.key.length !== 1) return;
        titleSecretBuffer = (titleSecretBuffer + event.key.toLowerCase()).slice(-12);
        if (titleSecretBuffer.endsWith('credits')) {
            titleSecretBuffer = '';
            showStaffRollModal();
            return;
        }
        for (const [code, lines] of Object.entries(TITLE_SECRET_CODES)) {
            if (titleSecretBuffer.endsWith(code)) {
                titleSecretBuffer = '';
                showSlip(lines);
                break;
            }
        }
    });
}


init();
