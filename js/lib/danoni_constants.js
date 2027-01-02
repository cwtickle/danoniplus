'use strict';
/**
 * Dancing☆Onigiri (CW Edition)
 * 定数・初期設定用ファイル
 *
 * Source by tickle
 * Created : 2019/11/19
 * Revised : 2026/12/30 (v54.5.2)
 *
 * https://github.com/cwtickle/danoniplus
 */

/**
 * 汎用定数定義
 */
// 表示位置
const C_ALIGN_LEFT = `left`;
const C_ALIGN_CENTER = `center`;
const C_ALIGN_RIGHT = `right`;
const C_VALIGN_TOP = `top`;
const C_VALIGN_MIDDLE = `middle`;
const C_VALIGN_BOTTOM = `bottom`;

const C_LBL_BASICFONT = `"Meiryo UI", sans-serif`;

/** 設定幅、位置などを管理するプロパティ */
const g_limitObj = {

    // Adjustment, HitPositionの設定幅
    adjustment: 90,
    hitPosition: 50,

    // playbackRate有効時のAdjustmentの設定値の文字サイズ、行幅
    adjustmentViewSiz: 14,
    adjustmentViewOrgSiz: 11,
    adjustmentLineHeight: 12,

    // 譜面密度グラフの分割数、上位色付け数
    densityDivision: 16,
    densityMaxVals: 3,

    // ボタン・リンクの高さ、フォントサイズ
    btnHeight: 50,
    btnSiz: 28,
    lnkHeight: 30,
    lnkSiz: 16,

    // 設定画面用のボタンの位置、幅、高さ、フォントサイズ
    setLblLeft: 160,
    setLblWidth: 210,
    setLblHeight: 21,
    setLblSiz: 17,

    setLblLeftShort: 250,
    setLblWidthShort: 120,

    // 設定画面の左右移動ボタンの幅、フォントサイズ
    setMiniWidth: 40,
    setMiniSiz: 18,

    // 譜面選択エリアの幅、フォントサイズ
    difSelectorWidth: 250,
    difSelectorSiz: 14,
    difCoverWidth: 110,

    // 判定キャラクタの幅、高さ、フォントサイズ
    jdgCharaWidth: 200,
    jdgCharaHeight: 22,
    jdgCharaSiz: 20,

    // 判定数の幅、高さ、フォントサイズ
    jdgCntsWidth: 100,
    jdgCntsHeight: 20,
    jdgCntsSiz: 16,

    // グラフ表示部分の幅、高さ
    graphWidth: 286,
    graphHeight: 240,
    graphMiniSiz: 12,

    // ゲージ推移グラフ表示部分の幅、高さ
    gaugeTransitionWidth: 430,
    gaugeTransitionHeight: 210,

    // その他のフォントサイズ
    titleSiz: 32,
    mainSiz: 14,
    musicTitleSiz: 13,
    keySetSiz: 15,

    // ボタン基準横幅（最大）
    btnBaseWidth: 900,

    // キーコンフィグのカラーピッカー幅
    kcColorPickerX: 60,

    // キーコンフィグで表示するカラーピッカー数
    kcColorPickerNum: 5,

    helpLongLines: 2,     // 改行がこの数以上なら詳細ヘルプ化
    helpLongChars: 120,   // 文字数がこの値を超えたら詳細ヘルプ化
    helpPreviewRate: 0.44,     // 詳細ヘルプ内プレビューの高さ (画面高に対する割合)
    helpPreviewMinChipH: 12,   // 詳細ヘルプ内プレビューの選択肢ボタンの最小ピッチ (縦の配置間隔。ボタン自体の高さはこの値-2px。これを下回る領域ではプレビューを描画しない)
    helpPreviewMaxRate: 0.5,   // プレビュー内プレイ画面の最大縮小率
    helpPreviewAutoFrames: 500, // 次の選択肢へ自動で切り替えるまでのフレーム数 (0で無効)

    minRingSpeed: 0.5,
    maxRingSpeed: 5,
};

/** 設定項目の位置 */
const g_settingPos = {
    dataMgt: {},
    option: {
        difficulty: { heightPos: 0, y: -5, dh: 10 },
        speed: { heightPos: 2 },
        speedChange: { heightPos: 2 },
        motion: { heightPos: 3 },
        reverse: { heightPos: 4 },
        scroll: { heightPos: 4 },
        shuffle: { heightPos: 5.5 },
        autoPlay: { heightPos: 6.5 },
        gauge: { heightPos: 7.5 },
        adjustment: { heightPos: 10.6 },
        fadein: { heightPos: 11.6 },
        volume: { heightPos: 12.6 },
    },
    settingsDisplay: {
        appearance: { heightPos: 5.8, y: 10 },
        opacity: { heightPos: 7.4, y: 10 },
        hitPosition: { heightPos: 8.4, y: 10 },
        ringSpeed: { heightPos: 9.8, y: 10 },
        ringGuide: { heightPos: 10.8, y: 10 },
    },
    exSetting: {
        playWindow: { heightPos: 0 },
        stepArea: { heightPos: 1 },
        frzReturn: { heightPos: 2.5 },
        shaking: { heightPos: 3.5 },
        effect: { heightPos: 5 },
        camoufrage: { heightPos: 6 },
        swapping: { heightPos: 7 },
        judgRange: { heightPos: 8.5 },
        autoRetry: { heightPos: 12.5 },
    },
};

// スプライト（ムービークリップ相当）のルート
const C_SPRITE_ROOT = `divRoot`;

/**
 * ロケール管理
 */
const g_localeObj = {
    val: `Ja`,
    list: [`Ja`, `En`],
    num: 0,
};

/**
 * スキン切り替え管理
 * - skinType を $ で区切った各候補 (候補内はカンマ区切りで複数ファイル指定可) を list に保持する
 * - 省略された候補は default として扱う
 */
const g_skinTypeObj = {
    val: `default`,
    list: [`default`],
    num: 0,
};

const g_userAgent = window.navigator.userAgent.toLowerCase(); // msie, edge, chrome, safari, firefox, opera
const g_isIos = listMatching(g_userAgent, [`iphone`, `ipad`, `ipod`]) ||
    (navigator.maxTouchPoints > 1 && /macintosh/i.test(g_userAgent));
const g_isMac = listMatching(g_userAgent, [`iphone`, `ipad`, `ipod`, `mac os`]);

/**
 * 主な入力手段がタッチかどうか (スマホ・タブレット)
 * - ガイドなど、キーボード操作の説明が不要な箇所の出し分けに使用
 */
const isTouchPrimary = () => window.matchMedia?.(`(pointer: coarse)`).matches ?? false;

// 変数型
const C_TYP_BOOLEAN = `boolean`;
const C_TYP_NUMBER = `number`;
const C_TYP_STRING = `string`;
const C_TYP_FLOAT = `float`;
const C_TYP_OBJECT = `object`;
const C_TYP_FUNCTION = `function`;
const C_TYP_SWITCH = `switch`;
const C_TYP_CALC = `calc`;

// ウィンドウサイズ
let [g_sWidth, g_sHeight] = [
    setVal($id(`canvas-frame`).width, 500, C_TYP_FLOAT), setVal($id(`canvas-frame`).height, 500, C_TYP_FLOAT)
];
$id(`canvas-frame`).width = wUnit(Math.max(g_sWidth, 500));
$id(`canvas-frame`).height = wUnit(Math.max(g_sHeight, 500));
$id(`canvas-frame`).margin = C_DIS_AUTO;

const g_btnWidth = (_multi = 1) => Math.min(g_sWidth, g_limitObj.btnBaseWidth) * _multi;
const g_btnX = (_multi = 0) => g_btnWidth(_multi) + Math.max((g_sWidth - g_limitObj.btnBaseWidth) / 2, 0);
const g_slopeAngle = () => (Math.atan2(
    g_sHeight,
    g_keyObj[`minWidth${g_headerObj.keyLabels[g_stateObj.scoreId]}`] || g_keyObj.minWidthDefault
) * 180) / Math.PI * 2 - 40;

// 固定ウィンドウサイズ
const g_windowObj = {
    divRoot: { margin: C_DIS_AUTO, letterSpacing: `normal`, pointerEvents: C_DIS_AUTO },
    divBack: { background: `linear-gradient(#000000, #222222)` },

    colorPickSprite: { x: 0, y: 90, w: 50, h: 280 },
};

const g_lblPosObj = {};
const getScMsg = {
    TitleBack: () => g_lblNameObj.kcShortcutDesc1.split(`{0}`).join(g_isMac ? `Shift+${g_kCd[g_headerObj.keyRetry]}` : g_kCd[g_headerObj.keyTitleBack]),
    Retry: () => g_lblNameObj.kcShortcutDesc2.split(`{1}`).join(g_kCd[g_headerObj.keyRetry]),
    Pause: () => g_lblNameObj.kcShortcutDesc3.split(`{2}`).join(g_kCd[g_headerObj.keyPause]),
};

/**
 * 可変部分のウィンドウサイズを更新
 * - 指定しているプロパティ名は基本的にCSSのスタイル名が使用できる
 * - 特殊な関数及びプロパティについては下記の通り。
 * - g_btnX() :画面横幅を意識せず自動でX座標を設定。引数を入れるとボタン幅×引数だけ位置がずれる。(Default: 0)
 * - g_btnWidth(): 画面横幅を意識せず自動でボタン横幅を設定。引数には倍率を指定する。(Default: 1)
 * @property {number} x
 * @property {number} y
 * @property {number} w
 * @property {number} h
 * @property {number} siz フォントサイズ
 * @property {number} title オンマウス時のメッセージ文
 */
const updateWindowSiz = () => {
    Object.assign(g_windowObj, {
        keyTitleSprite: { x: g_btnX(1 / 4), y: g_sHeight / 2 - 5, w: g_btnWidth(1 / 2), h: 16 },
        mSelectTitleSprite: { x: g_btnX(), y: 0, w: g_btnWidth(), h: g_sHeight, clipPath: `inset(12% 0 8% 0)` },
        settingSumSprite: { x: g_btnX() + 25, y: g_sHeight - 200, w: g_btnWidth() - 50, h: 100, pointerEvents: C_DIS_AUTO, overflow: C_DIS_AUTO },
        optionSprite: { x: (g_sWidth - 450) / 2, y: 65, w: g_sWidth / 2 + 225, h: 325 },
        dataSprite: { x: g_btnX() + (g_sWidth - Math.max(g_sWidth - 100, 450)) / 2, y: 65, w: Math.max(g_sWidth - 100, 450), h: 325 },
        keyListSprite: { x: 0, y: g_limitObj.setLblHeight * 7.5 + 40, w: 150, h: g_sHeight - 380, overflow: C_DIS_AUTO },
        difList: { x: 165, y: 60, w: 280, h: 270 + g_sHeight - 500, overflow: C_DIS_AUTO, pointerEvents: C_DIS_AUTO },
        difCover: { x: 20, y: 60, w: 145, h: 270 + g_sHeight - 500, opacity: 0.95, pointerEvents: C_DIS_AUTO },
        difFilter: { x: 0, y: 66, w: 140, h: 204 + g_sHeight - 500, overflow: C_DIS_AUTO, pointerEvents: C_DIS_AUTO },
        displaySprite: { x: 25, y: 25, w: (g_sWidth - 450) / 2, h: g_limitObj.setLblHeight * 5 },
        scoreDetail: { x: 20, y: 85, w: (g_sWidth - 500) / 2 + 420, h: 245 + g_sHeight - 500, visibility: `hidden`, pointerEvents: C_DIS_AUTO },
        detailMiniMapHeader: { x: 110, y: 0, w: (g_sWidth - 500) / 2 + 310, h: 15 },
        detailMiniMapSub: { x: 110, y: 15, w: (g_sWidth - 500) / 2 + 310, h: 230 + g_sHeight - 500, overflow: C_DIS_AUTO, pointerEvents: C_DIS_AUTO },
        detailObj: { w: (g_sWidth - 500) / 2 + 420, h: 230, visibility: `hidden` },
        keyconSprite: { y: 105, h: g_sHeight - 105, overflow: C_DIS_AUTO },
        loader: { y: g_sHeight - 10, h: 10, backgroundColor: `#333333` },
        playDataWindow: { x: g_sWidth / 2 - 225, y: 70, w: 450, h: 110 },
        resultWindow: { x: g_sWidth / 2 - 200, y: 185, w: 400, h: 210 },
        gaugeTransition: { x: g_sWidth / 2 - g_limitObj.gaugeTransitionWidth / 2, y: 185, w: g_limitObj.gaugeTransitionWidth, h: g_limitObj.gaugeTransitionHeight, visibility: `hidden` },
    });

    Object.assign(g_lblPosObj, {

        /** タイトル画面 */
        btnReset: {
            x: g_btnX(), y: g_sHeight - 20, w: g_btnWidth(1 / 4), h: 16, siz: 12, title: g_msgObj.dataReset,
        },
        btnReload: {
            x: 10 + g_btnX(), y: 10, w: 30, h: 30, siz: 20, title: g_msgObj.reload,
        },
        btnFullscreen: {
            x: g_btnX() + 50, y: 10, w: 30, h: 30, siz: 20, title: g_msgObj.fullscreen,
        },
        btnSkinType: {
            x: 10 + g_btnX(), y: 50, w: 150, h: 30, siz: 14, title: g_msgObj.skinType,
        },
        btnHelp: {
            x: g_btnX(), y: g_sHeight - 150, w: 40, h: 40, siz: 30, title: g_msgObj.howto,
        },
        lnkMaker: {
            x: g_btnX(), y: g_sHeight - 50, w: g_btnWidth(1 / 2), h: g_limitObj.lnkHeight,
            align: C_ALIGN_LEFT, title: g_headerObj.creatorUrl,
        },
        lnkArtist: {
            x: g_btnX(1 / 2), y: g_sHeight - 50, w: g_btnWidth(1 / 2), h: g_limitObj.lnkHeight,
            align: C_ALIGN_LEFT, title: g_headerObj.artistUrl,
        },
        lnkVersion: {
            x: g_btnX(1 / 4), y: g_sHeight - 20, w: g_btnWidth(3 / 4) - 20, h: 16,
            align: C_ALIGN_RIGHT, title: g_msgObj.github,
        },
        lnkComparison: {
            x: g_btnX(1) - 20, y: g_sHeight - 20, w: 20, h: 16, siz: 12, title: g_msgObj.security,
        },
        lblComment: {
            x: g_btnX(), y: 70, w: g_btnWidth(), h: g_sHeight - 180, siz: g_limitObj.difSelectorSiz, align: C_ALIGN_LEFT,
            overflow: C_DIS_AUTO, background: `#222222`, color: `#cccccc`, display: C_DIS_NONE,
            whiteSpace: `normal`,
        },
        btnComment: {
            x: g_btnX(1) - 160, y: (g_sHeight / 2) + 150, w: 140, h: 50, siz: 20, border: `solid 1px #999999`,
        },

        lblMusicSelect: {
            x: g_btnX(1 / 4), y: g_sHeight / 2 - 90,
            w: g_btnWidth(5 / 8), h: 206, siz: 14, border: `solid 1px #006666`,
            align: C_ALIGN_LEFT, padding: `0 10px`, display: `inline-block`,
        },
        lblMusicSelectDetail: {
            x: g_btnX(1 / 4), y: g_sHeight / 2 - 45,
            w: g_btnWidth(5 / 8), h: 35, siz: 14,
            align: C_ALIGN_LEFT, padding: `0 10px`, display: `inline-block`,
            pointerEvents: C_DIS_INHERIT,
        },
        btnStart_music: {
            x: g_btnX(27 / 32), y: g_sHeight / 2 - 90,
            w: g_btnWidth(1 / 16), h: 206, siz: 24, padding: `0 10px`,
            border: `solid 1px #006666`,
        },
        btnMusicSelectPrev: {
            x: g_btnX(1 / 4), y: g_sHeight / 2 - 134,
            w: 30, h: 40, siz: 20, padding: `0 10px`,
            border: `solid 1px #666600`,
        },
        btnMusicSelectNext: {
            x: g_btnX(1 / 4), y: g_sHeight / 2 + 120,
            w: 30, h: 40, siz: 20, padding: `0 10px`,
            border: `solid 1px #666600`,
        },
        btnMusicSelectRandom: {
            x: g_btnX(1 / 4) - 80, y: g_sHeight / 2 - 134,
            w: 55, h: 40, siz: 14, padding: `0 10px`,
            border: `solid 1px #666666`,
        },
        btnKeyTitle: {
            y: 0, w: 35, h: 16, siz: 14,
            border: `solid 1px #666666`,
        },
        lblMusicCnt: {
            x: g_btnX(1 / 4) - 80, y: g_sHeight / 2 - 90,
            w: 80, h: 20, siz: 14, align: C_ALIGN_CENTER,
        },
        lblComment_music: {
            x: g_btnX(1 / 4) + 10, y: g_sHeight / 2 + 15, w: g_btnWidth(7 / 12) - 5, h: 100,
            siz: g_limitObj.difSelectorSiz, align: C_ALIGN_LEFT,
            overflow: C_DIS_AUTO, whiteSpace: `normal`,
        },
        lblDifNameInfoM: {
            w: 180, siz: 12, align: C_ALIGN_LEFT, pointerEvents: C_DIS_AUTO, lineHeight: `16px`,
        },
        lblDiffiInfoM: {
            x: 180, w: 20, siz: 12, align: C_ALIGN_RIGHT, lineHeight: `16px`, fontWeight: `bold`,
        },
        lblNotesInfoM: {
            x: 220, w: 150, siz: 12, align: C_ALIGN_LEFT, lineHeight: `16px`,
        },
        lblCommentInfoM: {
            siz: g_limitObj.difSelectorSiz, align: C_ALIGN_LEFT, pointerEvents: C_DIS_AUTO,
        },
        btnBgmMute: {
            x: g_btnX() + 90, y: g_sHeight - 105, w: 40, h: 35, siz: 30,
        },
        lblBgmVolume: {
            x: g_btnX(), y: g_sHeight - 85, w: g_btnWidth(1 / 4), h: 20, siz: 12, align: C_ALIGN_LEFT,
        },
        btnBgmVolume: {
            x: g_btnX() + 20, y: g_sHeight - 70, w: g_btnWidth(1 / 4) - 40, h: 20, siz: 14,
        },
        btnBgmVolumeL: {
            x: g_btnX(), y: g_sHeight - 70, w: 20, h: 20, siz: 12,
        },
        btnBgmVolumeR: {
            x: g_btnX() + g_btnWidth(1 / 4) - 20, y: g_sHeight - 70, w: 20, h: 20, siz: 12,
        },

        /** データ管理 */
        btnResetBack: {
            x: g_btnX(), y: g_sHeight - 20, w: g_btnWidth(1 / 4), h: 16, siz: 12,
        },
        btnPrecond: {
            x: g_btnX(1 / 4), y: g_sHeight - 20, w: g_btnWidth(1 / 4), h: 16, siz: 12,
            visibility: g_isDebug ? `visible` : `hidden`,
        },
        btnSafeMode: {
            x: g_btnX(), siz: 18,
        },
        dataDelMsg: {
            x: 0, y: 65, w: g_sWidth, h: 20, siz: g_limitObj.mainSiz,
        },
        btnResetN: {
            x: g_btnX(1 / 3), y: g_sHeight - 100, w: g_btnWidth(1 / 3), h: g_limitObj.btnHeight,
        },
        btnUndo: {
            x: g_btnX(2 / 3), y: g_sHeight - 100, w: g_btnWidth(1 / 3), h: g_limitObj.btnHeight,
        },
        lblWorkDataView: {
            x: g_btnX(1 / 3) + 10, y: 100, w: g_btnWidth(7 / 12), h: g_sHeight / 4, siz: 12, align: C_ALIGN_LEFT,
            overflow: C_DIS_AUTO, background: `#222222`, color: `#cccccc`,
            whiteSpace: `nowrap`,
        },
        lblKeyDataView: {
            x: g_btnX(1 / 3) + 10, y: 100 + g_sHeight / 4 + 10, w: g_btnWidth(7 / 12), h: g_sHeight * 3 / 4 - 215, siz: 12, align: C_ALIGN_LEFT,
            overflow: C_DIS_AUTO, background: `#222222`, color: `#cccccc`,
            whiteSpace: `nowrap`,
        },
        lblPrecondView: {
            x: g_btnX(), y: 110, w: g_btnWidth(1), h: g_sHeight - 140, siz: 12, align: C_ALIGN_LEFT,
            overflow: C_DIS_AUTO, background: `#222222`, color: `#cccccc`,
            whiteSpace: `nowrap`,
        },
        btnWorkStorage: {
            x: g_btnX(1) - 140, y: 100, w: 70, h: 20, siz: 16,
        },
        btnKeyStorage: {
            x: g_btnX(1) - 140, y: 100 + g_sHeight / 4 + 10, w: 70, h: 20, siz: 16,
        },
        btnPrecondView: {
            x: g_btnX(1) - 90, y: 110, w: 70, h: 20, siz: 16,
        },

        /** 設定画面 */
        btnBack: {
            x: g_btnX(),
        },
        btnKeyConfig: {
            x: g_btnX(1 / 3),
        },
        btnPlay: {
            x: g_btnX(2 / 3),
        },
        btnSwitchSetting: {
            x: g_sWidth / 2 + 175 - g_limitObj.setMiniWidth / 2, y: 25, w: g_limitObj.setMiniWidth, h: 40,
        },
        btnSave: {
            x: g_btnX(), y: 5, w: g_btnWidth(1 / 5), h: 16, siz: 12,
            title: g_msgObj.dataSave, borderStyle: `solid`,
        },
        btnGuide: {
            x: g_btnX(), y: g_sHeight - 50, w: 50, h: 30, siz: 14,
        },
        btnSettingSummary: {
            x: g_btnX(), y: g_sHeight - 200, w: g_limitObj.setMiniWidth / 2, h: 100,
        },
        lblSummaryHeader: {
            x: 0, y: 0, w: 150, h: 20, siz: 16, align: C_ALIGN_LEFT,
        },
        lblSummaryEnvironment: {
            x: 150, y: 5, w: g_btnWidth() - 200, h: 20, siz: 12, align: C_ALIGN_LEFT,
        },
        lblSummaryDifHeader: {
            x: 0, y: 20, w: 70, h: 20, siz: 12, align: C_ALIGN_LEFT, opacity: 0.75,
        },
        lblSummaryDifInfo: {
            x: 70, y: 20, w: g_btnWidth() - 120, h: 20, siz: 12, align: C_ALIGN_LEFT,
        },
        lblSummaryPlaystyleHeader: {
            x: 0, y: 35, w: 70, h: 20, siz: 12, align: C_ALIGN_LEFT, opacity: 0.75,
        },
        lblSummaryPlaystyleInfo: {
            x: 70, y: 35, w: g_btnWidth() - 120, h: 20, siz: 12, align: C_ALIGN_LEFT,
        },
        lblSummaryDisplayHeader: {
            x: 0, y: 50, w: 70, h: 20, siz: 12, align: C_ALIGN_LEFT, opacity: 0.75,
        },
        lblSummaryDisplayInfo: {
            x: 70, y: 50, w: g_btnWidth() - 120, h: 20, siz: 12, align: C_ALIGN_LEFT,
        },
        lblSummaryDisplay2Info: {
            x: 70, y: 65, w: g_btnWidth() - 120, h: 20, siz: 12, align: C_ALIGN_LEFT,
        },

        lblGuideCount: {
            x: 72, y: 7, w: 60, h: 20, siz: 12, align: C_ALIGN_LEFT,
        },
        btnGuideBase: {
            y: 4, w: 70, h: 26, siz: 14,
        },

        btnKeymodeHelp: {
            x: 150, y: -10, w: 15, h: 30, siz: 16, title: g_msgObj.keymodeHelp,
            border: `solid 1px #666666`, borderRadius: 5,
        },
        lblMusicInfo: {
            x: g_btnX(1 / 4), y: 0, w: g_btnWidth(3 / 4), h: 20, align: C_ALIGN_RIGHT
        },
        lblBaseSpd: {
            x: g_sWidth - 100, y: 11, w: 100, h: 20, siz: 13, align: C_ALIGN_RIGHT
        },
        lblSpeedChange: {
            x: -37.5, y: -15, w: 50, h: g_limitObj.setLblHeight,
            siz: 12, align: C_ALIGN_CENTER,
        },
        btnSpeedChange: {
            x: -30, y: 0, w: 30, h: g_limitObj.setLblHeight - 5,
            siz: g_limitObj.difSelectorSiz, borderStyle: `solid`,
        },
        btnReverse: {
            x: 160, y: 0, w: 90, h: 21, siz: g_limitObj.difSelectorSiz, borderStyle: `solid`,
        },
        lblExcessive: {
            x: 0, y: 27, w: 100, h: 18, siz: 12,
        },
        btnExcessive: {
            x: 0, y: 25, w: 100, h: 21, siz: g_limitObj.difSelectorSiz, borderStyle: `solid`,
        },
        lblGauge2: {
            x: g_limitObj.setLblLeft - 55, y: g_limitObj.setLblHeight,
            w: 305, h: g_limitObj.setLblHeight * 2, siz: 11,
        },
        lnkFadein: {
            x: g_limitObj.setLblLeft, y: 0,
        },
        lblFadeinBar: {
            x: g_limitObj.setLblLeft, y: 0, type: `range`,
        },
        lnkAdjustment1: {
            x: g_limitObj.setLblLeft, y: -3, w: g_limitObj.setLblWidth, h: g_limitObj.setLblHeight,
            siz: g_limitObj.adjustmentViewSiz,
        },
        lnkAdjustment2: {
            x: g_limitObj.setLblLeft, y: 10, w: g_limitObj.setLblWidth, h: g_limitObj.setLblHeight,
            siz: g_limitObj.adjustmentViewOrgSiz,
        },

        /** 設定: 譜面明細子画面 */
        lblTooldif: {
            y: 5, w: 250, siz: g_limitObj.jdgCntsSiz,
        },
        dataTooldif: {
            x: 270, y: 3, w: 160, siz: 18,
        },
        lblDouji: {},
        lblTate: {
            x: 270,
        },
        dataDouji: {
            x: 200, w: 160,
        },
        dataTate: {
            x: 345, w: 160,
        },
        lblArrowInfo: {
            x: 130, y: 45, w: 290, siz: g_limitObj.jdgCntsSiz,
        },
        dataArrowInfo: {
            x: 270, y: 45, w: 160, siz: g_limitObj.jdgCntsSiz,
        },
        lblArrowInfo2: {
            x: 130, y: 70, w: 200, h: 90,
        },
        dataArrowInfo2: {
            x: 140, y: 70, w: (g_sWidth - 500) / 2 + 275, h: 150, overflow: C_DIS_AUTO,
        },
        lnkDifInfo: {
            w: g_limitObj.difCoverWidth, h: 20, borderStyle: `solid`,
        },
        lnkHighScore: {
            w: g_limitObj.difCoverWidth, h: 20, borderStyle: `solid`,
        },
        lblHRank: {
            x: 290, y: 145, w: 120, h: 20, siz: 50, align: C_ALIGN_CENTER,
        },
        lblSpdHeader: {
            x: 5, y: 190, w: 100, h: 20, siz: g_limitObj.difSelectorSiz, align: C_ALIGN_LEFT,
        },
        lblSpdBase: {
            x: 0, y: 210, w: 40, h: 20, siz: 11.5, fontWeight: `bold`,
        },
        lblSpdOverall: {
            x: 40, y: 210, w: 40, h: 20, siz: 11.5,
            color: g_graphColorObj.speedChara, fontWeight: `bold`,
        },
        lblSpdBoost: {
            x: 80, y: 210, w: 40, h: 20, siz: 11.5,
            color: g_graphColorObj.boostChara, fontWeight: `bold`,
        },
        lblSpdTotal: {
            x: 5, y: 225, w: 100, h: 20, siz: g_limitObj.difSelectorSiz,
            align: C_ALIGN_LEFT, fontWeight: `bold`,
        },
        lblSpdFrame: {
            x: 70, y: 228, w: 50, h: 20, siz: 12, fontWeight: `bold`,
        },
        btnSpdCursorL: {
            x: 85, y: 190, w: 15, h: 20, siz: 12,
        },
        btnSpdCursorR: {
            x: 100, y: 190, w: 15, h: 20, siz: 12,
        },
        lnkSpeedTarget: {
            x: 0, y: 107, w: g_limitObj.difCoverWidth, h: 20, siz: 14, btnStyle: `Tweet`,
        },
        lnkMiniMapRev: {
            w: g_limitObj.difCoverWidth, h: 20, borderStyle: `solid`,
        },

        /** ディスプレイ画面 */
        scMsg: {
            x: g_btnX() + 50, y: g_sHeight - 45, w: g_btnWidth() - 50, h: 20,
        },
        sdDesc: {
            x: 0, y: 65, w: g_sWidth, h: 20, siz: g_limitObj.mainSiz,
        },
        lblAppearancePos: {
            x: g_limitObj.setLblLeft, y: 20, siz: 12, align: C_ALIGN_CENTER,
        },
        lblAppearanceBar: {
            x: g_limitObj.setLblLeft, y: 15, type: `range`,
        },
        lnkLockBtn: {
            x: g_limitObj.setLblLeft + g_limitObj.setLblWidth - 40, y: 0, w: 40, h: g_limitObj.setLblHeight, siz: 12,
            borderStyle: `solid`,
        },
        lblDisplayPreview: {
            x: g_sWidth / 2 - 100, y: 0, w: 200, h: 20, siz: 24,
        },
        btnDisplayPreview: {
            x: g_btnX() + Math.floor((g_btnWidth() - 80) / 2), y: 3, w: 80, h: 18, siz: 11,
            title: g_msgObj.displayPreview,
        },
        btnDisplayReset: {
            x: g_btnX() + g_btnWidth() - 80, y: 3, w: 80, h: 18, siz: 11,
        },
        lblRingSetting: {
            x: g_sWidth / 2 - 100, y: 0, w: 200, h: 20, siz: 24,
        },
        btnRingSetting: {
            x: g_btnX() + Math.floor((g_btnWidth() - 80) / 2), y: 3, w: 80, h: 18, siz: 11,
            title: g_msgObj.ringSetting,
        },
        btnRingClose: {
            x: g_btnX() + g_btnWidth() - 80, y: 3, w: 80, h: 18, siz: 11,
        },
        lblDisplayPreviewMsg: {
            x: g_btnX(), y: g_sHeight - 40, w: g_btnWidth(), h: 20, siz: 14,
        },
        lblDisplayPreviewMsg2: {
            x: g_btnX(), y: g_sHeight - 25, w: g_btnWidth(), h: 20, siz: 14,
        },
        previewScoreDisabled: {
            x: g_headerObj.playingWidth - 80, y: 20, w: 70, h: 200,
        },
        previewLifeDisabled: {
            x: 5, y: 50, w: 15, h: g_headerObj.playingHeight - 100,
        },
        previewLifeFrzDisabled: {
            x: 0, y: 70, w: 5, h: g_headerObj.playingHeight - 120,
        },
        previewMusicInfoDisabled: {
            x: 5, y: g_headerObj.playingHeight - 50, w: g_headerObj.playingWidth - 125, h: 40,
        },
        previewGaugeNameDisabled: {
            x: 0, y: 10, w: 110, h: 18,
        },
        previewLifeBack: {
            x: 5, y: 50, w: 15, h: g_headerObj.playingHeight - 100,
        },
        previewLifeBar: {
            x: 5, y: 50 + (g_headerObj.playingHeight - 100) * 0.3,
            w: 15, h: (g_headerObj.playingHeight - 100) * 0.7,
        },
        previewLifeNum: {
            x: 0, y: 30, w: 70, h: 20,
            siz: g_limitObj.jdgCntsSiz, align: C_ALIGN_CENTER,
        },
        previewFrzLifeBack: {
            x: 0, y: 50, w: 4, h: g_headerObj.playingHeight - 100,
        },
        previewFrzLifeBar: {
            x: 0, y: 50 + (g_headerObj.playingHeight - 100) * 0.7,
            w: 4, h: (g_headerObj.playingHeight - 100) * 0.3,
        },
        previewHitPosText: {
            w: 60, h: 16, siz: 14, color: `#33aaff`,
            fontFamily: `monospace`, fontWeight: `bold`,
        },

        /** キーコンフィグ画面 */
        scKcMsg: {
            x: g_btnX(), y: g_sHeight - 50, w: g_btnWidth(1 / 4), h: 20,
        },
        kcMsg: {
            x: g_btnX() + 50, y: g_sHeight - 35, w: g_btnWidth() - 50, h: 20, siz: g_limitObj.mainSiz,
        },
        kcMsg2: {
            x: g_btnX() + 50, y: g_sHeight - 20, w: g_btnWidth() - 50, h: 20, siz: g_limitObj.mainSiz,
        },
        kcDesc: {
            x: g_btnX() + 50, y: 68, w: g_btnWidth() - 100, h: 20,
        },
        kcShuffleDesc: {
            x: g_btnX() + 50, y: 85, w: g_btnWidth() - 100, h: 20,
        },
        pickPos: {
            x: 0, w: 50, h: 15, siz: 11, align: C_ALIGN_LEFT, background: `#${g_headerObj.baseBrightFlg ? `eeeeee` : `111111`}80`,
        },
        lnkColorR: {
            x: 0, y: -20, w: 30, h: 20, siz: 14, title: g_msgObj.pickColorR,
        },
        lnkColorCopy: {
            x: 30, y: -20, w: 30, h: 20, siz: 14, title: g_msgObj.pickColorCopy,
        },
        lnkColorReset: {
            x: 0, y: 280, w: 50, h: 20, siz: 14, title: g_msgObj.pickColorReset,
        },
        lblkey: {
            x: g_sWidth - 80, y: 90, w: 60, h: 20, siz: 14,
        },
        lnkKeySwitch: {
            x: g_sWidth - 60, w: 50, h: 20, siz: 14,
        },
        btnKbPreview: {
            x: g_btnX() + Math.floor((g_btnWidth() - 80) / 2), y: 3, w: 80, h: 18, siz: 11,
            title: g_msgObj.displayPreview,
        },
        btnKcKeyLock: {
            x: g_btnX() + Math.floor((g_btnWidth() - 80) / 2) - 90, y: 3, w: 80, h: 18, siz: 11,
            title: g_msgObj.keyLock,
        },
        btnKcGuide: {
            x: g_btnX(), y: g_sHeight - 30, w: 50, h: 30, siz: 14,
        },

        btnKcBack: {
            x: g_btnX(1 / 3), y: g_sHeight - 75,
            w: g_btnWidth(1 / 3), h: g_limitObj.btnHeight / 2, siz: g_limitObj.btnSiz * 2 / 3,
        },
        lblPattern: {
            x: g_btnX(1 / 6), y: g_sHeight - 100, w: g_btnWidth() / 3, h: g_limitObj.btnHeight / 2,
        },
        btnPtnChangeR: {
            x: g_btnX(1 / 2), y: g_sHeight - 100,
            w: g_btnWidth(1 / 9), h: g_limitObj.btnHeight / 2, siz: g_limitObj.btnSiz * 2 / 3,
        },
        btnPtnChangeL: {
            x: g_btnX(1 / 18), y: g_sHeight - 100,
            w: g_btnWidth(1 / 9), h: g_limitObj.btnHeight / 2, siz: g_limitObj.btnSiz * 2 / 3,
        },
        btnPtnChangeRR: {
            x: g_btnX(11 / 18), y: g_sHeight - 100,
            w: g_btnWidth(1 / 18), h: g_limitObj.btnHeight / 2, siz: g_limitObj.btnSiz * 2 / 3,
        },
        btnPtnChangeLL: {
            x: g_btnX(), y: g_sHeight - 100,
            w: g_btnWidth(1 / 18), h: g_limitObj.btnHeight / 2, siz: g_limitObj.btnSiz * 2 / 3,
        },
        btnKcReset: {
            x: g_btnX(), y: g_sHeight - 75,
            w: g_btnWidth(1 / 3), h: g_limitObj.btnHeight / 2, siz: g_limitObj.btnSiz * 2 / 3,
            title: g_msgObj.kcReset,
        },
        scTitleBack: {
            x: g_btnX(1 / 4) + 20, y: g_sHeight - 50, align: C_ALIGN_LEFT,
            w: g_btnWidth(1 / 4) - 40, h: C_KYC_REPHEIGHT, siz: getFontSize2(getScMsg.TitleBack(), g_btnWidth(1 / 4) - 40, { maxSiz: 13 }),
        },
        scRetry: {
            x: g_btnX(1 / 2) + 20, y: g_sHeight - 50, align: C_ALIGN_LEFT,
            w: g_btnWidth(1 / 4) - 40, h: C_KYC_REPHEIGHT, siz: getFontSize2(getScMsg.Retry(), g_btnWidth(1 / 4) - 40, { maxSiz: 13 }),
        },
        scPause: {
            x: g_btnX(3 / 4) + 20, y: g_sHeight - 50, align: C_ALIGN_LEFT,
            w: g_btnWidth(1 / 4) - 40, h: C_KYC_REPHEIGHT, siz: getFontSize2(getScMsg.Pause(), g_btnWidth(1 / 4) - 40, { maxSiz: 13 }),
        },

        /** メイン画面 */
        stepHit: {
            x: -15, y: -15, w: C_ARW_WIDTH + 30, h: C_ARW_WIDTH + 30,
        },
        filterBar: {
            w: g_headerObj.playingWidth - 50, h: 1, styleName: `lifeBar`, opacity: 0.0625,
        },
        filterView: {
            x: g_headerObj.playingWidth - 70, y: 0, w: 10, h: 10, siz: 10, align: C_ALIGN_RIGHT,
        },
        frzHitTop: {
            x: -8, y: -8, w: C_ARW_WIDTH + 16, h: C_ARW_WIDTH + 16,
        },
        lblframe: {
            x: 0, y: 0, w: 100, h: 30, siz: 18,
        },
        lblCredit: {
            x: 125, y: g_headerObj.playingHeight - 30, w: g_headerObj.playingWidth - 125, h: 20, align: C_ALIGN_LEFT,
        },
        lblDifName: {
            x: 125, y: g_headerObj.playingHeight - 16, w: g_headerObj.playingWidth, h: 20, align: C_ALIGN_LEFT,
        },
        lblTime1: {
            x: 18, y: g_headerObj.playingHeight - 30, w: 40, h: 20, siz: g_limitObj.mainSiz, align: C_ALIGN_RIGHT,
        },
        lblTime2: {
            x: 60, y: g_headerObj.playingHeight - 30, w: 60, h: 20, siz: g_limitObj.mainSiz,
        },
        lblGaugeMode: {
            x: 5, y: 18, w: 100, h: 20, siz: 11, align: C_ALIGN_LEFT,
        },
        lifeBackObj: {
            x: 5, y: 50, w: 15, h: g_headerObj.playingHeight - 100, styleName: `lifeBar`,
        },
        lifeBackFrzObj: {
            x: 0, y: 50, w: 3.5, h: g_headerObj.playingHeight - 100, styleName: `lifeBarFrz`,
        },
        lifeBarFrz: {
            x: 0, y: 50, w: 4, h: 0, styleName: `lifeBarFrz`,
        },
        lblWord: {
            x: 100, w: g_headerObj.playingWidth - 200, h: 50,
            siz: g_limitObj.mainSiz, align: C_ALIGN_LEFT, display: `block`, margin: C_DIS_AUTO,
        },
        finishView: {
            x: g_headerObj.playingWidth / 2 - 150, y: g_headerObj.playingHeight / 2 - 50, w: 300, h: 20, siz: 50,
        },
        musicInfoOFF: {
            x: 20, animationDuration: `4.0s`, animationName: `leftToRightFade`, animationFillMode: `both`,
        },
        lblMainScHeader: {
            x: g_sWidth + g_headerObj.scAreaWidth - 85, w: 80, h: 20, siz: 12, align: C_ALIGN_RIGHT,
        },
        lblMainScKey: {
            x: g_sWidth + g_headerObj.scAreaWidth - 85, w: 80, h: 20, siz: 12, align: C_ALIGN_RIGHT,
        },
        lblPauseMark: {
            y: g_headerObj.playingY + (g_headerObj.playingHeight + g_posObj.stepYR) / 2 - 75,
            w: g_sWidth, h: 50, siz: 40, background: `#000000cc`, align: C_ALIGN_CENTER,
        },

        /** 結果画面 */
        lblRank: {
            x: 340, y: 160, w: 70, h: 50, siz: 50, align: C_ALIGN_CENTER,
        },
        lblResultPre: {
            x: g_sWidth / 2 - 150, y: 90, w: 200, h: 50, siz: 60, opacity: 0,
        },
        lblResultPre2: {
            x: g_sWidth / 2 + 50, y: 40, w: 200, h: 30, siz: 20,
        },
        btnRsBack: {
            x: g_btnX(), w: g_btnWidth(1 / 4), h: g_limitObj.btnHeight * 5 / 4, animationName: `smallToNormalY`,
        },
        btnRsCopy: {
            x: g_btnX(1 / 4), w: g_btnWidth(1 / 2), h: g_limitObj.btnHeight * 5 / 8, siz: 24, animationName: `smallToNormalY`,
        },
        btnRsTweet: {
            x: g_btnX(1 / 4), y: g_sHeight - 100 + g_limitObj.btnHeight * 5 / 8,
            w: g_btnWidth(1 / 4), h: g_limitObj.btnHeight * 5 / 8, siz: 24, animationName: `smallToNormalY`,
        },
        btnRsGitter: {
            x: g_btnX(1 / 2), y: g_sHeight - 100 + g_limitObj.btnHeight * 5 / 8,
            w: g_btnWidth(1 / 4), h: g_limitObj.btnHeight * 5 / 8, siz: 24, animationName: `smallToNormalY`,
        },
        btnRsRetry: {
            x: g_btnX(3 / 4), w: g_btnWidth(1 / 4), h: g_limitObj.btnHeight * 5 / 4, animationName: `smallToNormalY`,
        },
        btnRsCopyImage: {
            x: g_btnX(1) - 40, y: 0, w: 40, h: 40, siz: 30,
        },
        btnRsCopyClose: {
            x: g_btnX(1) - 80, y: 0, w: 80, h: 40, siz: 20,
        },
        resultImageDesc: {
            x: 0, y: g_sHeight - 30, w: g_sWidth, h: 20, siz: g_limitObj.mainSiz,
        },
    });
};

// ウィンドウ位置
const g_windowAlign = {
    left: () => {
        $id(`canvas-frame`).marginLeft = `0px`;
        $id(`canvas-frame`).marginRight = C_DIS_AUTO;
    },
    center: () => {
        $id(`canvas-frame`).margin = C_DIS_AUTO;
    },
    right: () => {
        $id(`canvas-frame`).marginLeft = C_DIS_AUTO;
        $id(`canvas-frame`).marginRight = `0px`;
    },
};

const g_imgObj = {};

// 画像ファイル
let C_IMG_ARROW = `../img/arrow.svg`;
let C_IMG_ARROWSD = `../img/arrowShadow.svg`;
let C_IMG_ONIGIRI = `../img/onigiri.svg`;
let C_IMG_AASD = `../img/aaShadow.svg`;
let C_IMG_GIKO = `../img/giko.svg`;
let C_IMG_IYO = `../img/iyo.svg`;
let C_IMG_C = `../img/c.svg`;
let C_IMG_MORARA = `../img/morara.svg`;
let C_IMG_MONAR = `../img/monar.svg`;
let C_IMG_CURSOR = `../img/cursor.svg`;
let C_IMG_FRZBAR = `../img/frzbar.svg`;
let C_IMG_LIFEBAR = `../img/frzbar.svg`;
let C_IMG_LIFEBORDER = `../img/borderline.svg`;
let C_IMG_TITLE_ARROW;

if (typeof loadBinary === C_TYP_FUNCTION) {
    loadBinary();
}

// jsファイル
const C_JSF_CUSTOM = `danoni_custom.js`;
const C_JSF_BLANK = `danoni_blank.js`;

// ディレクトリパス
const C_DIR_JS = `../js/`;
const C_DIR_CSS = `../css/`;
const C_DIR_MUSIC = `../music/`;
const C_DIR_SOUND = `../sound/`;
const C_DIR_SKIN = `../skin/`;

// カレントディレクトリマーク
const C_MRK_CURRENT_DIRECTORY = `(..)`;

// デフォルトセット（リモート取得対象）
const g_defaultSets = {
    skinType: [`default`, `light`, `skyblue`, `sidemenu`, `tile`],
    imgType: [``, `classic`, `classic-thin`, `note`],
    imgList: [],
};

/**
 * カスタム画像セットの設定（サーバ上の場合のみ有効）
 * 
 * 用途としては、StepRtnにて既定種以外のオブジェクトを指定するときに使用することを想定
 * 例：stepRtn7i_0: [`giko2`, `onigiri`, `iyo`, 0, -90, 90, 180],
 *     この場合は、`giko2`について giko2.svg(png), giko2Shadow.svg, giko2StepHit.svg というファイルを
 *     個別にimgフォルダに入れておくことで使用できるようにする（現状、回転には非対応）
 * 
 * @param {string} _name 追加するオブジェクト種の名前
 * @param {string} _baseDir ベースディレクトリ
 * @param {string} _exp 拡張子 
 */
const reloadImgCustomObj = (_name, _baseDir = ``, _exp = `svg`) => {
    const baseDir = (_baseDir === `` ? `` : `${_baseDir}/`);
    g_imgObj[_name] = `../img/${baseDir}${_name}.${_exp}`;
    g_imgObj[`${_name}Shadow`] = `../img/${baseDir}${_name}Shadow.${_exp}`;
    g_imgObj[`${_name}Step`] = `../img/${baseDir}${_name}.${_exp}`;
    g_imgObj[`${_name}StepHit`] = `../img/${baseDir}${_name}StepHit.${_exp}`;
};

/**
 * 画像セットのリセット処理（サーバ上の場合のみ有効）
 * 下記のreloadImgObjとセットで使用して有効になる
 * @param {string} _baseDir 
 * @param {string} _exp 
 */
const resetImgs = (_baseDir = ``, _exp = `svg`) => {
    const baseDir = (_baseDir === `` ? `` : `${_baseDir}/`);
    C_IMG_ARROW = `../img/${baseDir}arrow.${_exp}`;
    C_IMG_ARROWSD = `../img/${baseDir}arrowShadow.${_exp}`;
    C_IMG_ONIGIRI = `../img/${baseDir}onigiri.${_exp}`;
    C_IMG_AASD = `../img/${baseDir}aaShadow.${_exp}`;
    C_IMG_GIKO = `../img/${baseDir}giko.${_exp}`;
    C_IMG_IYO = `../img/${baseDir}iyo.${_exp}`;
    C_IMG_C = `../img/${baseDir}c.${_exp}`;
    C_IMG_MORARA = `../img/${baseDir}morara.${_exp}`;
    C_IMG_MONAR = `../img/${baseDir}monar.${_exp}`;
    C_IMG_CURSOR = `../img/${baseDir}cursor.${_exp}`;
    C_IMG_FRZBAR = `../img/${baseDir}frzbar.${_exp}`;
    C_IMG_LIFEBAR = `../img/${baseDir}frzbar.${_exp}`;
    C_IMG_LIFEBORDER = `../img/${baseDir}borderline.${_exp}`;

    if (g_presetObj.customImageList !== undefined) {
        g_presetObj.customImageList.forEach(image => reloadImgCustomObj(image, _baseDir, _exp));
    }
};

const reloadImgObj = () => {
    g_imgObj.arrow = C_IMG_ARROW;
    g_imgObj.arrowShadow = C_IMG_ARROWSD;
    g_imgObj.onigiri = C_IMG_ONIGIRI;
    g_imgObj.onigiriShadow = C_IMG_AASD;
    g_imgObj.giko = C_IMG_GIKO;
    g_imgObj.gikoShadow = C_IMG_AASD;
    g_imgObj.iyo = C_IMG_IYO;
    g_imgObj.iyoShadow = C_IMG_AASD;
    g_imgObj.c = C_IMG_C;
    g_imgObj.cShadow = C_IMG_AASD;
    g_imgObj.morara = C_IMG_MORARA;
    g_imgObj.moraraShadow = C_IMG_AASD;
    g_imgObj.monar = C_IMG_MONAR;
    g_imgObj.monarShadow = C_IMG_AASD;

    g_imgObj.arrowStep = C_IMG_ARROW;
    g_imgObj.arrowShadowStep = C_IMG_ARROWSD;
    g_imgObj.onigiriStep = C_IMG_ONIGIRI;
    g_imgObj.onigiriShadowStep = C_IMG_AASD;
    g_imgObj.gikoStep = C_IMG_GIKO;
    g_imgObj.gikoShadowStep = C_IMG_AASD;
    g_imgObj.iyoStep = C_IMG_IYO;
    g_imgObj.iyoShadowStep = C_IMG_AASD;
    g_imgObj.cStep = C_IMG_C;
    g_imgObj.cShadowStep = C_IMG_AASD;
    g_imgObj.moraraStep = C_IMG_MORARA;
    g_imgObj.moraraShadowStep = C_IMG_AASD;
    g_imgObj.monarStep = C_IMG_MONAR;
    g_imgObj.monarShadowStep = C_IMG_AASD;

    g_imgObj.arrowStepHit = C_IMG_ARROW;
    g_imgObj.onigiriStepHit = C_IMG_ONIGIRI;
    g_imgObj.gikoStepHit = C_IMG_GIKO;
    g_imgObj.iyoStepHit = C_IMG_IYO;
    g_imgObj.cStepHit = C_IMG_C;
    g_imgObj.moraraStepHit = C_IMG_MORARA;
    g_imgObj.monarStepHit = C_IMG_MONAR;

    g_imgObj.cursor = C_IMG_CURSOR;
    g_imgObj.frzBar = C_IMG_FRZBAR;
    g_imgObj.lifeBar = C_IMG_LIFEBAR;
    g_imgObj.lifeBarFrz = C_IMG_LIFEBAR;
    g_imgObj.lifeBorder = C_IMG_LIFEBORDER;

    g_imgObj.titleArrow = C_IMG_TITLE_ARROW;
};
reloadImgObj();
Object.keys(g_imgObj).forEach(key => g_defaultSets.imgList.push(key));

// g_imgObjのうち、初期読込するリスト
const g_imgInitList = [
    `arrow`, `arrowShadow`, `onigiri`, `onigiriShadow`,
    `giko`, `iyo`, `c`, `morara`, `monar`, `cursor`, `frzBar`, `lifeBorder`,
];

// 読込対象の画像拡張子
let g_imgExtensions = [`png`, `gif`, `bmp`, `jpg`, `jpeg`, `svg`];

// オブジェクト種別
const g_typeLists = {
    arrow: [`arrow`, `dummyArrow`, `frz`, `dummyFrz`],
    color: [`color`, `acolor`],
    arrowColor: [``, `Shadow`],
    frzColor: [`Normal`, `NormalBar`, `Hit`, `HitBar`, `NormalShadow`, `HitShadow`],
    dataList: [
        `Arrow`, `FrzArrow`, `FrzLength`,
        `Color`, `ColorCd`, `ColorShadow`, `ColorShadowCd`,
        `ScrollchArrow`, `ScrollchStep`, `ScrollchArrowDir`, `ScrollchStepDir`,
        `ScrollchArrowLayerGroup`, `ScrollchStepLayerGroup`, `ScrollchArrowLayerTrans`, `ScrollchStepLayerTrans`,
        `FColorNormal`, `FColorNormalCd`, `FColorNormalBar`, `FColorNormalBarCd`,
        `FColorNormalShadow`, `FColorNormalShadowCd`,
        `FColorHit`, `FColorHitCd`, `FColorHitBar`, `FColorHitBarCd`,
        `FColorHitShadow`, `FColorHitShadowCd`,
        `ArrowCssMotion`, `ArrowCssMotionName`, `ArrowMovLock`, `ArrowInitManual`,
        `FrzCssMotion`, `FrzCssMotionName`, `FrzMovLock`, `FrzInitManual`,
        `ArrowColorChangeAll`, `FrzColorChangeAll`,
    ],
};

// Motionオプション配列の基準位置
const C_MOTION_STD_POS = 15;

// キーブロック対象(KeyBoardEvent.codeを指定)
const C_BLOCK_KEYS = [
    `Backspace`, `Tab`, `Enter`, `ControlLeft`, `ControlRight`, `AltLeft`, `AltRight`, `Space`,
    `PageUp`, `PageDown`, `End`, `Home`,
    `ArrowLeft`, `ArrowDown`, `ArrowUp`, `ArrowRight`, `Delete`,
    `F1`, `F2`, `F3`, `F4`, `F6`, `F7`, `F8`, `F9`, `F10`, `F11`, `F12`, `F13`, `F14`, `F15`, `Escape`
];

/**
 * 特殊文字列の置き換えリスト
 * (置き換え元、置き換え先の組で二次元配列として定義。主にreplaceStr関数で使用)
 * - 先に合致したものを置換するため、複雑なパターンは先に配置する必要がある
 * 
 * @property {string[][]} escape 特殊文字 -> エスケープ文字列
 * @property {string[][]} escapeTag CW Edition定義の特殊文字列 -> エスケープ文字列
 * @property {string[][]} unEscapeTag エスケープ文字列 -> 特殊文字
 * @property {string[][]} escapeCode 使用禁止文字の無効化
 * @property {string[][]} musicNameSimple 曲名中の改行タグ -> 空白化
 * @property {string[][]} musicNameMultiLine 曲名中の特殊改行タグ -> 通常タグ化
 * @property {string[][]} frzName 矢印データ名 -> フリーズアローデータ名
 * @property {string[][]} keyCtrlName キー割当正式名 -> 略名
 * @property {string[][]} colorPatternName 色変化指定先略名 -> 正式名
 * @property {string[][]} targetPatternName 色変化指定先略名(all) -> 正式適用先(g0～g49)
 * @property {string[][]} gaugeParamName ゲージ数式用略名 -> 計算式 ({0}にはscoreIdが入る)
 */
const g_escapeStr = {
    escape: [[`&`, `&amp;`], [`<`, `&lt;`], [`>`, `&gt;`], [`"`, `&quot;`]],
    escapeTag: [
        [`*amp*`, `&amp;`], [`*pipe*`, `|`], [`*dollar*`, `$`], [`*rsquo*`, `&rsquo;`],
        [`*quot*`, `&quot;`], [`*comma*`, `&sbquo;`], [`*squo*`, `&#39;`], [`*bkquo*`, `&#96;`],
        [`*lt*`, `&lt;`], [`*gt*`, `&gt;`], [`*lbrace*`, `{`], [`*rbrace*`, `}`],
    ],
    unEscapeTag: [
        [`&amp;`, `&`], [`&rsquo;`, `’`], [`&quot;`, `"`], [`&sbquo;`, `,`],
        [`&lt;`, `<`], [`&gt;`, `>`], [`&#39;`, `'`], [`&#96;`, `\``],
    ],
    escapeCode: [
        [`<script>`, ``], [`</script>`, ``],
    ],
    musicNameSimple: [
        [`<br>`, ` `], [`<nbr>`, ``], [`<dbr>`, `　`],
    ],
    musicNameMultiLine: [
        [`<nbr>`, `<br>`], [`<dbr>`, `<br>`],
    ],
    frzName: [
        [`leftdia`, `frzLdia`], [`rightdia`, `frzRdia`],
        [`left`, `frzLeft`], [`down`, `frzDown`], [`up`, `frzUp`], [`right`, `frzRight`],
        [`space`, `frzSpace`], [`iyo`, `frzIyo`], [`gor`, `frzGor`], [`oni`, `foni`],
    ],
    keyCtrlName: [
        [`ShiftLeft`, `Shift`], [`ControlLeft`, `Control`], [`AltLeft`, `Alt`],
        [`Digit`, `D`], [`Numpad`, `N`], [`Semicolon`, `;`],
        [`Multiply`, `*`], [`Add`, `+`], [`Subtract`, `-`], [`Decimal`, `.`], [`Divide`, `Div`],
        [`Quote`, `Ja-Colon`], [`BracketLeft`, `Ja-@`], [`BracketRight`, `Ja-[`],
        [`Backslash`, `Ja-]`], [`Equal`, `Ja-^`],
    ],
    colorPatternName: [
        [`AR`, `Arrow`], [`AS`, `ArrowShadow`],
        [`NA`, `Normal`], [`NB`, `NormalBar`], [`NS`, `NormalShadow`],
        [`HA`, `Hit`], [`HB`, `HitBar`], [`HS`, `HitShadow`],
        [`FN`, `Normal/NormalBar`], [`FH`, `Hit/HitBar`], [`FS`, `NormalShadow/HitShadow`],
        [`AF`, `Arrow/Normal/NormalBar/Hit/HitBar`],
        [`FrzNormal`, `Normal/NormalBar`], [`FrzHit`, `Hit/HitBar`],
        [`FrzShadow`, `NormalShadow/HitShadow`],
        [`Frz`, `Normal/NormalBar/Hit/HitBar`],
    ],
    targetPatternName: [
        [`all`, [...Array(50).keys()].map(i => `g${i}`).join(`/`)],
    ],
    gaugeParamName: [
        [`arrow[]`, `sumData(g_detailObj.arrowCnt[{0}])`],
        [`frz[]`, `sumData(g_detailObj.frzCnt[{0}])`],
        [`all[]`, `(sumData(g_detailObj.arrowCnt[{0}]) + sumData(g_detailObj.frzCnt[{0}]))`],
        [`maxlife[]`, `g_headerObj.maxLifeVal`],
    ],
    editorKey: [
        [`ArrowLeft`, `KeyU`],
        [`ArrowDown`, `KeyI`],
        [`ArrowUp`, `Digit8`],
        [`ArrowRight`, `KeyO`],
        [`Space`, `KeyG`],
        [`KeyB`, `KeyH`],
        [`Enter`, `BackSlash`],
        [`ShiftLeft`, `KeyZ`],
        [`ShiftRight`, `Slash`],
        [`Tab`, `KeyQ`],
    ]
};

/** 絵文字管理用 */
const g_emojiObj = {
    checkMark: `&#x2714;`,    // チェックマーク (check mark)
    crossMark: `&#x274c;`,    // バツ (cross mark)
    policeLight: `&#x1f6a8;`, // パトランプ (police car light)
    muted: `&#x1f507;`,       // 無音のスピーカー (muted speaker)
    speaker: `&#x1f50a;`,     // 音量大のスピーカー (speaker high volume)
    shield: `&#x1f6e1;`,      // 盾 (shield)
    memo: `&#x1f4dd;`,        // メモ (memo)
    musical: `&#x1f3b5;`,     // 音符 (musical note)
    camera: `&#x1f4f7;`,      // カメラ (camera)
    locked: `&#x1f512;`,      // 鍵 (locked)
    unlocked: `&#x1f513;`,    // 鍵開 (unlocked)
    expand: `&#x26f6;`,       // 全画面 (fullscreen)
    back: `&#x2190;`,         // 左矢印 (leftwards arrow)
    retry: `&#x21ba;`,        // 反時計回りの矢印 (anticlockwise arrow)
    play: `&#x25b6;&#xfe0e;`, // 再生 (play / テキスト表示を明示)
    pause: `&#10074;&#10074;`, // 一時停止 (pause)
    close: `&#x2715;`,        // 閉じる (close)

    Speed: `&#x23e9;`,
    Motion: `&#x1f680;`,
    Scroll: `↑↓`,
    Reverse: `↑↓`,
    Shuffle: `&#x1f500;`,
    Gauge: `&#x1f49e;`,
    Appearance: `&#x1f313;`,
    PlayWindow: `&#x1f4bb;`,
    StepArea: `&#x2b05;&#x2b07;`,
    FrzReturn: `&#x1f504;`,
    Shaking: `&#x1f4f3;`,
    Effect: `&#x1f4ab;`,
    Camoufrage: `&#x1f3ad;`,
    Swapping: `⇄`,
};

/** 設定・オプション画面用共通 */
const g_graphColorObj = {
    max: `#993333cc`,
    default: `#999999cc`,
    max2Push: `#9933cccc`,
    default2Push: `#777777cc`,
    max3Push: `#003399cc`,
    default3Push: `#555555cc`,

    speed: `#cc3333`,
    speedChara: `#cc6666`,
    boost: `#999900`,
    boostChara: `#999966`,

    clear: `#33cc33`,
    failed: `#cc3333`,
};

const g_settingBtnObj = {
    chara: {
        L: `<`,
        LL: `<`,
        LLL: `-`,
        HL: ``,
        R: `>`,
        RR: `>`,
        RRR: `+`,
        HR: ``,
        D: `↓`,
        U: `↑`,
    },
    pos: {
        L: g_limitObj.setLblLeft - g_limitObj.setMiniWidth,
        LL: g_limitObj.setLblLeft,
        LLL: g_limitObj.setLblLeft + g_limitObj.setMiniWidth + 1,
        HL: g_limitObj.setLblLeft,
        R: g_limitObj.setLblLeft + g_limitObj.setLblWidth,
        RR: g_limitObj.setLblLeft + g_limitObj.setLblWidth - g_limitObj.setMiniWidth,
        RRR: g_limitObj.setLblLeft + g_limitObj.setLblWidth - g_limitObj.setMiniWidth * 3 / 2 - 1,
        HR: g_limitObj.setLblLeft + g_limitObj.setLblWidth - g_limitObj.setMiniWidth,
    }
};

const C_MAX_SPEED = 10;
const C_MIN_SPEED = 1;

const C_KYC_HEIGHT = 145;
const C_KYC_REPHEIGHT = 16;

const C_FRM_AFTERFADE = 420;
const C_FRM_FRZATTEMPT = 5;

/** 判定幅の基準fps */
const C_JUDG_BASE_FPS = 60;
/** 整数フレーム判定の±Nを連続時間で±(N+0.5)として扱うための補正値 */
const C_JUDG_RANGE_OFFSET = 0.5;
/** 手動入力の判定を旧実装の処理済みフレーム基準に合わせるための補正値 */
const C_JUDG_INPUT_OFFSET = 0.5;

/** ショートカットキー */
const C_KEY_RETRY = 8;
const C_KEY_TITLEBACK = 46;
const C_KEY_PAUSE = 19;

/** 判定系共通オブジェクト */
const g_judgObj = {
    arrowJ: [2, 4, 6, 8, 16],
    frzJ: [2, 4, 8]
};
const g_judgPosObj = {
    ii: 0, shakin: 1, matari: 2, shobon: 3, uwan: 4,
    kita: 0, sfsf: 1, iknai: 2,
};
/** リングノートの共通設定 */
const g_ringObj = {
    baseFrame: 60,              // リング速度1のときの出現～到達フレーム数
    radius: 50,                 // ガイド半径の既定値(px)
    minRadius: 5,               // ガイド半径の最小値(px)
    startRate: 0.1,             // 出現時のリング半径(ガイド半径に対する比)
    color: `#ffffff`,           // リング色の既定値（暗背景時）
    colorLight: `#000000`,      // リング色の既定値（明背景時）
    guideColor: `#00ff00`,      // ガイド色（暗背景時）
    guideColorLight: `#009900`, // ガイド色（明背景時）
    lineWidth: 2,               // 線の太さ(px)
    sound: 1,                   // 音番号の既定値 (0: 無音)
    cols: 7,                    // 内部の列数 [到達フレーム, X, Y, 音番号, 半径, 色, 出現～到達フレーム数(ring_boost 1倍時の基準値)]
    maxSearchFrame: 3600,       // 出現フレームを遡って探索する上限フレーム数 (ストップ中の無限ループ防止)
    fxFrames: 8,                // ヒットモーションの長さ(フレーム)
    fxMask: `radial-gradient(circle, transparent 62%, #000 64%)`,  // ヒットモーションの輪のマスク
    fxScale: 0.5,               // ヒットモーションの広がり幅

    // 開始時のヒント用アイコン (マウスカーソル + リング)。色は文字色(currentColor)に追従
    hintIcon:
        `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="48" viewBox="0 0 64 48" ` +
        `style="vertical-align:middle;margin-right:12px">` +
        `<circle cx="22" cy="24" r="16" fill="none" stroke="currentColor" stroke-width="2.5" opacity="0.8"/>` +
        `<circle cx="22" cy="24" r="6" fill="none" stroke="currentColor" stroke-width="2" opacity="0.5"/>` +
        `<path d="M30 20 L30 44 L36 38 L41 47 L45 45 L40 36 L48 36 Z" ` +
        `fill="currentColor" stroke="#888" stroke-width="1" stroke-linejoin="round"/>` +
        `</svg>`,
};

/** リングノートのデフォルト音 (音番号1～。外部ファイル不要でコード生成する) */
const g_ringDefaultSounds = [
    // 0: 無音
    // 1: 従来のサリングのデフォルト音に近い音色
    {
        dur: 0.32, attack: 0.012, level: 0.5, lowpass: 10200, lpPasses: 4, bands: [
            { f: 6935, q: 18, gain: 0.99, tau: 0.024, tau2: 0.09, mix2: 0.18 },
            { f: 9150, q: 58, gain: 0.62, tau: 0.057, tau2: 0.089, mix2: 0.18 },
            { f: 6000, q: 5.5, gain: 0.03, tau: 0.053, tau2: 0.145, mix2: 0.24 },
            { f: 8400, q: 9.8, gain: 0.3, tau: 0.034, tau2: 0.072, mix2: 0.26 },
            { f: 3500, q: 2, gain: 0.02, tau: 0.03, tau2: 0.04, mix2: 0.5 },
        ]
    },
    // 2: パーン
    { wave: `sine`, freq: 1800, freqEnd: 250, sweep: 0.025, noise: 0.6, dur: 0.28, decay: 9 },
    // 3: パン(短め・乾いた音)
    { wave: `sine`, freq: 2400, freqEnd: 400, sweep: 0.015, noise: 0.85, dur: 0.12, decay: 14 },
    { wave: `sine`, freq: 880, dur: 0.12 },       // 4
    { wave: `sine`, freq: 1320, dur: 0.12 },      // 5
    { wave: `triangle`, freq: 660, dur: 0.12 },   // 6
    { wave: `square`, freq: 440, dur: 0.15 },     // 7
];

const g_judgRanges = {
    'Normal': [[2, 4, 6, 8, 16], [2, 4, 8]],
    'Narrow': [[2, 3, 4, 8, 16], [2, 4, 8]],
    'Hard': [[1, 3, 5, 8, 16], [1, 3, 8]],
    'ExHard': [[1, 2, 3, 8, 16], [1, 2, 8]],
};

const C_CLR_DUMMY = `#777777`;

let C_FRM_HITMOTION = 4;
let C_FRM_JDGMOTION = 60;

/** 結果画面用共通オブジェクト */
const g_resultObj = {
    ii: 0,
    shakin: 0,
    matari: 0,
    shobon: 0,
    uwan: 0,
    kita: 0,
    sfsf: 0,
    iknai: 0,
    combo: 0,
    maxCombo: 0,
    fCombo: 0,
    fmaxCombo: 0,
    score: 0,

    fast: 0,
    slow: 0,
    excessive: 0,

    spState: ``,

    gaugeTransition: [],
};

const C_RLT_BRACKET_L = 210;
const C_RLT_HIDIF_X = 225;
const C_RLT_BRACKET_R = 320;

let g_allArrow = 0;
let g_allFrz = 0;
let g_fullArrows = 0;
let g_currentArrows = 0;
const g_rankObj = {
    rankMarks: [`SS`, `S`, `SA`, `AAA`, `AA`, `A`, `B`, `C`, `D`],
    rankRate: [97, 90, 85, 80, 75, 70, 65, 60, 0],
    rankColor: [`#00ccff`, `#6600ff`, `#ff9900`, `#ff0000`, `#00ff00`, `#ff00ff`, `#cc00ff`, `#cc9933`, `#33cc99`],

    rankMarkAllPerfect: `AP`,
    rankColorAllPerfect: ``,
    rankMarkPerfect: `PF`,
    rankColorPerfect: `#cccc00`,
    rankMarkC: `C`,
    rankColorC: `#cc9933`,
    rankMarkF: `F`,
    rankColorF: `#999999`,
    rankMarkX: `X`,
    rankColorX: `#996600`
};

const g_templateObj = {
    resultFormatDf: `【 #danoni[hashTag] 】[musicTitle]([keyLabel]) /[maker] /Rank:[rank]/Score:[score]/Playstyle:[playStyle]/[arrowJdg]/[frzJdg]/[maxCombo] [url]`,
};

const g_pointAllocation = {
    ii: 8,
    shakin: 4,
    matari: 2,
    kita: 8,
    sfsf: 4,
    maxCombo: 2,
    fmaxCombo: 2,
};

let C_WOD_FRAME = 30;

// 譜面データ持ち回り用
const g_stateObj = {
    keyInitial: false,
    bgmVolume: 50,
    bgmLooped: null,
    bgmFadeIn: null,
    bgmFadeOut: null,
    bgmRestart: null,
    bgmTimeupdateEvtId: null,
    bgmMuteFlg: false,

    dosDivideFlg: false,
    scoreLockFlg: false,
    scoreId: 0,
    dummyId: ``,
    speed: 3.5,
    speedChange: C_FLG_OFF,
    motion: C_FLG_OFF,
    reverse: C_FLG_OFF,
    scroll: C_FLG_HYPHEN,
    shuffle: C_FLG_OFF,
    autoPlay: C_FLG_OFF,
    autoAll: C_FLG_OFF,
    gauge: `Normal`,
    excessive: C_FLG_OFF,
    excessiveChgFlg: false,
    excessiveScoreId: 0,
    adjustment: 0,
    hitPosition: 0,
    laneSpread: `Normal`,
    fadein: 0,
    volume: 100,

    lifeRcv: 2,
    lifeDmg: 7,
    lifeMode: `Border`,
    lifeBorder: 70,
    lifeInit: 25,
    lifeVariable: C_FLG_OFF,
    filterKeys: ``,

    extraKeyFlg: false,
    dataSaveFlg: true,
    scoreDetailViewFlg: false,
    scoreDetail: `Speed`,
    settingSummaryVisible: false,
    miniMapRevFlg: false,

    d_stepzone: C_FLG_ON,
    d_judgment: C_FLG_ON,
    d_lifegauge: C_FLG_ON,
    d_musicinfo: C_FLG_ON,
    d_score: C_FLG_ON,
    d_filterline: C_FLG_ON,

    d_color: C_FLG_ON,
    d_velocity: C_FLG_ON,
    d_arroweffect: C_FLG_ON,
    d_background: C_FLG_ON,
    d_lyrics: C_FLG_ON,
    d_special: C_FLG_ON,
    appearance: `Visible`,
    filterLock: C_FLG_OFF,
    opacity: 100,

    playWindow: `Default`,
    playWindowType: C_FLG_HYPHEN,
    stepArea: `Default`,
    frzReturn: C_FLG_OFF,
    frzReturnType: `360deg`,
    shaking: C_FLG_OFF,
    effect: C_FLG_OFF,
    camoufrage: C_FLG_OFF,
    camoufrageType: C_FLG_HYPHEN,
    swapping: C_FLG_OFF,
    judgRange: `Normal`,
    autoRetry: C_FLG_OFF,

    rotateEnabled: true,
    flatStepHeight: C_ARW_WIDTH,

    keyLockFlg: false,
    kbPreviewFlg: false,

    dm_environment: C_FLG_OFF,
    dm_highscores: C_FLG_OFF,
    dm_customKey: C_FLG_OFF,
    dm_others: C_FLG_OFF,

    layerNum: 2,    // オプションを加味した実際のレイヤー数
    layerNumDf: 2,  // 基準レイヤー数

    // リング速度オプション (将来用。現状は常に1。大きいほど出現～到達が短くなる)
    ringSpeed: 1,

    // リングのガイド表示 (All: 出現中のすべて / Next: 次に判定するリングのみ)
    ringGuide: `Next`,

    // Velocityグラフの表示対象 (Arrow: 矢印・フリーズアロー / Ring: リングノート。リング無し譜面では常にArrow扱い)
    speedGraphTarget: `Arrow`,
};

// 設定の初期値 (譜面ヘッダーや保存済み設定で上書きされる前の値。初期値と異なる設定の強調表示に使う)
const g_settingDefaults = Object.fromEntries(
    [`motion`, `reverse`, `scroll`, `shuffle`, `autoPlay`, `gauge`, `excessive`, `adjustment`, `fadein`, `volume`,
        `appearance`, `opacity`, `hitPosition`, `ringSpeed`, `ringGuide`,
        `d_stepzone`, `d_judgment`, `d_lifegauge`, `d_score`, `d_musicinfo`, `d_filterline`,
        `d_velocity`, `d_color`, `d_background`, `d_lyrics`, `d_arroweffect`,
        `playWindow`, `playWindowType`, `stepArea`, `frzReturn`, `frzReturnType`, `shaking`, `effect`, `camoufrage`, `camoufrageType`,
        `swapping`, `judgRange`, `autoRetry`].map(name => [name, g_stateObj[name]]));

const C_VAL_MAXLIFE = 1000;
let C_CLR_BORDER = `#555555`;
const C_LFE_SURVIVAL = `Survival`;
const C_LFE_BORDER = `Border`;
const C_LFE_CUSTOM = `Custom`;
const C_LFE_MAXLIFE = `maxLife`;

/**
 * 汎用ゲージの定義（g_presetObj.gauge/gaugeCustomと同じBorder/Recovery/Damage/Initに
 * Variable（回復・ダメージ量が矢印数等で変動:ON／固定:OFF）を加えた5項目のみ）
 * headerOverridable: 譜面ヘッダー(difData・g_presetObj.gauge)による上書き対象（Step2）かどうか
 * deriveRecoveryFrom: ヘッダーにRecovery指定がある場合のみ、その値を参照元系統の回復量として2倍にして使う
 */
const g_gaugeDefObj = {
    Original: { Border: `x`, Recovery: 6, Damage: 40, Init: 25, Variable: C_FLG_OFF, headerOverridable: true },
    Heavy: { Border: `x`, Recovery: 2, Damage: 50, Init: 50, Variable: C_FLG_OFF },
    NoRecovery: { Border: `x`, Recovery: 0, Damage: 50, Init: 100, Variable: C_FLG_OFF },
    SuddenDeath: { Border: `x`, Recovery: 0, Damage: C_LFE_MAXLIFE, Init: 100, Variable: C_FLG_OFF },
    Practice: { Border: `x`, Recovery: 0, Damage: 0, Init: 50, Variable: C_FLG_OFF },
    Light: { Border: `x`, Recovery: 12, Damage: 40, Init: 25, Variable: C_FLG_OFF, headerOverridable: true, deriveRecoveryFrom: `Original` },

    Normal: { Border: 70, Recovery: 2, Damage: 7, Init: 25, Variable: C_FLG_ON, headerOverridable: true },
    Hard: { Border: 0, Recovery: 1, Damage: 50, Init: 100, Variable: C_FLG_ON },
    Easy: { Border: 70, Recovery: 4, Damage: 7, Init: 25, Variable: C_FLG_ON, headerOverridable: true, deriveRecoveryFrom: `Normal` },
};

/**
 * 譜面ヘッダー（difData）と共通設定（g_presetObj.gauge）由来のゲージ設定をまとめて定義
 * - 定義方法はg_gaugeSelObjと類似しており、ゲージ名プロパティがない以外はほぼ同じ構造。
 * - 項目ごとにdifDataを優先する。Borderがどちらも未指定の場合は`x`（ライフ制）とする。
 * - Recovery・Damage・Initがどちらも未指定の場合は未指定のまま保持し、
 *   解決時に各ゲージの基本値（g_gaugeDefObj）へ落とす。
 */
const g_gaugeHeaderObj = {};

/**
 * カスタムゲージの選択状態・個別上書き値
 * - g_gaugeSelObj[scoreId] = {
 *   __order: [名前, ...],         // customGauge指定時のみ存在。並び順がそのままカーソル移動の順序
 *   名前: { 上書きプロパティ },    // customGaugeのインライン指定なら{Variable}のみ、
 *                                  // gaugeXXXヘッダー由来なら{Border,Recovery,Damage,Init}を含む
 * }
 * - 'default'キー：g_presetObj.gaugeList・gaugeCustom由来の、譜面指定が無い場合の共通デフォルト（同じ形）
 *   上書きプロパティは指定された項目だけを適用し、未指定項目はヘッダーやg_gaugeDefObj[名前]の値を使う
 *
 * - 例：
 * g_gaugeSelObj = {
 *   default: { 
 *     __order: [`Original`, `Normal`],
 *     Original: { Variable: C_FLG_OFF },
 *   },
 *   0: {
 *     __order: [],  // カスタムゲージ未定義 (difDataの定義もしくはデフォルト値を使用)
 *   },
 *   1: {
 *     __order: [`Escape`, `Normal`],
 *     Escape: { Variable: C_FLG_ON,  Border: 0,  Recovery: 1, Damage: 100, Init: 100 }, // |customGauge2=Escape::V|gaugeEscape2=0,1,100,100|
 *     Normal: { Variable: C_FLG_OFF, Border: 75, Recovery: 3, Damage: 7, Init: 25 },    // |customGauge2=Normal::F|gaugeNormal2=75,3,7,25|
 *   },
 * };
 */
const g_gaugeSelObj = {};

/** 
 * 最終的に適用するゲージ設定値のサマリー
 */
const g_gaugeResolvedObj = {};

/** どの名前をどの順で選択肢に出すかだけを持つ。詳細値はg_gaugeDefObj、g_gaugeHeaderObj, g_gaugeSelObjを参照 */
const g_gaugeOptionObj = {
    survival: [`Original`, `Heavy`, `NoRecovery`, `SuddenDeath`, `Practice`, `Light`],
    border: [`Normal`, `Hard`, `SuddenDeath`, `Easy`],
    customFulls: {},
    defaultPlusList: [`survival`, `border`, `customDefault`],
};

const g_autoPlaysBase = [C_FLG_OFF, C_FLG_ALL];

let g_appearanceRanges = [`Hidden+`, `Sudden+`, `Hid&Sud+`];

const makeSpeedList = (_minSpd, _maxSpd) => [...Array((_maxSpd - _minSpd) * 20 + 1).keys()].map(i => _minSpd + i / 20);

// 設定系全般管理
const g_settings = {

    musicIdxNum: 0,
    musicLoopNum: 0,
    dataMgtNum: {
        environment: 0,
        highscores: 0,
        customKey: 0,
        others: 0,
    },
    environments: [`skinType`, `adjustment`, `volume`, `colorType`, `appearance`, `opacity`, `hitPosition`, `laneSpread`, `ringSpeed`, `ringGuide`,
        `arrowJdgX`, `arrowJdgY`, `frzJdgX`, `frzJdgY`, `shortcutX`, `shortcutY`, `speedUpX`, `speedUpY`],
    keyStorages: [`reverse`, `keyCtrl`, `keyCtrlPtn`, `shuffle`, `color`, `stepRtn`, `shortcut`],
    // 譜面切り替え (setDifficulty) で直接書き換わるため、変更通知が必要な設定キー
    difficultyNotifyKeys: [`speed`, `scroll`, `reverse`, `gauge`, `autoPlay`, `excessive`, `d_stepzone`, `d_color`],
    colorStorages: [`setColor`, `setShadowColor`, `frzColor`, `frzShadowColor`],

    mSelectableTerms: 3,

    speeds: makeSpeedList(C_MIN_SPEED, C_MAX_SPEED),
    speedNum: 0,
    speedTerms: [20, 5, 1],

    // プレイ中の速度変更 (OFF: 無効 / ON: 有効。下限は初期速度、上限は初期速度のspeedChangeMaxRate倍)
    speedChanges: [C_FLG_OFF, C_FLG_ON],
    speedChangeNum: 0,
    // プレイ中の速度変更の1回あたりの変更量
    speedChangeStep: 0.25,
    // プレイ中の速度変更の上限(初期速度に対する倍率)
    speedChangeMaxRate: 2,

    motions: [C_FLG_OFF, `Boost`, `Hi-Boost`, `Brake`, `Compress`, `Fountain`, `Magnet`],
    motionNum: 0,

    // 移動距離倍率 (Compress, Fountain, Magnetのみ倍率を変更)
    motionDistRates: [1, 1, 1, 1, 1.25, 3, 1.5],
    // 速度が逆転するときのアルファ値 (g_motionAlphaFuncで使用)
    motionAlpha: 0.625,
    // 移動距離倍率の補正を行う最小の初期倍速
    motionBoostFactorMinSpd: 5,

    reverses: [C_FLG_OFF, C_FLG_ON],
    reverseNum: 0,

    scrolls: [],
    scrollNum: 0,

    shuffles: [C_FLG_OFF, `Mirror`, `X-Mirror`, `Turning`, `Random`, `Random+`, `S-Random`, `S-Random+`, `Scatter`, `Scatter+`],
    shuffleNum: 0,
    swapPattern: [4, 5, 6, 7],

    gauges: [],
    gaugeNum: 0,

    excessives: [C_FLG_OFF, C_FLG_ON],
    excessiveNum: 0,

    autoPlays: [C_FLG_OFF, C_FLG_ALL],
    autoPlayNum: 0,

    adjustments: [...Array(g_limitObj.adjustment * 20 + 1).keys()].map(i => (i - g_limitObj.adjustment * 10) / 10),
    adjustmentNum: g_limitObj.adjustment * 10,
    adjustmentTerms: [50, 10, 5],

    hitPositions: [...Array(g_limitObj.hitPosition * 20 + 1).keys()].map(i => (i - g_limitObj.hitPosition * 10) / 10),
    hitPositionNum: g_limitObj.hitPosition * 10,
    hitPositionTerms: [50, 10],

    laneSpreads: [`Normal`, `Wide`, `Wider`],
    laneSpreadNum: 0,

    ringSpeeds: makeSpeedList(g_limitObj.minRingSpeed, g_limitObj.maxRingSpeed),
    ringSpeedNum: 0,
    ringSpeedTerms: [20, 5],

    ringGuides: [`Next`, `ALL`, `Hidden`],
    ringGuideNum: 0,

    volumes: [0, 0.5, 1, 2, 5, 10, 25, 50, 75, 100],
    volumeNum: 0,
    bgmVolumeNum: 0,

    appearances: [`Visible`, `Hidden`, `Hidden+`, `Sudden`, `Sudden+`, `Hid&Sud+`],
    appearanceNum: 0,

    filterLocks: [C_FLG_OFF, C_FLG_ON],
    filterLockNum: 0,

    opacitys: [10, 25, 50, 75, 100],
    opacityNum: 0,

    scoreDetailDefs: [`Density`, `Speed`, `ToolDif`, `HighScore`, `MiniMap`],
    scoreDetails: [],
    scoreDetailCursors: [],

    scoreDetailTrans: [[`Velocity`, `Speed`], [`DifLevel`, `ToolDif`]],

    // Display設定の拡張用デザイン
    d_cssBarExName: `RevON`,
    d_cssBgName: `Default`,
    d_cssBgExName: `Setting`,

    // Display設定の拡張リスト
    d_stepZones: [`FlatBar`],
    d_judgments: [`FastSlow`],
    d_velocitys: [`Extreme`, `Soft`],
    d_backgrounds: [`BackMask`, `Lyrics`],

    displayNum: {
        stepZone: 0,
        judgment: 0,
        lifeGauge: 0,
        score: 0,
        musicInfo: 0,
        velocity: 0,
        color: 0,
        background: 0,
        arrowEffect: 0,
        special: 0,
    },

    playWindows: [`Default`, `Stairs`, `Slope`, `Distorted`, `SideScroll`],
    playWindowNum: 0,

    playWindowTypes: [C_FLG_HYPHEN, C_FLG_REVERSE2],
    playWindowTypeNum: 0,

    stepAreas: [`Default`, `Halfway`, `2Step`, `Mismatched`, `R-Mismatched`, `X-Flower`, `Alt-Crossing`],
    stepAreaLayers: [`2Step`, `Mismatched`, `R-Mismatched`, `X-Flower`, `Alt-Crossing`],
    stepAreaNum: 0,

    frzReturns: [C_FLG_OFF, `X-Axis`, `Y-Axis`, `Z-Axis`, `Random`, `XY-Axis`, `XZ-Axis`, `YZ-Axis`, `Random+`],
    frzReturnNum: 0,

    frzReturnTypes: [`360deg`, `120deg`, `60deg`, `±360deg`, `±120deg`, `Pendulum`],
    frzReturnTypeNum: 0,

    shakings: [C_FLG_OFF, `Horizontal`, `Vertical`, `X-Horizontal`, `X-Vertical`, `Drunk`, `S-Drunk`, `H-Drunk`],
    shakingNum: 0,

    effects: [C_FLG_OFF, `Dizzy`, `Spin`, `Wave`, `Storm`, `Blinking`, `Squids`],
    effectNum: 0,

    camoufrages: [C_FLG_OFF, `Color`, `Arrow`, `Step+Arrow`, `Color+Arrow`, `Color+Step+Arrow`],
    camoufrageNum: 0,

    camoufrageRotates: [C_FLG_OFF, `Color`, `Arrow`, `Step+Arrow`, `Color+Arrow`, `Color+Step+Arrow`],
    camoufrageNoRotates: [C_FLG_OFF, `Color`],

    camoufrageTypes: [C_FLG_HYPHEN, `FrzArrow`],
    camoufrageTypeNum: 0,

    swappings: [C_FLG_OFF, `InnerSwap`, `OuterSwap`, `Mirror`, `Mirror+`],
    swappingNum: 0,

    swappingSubs: [`InnerSwap`, `OuterSwap`, `Mirror`],

    judgRanges: [`Normal`, `Narrow`, `Hard`, `ExHard`],
    judgRangeNum: 0,

    autoRetrys: [C_FLG_OFF, `Miss`, `Matari(Good)`, `Shakin(Great)`, `Fast/Slow`],
    autoRetryNum: 0,

    settingWindows: [optionInit, settingsDisplayInit, exSettingInit],
    settingWindowNum: 0,

    preconditions: [`g_rootObj`, `g_headerObj`, `g_keyObj`, `g_scoreObj`, `g_workObj`,
        `g_detailObj`, `g_stateObj`, `g_attrObj`,
        `g_gaugeDefObj`, `g_gaugeHeaderObj`, `g_gaugeSelObj`, `g_gaugeResolvedObj`, `g_editorTmp`, `g_editorTmp2`],
    preconditionNum: 0,
    preconditionNumSub: 0,
};

g_settings.volumeNum = g_settings.volumes.length - 1;
g_settings.bgmVolumeNum = roundZero(g_settings.volumes.findIndex(v => v === g_stateObj.bgmVolume));
g_settings.opacityNum = g_settings.opacitys.length - 1;

/** リングノートのみの譜面で無効化する要素 (画面別)。ここを編集して調整 */
const g_ringOnlyDisabled = {
    option: [`speedSprite`, `shuffleSprite`, `lnkExcessive`],
    settingsDisplay: [`lnkstepZone`, `lnkcolor`, `appearanceSprite`, `hitPositionSprite`],
    exSetting: [`stepAreaSprite`, `frzReturnSprite`, `camoufrageSprite`, `swappingSprite`],
};

/** 無効化から除外する要素 (譜面明細ボタンは Speed スプライト内にあるため) */
const g_ringOnlyExcludeIds = [`btnGraph`, `btnGraphB`];

const g_settingWindowTitleKeys = new Map([
    [optionInit, `Option`],
    [settingsDisplayInit, `Display`],
    [exSettingInit, `Settings`],
]);

/**
 * 設定画面間移動
 */
let g_settingReturnPage = ``;
const g_moveSettingWindow = (_changePageFlg = true, _direction = 1) => {
    if (!_changePageFlg && g_settingReturnPage !== ``) {
        openSettingPage(g_settingReturnPage);
        return;
    }
    if (_changePageFlg) {
        g_settings.settingWindowNum = nextPos(g_settings.settingWindowNum, _direction, g_settings.settingWindows.length);
    }
    g_settingReturnPage = ``;
    g_settings.settingWindows[g_settings.settingWindowNum]();
    updateSettingSummary();
};

/**
 * 設定画面の登録 (画面名 -> 初期化関数)。標準の設定画面は option, settingsDisplay, exSetting
 * - 画面の移動は openSettingPage、画面の差し替え・追加は registerSettingScreen を使う
 */
const g_settingPages = new Map([
    [`option`, optionInit],
    [`settingsDisplay`, settingsDisplayInit],
    [`exSetting`, exSettingInit],
]);

/**
 * 設定画面の初期化の共通処理 (開始)
 * - 標準の設定画面と、registerSettingScreen で登録したカスタム画面の両方で使う
 * - clearWindow は、移動前の画面名 (g_currentPage) を見て後始末をするため、画面名の設定より先に行う
 * @param {string} _pageName 画面名 (g_currentPage に設定する)
 * @param {object} [object]
 * @param {boolean} [object.entryFlg=false] option画面の入口としての処理 (BGM停止・譜面フィルタ初期化) を行うか
 * @returns {HTMLDivElement} divRoot
 */
const beginSettingScreen = (_pageName, { entryFlg = false } = {}) => {
    clearWindow();
    if (entryFlg) {
        pauseBGM();
        g_stateObj.filterKeys = ``;
    }
    g_currentPage = _pageName;
    return document.getElementById(`divRoot`);
};

/**
 * 設定画面の初期化の共通処理 (終了)
 * @param {object} [object]
 * @param {boolean} [object.entryFlg=false] option画面の入口としての処理 (初期表示フラグ) を行うか
 */
const finishSettingScreen = ({ entryFlg = false } = {}) => {
    document.oncontextmenu = () => true;
    if (entryFlg) {
        g_initialFlg = true;
    }
};

/**
 * 設定画面の登録・差し替え (スキン・カスタムJS用)
 * - replace に既存の画面名を指定すると、その画面を差し替える (タイトル画面からの遷移や、設定画面間の移動も新しい画面になる)
 * - replace を省略すると新しい画面として追加する (nav が true なら、設定画面間の移動 (> ボタン) の順番に加える)
 * - 初期化の共通処理 (画面クリア・画面名設定など) は本体側で行うため、初期化関数は画面の構築だけを行えばよい。
 *   初期化関数には divRoot が引数で渡される
 * - option を差し替える場合は、BGM停止などの option 入口の処理も引き継ぐ
 * @param {string} _name 画面名
 * @param {function} _initFunc 画面の初期化関数 (引数: divRoot)
 * @param {object} [object]
 * @param {string} [object.replace=''] 差し替える画面名 (option, settingsDisplay, exSetting など)
 * @param {boolean} [object.nav=true] 新規追加の画面を設定画面間の移動の順番に加えるか
 */
const registerSettingScreen = (_name, _initFunc, { replace = ``, nav = true } = {}) => {
    const targetName = replace !== `` ? replace : _name;
    const prevFunc = g_settingPages.get(targetName);

    if (replace !== `` && prevFunc === undefined) {
        return false;
    }
    // 初期化の共通処理は本体側で包む (option を差し替える場合は、option 入口の処理も引き継ぐ)
    const entryFlg = targetName === `option`;
    const wrappedInit = () => {
        const divRoot = beginSettingScreen(_name, { entryFlg });
        _initFunc(divRoot);
        finishSettingScreen({ entryFlg });
    };
    if (prevFunc !== undefined) {
        // 差し替え: 移動の順番・ボタンの説明文は元の画面を引き継ぐ
        const idx = g_settings.settingWindows.indexOf(prevFunc);
        if (idx >= 0) {
            g_settings.settingWindows[idx] = wrappedInit;
        }
        if (g_settingWindowTitleKeys.has(prevFunc)) {
            g_settingWindowTitleKeys.set(wrappedInit, g_settingWindowTitleKeys.get(prevFunc));
        }
    } else if (nav) {
        g_settings.settingWindows.push(wrappedInit);
    }
    g_settingPages.set(targetName, wrappedInit);
    return true;
};

/**
 * グループ切り替え型の設定画面の登録 (Settings / Display / Ex-Settings を1画面に含めるサンプルスキン用)
 * - 標準の設定画面 (option) を差し替える。Display, Ex-Settings はグループとして含めるため、
 *   設定画面間の移動の順番からは外す (openSettingPage で開くことはできる)
 * - カスタムイベントは、標準の option とは分けて画面名のプロパティを使う
 *   (従来の option 向けに div 要素を指定するような処理が、この画面でエラーになるのを避けるため)。
 *   スキンjsとカスタムjsの読み込み順は保証されないため、登録側でも ??= で用意してから push する
 * - 初期化関数には divRoot と、カスタムイベントの実行関数が渡される。
 *   実行関数は、標準の option と同じ位置 (画面の構築後、ボタン描画の前) で呼ぶこと
 * @param {string} _name 画面名 (カスタムイベントのプロパティ名も兼ねる)
 * @param {function} _initFunc 画面の初期化関数 (引数: divRoot, カスタムイベントの実行関数)
 * @returns {boolean} 登録できた場合は true
 */
const registerGroupedSettingScreen = (_name, _initFunc) => {
    g_customJsObj[_name] ??= [];
    g_skinJsObj[_name] ??= [];
    const runHooks = () => {
        safeExecuteCustomHooks(`g_skinJsObj.${_name}`, g_skinJsObj[_name]);
        safeExecuteCustomHooks(`g_customJsObj.${_name}`, g_customJsObj[_name]);
    };
    const result = registerSettingScreen(_name, divRoot => _initFunc(divRoot, runHooks), { replace: `option` });
    [`settingsDisplay`, `exSetting`].forEach(name => {
        g_settings.settingWindows = g_settings.settingWindows.filter(func => func !== g_settingPages.get(name));
    });
    return result;
};

/**
 * 設定画面へ移動 (標準の設定画面・カスタム画面共通)
 * - 設定画面間の移動 (> ボタン)、キーコンフィグ等から戻る画面も、この画面になる
 * @param {string} [_name=`option`] 画面名
 * @returns {boolean} 画面が存在し、移動した場合は true
 */
const openSettingPage = (_name = `option`) => {
    const initFunc = g_settingPages.get(_name);
    if (initFunc === undefined) {
        return false;
    }
    const idx = g_settings.settingWindows.indexOf(initFunc);
    if (idx >= 0) {
        g_settings.settingWindowNum = idx;
        g_settingReturnPage = ``;
    } else {
        g_settingReturnPage = _name;
    }
    initFunc();
    updateSettingSummary();
    return true;
};

/**
 * 初回ガイドのステップ定義
 * - getId: 指す設定名ラベルのid (使えない場合はそのステップを飛ばす)
 * - getMsg: 説明文
 */
const g_guideStepsByPage = {
    option: [
        { getId: () => [`lblDifficulty`, `lnkDifficultyR`], getMsg: () => g_msgObj.guideDifficulty },
        {
            // Scrollパターンがあるキーでは Scroll、それ以外は Reverse を指す
            getId: () => isGuideTargetUsable(`lblScroll`) ? [`lblScroll`, `lnkScrollR`, `btnReverse`] : [`lblReverse`, `lnkReverseR`],
            getMsg: () => isGuideTargetUsable(`lblScroll`) ? g_msgObj.guideScroll : g_msgObj.guideReverse,
        },
        { getId: () => [`lblAdjustment`, `lnkAdjustmentR`], getMsg: () => g_msgObj.guideAdjustment },
        { getId: () => `btnKeyConfig`, getMsg: () => g_msgObj.guideKeyConfig },
        {
            // 詳細ヘルプを持つラベルのうち、使えるものを指す
            getId: () => [`lblMotion`, `lblScroll`, `lblReverse`, `lblShuffle`].filter(id => isGuideTargetUsable(id)),
            getMsg: () => g_msgObj.guideLabels,
        },
        { getId: () => `btnPlay`, getMsg: () => g_msgObj.guidePlay },
        { getId: () => `btnGuide`, getMsg: () => g_msgObj.guideReview },
    ],
    settingsDisplay: [
        // Display各ボタン (表示中・有効なもののみ指す)
        {
            getId: () => g_displays.filter(name => g_headerObj[`${name}Use`])
                .map(name => `lnk${name}`).filter(id => isGuideTargetUsable(id)),
            getMsg: () => g_msgObj.guideDispToggle,
        },
        { getId: () => `btnDisplayPreview`, getMsg: () => g_msgObj.guideDispPreview },
        {
            // Previewに反映される設定 (無効化中のものは除外)
            getId: () => [`lblOpacity`, `lblHitPosition`, `lnkOpacityR`, `lnkHitPositionR`].filter(id => isGuideTargetUsable(id)),
            getMsg: () => g_msgObj.guideDispAdjust,
        },
        { getId: () => `btnGuide`, getMsg: () => g_msgObj.guideReview },
    ],
    keyConfig: [
        // 画面全体: キーモードの見た目と対応キー (keyconSprite)
        {
            getId: () => `keyconSprite`,
            getMsg: () => isTouchPrimary() ? g_msgObj.guideKcRegionTouch : g_msgObj.guideKcRegion,
        },
        // キー割り当て (先頭レーンの主キー・代替キー)
        {
            enabled: () => !isTouchPrimary(),
            getId: () => {
                const j = g_keycons.cursorNumList[0] ?? 0;
                return [`keycon${j}_0`, `keycon${j}_1`].filter(id => document.getElementById(id) !== null);
            },
            getMsg: () => g_msgObj.guideKcAssign,
        },
        { enabled: () => !isTouchPrimary(), getId: () => `btnReset`, getMsg: () => g_msgObj.guideKcReset },
        { enabled: () => !isTouchPrimary(), getId: () => `btnKbPreview`, getMsg: () => g_msgObj.guideKcPreview },
        {
            getId: () => [`btnPtnChangeLL`, `btnPtnChangeL`, `lblPattern`, `btnPtnChangeR`, `btnPtnChangeRR`],
            getMsg: () => isTouchPrimary() ? g_msgObj.guideKcPatternTouch : g_msgObj.guideKcPattern,
        },
        {
            enabled: () => isTouchPrimary(),
            getId: () => [`lblLaneSpread`, `lnkLaneSpreadL`, `lnkLaneSpread`, `lnkLaneSpreadR`],
            getMsg: () => g_msgObj.guideKcLaneSpread,
        },
        {
            enabled: () => !isTouchPrimary(),
            getId: () => [`scMsg`, `scTitleBack`, `scRetry`, `scPause`], getMsg: () => g_msgObj.guideKcShortcut,
        },
        { getId: () => `btnGuide`, getMsg: () => g_msgObj.guideReview },
    ],
};

/**
 * transform, 座標管理
 */
const g_transforms = {};
const g_posXs = {};
const g_posYs = {};
const g_transPriority = {
    base: 0,
    layer: 10,
    ringReverse: 90,   // playWindow(100)より内側で先に適用し、矢印側(レイヤー反転)と合成順を揃える
    playWindow: 100,
    stepArea: 110,
    frzReturn: 120,
    shakingR: 130,
    shakingX: 140,
    shakingY: 150,
    scale: 200,
    shift: 210,
};

/**
 * transform情報の連結
 * - 優先度の降順 (同一優先度は登録順) で半角スペース区切りに連結
 * - 要素数1・2 (矢印・フリーズアローの root / rootX) は配列生成・ソートを省略
 * @param {Map} _transformMap
 * @returns {string}
 */
const joinTransforms = _transformMap => {
    if (_transformMap.size === 1) {
        return _transformMap.values().next().value.transform ?? ``;
    }
    if (_transformMap.size === 2) {
        const it = _transformMap.values();
        const a = it.next().value;
        const b = it.next().value;
        const [ta, tb] = [a.transform ?? ``, b.transform ?? ``];
        return b.priority > a.priority ? `${tb} ${ta}` : `${ta} ${tb}`;
    }
    return Array.from(_transformMap.values())
        .sort((a, b) => b.priority - a.priority)
        .map(v => v.transform ?? ``)
        .join(` `);
};

/**
 * idごとのtransformを追加・変更
 * - _transformIdごとに transform情報を管理
 * @param {string} _id 
 * @param {string} _transformId
 * @param {string} _transform 
 * @param {number} [_priority=1000] transformの優先度（数値が小さいほど優先される。デフォルトは1000）
 */
const addTransform = (_id, _transformId, _transform, _priority = 1000) => {
    let transforms = g_transforms[_id];
    if (transforms === undefined) {
        transforms = g_transforms[_id] = new Map();
    }
    const current = transforms.get(_transformId);
    if (current !== undefined && current.priority === _priority) {
        // 既存エントリは値のみ更新 (登録順は変わらない)
        current.transform = _transform;
    } else {
        transforms.set(_transformId, { transform: _transform, priority: _priority });
    }
    $id(_id).transform = joinTransforms(transforms);
};

/**
 * id, transformIdに合致するtransformの削除
 * @param {string} _id 
 * @param {string} _transformId 
 */
const delTransform = (_id, _transformId) => {
    const transforms = g_transforms[_id];
    if (transforms) {
        transforms.delete(_transformId);
        if (transforms.size === 0) {
            delete g_transforms[_id];
            $id(_id).transform = ``;
            return;
        }
        $id(_id).transform = joinTransforms(transforms);
    }
};

/**
 * idごとのtransformを追加（一時）
 * @param {string} _id 
 * @param {string} _transform 
 */
const addTempTransform = (_id, _transform) => {
    $id(_id).transform = ($id(_id).transform || ``) + ` ` + _transform;
};

/**
 * transformの初期化
 */
const resetTransform = () => {
    Object.keys(g_transforms).forEach(_id => delete g_transforms[_id]);
};

/**
 * id, transformIdに合致するtransform情報の取得
 * @param {string} _id 
 * @param {string} _transformId 
 * @returns {string}
 */
const getTransform = (_id, _transformId) => {
    return g_transforms[_id]?.get(_transformId)?.transform || ``;
};

/**
 * 座標加算処理 (X座標)
 * @param {string} _id 
 * @param {string} _typeId 
 * @param {number} [_x=0] 
 * @param {boolean} [overwrite=false] 
 * @param {number} [priority=1000] transformの優先度（数値が小さいほど優先される。デフォルトは1000）
 */
const addX = (_id, _typeId, _x = 0, { overwrite = false, priority = 1000 } = {}) => {
    if (overwrite) {
        delete g_posXs?.[_id];
    }
    if (g_posXs[_id] === undefined) {
        g_posXs[_id] = new Map();
    }
    if (g_posXs[_id].get(_typeId) !== _x) {
        g_posXs[_id].set(_typeId, _x);
        addTransform(_id, `posX`, `translateX(${wUnit(sumData(Array.from(g_posXs[_id].values())))})`, priority);
    }
};

/**
 * 座標加算処理 (Y座標)
 * @param {string} _id 
 * @param {string} _typeId 
 * @param {number} [_y=0] 
 * @param {boolean} [overwrite=false] 
 * @param {number} [priority=1000] transformの優先度（数値が小さいほど優先される。デフォルトは1000）
 */
const addY = (_id, _typeId, _y = 0, { overwrite = false, priority = 1000 } = {}) => {
    if (overwrite) {
        delete g_posYs?.[_id];
    }
    if (g_posYs[_id] === undefined) {
        g_posYs[_id] = new Map();
    }
    if (g_posYs[_id].get(_typeId) !== _y) {
        g_posYs[_id].set(_typeId, _y);
        addTransform(_id, `posY`, `translateY(${wUnit(sumData(Array.from(g_posYs[_id].values())))})`, priority);
    }
};

/**
 * 座標リセット処理（X座標）
 * @param {string} _id 
 * @param {string} _typeId 
 */
const delX = (_id, _typeId) => {
    if (g_posXs[_id] === undefined) return;
    g_posXs[_id]?.delete(_typeId);
    if (g_posXs[_id].size === 0) {
        delTransform(_id, `posX`);
        return;
    }
    const priority = g_transforms[_id]?.get(`posX`)?.priority ?? 1000;
    addTransform(_id, `posX`, `translateX(${wUnit(sumData(Array.from(g_posXs[_id].values())))})`, priority);
};

/**
 * 座標リセット処理（Y座標）
 * @param {string} _id 
 * @param {string} _typeId 
 */
const delY = (_id, _typeId) => {
    if (g_posYs[_id] === undefined) return;
    g_posYs[_id]?.delete(_typeId);
    if (g_posYs[_id].size === 0) {
        delTransform(_id, `posY`);
        return;
    }
    const priority = g_transforms[_id]?.get(`posY`)?.priority ?? 1000;
    addTransform(_id, `posY`, `translateY(${wUnit(sumData(Array.from(g_posYs[_id].values())))})`, priority);
};

/**
 * 座標加算処理
 * @param {string} _id 
 * @param {string} _typeId 
 * @param {number} _x 
 * @param {number} _y 
 * @param {boolean} [overwrite=false]
 * @param {number} [priority=1000] transformの優先度（数値が小さいほど優先される。デフォルトは1000）
 */
const addXY = (_id, _typeId, _x = 0, _y = 0, { overwrite = false, priority = 1000 } = {}) => {
    addX(_id, _typeId, _x, { overwrite, priority });
    addY(_id, _typeId, _y, { overwrite, priority });
};

/**
 * 座標を回転させた場合の変換処理
 * @param {number} _x 
 * @param {number} _y 
 * @param {number} _angleDeg 
 * @returns {object} {x: number, y: number}
 */
const rotateXY = (_x, _y, _angleDeg) => {
    const rad = _angleDeg * Math.PI / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);

    const rx = _x * cos - _y * sin;
    const ry = _x * sin + _y * cos;

    return { x: rx, y: ry };
};

/**
 * 座標リセット処理
 * @param {string} _id 
 * @param {string} _typeId 
 */
const delXY = (_id, _typeId) => {
    delX(_id, _typeId);
    delY(_id, _typeId);
};

/**
 * 座標位置情報の初期化
 */
const resetXY = () => {
    Object.keys(g_posXs).forEach(_id => delete g_posXs[_id]);
    Object.keys(g_posYs).forEach(_id => delete g_posYs[_id]);
};

/**
 * データ消去用管理関数
 * - 対応するキー名: g_settings.dataMgtNum で定義したキー
 */
const g_resetFunc = new Map([
    ['highscores', () => {
        delete g_localStorageMgt.highscores;
        g_localStorageMgt.highscores = {};
    }],
    ['environment', () => g_settings.environments.forEach(key => delete g_localStorageMgt[key])],
    [`customKey`, () => Object.keys(g_localStorageMgt)
        .filter(key => listMatching(key, g_settings.keyStorages.concat(g_settings.colorStorages), { prefix: `^` }))
        .forEach(key => delete g_localStorageMgt[key])],
    [`others`, () => Object.keys(g_localStorageMgt)
        .filter(key => !g_settings.environments.includes(key) && key !== `highscores` &&
            !listMatching(key, g_settings.keyStorages.concat(g_settings.colorStorages), { prefix: `^` }))
        .forEach(key => delete g_localStorageMgt[key])],
]);

/**
 * ストレージ管理関数
 */
const g_storageFunc = new Map([

    // 作品別のストレージ情報
    ['workStorage', (_key) => {
        const settingStorage = {};

        // カスタムキー定義のストレージデータを表示から除去
        Object.keys(g_localStorageMgt).filter(val => !listMatching(val, g_settings.keyStorages.concat(g_settings.colorStorages), { prefix: `^` }))
            .forEach(val => settingStorage[val] = g_localStorageMgt[val]);
        return settingStorage;
    }],

    // キー別のストレージ情報
    ['keyStorage', (_key) => {
        let keyStorage = sortObjectByKeys(parseStorageData(`danonicw-${_key}k`));
        if (Object.keys(keyStorage).length === 0) {

            // キー別の情報が見つからない場合は作品別の情報から検索
            Object.keys(g_localStorageMgt).filter(val => val.endsWith(_key))
                .forEach(val => keyStorage[val] = g_localStorageMgt[val]);
            if (Object.keys(keyStorage).length === 0) {
                return ``;
            }
        }
        return keyStorage;
    }],
]);

/**
 * シャッフル適用関数
 * - 対応するキー名: g_settings.shuffles
 * @param {number} keyNum
 * @param {array} shuffleGroup
 */
const g_shuffleFunc = new Map([
    ['OFF', () => true],
    ['Mirror', (keyNum, shuffleGroup) => applyMirror(keyNum, shuffleGroup)],
    ['X-Mirror', (keyNum, shuffleGroup) => applyMirror(keyNum, shuffleGroup, true)],
    ['Turning', (keyNum, shuffleGroup) => applyTurning(keyNum, shuffleGroup)],
    ['Random', (keyNum, shuffleGroup) => applyRandom(keyNum, shuffleGroup)],
    ['Random+', keyNum => applyRandom(keyNum, [[...Array(keyNum).keys()]])],
    ['S-Random', (keyNum, shuffleGroup) => {
        applySRandom(keyNum, shuffleGroup, `arrow`, `frz`);
        applySRandom(keyNum, shuffleGroup, `dummyArrow`, `dummyFrz`);
    }],
    ['S-Random+', keyNum => {
        applySRandom(keyNum, [[...Array(keyNum).keys()]], `arrow`, `frz`);
        applySRandom(keyNum, [[...Array(keyNum).keys()]], `dummyArrow`, `dummyFrz`);
    }],
    ['Scatter', (keyNum, shuffleGroup) => g_shuffleFunc.get(`S-Random`)(keyNum, shuffleGroup)],
    ['Scatter+', keyNum => g_shuffleFunc.get(`S-Random+`)(keyNum)],
]);

/**
 * モーション適用関数
 * - 対応するキー名: g_settings.motions
 * @param {array} frms フレーム別の速度設定用配列。配列の15がステップゾーン上、0～14は矢印の枠外管理用
 */
const g_motionFunc = new Map([
    ['OFF', _frms => _frms],
    ['Boost', _frms => getBoostTrace(_frms, 3)],
    ['Hi-Boost', _frms => getBoostTrace(_frms, g_stateObj.speed * 2)],
    ['Brake', _frms => getBrakeTrace(_frms)],
    ['Compress', _frms => getBoostTrace(_frms, g_stateObj.speed * 5 / 8, -1)],
    ['Fountain', _frms => getFountainTrace(_frms, g_stateObj.speed)],
    ['Magnet', _frms => getFountainTrace(_frms, g_stateObj.speed * 2)],
]);

/**
 * モーション適用中のアルファ値制御関数
 * - 対応するキー名: g_settings.motions
 * @param {object} _obj 対象オブジェクト
 * @param {object} _property 対象オブジェクトのプロパティ情報 (g_attrObj[オブジェクト名])
 */
const g_motionAlphaFunc = new Map([
    ['OFF', () => ``],
    ['Boost', () => ``],
    ['Hi-Boost', () => ``],
    ['Brake', () => ``],
    ['Compress', () => ``],
    ['Fountain', (_obj, _property) => motionAlphaToggle(_obj, _property)],
    ['Magnet', (_obj, _property) => motionAlphaToggle(_obj, _property)],
]);

/**
 * リングノート用Motion適用関数 (進行度 0～1 -> 表示用の進行度)
 * - 到達時(p=1)は必ず1に戻るため、判定タイミングには影響しない
 * - 対応するキー名: g_settings.motions
 */
const g_ringMotionFunc = new Map([
    ['OFF', _p => _p],
    ['Boost', _p => _p ** 2],
    ['Hi-Boost', _p => _p ** 3],
    ['Brake', _p => 1 - (1 - _p) ** 2],
    ['Compress', _p => 1 - (1 - _p) ** 3],
    ['Fountain', _p => _p + 0.6 * Math.sin(Math.PI * _p)],
    ['Magnet', _p => _p + 1 * Math.sin(Math.PI * _p)],
]);

const motionAlphaToggle = (_obj, _property) => {
    const dir = (_property.y - _property.prevY) * _property.dir;
    const style = $id(_obj);
    if ((style.opacity === ``) && dir > 0) {
        style.opacity = g_settings.motionAlpha;
    } else if (Number(style.opacity) === g_settings.motionAlpha && dir < 0) {
        style.opacity = ``;
    }
};

/**
 * PlayWindow適用関数
 * - 対応するキー名: g_settings.playWindows
 */
const g_playWindowDir = () => g_stateObj.playWindowType === C_FLG_REVERSE2 ? 1 : -1;
const g_changeStairs = (_rad) => `rotate(${_rad * g_playWindowDir()}deg)`;
const g_changeSkew = (_rad) => `Skew(${_rad * g_playWindowDir()}deg, ${_rad * g_playWindowDir()}deg) scaleY(0.9)`;

const g_playWindowFunc = new Map([
    ['Default', () => ``],
    ['Stairs', () => g_changeStairs(8)],
    ['Slope', () => g_changeStairs(g_slopeAngle())],
    ['Distorted', () => g_changeSkew(15)],
    ['SideScroll', () => g_changeStairs(90)],
]);

/**
 * StepArea適用関数
 * - 対応するキー名: g_settings.stepAreas
 */
const g_arrowGroupSprite = [`stepSprite`, `arrowSprite`, `frzHitSprite`];
const halfwayOffset = _j => (_j % 2 === 0 ? 1 : -1) * (g_headerObj.playingHeight / 2 - g_posObj.stepY + (g_posObj.stepYR - C_ARW_WIDTH) / 2);
const getDirFromLayer = _j => (_j % 2 === 0 ? 1 : -1) * (_j < g_stateObj.layerNumDf ? 1 : -1);
const getDirFromRev = () => g_stateObj.reverse === C_FLG_OFF ? 1 : -1;
const g_stepAreaFunc = new Map([
    ['Default', () => ``],
    ['Halfway', () => {
        g_arrowGroupSprite.forEach(sprite => {
            for (let j = 0; j < g_stateObj.layerNum; j++) {
                addTransform(`${sprite}${j}`, `stepArea`, `translateY(${wUnit(halfwayOffset(j))})`, g_transPriority.stepArea);
            }
        });

        // Appearanceフィルターの差分適用
        if (g_appearanceRanges.includes(g_stateObj.appearance)) {

            // Hidden+, Sudden+の場合はレイヤー毎に座標を画面中央から見てフィルターバーを外側へシフト
            for (let j = 0; j < g_stateObj.layerNumDf; j++) {
                addTransform(
                    `filterBar${j}`, `stepArea`,
                    `translateY(calc(${g_hidSudObj[g_stateObj.appearance] === 0 ? 1 : -1} * ${wUnit(halfwayOffset(j))}))`,
                    g_transPriority.stepArea
                );
            }

            // Hid&Sud+の場合は片側に2つのフィルターバーが必要なため、
            // 追加したフィルターバーを元のフィルターバーに対して反転するようにシフト
            if (g_stateObj.appearance === `Hid&Sud+`) {
                for (let j = 0; j < g_stateObj.layerNumDf; j++) {
                    addTransform(
                        `filterBar${j}_HS`, `stepArea`,
                        `translateY(calc(${(-1) * (g_hidSudObj[g_stateObj.appearance] === 0 ? 1 : -1)} * ${wUnit(halfwayOffset(j))}))`,
                        g_transPriority.stepArea
                    );
                }
            }
            addTransform(`filterView`, `stepArea`, `translateY(${wUnit(halfwayOffset(Number(g_settings.reverseNum)))})`, g_transPriority.stepArea);
        }
    }],
    ['Mismatched', () => {
        for (let j = 0; j < g_stateObj.layerNum; j++) {
            addTransform(`mainSprite${j}`, `stepArea`, `rotate(${getDirFromLayer(j) * -15}deg)`, g_transPriority.stepArea);
        }
        if (g_workObj.orgFlatFlg) {
            g_arrowGroupSprite.forEach(sprite => {
                for (let j = g_stateObj.layerNumDf; j < g_stateObj.layerNum; j++) {
                    addTransform(`${sprite}${j}`, `stepArea`, `translateY(${wUnit(halfwayOffset(j))})`, g_transPriority.stepArea);
                }
            });

            // Appearanceフィルターの差分適用
            if (g_appearanceRanges.includes(g_stateObj.appearance)) {
                for (let j = 0; j < g_stateObj.layerNumDf; j++) {
                    if (j % 2 === 0) {
                        // Hidden+用のフィルターバー補正
                        addTransform(
                            `filterBar${j + Number(g_settings.reverseNum)}_HS`, `stepArea`,
                            `translateY(calc((${getDirFromRev()}) * ${wUnit(halfwayOffset(j))}))`,
                            g_transPriority.stepArea
                        );
                    } else {
                        // Sudden+用のフィルターバー補正
                        addTransform(
                            `filterBar${j - Number(g_settings.reverseNum)}`, `stepArea`,
                            `translateY(calc((${(-1) * getDirFromRev()}) * ${wUnit(halfwayOffset(j))}))`,
                            g_transPriority.stepArea
                        );
                    }
                }
            }
        }
    }],
    ['R-Mismatched', () => {
        for (let j = 0; j < g_stateObj.layerNum; j++) {
            addTransform(`mainSprite${j}`, `stepArea`, `rotate(${getDirFromLayer(j) * 15}deg)`, g_transPriority.stepArea);
        }
        if (g_workObj.orgFlatFlg) {
            g_arrowGroupSprite.forEach(sprite => {
                for (let j = 0; j < g_stateObj.layerNumDf; j++) {
                    addTransform(`${sprite}${j}`, `stepArea`, `translateY(${wUnit(halfwayOffset(j))})`, g_transPriority.stepArea);
                }
            });

            // Appearanceフィルターの差分適用
            if (g_appearanceRanges.includes(g_stateObj.appearance)) {
                for (let j = 0; j < g_stateObj.layerNumDf; j++) {
                    if (j % 2 === 0) {
                        // Hidden+用のフィルターバー補正
                        addTransform(
                            `filterBar${j + Number(g_settings.reverseNum)}`, `stepArea`,
                            `translateY(calc((${getDirFromRev()}) * ${wUnit(halfwayOffset(j))}))`,
                            g_transPriority.stepArea
                        );
                    } else {
                        // Sudden+用のフィルターバー補正
                        addTransform(
                            `filterBar${j - Number(g_settings.reverseNum)}_HS`, `stepArea`,
                            `translateY(calc((${(-1) * getDirFromRev()}) * ${wUnit(halfwayOffset(j))}))`,
                            g_transPriority.stepArea
                        );
                    }
                }
            }
        }
    }],
    ['2Step', () => {
        g_arrowGroupSprite.forEach(sprite => {
            for (let j = g_stateObj.layerNumDf; j < g_stateObj.layerNum; j++) {
                addTransform(`${sprite}${j}`, `stepArea`, `translateY(${halfwayOffset(j)}px)`, g_transPriority.stepArea);
            }
        });

        // Appearanceフィルターの差分適用
        if (g_appearanceRanges.includes(g_stateObj.appearance)) {
            for (let j = 0; j < g_stateObj.layerNumDf; j++) {
                addTransform(
                    `filterBar${j}_HS`, `stepArea`,
                    `translateY(calc((${g_hidSudObj[g_stateObj.appearance] === 0 ? 1 : -1}) * ${wUnit(halfwayOffset(j))}))`,
                    g_transPriority.stepArea
                );
            }
            if (g_stateObj.appearance === `Hid&Sud+`) {
                // 2Stepは逆方向スクロールが存在しないため、2つごとに設定
                for (let j = 0; j < g_stateObj.layerNumDf; j += 2) {
                    addTransform(
                        `filterBar${j + Number(g_settings.reverseNum)}_HS`, `stepArea`,
                        `translateY(calc((${getDirFromRev()}) * ${wUnit(halfwayOffset(j))}))`,
                        g_transPriority.stepArea
                    );
                }
            }
        }
    }],
    ['X-Flower', () => {
        for (let j = 0; j < g_stateObj.layerNum; j++) {
            addTransform(`mainSprite${j}`, `stepArea`, `rotate(${getDirFromLayer(j) * -15}deg)`, g_transPriority.stepArea);
        }
    }],
    ['Alt-Crossing', () => {
        for (let j = 0; j < g_stateObj.layerNum; j++) {
            addTransform(`mainSprite${j}`, `stepArea`, `rotate(${getDirFromLayer(j) * -10}deg) ` +
                `translateX(${wUnit(getDirFromLayer(j) * 20)})`, g_transPriority.stepArea);
        }
    }],
]);

/**
 * Shaking適用関数
 * - 対応するキー名: g_settings.shakings
 * - Drunk系は補正座標が0になったときに判定を行い、移動方向や回転を切り替える
 */
const getShakingDist = () => (Math.abs((g_scoreObj.baseFrame / 2) % 100 - 50) - 25);
const g_shakingFunc = new Map([
    ['OFF', () => true],
    ['Horizontal', (_multi = 1) => {
        addTransform(`mainSprite`, `shakingX_base`, `translateX(${wUnit(getShakingDist() * _multi)})`, g_transPriority.shakingX);
        if (document.getElementById(`ringSprite`) !== null) {
            addTransform(`ringSprite`, `shakingX_base`, `translateX(${wUnit(getShakingDist() * _multi)})`, g_transPriority.shakingX);
        }
    }],
    ['Vertical', (_multi = 1) => {
        addTransform(`mainSprite`, `shakingY_base`, `translateY(${wUnit(getShakingDist() / 2 * _multi)})`, g_transPriority.shakingY);
        if (document.getElementById(`ringSprite`) !== null) {
            addTransform(`ringSprite`, `shakingY_base`, `translateY(${wUnit(getShakingDist() / 2 * _multi)})`, g_transPriority.shakingY);
        }
    }],
    ['X-Horizontal', (_multi = 1) => {
        for (let j = 0; j < g_stateObj.layerNum; j++) {
            addTransform(`mainSprite${j}`, `shakingX_layer`, `translateX(${wUnit(getDirFromLayer(j) * (4 / 3) * getShakingDist() * _multi)})`, g_transPriority.shakingX);
        }
        if (document.getElementById(`ringSprite`) !== null) {
            addTransform(`ringSprite`, `shakingX_layer`, `translateX(${wUnit((4 / 3) * getShakingDist() * _multi)})`, g_transPriority.shakingX);
        }
    }],
    ['X-Vertical', (_multi = 1) => {
        for (let j = 0; j < g_stateObj.layerNum; j++) {
            addTransform(`mainSprite${j}`, `shakingY_layer`, `translateY(${wUnit(getDirFromLayer(j) * getShakingDist() * _multi)})`, g_transPriority.shakingY);
        }
        if (document.getElementById(`ringSprite`) !== null) {
            addTransform(`ringSprite`, `shakingY_layer`, `translateY(${wUnit(getShakingDist() * _multi)})`, g_transPriority.shakingY);
        }
    }],
    ['Drunk', (_multi = 1) => {
        const dist = getShakingDist();
        if (g_workObj.drunkXFlg) {
            const deltaX = dist * _multi;
            addTransform(`mainSprite`, `shakingX_drunk`, `translateX(${wUnit(deltaX)})`, g_transPriority.shakingX);
            addTransform(`infoSprite`, `shakingX_drunk`, `translateX(${wUnit(deltaX)})`, g_transPriority.shakingX);
            addTransform(`judgeSprite`, `shakingX_drunk`, `translateX(${wUnit(deltaX)})`, g_transPriority.shakingX);
            if (document.getElementById(`ringSprite`) !== null) {
                addTransform(`ringSprite`, `shakingX_drunk`, `translateX(${wUnit(deltaX)})`, g_transPriority.shakingX);
            }
        }
        if (g_workObj.drunkYFlg) {
            const deltaY = dist / 2 * _multi;
            addTransform(`mainSprite`, `shakingY_drunk`, `translateY(${wUnit(deltaY)})`, g_transPriority.shakingY);
            addTransform(`infoSprite`, `shakingY_drunk`, `translateY(${wUnit(deltaY)})`, g_transPriority.shakingY);
            addTransform(`judgeSprite`, `shakingY_drunk`, `translateY(${wUnit(deltaY)})`, g_transPriority.shakingY);
            if (document.getElementById(`ringSprite`) !== null) {
                addTransform(`ringSprite`, `shakingY_drunk`, `translateY(${wUnit(deltaY)})`, g_transPriority.shakingY);
            }
        }
        // 補正がゼロになったときに軸の移動方法をランダムで決定
        if (dist === 0) {
            g_workObj.drunkXFlg = Math.random() < 0.5;
            g_workObj.drunkYFlg = Math.random() < 0.5;

            if (!g_workObj.drunkXFlg && !g_workObj.drunkYFlg) {
                g_workObj.drunkYFlg = true;
            }
        }
    }],
    ['S-Drunk', () => {
        // Drunkとはあえて異なる軸の補正を掛ける
        if (g_workObj.drunkXFlg) {
            g_shakingFunc.get(`X-Vertical`)(2);
        }
        if (g_workObj.drunkYFlg) {
            g_shakingFunc.get(`X-Horizontal`)(2);
        }
        g_shakingFunc.get(`Drunk`)(2);
    }],
    ['H-Drunk', () => {
        const dist = getShakingDist();

        // X方向、Y方向の移動方法。S-Drunkと同様、Drunkとあえて異なる軸の補正を掛ける
        // 本来は適用するtransform先が異なるためdelTransformを行う必要があるが、補正ゼロ時に切り替えるため問題なし
        if (g_workObj.drunkXFlg) {
            g_shakingFunc.get((g_workObj.drunkAxisFlg ? `X-` : ``) + `Vertical`)(3);
        }
        if (g_workObj.drunkYFlg) {
            g_shakingFunc.get((g_workObj.drunkAxisFlg ? `X-` : ``) + `Horizontal`)(3);
        }
        // 軸回転の設定（判定・メイン部分は常時回転、メイン内の各層は条件式により回転するかどうかを決定）
        for (let j = 0; j < g_stateObj.layerNum; j++) {
            g_workObj.drunkRotateFlg
                ? addTransform(`mainSprite${j}`, `shakingR_layer`, `rotate(${getDirFromLayer(j) * dist}deg)`, g_transPriority.shakingR)
                : delTransform(`mainSprite${j}`, `shakingR_layer`);
        }
        addTransform(`mainSprite`, `shakingR_base`, `rotate(${dist / 2}deg)`, g_transPriority.shakingR);
        addTransform(`infoSprite`, `shakingR_base`, `rotate(${dist / 2}deg)`, g_transPriority.shakingR);

        g_shakingFunc.get(`Drunk`)(2);
        if (dist === 0) {
            // 補正がゼロになったときに軸の移動方法と回転方法をランダムで決定
            g_workObj.drunkAxisFlg = Math.random() >= 0.33;
            g_workObj.drunkRotateFlg = Math.random() >= 0.66;
        }
    }],
]);

/**
 * ランダムな軸を返す補助関数
 * @returns {string} 軸
 */
const g_getRandomAxis = () => {
    const axes = [`X`, `Y`, `Z`];
    return axes[Math.floor(Math.random() * axes.length)];
};

/**
 * 最初に選んだ軸を除く、次の軸を返す補助関数
 * @param {string} _primaryAxis 
 * @returns {string} 軸
 */
const g_getSecondaryAxis = (_primaryAxis) => {
    const remainingAxes = [`X`, `Y`, `Z`, undefined].filter(val => val !== _primaryAxis);
    return remainingAxes[Math.floor(Math.random() * remainingAxes.length)];
};

/**
 * FrzReturn適用関数
 * - 対応するキー名: g_settings.frzReturns
 */
const g_frzReturnFunc = new Map([
    ['OFF', () => true],
    ['X-Axis', () => [`X`]],
    ['Y-Axis', () => [`Y`]],
    ['Z-Axis', () => [`Z`]],
    ['Random', () => g_getRandomAxis()],
    ['XY-Axis', () => [`X`, `Y`]],
    ['XZ-Axis', () => [`X`, `Z`]],
    ['YZ-Axis', () => [`Y`, `Z`]],
    ['Random+', () => {
        const axis1 = g_getRandomAxis();
        const axis2 = g_getSecondaryAxis(axis1);
        return [axis1, axis2];
    }],
]);

/**
 * FrzReturnの種別ごとの移動配列を作成
 * - 対応するキー名: g_settings.frzReturnTypes
 * - キー: FrzReturn種別 (例: "60deg", "±120deg")
 * - 値: 移動配列を返す関数 (オプション引数 _dir で方向指定、デフォルト 1)
 * @type {Map<string, (dir?: number) => number[][]>}
 */
const g_frzReturnSeqFunc = new Map([
    [`60deg`, (_dir = 1) => {
        const steps = 25;
        return [
            [
                ...makeEaseSequence(0, 60 * _dir, steps, easeInOutQuad),
                ...makeEaseSequence(60 * _dir, 0, steps, easeInOutQuad),
            ],
        ];
    }],
    [`120deg`, (_dir = 1) => {
        const steps = 40;
        return [
            [
                ...makeEaseSequence(0, 120 * _dir, steps, easeInOutQuad),
                ...makeEaseSequence(120 * _dir, 0, steps, easeInOutQuad),
            ],
        ];
    }],
    [`360deg`, (_dir = 1) => {
        return [
            Array.from({ length: 91 }, (_, i) => i * 4 * _dir)
        ];
    }],
    [`Pendulum`, (_dir = 1) => {
        const steps = 25;
        return [
            [
                ...makeEaseSequence(0, -60 * _dir, steps, easeInOutQuad),
                ...makeEaseSequence(-60 * _dir, 60 * _dir, steps * 2, easeInOutQuad),
                ...makeEaseSequence(60 * _dir, 0, steps, easeInOutQuad),
            ],
            [
                ...makeEaseSequence(0, -70 * _dir, steps, easeInOutQuad),
                ...makeEaseSequence(-70 * _dir, 70 * _dir, steps * 2, easeInOutQuad),
                ...makeEaseSequence(70 * _dir, 0, steps, easeInOutQuad),
            ],
            [
                ...makeEaseSequence(0, -80 * _dir, steps, easeInOutQuad),
                ...makeEaseSequence(-80 * _dir, 80 * _dir, steps * 2, easeInOutQuad),
                ...makeEaseSequence(80 * _dir, 0, steps, easeInOutQuad),
            ],
        ];
    }],
    [`±120deg`, () => g_frzReturnSeqFunc.get(`120deg`)().concat(g_frzReturnSeqFunc.get(`120deg`)(-1))],
    [`±360deg`, () => g_frzReturnSeqFunc.get(`360deg`)().concat(g_frzReturnSeqFunc.get(`360deg`)(-1))],
]);

/**
 * イージング作成関数
 * @param {(t: number) => number} _t 
 * @returns {number}
 */
const easeInOutQuad = _t => _t < 0.5
    ? 2 * _t * _t
    : 1 - Math.pow(-2 * _t + 2, 2) / 2;

/**
 * イージング用の移動配列の作成
 * @param {number} _start 
 * @param {number} _end 
 * @param {number} _steps 
 * @param {number} _easing 
 * @returns {number[]}
 */
const makeEaseSequence = (_start, _end, _steps, _easing) => {
    if (_steps <= 0) {
        return [_start];
    }
    const seq = [];
    for (let i = 0; i <= _steps; i++) {
        const t = i / _steps;
        const e = _easing(t);
        seq.push(_start + (_end - _start) * e);
    }
    return seq;
};

/**
 * Effect適用関数
 * @param {string} _arrowEffect 
 * @param {string} _frzEffect 
 * @param {string} _frzArrowEffect 
 */
const g_setEffect = (_arrowEffect, _frzEffect = ``, _frzArrowEffect = _arrowEffect) => {
    const keyNum = g_keyObj[`${g_keyObj.defaultProp}${g_keyObj.currentKey}_${g_keyObj.currentPtn}`].length;
    for (let j = 0; j < keyNum; j++) {
        g_workObj.arrowCssMotions[j] = _arrowEffect;
        if (hasVal(_frzEffect)) {
            g_workObj.frzCssMotions[j] = _frzEffect;
        }
        if (hasVal(_frzArrowEffect)) {
            g_workObj.frzArrowCssMotions[j] = _frzArrowEffect;
        }
    }
    // リングノートには矢印用のエフェクトを適用
    g_workObj.ringCssMotion = _arrowEffect;
};
/**
 * Effect定義関数
 * - 対応するキー名: g_settings.effects
 */
const g_effectFunc = new Map([
    ['OFF', () => true],
    ['Dizzy', () => g_setEffect(`effects-dizzy`)],
    ['Spin', () => g_setEffect(`effects-spin`)],
    ['Wave', () => g_setEffect(`effects-wave`, `effects-wave`)],
    ['Storm', () => g_setEffect(`effects-storm`, `effects-storm`, ``)],
    ['Blinking', () => g_setEffect(`effects-blinking`, `effects-blinking`, ``)],
    ['Squids', () => g_setEffect(`effects-squids-arrow`, `effects-squids-frz`)],
]);

const g_sliderView = new Map([
    ['fadein', _val => `${_val}${g_lblNameObj.percent}`],
    ['appearance', _val => `${g_hidSudObj.distH[g_stateObj.appearance](_val)}`],
]);

const g_keycons = {
    configTypes: [`Main`, `Replaced`, `ALL`],
    configTypeNum: 0,

    colorTypes: [`Default`, `Type0`, `Type1`, `Type2`, `Type3`, `Type4`],
    colorDefTypes: [`Default`, `Type0`],
    colorTypeNum: 0,
    colorSelf: `TypeS`,

    imgTypes: [],
    imgTypeNum: 0,

    colorGroups: [0],
    colorGroupNum: 0,

    shuffleGroups: [0],
    shuffleGroupNum: 0,

    stepRtnGroups: [0],
    stepRtnGroupNum: 0,

    groupSelf: `S`,

    groups: [`color`, `shuffle`, `stepRtn`],

    cursorNumList: [],
    cursorNum: 0,
    keySwitchNum: 0,
    colorCursorNum: 0,

    // プレイ中の速度変更キー (Home: 加速 / End: 減速)
    speedChangeKeys: { Up: 36, Down: 35 },

    shortcutTypes: [`Retry`, `TitleBack`, `Pause`],
    defaultShortCuts: { Retry: C_KEY_RETRY, TitleBack: C_KEY_TITLEBACK, Pause: C_KEY_PAUSE },
};

let g_displays = [`stepZone`, `judgment`, `lifeGauge`, `score`, `musicInfo`, `filterLine`,
    `velocity`, `color`, `background`, `arrowEffect`, `special`];

// Backgroundグループ (背景・マスク / 歌詞) の組み合わせ名
// - 両方有効: ON、背景・マスクのみ: BackMask、歌詞のみ: Lyrics、両方無効: OFF
const getBackgroundCombo = () => g_stateObj.d_background === C_FLG_ON
    ? (g_stateObj.d_lyrics === C_FLG_ON ? C_FLG_ON : `BackMask`)
    : (g_stateObj.d_lyrics === C_FLG_ON ? `Lyrics` : C_FLG_OFF);

// ローカルストレージ保存対象
let g_storeSettings = [`adjustment`, `volume`, `appearance`, `opacity`, `hitPosition`, `laneSpread`, `ringSpeed`, `ringGuide`, `speedChange`];

// 廃棄対象のリスト(過去の登録対象をリスト化。ここに乗せるとローカルストレージから自動消去される)
let g_storeSettingsEx = [`d_stepzone`, `d_judgment`, `d_fastslow`, `d_lifegauge`,
    `d_score`, `d_musicinfo`, `d_filterline`];

let g_canDisabledSettings = [`speed`, `speedChange`, `motion`, `scroll`, `reverse`, `shuffle`, `autoPlay`, `gauge`, `ringSpeed`, `ringGuide`,
    `excessive`, `appearance`, `playWindow`, `stepArea`, `frzReturn`, `shaking`, `effect`, `camoufrage`, `camoufrageType`,
    `swapping`, `judgRange`, `autoRetry`];

const g_hidSudFunc = new Map([
    ['filterPos', _filterPos => `${_filterPos}${g_lblNameObj.percent}`],
    ['range', () => wUnit(Math.round(g_posObj.arrowHeight - g_posObj.stepY))],
    ['hidden', _filterPos => `${Math.min(Math.round(g_posObj.arrowHeight * (100 - _filterPos) / 100), g_posObj.arrowHeight - g_posObj.stepY)}`],
    ['sudden', _filterPos => `${Math.max(Math.round(g_posObj.arrowHeight * (100 - _filterPos) / 100) - g_posObj.stepY, 0)}`],
]);

const g_hidSudObj = {
    filterPos: 10,

    'Visible': 1,
    'Hidden': 0,
    'Hidden+': 0,
    'Sudden': 1,
    'Sudden+': 1,
    'Hid&Sud+': 1,

    filterPosDefault: {
        'Visible': 0,
        'Hidden': 50,
        'Sudden': 40,
    },
    pgDown: {
        'Hidden+': { OFF: `PageDown`, ON: `PageUp`, },
        'Sudden+': { OFF: `PageUp`, ON: `PageDown`, },
        'Hid&Sud+': { OFF: `PageUp`, ON: `PageDown`, },
    },
    pgUp: {
        'Hidden+': { OFF: `PageUp`, ON: `PageDown`, },
        'Sudden+': { OFF: `PageDown`, ON: `PageUp`, },
        'Hid&Sud+': { OFF: `PageDown`, ON: `PageUp`, },
    },
    std: {
        'Hidden+': { OFF: 0, ON: 1, },
        'Sudden+': { OFF: 1, ON: 0, },
        'Hid&Sud+': { OFF: 1, ON: 0, },
    },
    distH: {
        'Visible': () => ``,
        'Hidden': () => `${g_hidSudFunc.get(`filterPos`)(50)} (${g_hidSudFunc.get(`hidden`)(50)} / ${g_hidSudFunc.get(`range`)()})`,
        'Hidden+': (_filterPos) => `${g_hidSudFunc.get(`filterPos`)(_filterPos)} (${g_hidSudFunc.get(`hidden`)(_filterPos)} / ${g_hidSudFunc.get(`range`)()})`,
        'Sudden': () => `${g_hidSudFunc.get(`filterPos`)(40)} (${g_hidSudFunc.get(`sudden`)(40)} / ${g_hidSudFunc.get(`range`)()})`,
        'Sudden+': (_filterPos) => `${g_hidSudFunc.get(`filterPos`)(_filterPos)} (${g_hidSudFunc.get(`sudden`)(_filterPos)} / ${g_hidSudFunc.get(`range`)()})`,
        'Hid&Sud+': (_filterPos) => `${g_hidSudFunc.get(`filterPos`)(_filterPos)} (${Math.max(g_hidSudFunc.get(`sudden`)(_filterPos)
            - (g_posObj.arrowHeight - g_posObj.stepY - g_hidSudFunc.get(`hidden`)(_filterPos)), 0)} / ${g_hidSudFunc.get(`range`)()})`,
    },
};

// ステップゾーン位置、到達距離(後で指定)
const C_STEP_Y = 70;
const C_STEP_YR = 0;

const g_posObj = {
    stepY: 70,
    distY: 0,
    reverseStepY: 0,
    stepYR: 0,
    stepDiffY: 0,
    arrowHeight: 0,
};

const g_diffObj = {
    arrowJdgX: 0,
    frzJdgX: 0,
    arrowJdgY: 0,
    frzJdgY: 0,
    shortcutX: 0,
    shortcutY: 0,
    speedUpX: 0,
    speedUpY: 0,
};

const g_diffInitObj = {
    arrowJdgX: 0,
    frzJdgX: 0,
    arrowJdgY: 0,
    frzJdgY: 0,
    shortcutX: 0,
    shortcutY: 0,
    speedUpX: 0,
    speedUpY: 0,
};

// キーコンフィグカーソル
let g_currentj = 0;
let g_currentk = 0;
let g_prevKey = -1;

// キーコード
const g_kCd = {};
const g_kCdN = [];
for (let j = 0; j < 260; j++) {
    g_kCd[j] = ``;
    g_kCdN[j] = ``;
}

// キーボード配列の言語設定
const g_lang_kCd = {
    Ja: {
        13: `Enter`,
        48: `0`,
        49: `1`,
        50: `2`,
        51: `3`,
        52: `4`,
        53: `5`,
        54: `6`,
        55: `7`,
        56: `8`,
        57: `9`,
        186: `： *`,
        187: `; +`,
        188: `, <`,
        189: `- =`,
        190: `. >`,
        191: `/ ?`,
        192: "@ `",
        219: `[ {`,
        220: `\\ |`,
        221: `] }`,
        222: `^ ~`,
        226: `\\ _`,
        229: `IME`,
    },
    En: {
        13: `Return`,
        48: `0 )`,
        49: `1 !`,
        50: `2 @`,
        51: `3 #`,
        52: `4 $`,
        53: `5 %`,
        54: `6 ^`,
        55: `7 &`,
        56: `8 *`,
        57: `9 (`,
        186: `' "`,
        187: `; :`,
        188: `, <`,
        189: `- _`,
        190: `. >`,
        191: `/ ?`,
        192: `[ {`,
        219: `] }`,
        220: `IntlYen`,
        221: `\\ |`,
        222: `= +`,
        226: `IntlRo`,
        229: "` ~",
    },
};

// キー表示用
g_kCd[0] = `- - -`;
g_kCd[1] = `Unknown`;
g_kCd[8] = (g_isMac ? `Delete` : `BackSpace`);
g_kCd[9] = `Tab`;
g_kCd[12] = `Clear`;
g_kCd[13] = `Enter`;
g_kCd[16] = `L)Shift`;
g_kCd[17] = `L)Ctrl`;
g_kCd[18] = `L)Alt`;
g_kCd[19] = `Pause`;
g_kCd[27] = `Esc`;
g_kCd[28] = `Conv`;
g_kCd[29] = `noConv`;
g_kCd[32] = `Space`;
g_kCd[33] = `PgUp`;
g_kCd[34] = `PgDown`;
g_kCd[35] = `End`;
g_kCd[36] = `Home`;
g_kCd[37] = `←`;
g_kCd[38] = `↑`;
g_kCd[39] = `→`;
g_kCd[40] = `↓`;
g_kCd[44] = `PS`;
g_kCd[45] = `Insert`;
g_kCd[46] = `Delete`;
g_kCd[47] = `Help`;
g_kCd[65] = `A`;
g_kCd[66] = `B`;
g_kCd[67] = `C`;
g_kCd[68] = `D`;
g_kCd[69] = `E`;
g_kCd[70] = `F`;
g_kCd[71] = `G`;
g_kCd[72] = `H`;
g_kCd[73] = `I`;
g_kCd[74] = `J`;
g_kCd[75] = `K`;
g_kCd[76] = `L`;
g_kCd[77] = `M`;
g_kCd[78] = `N`;
g_kCd[79] = `O`;
g_kCd[80] = `P`;
g_kCd[81] = `Q`;
g_kCd[82] = `R`;
g_kCd[83] = `S`;
g_kCd[84] = `T`;
g_kCd[85] = `U`;
g_kCd[86] = `V`;
g_kCd[87] = `W`;
g_kCd[88] = `X`;
g_kCd[89] = `Y`;
g_kCd[90] = `Z`;
g_kCd[91] = `Window`;
g_kCd[93] = `Appli`;
g_kCd[96] = `T0`;
g_kCd[97] = `T1`;
g_kCd[98] = `T2`;
g_kCd[99] = `T3`;
g_kCd[100] = `T4`;
g_kCd[101] = `T5`;
g_kCd[102] = `T6`;
g_kCd[103] = `T7`;
g_kCd[104] = `T8`;
g_kCd[105] = `T9`;
g_kCd[106] = `T*`;
g_kCd[107] = `T+`;
g_kCd[108] = `TEnter`;
g_kCd[109] = `T-`;
g_kCd[110] = `T_`;
g_kCd[111] = `T/`;
g_kCd[112] = `F1`;
g_kCd[113] = `F2`;
g_kCd[114] = `F3`;
g_kCd[115] = `F4`;
g_kCd[116] = `F5`;
g_kCd[117] = `F6`;
g_kCd[118] = `F7`;
g_kCd[119] = `F8`;
g_kCd[120] = `F9`;
g_kCd[121] = `F10`;
g_kCd[122] = `F11`;
g_kCd[123] = `F12`;
g_kCd[124] = `F13`;
g_kCd[125] = `F14`;
g_kCd[126] = `F15`;
g_kCd[134] = `FN`;
g_kCd[144] = `NumLk`;
g_kCd[145] = `SL`;
g_kCd[240] = `CapsLk`;
g_kCd[242] = `Kana`;
g_kCd[256] = `R)Shift`;
g_kCd[257] = `R)Ctrl`;
g_kCd[258] = `R)Alt`;
g_kCd[259] = `Window`;
g_kCd[260] = `R-Shift`;

// 従来のキーコードとの変換用
g_kCdN[0] = `- - -`; // 無効値
g_kCdN[1] = ``; // 特殊キー(PR #924 参照)
g_kCdN[8] = `Backspace`;
g_kCdN[9] = `Tab`;
g_kCdN[12] = `Clear`;
g_kCdN[13] = `Enter`;
g_kCdN[16] = `ShiftLeft`;
g_kCdN[17] = `ControlLeft`;
g_kCdN[18] = `AltLeft`;
g_kCdN[19] = `Pause`;
g_kCdN[27] = `Escape`;
g_kCdN[28] = `Convert`;
g_kCdN[29] = `NonConvert`;
g_kCdN[32] = `Space`;
g_kCdN[33] = `PageUp`;
g_kCdN[34] = `PageDown`;
g_kCdN[35] = `End`;
g_kCdN[36] = `Home`;
g_kCdN[37] = `ArrowLeft`;
g_kCdN[38] = `ArrowUp`;
g_kCdN[39] = `ArrowRight`;
g_kCdN[40] = `ArrowDown`;
g_kCdN[44] = `PrintScreen`;
g_kCdN[45] = `Insert`;
g_kCdN[46] = `Delete`;
g_kCdN[47] = `Help`;
g_kCdN[48] = `Digit0`;
g_kCdN[49] = `Digit1`;
g_kCdN[50] = `Digit2`;
g_kCdN[51] = `Digit3`;
g_kCdN[52] = `Digit4`;
g_kCdN[53] = `Digit5`;
g_kCdN[54] = `Digit6`;
g_kCdN[55] = `Digit7`;
g_kCdN[56] = `Digit8`;
g_kCdN[57] = `Digit9`;
g_kCdN[65] = `KeyA`;
g_kCdN[66] = `KeyB`;
g_kCdN[67] = `KeyC`;
g_kCdN[68] = `KeyD`;
g_kCdN[69] = `KeyE`;
g_kCdN[70] = `KeyF`;
g_kCdN[71] = `KeyG`;
g_kCdN[72] = `KeyH`;
g_kCdN[73] = `KeyI`;
g_kCdN[74] = `KeyJ`;
g_kCdN[75] = `KeyK`;
g_kCdN[76] = `KeyL`;
g_kCdN[77] = `KeyM`;
g_kCdN[78] = `KeyN`;
g_kCdN[79] = `KeyO`;
g_kCdN[80] = `KeyP`;
g_kCdN[81] = `KeyQ`;
g_kCdN[82] = `KeyR`;
g_kCdN[83] = `KeyS`;
g_kCdN[84] = `KeyT`;
g_kCdN[85] = `KeyU`;
g_kCdN[86] = `KeyV`;
g_kCdN[87] = `KeyW`;
g_kCdN[88] = `KeyX`;
g_kCdN[89] = `KeyY`;
g_kCdN[90] = `KeyZ`;
g_kCdN[91] = `MetaLeft`;
g_kCdN[93] = `ContextMenu`;
g_kCdN[96] = `Numpad0`;
g_kCdN[97] = `Numpad1`;
g_kCdN[98] = `Numpad2`;
g_kCdN[99] = `Numpad3`;
g_kCdN[100] = `Numpad4`;
g_kCdN[101] = `Numpad5`;
g_kCdN[102] = `Numpad6`;
g_kCdN[103] = `Numpad7`;
g_kCdN[104] = `Numpad8`;
g_kCdN[105] = `Numpad9`;
g_kCdN[106] = `NumpadMultiply`;
g_kCdN[107] = `NumpadAdd`;
g_kCdN[108] = `NumpadEnter`;
g_kCdN[109] = `NumpadSubtract`;
g_kCdN[110] = `NumpadDecimal`;
g_kCdN[111] = `NumpadDivide`;
g_kCdN[112] = `F1`;
g_kCdN[113] = `F2`;
g_kCdN[114] = `F3`;
g_kCdN[115] = `F4`;
g_kCdN[116] = `F5`;
g_kCdN[117] = `F6`;
g_kCdN[118] = `F7`;
g_kCdN[119] = `F8`;
g_kCdN[120] = `F9`;
g_kCdN[121] = `F10`;
g_kCdN[122] = `F11`;
g_kCdN[123] = `F12`;
g_kCdN[124] = `F13`;
g_kCdN[125] = `F14`;
g_kCdN[126] = `F15`;
g_kCdN[134] = `FN`;
g_kCdN[144] = `NumLock`;
g_kCdN[145] = `ScrollLock`;
g_kCdN[186] = `Quote`;
g_kCdN[187] = `Semicolon`;
g_kCdN[188] = `Comma`;
g_kCdN[189] = `Minus`;
g_kCdN[190] = `Period`;
g_kCdN[191] = `Slash`;
g_kCdN[192] = `BracketLeft`;
g_kCdN[219] = `BracketRight`;
g_kCdN[220] = `IntlYen`;
g_kCdN[221] = `Backslash`;
g_kCdN[222] = `Equal`;
g_kCdN[226] = `IntlRo`;
g_kCdN[229] = `Backquote`;
g_kCdN[240] = `CapsLock`;
g_kCdN[242] = `KanaMode`;
g_kCdN[256] = `ShiftRight`;
g_kCdN[257] = `ControlRight`;
g_kCdN[258] = `AltRight`;
g_kCdN[259] = `MetaRight`;
g_kCdN[260] = ``;

const g_kCdNameObj = {
    shiftLKey: `ShiftLeft`,
    shiftRKey: `ShiftRight`,
    metaLKey: `MetaLeft`,
    metaRKey: `MetaRight`,
    unknownKey: `Unknown`,
};

const g_kCdObj = {
    unknown: 1,
    shiftRkey: 256,
    shiftRAltKey: 260,
};

/**
 * 画面別ショートカット
 * - 画面別にオブジェクトを定義し、KeyboardEvent.code別(略記可)にプロパティを定義し処理をidにて割り当てる
 * - 複数キーの同時押しで反応させる場合は間を"_"で挟む。3つ押しの場合も同様
 * - 上から順に適用されるため、複数キーのショートカットは先に定義するようにする
 * @property {string} id 実行対象のボタンのId
 * @property {boolean} reset リンク先にジャンプする場合でonKeyUpが利かないとき、"true"を指定することで回避
 * @property {string} dfId 実行対象のボタンのId(デフォルト)
 * @property {string} exId 実行対象のボタンのId(別パターン)
 */
const g_shortcutObj = {
    title: {
        Enter: { id: `btnStart` },
        NumpadEnter: { id: `btnStart` },
        Slash: { id: `btnHelp`, reset: true },
        F1: { id: `btnHelp`, reset: true },
        ControlLeft_KeyC: { id: `` },
        KeyC: { id: `btnComment` },
        KeyD: { id: `btnReset` },
        ArrowUp: { id: `btnMusicSelectPrev` },
        ArrowDown: { id: `btnMusicSelectNext` },
        ArrowLeft: { id: `btnBgmVolumeL` },
        ArrowRight: { id: `btnBgmVolumeR` },
        KeyM: { id: `btnBgmMute` },
        KeyR: { id: `btnMusicSelectRandom` },
    },
    dataMgt: {
        KeyE: { id: `btnEnvironment` },
        KeyH: { id: `btnHighscores` },
        KeyK: { id: `btnCustomKey` },
        KeyO: { id: `btnOthers` },
        Escape: { id: `btnBack` },
        ShiftLeft_Tab: { id: `btnBack` },
        ShiftRight_Tab: { id: `btnBack` },
    },
    precondition: {
        Digit1: { id: `btnPrecond0` },
        Digit2: { id: `btnPrecond1` },
        Digit3: { id: `btnPrecond2` },
        Digit4: { id: `btnPrecond3` },
        Digit5: { id: `btnPrecond4` },
        Digit6: { id: `btnPrecond5` },
        Digit7: { id: `btnPrecond6` },
        Digit8: { id: `btnPrecond7` },
        Digit9: { id: `btnPrecond8` },
        Digit0: { id: `btnPrecond9` },
        Numpad1: { id: `btnPrecond0` },
        Numpad2: { id: `btnPrecond1` },
        Numpad3: { id: `btnPrecond2` },
        Numpad4: { id: `btnPrecond3` },
        Numpad5: { id: `btnPrecond4` },
        Numpad6: { id: `btnPrecond5` },
        Numpad7: { id: `btnPrecond6` },
        Numpad8: { id: `btnPrecond7` },
        Numpad9: { id: `btnPrecond8` },
        Numpad0: { id: `btnPrecond9` },
        Escape: { id: `btnBack` },
        ShiftLeft_Tab: { id: `btnBack` },
        ShiftRight_Tab: { id: `btnBack` },
    },
    option: {
        KeyH: { id: `btnGuide` },
        ShiftLeft_KeyD: { id: `lnkDifficultyL` },
        ShiftRight_KeyD: { id: `lnkDifficultyL` },
        KeyD: { id: `lnkDifficultyR` },
        Slash: { id: `btnKeymodeHelp`, reset: true },
        F1: { id: `btnKeymodeHelp`, reset: true },

        ShiftLeft_ArrowRight: { id: `lnkSpeedR` },
        ShiftRight_ArrowRight: { id: `lnkSpeedR` },
        AltLeft_ArrowRight: { id: `lnkSpeedHR` },
        AltRight_ArrowRight: { id: `lnkSpeedHR` },
        ArrowRight: { id: `lnkSpeedRR` },
        ShiftLeft_ArrowLeft: { id: `lnkSpeedL` },
        ShiftRight_ArrowLeft: { id: `lnkSpeedL` },
        AltLeft_ArrowLeft: { id: `lnkSpeedHL` },
        AltRight_ArrowLeft: { id: `lnkSpeedHL` },
        ArrowLeft: { id: `lnkSpeedLL` },
        KeyY: { id: `btnSpeedChange` },

        KeyL: { id: `lnkDifficulty` },

        ShiftLeft_KeyM: { id: `lnkMotionL` },
        ShiftRight_KeyM: { id: `lnkMotionL` },
        KeyM: { id: `lnkMotionR` },
        ArrowUp: { id: `lnkScrollL` },
        ArrowDown: { id: `lnkScrollR` },
        KeyR: { id: `lnkReverseR`, dfId: `lnkReverseR`, exId: `btnReverse` },

        ShiftLeft_KeyS: { id: `lnkShuffleL` },
        ShiftRight_KeyS: { id: `lnkShuffleL` },
        KeyS: { id: `lnkShuffleR` },
        ShiftLeft_KeyA: { id: `lnkAutoPlayL` },
        ShiftRight_KeyA: { id: `lnkAutoPlayL` },
        KeyA: { id: `lnkAutoPlayR` },
        ShiftLeft_KeyG: { id: `lnkGaugeL` },
        ShiftRight_KeyG: { id: `lnkGaugeL` },
        KeyG: { id: `lnkGaugeR` },
        KeyE: { id: `lnkExcessive` },

        AltLeft_ShiftLeft_Semicolon: { id: `lnkAdjustmentHR` },
        AltLeft_ShiftRight_Semicolon: { id: `lnkAdjustmentHR` },
        AltRight_ShiftLeft_Semicolon: { id: `lnkAdjustmentHR` },
        AltRight_ShiftRight_Semicolon: { id: `lnkAdjustmentHR` },
        ShiftLeft_Semicolon: { id: `lnkAdjustmentR` },
        ShiftRight_Semicolon: { id: `lnkAdjustmentR` },
        AltLeft_Semicolon: { id: `lnkAdjustmentRRR` },
        AltRight_Semicolon: { id: `lnkAdjustmentRRR` },
        Semicolon: { id: `lnkAdjustmentRR` },
        AltLeft_ShiftLeft_Minus: { id: `lnkAdjustmentHL` },
        AltLeft_ShiftRight_Minus: { id: `lnkAdjustmentHL` },
        AltRight_ShiftLeft_Minus: { id: `lnkAdjustmentHL` },
        AltRight_ShiftRight_Minus: { id: `lnkAdjustmentHL` },
        ShiftLeft_Minus: { id: `lnkAdjustmentL` },
        ShiftRight_Minus: { id: `lnkAdjustmentL` },
        AltLeft_Minus: { id: `lnkAdjustmentLLL` },
        AltRight_Minus: { id: `lnkAdjustmentLLL` },
        Minus: { id: `lnkAdjustmentLL` },

        AltLeft_ShiftLeft_NumpadAdd: { id: `lnkAdjustmentHR` },
        AltLeft_ShiftRight_NumpadAdd: { id: `lnkAdjustmentHR` },
        AltRight_ShiftLeft_NumpadAdd: { id: `lnkAdjustmentHR` },
        AltRight_ShiftRight_NumpadAdd: { id: `lnkAdjustmentHR` },
        ShiftLeft_NumpadAdd: { id: `lnkAdjustmentR` },
        ShiftRight_NumpadAdd: { id: `lnkAdjustmentR` },
        AltLeft_NumpadAdd: { id: `lnkAdjustmentRRR` },
        AltRight_NumpadAdd: { id: `lnkAdjustmentRRR` },
        NumpadAdd: { id: `lnkAdjustmentRR` },
        AltLeft_ShiftLeft_NumpadSubtract: { id: `lnkAdjustmentHL` },
        AltLeft_ShiftRight_NumpadSubtract: { id: `lnkAdjustmentHL` },
        AltRight_ShiftLeft_NumpadSubtract: { id: `lnkAdjustmentHL` },
        AltRight_ShiftRight_NumpadSubtract: { id: `lnkAdjustmentHL` },
        ShiftLeft_NumpadSubtract: { id: `lnkAdjustmentL` },
        ShiftRight_NumpadSubtract: { id: `lnkAdjustmentL` },
        AltLeft_NumpadSubtract: { id: `lnkAdjustmentLLL` },
        ShiftRight_NumpadSubtract: { id: `lnkAdjustmentL` },
        NumpadSubtract: { id: `lnkAdjustmentLL` },

        ShiftLeft_KeyV: { id: `lnkVolumeL` },
        ShiftRight_KeyV: { id: `lnkVolumeL` },
        KeyV: { id: `lnkVolumeR` },

        KeyI: { id: `btnGraph` },
        Digit1: { id: `lnkDensityG` },
        Digit2: { id: `lnkSpeedG` },
        Digit3: { id: `lnkToolDifG` },
        Digit4: { id: `lnkHighScoreG` },
        Digit5: { id: `lnkMiniMapG` },
        Numpad1: { id: `lnkDensityG` },
        Numpad2: { id: `lnkSpeedG` },
        Numpad3: { id: `lnkToolDifG` },
        Numpad4: { id: `lnkHighScoreG` },
        Numpad5: { id: `lnkMiniMapG` },
        KeyQ: { id: `lnkDensityG` },
        KeyP: { id: `lnkDifInfo` },
        KeyX: { id: `lnkMiniMapRev` },
        KeyZ: { id: `btnSave` },
        ControlLeft_KeyC: { id: `` },
        ControlRight_KeyC: { id: `` },
        KeyC: { id: `lnkHighScore`, reset: true },

        Escape: { id: `btnBack` },
        Space: { id: `btnKeyConfig` },
        Enter: { id: `btnPlay` },
        NumpadEnter: { id: `btnPlay` },
        ShiftLeft_Tab: { id: `btnBack` },
        ShiftRight_Tab: { id: `btnBack` },
        Tab: { id: `btnNextSetting` },
        KeyU: { id: `btnSettingSummary` },
    },
    difSelector: {
        ShiftLeft_KeyD: { id: `lnkDifficultyL` },
        ShiftRight_KeyD: { id: `lnkDifficultyL` },
        KeyD: { id: `lnkDifficultyR` },
        KeyR: { id: `difRandom` },
        KeyL: { id: `lnkDifficulty` },
        ArrowDown: { id: `btnDifD` },
        ArrowUp: { id: `btnDifU` },

        KeyI: { id: `btnGraph` },
        Digit1: { id: `lnkDensityG` },
        Digit2: { id: `lnkSpeedG` },
        Digit3: { id: `lnkToolDifG` },
        Digit4: { id: `lnkHighScoreG` },
        Digit5: { id: `lnkMiniMapG` },
        Numpad1: { id: `lnkDensityG` },
        Numpad2: { id: `lnkSpeedG` },
        Numpad3: { id: `lnkToolDifG` },
        Numpad4: { id: `lnkHighScoreG` },
        Numpad5: { id: `lnkMiniMapG` },
        KeyQ: { id: `lnkDensityG` },
        KeyP: { id: `lnkDifInfo` },
        ControlLeft_KeyC: { id: `` },
        ControlRight_KeyC: { id: `` },
        KeyC: { id: `lnkHighScore`, reset: true },

        Escape: { id: `btnBack` },
        Space: { id: `btnKeyConfig` },
        Enter: { id: `lnkDifficulty` },
        NumpadEnter: { id: `lnkDifficulty` },
        ShiftLeft_Tab: { id: `btnBack` },
        ShiftRight_Tab: { id: `btnBack` },
        Tab: { id: `btnNextSetting` },
        KeyU: { id: `btnSettingSummary` },
    },
    scoreDetail: {
        ShiftLeft_KeyD: { id: `lnkDifficultyL` },
        ShiftRight_KeyD: { id: `lnkDifficultyL` },
        KeyD: { id: `lnkDifficultyR` },
        KeyL: { id: `lnkDifficulty` },

        ShiftLeft_ArrowRight: { id: `lnkSpeedR` },
        ShiftRight_ArrowRight: { id: `lnkSpeedR` },
        AltLeft_ArrowRight: { id: `lnkSpeedHR` },
        AltRight_ArrowRight: { id: `lnkSpeedHR` },
        ArrowRight: { id: `lnkSpeedRR` },
        ShiftLeft_ArrowLeft: { id: `lnkSpeedL` },
        ShiftRight_ArrowLeft: { id: `lnkSpeedL` },
        AltLeft_ArrowLeft: { id: `lnkSpeedHL` },
        AltRight_ArrowLeft: { id: `lnkSpeedHL` },
        ArrowLeft: { id: `lnkSpeedLL` },

        ArrowDown: { id: `lnkDensityG` },
        ArrowUp: { id: `lnkDensityG` },

        KeyI: { id: `btnGraph` },
        Digit1: { id: `lnkDensityG` },
        Digit2: { id: `lnkSpeedG` },
        Digit3: { id: `lnkToolDifG` },
        Digit4: { id: `lnkHighScoreG` },
        Digit5: { id: `lnkMiniMapG` },
        Numpad1: { id: `lnkDensityG` },
        Numpad2: { id: `lnkSpeedG` },
        Numpad3: { id: `lnkToolDifG` },
        Numpad4: { id: `lnkHighScoreG` },
        Numpad5: { id: `lnkMiniMapG` },
        KeyQ: { id: `lnkDensityG` },
        KeyP: { id: `lnkDifInfo` },
        KeyX: { id: `lnkMiniMapRev` },
        KeyT: { id: `lnkSpeedTarget` },
        ControlLeft_KeyC: { id: `` },
        ControlRight_KeyC: { id: `` },
        KeyC: { id: `lnkHighScore`, reset: true },
        Comma: { id: `btnSpdCursorL` },
        Period: { id: `btnSpdCursorR` },

        Escape: { id: `btnBack` },
        Space: { id: `btnKeyConfig` },
        Enter: { id: `btnPlay` },
        NumpadEnter: { id: `btnPlay` },
        ShiftLeft_Tab: { id: `btnBack` },
        ShiftRight_Tab: { id: `btnBack` },
        Tab: { id: `btnNextSetting` },
        KeyU: { id: `btnSettingSummary` },
    },
    settingsDisplay: {
        KeyP: { id: `btnDisplayPreview` },
        KeyH: { id: `btnGuide` },
        ShiftLeft_KeyA: { id: `lnkAppearanceL` },
        ShiftRight_KeyA: { id: `lnkAppearanceL` },
        KeyA: { id: `lnkAppearanceR` },
        KeyL: { id: `lnkLockBtn` },
        ShiftLeft_KeyO: { id: `lnkOpacityL` },
        ShiftRight_KeyO: { id: `lnkOpacityL` },
        KeyO: { id: `lnkOpacityR` },

        ShiftLeft_KeyB: { id: `lnkHitPositionR` },
        ShiftRight_KeyB: { id: `lnkHitPositionR` },
        KeyB: { id: `lnkHitPositionRR` },
        ShiftLeft_KeyT: { id: `lnkHitPositionL` },
        ShiftRight_KeyT: { id: `lnkHitPositionL` },
        KeyT: { id: `lnkHitPositionLL` },

        ShiftLeft_KeyS: { id: `lnkRingSpeedL` },
        ShiftRight_KeyS: { id: `lnkRingSpeedL` },
        KeyS: { id: `lnkRingSpeedR` },
        ShiftLeft_KeyG: { id: `lnkRingGuideL` },
        ShiftRight_KeyG: { id: `lnkRingGuideL` },
        KeyG: { id: `lnkRingGuideR` },

        ShiftLeft_Digit1: { id: `lnkstepZoneR` },
        ShiftRight_Digit1: { id: `lnkstepZoneR` },
        ShiftLeft_Digit2: { id: `lnkjudgmentR` },
        ShiftRight_Digit2: { id: `lnkjudgmentR` },
        ShiftLeft_Digit3: { id: `lnklifeGaugeR` },
        ShiftRight_Digit3: { id: `lnklifeGaugeR` },
        ShiftLeft_Digit4: { id: `lnkscoreR` },
        ShiftRight_Digit4: { id: `lnkscoreR` },
        ShiftLeft_Digit5: { id: `lnkmusicInfoR` },
        ShiftRight_Digit5: { id: `lnkmusicInfoR` },
        ShiftLeft_Digit6: { id: `lnkvelocityR` },
        ShiftRight_Digit6: { id: `lnkvelocityR` },
        ShiftLeft_Digit7: { id: `lnkcolorR` },
        ShiftRight_Digit7: { id: `lnkcolorR` },
        ShiftLeft_Digit8: { id: `lnkbackgroundR` },
        ShiftRight_Digit8: { id: `lnkbackgroundR` },
        ShiftLeft_Digit9: { id: `lnkarrowEffectR` },
        ShiftRight_Digit9: { id: `lnkarrowEffectR` },
        ShiftLeft_Digit0: { id: `lnkspecialR` },
        ShiftRight_Digit0: { id: `lnkspecialR` },
        ShiftLeft_Semicolon: { id: `lnkfilterLineR` },
        ShiftRight_Semicolon: { id: `lnkfilterLineR` },

        Digit1: { id: `lnkstepZone` },
        Digit2: { id: `lnkjudgment` },
        Digit3: { id: `lnklifeGauge` },
        Digit4: { id: `lnkscore` },
        Digit5: { id: `lnkmusicInfo` },
        Digit6: { id: `lnkvelocity` },
        Digit7: { id: `lnkcolor` },
        Digit8: { id: `lnkbackground` },
        Digit9: { id: `lnkarrowEffect` },
        Digit0: { id: `lnkspecial` },
        Semicolon: { id: `lnkfilterLine` },

        ShiftLeft_Numpad1: { id: `lnkstepZoneR` },
        ShiftRight_Numpad1: { id: `lnkstepZoneR` },
        ShiftLeft_Numpad2: { id: `lnkjudgmentR` },
        ShiftRight_Numpad2: { id: `lnkjudgmentR` },
        ShiftLeft_Numpad3: { id: `lnklifeGaugeR` },
        ShiftRight_Numpad3: { id: `lnklifeGaugeR` },
        ShiftLeft_Numpad4: { id: `lnkscoreR` },
        ShiftRight_Numpad4: { id: `lnkscoreR` },
        ShiftLeft_Numpad5: { id: `lnkmusicInfoR` },
        ShiftRight_Numpad5: { id: `lnkmusicInfoR` },
        ShiftLeft_Numpad6: { id: `lnkvelocityR` },
        ShiftRight_Numpad6: { id: `lnkvelocityR` },
        ShiftLeft_Numpad7: { id: `lnkcolorR` },
        ShiftRight_Numpad7: { id: `lnkcolorR` },
        ShiftLeft_Numpad8: { id: `lnkbackgroundR` },
        ShiftRight_Numpad8: { id: `lnkbackgroundR` },
        ShiftLeft_Numpad9: { id: `lnkarrowEffectR` },
        ShiftRight_Numpad9: { id: `lnkarrowEffectR` },
        ShiftLeft_Numpad0: { id: `lnkspecialR` },
        ShiftRight_Numpad0: { id: `lnkspecialR` },
        ShiftLeft_NumpadAdd: { id: `lnkfilterLineR` },
        ShiftRight_NumpadAdd: { id: `lnkfilterLineR` },

        Numpad1: { id: `lnkstepZone` },
        Numpad2: { id: `lnkjudgment` },
        Numpad3: { id: `lnklifeGauge` },
        Numpad4: { id: `lnkscore` },
        Numpad5: { id: `lnkmusicInfo` },
        Numpad6: { id: `lnkvelocity` },
        Numpad7: { id: `lnkcolor` },
        Numpad8: { id: `lnkbackground` },
        Numpad9: { id: `lnkarrowEffect` },
        Numpad0: { id: `lnkspecial` },
        NumpadAdd: { id: `lnkfilterLine` },

        KeyZ: { id: `btnSave` },
        Escape: { id: `btnBack` },
        Space: { id: `btnKeyConfig` },
        Enter: { id: `btnPlay` },
        NumpadEnter: { id: `btnPlay` },
        ShiftLeft_Tab: { id: `btnBack` },
        ShiftRight_Tab: { id: `btnBack` },
        Tab: { id: `btnNextSetting` },
        KeyU: { id: `btnSettingSummary` },
    },
    displayPreview: {
        KeyP: { id: `btnDisplayPreview2` },
        KeyR: { id: `btnDisplayReset` },
        ShiftLeft_ArrowDown: { id: `lnkHitPositionR` },
        ShiftRight_ArrowDown: { id: `lnkHitPositionR` },
        ArrowDown: { id: `lnkHitPositionRR` },
        ShiftLeft_ArrowUp: { id: `lnkHitPositionL` },
        ShiftRight_ArrowUp: { id: `lnkHitPositionL` },
        ArrowUp: { id: `lnkHitPositionLL` },

        Escape: { id: `btnBack` },
        Space: { id: `btnKeyConfig` },
        Enter: { id: `btnPlay` },
        NumpadEnter: { id: `btnPlay` },
        ShiftLeft_Tab: { id: `btnBack` },
        ShiftRight_Tab: { id: `btnBack` },
        Tab: { id: `btnNextSetting` },
    },
    exSetting: {
        ShiftLeft_KeyP: { id: `lnkPlayWindowL` },
        ShiftRight_KeyP: { id: `lnkPlayWindowL` },
        ShiftLeft_KeyS: { id: `lnkStepAreaL` },
        ShiftRight_KeyS: { id: `lnkStepAreaL` },
        ShiftLeft_KeyF: { id: `lnkFrzReturnL` },
        ShiftRight_KeyF: { id: `lnkFrzReturnL` },
        ShiftLeft_KeyH: { id: `lnkShakingL` },
        ShiftRight_KeyH: { id: `lnkShakingL` },
        ShiftLeft_KeyE: { id: `lnkEffectL` },
        ShiftRight_KeyE: { id: `lnkEffectL` },
        ShiftLeft_KeyC: { id: `lnkCamoufrageL` },
        ShiftRight_KeyC: { id: `lnkCamoufrageL` },
        ShiftLeft_KeyW: { id: `lnkSwappingL` },
        ShiftRight_KeyW: { id: `lnkSwappingL` },
        ShiftLeft_KeyJ: { id: `lnkJudgRangeL` },
        ShiftRight_KeyJ: { id: `lnkJudgRangeL` },
        ShiftLeft_KeyA: { id: `lnkAutoRetryL` },
        ShiftRight_KeyA: { id: `lnkAutoRetryL` },

        KeyP: { id: `lnkPlayWindowR` },
        KeyR: { id: `lnkPlayWindowType` },
        KeyS: { id: `lnkStepAreaR` },
        KeyF: { id: `lnkFrzReturnR` },
        KeyD: { id: `lnkFrzReturnType` },
        KeyH: { id: `lnkShakingR` },
        KeyE: { id: `lnkEffectR` },
        KeyC: { id: `lnkCamoufrageR` },
        KeyG: { id: `lnkCamoufrageType` },
        KeyW: { id: `lnkSwappingR` },
        KeyJ: { id: `lnkJudgRangeR` },
        KeyA: { id: `lnkAutoRetryR` },

        KeyZ: { id: `btnSave` },
        Escape: { id: `btnBack` },
        Space: { id: `btnKeyConfig` },
        Enter: { id: `btnPlay` },
        ShiftLeft_Tab: { id: `btnBack` },
        ShiftRight_Tab: { id: `btnBack` },
        Tab: { id: `btnNextSetting` },
        KeyU: { id: `btnSettingSummary` },
    },
    helpOverlay: {
        Escape: { id: `btnHelpClose` },
        ArrowUp: { id: `btnHelpPrev` },
        ArrowDown: { id: `btnHelpNext` },
        ArrowLeft: { id: `btnHelpLeft` },
        ArrowRight: { id: `btnHelpRight` },
    },
    settingsGuide: {
        Enter: { id: `btnGuideNext` },
        NumpadEnter: { id: `btnGuideNext` },
        ArrowRight: { id: `btnGuideNext` },
        ArrowLeft: { id: `btnGuideBack` },
        Escape: { id: `btnGuideSkip` },
    },
    keyConfig: {
        //Escape: { id: `btnBack` },  // Escapeを別用途でも使用するため、ここではコメントアウト
        Backspace_Enter: { id: `btnPlay` },
        Backspace_NumpadEnter: { id: `btnPlay` },
    },
    loadingIos: {
        Enter: { id: `btnPlay` },
        NumpadEnter: { id: `btnPlay` },
    },
    result: {
        Escape: { id: `btnBack` },
        ShiftLeft_Tab: { id: `btnBack` },
        ShiftRight_Tab: { id: `btnBack` },
        ControlLeft_KeyC: { id: `` },
        ControlRight_KeyC: { id: `` },
        KeyI: { id: `btnGaugeTransition` },
        KeyC: { id: `btnCopy`, reset: true },
        KeyX: { id: `btnTweet`, reset: true }, // x
        KeyD: { id: `btnGitter`, reset: true }, // Discord
        KeyP: { id: `btnCopyImage` },
        ArrowLeft: { id: `btnGaugeTrL` },
        ArrowRight: { id: `btnGaugeTrR` },
        Backspace: { id: `btnRetry` },
    },
};

// ボタン・ショートカットキーの有効化時間（フレーム数）
// b_frame: ボタンの有効化フレーム数、s_frame: ショートカットキーの有効化フレーム数
// initial: 初回のみ有効化時間を設定する場合、trueを設定
const g_btnWaitFrame = {
    initial: {},
    title: {},
    dataMgt: {},
    precondition: {},
    option: { initial: true },
    difSelector: {},
    settingsDisplay: {},
    exSetting: {},
    keyConfig: { s_frame: 30 },
    loading: {},
    loadingIos: {},
    main: {},
    result: { s_frame: 120 },
};
Object.keys(g_btnWaitFrame).forEach(key => {
    if (!g_btnWaitFrame[key].b_frame) {
        g_btnWaitFrame[key].b_frame = 0;
    }
    if (!g_btnWaitFrame[key].s_frame) {
        g_btnWaitFrame[key].s_frame = 0;
    }
});

// 主要ボタンのリスト
// - btn + プロパティ名に合致するボタンid名に対して、
//   どの位置(X方向)にショートカット名を表示するかを設定
const g_btnPatterns = {
    title: { Start: 0, Comment: -10, MusicSelectRandom: -10 },
    dataMgt: { Back: 0, Environment: -35, Highscores: -35, CustomKey: -35, Others: -35 },
    precondition: { Back: 0 },
    option: { Back: 0, KeyConfig: 0, Play: 0, NextSetting: -5, Save: -10, Graph: -25, SettingSummary: -10, Guide: -10, SpeedChange: -32 },
    difSelector: {},
    scoreDetail: {},
    settingsDisplay: { Back: 0, KeyConfig: 0, Play: 0, Save: -10, NextSetting: -5, SettingSummary: -10, Guide: -10 },
    exSetting: { Back: 0, KeyConfig: 0, Play: 0, NextSetting: -5, Save: -10, SettingSummary: -10 },
    loadingIos: { Play: 0 },
    keyConfig: { Back: -3, Play: 0 },
    result: { Back: -5, Copy: -5, Tweet: -5, Gitter: -5, Retry: 0, GaugeTransition: -15 },
};

// メイン画面以外でキーリピートを許可しないキーを設定
const g_unrepeatObj = {
    key: [`Enter`, `Backspace`, `Delete`, `Escape`, `NumpadEnter`, `Tab`],
    page: [`keyConfig`, `loading`, `loadingIos`],
};

// メイン画面でキーリピートを許可するキーを設定
const g_mainRepeatObj = {
    key: [`PageDown`, `PageUp`],
};

// CSS名称
const g_cssObj = {
    title_base: `title_base`,
    settings_Display: `settings_Display`,

    settings_DifSelector: `settings_DifSelector`,
    settings_Disabled: `settings_Disabled`,
    settings_FadeinBar: `settings_FadeinBar`,
    settings_Shuffle: `settings_Shuffle`,
    settings_Adjustment: `settings_Adjustment`,

    keyconfig_warning: `keyconfig_warning`,
    keyconfig_ConfigType: `keyconfig_ConfigType`,
    keyconfig_ColorType: `keyconfig_ColorType`,
    keyconfig_ColorGr: `keyconfig_ColorGr`,
    keyconfig_ShuffleGr: `keyconfig_ShuffleGr`,
    keyconfig_StepRtnGr: `keyconfig_StepRtnGr`,
    keyconfig_Changekey: `keyconfig_Changekey`,
    keyconfig_Defaultkey: `keyconfig_Defaultkey`,

    main_stepKeyDown: `main_stepKeyDown`,
    main_stepDefault: `main_stepDefault`,
    main_stepDummy: `main_stepDummy`,
    main_stepIi: `main_stepIi`,
    main_stepShakin: `main_stepShakin`,
    main_stepMatari: `main_stepMatari`,
    main_stepShobon: `main_stepShobon`,
    main_stepExcessive: `main_stepExcessive`,

    main_objStepShadow: `main_objStepShadow`,
    main_objShadow: `main_objShadow`,
    main_frzHitTop: `main_frzHitTop`,

    life_Max: `life_Max`,
    life_Cleared: `life_Cleared`,
    life_Failed: `life_Failed`,
    life_Background: `life_Background`,
    life_Border: `life_Border`,
    life_BorderColor: `life_BorderColor`,
    life_frzNormal: `life_frzNormal`,
    life_frzActive: `life_frzActive`,

    result_lbl: `result_lbl`,
    result_style: `result_style`,

    common_ii: `common_ii`,
    common_shakin: `common_shakin`,
    common_matari: `common_matari`,
    common_shobon: `common_shobon`,
    common_uwan: `common_uwan`,
    common_kita: `common_kita`,
    common_iknai: `common_iknai`,
    common_combo: `common_combo`,
    common_score: `common_score`,

    common_comboJ: `common_comboJ`,
    common_comboFJ: `common_comboFJ`,
    common_diffSlow: `common_diffSlow`,
    common_diffFast: `common_diffFast`,
    common_excessive: `common_excessive`,
    common_estAdj: `common_estAdj`,

    common_auto: `common_auto`,
    common_shuffle: `common_shuffle`,
    common_assist: `common_assist`,
    common_another: `common_another`,

    result_score: `result_score`,
    result_scoreHiBlanket: `result_scoreHiBlanket`,
    result_scoreHi: `result_scoreHi`,
    result_scoreHiPlus: `result_scoreHiPlus`,
    result_noRecord: `result_noRecord`,

    result_AllPerfect: `result_AllPerfect`,
    result_Perfect: `result_Perfect`,
    result_FullCombo: `result_FullCombo`,
    result_Cleared: `result_Cleared`,
    result_Failed: `result_Failed`,
    result_Window: `result_Window`,
    result_PlayDataWindow: `result_PlayDataWindow`,

    button_Start: `button_Start`,
    button_Default: `button_Default`,
    button_Default_NoColor: `button_Default_NoColor`,
    button_Mini: `button_Mini`,
    button_Help: `button_Help`,
    button_Back: `button_Back`,
    button_Setting: `button_Setting`,
    setting_Host: `setting_Host`,
    setting_Locked: `setting_Locked`,
    button_Next: `button_Next`,
    button_Reset: `button_Reset`,
    button_Tweet: `button_Tweet`,
    button_Discord: `button_Discord`,

    button_OFF: `button_OFF`,
    button_ON: `button_ON`,
    button_RevOFF: `button_RevOFF`,
    button_RevON: `button_RevON`,

    button_DisabledOFF: `button_DisabledOFF`,
    button_DisabledON: `button_DisabledON`,

    flex_centering: `flex_centering`,
};

// キーパターンの定義
// - カスタムキーの定義は keysConvert により、このオブジェクト内で同様に定義される
const g_keyObj = {

    // 現在の選択キー、選択パターン
    // - キーとパターンの組み合わせで、ステップゾーンや対応キー等が決まる
    // - 原則、キー×パターンの数だけ設定が必要
    currentKey: 7,
    currentPtn: 0,
    storagePtn: 0,
    defaultProp: `keyCtrl`,

    prevKey: `Dummy`,
    dfPtnNum: 0,

    minKeyCtrlNum: 2,
    defaultKeyList: [],
    initKeyLabel: `7`,

    // キー別ヘッダー
    // - 譜面データ中に出てくる矢印(ノーツ)の種類と順番(ステップゾーン表示順)を管理する
    // - ここで出てくる順番は、この後のstepRtn, keyCtrlとも対応している
    chara5_0: [`left`, `down`, `up`, `right`, `space`],
    chara7_0: [`left`, `leftdia`, `down`, `space`, `up`, `rightdia`, `right`],
    chara7i_0: [`left`, `leftdia`, `down`, `space`, `up`, `rightdia`, `right`],
    chara8_0: [`left`, `leftdia`, `down`, `space`, `up`, `rightdia`, `right`, `sleft`],
    chara9A_0: [`left`, `down`, `up`, `right`, `space`, `sleft`, `sdown`, `sup`, `sright`],
    chara9B_0: [`left`, `down`, `up`, `right`, `space`, `sleft`, `sdown`, `sup`, `sright`],
    chara9i_0: [`sleft`, `sdown`, `sup`, `sright`, `left`, `down`, `up`, `right`, `space`],
    chara9d_0: [`left`, `down`, `up`, `right`, `space`, `sleft`, `sdown`, `sup`, `sright`],
    chara9h_0: [`1x`, `yx`, `ux`, `ix`, `ax`, `zx`, `sx`, `hx`, `mx`],
    chara11_0: [`sleft`, `sdown`, `sup`, `sright`,
        `left`, `leftdia`, `down`, `space`, `up`, `rightdia`, `right`],
    chara11L_0: [`sleft`, `sdown`, `sup`, `sright`,
        `left`, `leftdia`, `down`, `space`, `up`, `rightdia`, `right`],
    chara11i_0: [`left`, `down`, `gor`, `up`, `right`, `space`,
        `sleft`, `sdown`, `siyo`, `sup`, `sright`],
    chara11j_0: [`gor`, `left`, `down`, `up`, `right`, `space`,
        `sleft`, `sdown`, `sup`, `sright`, `siyo`],
    chara11W_0: [`sleft`, `sdown`, `sup`, `sright`,
        `left`, `leftdia`, `down`, `space`, `up`, `rightdia`, `right`],
    chara12_0: [`sleft`, `sdown`, `sup`, `sright`,
        `oni`, `left`, `leftdia`, `down`, `space`, `up`, `rightdia`, `right`],
    chara12i_0: [`oni`, `left`, `leftdia`, `down`, `space`, `up`, `rightdia`, `right`,
        `sleft`, `sdown`, `sup`, `sright`],
    chara13_0: [`tleft`, `tdown`, `tup`, `tright`,
        `left`, `down`, `up`, `right`, `space`, `sleft`, `sdown`, `sup`, `sright`],
    chara13_1: [`left`, `down`, `up`, `right`, `space`, `sleft`, `sdown`, `sup`, `sright`,
        `tleft`, `tdown`, `tup`, `tright`,],
    chara14_0: [`sleftdia`, `sleft`, `sdown`, `sup`, `sright`, `srightdia`,
        `oni`, `left`, `leftdia`, `down`, `space`, `up`, `rightdia`, `right`],
    chara14i_0: [`gor`, `space`, `iyo`, `left`, `down`, `up`, `right`,
        `sleft`, `sleftdia`, `sdown`, `sspace`, `sup`, `srightdia`, `sright`],
    chara15A_0: [`sleft`, `sdown`, `sup`, `sright`, `tleft`, `tdown`, `tup`, `tright`,
        `left`, `leftdia`, `down`, `space`, `up`, `rightdia`, `right`],
    chara16i_0: [`gor`, `space`, `iyo`, `left`, `down`, `up`, `right`,
        `sleft`, `sdown`, `sup`, `sright`, `aspace`, `aleft`, `adown`, `aup`, `aright`],
    chara17_0: [`aleft`, `bleft`, `adown`, `bdown`, `aup`, `bup`, `aright`, `bright`, `space`,
        `cleft`, `dleft`, `cdown`, `ddown`, `cup`, `dup`, `cright`, `dright`],
    chara23_0: [`aleft`, `adown`, `aup`, `aright`, `bleft`, `bdown`, `bup`, `bright`,
        `left`, `leftdia`, `down`, `space`, `up`, `rightdia`, `right`, `oni`,
        `sleft`, `sleftdia`, `sdown`, `sspace`, `sup`, `srightdia`, `sright`],

    chara5_1: [`space`, `left`, `down`, `up`, `right`],
    chara8_1: [`sleft`, `left`, `leftdia`, `down`, `space`, `up`, `rightdia`, `right`],
    chara9i_1: [`left`, `down`, `up`, `right`, `space`, `sleft`, `sdown`, `sup`, `sright`],
    chara9h_1: [`1x`, `ax`, `zx`, `sx`, `hx`, `yx`, `ux`, `mx`, `ix`],
    chara11_1: [`left`, `leftdia`, `down`, `space`, `up`, `rightdia`, `right`,
        `sleft`, `sdown`, `sup`, `sright`],
    chara17_1: [`aleft`, `adown`, `aup`, `aright`, `space`, `dleft`, `ddown`, `dup`, `dright`,
        `bleft`, `bdown`, `bup`, `bright`, `cleft`, `cdown`, `cup`, `cright`],

    chara5_2: [`left`, `down`, `space`, `up`, `right`],
    chara8_2: [`sleft`, `left`, `leftdia`, `down`, `space`, `up`, `rightdia`, `right`],
    chara9h_2: [`1x`, `ax`, `zx`, `sx`, `hx`, `yx`, `ux`, `mx`, `ix`],

    chara9h_3: [`1x`, `ax`, `zx`, `sx`, `hx`, `yx`, `ux`, `mx`, `ix`],
    chara11_3: [`left`, `sleft`, `sdown`, `leftdia`, `down`, `space`,
        `up`, `sup`, `sright`, `rightdia`, `right`],
    chara11L_3: [`left`, `sleft`, `sdown`, `leftdia`, `down`, `space`,
        `up`, `sup`, `sright`, `rightdia`, `right`],

    chara9h_4: [`1x`, `ax`, `gor`, `zx`, `sx`, `hx`, `yx`, `ux`, `siyo`, `mx`, `ix`],
    chara9h_5: [`1x`, `ax`, `zx`, `sx`, `hx`, `yx`, `ux`, `mx`, `ix`],
    chara9h_6: [`1x`, `ax`, `zx`, `sx`, `hx`, `yx`, `ux`, `mx`, `ix`],

    chara9A_7: [`left`, `sleft`, `sdown`, `sright`, `down`, `up`, `right`, `space`, `sup`],
    chara9h_7: [`1x`, `ax`, `zx`, `sx`, `hx`, `yx`, `ux`, `mx`, `ix`],

    // 頻度の高い譜面データ名パターン
    // 後で chara4A, chara4A_a, chara4A_b, ... に変換する
    ptchara4A: [`left`, `down`, `up`, `right`],
    ptchara3S: [`left`, `leftdia`, `down`],
    ptchara3J: [`up`, `rightdia`, `right`],
    ptchara7: [`left`, `leftdia`, `down`, `space`, `up`, `rightdia`, `right`],

    // ColorGroup - 1
    //  - 同じ数字が同じグループになる
    color5_0_0: [0, 0, 0, 0, 2],
    color7_0_0: [0, 1, 0, 2, 0, 1, 0],
    color7i_0_0: [2, 2, 2, 0, 0, 0, 0],
    color8_0_0: [0, 1, 0, 2, 0, 1, 0, 2],
    color9A_0_0: [0, 0, 0, 0, 2, 3, 3, 3, 3],
    color9B_0_0: [1, 0, 1, 0, 2, 0, 1, 0, 1],
    color9i_0_0: [0, 0, 0, 0, 2, 2, 2, 2, 2],
    color9d_0_0: [0, 1, 0, 2, 2, 2, 0, 1, 0],
    color9h_0_0: [2, 3, 3, 3, 1, 0, 1, 1, 0],
    color11_0_0: [3, 3, 3, 3, 0, 1, 0, 2, 0, 1, 0],
    color11L_0_0: [3, 3, 3, 3, 0, 1, 0, 2, 0, 1, 0],
    color11W_0_0: [2, 3, 3, 2, 0, 1, 0, 2, 0, 1, 0],
    color11i_0_0: [0, 0, 2, 0, 0, 2, 3, 3, 2, 3, 3],
    color11j_0_0: [2, 0, 0, 0, 0, 2, 3, 3, 3, 3, 2],
    color12_0_0: [3, 3, 3, 3, 2, 0, 1, 0, 1, 0, 1, 0],
    color12i_0_0: [1, 0, 1, 0, 3, 3, 3, 3, 0, 1, 0, 1],
    color13_0_0: [4, 4, 4, 4, 0, 0, 0, 0, 2, 3, 3, 3, 3],
    color14_0_0: [4, 3, 3, 3, 3, 4, 2, 0, 1, 0, 1, 0, 1, 0],
    color14i_0_0: [2, 2, 2, 3, 3, 3, 3, 0, 1, 0, 2, 0, 1, 0],
    color15A_0_0: [3, 3, 3, 3, 4, 4, 4, 4, 0, 1, 0, 2, 0, 1, 0],
    color16i_0_0: [2, 2, 2, 3, 3, 3, 3, 1, 0, 1, 0, 2, 0, 1, 0, 1],
    color17_0_0: [1, 0, 1, 0, 1, 0, 1, 0, 2, 0, 1, 0, 1, 0, 1, 0, 1],
    color23_0_0: [3, 3, 3, 3, 4, 4, 4, 4, 0, 1, 0, 1, 0, 1, 0, 2, 0, 1, 0, 1, 0, 1, 0],

    color5_1_0: [2, 0, 0, 0, 0],
    color8_1_0: [2, 0, 1, 0, 2, 0, 1, 0],
    color9B_1_0: [0, 0, 0, 0, 2, 1, 1, 1, 1],
    color9i_1_0: [2, 2, 2, 2, 2, 0, 0, 0, 0],
    color11_1_0: [0, 1, 0, 2, 0, 1, 0, 3, 3, 3, 3],
    color13_1_0: [0, 0, 0, 0, 2, 3, 3, 3, 3, 4, 4, 4, 4],
    color17_1_0: [0, 0, 0, 0, 2, 4, 4, 4, 4, 1, 1, 1, 1, 3, 3, 3, 3],

    color5_2_0: [0, 0, 2, 0, 0],
    color7_2_0: [2, 2, 2, 0, 0, 0, 0],
    color8_2_0: [2, 0, 1, 0, 1, 0, 1, 0],
    color9A_2_0: [3, 0, 3, 0, 2, 0, 3, 0, 3],
    color9B_2_0: [0, 0, 0, 0, 2, 1, 1, 1, 1],

    color9B_3_0: [0, 0, 2, 0, 0, 2, 1, 1, 2, 1, 1],

    // ColorGroup - 2
    color9A_0_1: [0, 0, 3, 0, 2, 0, 0, 3, 0],
    color9B_0_1: [4, 3, 1, 0, 2, 0, 1, 3, 4],
    color12_0_1: [3, 3, 3, 3, 2, 1, 0, 1, 0, 1, 0, 1],
    color13_0_1: [4, 4, 3, 4, 0, 0, 3, 0, 2, 0, 0, 3, 0],
    color14_0_1: [4, 3, 3, 3, 3, 4, 2, 1, 0, 1, 0, 1, 0, 1],
    color17_0_1: [0, 1, 0, 1, 0, 1, 0, 1, 2, 3, 4, 3, 4, 3, 4, 3, 4],

    color9B_1_1: [0, 0, 1, 0, 2, 0, 0, 1, 0],
    color13_1_1: [0, 0, 3, 0, 2, 0, 0, 3, 0, 4, 4, 3, 4],
    color17_1_1: [1, 1, 1, 1, 2, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0],

    color8_2_1: [2, 1, 0, 1, 0, 1, 0, 1],
    color9A_2_1: [4, 1, 3, 0, 2, 0, 3, 1, 4],
    color9B_2_1: [0, 0, 1, 0, 2, 0, 0, 1, 0],

    // ColorGroup - 3
    color17_0_2: [1, 4, 0, 3, 1, 4, 0, 3, 2, 3, 0, 4, 1, 3, 0, 4, 1],
    color17_1_2: [1, 0, 1, 0, 2, 0, 1, 0, 1, 3, 4, 3, 4, 4, 3, 4, 3],

    // ColorGroup - 4
    color17_0_3: [1, 1, 0, 0, 1, 1, 0, 0, 2, 0, 0, 1, 1, 0, 0, 1, 1],
    color17_1_3: [1, 0, 1, 0, 2, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1],

    // ShuffleGroup - 1
    //  - Mirror, Random, S-Random使用時、同じグループ同士で入れ替える
    //  - 同じ数字が同じグループになる
    shuffle5_0_0: [0, 0, 0, 0, 1],
    shuffle7_0_0: [0, 0, 0, 1, 0, 0, 0],
    shuffle7i_0_0: [0, 0, 0, 1, 1, 1, 1],
    shuffle8_0_0: [0, 0, 0, 1, 0, 0, 0, 2],
    shuffle9A_0_0: [0, 0, 0, 0, 1, 0, 0, 0, 0],
    shuffle9B_0_0: [0, 0, 0, 0, 1, 0, 0, 0, 0],
    shuffle9i_0_0: [0, 0, 0, 0, 1, 1, 1, 1, 1],
    shuffle9d_0_0: [0, 0, 0, 1, 1, 1, 2, 2, 2],
    shuffle9h_0_0: [1, 0, 0, 0, 1, 1, 1, 0, 0],
    shuffle11_0_0: [0, 0, 0, 0, 1, 1, 1, 2, 1, 1, 1],
    shuffle11L_0_0: [0, 0, 0, 0, 1, 1, 1, 2, 1, 1, 1],
    shuffle11W_0_0: [0, 0, 0, 0, 1, 1, 1, 2, 1, 1, 1],
    shuffle11i_0_0: [0, 0, 1, 0, 0, 2, 0, 0, 1, 0, 0],
    shuffle11j_0_0: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
    shuffle12_0_0: [0, 0, 0, 0, 1, 2, 2, 2, 2, 2, 2, 2],
    shuffle12i_0_0: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    shuffle13_0_0: [0, 0, 0, 0, 1, 1, 1, 1, 2, 3, 3, 3, 3],
    shuffle14_0_0: [0, 0, 0, 0, 0, 0, 1, 2, 2, 2, 2, 2, 2, 2],
    shuffle14i_0_0: [0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 3, 2, 2, 2],
    shuffle15A_0_0: [0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 3, 2, 2, 2],
    shuffle16i_0_0: [0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 2, 2, 2, 2],
    shuffle17_0_0: [0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0],
    shuffle23_0_0: [0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 3, 4, 4, 4, 4, 4, 4, 4],

    shuffle5_1_0: [1, 0, 0, 0, 0],
    shuffle8_1_0: [2, 0, 0, 0, 1, 0, 0, 0],
    shuffle9i_1_0: [0, 0, 0, 0, 0, 1, 1, 1, 1],
    shuffle11_1_0: [1, 1, 1, 2, 1, 1, 1, 0, 0, 0, 0],
    shuffle13_1_0: [1, 1, 1, 1, 2, 3, 3, 3, 3, 0, 0, 0, 0],
    shuffle17_1_0: [0, 0, 0, 0, 1, 2, 2, 2, 2, 0, 0, 0, 0, 2, 2, 2, 2],

    shuffle5_2_0: [0, 0, 1, 0, 0],
    shuffle8_2_0: [1, 0, 0, 0, 0, 0, 0, 0],

    // ShuffleGroup - 2
    shuffle9A_0_1: [0, 0, 0, 0, 1, 2, 2, 2, 2],
    shuffle11_0_1: [0, 0, 0, 0, 1, 1, 1, 2, 3, 3, 3],
    shuffle11L_0_1: [0, 0, 0, 0, 1, 1, 1, 2, 3, 3, 3],
    shuffle11i_0_1: [0, 0, 1, 0, 0, 2, 3, 3, 4, 3, 3],
    shuffle11j_0_1: [3, 0, 0, 0, 0, 1, 2, 2, 2, 2, 4],
    shuffle12i_0_1: [0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2],
    shuffle15A_0_1: [0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 3, 4, 4, 4],
    shuffle17_0_1: [0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 2, 2, 2, 2, 2, 2, 2],
    shuffle23_0_1: [0, 0, 0, 0, 0, 0, 0, 0, 2, 2, 2, 2, 2, 2, 2, 3, 2, 2, 2, 2, 2, 2, 2],

    shuffle17_1_1: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],

    // ShuffleGroup - 3
    shuffle15A_0_2: [0, 0, 0, 0, 0, 0, 0, 0, 2, 2, 2, 3, 2, 2, 2],
    shuffle17_0_2: [0, 2, 0, 2, 0, 2, 0, 2, 1, 2, 0, 2, 0, 2, 0, 2, 0],
    shuffle17_1_2: [0, 0, 0, 0, 1, 0, 0, 0, 0, 2, 2, 2, 2, 2, 2, 2, 2],

    // ShapeGroup - 1 (矢印回転、AAキャラクタ)
    // - AAキャラクタの場合、キャラクタ名を指定
    stepRtn5_0_0: [0, -90, 90, 180, `onigiri`],
    stepRtn7_0_0: [0, -45, -90, `onigiri`, 90, 135, 180],
    stepRtn7i_0_0: [`giko`, `onigiri`, `iyo`, 0, -90, 90, 180],
    stepRtn8_0_0: [0, -45, -90, `onigiri`, 90, 135, 180, `onigiri`],
    stepRtn9A_0_0: [0, -90, 90, 180, `onigiri`, 0, -90, 90, 180],
    stepRtn9B_0_0: [45, 0, -45, -90, `onigiri`, 90, 135, 180, 225],
    stepRtn9i_0_0: [0, -90, 90, 180, `monar`, `giko`, `c`, `morara`, `onigiri`],
    stepRtn9d_0_0: [0, -45, -90, `giko`, `onigiri`, `iyo`, 90, 135, 180],
    stepRtn9h_0_0: [`giko`, 0, -90, 180, 45, -90, 135, -45, -90],
    stepRtn11_0_0: [0, -90, 90, 180, 0, -45, -90, `onigiri`, 90, 135, 180],
    stepRtn11L_0_0: [0, -90, 90, 180, 0, -45, -90, `onigiri`, 90, 135, 180],
    stepRtn11W_0_0: [`giko`, 135, 45, `iyo`, 0, -45, -90, `onigiri`, 90, 135, 180],
    stepRtn11i_0_0: [0, -90, `giko`, 90, 180, `onigiri`, 0, -90, `iyo`, 90, 180],
    stepRtn11j_0_0: [`giko`, 0, -90, 90, 180, `onigiri`, 0, -90, 90, 180, `iyo`],
    stepRtn12_0_0: [0, -90, 90, 180, `onigiri`, 0, 30, 60, 90, 120, 150, 180],
    stepRtn12i_0_0: [45, 0, -45, -90, `giko`, `onigiri`, `iyo`, `c`, 90, 135, 180, 225],
    stepRtn13_0_0: [0, -90, 90, 180, 0, -90, 90, 180, `onigiri`, 0, -90, 90, 180],
    stepRtn14_0_0: [45, 0, -90, 90, 180, 135, `onigiri`, 0, 30, 60, 90, 120, 150, 180],
    stepRtn14i_0_0: [`giko`, `onigiri`, `iyo`, 0, -90, 90, 180, 0, -45, -90, `onigiri`, 90, 135, 180],
    stepRtn15A_0_0: [0, -90, 90, 180, 0, -90, 90, 180, 0, -45, -90, `onigiri`, 90, 135, 180],
    stepRtn16i_0_0: [`giko`, `onigiri`, `iyo`, 0, -90, 90, 180, 45, 0, -45, -90, `onigiri`, 90, 135, 180, 225],
    stepRtn17_0_0: [0, -22.5, -45, -67.5, -90, -112.5, -135, -157.5, `onigiri`, 22.5, 45, 67.5, 90, 112.5, 135, 157.5, 180],
    stepRtn23_0_0: [0, -90, 90, 180, 0, -90, 90, 180, 0, 30, 60, 90, 120, 150, 180, `onigiri`, 0, 30, 60, 90, 120, 150, 180],

    stepRtn5_1_0: [`onigiri`, 0, -90, 90, 180],
    stepRtn8_1_0: [`onigiri`, 0, -45, -90, `onigiri`, 90, 135, 180],
    stepRtn9i_1_0: [`monar`, `giko`, `c`, `morara`, `onigiri`, 0, -90, 90, 180],
    stepRtn11_1_0: [0, -45, -90, `onigiri`, 90, 135, 180, 0, -90, 90, 180],
    stepRtn13_1_0: [0, -90, 90, 180, `onigiri`, 0, -90, 90, 180, 0, -90, 90, 180],
    stepRtn17_1_0: [0, -45, -90, -135, `onigiri`, 45, 90, 135, 180,
        -22.5, -67.5, -112.5, -157.5, 22.5, 67.5, 112.5, 157.5],

    stepRtn5_2_0: [0, -90, `onigiri`, 90, 180],
    stepRtn8_2_0: [`onigiri`, 0, 30, 60, 90, 120, 150, 180],

    // ShapeGroup - 2 (矢印回転、AAキャラクタ)
    stepRtn11i_0_1: [0, -135, `giko`, 45, 180, `onigiri`, 0, -135, `iyo`, 45, 180],
    stepRtn17_0_1: [-30, 0, 30, 60, 90, 120, 150, 180, `onigiri`, 0, 30, 60, 90, 120, 150, 180, 210],

    stepRtn17_1_1: [45, 0, -45, -90, `onigiri`, 90, 135, 180, 225,
        45, 0, -45, -90, 90, 135, 180, 225],

    // ShapeGroup - 3 (矢印回転、AAキャラクタ)
    stepRtn17_0_2: [45, 45, 0, 0, -45, -45, -90, -90, `onigiri`, 90, 90, 135, 135, 180, 180, 225, 225],

    // 頻度の高い部分ShapeGroupの定義
    stepRtn4A: [0, -90, 90, 180],
    stepRtn3S: [0, -45, -90],
    stepRtn3J: [90, 135, 180],
    stepRtn3Z: [`giko`, `onigiri`, `iyo`],

    // 各キーの区切り位置
    // - 未指定の場合は下段への折り返し無し
    div9i_0: 6,
    div9h_0: 7,
    div11_0: 6,
    div11L_0: 6,
    div11W_0: 6,
    div12_0: 5,
    div13_0: 8,
    div14_0: 7,
    div14i_0: 8,
    div15A_0: 8,
    div16i_0: 8,
    div23_0: 12,

    div17_1: 9,

    // 各キーの下段最終位置
    divMax9h_0: 15,

    // 各キーの位置関係
    // - 未指定の場合は0からの連番が入る
    pos9i_0: [2, 3, 4, 5, 6, 7, 8, 9, 10],
    pos9h_0: [0, 4, 5, 6, 8, 9, 10, 11.75, 13],
    pos11_0: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    pos11L_0: [0, 1, 2, 3, 6, 7, 8, 9, 10, 11, 12],
    pos11W_0: [0, 2, 3, 5, 6, 7, 8, 9, 10, 11, 12],
    pos12_0: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    pos13_0: [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16],
    pos14_0: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14],
    pos14i_0: [0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13, 14],
    pos16i_0: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16],
    pos23_0: [0, 1, 2, 3, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26],

    pos11_1: [0, 1, 2, 3, 4, 5, 6, 7.25, 8.25, 9.25, 10.25],
    pos13_1: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9.25, 10.25, 11.25, 12.25],

    // 基本パターン (キーコンフィグ)
    // - 順番はchara, stepRtnと対応している。
    // - 多次元配列内はステップに対応するキーコードもしくはコード名を示す。カンマ区切りで複数指定できる。
    keyCtrl5_0: [[`Left`], [`Down`], [`Up`], [`Right`], [`Space`]],
    keyCtrl7_0: [[`S`], [`D`], [`F`], [`Space`], [`J`], [`K`], [`L`]],
    keyCtrl7i_0: [[`Z`], [`X`], [`C`], [`Left`], [`Down`], [`Up`], [`Right`]],
    keyCtrl8_0: [[`S`], [`D`], [`F`], [`Space`], [`J`], [`K`], [`L`], [`Enter`]],
    keyCtrl9A_0: [[`S`], [`D`], [`E`, `R`], [`F`], [`Space`], [`J`], [`K`], [`I`], [`L`]],
    keyCtrl9B_0: [[`A`], [`S`], [`D`], [`F`], [`Space`], [`J`], [`K`], [`L`], [`;`]],
    keyCtrl9i_0: [[`Left`], [`Down`], [`Up`], [`Right`], [`A`], [`S`], [`D`], [`F`], [`Space`]],
    keyCtrl9d_0: [[`S`], [`D`], [`F`], [`V`], [`B`], [`N`], [`J`], [`K`], [`L`]],
    keyCtrl9h_0: [[`D1`], [`Y`], [`U`], [`I`], [`A`], [`Z`], [`S`], [`H`], [`M`]],
    keyCtrl11_0: [[`Left`], [`Down`], [`Up`], [`Right`], [`S`], [`D`], [`F`], [`Space`], [`J`], [`K`], [`L`]],
    keyCtrl11L_0: [[`W`], [`E`], [`D3`, `D4`], [`R`], [`S`], [`D`], [`F`], [`Space`], [`J`], [`K`], [`L`]],
    keyCtrl11W_0: [[`D1`, `D2`], [`T`], [`Y`], [`D0`, `Minus`], [`S`], [`D`], [`F`], [`Space`], [`J`], [`K`], [`L`]],
    keyCtrl11i_0: [[`S`], [`X`, `C`], [`D`], [`E`, `R`], [`F`], [`Space`], [`J`], [`M`, `Comma`], [`K`], [`I`, `O`], [`L`]],
    keyCtrl11j_0: [[`Tab`], [`S`], [`D`], [`E`, `R`], [`F`], [`Space`], [`J`], [`K`], [`I`], [`L`], [`Enter`]],
    keyCtrl12_0: [[`U`], [`I`], [`D8`, `D9`], [`O`], [`Space`], [`N`], [`J`], [`M`], [`K`], [`Comma`], [`L`], [`Period`]],
    keyCtrl12i_0: [[`F1`], [`F2`], [`F3`], [`F4`], [`F5`], [`F6`], [`F7`], [`F8`], [`F9`], [`F10`], [`F11`], [`F12`]],
    keyCtrl13_0: [[`Left`], [`Down`], [`Up`], [`Right`], [`S`], [`D`], [`E`, `R`], [`F`], [`Space`], [`J`], [`K`], [`I`], [`L`]],
    keyCtrl14_0: [[`T`, `Y`], [`U`], [`I`], [`D8`, `D7`, `D9`, `D0`], [`O`], [`BracketLeft`, `P`], [`Space`], [`N`], [`J`], [`M`], [`K`], [`Comma`], [`L`], [`Period`]],
    keyCtrl14i_0: [[`Z`, `W`], [`X`, `E`], [`C`, `R`], [`Left`], [`Down`], [`Up`], [`Right`], [`S`], [`D`], [`F`], [`Space`], [`J`], [`K`], [`L`]],
    keyCtrl15A_0: [[`W`], [`E`], [`D3`, `D4`], [`R`], [`Left`], [`Down`], [`Up`], [`Right`], [`S`], [`D`], [`F`], [`Space`], [`J`], [`K`], [`L`]],
    keyCtrl15B_0: [[`W`], [`E`], [`D3`, `D4`], [`R`], [`U`], [`I`], [`D8`, `D9`], [`O`], [`S`], [`D`], [`F`], [`Space`], [`J`], [`K`], [`L`]],
    keyCtrl16i_0: [[`Z`, `W`], [`X`, `E`], [`C`, `R`], [`Left`], [`Down`], [`Up`], [`Right`], [`A`], [`S`], [`D`], [`F`], [`Space`], [`J`], [`K`], [`L`], [`;`]],
    keyCtrl17_0: [[`A`], [`Z`], [`S`], [`X`], [`D`], [`C`], [`F`], [`V`], [`Space`], [`N`], [`J`], [`M`], [`K`], [`Comma`], [`L`], [`Period`], [`;`]],
    keyCtrl23_0: [[`W`], [`E`], [`D3`, `D4`], [`R`], [`U`], [`I`], [`D8`, `D9`], [`O`],
    [`Z`], [`S`], [`X`], [`D`], [`C`], [`F`], [`V`], [`Space`], [`N`], [`J`], [`M`], [`K`], [`Comma`], [`L`], [`Period`]],

    // 変則パターン (キーコンフィグ)
    // - _0 の数字部分をカウントアップすることで実現できる。
    keyCtrl5_1: [[`Space`], [`Left`], [`Down`], [`Up`], [`Right`]],
    keyCtrl7_1: [[`S`], [`E`], [`F`], [`Space`, `G`, `H`], [`J`], [`I`], [`L`]],
    keyCtrl8_1: [[`Tab`], [`S`], [`D`], [`F`], [`Space`], [`J`], [`K`], [`L`]],
    keyCtrl9A_1: [[`S`], [`D`], [`E`, `R`], [`F`], [`Space`], [`Left`], [`Down`], [`Up`], [`Right`]],
    keyCtrl9i_1: [[`A`], [`S`], [`D`], [`F`], [`Space`], [`Left`], [`Down`], [`Up`], [`Right`]],
    keyCtrl11_1: [[`S`], [`D`], [`F`], [`Space`], [`J`], [`K`], [`L`], [`Left`], [`Down`], [`Up`], [`Right`]],
    keyCtrl12_1: [[`Y`], [`U`, `I`], [`D8`, `D7`, `D9`], [`O`], [`Space`], [`B`], [`H`], [`N`, `M`], [`J`, `K`], [`Comma`], [`L`], [`Period`]],
    keyCtrl12i_1: [[`Q`], [`W`], [`E`], [`R`], [`T`], [`Y`], [`U`], [`I`], [`O`], [`P`], [`Ja-@`], [`Ja-[`]],
    keyCtrl13_1: [[`S`], [`D`], [`E`, `R`], [`F`], [`Space`], [`J`], [`K`], [`I`], [`L`], [`Left`], [`Down`], [`Up`], [`Right`]],
    keyCtrl14_1: [[`R`, `T`], [`Y`], [`U`, `I`], [`D8`, `D6`, `D7`, `D9`, `D0`], [`O`], [`BracketLeft`, `P`], [`Space`], [`B`], [`H`], [`N`, `M`], [`J`, `K`], [`Comma`], [`L`], [`Period`]],
    keyCtrl17_1: [[`A`], [`S`], [`D`], [`F`], [`Space`], [`J`], [`K`], [`L`], [`;`], [`Z`], [`X`], [`C`], [`V`], [`N`], [`M`], [`Comma`], [`Period`]],

    keyCtrl5_2: [[`D`], [`F`], [`Space`], [`J`], [`K`]],
    keyCtrl8_2: [[`Space`], [`N`], [`J`], [`M`], [`K`], [`Comma`], [`L`], [`Period`]],
    keyCtrl12_2: [[`W`], [`E`], [`D3`, `D4`], [`R`], [`Shift`], [`Z`], [`S`], [`X`], [`D`], [`C`], [`F`], [`V`]],
    keyCtrl14_2: [[`Tab`, `Q`], [`W`], [`E`], [`D3`, `D2`, `D4`, `D5`], [`R`], [`Y`, `T`], [`Shift`], [`Z`], [`S`], [`X`], [`D`], [`C`], [`F`], [`V`]],

    keyCtrl8_3: [[`Space`], [`B`], [`H`], [`N`, `M`], [`J`, `K`], [`Comma`], [`L`], [`Period`]],
    keyCtrl12_3: [[`W`], [`E`, `R`], [`D3`, `D4`, `D5`], [`T`], [`Shift`], [`Z`], [`S`], [`X`, `C`], [`D`, `F`], [`V`], [`G`], [`B`]],
    keyCtrl14_3: [[`Tab`, `Q`], [`W`], [`E`, `R`], [`D3`, `D2`, `D4`, `D5`, `D6`], [`T`], [`U`, `Y`], [`Shift`], [`Z`], [`S`], [`X`, `C`], [`D`, `F`], [`V`], [`G`], [`B`]],

    keyCtrl8_4: [[`Shift`], [`Z`], [`S`], [`X`], [`D`], [`C`], [`F`], [`V`]],

    keyCtrl8_5: [[`Shift`], [`Z`], [`S`], [`X`, `C`], [`D`, `F`], [`V`], [`G`], [`B`]],

    // 頻度の高い部分キーコンフィグの定義
    keyCtrl4A: [[`Left`], [`Down`], [`Up`], [`Right`]],
    keyCtrl4S: [[`S`], [`D`], [`E`, `R`], [`F`]],
    keyCtrl4J: [[`J`], [`K`], [`I`, `O`], [`L`]],
    keyCtrl4W: [[`W`], [`E`], [`D3`, `D4`], [`R`]],
    keyCtrl4U: [[`U`], [`I`], [`D8`, `D9`], [`O`]],
    keyCtrl3S: [[`S`], [`D`], [`F`]],
    keyCtrl3J: [[`J`], [`K`], [`L`]],
    keyCtrl3W: [[`W`], [`E`], [`R`]],
    keyCtrl3Z: [[`Z`], [`X`], [`C`]],

    // 隣接するステップゾーン間の距離
    blank: 55,
    blank_def: 55,
    blank11i_0: 50,
    blank17_0: 45,
    blank5_0: 57.5,
    blank5_1: 57.5,
    blank5_2: 57.5,
    blank9A_0: 52.5,
    blank9B_0: 52.5,
    blank9i_1: 52.5,
    blank9d_0: 52.5,
    blank11j_0: 50,
    blank12i_0: 50,
    blank23_0: 50,

    blank11_1: 50,
    blank13_1: 50,

    // 矢印群の倍率指定
    scale: 1,
    scale_def: 1,
    scale17_0: 0.95,

    // ショートカットキーコード
    keyRetry: 8,            // 8: Backspace
    keyRetry8_0: 9,         // 9: Tab
    keyRetry8_1: 8,         // 8: Backspace
    keyRetry11j_0: 123,     // 123: F12

    keyTitleBack: 46,       // 46: Delete
    keyTitleBack11j_0: 27,  // 27: Escape

    // 別キー
    transKey8_2: '12u',
    transKey15A_1: '15B',   // 15A/15Bはキーパターンをコピーして生成するため、transKeyを明示的に指定
    transKey15B_0: '',      // 15A/15Bはキーパターンをコピーして生成するため、transKeyを明示的に指定

    // キー置換用(ParaFla版との互換)
    keyTransPattern: {
        '9': '9A',
        'DP': '9A',
        '9A-1': '9A',
        '9A-2': '9A',
        '9B-1': '9B',
        '9B-2': '9B',
        'himsiyauz': '9h',
        'TP': '13',
        '15': '15A',
        '15R': '15B',
    },

    // スクロール拡張オプション
    scrollName_def: [C_FLG_HYPHEN],
    scrollDir5_0: {
        [C_FLG_HYPHEN]: [1, 1, 1, 1, 1],
        'Cross': [1, -1, -1, 1, 1],
        'Split': [1, 1, -1, -1, -1],
        'Alternate': [1, -1, 1, -1, 1],
    },
    scrollDir5_1: {
        [C_FLG_HYPHEN]: [1, 1, 1, 1, 1],
        'Cross': [1, 1, -1, -1, 1],
        'Split': [1, 1, 1, -1, -1],
        'Alternate': [1, -1, 1, -1, 1],
    },
    scrollDir5_2: {
        [C_FLG_HYPHEN]: [1, 1, 1, 1, 1],
        'Cross': [1, -1, -1, -1, 1],
        'Split': [1, 1, -1, -1, -1],
        'Alternate': [1, -1, 1, -1, 1],
    },

    scrollDir7_0: {
        [C_FLG_HYPHEN]: [1, 1, 1, 1, 1, 1, 1],
        'Cross': [1, 1, -1, -1, -1, 1, 1],
        'Split': [1, 1, 1, -1, -1, -1, -1],
        'Alternate': [1, -1, 1, -1, 1, -1, 1],
        'Twist': [1, 1, -1, -1, 1, 1, -1],
        'Asymmetry': [1, -1, 1, -1, -1, 1, -1],
    },

    scrollDir7i_0: {
        [C_FLG_HYPHEN]: [1, 1, 1, 1, 1, 1, 1],
        'Cross': [1, 1, -1, -1, -1, 1, 1],
        'Split': [1, 1, 1, -1, -1, -1, -1],
        'Alternate': [1, -1, 1, -1, 1, -1, 1],
        'Twist': [1, 1, -1, -1, 1, 1, -1],
        'Asymmetry': [1, -1, 1, 1, -1, 1, -1],
    },

    scrollDir8_0: {
        [C_FLG_HYPHEN]: [1, 1, 1, 1, 1, 1, 1, 1],
        'Cross': [1, 1, -1, -1, -1, 1, 1, 1],
        'Split': [1, 1, 1, 1, -1, -1, -1, -1],
        'Alternate': [1, -1, 1, -1, 1, -1, 1, -1],
        'Twist': [1, 1, -1, -1, 1, 1, -1, -1],
        'Asymmetry': [1, -1, 1, -1, -1, 1, -1, 1],
    },
    scrollDir8_1: {
        [C_FLG_HYPHEN]: [1, 1, 1, 1, 1, 1, 1, 1],
        'Cross': [1, 1, 1, -1, -1, -1, 1, 1],
        'Split': [1, 1, 1, 1, -1, -1, -1, -1],
        'Alternate': [-1, 1, -1, 1, -1, 1, -1, 1],
        'Twist': [1, 1, -1, -1, 1, 1, -1, -1],
        'Asymmetry': [1, -1, 1, -1, -1, 1, -1, 1],
    },
    scrollDir8_2: {
        [C_FLG_HYPHEN]: [1, 1, 1, 1, 1, 1, 1, 1],
        'Cross': [1, 1, 1, -1, -1, -1, 1, 1],
        'Split': [1, 1, 1, 1, 1, -1, -1, -1],
        'Alternate': [-1, 1, -1, 1, -1, 1, -1, 1],
        'Twist': [1, 1, -1, -1, 1, 1, -1, -1],
        'Asymmetry': [1, 1, -1, 1, -1, -1, 1, -1],
    },

    scrollDir9A_0: {
        [C_FLG_HYPHEN]: [1, 1, 1, 1, 1, 1, 1, 1, 1],
        'Cross': [1, 1, -1, -1, -1, -1, -1, 1, 1],
        'Split': [1, 1, 1, 1, -1, -1, -1, -1, -1],
        'Alternate': [1, -1, 1, -1, 1, -1, 1, -1, 1],
        'Twist': [1, 1, -1, -1, -1, 1, 1, -1, -1],
        'Asymmetry': [1, -1, -1, 1, -1, -1, 1, 1, -1],
    },
    scrollDir9B_0: {
        [C_FLG_HYPHEN]: [1, 1, 1, 1, 1, 1, 1, 1, 1],
        'Cross': [1, 1, -1, -1, -1, -1, -1, 1, 1],
        'Split': [1, 1, 1, 1, -1, -1, -1, -1, -1],
        'Alternate': [1, -1, 1, -1, 1, -1, 1, -1, 1],
        'Twist': [1, 1, -1, -1, -1, 1, 1, -1, -1],
        'Asymmetry': [1, -1, -1, 1, -1, -1, 1, 1, -1],
    },
    scrollDir9i_1: {
        [C_FLG_HYPHEN]: [1, 1, 1, 1, 1, 1, 1, 1, 1],
        'Cross': [1, 1, -1, -1, -1, -1, -1, 1, 1],
        'Split': [1, 1, 1, 1, -1, -1, -1, -1, -1],
        'Alternate': [1, -1, 1, -1, 1, -1, 1, -1, 1],
        'Twist': [1, 1, -1, -1, 1, 1, 1, -1, -1],
        'Asymmetry': [1, -1, -1, 1, -1, -1, 1, 1, -1],
    },
    scrollDir9d_0: {
        [C_FLG_HYPHEN]: [1, 1, 1, 1, 1, 1, 1, 1, 1],
        'Cross': [1, 1, 1, -1, -1, -1, 1, 1, 1],
        'Split': [1, 1, 1, 1, -1, -1, -1, -1, -1],
        'Alternate': [1, -1, 1, -1, 1, -1, 1, -1, 1],
        'Twist': [1, 1, -1, -1, -1, 1, 1, -1, -1],
        'Asymmetry': [1, -1, -1, 1, -1, -1, 1, 1, -1],
    },
    scrollDir9h_0: {
        [C_FLG_HYPHEN]: [1, 1, 1, 1, 1, 1, 1, 1, 1],
        'Flat': [1, 1, 1, 1, -1, -1, -1, -1, -1],
    },

    scrollDir11_0: {
        [C_FLG_HYPHEN]: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        'Flat': [1, 1, 1, 1, -1, -1, -1, -1, -1, -1, -1],
    },
    scrollDir11_1: {
        [C_FLG_HYPHEN]: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        'Cross': [1, 1, 1, -1, -1, -1, -1, 1, 1, 1, 1],
        'Split': [-1, -1, -1, -1, -1, -1, -1, 1, 1, 1, 1],
        'Alternate': [1, -1, 1, -1, 1, -1, 1, -1, 1, -1, 1],
        'Twist': [1, 1, -1, -1, -1, 1, 1, 1, -1, -1, 1],
        'Asymmetry': [1, -1, 1, -1, -1, 1, -1, -1, 1, 1, -1],
    },
    scrollDir11L_0: {
        [C_FLG_HYPHEN]: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        'Flat': [1, 1, 1, 1, -1, -1, -1, -1, -1, -1, -1],
    },
    scrollDir11W_0: {
        [C_FLG_HYPHEN]: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        'Flat': [1, 1, 1, 1, -1, -1, -1, -1, -1, -1, -1],
    },
    scrollDir11i_0: {
        [C_FLG_HYPHEN]: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        'Cross': [1, 1, 1, -1, -1, -1, -1, -1, 1, 1, 1],
        'Split': [1, 1, 1, 1, 1, -1, -1, -1, -1, -1, -1],
        'Alternate': [1, -1, 1, -1, 1, -1, 1, -1, 1, -1, 1],
        'Twist': [1, 1, 1, -1, -1, -1, 1, 1, 1, -1, -1],
        'Asymmetry': [1, -1, 1, -1, 1, -1, -1, 1, -1, 1, -1],
    },
    scrollDir11j_0: {
        [C_FLG_HYPHEN]: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        'Cross': [1, 1, 1, -1, -1, -1, -1, -1, 1, 1, 1],
        'Split': [1, 1, 1, 1, 1, -1, -1, -1, -1, -1, -1],
        'Alternate': [1, -1, 1, -1, 1, -1, 1, -1, 1, -1, 1],
        'AA-Split': [1, -1, -1, -1, -1, 1, -1, -1, -1, -1, 1],
    },

    scrollDir12_0: {
        [C_FLG_HYPHEN]: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        'Flat': [1, 1, 1, 1, -1, -1, -1, -1, -1, -1, -1, -1],
        'Twist': [1, 1, 1, 1, -1, -1, 1, 1, 1, 1, 1, -1],
    },
    scrollDir12i_0: {
        [C_FLG_HYPHEN]: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        'Cross': [1, 1, 1, 1, -1, -1, -1, -1, 1, 1, 1, 1],
        'Split': [1, 1, 1, 1, 1, 1, -1, -1, -1, -1, -1, -1],
        'Alternate': [1, -1, 1, -1, 1, -1, 1, -1, 1, -1, 1, -1],
    },
    scrollDir13_0: {
        [C_FLG_HYPHEN]: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        'Flat': [1, 1, 1, 1, -1, -1, -1, -1, -1, -1, -1, -1, -1],
        'Cross': [-1, -1, -1, -1, 1, 1, 1, 1, -1, -1, -1, -1, -1],
    },
    scrollDir13_1: {
        [C_FLG_HYPHEN]: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        'Cross': [1, 1, 1, 1, -1, -1, -1, -1, -1, 1, 1, 1, 1],
        'Split': [-1, -1, -1, -1, -1, -1, -1, -1, -1, 1, 1, 1, 1],
        'Alternate': [1, -1, 1, -1, 1, -1, 1, -1, 1, -1, 1, -1, 1],
        'Twist': [1, 1, -1, -1, -1, 1, 1, -1, -1, 1, 1, -1, -1],
        'Asymmetry': [1, -1, -1, 1, -1, -1, 1, 1, -1, 1, -1, -1, 1],
    },
    scrollDir14_0: {
        [C_FLG_HYPHEN]: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        'Flat': [1, 1, 1, 1, 1, 1, -1, -1, -1, -1, -1, -1, -1, -1],
    },

    scrollDir14i_0: {
        [C_FLG_HYPHEN]: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        'Flat': [1, 1, 1, 1, 1, 1, 1, -1, -1, -1, -1, -1, -1, -1],
    },
    scrollDir15A_0: {
        [C_FLG_HYPHEN]: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        'Flat': [1, 1, 1, 1, 1, 1, 1, 1, -1, -1, -1, -1, -1, -1, -1],
    },
    scrollDir16i_0: {
        [C_FLG_HYPHEN]: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        'Flat': [1, 1, 1, 1, 1, 1, 1, -1, -1, -1, -1, -1, -1, -1, -1, -1],
    },
    scrollDir17_0: {
        [C_FLG_HYPHEN]: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        'Cross': [1, 1, 1, 1, -1, -1, -1, -1, -1, -1, -1, -1, -1, 1, 1, 1, 1],
        'Split': [1, 1, 1, 1, 1, 1, 1, 1, -1, -1, -1, -1, -1, -1, -1, -1, -1],
        'Alternate': [1, -1, 1, -1, 1, -1, 1, -1, 1, -1, 1, -1, 1, -1, 1, -1, 1],
    },
    scrollDir23_0: {
        [C_FLG_HYPHEN]: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        'Flat': [1, 1, 1, 1, 1, 1, 1, 1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1],
        'Cross': [-1, -1, -1, -1, 1, 1, 1, 1, -1, -1, -1, -1, -1, -1, -1, 1, 1, 1, 1, 1, 1, 1, 1],
        'Twist': [1, 1, 1, 1, 1, 1, 1, 1, -1, 1, 1, 1, 1, 1, -1, -1, -1, 1, 1, 1, 1, 1, -1],
        'Asymmetry': [-1, -1, -1, -1, 1, 1, 1, 1, 1, -1, -1, -1, -1, -1, 1, -1, -1, 1, 1, 1, 1, 1, -1],
    },

    // プレイアシスト設定
    assistPos5_0: {
        'Onigiri': [0, 0, 0, 0, 1],
    },
    assistPos5_1: {
        'Onigiri': [1, 0, 0, 0, 0],
    },
    assistPos5_2: {
        'Onigiri': [0, 0, 1, 0, 0],
    },

    assistPos9A_0: {
        'Left': [1, 1, 1, 1, 0, 0, 0, 0, 0],
        'Right': [0, 0, 0, 0, 0, 1, 1, 1, 1],
    },
    assistPos9d_0: {
        'Left': [1, 1, 1, 1, 0, 0, 0, 0, 0],
        'Right': [0, 0, 0, 0, 0, 1, 1, 1, 1],
    },

    assistPos11i_0: {
        'Left': [1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0],
        'Right': [0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1],
    },

    assistPos17_0: {
        'Left': [1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        'Right': [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1],
    },
    assistPos17_1: {
        'Left': [1, 1, 1, 1, 0, 0, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0],
        'Right': [0, 0, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 1],
    },
    assistPos23_0: {
        'Left': [1, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0],
        'Right': [0, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1],
    },

    // 横幅最小値
    minWidth: 500,
    minWidthDefault: 600,

    minWidth5: 500,
    minWidth7i: 550,
    minWidth11: 650,
    minWidth11i: 650,
    minWidth11j: 650,
    minWidth12i: 675,
    minWidth13: 750,
    minWidth16i: 650,
    minWidth17: 825,
    minWidth23: 900,

};

// g_keyObj.defaultProp の上書きを禁止
Object.defineProperty(g_keyObj, `defaultProp`, { writable: false });

// 既定のキー定義リストを動的に作成
Object.keys(g_keyObj)
    .filter(key => key.startsWith(g_keyObj.defaultProp) && key.endsWith(`_0`))
    .forEach(key => g_keyObj.defaultKeyList.push(key.split(`_`)[0].slice(g_keyObj.defaultProp.length)));

let g_baseColorGrs = {};

// キーパターンのコピーリスト
// ・コピー先：コピー元の順に指定する
// ・上から順に処理する
const g_copyKeyPtn = {
    '8_3': `8_2`, // 12key下部はマッピングが異なるため、8_2を流用
    '8_4': `8_2`,
    '8_5': `8_2`,

    '7_1': `7_0`,
    '7_2': `7i_0`,
    '7_3': `8_2`,
    '7_4': `8_3`,
    '7_5': `8_4`,
    '7_6': `8_5`,

    '7i_1': `7_0`,
    '7i_2': `7_1`,
    '7i_3': `8_2`,
    '7i_4': `8_3`,
    '7i_5': `8_4`,
    '7i_6': `8_5`,

    '9A_1': `9A_0`,
    '9A_2': `9B_0`,
    '9A_3': `11i_0`,
    '9A_4': `9i_0`,
    '9A_5': `9i_1`,
    '9A_6': `9d_0`,
    '9A_7': `9h_0`,

    '9B_1': `9A_0`,
    '9B_2': `9A_1`,
    '9B_3': `11i_0`,
    '9B_4': `9i_0`,
    '9B_5': `9i_1`,
    '9B_6': `9d_0`,
    '9B_7': `9A_7`, // 9hはcharaX_Yのマッピングが異なるため、9A_7を流用

    '9i_2': `9A_0`,
    '9i_3': `9A_1`,
    '9i_4': `9B_0`,
    '9i_5': `11i_0`,
    '9i_6': `9d_0`,
    '9i_7': `9A_7`, // 9hはcharaX_Yのマッピングが異なるため、9A_7を流用

    '9d_1': `9A_0`,
    '9d_2': `9A_1`,
    '9d_3': `9B_0`,
    '9d_4': `11i_0`,
    '9d_5': `9i_0`,
    '9d_6': `9i_1`,
    '9d_7': `9A_7`, // 9hはcharaX_Yのマッピングが異なるため、9A_7を流用

    // 9hはcharaX_Yのマッピングが異なるため、既存パターンをコピーしたうえでcharaX_Yを入れ替え
    '9h_1': `9A_0`,
    '9h_2': `9A_1`,
    '9h_3': `9B_0`,
    '9h_4': `11i_0`,
    '9h_5': `9i_0`,
    '9h_6': `9i_1`,
    '9h_7': `9d_0`,

    '12i_1': `12i_0`, // 12keyで12ikeyの参照を行うため先に定義
    '12_1': `12_0`,
    '12_2': `12_0`,
    '12_3': `12_0`,
    '12_4': `12i_0`,
    '12_5': `12i_1`,

    '11_2': `11L_0`,
    '11_3': `11i_0`,
    '11_4': `12_0`,
    '11_5': `12_1`,
    '11_6': `12_2`,
    '11_7': `12_3`,

    '11L_1': `11_0`,
    '11L_2': `11_1`,
    '11L_3': `11_3`, // 1iiはcharaX_Yのマッピングが異なるため、11_3を流用
    '11L_4': `12_0`,
    '11L_5': `12_1`,
    '11L_6': `12_2`,
    '11L_7': `12_3`,

    '11W_1': `12_0`,
    '11W_2': `12_1`,
    '11W_3': `12_2`,
    '11W_4': `12_3`,

    '12i_2': `12_0`,
    '12i_3': `12_1`,
    '12i_4': `12_2`,
    '12i_5': `12_3`,

    '14_1': `14_0`,
    '14_2': `14_0`,
    '14_3': `14_0`,

    '15B_0': `15A_0`,
    '15A_1': `15B_0`,
    '15B_1': `15A_0`,
};

// charaX_Y, posX_Y, keyGroupX_Y, divX_Y, divMaxX_Yが未定義のときに0からの連番で補完する処理 (charaX_Yが定義されていることが前提)
// この後g_copyKeyPtnにてデータコピーするため、ここのみcharaX_Yがあるものだけについて処理
Object.keys(g_keyObj).filter(val => val.startsWith(`chara`) &&
    !Object.keys(g_copyKeyPtn).includes(val.slice(`chara`.length))).forEach(charaPtn => {
        setKeyDfVal(charaPtn.slice(`chara`.length));
    });

// キー名をキーコードに変換
Object.keys(g_keyObj).filter(val => val.startsWith(`keyCtrl`)).forEach(property =>
    g_keyObj[property].forEach((list, j) => g_keyObj[property][j] = list.map(valN => getKeyCtrlVal(valN))));

// キーパターンのコピー処理
// ただし、すでに定義済みの場合は定義済みのものを優先する
Object.keys(g_copyKeyPtn).forEach(keyPtnTo => {
    let colorGr = 0, shuffleGr = 0, stepRtnGr = 0;
    const keyPtnFrom = g_copyKeyPtn[keyPtnTo];
    const copyKeyPtn = (_name, _from = keyPtnFrom, _to = keyPtnTo) => {
        if (g_keyObj[`${_name}${_to}`] === undefined) {
            g_keyObj[`${_name}${_to}`] = structuredClone(g_keyObj[`${_name}${_from}`]);
        }
    };
    const copyKeyPtnVal = _name => {
        if (g_keyObj[`${_name}${keyPtnFrom}`] !== undefined && g_keyObj[`${_name}${keyPtnTo}`] === undefined) {
            g_keyObj[`${_name}${keyPtnTo}`] = g_keyObj[`${_name}${keyPtnFrom}`];
        }
    };

    while (g_keyObj[`color${keyPtnFrom}_${colorGr}`] !== undefined) {
        copyKeyPtn(`color`, `${keyPtnFrom}_${colorGr}`, `${keyPtnTo}_${colorGr}`);
        colorGr++;
    }
    while (g_keyObj[`shuffle${keyPtnFrom}_${shuffleGr}`] !== undefined) {
        copyKeyPtn(`shuffle`, `${keyPtnFrom}_${shuffleGr}`, `${keyPtnTo}_${shuffleGr}`);
        shuffleGr++;
    }
    while (g_keyObj[`stepRtn${keyPtnFrom}_${stepRtnGr}`] !== undefined) {
        copyKeyPtn(`stepRtn`, `${keyPtnFrom}_${stepRtnGr}`, `${keyPtnTo}_${stepRtnGr}`);
        stepRtnGr++;
    }
    copyKeyPtn(`keyCtrl`);
    copyKeyPtn(`chara`);
    copyKeyPtn(`pos`);
    copyKeyPtn(`scrollDir`);
    copyKeyPtn(`assistPos`);

    copyKeyPtnVal(`div`);
    copyKeyPtnVal(`divMax`);
    copyKeyPtnVal(`blank`);
    copyKeyPtnVal(`scale`);
    copyKeyPtnVal(`keyRetry`);
    copyKeyPtnVal(`keyTitleBack`);

    if (g_keyObj[`transKey${keyPtnTo}`] === undefined || g_keyObj[`transKey${keyPtnTo}`].includes(`_`)) {
        if (g_keyObj[`transKey${keyPtnFrom}`] !== undefined) {
            g_keyObj[`transKey${keyPtnTo}`] = g_keyObj[`transKey${keyPtnFrom}`];
        } else if (g_keyObj[`transKey${keyPtnTo}`] === undefined && keyPtnFrom.split(`_`)[0] !== keyPtnTo.split(`_`)[0]) {
            g_keyObj[`transKey${keyPtnTo}`] = keyPtnFrom.split(`_`)[0];
        }
    }
});

// 頻度の高い譜面データ名の自動生成 (left -> aleft, bleft, ..., zleft を生成)
Object.keys(g_keyObj).filter(val => val.startsWith(`ptchara`)).forEach(charaPtn => {
    g_keyObj[`${charaPtn.slice(2)}`] = g_keyObj[charaPtn].concat();
    [...Array(26)].map((a, b) => (10 + b).toString(36)).forEach(alphabet =>
        g_keyObj[`${charaPtn.slice(2)}_${alphabet}`] = g_keyObj[charaPtn].map(str => `${alphabet}${str}`));
});

// デフォルト配列のコピー (g_keyObj.aaa_X から g_keyObj.aaa_Xd を作成)
// keyCtrlX_Yについて1キーにつき2キー割り当てできるように配列を補完
const keyCtrlName = Object.keys(g_keyObj).filter(val => val.startsWith(`keyCtrl`));
keyCtrlName.forEach(property => {
    g_keyObj[property].forEach((list, j) => g_keyObj[property][j] = makeBaseArray(g_keyObj[property][j], g_keyObj.minKeyCtrlNum, 0));
    g_keyObj[`${property}d`] = structuredClone(g_keyObj[property]);
});

// shuffleX_Y, colorX_Y, stepRtnX_Yについてデフォルト配列を作成
g_keycons.groups.forEach(type => {
    const tmpName = Object.keys(g_keyObj).filter(val => val.startsWith(type) && val.endsWith(`_0`));
    tmpName.forEach(property => g_keyObj[`${property.slice(0, -2)}`] = g_keyObj[property].concat());
});

// デフォルトで定義されたキーパターンのtransKeyPtnを補完する
completeTransKeyPtn(g_keyObj.defaultKeyList);

// 外部エディター用テンプレート
// g_editorTmp: Dancing☆Onigiriエディター (CW Edition対応)
// g_editorTmp2: ダンおに譜面作成エディタ ver3.x
const g_editorTmp = {};
let g_editorTmp2 = ``;

const g_editorTmp2Template = `
<br>
\$key=[__KEY__]<br>
\$map=[__MAP__]<br>
\$pos=[__POS__]<br>
\$txt=[__TXT__]<br>
[__CONV__]
<br>
\$dosformat=<br>function externalDosInit() {[E]<br>
[E]<br>
&nbsp;&nbsp;g_externalDos = \`[E]<br>
[E]<br>
[header][E]<br>
[E]<br>
[notestart]<br>
[__NOTE__]
<br>
[__FREEZE__]
<br>
|speed[i]_data=[speed]|[E]<br>
|boost[i]_data=[boost]|[E]<br>
[datatext][E]<br>
|edit[i]_info=[edit]|[E][E]<br>
[noteend]<br>
<br>
[footer]<br>
&nbsp;&nbsp;\`;[E]<br>
}<br>
<br>
`;

// 特殊キーのコピー種 (simple: 代入、multiple: 配列ごと代入)
// 後でプロパティ削除に影響するため、先頭文字が全く同じ場合は長い方を先に定義する (例: divMax, div)
const g_keyCopyLists = {
    simpleDef: [`blank`, `scale`],
    simple: [`divMax`, `div`, `blank`, `scale`, `keyRetry`, `keyTitleBack`, `transKeyPtn`, `transKey`, `scrollDir`, `assistPos`, `flatMode`],
    multiple: [`chara`, `color`, `stepRtn`, `pos`, `shuffle`, `keyGroupOrder`, `keyGroup`, `layerGroup`, `layerTrans`],
};

// タイトル画面関連のリスト群
const g_titleLists = {
    /** タイトル画面で利用する初期オブジェクトのリスト */
    init: [`title`, `titleArrow`, `titleAnimation`, `back`, `backMain`, `ready`],

    /** タイトルのデフォルトフォント */
    defaultFonts: [`'メイリオ'`],

    /** タイトル用アニメーションの設定種 */
    animation: [`Name`, `Duration`, `Delay`, `TimingFunction`],

};

const g_animationData = [`back`, `mask`, `style`];
const g_animationFunc = {
    make: {
        back: makeSpriteData,
        mask: makeSpriteData,
        style: makeStyleData,
    },
    draw: {
        back: drawSpriteData,
        mask: drawSpriteData,
        style: drawStyleData,
    },
    drawMain: {
        back: drawMainSpriteData,
        mask: drawMainSpriteData,
        style: drawMainStyleData,
    },
};

let g_fadeinStockList = [`word`, `back`, `mask`, `style`];

/** フェードイン時でもプリロードを除外しないリスト */
const g_preloadExceptList = {
    word: [`[left]`, `[center]`, `[right]`],
    back: [],
    mask: [],
    style: [],
};

/** フェードイン時、プリロードを強制削除するリスト（初期値は空） */
const g_stockForceDelList = {
    word: [],
    back: [],
    mask: [],
    style: [],
};

/**
 * データ種, 最小データ長のセット
 */
const g_dataMinObj = {
    speed: 2,
    boost: 2,
    color: 3,
    acolor: 3,
    shadowcolor: 3,
    ashadowcolor: 3,
    arrowCssMotion: 3,
    frzCssMotion: 3,
    dummyArrowCssMotion: 3,
    dummyFrzCssMotion: 3,
    word: 3,
    mask: 1,
    back: 1,
    style: 1,
    ring: g_ringObj.cols,
    ringBoost: 2,
    ringSpeedAll: 2,
};

/**
 * データフォーマット管理用
 * - セット数: 対象の配列名の組で記述
 */
const g_dataSetObj = {
    2: [`speedData`, `boostData`, `ringBoostData`, `ringSpeedAllData`],
    4: [`colorData`],
    5: [`ncolorData`, `scrollchData`],
    6: [`arrowCssMotionData`, `frzCssMotionData`,
        `dummyArrowCssMotionData`, `dummyFrzCssMotionData`],
}

const g_dfColorObj = {

    // 矢印初期色情報
    setColorInit: [`#6666ff`, `#99ffff`, `#ffffff`, `#ffff99`, `#ff9966`, `#6666ff`, `#99ffff`, `#ffffff`, `#ffff99`, `#ff9966`],
    setShadowColorInit: [``, ``, ``, ``, ``, ``, ``, ``, ``, ``],

    // フリーズアロー初期色情報
    frzColorInit: [`#66ffff`, `#6600ff`, `#cccc33`, `#999933`],
    frzShadowColorInit: [``, ``, ``, ``],

};

const g_cssBkProperties = {};

const g_dfColorBaseObj = {

    dark: {
        setColorType1: [`#6666ff`, `#99ffff`, `#ffffff`, `#ffff99`, `#ff9966`, `#ff9999`, `#ff6699`, `#99ff99`, `#6699ff`, `#9966ff`],
        setColorType2: [`#ffffff`, `#9999ff`, `#99ccff`, `#ffccff`, `#ff9999`, `#669966`, `#ccffcc`, `#cc99ff`, `#ffff99`, `#cc9966`],
        setColorType3: [`#ccccff`, `#ccffff`, `#ffffff`, `#ffffcc`, `#ffcc99`, `#ffcccc`, `#ff99cc`, `#ccffcc`, `#99ccff`, `#cc99ff`],
        setColorType4: [`#ffffff`, `#ccccff`, `#99ccff`, `#ffccff`, `#ffcccc`, `#99cc99`, `#ccffcc`, `#cc99ff`, `#ffff99`, `#ffcc99`],

        setShadowColorType1: [`#00000080`, `#00000080`, `#00000080`, `#00000080`, `#00000080`, `#00000080`, `#00000080`, `#00000080`, `#00000080`, `#00000080`],
        setShadowColorType2: [`#00000080`, `#00000080`, `#00000080`, `#00000080`, `#00000080`, `#00000080`, `#00000080`, `#00000080`, `#00000080`, `#00000080`],
        setShadowColorType3: [`#6666ff60`, `#33999960`, `#66666660`, `#99993360`, `#cc663360`, `#99666660`, `#99336660`, `#33993360`, `#33669960`, `#66339960`],
        setShadowColorType4: [`#66666660`, `#6666ff60`, `#3366cc60`, `#99339960`, `#99333360`, `#33663360`, `#66996660`, `#66339960`, `#66663360`, `#99663360`],

        frzColorType1: [
            [`#66ffff`, `#6600ff`, `#cccc33`, `#999933`],
            [`#00ffcc`, `#339999`, `#cccc33`, `#999933`],
            [`#66ffff`, `#6600ff`, `#cccc33`, `#999933`],
            [`#cc99ff`, `#9966ff`, `#cccc33`, `#999933`],
            [`#ff99cc`, `#ff6699`, `#cccc33`, `#999933`],
            [`#ff9999`, `#ffcccc`, `#cccc33`, `#999933`],
            [`#ff6699`, `#ff99cc`, `#cccc33`, `#999933`],
            [`#99ff99`, `#ccffcc`, `#cccc33`, `#999933`],
            [`#6699ff`, `#99ccff`, `#cccc33`, `#999933`],
            [`#9966ff`, `#cc99ff`, `#cccc33`, `#999933`],
        ],
        frzColorType2: [
            [`#cccccc`, `#999999`, `#cccc33`, `#999933`],
            [`#66ffff`, `#6600ff`, `#cccc33`, `#999933`],
            [`#66ffff`, `#6600ff`, `#cccc33`, `#999933`],
            [`#cc99cc`, `#ff99ff`, `#cccc33`, `#999933`],
            [`#ff6666`, `#ff9999`, `#cccc33`, `#999933`],
            [`#669966`, `#669966`, `#cccc33`, `#999933`],
            [`#ccffcc`, `#ccffcc`, `#cccc33`, `#999933`],
            [`#cc99ff`, `#cc99ff`, `#cccc33`, `#999933`],
            [`#ffff99`, `#ffff99`, `#cccc33`, `#999933`],
            [`#cc9966`, `#cc9966`, `#cccc33`, `#999933`],
        ],
        frzColorType3: [
            [`#66ffff`, `#6600ff`, `#cccc33`, `#999933`],
            [`#00ffcc`, `#339999`, `#cccc33`, `#999933`],
            [`#66ffff`, `#6600ff`, `#cccc33`, `#999933`],
            [`#cc99ff`, `#9966ff`, `#cccc33`, `#999933`],
            [`#ff99cc`, `#ff6699`, `#cccc33`, `#999933`],
            [`#ff9999`, `#ffcccc`, `#cccc33`, `#999933`],
            [`#ff6699`, `#ff99cc`, `#cccc33`, `#999933`],
            [`#99ff99`, `#ccffcc`, `#cccc33`, `#999933`],
            [`#6699ff`, `#99ccff`, `#cccc33`, `#999933`],
            [`#9966ff`, `#cc99ff`, `#cccc33`, `#999933`],
        ],
        frzColorType4: [
            [`#cccccc`, `#999999`, `#cccc33`, `#999933`],
            [`#66ffff`, `#6600ff`, `#cccc33`, `#999933`],
            [`#66ffff`, `#6600ff`, `#cccc33`, `#999933`],
            [`#cc99cc`, `#ff99ff`, `#cccc33`, `#999933`],
            [`#ff6666`, `#ff9999`, `#cccc33`, `#999933`],
            [`#669966`, `#669966`, `#cccc33`, `#999933`],
            [`#ccffcc`, `#ccffcc`, `#cccc33`, `#999933`],
            [`#cc99ff`, `#cc99ff`, `#cccc33`, `#999933`],
            [`#ffff99`, `#ffff99`, `#cccc33`, `#999933`],
            [`#cc9966`, `#cc9966`, `#cccc33`, `#999933`],
        ],
    },
    light: {
        setColorType1: [`#6666ff`, `#66cccc`, `#000000`, `#999966`, `#cc6600`, `#996666`, `#ff6699`, `#66cc66`, `#3399ff`, `#6633cc`],
        setColorType2: [`#000000`, `#6666ff`, `#cc0000`, `#cc99cc`, `#cc3366`, `#669966`, `#336633`, `#9966cc`, `#999900`, `#996633`],
        setColorType3: [`#000000`, `#000000`, `#000000`, `#000000`, `#000000`, `#000000`, `#000000`, `#000000`, `#000000`, `#000000`],
        setColorType4: [`#000000`, `#000000`, `#000000`, `#000000`, `#000000`, `#000000`, `#000000`, `#000000`, `#000000`, `#000000`],

        setShadowColorType1: [`#ffffff80`, `#ffffff80`, `#ffffff80`, `#ffffff80`, `#ffffff80`, `#ffffff80`, `#ffffff80`, `#ffffff80`, `#ffffff80`, `#ffffff80`],
        setShadowColorType2: [`#ffffff80`, `#ffffff80`, `#ffffff80`, `#ffffff80`, `#ffffff80`, `#ffffff80`, `#ffffff80`, `#ffffff80`, `#ffffff80`, `#ffffff80`],
        setShadowColorType3: [`#6666ff80`, `#66cccc80`, `#ffffff80`, `#99996680`, `#cc660080`, `#ff666680`, `#cc669980`, `#99cc9980`, `#6699cc80`, `#9966cc80`],
        setShadowColorType4: [`#00000080`, `#6666ff80`, `#cc000080`, `#cc99cc80`, `#cc336680`, `#66996680`, `#99cc9980`, `#9966cc80`, `#99993380`, `#cc996680`],

        frzColorType1: [
            [`#66ffff`, `#6600ff`, `#ffff00`, `#999900`],
            [`#00ffcc`, `#339999`, `#ffff00`, `#999900`],
            [`#66ffff`, `#6600ff`, `#ffff00`, `#999900`],
            [`#cc99ff`, `#9966ff`, `#ffff00`, `#999900`],
            [`#ff99cc`, `#ff6699`, `#ffff00`, `#999900`],
            [`#996666`, `#996666`, `#cccc33`, `#999933`],
            [`#ff6699`, `#ff6699`, `#cccc33`, `#999933`],
            [`#66cc66`, `#66cc66`, `#cccc33`, `#999933`],
            [`#3399ff`, `#3399ff`, `#cccc33`, `#999933`],
            [`#6633cc`, `#6633cc`, `#cccc33`, `#999933`],
        ],
        frzColorType2: [
            [`#cccccc`, `#999999`, `#ffff00`, `#999900`],
            [`#66ffff`, `#6600ff`, `#ffff00`, `#999900`],
            [`#66ffff`, `#6600ff`, `#ffff00`, `#999900`],
            [`#cc99cc`, `#ff99ff`, `#ffff00`, `#999900`],
            [`#ff6666`, `#ff9999`, `#ffff00`, `#999900`],
            [`#669966`, `#669966`, `#cccc33`, `#999933`],
            [`#336633`, `#336633`, `#cccc33`, `#999933`],
            [`#9966cc`, `#9966cc`, `#cccc33`, `#999933`],
            [`#999900`, `#999900`, `#cccc33`, `#999933`],
            [`#996633`, `#996633`, `#cccc33`, `#999933`],
        ],
        frzColorType3: [
            [`#66ffff`, `#6600ff`, `#ffff00`, `#999900`],
            [`#00ffcc`, `#339999`, `#ffff00`, `#999900`],
            [`#66ffff`, `#6600ff`, `#ffff00`, `#999900`],
            [`#cc99ff`, `#9966ff`, `#ffff00`, `#999900`],
            [`#ff99cc`, `#ff6699`, `#ffff00`, `#999900`],
            [`#996666`, `#996666`, `#cccc33`, `#999933`],
            [`#ff6699`, `#ff6699`, `#cccc33`, `#999933`],
            [`#66cc66`, `#66cc66`, `#cccc33`, `#999933`],
            [`#3399ff`, `#3399ff`, `#cccc33`, `#999933`],
            [`#6633cc`, `#6633cc`, `#cccc33`, `#999933`],
        ],
        frzColorType4: [
            [`#cccccc`, `#999999`, `#ffff00`, `#999900`],
            [`#66ffff`, `#6600ff`, `#ffff00`, `#999900`],
            [`#66ffff`, `#6600ff`, `#ffff00`, `#999900`],
            [`#cc99cc`, `#ff99ff`, `#ffff00`, `#999900`],
            [`#ff6666`, `#ff9999`, `#ffff00`, `#999900`],
            [`#669966`, `#669966`, `#cccc33`, `#999933`],
            [`#336633`, `#336633`, `#cccc33`, `#999933`],
            [`#9966cc`, `#9966cc`, `#cccc33`, `#999933`],
            [`#999900`, `#999900`, `#cccc33`, `#999933`],
            [`#996633`, `#996633`, `#cccc33`, `#999933`],
        ],
    },
};

/**
 * 文字列部分一致用リスト
 */
const g_checkStr = {
    // グラデーションで、カラーコードではないパーセント表記、位置表記系を除外するためのリスト
    // 'at', 'to'のみ、'to left'や'to right'のように方向が入るため、半角スペースまで込みで判断
    cssHeader: [`at `, `to `, `from`, `circle`, `ellipse`, `closest-`, `farthest-`, `transparent`],
    cssFooter: [`deg`, `rad`, `grad`, `turn`, `repeat`],

    // 譜面分割あり、譜面番号固定時のみ譜面データを一時クリアする際の条件
    resetDosHeader: [`gauge`],
    resetDosFooter: [`_data`, `_change`, `Color`, `Color1`, `customGauge`],
};

/** 
 * メッセージ定義 
 * - 変数名は `X_YYYY` の形で、末尾に (X-YYYY) をつける。
 * - 記述不正の場合、書き方を2行目に指定すると親切。
*/
const g_msgInfoObj = {

};

const g_lang_msgInfoObj = {
    Ja: {
        W_0001: `お使いのブラウザは動作保証外です。<br>
        Chrome/Opera/Vivaldiなど、WebKit系ブラウザの利用を推奨します。(W-0001)`,
        W_0011: `fileスキームでの動作のため、内蔵の画像データを使用します。<br>
        imgフォルダ以下の画像の変更は適用されません。(W-0011)`,
        W_0012: `現在の設定では音源再生方法により小数の Adjustment が利用できません。<br>
        また、Fadein を使用した場合は通常よりズレが発生することがあります。<br>
        音源ファイルを js/txt 化するか、サーバー上動作とすれば解消します。(W-0012)`,
        W_0031: `セーフモード適用中です。ローカルストレージ情報を使わない設定になっています。<br>
        「Data Management」から解除が可能です。(W-0031)`,
        W_0041: `選曲単品モードが有効になっています。<br><a href="{0}">[ 選曲画面へ戻る ]</a>`,
        W_0051: `カスタムJS実行中にエラーが発生しました。処理は続行します。<br>繰り返し発生する場合はサイト管理者へ連絡してください。`,

        E_0011: `アーティスト名が未入力です。(E-0011)`,
        E_0012: `曲名情報が未設定です。(E-0012)<br>
        |musicTitle=曲名,アーティスト名,アーティストURL|`,
        E_0021: `譜面情報が未指定か、フォーマットが間違っています。(E-0021)<br>
        |difData=キー数,譜面名,初期速度|`,
        E_0022: `外部譜面ファイルのフォーマットが間違っています。(E-0022)<br>
        function externalDosInit() { g_externalDos = \`(譜面データ)\`; }`,
        E_0023: `譜面情報が未指定です。(E-0023)<br>
	    以下のいずれか、または両方を指定してください。<br>
	    &lt;input type="hidden" name="externalDos" id="externalDos" value="dos.txt"&gt;<br>
        &lt;input type="hidden" name="dos" id="dos" value="(譜面データ)"&gt;<br>`,
        E_0024: `scoreIdOrder: 有効な譜面がないため、全譜面を表示します。(E-0024)`,
        E_0031: `楽曲ファイルが未指定か、フォーマットが間違っています。(E-0031)<br>
        |musicUrl=****.mp3|`,
        E_0033: `楽曲ファイルの読み込み中に接続がタイムアウトしました。(E-0033)`,
        E_0034: `楽曲ファイルの読み込み中にエラーが発生しました。(E-0034)`,
        E_0041: `ファイル:{0}の読み込みに失敗しました。(E-0041)<br>`,
        E_0042: `{0}は0より大きい値を指定する必要があります。(E-0042)`,
        E_0051: `Displayオプションのデフォルト設定(XXXXChainOFF)で、<br>指定できない組み合わせが設定されています。(E-0051)`,

        E_0104: `新しいキー:{0}の[keyCtrl]が未定義です。(E-0104)<br>
        |keyCtrl{0}=S,D,E/R,F,Space,J,M/Comma,K,L|<br>
        未定義のキーは7keyに割り当てられます。`,

        E_0201: `色変化データで指定した色変化対象が存在しません。[pattern={0}] (E-0201)`,

        I_0001: `リザルトデータをクリップボードにコピーしました！`,
        I_0002: `入力したキーは割り当てできません。他のキーを指定してください。`,
        I_0003: `各譜面の明細情報をクリップボードにコピーしました！`,
        I_0004: `musicUrlが設定されていないため、無音モードで再生します`,
        I_0005: `正規のミラー譜面で無いため、ハイスコアは保存されません`,
        I_0006: `ローカルストレージ情報をクリップボードにコピーしました！`,
        I_0007: `オブジェクト情報をクリップボードにコピーしました！`,
        I_0011: `指定した部分キーが未定義のため、画面表示できません。設定を見直してください。`,
        I_0012: `キー割り当てモードを{0}に変更しました。`,
    },
    En: {
        W_0001: `Your browser is not guaranteed to work.<br>
        We recommend using a WebKit browser such as Chrome, Opera and Vivaldi. (W-0001)`,
        W_0011: `Uses built-in image data for operation with the file scheme.<br>
        Changes to the images under the "img" folder will not be applied. (W-0011)`,
        W_0012: `With the current settings, a decimal of "Adjustment" cannot be used 
        depending on the sound source playback method.<br>
        Also, if you use "Fadein", it may be out of alignment.<br>
        It can be solved by converting the sound source file to encoded data (js, txt) or 
        operating it on the server. (W-0012)`,
        W_0031: `Safe Mode is being applied. <br>
        The setting is set to not use local storage information <br>
        and can be removed from Data Management. (W-0031)`,
        W_0041: `The single music selection mode is enabled.<br><a href="{0}">[ Return to the original page ]</a>`,
        W_0051: `An error occurred while executing custom JavaScript. Processing will continue.<br>If this error persists, please contact the site owner.`,

        E_0011: `The artist name is not set. (E-0011)`,
        E_0012: `The song title information is not set. (E-0012)<br>
        |musicTitle=Song title,Artist name,Artist's site URL|`,
        E_0021: `Music information is not set or the format is incorrect.(E-0021)<br>
        |difData=Key type's name,chart's name,Specified speed|`,
        E_0022: `The format of the external music file is incorrect.(E-0022)<br>
        function externalDosInit() { g_externalDos = \`(Chart data)\`; }`,
        E_0023: `Music information is not set. (E-0023)<br>
	    Specify either or both of the following:<br>
	    &lt;input type="hidden" name="externalDos" id="externalDos" value="dos.txt"&gt;<br>
        &lt;input type="hidden" name="dos" id="dos" value="(Chart data)"&gt;<br>`,
        E_0024: `scoreIdOrder: Since there are no valid charts, all charts will be displayed. (E-0024)`,
        E_0031: `The music file is not set or the format is incorrect.(E-0031)<br>
        |musicUrl=****.mp3|`,
        E_0033: `The connection timed out while loading a music file. (E-0033)`,
        E_0034: `An error occurred while reading the music file. (E-0034)`,
        E_0041: `Failed to read file: {0}. (E-0041)<br>`,
        E_0042: `{0} must be greater than 0. (E-0042)`,
        E_0051: `In the default setting (XXXXChainOFF) of the Display option, <br>a combination that cannot be specified is set. (E-0051)`,

        E_0104: `New key: {0} [keyCtrl] is not set. (E-0104)<br>
        |keyCtrl{0}=S,D,E/R,F,Space,J,M/Comma,K,L|<br>
        Undefined keymode is assigned to 7key.`,

        E_0201: `The color change target specified in the color change data does not exist. [pattern={0}] (E-0201)`,

        I_0001: `Your result data is copied to the clipboard!`,
        I_0002: `The specified key cannot be assigned. Please specify another key.`,
        I_0003: `Charts information is copied to the clipboard!`,
        I_0004: `Play in silence mode because "musicUrl" is not set`,
        I_0005: `Highscore is not saved because not a regular mirrored chart.`,
        I_0006: `Local storage information copied to clipboard!`,
        I_0007: `Object information copied to clipboard!`,
        I_0011: `The specified partial key is undefined and cannot be displayed on the screen. Please review your settings.`,
        I_0012: `Key assignment mode changed to {0}.`,
    },
};

/**
 * ショートカット表示のデフォルト値設定
 */
const g_scViewObj = {
    x: 95,
    y: 0,
    w: 40,
    siz: 12,
    format: `{0})`,
};

/**
 * ラベル表示定義（共通部）
 */
const g_lblNameObj = {
    dancing: `DANCING`,
    star: `☆`,
    onigiri: `ONIGIRI`,
    settings: `SETTINGS`,
    display: `DISPLAY`,
    key: `KEY`,
    config: `CONFIG`,
    result: `RESULT`,

    maker: `Maker`,
    artist: `Artist`,

    dataReset: `Data Management`,
    dataSave: `Data Save`,
    clickHere: `Click Here!!`,
    comment: `Comment`,
    bgmVolume: `BGM Volume`,
    bgmMuted: `BGM Muted`,

    nowLoading: `Now Loading...`,
    pleaseWait: `Please Wait...`,

    b_back: `Back`,
    b_keyConfig: `KeyConfig`,
    b_play: `PLAY!`,
    b_reset: `Reset Key`,
    b_safeMode: `Safe Mode -> `,
    b_undo: `Restore`,
    b_copyStorage: `Copy`,
    b_settings: `To Settings`,
    b_copy: `CopyResult`,
    b_tweet: `Post X`,
    b_gitter: `Discord`,
    b_retry: `Retry`,
    b_close: `Close`,
    b_guide: `Guide`,
    b_next: `Next`,
    b_skip: `Skip`,
    b_gotIt: `Got it`,
    b_pause: `Pause`,
    b_resume: `Resume`,
    b_fullscreen: `Full Screen`,
    b_exitFullscreen: `Exit Full Screen`,
    b_cReset: `Reset`,
    b_precond: `Precondition`,
    b_keyLock: `KeyLock`,
    b_kbLane: `Group Color`,
    LaneSpread: `LaneSpread`,

    Difficulty: `Difficulty`,
    Speed: `Speed`,
    Motion: `Motion`,
    Scroll: `Scroll`,
    Reverse: `Reverse`,
    Shuffle: `Shuffle`,
    AutoPlay: `AutoPlay`,
    Gauge: `Gauge`,
    Excessive: `Excessive`,
    Adjustment: `Adjustment`,
    Fadein: `Fadein`,
    Volume: `Volume`,

    multi: `x`,
    frame: `f`,
    percent: `%`,
    pixel: `px`,
    filterLock: `Lock`,
    settingSummary: `Setting Summary`,

    sc_speed: `←→`,
    sc_scroll: `R/<br>↑↓`,
    sc_adjustment: `- +`,
    sc_hitPosition: `T B`,
    sc_keyConfigBack: `Esc`,
    sc_keyConfigPlay: g_isMac ? `Del+Enter` : `BS+Enter`,

    g_start: `Start`,
    g_border: `Border`,
    g_recovery: `Recovery`,
    g_damage: `Damage`,
    g_rate: `Accuracy`,

    s_speed: `Overall`,
    s_boost: `Boost`,
    s_avg: `Avg.`,

    s_apm: `APM`,
    s_time: `Time`,
    s_arrow: `Arrow`,
    s_frz: `Frz`,
    s_ring: `Ring`,

    s_rev: `MapScroll`,

    d_StepZone: `StepZone`,
    d_Judgment: `Judgment`,
    d_FastSlow: `FastSlow`,
    d_LifeGauge: `LifeGauge`,
    d_Score: `Score`,
    d_MusicInfo: `MusicInfo`,
    d_FilterLine: `FilterLine`,
    d_Velocity: `Velocity`,
    d_Color: `Color`,
    d_Lyrics: `Lyrics`,
    d_Background: `Background`,
    d_ArrowEffect: `ArrowEffect`,
    d_Special: `Special`,

    Appearance: `Appearance`,
    Opacity: `Opacity`,
    HitPosition: `HitPosition`,

    PlayWindow: `PlayWindow`,
    StepArea: `StepArea`,
    FrzReturn: `FrzReturn`,
    Shaking: `Shaking`,
    Effect: `Effect`,
    Camoufrage: `Camoufrage`,
    Swapping: `Swapping`,
    JudgRange: `JudgRange`,
    AutoRetry: `AutoRetry`,

    RingSpeed: `RingSpeed`,
    RingGuide: `RingGuide`,

    'u_x': `x`,
    'u_%': `%`,
    'u_key': `key`,
    'u_k-': `k-`,

    'u_OFF': `OFF`,
    'u_ON': `ON`,
    'u_Boost': `Boost`,
    'u_Hi-Boost': `Hi-Boost`,
    'u_Brake': `Brake`,

    'u_Cross': `Cross`,
    'u_Split': `Split`,
    'u_Alternate': `Alternate`,
    'u_Twist': `Twist`,
    'u_Asymmetry': `Asymmetry`,
    'u_Flat': `Flat`,
    'u_R-': `R-`,
    'u_---': `---`,
    'u_Reverse': `Reverse`,
    'u_Rev': `Reverse`,

    'u_Mirror': `Mirror`,
    'u_X-Mirror': `X-Mirror`,
    'u_Turning': `Turning`,
    'u_Random': `Random`,
    'u_Random+': `Random+`,
    'u_S-Random': `S-Random`,
    'u_S-Random+': `S-Random+`,
    'u_InnerSwap': `InnerSwap`,
    'u_OuterSwap': `OuterSwap`,
    'u_Mirror+': `Mirror+`,
    'u_(S)': `(S)`,

    'u_ALL': `ALL`,
    'u_Onigiri': `Onigiri`,
    'u_Left': `Left`,
    'u_Right': `Right`,
    'u_less': `less`,

    'u_Original': `Original`,
    'u_Heavy': `Heavy`,
    'u_NoRecovery': `NoRecovery`,
    'u_SuddenDeath': `SuddenDeath`,
    'u_Practice': `Practice`,
    'u_Light': `Light`,

    'u_Normal': `Normal`,
    'u_Hard': `Hard`,
    'u_Easy': `Easy`,

    'u_FlatBar': `FlatBar`,
    'u_Extreme': `Extreme`,
    'u_Soft': `Soft`,

    'u_Visible': `Visible`,
    'u_Hidden': `Hidden`,
    'u_Hidden+': `Hidden+`,
    'u_Sudden': `Sudden`,
    'u_Sudden+': `Sudden+`,
    'u_Hid&Sud+': `Hid&Sud+`,

    'u_Stairs': `Stairs`,
    'u_Slope': `Slope`,
    'u_Distorted': `Distorted`,
    'u_SideScroll': `SideScroll`,

    'u_Halfway': `Halfway`,
    'u_2Step': `2Step`,
    'u_Mismatched': `Mismatched`,
    'u_R-Mismatched': `R-Mismatched`,
    'u_X-Flower': `X-Flower`,
    'u_Alt-Crossing': `Alt-Crossing`,

    'u_X-Axis': `X-Axis`,
    'u_Y-Axis': `Y-Axis`,
    'u_Z-Axis': `Z-Axis`,
    'u_XY-Axis': `XY-Axis`,
    'u_XZ-Axis': `XZ-Axis`,
    'u_YZ-Axis': `YZ-Axis`,

    'u_Horizontal': `Horizontal`,
    'u_Vertical': `Vertical`,
    'u_X-Horizontal': `X-Horizontal`,
    'u_X-Vertical': `X-Vertical`,
    'u_Drunk': `Drunk`,
    'u_S-Drunk': `S-Drunk`,
    'u_H-Drunk': `H-Drunk`,

    'u_Dizzy': `Dizzy`,
    'u_Spin': `Spin`,
    'u_Wave': `Wave`,
    'u_Storm': `Storm`,
    'u_Blinking': `Blinking`,
    'u_Squids': `Squids`,

    'u_Color': `Color`,
    'u_Arrow': `Arrow`,
    'u_Color+Arrow': `Color+Arrow`,
    'u_FrzArrow': `FrzArrow`,

    'u_Narrow': `Narrow`,
    'u_Hard': `Hard`,
    'u_ExHard': `ExHard`,

    'u_Miss': `Miss`,
    'u_Matari(Good)': `Matari(Good)`,
    'u_Shakin(Great)': `Shakin(Great)`,
    'u_Fast/Slow': `Fast/Slow`,

    'u_Speed': `Velocity`,
    'u_Density': `Density`,
    'u_ToolDif': `DifLevel`,
    'u_HighScore': `HighScore`,

    'u_Default': `Default`,
    'u_Type0': `Type0`,
    'u_Type1': `Type1`,
    'u_Type2': `Type2`,
    'u_Type3': `Type3`,
    'u_Type4': `Type4`,

    'u_All Visible': `All Visible`,

    ColorType: `ColorType`,
    ImgType: `ImgType`,
    ColorGroup: `ColorGr.`,
    ShuffleGroup: `ShuffleGr.`,
    StepRtnGroup: `ShapeGr.`,
    KeyPattern: `KeyPattern`,

    j_maxCombo: `MaxCombo`,
    j_fmaxCombo: `FreezeCombo`,
    j_score: `Score`,

    j_fast: `Fast`,
    j_slow: `Slow`,

    allPerfect: `All Perfect!!`,
    perfect: `Perfect!!`,
    fullCombo: `FullCombo!`,
    cleared: `CLEARED!`,
    failed: `FAILED...`,

    rt_Music: `Music`,
    rt_Difficulty: `Difficulty`,
    rt_Style: `Playstyle`,
    rt_Display: `Display`,

    rd_StepZone: `Step`,
    rd_Judgment: `Judge`,
    rd_LifeGauge: `Life`,
    rd_Score: `Score`,
    rd_MusicInfo: `MusicInfo`,
    rd_FilterLine: `Filter`,
    rd_Velocity: `Velocity`,
    rd_Color: `Color`,
    rd_Background: `Back`,
    rd_ArrowEffect: `Effect`,
    rd_Special: `SP`,
};

/**
 * リンク先管理
 */
const g_linkObj = {
    x: `https://x.com/intent/post`,
    discord: `https://discord.gg/5Hxu4wDEZR`,
};

/**
 * ラベル表示定義（言語別）
 */
const g_lang_lblNameObj = {
    Ja: {
        speedChange: `曲中変更`,
        hlpIndividual: `個別色変化`,
        hlpGlobal: `全体色変化`,
        hlpIndividualDesc: `この矢印から先が\n変化`,
        hlpGlobalDesc: `表示中の矢印も\nまとめて変化`,
        hlpBack: `背景`,
        hlpMask: `マスク`,
        hlpBackMask: `背景・マスク`,
        hlpLyrics: `歌詞`,
        hlpArrow: `矢印`,
        hlpFrz: `フリーズアロー`,
        hlpSample: `歌詞サンプル`,
        hlpTitle: `詳細ヘルプ`,
        dataDeleteOFFDesc: `消去したいデータの種類を選んで「Reset」を押してください`,
        dataDeleteONDesc: `セーフモード適用中はデータ消去は行えません。変更するにはセーフモードを解除してください`,

        b_fullscreen: `全画面`,
        b_exitFullscreen: `全画面解除`,

        kcDesc: `[{0}:スキップ / {1}:(代替キーのみ)キー無効化]`,
        kcNonDesc: `キー割り当て無効化中です。解除するには「KeyLock」を押してください`,
        kcShuffleDesc: `番号をクリックでシャッフルグループ、矢印をクリックでカラーグループを変更`,
        kcNoShuffleDesc: `矢印をクリックでカラーグループを変更`,
        sdDesc: `[クリックでON/OFFを切替、灰色でOFF]`,
        kcShortcutDesc: `プレイ中ショートカット：`,
        kcShortcutDesc1: `タイトルバック: {0}`,
        kcShortcutDesc2: `リトライ: {1}`,
        kcShortcutDesc3: `ポーズ: {2}`,
        transKeyDesc: `別キーモードではキーコンフィグ、ColorType等は保存されません`,
        colorTypeDesc: `現在のColorTypeの設定では、色変化(Display:Color)は自動的にOFFになります`,
        sdShortcutDesc: `Hid+/Sud+時ショートカット：「pageUp」カバーを上へ / 「pageDown」下へ`,
        sidemenuShortcutDesc: `↑↓: 設定の切り替え / ←→: 値の変更 (Shift+←→: 大きく変更) / Tab: グループ切り替え`,
        tileShortcutDesc: `矢印:移動 ,< /.> :値切替(Shift+) O:選択肢 Tab:タブ`,
        tileBandClose: `✕ 閉じる`,
        tileBandOpenHint: `クリックで選択肢を開く`,
        tileBandCloseHint: `クリックで選択肢を閉じる`,
        cardToggleHint: `クリックで切り替え`,
        previewToggleHint: `破線の要素をクリックでON/OFF`,
        tileNonDefaultCount: `初期値と異なる設定`,
        tileRowSwitchDown: `↓ 2段目へ`,
        tileRowSwitchUp: `↑ 1段目へ`,
        displayPreviewDesc: `判定キャラクタ、ショートカット、速度途中変更の表示はドラッグで移動するとその位置に補正されます`,
        displayPreviewDesc2: `枠外への移動はショートカットがデフォルトと異なるか、位置が通常と異なる場合のみ有効です`,
        arrowJdgUpdate: `矢印判定の座標を更新`,
        frzJdgUpdate: `フリーズアロー判定の座標を更新`,
        shortcutUpdate: `ショートカット表示の座標を更新`,
        speedUpdate: `速度変更表示の座標を更新`,
        resultImageDesc: `画像を右クリックしてコピーできます`,
        ringHint: `リングはマウス・タッチで触れます`,

        s_level: `Level`,
        s_douji: `同時補正`,
        s_tate: `縦連補正`,
        s_cnts: `All Arrows`,
        s_linecnts: `- 矢印 Arrow:<br><br>- 氷矢 Frz:<br><br>- 3つ押し位置 ({0}):`,
        s_print: `データ出力`,
        s_result: `CopyResult`,
        s_resetResult: `Reset`,
        s_printTitle: `Dancing☆Onigiri レベル計算ツール+++`,
        s_printHeader: `難易度\t同時\t縦連\t総数\t矢印\t氷矢印\tリング\tAPM\t時間`,

        'u_60deg': `60°`,
        'u_120deg': `120°`,
        'u_360deg': `360°`,
        'u_Pendulum': `Pendulum`,
        'u_±120deg': `±120°`,
        'u_±360deg': `±360°`,

        unallocated: `未割当`,
        allocated: `割当済`,
        altAllocated: `代替キー`,
        shortcutKey: `ショートカットキー`,

        j_ii: "(・∀・)ｲｲ!!",
        j_shakin: "(`・ω・)ｼｬｷﾝ",
        j_matari: "( ´∀`)ﾏﾀｰﾘ",
        j_shobon: "(´・ω・`)ｼｮﾎﾞｰﾝ",
        j_uwan: "( `Д´)ｳﾜｧﾝ!!",

        j_kita: "(ﾟ∀ﾟ)ｷﾀ-!!",
        j_iknai: "(・A・)ｲｸﾅｲ",

        j_adj: `推定Adj`,
        j_excessive: `Excessive`,

        l_retry: `リトライ`,
        l_titleBack: `タイトルへ戻る`,
        l_pause: `ポーズ`,
        l_resume: `プレイを再開`,

        helpUrl: `https://github.com/cwtickle/danoniplus/wiki/AboutGameSystem`,
        securityUrl: `https://github.com/cwtickle/danoniplus/security/policy`,
        keymodeUrl: `https://github.com/cwtickle/danoniplus/wiki/Keys-`,
    },
    En: {
        speedChange: `In-play`,
        hlpIndividual: `Individual`,
        hlpGlobal: `Overall`,
        hlpIndividualDesc: `From this arrow\nonward`,
        hlpGlobalDesc: `Incl. arrows\non screen`,
        hlpBack: `Back`,
        hlpMask: `Mask`,
        hlpBackMask: `Back/Mask`,
        hlpLyrics: `Lyrics`,
        hlpArrow: `Arrow`,
        hlpFrz: `Freeze`,
        hlpSample: `Sample lyrics`,
        hlpTitle: `Detailed help`,
        dataDeleteOFFDesc: `Select the type of data you wish to delete and press "Reset".`,
        dataDeleteONDesc: `Data erasure cannot be performed while safe mode is applied. <br>Please deactivate the safe mode to change the data.`,

        b_fullscreen: `Full Screen`,
        b_exitFullscreen: `Exit Full Screen`,

        kcDesc: `[{0}:Skip / {1}:Key invalidation (Alternate keys only)]`,
        kcNonDesc: `Key assignments are currently disabled. Press "KeyLock" to disable this setting.`,
        kcShuffleDesc: `Click the number to change the shuffle group, and click the arrow to change the color.`,
        kcNoShuffleDesc: `Click the arrow to change the color group.`,
        sdDesc: `[Click to switch, gray to OFF]`,
        kcShortcutDesc: `Shortcut during play:`,
        kcShortcutDesc1: `Return to title: {0}`,
        kcShortcutDesc2: `Retry the game: {1}`,
        kcShortcutDesc3: `Pause: {2}`,
        transKeyDesc: `Key config, Color type, etc. aren't saved for alternate keymode`,
        colorTypeDesc: `With the current ColorType setting, color change (Display:Color) will be automatically turned OFF.`,
        sdShortcutDesc: `When "Hidden+" or "Sudden+" select, "pageUp" cover up / "pageDown" cover down`,
        sidemenuShortcutDesc: `↑↓: Switch setting / ←→: Change value (Shift+←→: Large step) / Tab: Switch group`,
        tileShortcutDesc: `Arrows:Move ,< /.> :Value(Shift+) O:Choices Tab:Group`,
        tileBandClose: `✕ Close`,
        tileBandOpenHint: `Click to open choices`,
        tileBandCloseHint: `Click to close choices`,
        cardToggleHint: `Click to switch`,
        previewToggleHint: `Click a dashed element to switch ON/OFF`,
        tileNonDefaultCount: `Changed from default`,
        tileRowSwitchDown: `↓ Row 2`,
        tileRowSwitchUp: `↑ Row 1`,
        displayPreviewDesc: `The display of judgment characters, shortcuts, and speed changes can be adjusted by dragging them to the desired position.`,
        displayPreviewDesc2: `Moving outside the frame is only effective when the shortcut display position differs from the default.`,
        arrowJdgUpdate: `Update the coordinates (arrow)`,
        frzJdgUpdate: `Update the coordinates (freeze)`,
        shortcutUpdate: `Update the coordinates (shortcut)`,
        speedUpdate: `Update the coordinates (speedChange)`,
        resultImageDesc: `You can copy the image by right-clicking on it.`,
        ringHint: `Move the mouse (or touch) over the rings`,

        s_level: `Level`,
        s_douji: `Chords`,
        s_tate: `Jack Corr.`,
        s_cnts: `All Arrows`,
        s_linecnts: `- Arrow:<br><br>- Freeze Arrow:<br><br>- Polychord positions ({0}):`,
        s_print: `CopyData`,
        s_result: `CopyResult`,
        s_resetResult: `Reset`,
        s_printTitle: `Dancing☆Onigiri Level Calculator+++`,
        s_printHeader: `Level\tChords\tJack\tAll\tArrow\tFrz\tRing\tAPM\tTime`,

        'u_60deg': `60deg`,
        'u_120deg': `120deg`,
        'u_360deg': `360deg`,
        'u_Pendulum': `Pendulum`,
        'u_±120deg': `±120deg`,
        'u_±360deg': `±360deg`,

        unallocated: `Unallocated`,
        allocated: `Allocated`,
        altAllocated: `Alternate Keys`,
        shortcutKey: `Shortcut Keys`,

        j_ii: ":D Perfect!!",
        j_shakin: ":) Great!",
        j_matari: ":| Good",
        j_shobon: ":( Bad",
        j_uwan: ":_( Miss...",

        j_kita: ":) O.K.",
        j_iknai: ":( N.G.",

        j_adj: `Est-Adj.`,
        j_excessive: `Excessive`,

        l_retry: `Retry`,
        l_titleBack: `Go to title`,
        l_pause: `Pause`,
        l_resume: `Resume`,

        helpUrl: `https://github.com/cwtickle/danoniplus-docs/wiki/AboutGameSystem`,
        securityUrl: `https://github.com/cwtickle/danoniplus-docs/wiki/SecurityPolicy`,
        keymodeUrl: `https://github.com/cwtickle/danoniplus-docs/wiki/Keys-`,
    },
};

/**
 * オンマウステキスト、確認メッセージ定義（共通）
 */
const g_msgObj = {
    reload: `説明文の言語を変更します。\nChange the language of the description.`,
    laneSpread: `レーン間隔をNormal / Wide / Widerの3段階で変更します。\nWide / Widerはプレイ可能な余白に合わせて自動調整されます。`,
};

/**
 * オンマウステキスト、確認メッセージ定義（言語別）
 */
const g_lang_msgObj = {

    Ja: {
        howto: `ゲーム画面の見方や設定の詳細についてのページへ移動します（GitHub Wiki）。`,
        fullscreen: `画面いっぱいに表示します（疑似フルスクリーン）。`,
        skinType: `スキンを切り替えます。切り替え後は画面を再読み込みします。`,
        laneSpread: `レーン間隔をNormal / Wide / Widerの3段階で変更します。\nWide / Widerはプレイ可能な余白に合わせて自動調整されます。`,
        dataReset: `この作品で保存されているハイスコアや\nAdjustment情報等をリセットします。`,
        github: `Dancing☆Onigiri (CW Edition)のGitHubページへ移動します。`,
        security: `Dancing☆Onigiri (CW Edition)のサポート情報ページへ移動します。`,

        environment: `以下の設定を初期化します。\n  - Adjustment, Volume, ColorType, Appearance, Opacity, HitPosition, LaneSpread, ` +
            `判定キャラクタ位置, ショートカット表示位置, 速度途中変更表示位置`,
        highscores: `全譜面のハイスコアを初期化します。\n個別に初期化したい場合はSettings画面より行ってください。`,
        customKey: `カスタムキーに関する全ての保存データを消去します。\n下記のKeyDataから個別に消去可能できないときに使用してください。`,
        others: `標準以外に関する保存データを消去します。`,
        keyTypes: `Key: {0} の保存データ（個別の色設定を除く）を消去します。`,

        dataResetConfirm: `選択したローカル設定をクリアします。よろしいですか？`,
        noDataSelected: `消去するデータが選択されていません。`,
        dataRestoreConfirm: `ローカル設定を前回の状態に戻します（１回限り）。よろしいですか？\n消去した設定によっては今の設定が上書きされることがあります。`,
        safeModeONConfirm: `セーフモードを解除して、ローカルストレージ情報を利用します。\nよろしいですか？`,
        safeModeOFFConfirm: `セーフモードを設定して、ローカルストレージを使わずにリロードします。\nよろしいですか？`,
        keyResetConfirm: `キーを初期配置に戻します。よろしいですか？`,
        highscResetConfirm: `この譜面のハイスコアを消去します。よろしいですか？`,
        colorCopyConfirm: `フリーズアローの配色を矢印色に置き換えます\n(通常・ヒット時双方を置き換えます)。よろしいですか？`,
        colorResetConfirm: `矢印・フリーズアローの配色を元に戻します。よろしいですか？`,

        guideDifficulty: `譜面（キー数・難易度）を選びます。\n「?」ボタンがある場合は、選択中のキーの説明ページを開けます。`,
        guideReverse: `矢印の流れる向きを反転する設定です。\nOFFが基準の向きで、ONにすると逆向きになります。\n実際の向きは、設定名をクリックして確認できます。`,
        guideScroll: `矢印の流れる向きを設定します。\nScrollで各レーンの向きのパターンを選び、Reverseで全体を反転します。\n実際の向きは、設定名をクリックして確認できます。`,
        guideAdjustment: `曲と矢印のタイミングがズレて感じるときに、\nフレーム単位で補正します。\nリザルト画面の「推定Adj」も参考になります。`,
        guideLabels: `設定名（Motion、Shuffle など）をクリックすると、\nその設定の詳細説明が開きます。`,
        guideKeyConfig: `KeyConfigでプレイするキーモードの見た目や\n対応キーを確認できます。`,
        guidePlay: `Playボタンでゲームを開始します！`,

        guideDispToggle: `プレイ画面に表示する要素を、\nクリックでON/OFFします。灰色がOFFです。`,
        guideDispPreview: `「Preview」を押すと、設定した内容が\nプレイ画面のイメージに反映されます。\n判定キャラクタやショートカット表示は、ドラッグで位置を調整できます。`,
        guideDispAdjust: `OpacityとHitPositionの設定も\nPreviewに反映されます。\nHitPositionは判定位置のラインで確認できます。`,

        guideKcRegion: `ここに、選択中のキーモードの見た目と、\n各レーンに対応するキーが表示されます。\n矢印をクリックで色グループ、\n上の数字でシャッフルグループを変更できます。`,
        guideKcRegionTouch: `選択中のキーモードのレーン配置が表示されます。\n矢印をタップで色グループ、\n上の数字をタップでシャッフルグループを変更できます。`,
        guideKcAssign: `キー名をクリックして選び、割り当てたいキーを押すと変更できます。下段は代替キーです。\n「KeyLock」中は割り当てできません。\nEscで設定画面へ戻れます。`,
        guideKcReset: `割り当てキーを戻したいときは、「Reset Key」で\n初期状態に戻すことができます。`,
        guideKcPreview: `キーボード上で、割り当てキーを確認できます。\n表示中はKeyLock状態になります。\n「Group Color」でレーンの色分け表示に\n切り替えられます。`,
        guideKcPattern: `キー配置のパターンを切り替えます。\n「<|」「|>」は、移動方向にある次の異なるキーモードのグループに切り替えます。\n「Self」は、保存済みの自分用の割り当てです。`,
        guideKcPatternTouch: `レーンの並びなど、キーモードの配置パターンを切り替えます。\n「<|」「|>」は、移動方向にある次の異なるキーモードのグループに切り替えます。`,
        guideKcLaneSpread: `レーン同士の間隔を Normal / Wide / Wider の\n3段階で変更します。\n画面に収まる範囲で自動調整されます。`,
        guideKcShortcut: `プレイ中のタイトルバック・リトライ・ポーズのキーです。\nクリックして、割り当てたいキーを押すと変更できます。` +
            (g_isMac ? `\nmacOSでクリックして変更できるのはリトライとポーズのみです。タイトルバックはShift＋リトライキーです。` : ``),
        guideReview: `再度確認したい場合は、「Guide」を押してください。`,

        difficulty: `譜面を選択します。`,
        speed: `矢印の流れる速度を設定します。\n外側のボタンは1x単位、内側は0.25x単位で変更できます。`,
        speedChange: `【曲中変更】\nプレイ中の速度変更を設定します。\n(Home: 加速 / End: 減速、ポーズ中はボタンでも変更可能)\n` +
            `ONの場合、Speedで設定した速度を初期速度として、その2倍まで加速できます。\n(下限は初期速度。矢印・フリーズアロー・リングが対象。ハイスコアには影響しません)`,
        motion: `矢印の速度を一定ではなく、変動させるモーションをつけるか設定します。\n` +
            `[Boost] 初めは初速、ステップゾーンに近づくにつれて速くなります。\n` +
            `[Hi-Boost] 基本的にはBoostと同じですが、終端速度が初速に比例して速くなります。\n` +
            `[Brake] 初めは速く、ステップゾーンに近づくにつれて初速になります。\n` +
            `[Compress] 初めは初速、ステップゾーンに近づくにつれて徐々に遅くなります。\n` +
            `[Fountain] 矢印・フリーズアローが流れる反対側から出現し、画面奥で折り返してステップゾーンへ向かう動きをします。\n` +
            `[Magnet] Fountainに似ていますが、画面中央で折り返します。\n`,
        reverse: `矢印の流れる向きを設定します。\n` +
            `[Reverse/OFF] 通常の向きで流れます。\n` +
            `[Reverse/ON] 通常と逆向きに流れます。レーンごとに向きが異なるキーでも、すべてのレーンの向きがそれぞれ反転します。`,
        scroll: `各レーンのスクロール方向をパターンに沿って設定します。\nReverse:ONでスクロール方向を反転します。\n` +
            `[Cross] 正、逆、正の順に流れるよう設定します。\n` +
            `[Split] 中央を境界として、スクロール方向を反転します。 \n` +
            `[Alternate] 交互にスクロール方向が反転するよう設定します。\n` +
            `[Twist] Crossの亜種で、もう少し細かくスクロール方向が反転するよう設定します。\n` +
            `[Asymmetry] Alternateの亜種で、基本的には交互にスクロール方向が反転するよう設定しますが、左右非対称になるよう設定します。\n` +
            `[AA-Split] アスキーアート(AA)のみスクロールを反転します。\n` +
            `[Flat] すべてのレーンが矢印の重なりに関係なく同じ方向に流れます。`,
        shuffle: `譜面を左右反転したり、ランダムにします。ランダムにした場合は別譜面扱いとなります。\nハイスコアは保存されるのはOFF,Mirror,X-Mirrorのみです。\n` +
            `[Mirror] 譜面をグループレーンごとに左右反転します。\n` +
            `[X-Mirror] Mirrorに対して、グループ内のレーン数が4, 5, 6, 7の倍数のとき中央の2, 3個（上下左右なら、上下矢印）のみさらに反転します。該当キーが無い場合は、Mirrorと同じです。\n` +
            `[Turning] 譜面をグループレーンごとに出現レーンを左右にスライドします。その上で反転する場合もあります。\n` +
            `[Random] 譜面をグループレーンごとにランダムに再配置します。\n` +
            `[Random+] 譜面をグループに関係なくレーンごとにランダムに再配置します。\n` +
            `[S-Random] 譜面をグループごとに矢印個別にランダムに再配置します。\n` +
            `[S-Random+] 譜面をグループに関係なく矢印個別にランダムに再配置します。\n` +
            `[Scatter] 譜面をグループごと、矢印個別に矢印・フリーズアローが散らばるように再配置します。\n` +
            `[Scatter+] 譜面をグループに関係なく、矢印個別に矢印・フリーズアローが散らばるように再配置します。`,
        autoPlay: `オートプレイや一部キーを自動で打たせる設定を行います。\nオートプレイ時はハイスコアを保存しません。`,
        gauge: `クリア条件を設定します。\n表にある表記は次の通りです。\n` +
            `- Start) ゲージ初期値\n- Border) クリア条件(ハイフン時は0)\n` +
            `- Recovery) 回復量\n- Damage) ダメージ量\n- Accuracy) クリアに必要な正確率、許容ミス数\n\n` +
            `標準設定での説明です。譜面によって設定が異なるため、実際の値は表をご確認ください。\n` +
            `[Original/Normal] デフォルトの回復・ダメージ量のゲージです。\n` +
            `[Light/Easy] Original/Normalより回復量が多いゲージです。\n` +
            `[Heavy/Hard] Original/Normalより回復量が少なくダメージ量が多いゲージです。\n` +
            `[NoRecovery] ゲージが最初からMAXからスタートしますが、回復がゼロです。\n` +
            `[SuddenDeath] 1ミスで終了するモードです。\n` +
            `[Practice] ゲージの変動が無いモードです。通常、クリア扱いになりません。`,
        excessive: `空押し判定を行うか設定します。`,
        adjustment: `曲とのタイミングにズレを感じる場合、数値を変えることでフレーム単位のズレを直すことができます。\n` +
            `外側のボタンは5f刻み、真ん中は1f刻み、内側は0.5f刻みで調整できます。`,
        fadein: `譜面を途中から再生します。\n途中から開始した場合はハイスコアを保存しません。`,
        volume: `ゲーム内の音量を設定します。`,

        keymodeHelp: `現在選択中の譜面のキータイプの説明ページへリンクします（外部リンク）`,

        graph: `譜面密度や速度変化状況、\n譜面の難易度などの情報を表示します。`,
        dataSave: `ハイスコア、リバース設定、\nキーコンフィグの保存の有無を設定します。`,
        toOption: `譜面、速度、ゲージなどの基本設定を設定します。`,
        toDisplay: `プレイ画面上のオブジェクトの\n表示・非表示（一部透明度）を設定します。`,
        toSettings: `その他の拡張設定を設定します。`,

        d_stepzone: `ステップゾーンの表示\n[FlatBar] ステップゾーンをフラットな帯状にします`,
        d_judgment: `判定キャラクタ・コンボ、Fast/Slow表示\n[FastSlow] Fast/Slowのみ表示します`,
        d_fastslow: `Fast/Slow表示`,
        d_lifegauge: `ライフゲージの表示`,
        d_score: `現時点の判定数を表示`,
        d_musicinfo: `音楽情報（時間表示含む）`,
        d_filterline: `Hidden+, Sudden+使用時のフィルターの境界線表示`,
        d_velocity: `途中変速、個別加速の有効化設定\n[ON] 譜面の途中変速・個別加速を有効にします\n[OFF] 速度変化を無効にし、一定速度で流れます\n[Extreme] 全体変速、個別加速について速度変化（の絶対値）が1倍より大きい場合は1.5倍、小さい場合は0.75倍します\n` +
            `[Soft] 全体変速、個別加速について速度変化の振れ幅が緩くなります（Extremeと逆の効果）`,
        d_color: `色変化の有効化設定\n[ON] 色変化を有効にします。個別色変化は指定した矢印以降の色が変わり、全体色変化は指定フレーム以降、表示中の矢印も含めて色が変わります\n[OFF] 色変化を無効にし、初期の色のままにします`,
        d_lyrics: `歌詞表示の有効化設定`,
        d_background: `背景・マスクモーション、歌詞表示の有効化設定\n[Background] 背景・マスクモーションを有効にします\n[Lyrics] 歌詞表示を有効にします`,
        d_arroweffect: `矢印・フリーズアローモーションの有効化設定\n[ON] 矢印・フリーズアローの動き（モーション）を有効にします\n[OFF] モーションを無効にし、まっすぐ流れます\nEffect設定でも、この設定が使われます`,
        d_special: `作品固有の特殊演出の有効化設定`,

        playWindow: `ステップゾーン及び矢印の位置を全体的に回転する等の設定です。\n` +
            `[Stairs] ステップゾーン・矢印が階段状になるように表示します。\n` +
            `[Slope] Stairsよりさらに急になるように表示します。\n` +
            `[Distorted] ステップゾーン・矢印が歪んだ状態で表示します。\n` +
            `[SideScroll] 矢印が横スクロールで流れてきます。`,
        playWindowType: `[Reverse] ステップゾーン及び矢印の位置について逆方向の回転が掛かります`,
        stepArea: `ステップゾーンの位置を変更します。\n` +
            `[Halfway] ステップゾーンが中央に表示されます。\n` +
            `[2Step] ステップゾーンが2段に分かれて流れてきます。\n` +
            `[Mismatched] スクロールの向きが上下で異なる方向に流れます。\n` +
            `[R-Mismatched] Mismatchedに似ていますが、向きが反対になります。\n` +
            `[X-Flower] レーンが花びらのように広がります。\n` +
            `[Alt-Crossing] レーンが交互に違う方向から流れます。`,
        frzReturn: `フリーズアロー到達時及び矢印の回復判定が100の倍数に達するごとに、X/Y/Z軸のいずれかに回転します。\n` +
            `[X-Axis] X軸回転\n` +
            `[Y-Axis] Y軸回転\n` +
            `[Z-Axis] Z軸回転\n` +
            `[Random] X軸, Y軸, Z軸のいずれかが適用されます。\n` +
            `[XY-Axis] X-Y軸回転\n` +
            `[XZ-Axis] X-Z軸回転\n` +
            `[YZ-Axis] Y-Z軸回転\n` +
            `[Random+] X軸, Y軸, Z軸, X-Y軸, X-Z軸, Y-Z回転のいずれかが適用されます。`,
        frzReturnType: `回転幅を変更する設定です。\n[360°/120°/60°] 指定の角度まで回転します\n[±360°/±120°] 360°/120°に加えて逆回転が掛かることがあります\n[Pendulum] 振り子のように左右に動きます`,
        shaking: `ステップゾーン及び矢印を揺らす設定です。\n` +
            `[Horizontal] 横方向に揺らします。\n[Vertical] 縦方向に揺らします。\n` +
            `[X-Horizontal] レイヤーごとに左右交互の向きで横に揺らします。\n` +
            `[X-Vertical] レイヤーごとに上下交互の向きで縦に揺らします。\n` +
            `[Drunk] 画面全体を上下左右ランダムに揺らします。画面酔いに注意してください。\n` +
            `[S-Drunk] 画面全体を上下左右ランダムに揺らし、さらにレイヤーごとに上下左右に揺らします。\n` +
            `[H-Drunk] S-Drunkより大きく上下に揺らし、さらに回転が掛かります。`,
        effect: `矢印・フリーズアローにエフェクトをかけます。\n` +
            `[Dizzy] 矢印がZ軸回転します。\n` +
            `[Spin] 矢印がY軸回転します。\n` +
            `[Wave] 矢印とフリーズアローが左右に揺れながら移動します。\n` +
            `[Storm] 矢印とフリーズアローが左右に激しく揺れ、回転します。\n` +
            `[Blinking] 矢印が点滅します。\n[Squids] 矢印が伸び縮みします。`,
        camoufrage: `ステップの見た目が配置は同じでランダムに変わります。\n` +
            `[Color] 矢印とフリーズアローの色が他のものに擬態します。\n` +
            `[Arrow] 矢印とフリーズアローの矢印形状が他のものに擬態します。\n` +
            `[Step+Arrow] 矢印とフリーズアローの矢印形状・ステップゾーンが他のものに擬態します。\n` +
            `[Color+Arrow] 矢印とフリーズアローの色・矢印形状が他のものに擬態します。\n` +
            `[Color+Step+Arrow] 矢印とフリーズアローの色・矢印形状・ステップゾーン全てが他のものに擬態します。`,
        camoufrageType: `[FrzArrow] フリーズアローの帯部分を初期表示のみ非表示にし、矢印のみで表示します（ヒット/失敗時は帯を再表示）`,
        swapping: `ステップゾーンの位置を入れ替える設定です。\n` +
            `[InnerSwap] ステップゾーンの中央部分のみグループ単位で入れ替えます。\n` +
            `[OuterSwap] InnerSwapの逆側（外側）をグループ単位で入れ替えます。\n` +
            `[Mirror] ステップゾーンの位置をグループ単位で入れ替えます。\n` +
            `[Mirror+] ステップゾーンの位置をグループに関係なく全体的に反転します。`,
        judgRange: `判定の許容範囲を設定します。\n[Normal] 通常\n[Narrow] 辛判定\n[Hard] 辛判定\n[ExHard] 激辛判定`,
        autoRetry: `自動リトライの条件を設定します。\n[Miss] ミス時\n[Matari(Good)] マターリ時\n[Shakin(Great)] シャキン時\n[Fast/Slow] Fast/Slow発生時`,

        lnkSpeedG: `譜面の進行別の速度変化状況を表示`,
        lnkSpeedTarget: `速度変化の表示対象を、矢印・フリーズアローとリングノートで切り替えます。`,
        lnkDensityG: `譜面の密度状況を表示`,
        lnkToolDifG: `譜面の難易度、矢印・フリーズアローの分布状況を表示`,
        lnkHighScoreG: `譜面のハイスコアを表示`,
        lnkMiniMapG: `譜面内容をミニマップで表示`,
        lnkDifInfo: `譜面の難易度、矢印・フリーズアローの分布状況をクリップボードへコピー`,
        lnkResetHighScore: `譜面のハイスコア情報を消去`,
        lnkHighScore: `譜面のハイスコアをクリップボードへコピー`,

        appearance: `流れる矢印の見え方を制御します。\n` +
            `[Hidden] 初めの50%までは見えますが、その後は見えなくなります。\n` +
            `[Hidden+] 基本的にHiddenと同じですが、Hiddenの可視範囲をプレイ中に調整できます。` +
            `初期値を10%～100%の間で設定できます。「Lock」ボタンで可視範囲の調整を不可にします。\n` +
            `[Sudden] 初めの40%までは見えませんが、その後は見えるようになります。\n` +
            `[Sudden+] 基本的にSuddenと同じですが、Suddenの可視範囲をプレイ中に調整できます。` +
            `初期値を0%～90%の間で設定できます。「Lock」ボタンで可視範囲の調整を不可にします。\n` +
            `[Hid&Sud+] Hidden+とSudden+を組み合わせて表示します。` +
            `初期値を0%～50%の間で設定できます。「Lock」ボタンで可視範囲の調整を不可にします。`,
        opacity: `判定キャラクタ、コンボ数、Fast/Slowの透明度を設定します。`,
        hitPosition: `判定位置にズレを感じる場合、数値を変えることで判定の中央位置を1px単位(プラス:手前, マイナス:奥側)で調整することができます。\n早押し・遅押し傾向にある場合に使用します。`,
        ringSpeed: `リングノートの表示速度を設定します。\n` +
            `${g_limitObj.minRingSpeed.toFixed(1)}x ～ ${g_limitObj.maxRingSpeed.toFixed(1)}xの間で設定できます。初期値は1.0xです。`,
        ringGuide: `リングノートに対するガイド表示の設定です。\n` +
            `[Next] 次に判定するリングのみ表示します。\n` +
            `[ALL] 出現中すべてのリングノートに対するガイドを表示します。\n` +
            `[Hidden] すべてのガイド表示を非表示にします。`,

        displayPreview: `プレイ画面上のオブジェクトの表示状態をプレビューします。\n判定キャラクタ部分をドラッグで移動するとその位置に補正されます。`,
        displayPreviewResetConfirm: `プレイ画面上のオブジェクトの位置を初期状態に戻します。よろしいですか？`,

        colorType: `矢印・フリーズアローの配色セットをあらかじめ定義されたリストから選択できます。\nType1～4選択時は色変化が自動でOFFになり、カラーピッカーから好きな色に変更できます。\n[Type0] グラデーション切替\n[Type1～4] デフォルトパターン`,
        imgType: `矢印・フリーズアローなどのオブジェクトの見た目を変更します。`,
        colorGroup: `矢印・フリーズアロー色グループの割り当てパターンを変更します。`,
        shuffleGroup: `Mirror/X-Mirror/Turning/Random/S-Random選択時、シャッフルするグループを変更します。\n矢印の上にある同じ数字同士でシャッフルします。`,
        stepRtnGroup: `矢印などノーツの種類、回転に関するパターンを切り替えます。\nあらかじめ設定されている場合のみ変更可能です。`,
        kcReset: `対応するキーの割り当てを元に戻します。`,
        kcPreview: `キーボードレイアウトのプレビューを表示/非表示します。`,
        keyLock: `キー割り当ての有効/無効を切り替えます。\n無効化時はシフトキー+番号/矢印クリックで同一グループの矢印群をまとめてグループ変更できます。`,

        pickArrow: `色番号ごとの矢印色（枠、塗りつぶし）、通常時のフリーズアロー色（枠、帯）を\nカラーピッカーから選んで変更できます。`,
        pickColorR: `設定する矢印色の種類を切り替えます。`,
        pickColorCopy: `このボタンを押すと、フリーズアローの配色を矢印（枠）の色で上書きします。\nヒット時のフリーズアローの色も上書きします。`,
        pickColorReset: `矢印・フリーズアローの配色を元に戻します。`,
        ptnSelfImport: `対応する別キーで保存されているキーコンフィグを読み込みます。`,

        customFunctionError: `初回の実行エラーが発生しました。修正されるまでこの処理は無視されます。`,
    },

    En: {
        howto: `Go to the page about the game screen and settings at GitHub Wiki.`,
        fullscreen: `Display the game in pseudo full screen.`,
        skinType: `Switch the skin. The page will reload after switching.`,
        laneSpread: `Changes the lane spacing in three levels: Normal / Wide / Wider.\nWide and Wider are automatically adjusted to fit the available play area.`,
        dataReset: `Resets the high score, adjustment information, etc. saved in this game.`,
        github: `Go to the GitHub page of Dancing Onigiri "CW Edition".`,
        security: `Go to the support information page for Dancing Onigiri "CW Edition".`,

        environment: `Initialize settings below:\n` +
            `  - Adjustment, Volume, ColorType, Appearance, Opacity, HitPosition, LaneSpread, ` +
            `judgment character positions, shortcut display position and speed change display position.`,
        highscores: `Initializes the high score of all charts. \nIf you want to initialize each chart individually, \nplease do so from the Highscore view in the Settings screen.`,
        customKey: `Delete stored data related to all custom keymodes. \nUse this option when you cannot delete individual KeyData from the following KeyData.`,
        others: `Delete non-standard stored data.`,
        keyTypes: `Deletes the stored data (except color settings) for Key: {0}.`,

        dataResetConfirm: `Delete the selected local settings. Is it OK?`,
        noDataSelected: `No data selected to delete.`,
        dataRestoreConfirm: `Restore local settings to previous state (one time only). Is it OK?\nSome deleted settings may overwrite the current settings.`,
        safeModeONConfirm: `Exit safe mode and use local storage information. Is it OK?`,
        safeModeOFFConfirm: `Set safe mode and reload without local storage. Is it OK?`,
        keyResetConfirm: `Resets the assigned key to the initial state. Is it OK?`,
        highscResetConfirm: `Erases the high score for this chart. Is it OK?`,
        colorCopyConfirm: `Replace freeze arrow color scheme with arrow color\n(replace both normal and hit). Is this OK?`,
        colorResetConfirm: `Restore the color scheme for arrows and freeze arrows. Is this OK?`,

        guideDifficulty: `Select a chart (key type and difficulty).\nIf a "?" button is shown, it opens the explanation page for the selected key type.`,
        guideReverse: `Reverses the flow direction of the sequences.\n"OFF" is the default direction, and "ON" flips it.\nClick the setting name to check the actual direction.`,
        guideScroll: `Sets the flow direction of the sequences.\nChoose a per-lane direction pattern with "Scroll", and flip everything with "Reverse".\nClick the setting name to check the actual direction.`,
        guideAdjustment: `Corrects the timing in frames if the sequences feel out of sync with the music.\n"Est-Adj." on the result screen can also help.`,
        guideLabels: `Click a setting name (Motion, Shuffle, etc.) to open a detailed explanation.`,
        guideKeyConfig: `The KeyConfig allows you to check the appearance and key assignments of the keymode you are playing.`,
        guidePlay: `Press the Play button to start the game!`,

        guideDispToggle: `Click to turn each element shown on the play screen ON/OFF.\nGray means OFF.`,
        guideDispPreview: `Press "Preview" to see your settings reflected on a mock play screen.\nYou can drag the judgment characters and the shortcut display to adjust their positions.`,
        guideDispAdjust: `The Opacity and HitPosition settings are also reflected in the Preview.\nHitPosition can be checked with the judgment position line.`,

        guideKcRegion: `This area shows the appearance of the selected keymode\nand the key assigned to each lane.\nClick an arrow to change its color group, or the number above it to change its shuffle group.`,
        guideKcRegionTouch: `This area shows the lane layout of the selected keymode.\nTap an arrow to change its color group, or the number above it to change its shuffle group.`,
        guideKcAssign: `Click a key name to select it, then press the key you want to assign.\nThe lower row is for alternate keys. Assignment is disabled while "KeyLock" is on.\nPress Esc to return to the settings screen.`,
        guideKcReset: `If you want to reset the assigned keys, press "Reset Key" to return to the initial state.`,
        guideKcPreview: `Shows the assigned keys on a keyboard layout.\nKeyLock is turned on while it is displayed.\n"Group Color" switches to a per-lane color display.`,
        guideKcPattern: `Switches the key layout pattern.\n"<|" and "|>" jump to the next different keymode group in the chosen direction.\n"Self" is your own saved assignment.`,
        guideKcPatternTouch: `Switches the layout pattern of the keymode, such as the lane arrangement.\n"<|" and "|>" jump to the next different keymode group in the chosen direction.`,
        guideKcLaneSpread: `Changes the spacing between lanes in three levels: Normal / Wide / Wider.\nIt is adjusted automatically to fit within the screen.`,
        guideKcShortcut: `These are the keys for returning to the title, retrying and pausing during play.\nClick one, then press the key you want to assign.` +
            (g_isMac ? `\nOn macOS, only Retry and Pause can be changed by clicking. To return to the title, press Shift + the Retry key.` : ``),
        guideReview: `If you want to check again, press "Guide".`,

        difficulty: `Select a chart.`,
        speed: `Set the speed of the sequences.\nThe outer button can be changed in 1x increments and the inner button in 0.25x increments.`,
        speedChange: `【In-play】\nSet whether the speed can be changed during play.\n (Home: up / End: down; buttons are also available while paused)\n` +
            `When ON, the speed set in Speed is the initial speed and can be raised up to twice that. \n(The lower limit is the initial speed. Arrows, freeze arrows and rings are affected. High scores are not affected.)`,
        motion: `Set whether to turn on acceleration or deceleration in the middle of the sequence.\n` +
            `[Boost] The speed starts at the initial speed and increases as it approaches the step zone.\n` +
            `[Hi-Boost] Similar to Boost, but the terminal speed increases in proportion to the initial speed.\n` +
            `[Brake] The speed starts fast and slows down as it approaches the step zone.\n` +
            `[Compress] The speed starts at the initial speed and gradually slows down as it approaches the step zone.\n` +
            `[Fountain] The sequences appear from the opposite side of the flow and turn back at the back of the screen to head towards the step zone.\n` +
            `[Magnet] Similar to Fountain, but turns back at the center of the screen.\n`,
        reverse: `Set the flow direction of the sequences.\n` +
            `[Reverse/OFF] Flows in the default direction.\n` +
            `[Reverse/ON] Flows in the opposite direction. Even for keymodes whose lanes scroll in different directions, every lane is reversed.`,
        scroll: `Set the scroll direction for each lane according to the pattern.\nIf "Reverse:ON" sets, reverse the scroll direction.\n` +
            `[Cross] Generally, set the flow to be default, reverse, and default.\n` +
            `[Split] Reverses the scroll direction with the center as the boundary.\n` +
            `[Alternate] Set the scroll direction to be reversed alternately.\n` +
            `[Twist] A variant of "Cross" that sets the scroll direction to be slightly more reversed.\n` +
            `[Asymmetry] A variant of "Alternate" that basically sets the scroll direction to be alternately reversed, but sets it to be asymmetrical.\n` +
            `[AA-Split] Reverses scrolling for ASCII art (AA) only.\n` +
            `[Flat] All lanes flow in the same direction regardless of arrow overlap.`,
        shuffle: `Flip the chart left and right or make it random.\nIf you make it random, it will be treated as a different chart.\n` +
            `Only when OFF, Mirror, or X-Mirror is selected, the high score will be saved.\n` +
            `[Mirror] Flip the chart left and right for each group lane.\n` +
            `[X-Mirror] In addition to Mirror, when the number of lanes in the group is a multiple of 4, 5, 6, or 7, only the center 2 or 3 (up and down arrows for up and down) are further flipped. If there are no corresponding keys, it will be the same as Mirror.\n` +
            `[Turning] Slide the appearance lane left and right for each group lane. In some cases, it may also be flipped.\n` +
            `[Random] Randomly rearrange the chart for each group lane.\n` +
            `[Random+] Randomly rearrange the chart for each lane regardless of the group.\n` +
            `[S-Random] Randomly rearrange the chart for each arrow in each group.\n` +
            `[S-Random+] Randomly rearrange the chart for each arrow regardless of the group.\n` +
            `[Scatter] Rearrange the chart so that arrows and freeze arrows are scattered for each group and each arrow.\n` +
            `[Scatter+] Rearrange the chart so that arrows and freeze arrows are scattered for each arrow regardless of the group.`,
        autoPlay: `Set to auto play and to hit some keys automatically.\nHigh score is not saved during auto play.`,
        gauge: `Set the clear condition.\n` +
            `The notation used in the table is as follows.\n` +
            `- Start) initial value\n- Border) borderline value (hyphen means zero)\n` +
            `- Recovery) recovery amount\n- Damage) damage amount\n- Accuracy) accuracy required to clear and the number of allowed mistakes\n\n` +
            `The following descriptions apply to default settings. Values may vary by chart; check the table for actual values.\n` +
            `[Original/Normal] The default gauge for recovery and damage amounts. \n` +
            `[Light/Easy] A gauge with higher recovery amounts than Original/Normal. \n` +
            `[Heavy/Hard] A gauge with lower recovery amounts and higher damage amounts than Original/Normal. \n` +
            `[NoRecovery] The gauge starts at MAX from the beginning, but recovery is zero. \n` +
            `[SuddenDeath] A mode where the game ends after just one mistake.\n` +
            `[Practice] A mode where the gauge does not fluctuate. Typically, this is not counted as a clear.`,
        excessive: `Set whether to use excessive miss judgment.`,
        adjustment: `If you feel that the timing is out of sync with the music, you can correct the shift in frame units by changing the value.\n` +
            `The outer button can be adjusted in 5 frame increments, the middle in 1 frame increments, and the inner button in 0.5 frame increments.`,
        fadein: `Plays the chart from the middle.\nIf you start in the middle, the high score will not be saved.`,
        volume: `Set the in-game volume.`,

        keymodeHelp: `Go to the explanation page for the key type of the currently selected chart (External Link).`,

        graph: `Displays detailed information about the chart, such as chart's density status, sequences' velocity changes, and chart's difficulty.`,
        dataSave: `Set whether to save the high score, reverse setting, and key config.`,
        toOption: `Set basic settings such as chart, speed, and gauge.`,
        toDisplay: `Set the display or non-display (partial transparency) of objects on the play screen.`,
        toSettings: `Set other extended settings.`,

        d_stepzone: `Display step zone\n[FlatBar] Make the step zone a flat bar shape.`,
        d_judgment: `Display judgment, combo counts, fast/slow judgments\n[FastSlow] Display fast and slow judgments only.`,
        d_lifegauge: `Display lifegauge`,
        d_score: `Display the current number of judgments`,
        d_musicinfo: `Display the music credits and current time`,
        d_filterline: `Filter border display when using "Hidden+" or "Sudden+"`,
        d_velocity: `Enable velocity change settings\n[ON] Enable velocity changes and individual acceleration in the chart\n[OFF] Disable velocity changes; arrows flow at a constant speed\n[Extreme] For overall speed change and individual acceleration, if the speed change (absolute value) is greater than 1x, it will be 1.5x, and if it is less than 1x, it will be 0.75x.\n` +
            `[Soft] For overall speed change and individual acceleration, the fluctuation of speed change is softened (opposite effect to Extreme).`,
        d_color: `Enable color change settings\n[ON] Enable color changes. Individual changes affect arrows from a specified arrow onward; overall changes recolor all arrows from a specified frame, including those already on screen\n[OFF] Disable color changes; keep the initial colors`,
        d_lyrics: `Enable lyrics display`,
        d_background: `Enable background images, animations and lyrics display\n[Background] Enable background/mask animations\n[Lyrics] Enable lyrics display`,
        d_arroweffect: `Enable sequences' animations\n[ON] Enable arrow and freeze arrow motions\n[OFF] Disable motions; arrows flow straight\nThis setting is also used in the Effect settings.`,
        d_special: `Enable setting of special effects to the work`,

        playWindow: `This is the setting for overall rotation of the step zone and arrow position, etc.\n` +
            `[Stairs] Step zones/arrows are displayed in a staircase-like pattern.\n` +
            `[Slope] Step zone arrows are shown steeper than Stairs.\n` +
            `[Distorted] Step zones and arrows are shown distorted.\n` +
            `[SideScroll] The arrows scroll horizontally.`,
        playWindowType: `[Reverse] Applies reverse rotation to the step zone and arrow positions.`,
        stepArea: `Change the position of the step zone.\n` +
            `[Halfway] Step zones are centered.\n[2Step] Step zones are divided into two layers.\n` +
            `[Mismatched] Scroll direction flows in different directions up and down.\n` +
            `[R-Mismatched] It's similar to "Mismatched", but the orientation is reversed.\n` +
            `[X-Flower] Lanes spread out like flower petals.\n[Alt-Crossing] Lanes flow from different directions alternately.`,
        frzReturn: `When the Freeze Arrow is reached, and every time the arrow's recovery judgment \n` +
            `reaches a multiple of 100, it will rotate on either the X, Y, or Z axis.\n` +
            `[X-Axis] X-axis rotation\n` +
            `[Y-Axis] Y-axis rotation\n` +
            `[Z-Axis] Z-axis rotation\n` +
            `[Random] Randomly rotates to one of the X/Y/Z axes.\n` +
            `[XY-Axis] X-Y axis rotation\n` +
            `[XZ-Axis] X-Z axis rotation\n` +
            `[YZ-Axis] Y-Z axis rotation\n` +
            `[Random+] Randomly rotates to one of the X/Y/Z/X-Y/X-Z/Y-Z axes.`,
        frzReturnType: `Set the rotation range.\n[360deg/120deg/60deg] Rotates to the specified angle.\n[±360deg/±120deg] May rotate in the opposite direction in addition to 360deg/120deg.\n[Pendulum] Moves back and forth like a pendulum.`,
        shaking: `This sets shaking for the step zone and arrows.\n` +
            `[Horizontal] Shakes horizontally.\n[Vertical] Shakes vertically.\n` +
            `[X-Horizontal] Per-layer shaking with alternating left/right direction by layer.\n` +
            `[X-Vertical] Per-layer shaking with alternating up/down direction by layer.\n` +
            `[Drunk] Shakes the entire screen randomly in all directions (may cause motion sickness).\n` +
            `[S-Drunk] Shakes the entire screen randomly in all directions, and also shakes each layer randomly in all directions.\n` +
            `[H-Drunk] Adds stronger vertical movement than S-Drunk and adds rotation.`,
        effect: `Applies effects to the arrows and freeze arrows.\n[Dizzy/Spin] Arrows rotate.\n[Wave/Storm] Swing from left to right.\n[Blinking] Arrows blink.\n[Squids] Arrows stretch and shrink.`,
        camoufrage: `The appearance of the steps changes randomly with the same placement.\n` +
            `[Color] The color of the arrows and freeze arrows mimics other objects.\n` +
            `[Arrow] The arrow shape of the arrows and freeze arrows mimics other objects.\n` +
            `[Step+Arrow] The arrow shape and step zone of the arrows and freeze arrows mimics other objects.\n` +
            `[Color+Arrow] The color and arrow shape of the arrows and freeze arrows mimics other objects.\n` +
            `[Color+Step+Arrow] The color, arrow shape, and step zone of the arrows and freeze arrows mimics other objects.`,
        camoufrageType: `[FrzArrow] Initially hides freeze-arrow bars and displays only the arrow portion (bars reappear on hit/failure).`,
        swapping: `This setting allows you to swap the positions of the step zones.\n` +
            `[InnerSwap] Swaps only the inner portion of step zones within each shuffle group.\n` +
            `[OuterSwap] Swaps the outer portion (inverse of InnerSwap) within each shuffle group.\n` +
            `[Mirror] Swaps the positions of step zones within each shuffle group. \n` +
            `[Mirror+] Flips the position of all step zones, regardless of shuffle groups. `,
        judgRange: `Set the allowable range of judgment.\n[Normal] Normal judgment\n[Narrow] Hard judgment\n[Hard] Hard judgment\n[ExHard] Very hard judgment`,
        autoRetry: `Set the conditions for automatic retry.\n` +
            `[Miss] When missed\n` +
            `[Matari(Good)] When good\n` +
            `[Shakin(Great)] When great\n` +
            `[Fast/Slow] When Fast/Slow occurs`,

        lnkSpeedG: `Displays the velocity change status by progression of the chart.`,
        lnkSpeedTarget: `Switches the velocity graph between arrows/freeze arrows and ring notes.`,
        lnkDensityG: `Displays the density status of the chart.`,
        lnkToolDifG: `Displays the difficulty level of the chart and the distribution of arrows and freeze arrows.`,
        lnkHighScoreG: `Displays the high score of the chart.`,
        lnkMiniMapG: `Display chart on the minimap.`,
        lnkDifInfo: `Copy the difficulty of the chart and the distribution of arrows and freeze arrows to the clipboard.`,
        lnkResetHighScore: `Erase the high score information in the chart.`,
        lnkHighScore: `Copies the high score of the chart to the clipboard.`,

        appearance: `Controls how the flowing sequences look.\n` +
            `[Hidden] Visible up to the first 50%, then disappears.\n` +
            `[Hidden+] Same as "Hidden", but the visibility of "Hidden" can be adjusted during play. ` +
            `The initial value can be set between 10% and 100%. The "Lock" button disables adjustment of the visible range.\n` +
            `[Sudden] Not visible until first 40%, then visible.\n` +
            `[Sudden+] Same as "Sudden", but the visibility of "Sudden" can be adjusted during play. The initial value can be set ` +
            `between 0% and 90%. The "Lock" button disables adjustment of the visible range.\n` +
            `[Hid&Sud+] The combination of "Hidden+" and "Sudden+" is displayed. The initial value can be set between 0% and 50%. ` +
            `The "Lock" button disables adjustment of the visible range.`,
        opacity: `判定キャラクタ、コンボ数、Fast/Slowの透明度を設定します。`,
        opacity: `Set the transparency of some objects such as judgment, combo counts, fast and slow`,
        hitPosition: `If you feel a discrepancy in the judgment position, you can adjust the center position of the judgment in 1px increments (plus: in front, minus: at the back) by changing the numerical value. \n` +
            `Use this function when there is a tendency to push too fast or too slow.`,
        ringSpeed: `Set the display speed of the ring notes.\n` +
            `You can set it between ${g_limitObj.minRingSpeed.toFixed(1)}x and ${g_limitObj.maxRingSpeed.toFixed(1)}x. The initial value is 1.0x.`,
        ringGuide: `Settings for guide display on ring-bound notebooks. \n` +
            `[Next] Display only the next ring to be judged.\n` +
            `[ALL] Display guides for all ring notes that are currently appearing.\n` +
            `[Hidden] Hide all guide displays.`,

        displayPreview: `Preview the display status of objects on the play screen.\nDragging the judgment character section will adjust it to that position.`,
        displayPreviewResetConfirm: `Reset the position of objects on the play screen to the initial state. Is it OK?`,

        colorType: `Change the color scheme set for arrows and freeze-arrows from the predefined set.\nWhen Type1 to 4 is selected, color change is automatically turned off and can be changed to any color from the color picker.\n[Type0] Switch the sequences color gradations\n[Type1～4] default color scheme`,
        imgType: `Change the appearance of sequences.`,
        colorGroup: `Change the sequences color group assignment pattern.`,
        shuffleGroup: `Change the shuffle group when Mirror, X-Mirror, Turning, Random or S-Random are selected.\nShuffle with the same numbers listed above.`,
        stepRtnGroup: `Switches the type of notes, such as arrows, and the pattern regarding rotation.\nThis can only be changed if it has been set in advance.`,
        kcReset: `Restores the corresponding key assignments.`,
        kcPreview: `Show/hide the preview of the keyboard layout.`,
        keyLock: `Toggles key assignments on or off. \nWhen disabled, you can use the Shift key plus a number or arrow key \nto change the group of all arrows in the same group at once.`,

        pickArrow: `Change the frame or fill of arrow color and the frame or bar of normal freeze-arrow color\nfor each color number from the color picker.`,
        pickColorR: `Switches the arrow color type to be set.`,
        pickColorCopy: `Pressing this button will override the color scheme of the freeze arrow with the frame color of the arrow. \nIt also overrides the color of the freeze arrow on hit.`,
        pickColorReset: `Restore the color scheme for arrows and freeze arrows.`,
        ptnSelfImport: `Load the key config saved for the corresponding alternate keymode.`,

        customFunctionError: `An error occurred during the first execution. This process will be ignored until the error is resolved.`,
    },

};

/**
 * エラーメッセージ管理
 */
const g_errMsgObj = {
    title: [],
    dataMgt: [],
    option: [],
    settingsDisplay: [],
    exSetting: [],
    loading: [],
    main: [],
    result: [],
};

/**
 * カスタム関数の定義
 * - 挿入場所ごとに名前を分けて定義
 */
const g_customJsObj = {
    preTitle: [],
    title: [],
    titleEnterFrame: [],
    musicSelect: [],
    dataMgt: [],
    precondition: [],
    option: [],
    difficulty: [],
    settingsDisplay: [],
    displayPreview: [],
    helpOverlay: [],
    helpPreview: [],
    exSetting: [],
    settingSummary: [],
    keyconfig: [],

    preloading: [],
    loading: [],
    progress: [],
    main: [],

    preMakeArrow: [],
    preMakeFrzArrow: [],
    makeArrow: [],
    makeFrzArrow: [],

    dummyArrow: [],
    dummyFrz: [],

    appearanceFilter: [],

    judg_ii: [],
    judg_shakin: [],
    judg_matari: [],
    judg_shobon: [],
    judg_uwan: [],
    judg_kita: [],
    judg_iknai: [],
    judg_excessive: [],

    judg_frzHit: [],
    judg_dummyFrzHit: [],

    // リングノート用 (第2引数は常に-1)
    judg_ring_ii: [],
    judg_ring_shakin: [],
    judg_ring_matari: [],
    judg_ring_shobon: [],
    judg_ring_uwan: [],

    mainEnterFrame: [],
    mainBeforeFrameTimer: [],
    result: [],
    resultEnterFrame: [],
};

/**
 * スキン関数の定義
 * - 挿入場所ごとに名前を分けて定義
 */
const g_skinJsObj = {
    layout: [],
    title: [],
    dataMgt: [],
    precondition: [],
    option: [],
    settingsDisplay: [],
    exSetting: [],
    keyconfig: [],

    preloading: [],
    loading: [],
    main: [],
    result: [],
};

const g_root = {
    get g_diffObj() { return g_diffObj; },
    get g_posObj() { return g_posObj; },
    get g_headerObj() { return g_headerObj; },
    get g_stateObj() { return g_stateObj; },
    get g_keycons() { return g_keycons; },
    get g_settings() { return g_settings; },
    get g_imgObj() { return g_imgObj },
    get g_judgObj() { return g_judgObj },
    get g_judgRanges() { return g_judgRanges },
    get g_gaugeDefObj() { return g_gaugeDefObj },
    get g_gaugeHeaderObj() { return g_gaugeHeaderObj },
    get g_gaugeSelObj() { return g_gaugeSelObj },
    get g_gaugeResolvedObj() { return g_gaugeResolvedObj },
};
const getPathVal = _path => _path.split(`.`).reduce((o, k) => o?.[k], g_root);
const setPathVal = (_path, _value) => {
    const keys = _path.split(`.`);
    const last = keys.pop();
    const target = keys.reduce((o, k) => o?.[k], g_root);
    if (target == null || !Object.hasOwn(target, last)) {
        console.warn(`setPathVal: path not found for "${_path}"`);
        return;
    }
    target[last] = _value;
};

const g_familyObj = { families: [], currentFamily: null, ownership: {}, snapshot: {} };

const g_errorCache = {
    'g_customJsObj.titleEnterFrame': [],
    'g_customJsObj.mainEnterFrame': [],
    'g_customJsObj.resultEnterFrame': [],
};

const g_errorFrames = {
    'g_customJsObj.titleEnterFrame': () => g_scoreObj.titleFrameNum,
    'g_customJsObj.mainEnterFrame': () => g_scoreObj.baseFrame,
    'g_customJsObj.resultEnterFrame': () => g_scoreObj.resultFrameNum,
};

/**
 * 従来のカスタム関数をg_customJsObj, g_skinJsObjへ追加
 * - customjsファイルを読み込んだ直後にこの関数を呼び出している
 */
const loadLegacyCustomFunc = () => {

    const customFuncMap = {
        title: [`customTitleInit`, `customTitleInit2`],
        titleEnterFrame: [`customTitleEnterFrame`, `customTitleEnterFrame2`],
        option: [`customOptionInit`, `customOptionInit2`],
        difficulty: [`customSetDifficulty`, `customSetDifficulty2`],
        settingsDisplay: [`customSettingsDisplayInit`, `customSettingsDisplayInit2`],
        keyconfig: [`customKeyConfigInit`, `customKeyConfigInit2`],
        preloading: [`customPreloadingInit`, `customPreloadingInit2`],
        loading: [`customLoadingInit`, `customLoadingInit2`],
        progress: [`customLoadingProgress`, `customLoadingProgress2`],
        main: [`customMainInit`, `customMainInit2`],
        dummyArrow: [`customJudgeDummyArrow`, `customJudgeDummyArrow2`],
        dummyFrz: [`customJudgeDummyFrz`, `customJudgeDummyFrz2`],
        mainEnterFrame: [`customMainEnterFrame`, `customMainEnterFrame2`],
        judg_ii: [`customJudgeIi`, `customJudgeIi2`],
        judg_shakin: [`customJudgeShakin`, `customJudgeShakin2`],
        judg_matari: [`customJudgeMatari`, `customJudgeMatari2`],
        judg_shobon: [`customJudgeShobon`, `customJudgeShobon2`],
        judg_uwan: [`customJudgeUwan`, `customJudgeUwan2`],
        judg_kita: [`customJudgeKita`, `customJudgeKita2`],
        judg_iknai: [`customJudgeIknai`, `customJudgeIknai2`],
        result: [`customResultInit`, `customResultInit2`],
        resultEnterFrame: [`customResultEnterFrame`, `customResultEnterFrame2`],
    };

    const skinFuncMap = {
        title: [`skinTitleInit`, `skinTitleInit2`],
        option: [`skinOptionInit`, `skinOptionInit2`],
        settingsDisplay: [`skinSettingsDisplayInit`, `skinSettingsDisplayInit2`],
        keyconfig: [`skinKeyConfigInit`, `skinKeyConfigInit2`],
        preloading: [`skinPreloadingInit`, `skinPreloadingInit2`],
        main: [`skinMainInit`, `skinMainInit2`],
        result: [`skinResultInit`, `skinResultInit2`],
    };

    const loadFunctions = (_funcMap, _targetObj) => {
        Object.entries(_funcMap).forEach(([category, funcNames]) => {
            funcNames.forEach(funcName => {
                if (typeof window[funcName] === C_TYP_FUNCTION) {
                    _targetObj[category].push(window[funcName]);
                }
            });
        });
    }

    loadFunctions(customFuncMap, g_customJsObj);
    loadFunctions(skinFuncMap, g_skinJsObj);
};

/**
 * 従来の共通設定変数をg_presetObjへ移動 
 * - settingjsファイルを読み込んだ直後にこの関数を呼び出している
 */
const loadLegacySettingFunc = () => {

    if (typeof g_presetTuning === C_TYP_STRING) {
        g_presetObj.tuning = g_presetTuning;
    }
    if (typeof g_presetTuningUrl === C_TYP_STRING) {
        g_presetObj.tuningUrl = g_presetTuningUrl;
    }
    if (typeof g_presetSkinType === C_TYP_STRING) {
        g_presetObj.skinType = g_presetSkinType;
    }
    if (typeof g_presetCustomJs === C_TYP_STRING) {
        g_presetObj.customJs = g_presetCustomJs;
    }
    if (typeof g_presetCustomCss === C_TYP_STRING) {
        g_presetObj.customCss = g_presetCustomCss;
    }
    if (typeof g_presetSyncBackPath === C_TYP_BOOLEAN) {
        g_presetObj.syncBackPath = g_presetSyncBackPath;
    }
    if (typeof g_presetGauge === C_TYP_OBJECT) {
        g_presetObj.gauge = g_presetGauge;
    }
    if (typeof g_presetFrzColors === C_TYP_BOOLEAN) {
        g_presetObj.frzColors = g_presetFrzColors;
    }
    if (typeof g_presetFrzScopeFromAC === C_TYP_OBJECT) {
        g_presetObj.frzScopeFromAC = g_presetFrzScopeFromAC;
    }
    if (typeof g_presetGaugeCustom === C_TYP_OBJECT) {
        g_presetObj.gaugeCustom = g_presetGaugeCustom;
    }
    if (typeof g_presetGaugeList === C_TYP_OBJECT) {
        g_presetObj.gaugeList = g_presetGaugeList;
    }
    if (typeof g_presetCustomDesignUse === C_TYP_OBJECT) {
        g_presetObj.customDesignUse = g_presetCustomDesignUse;
    }
    if (typeof g_presetSettingUse === C_TYP_OBJECT) {
        g_presetObj.settingUse = g_presetSettingUse;
    }
    if (typeof g_presetFrzStartjdgUse === C_TYP_STRING) {
        g_presetObj.frzStartjdgUse = g_presetFrzStartjdgUse;
    }
    if (typeof g_presetImageSets === C_TYP_OBJECT) {
        g_presetObj.imageSets = g_presetImageSets;
    }
    if (typeof g_presetOverrideExtension === C_TYP_STRING) {
        g_presetObj.overrideExtension = g_presetOverrideExtension;
    }
    if (typeof g_presetCustomImageList === C_TYP_OBJECT) {
        g_presetObj.customImageList = g_presetCustomImageList;
    }
    if (typeof g_presetWordAutoReverse === C_TYP_STRING) {
        g_presetObj.wordAutoReverse = g_presetWordAutoReverse;
    }
    if (typeof g_presetResultFormat === C_TYP_STRING) {
        g_presetObj.resultFormat = g_presetResultFormat;
    }
    if (typeof g_presetResultVals === C_TYP_OBJECT) {
        g_presetObj.resultVals = g_presetResultVals;
    }
    if (typeof g_local_lblNameObj === C_TYP_OBJECT) {
        g_presetObj.lblName = g_local_lblNameObj;
    }
    if (typeof g_local_msgObj === C_TYP_OBJECT) {
        g_presetObj.msg = g_local_msgObj;
    }
    if (typeof g_lblRenames === C_TYP_OBJECT) {
        g_presetObj.lblRenames = g_lblRenames;
    }
    if (typeof g_presetUnStockCategories === C_TYP_OBJECT) {
        g_presetObj.unStockCategories = g_presetUnStockCategories;
    }
    if (typeof g_presetStockForceDelList === C_TYP_OBJECT) {
        g_presetObj.stockForceDelList = g_presetStockForceDelList;
    }
    if (typeof g_presetKeysData === C_TYP_STRING) {
        g_presetObj.keysData = g_presetKeysData;
    }
};