// ==UserScript==
// @name         ABC Words List
// @namespace    http://tampermonkey.net/
// @version      1.0
// @description  try to take over the world!
// @author       My
// @match        https://*.youtube.com/*
// @match        https://x.com/*
// @match        https://hololive.hololivepro.com/*
// @match        https://www.nijisanji.jp/*
// @exclude      https://music.youtube.com/*
// @exclude      https://studio.youtube.com/*
// @grant        none
// @license      GNU GPLv3
// @icon         https://www.google.com/s2/favicons?domain=www.google.com
// @run-at       document-body
// @noframes
// ==/UserScript==

(function() {
  'use script';

  const words = {
    hideword: [ // 名称|youtube名|チャンネルアカウント

      // holostars jp
      '奏手(\\s)*イヅル|Izuru Ch.|@KanadeIzuru',
      '花咲(\\s)*みやび|Miyabi Ch.|@HanasakiMiyabi',
      'アルランディス|Aruran Ch.|@Arurandeisu',
      '律可|Rikka ch.|@rikka',
      'アステル(\\s)*[・]*レダ|astel ch.|@AstelLeda',
      '夕刻(\\s)*ロベル|Roberu Ch.|@YukokuRoberu',
      '岸堂(\\s)*天真|Temma Ch.|@KishidoTemma',
      '荒咬(\\s)*オウガ|Oga Ch.|@AragamiOga',
      '影山(\\s)*シエン|Shien Ch.|@KageyamaShien',
      '夜十神(\\s)*封魔|Fuma Ch.|@YatogamiFuma',
      '羽継(\\s)*烏有|Uyu Ch.|@UtsugiUyu',
      '水無世(\\s)*燐央|Rio Ch.|@MinaseRio',

      // en
      'リージス(\\s)*[・]*アルテア|Regis Altare Ch.|@RegisAltare',
      'アクセル(\\s)*[・]*シリオス|Axel Syrios Ch.|@AxelSyrios',
      'ガビス(\\s)*[・]*ベッテル|Gavis Bettel Ch.|@GavisBettel',
      'マキナ(\\s)*[・]*X(\\s)*[・]*フレオン|Machina X Flayon Ch.|@MachinaXFlayon',
      '万象院(\\s)*ハッカ|Banzoin Hakka Ch.|@BanzoinHakka',
      '定水寺(\\s)*シンリ|Josuiji Shinri Ch.|@JosuijiShinri',
      'ジュラルド(\\s)*[・]*ティー(\\s)*[・]*レクスフォード|Jurard T Rexford Ch.|@JurardTRexford',
      'ゴールドブレット|Goldbullet Ch.|@Goldbulletch',
      'オクタビオ|Octavio Ch.|@Octavio_en',
      'クリムゾン(\\s)*[・]*ルーズ|Crimzon Ruze Ch.|@CrimzonRuze',

      // other groups
      'ホロスタ(ーズ)*|holostar(s)*|スタこれ',
      'uproar|tempus|armis',
      '(?=.*(holo|ホロ))(?=.*(みこ|スバル).*)|さくらみこ|大空スバル|プロテインザスバル|常闇トワ',

      // 敬称略
      '(?=.*(holo|ホロ))(?=.*(みやび|イヅル|アルさん|りっか|天真|ロベル|オウガ|封魔|烏有|燐央).*)',

      // nijisanji jp
      '渋谷(\\s)*ハジメ|渋谷ハジメ|@ShibuyaHajime',
      'ギルザレンⅢ世|ギルザレンⅢ世|@GilzarenIII',
      '剣持(\\s)*刀也 |剣持[刀也]*|@KenmochiToya',
      '伏見(\\s)*ガク|伏見ガク|@FushimiGaku',
      '叶(?!.*え)|Kanae Channel|@Kanae',
      '卯月(\\s)*コウ|卯月コウ|@UzukiKou',
      '花畑(\\s)*チャイカ|花畑チャイカ|@HanabatakeChaika',
      '社(\\s)*築|社築|@YashiroKuzuki',
      '春崎(\\s)*エアル|春崎エアル|@HurasakiAiru',
      '葛葉|Kuzuha Channel|@Kuzuha',
      '神田(\\s)*笑一|神田笑一|@KandaShoichi',
      '舞元(\\s)*啓介|舞元[啓介]*|@MaimotoKeisuke',
      'ジョー(\\s)*[・]*力一|ジョー・力一|@JoeRikiichi',
      'ベルモンド(\\s)*[・]*バンデラス|ベルモンド・バンデラス|@BelmondBanderas',
      '夢追(\\s)*翔|夢追翔|@YumeoiKakeru',
      '三枝(\\s)*明那|三枝明那|@SaegusaAkina',
      'エクス(\\s)*[・]*アルビオ|エクス・アルビオ|@ExAlbio',
      '加賀美(\\s)*ハヤト|加賀美[ハヤト]*|@HayatoKagami',
      'シェリン(\\s)*[・]*バーガンディ|シェリン・バーガンディ|@ShellinBurgundy',
      '不破(\\s)*湊|不破湊|@FuwaMinato',
      '^ましろ[爻]*$|ましろ爻|@Mashiro',
      'イブラヒム|イブラヒム|@Ibrahim',
      '甲斐田(\\s)*晴|甲斐田晴|@KaidaHaru',
      '弦月(\\s)*藤士郎|弦月藤士郎|@GenzukiTojiro',
      '長尾(\\s)*景|長尾景|@NagaoKei',
      'オリバー(\\s)*[・]*エバンス|オリバー・エバンス|@OliverEvans',
      'レオス(\\s)*[・]*ヴィンセント|レオス・ヴィンセント|@LeosVincent',
      'ローレン(\\s)*[・]*イロアス|ローレン・イロアス|@LaurenIroas',
      '四季凪(\\s)*アキラ|四季凪アキラ|@ShikinagiAkira',
      'セラフ(\\s)*[・]*ダズルガーデン|セラフ・ダズルガーデン|@SeraphDazzlegarden',
      '風楽(\\s)*奏斗|風楽奏斗|@FuraKanato',
      '渡会(\\s)*雲雀|渡会雲雀|@WataraiHibari',
      '赤城(\\s)*ウェン|赤城ウェン|@AkagiWen',
      '宇佐美(\\s)*リト|宇佐美リト|@UsamiRito',
      '佐伯(\\s)*イッテツ|佐伯イッテツ|@SaikiIttetsu',
      '緋八(\\s)*マナ|緋八マナ|@HibachiMana',
      '伊波(\\s)*ライ|伊波ライ|@InamiRai',
      '小柳(\\s)*ロウ|小柳ロウ|@KoyanagiRou',
      '星導(\\s)*ショウ|星導ショウ|@HoshirubeSho',
      '叢雲(\\s)*カゲツ|叢雲カゲツ|@MurakumoKagetsu',
      'ミラン(\\s)*[・]*ケストレル|ミラン・ケストレル|@MilanKestrel',
      '魁(\\s)*星|魁星|@Kaisei',
      '北見(\\s)*遊征|北見遊征|@KitamiYusei',
      '榊(\\s)*ネス|榊ネス|@SakakiNess',
      '酒寄(\\s)*颯馬|酒寄颯馬|@SakayoriSoma',
      '渚(\\s)*トラウト|渚トラウト|@NagisaTrout',
      '五木(\\s)*左京|五木左京|@ItsukiSakyo',
      '一橋(\\s)*綾人|一橋綾人|@HitotsubashiAyato',
      '篠宮(\\s)*ゆの|篠宮ゆの|@ShinomiyaYuno',
      '城瀬(\\s)*いすみ|城瀬いすみ|@ShiroseIsumi',
      '皇(\\s)*れお|皇れお|@SumeragiReo',
      '花籠(\\s)*つばさ|花籠つばさ|@HakanagoTsubasa',
      '男(\\s)*虎|男虎|@Ontora',
      '九里(\\s)*詠太|九里詠太|@KuriEita',
      '塚原(\\s)*大地|塚原大地|@TsukaharaDaichi',
      'レヨン|レヨン|@Rayon',
      '神永(\\s)*タイガ|神永タイガ|@KaminagaTaiga',
      '山田(\\s)*龍一郎|山田龍一郎|@YamadaRyuichiro',

      // 敬称略
      '(?=.*(niji|にじ))(?=.*(渋谷|ギルザレン|剣持|伏見|叶(?!.*え)|卯月|花畑|社|エアル|葛葉|神田|舞元|力一|ベルモンド|夢追|三枝|エクス|加賀美|シェリン|不破|ましろ|イブラヒム|甲斐田|弦月|長尾|オリバー|レオス|ローレン|四季凪|セラフ|風楽|雲雀|赤城|宇佐美|佐伯|緋八|伊波|小柳|星導|叢雲|ミラン|魁星|北見|榊|颯馬|渚|左京|一橋|篠宮|城瀬|皇|花籠|虎|九里|塚原|レヨン|タイガ|山田).*)',
      // 敬称略
      '月ノ(\\s)*美兎|@TsukinoMito|美兎|竜胆(\\s)*尊|@RindouMikoto',
      // 愛称
      '(?=.*(niji|にじ))(?=.*(社長|委員長|教授|ズハ).*)|アッキーナ|エビオ|かなかな|やしきず|ベルさん|ふわっち',

      // en, id, kr
      'ルカ[・|\\s]*カネシロ|Luca Kaneshiro|@LucaKaneshiro',
      '闇ノ[・|\\s]*シュウ|Shu Yamino|@ShuYamino',
      'ヴォックス[・|\\s]*アクマ|Vox Akuma|@VoxAkuma',
      'アルバーン[・|\\s]*ノックス|Alban Knox|@AlbanKnox',
      'サニー[・|\\s]*ブリスコー|Sonny Brisko|@SonnyBrisco',
      '浮奇[・|\\s]*ヴィオレタ|Uki Violeta|@UkiVioleta',
      'レン[・|\\s]*ゾット|Ren Zotto|@RenZotto',
      'ドッピオ[・|\\s]*ドロップサイト|Doppio Dropscythe|@DoppioDropscythe',
      'ヴェール[・|\\s]*ヴァーミリオン|Ver Vermillion|@VerVermillion',
      'ベンタクロウ[・|\\s]*ブリンガー|Vantacrow Bringer|@VantacrowBringer',
      'ヴェザリウス[・|\\s]*バンデージ|Vezalius Bandage|@VezaliusBandage',
      'ユウ[・|\\s]*Q[・|\\s]*ウィルソン|Yu Q. Wilson|@YuQWilson',
      'クロード[・|\\s]*クローマーク|Claude Clawmark|@ClaudeClawmark',
      '凉舞[・|\\s]*バレンウォート|Ryoma Barrenwort|@RyomaBarrenwort',
      'フリオドール|Fulgur Ovid|@FulgurOvid',
      'ケイリクス[・|\\s]*デボネア|Kallix Debonair|@KallixDebonair',
      'セイブル|Sable|@Sable',
      'ジール[・|\\s]*ギンジョウカ|Zeal Ginjouka|@ZealGinjouka',
      'ガ[・|\\s]*オン|Gaon|@Gaon',
      'ミン[・|\\s]*スゥーハ|Min Suha|@MinSuha',
      'ハ[・|\\s]*ユン|Ha Yun|@HaYun',
      'ライ[・|\\s]*ガリレイ|Rai Galilei|@RaiGalilei',

      // other groups nijisanji
      '^にじさんじ|^nijisanji|nijisanji_en|nijisanji(\\s)*en',
      '#(にじ(さんじ)*|NIJI(SANJI)*)',
      'ハピトリ|メイフ|SMC|チューリップ組|エデン組|3skm|oriens|dytica|cellmates|セルメイツ',
      'chronoir|くろのわ|くろなん',
      'rof[-|\\s]*mao|ろふまお',
      'ヴォルタクション|voltaction',
      'VΔLZ|ヴァルツ|ばるつ|VALZ',
      '七次元生徒会|seitokai_07',
      'にじ(さんじ)*バス(ターズ)*',
      'あるてぃめっとくりえいたーず|@Ultimate_Creators',

      // others vtuber
      '佃煮(\\s)*のりお|犬山(\\s)*たまき|norioo_|noriopro',
      'かなえ先生|@KanaeVCriminologist',
      '柊(\\s)*ツルギ|@HiiragiTsurugi',
      '渋谷(\\s)*ハル|渋ハル|@shibuyahal',
      'コーサカ|@monsterzmate',
      'かみと|@kamitochannel',
      '天開(\\s)*司|天開塾|@tenkaitsukasa',
      '歌衣(\\s)*メイカ|メイカちゃんねる|@utaimeika',

      // others youtuber
      'はじめしゃちょー|@hajimesyacho',
      'ヒカキン|hikakin|セイキン|seikin|masuoTV',
      '東海オンエア|ロードシルク|@tokaionair',
      'フィッシャーズ|@fischers',
      'ヒカル|kinnpatuhikaru|@hikaruYouTube',
      'よしなま|@yoshinama0130',
      '赤髪のとも|ともさん|@akagaminotomo',
      'スカイピース|sky(\\s)*peace|@Skypeace',

      '^キヨ|kiyoisgod|レトルト|retokani|牛沢|uszw|ガッチマン|(gatchman666|gatchmanV666)',
      'P-P|つわはす',
      'ナポリの男たち|@napolimens',
      'M.S.S.P|MSSP|@newMSSP',
      '岡田斗司夫|@toshiookada0701',
      '山田玲司|@yamadareiji',
      'コレコレ|@korekorech',
      'よにのちゃんねる|@yoninochannel',
      '山田涼介|LEOの遊び場|@leo_playground',
      'すとぷり|@StrawberryPrince',
      'もこう|@mokoustream',
      'ポケソル|@pokesol|今日ポケ|@KYOUPOKE',
      '今日ポケ|shar_poke|@Kuroko_965|bannbee',
      'ビエラ|@SHADEviera',
      'ライバロリ|raibarori',
      'リュウジのバズ|@ryuji825',
      'ドズル社|@dozle',
      '愛の戦士|@AINOSENSI',
      'とりっぴぃ|@torippy',
      '加藤純一|(うんこちゃん|うん〇ちゃん)|@junchannel',
      '布団ちゃん|@Futonchan',
      'ゆゆうた|@yuyuta',
      'みけねこ|潤羽るしあ|@(95rn16|mikenekoko)',
      'うるか|CR_uruca|@crazyraccoon',
      'かみーと|kamitochannel|kamito_otaku',
      'クイズノック|(@)*quizknock',
      'なつめさんち|俺ン家|@natsume_sanchi',
      'トラブルバスター|@torabasu',
      'ぽんぽこ|ぽこピー|ピーナッツくん|@pokopea',
      '五月病(\\s)*マリオ|@(5_mario|5mario)',

      // プロゲーマーw streamer
      // CR
      'だるまいずごっど|@darumaisgod',
      'ありさか|ありさか/Arisakaaa|@Arisakaaa',
      'うるか|Uruca ch /うるか|@CR_uruca',
      'Selly|Selly Apex|@Selly_o55',
      '^Ras|Ras Apex|@Ras99s',
      '^Mondo|@Mondo2233',
      '天月|天月-あまつき-|@amatsuki-official',
      // ZETA
      'SHAKA|釈迦|@SHAKAch',
      'k4sen|k4sen / かせん|@zzxk4sen',
      '^Laz|Lazvell|@Lazvell',
      'ハセシン|ハセシン / HASESHIN|@XxHASESHINxX',
      // REJECT
      'ときど|ときどチャンネル / Tokido|@Tokido',
      'たいじ|たいじ/たいちゃんねる|@Yaritaiji',
      'ハイタニ|ハイタニ TV|@HaitaniTV',
      '立川|立川ちゃんねる|@TachikawaBR',
      'どぐら|どぐら 生駒デビル|@ikoma_dogura',
      'ズズ|ズズちゃんねる|@zuzu_channel',
      '乾伸一郎|乾ちゃんねる|@乾ちゃんねる',
      'カプラ・リブラス|@rc_capla.libras',
      // 他
      'カワノ|カワノKawano|@kawano4057',

      // 芸人
      '[M|R]-1',
      '狩野英孝|@eikogo3822',
      'バキ童|ぐんぴぃ|@bakibakidt',
      'ジャルジャル|JARUJARU',
      '中田敦彦|@NKTofficial',
      '梶原雄太|カジサック|@kajisac',
      '粗品|@soshina',
      'ララチューン|@lalatuune',
      'オモコロ|@omocorochannel',
      'こたけ正義感',
      'ジェラードン|@gerrardon',
      '佐久間宣行|@NOBROCKTV',
      '本郷奏多|@hongo-kanata',
      '杉田智和|@agrs1011',
      '花江夏樹|@hanae0626',
      '木村良平|@Ryouhey_Drunk',

      // other groups ...
      'Crazy(\\s)*Raccoon|(@)*crazyraccoon406',
      'ZETA(\\s)*DIVISION|(@)*zetadivision',
      'REJECT|(@)*RC_REJECT',
      'Good(\\s)*8(\\s)*Squad|(@)*good8squad',
      'e(スポーツ|sports)|(プロ)*(FPS|格(闘)*)*ゲーマー|インフルエンサー|ストリーマー',
      'monsterz(\\s)*mate|モンスターズメイト|mzm_kosaka',
      'ぶいすぽ|vspo',

      // tips
      '中国|朝鮮|韓国|考察|(?<!.*英語)解説|反応|REACTION|女性向|神回|神ゲー|知らないと|と噂の|忖度(なし|無し)|news|\\([0-9]+\\/[0-9]+\\)',
      '(?=.*(にじ(さんじ)*|cr|valo|apex|pubg|(STREET(\\s)*FIGHTER|ストリートファイター|スト\\d)|(ow|over(\\s)*watch)|(?<!ho)(lol)(?!ive)|League(\\s)*of(\\s)*Legends|スプラ|獅白|kzh))(?=.*((cup|カップ|かっぷ)|(custom|カスタム|かすたむ)|(プラベ|ぷらべ|マッチ)|杯|(交流|個人|団体)戦|格付け|祭|大会|選手権|チーム|運動会|切り抜き|企画|まとめ).*)',
      'v(tuber)*最(協)*|v(tuber)*祭(協)*|#Vの|(mad|new)(\\s)*town|ネオポリス|(天下統一)RUST|ストグラ|ストリヌ|スト鯖|VCR|V1GP|ハイパーゲーム大会|ハルヴァロ|ホロ7大豆|コーチング|漢気|漢義|スクリム|交流戦|講座|顔合わせ|TRPG',
    ],
    execludeWords: []
  };

  window.sessionStorage.removeItem('ABC');
  window.sessionStorage.setItem('ABC', JSON.stringify(words));
})();
