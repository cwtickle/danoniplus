'use strict';
/**
 * Dancing☆Onigiri (CW Edition)
 * 
 * Source by tickle
 * Created : 2018/10/08
 * Revised : 2026/12/18
 *
 * https://github.com/cwtickle/danoniplus
 */
const g_version = `Ver 54.2.0`;
const g_revisedDate = `2026/12/18`;

// カスタム用バージョン (danoni_custom.js 等で指定可)
let g_localVersion = ``;
let g_localVersion2 = ``;

// ショートカット用文字列(↓の文字列を検索することで対象箇所へジャンプできます)
//  共通:water 初期化:peach タイトル:melon データ管理:pear 前提条件表示:mango 
//  設定:lime ディスプレイ:lemon 拡張設定:apple キーコンフィグ:orange 譜面読込:strawberry メイン:banana 結果:grape
//  シーンジャンプ:Scene

/**
 * ▽ 画面の構成
 *  [タイトル]-[設定]-[ディスプレイ]-[キーコンフィグ]-[譜面読込]-[メイン]-[リザルト]
 *  ⇒ 各画面に Init がついたものが画面の基本構成(ルート)を表す。
 * 
 * ▽ スプライトの親子関係
 *  基本的にdiv要素で管理。最下層を[divRoot]とし、createEmptySprite()でdiv子要素を作成。
 *  clearWindow()で[divRoot]以外の全てのスプライトを削除。
 *  特定のスプライトに限り削除する場合は deleteChildspriteAll() 。
 */
const current = () => {
	if (document.currentScript) {
		return document.currentScript.src;
	}
	const scripts = Array.from(document.getElementsByTagName(`script`));
	const targetScript = scripts.find(file => file.src.endsWith(`danoni_main.js`));
	return targetScript.src;
};

/**
 * 現在URLのクエリパラメータから指定した値を取得
 * @param {string} _name
 * @returns {string}
 */
const getQueryParamVal = _name => new URL(location.href).searchParams.get(_name);

// 常時デバッグを許可するドメイン
const g_reservedDomains = [
	`danonicw.skr.jp`,
	`tickle.cloudfree.jp`,
];
Object.freeze(g_reservedDomains);

// 外部参照を許可するドメイン
const g_referenceDomains = [
	`cwtickle.github.io/danoniplus`,
	`cdn.jsdelivr.net`,
	`unpkg.com`,
	`www.unpkg.com`,
	`support-v\\d+--danoniplus.netlify.app`,
];
Object.freeze(g_referenceDomains);

// ドメイン管理リスト
const g_domainList = [
	{ label: `jsdelivr`, hosts: [`cdn.jsdelivr.net`] },
	{ label: `unpkg`, hosts: [`unpkg.com`, `www.unpkg.com`] },
];
Object.freeze(g_domainList);

const g_rootPath = current().match(/(^.*\/)/)[0];
let g_workPath;
const hasRemoteDomain = _path => g_referenceDomains.some(domain => _path.match(`^https://${domain}/`) !== null);
const detectDomain = _url => {
	try {
		const host = new URL(_url).hostname; // 例: "cdn.jsdelivr.net"
		return g_domainList.find(({ hosts }) => hosts.some(h => host === h || host.endsWith(`.${h}`)))?.label ?? null;
	} catch {
		return null;
	}
}
const g_remoteFlg = hasRemoteDomain(g_rootPath);
const g_remoteDomain = detectDomain(g_rootPath);

const g_randTime = Date.now();
const g_versionForUrl = g_version.slice(4);    // URL用に先頭の"Ver "を削除
const g_dpr = window.devicePixelRatio || 1;

const g_isFile = location.href.match(/^file/);
const g_isLocal = location.href.match(/^file/) || location.href.indexOf(`localhost`) !== -1;
const g_isDebug = g_isLocal ||
	g_reservedDomains.some(domain => location.href.match(`^https://${domain}/`) !== null) ||
	getQueryParamVal(`debug`) === `true`;
const isLocalMusicFile = _scoreId => g_isFile && !listMatching(getMusicUrl(_scoreId), [`.js`, `.txt`], { suffix: `$` });

// 50msごとにdocument.readyStateをチェックしてcompleteになったらresolve
const waitUntilLoaded = () => {
	return new Promise(resolve => {
		const checkReadyState = setInterval(() => {
			if (document.readyState === 'complete') {
				clearInterval(checkReadyState);
				resolve();
			}
		}, 50);
	});
};
(async () => {
	await waitUntilLoaded();
	g_loadObj.main = true;
	g_currentPage = `initial`;
	const links = document.querySelectorAll(`link`);
	if (Array.from(links).filter(elem => elem.getAttribute(`href`).indexOf(`danoni_main.css`) !== -1).length === 0) {
		await importCssFile2(`${g_rootPath}../css/danoni_main.css?${g_versionForUrl}`);
	}

	// ロード直後に定数・初期化ファイル、旧バージョン定義関数を読込
	// 旧バージョン定義関数はメジャーバージョンが変わった場合にのみ再ロードが掛かるようにする
	if (g_isFile) {
		await loadScript2(`${g_rootPath}../js/lib/danoni_localbinary.js`, false);
	}
	await loadScript2(`${g_rootPath}../js/lib/dosConverter.js?${g_versionForUrl}`);
	await loadScript2(`${g_rootPath}../js/lib/title.js?${g_versionForUrl}`);
	await loadScript2(`${g_rootPath}../js/lib/settings.js?${g_versionForUrl}`);
	await loadScript2(`${g_rootPath}../js/lib/keyconfig.js?${g_versionForUrl}`);
	await loadScript2(`${g_rootPath}../js/lib/dataLoader.js?${g_versionForUrl}`);
	await loadScript2(`${g_rootPath}../js/lib/mainWindow.js?${g_versionForUrl}`);
	await loadScript2(`${g_rootPath}../js/lib/result.js?${g_versionForUrl}`);
	await loadScript2(`${g_rootPath}../js/lib/danoni_constants.js?${g_versionForUrl}`);
	await loadScript2(`${g_rootPath}../js/lib/pseudoFullscreen.js?${g_versionForUrl}`);
	await loadScript2(`${g_rootPath}../js/lib/legacy_functions.js?${g_versionForUrl.split(`.`)[0]}`, false);
	initialControl();

	// デバッグ時のみ、IDインスペクタ (Alt+Shift+I で ON/OFF) を有効化
	if (g_isDebug) {
		g_idInspector.bind();
	}

	// プレイ画面(g_currentPage === `main`)でのみ有効化される、タブ非表示検知(常時1個だけ登録)
	bindRingMouse();
	g_handler.addListener(document, `visibilitychange`, () => {
		// ポインタ状態は画面や譜面の位置に関係なくクリアする。
		if (document.hidden) {
			resetRingPointers();
			resetLaneTouch();
		}
		if (g_currentPage !== `main`) return;
		if (g_scoreObj.baseFrame > g_scoreObj.lastFrame) return;
		document.hidden ? g_timelineHooks.pause() : g_timelineHooks.resume();
	});
})();

/*-----------------------------------------------------------*/
/* Scene : COMMON [water] */
/*-----------------------------------------------------------*/

// fps(デフォルトは60)
let g_fps = 60;

// プレイ画面再生時の内部スケジューリング用のマージン時間(100ms)
let g_scheduleLead = 0.1;

// フレーム進行を音源クロック(AudioContext.currentTime)基準で補正するか
// - false の場合は従来通り performance.now() 基準で動作
let g_audioClockSync = true;

// 出力遅延(AudioContext.outputLatency)をタイミング補正に含めるか
// - true にすると出力デバイス(有線/Bluetooth等)によらず同じAdjustmentが使えるが、
//   既存のAdjustment設定値と互換性がなくなるため既定は false
let g_audioLatencyCompensation = false;

// 次フレームまでの待機時間の上限(ms)
// - 音源クロックが一時的に停止した際に待ち続けないようにするための保険
let g_maxFrameWait = 50;

// 譜面データの&区切りを有効にするか
let g_enableAmpersandSplit = true;

// 譜面データをdecodeURIするか
let g_enableDecodeURI = false;

// プリロード済ファイル
const g_preloadFiles = {
	all: [],
	image: [],
	font: [],
};

// 矢印サイズ
const C_ARW_WIDTH = 50;

// タッチ判定の拡張幅 (見た目より広く判定する)
const C_TOUCH_JUDGE_MARGIN_X = 50;
const C_TOUCH_JUDGE_MARGIN_Y = 100;

// レーン間隔の拡張設定
const C_LANE_SPREAD_MARGIN = 10;
const C_LANE_SPREAD_RATIOS = { Normal: 0, Wide: 0.5, Wider: 0.9 };

// ON/OFFスイッチ
const C_FLG_ON = `ON`;
const C_FLG_OFF = `OFF`;
const C_FLG_HYPHEN = `---`;
const C_FLG_ALL = `ALL`;
const C_FLG_REVERSE = `Reverse`;
const C_FLG_REVERSE2 = `Rev`;
const C_DIS_NONE = `none`;
const C_DIS_AUTO = `auto`;
const C_DIS_INHERIT = `inherit`;

// 初期化フラグ（ボタンアニメーション制御）
let g_initialFlg = false;

let g_currentPage = ``;

// キーコンフィグ初期設定
let g_kcType = `Main`;
let g_colorType = `Default`;
let g_imgType = `Original`;

// ライフ・ゲームオーバー・曲終了管理
let g_maxScore = 1000000;
let g_gameOverFlg = false;
let g_finishFlg = true;

// 音源のAudioContext管理、リトライ中フラグ
let g_sharedAudioContext = null;
let g_retryInProgress = false;

/** 共通オブジェクト */
const g_loadObj = {};
const g_rootObj = {};
const g_presetObj = {
	keysDataLib: [],
	keysDataLocal: [],
};
let g_headerObj = {};
let g_scoreObj = {};
let g_attrObj = {};

const g_btnFunc = {
	base: {}, reset: {}, cxt: {},
};
let g_btnAddFunc = {};
let g_btnDeleteFlg = {};
let g_cxtAddFunc = {};
let g_cxtDeleteFlg = {};

const g_detailObj = {
	arrowCnt: [],
	frzCnt: [],
	ringCnt: [],
	maxDensity: [],
	maxDensity2Push: [],
	maxDensity3Push: [],
	densityData: [],
	density2PushData: [],
	density3PushData: [],
	densityDiff: [],
	density2PushDiff: [],
	density3PushDiff: [],
	startFrame: [],
	playingFrame: [],
	playingFrameWithBlank: [],
	speedData: [],
	boostData: [],
	ringSpeedAllData: [],
	ringBoostData: [],
	toolDif: [],
	miniMapParams: {},
	scoreMinimap: {},
	scoreMinimapReverse: {},
	scoreMinimapHeader: {},
};

const g_workObj = {
	stepX: [],
	stepRtn: [],
	stepHitRtn: [],
	arrowRtn: [],
	frzArrowInitRtn: [],
	keyCtrl: [],
	keyCtrlN: [],
	keyHitFlg: [],
	scrollDir: [],
	dividePos: [],
	nonDefaultSc: false,
};

// 歌詞制御
const g_wordObj = {
	fadeInFlg0: false,
	fadeInFlg1: false,
	fadeOutFlg0: false,
	fadeOutFlg1: false,
};

// オーディオ設定・タイマー管理
let g_audio = new Audio();
let g_audioForMS = null;
let g_timeoutEvtId = 0;
let g_timeoutEvtTitleId = 0;
let g_timeoutEvtResultId = 0;

// タブのバックグラウンド化に伴う一時停止/再開のフック
let g_timelineHooks = { pause: () => { }, resume: () => { } };
let g_timelineSessionId = 0; // mainInit()呼び出しごとに採番。古いセッションのfinishResume無効化に使用

let g_inputKeyBuffer = {};

// 音楽ファイル エンコードフラグ
let g_musicEncodedFlg = false;

// 外部dosデータ
let g_externalDos = ``;
let g_musicdata = ``;

let g_langStorage = {};

// ローカルストレージ設定 (作品別)
let g_localStorage;
let g_localStorageUrl;
let g_localStorageUrlOrg;
let g_localStorageMgt;

// ローカルストレージ設定 (ドメイン・キー別)
let g_localKeyStorage;
let g_canLoadDifInfoFlg = false;

/*-----------------------------------------------------------*/
/* 要素・属性                                                 */
/*-----------------------------------------------------------*/

/**
 * div要素のstyleを取得
 * @param {string} _id 
 * @returns {CSSStyleDeclaration}
 */
const $id = _id => document.getElementById(_id).style;

/**
 * 複数のdiv子要素を親要素へ接続
 * @param {Element} _baseObj 
 * @param {...any} [rest] 
 */
const multiAppend = (_baseObj, ...rest) => _baseObj.append(...rest);

/**
 * 複数の属性をまとめて設定
 * @param {Element} _baseObj 
 * @param {...any} [rest] 
 */
const setAttrs = (_baseObj, { ...rest } = {}) =>
	Object.keys(rest).forEach(property => _baseObj.setAttribute(property, rest[property]));

/**
 * 属性値を数値に変換して取得
 * @param {Element} _baseObj 
 * @param {string} _attrkey 
 * @returns {number}
 */
const getNumAttr = (_baseObj, _attrkey) => parseFloat(_baseObj.getAttribute(_attrkey));

/**
 * 文字列に埋め込まれた変数を展開
 * @param {string} _str 
 * @returns {string} 埋め込み後の変数
 */
const convertStrToVal = _str => {
	if (!hasVal(_str)) return _str;
	const strs = _str.split(`}`).join(`{`).split(`{`);
	let convStrs = ``;
	for (let j = 0; j < strs.length; j += 2) {
		convStrs += escapeHtmlForEnabledTag(strs[j]);
		convStrs += setVal(strs[j + 1], ``, C_TYP_CALC);
	}
	return convStrs;
};

/**
 * 半角スペース、タブを文字列から除去
 * @param {string} _str 
 * @returns {string} 半角スペース、タブ除去後の文字列
 */
const trimStr = _str => _str?.split(`\t`).join(``).replace(/^ +| +$/g, ``);

/*-----------------------------------------------------------*/
/* 値や配列のチェック・変換                                    */
/*-----------------------------------------------------------*/

/**
 * 変数が存在するかどうかをチェック
 * @param {string} _data
 * @param {...any} [strs] 空とundefined以外で除外したい文字列
 * @returns {boolean}
 */
const hasVal = (_data, ...strs) => _data !== undefined && _data !== `` && (!strs || strs.every(str => _data !== str));

/**
 * 変数が存在するかどうかをチェック(null無しを含む)
 * @param {string} _data
 * @param {...any} [strs]
 * @returns {boolean}
 */
const hasValN = (_data, ...strs) => hasVal(_data, ...strs) && _data !== null;

/**
 * 文字列から他の型へ変換する処理群
 * @param {string} _checkStr
 * @param {string} _default
 * @returns {number|boolean|string}
 */
const g_convFunc = {
	float: (_checkStr, _default) => isNaN(parseFloat(_checkStr)) ? _default : parseFloat(_checkStr),
	number: (_checkStr, _default) => isNaN(parseInt(_checkStr)) ? _default : parseInt(_checkStr),
	boolean: (_checkStr, _default) => _checkStr.toString().toLowerCase() === `true` ? true :
		(_checkStr.toString().toLowerCase() === `false` ? false : _default),
	switch: (_checkStr, _default) => [C_FLG_OFF, C_FLG_ON].includes(_checkStr.toString().toUpperCase()) ? _checkStr.toString().toUpperCase() : _default,
	calc: (_checkStr, _default) => {
		try {
			return new Function(`return ${_checkStr}`)();
		} catch (err) {
			return _default;
		}
	},
	string: (_checkStr) => _checkStr,
};

/**
 * 文字列を想定された型に変換
 * - _type は `float`(小数)、`number`(整数)、`boolean`(真偽値)、
 *   `switch`(ON/OFF), `calc`(数式), `string`(文字列)から選択
 * - 型に合わない場合は _default を返却するが、_default自体の型チェック・変換は行わない
 * @param {string} _checkStr 
 * @param {string} _default 
 * @param {string} [_type='string'] 
 * @returns {number|boolean|string}
 */
const setVal = (_checkStr, _default, _type = C_TYP_STRING) =>
	hasValN(_checkStr) ? g_convFunc[_type](_checkStr, _default) : _default;

/**
 * ブール値からON/OFFへ変換
 * @param {boolean} _condition 
 * @returns {string}
 */
const boolToSwitch = _condition => _condition ? C_FLG_ON : C_FLG_OFF;

/**
 * 単位付きの値を返却
 * @param {number} _val 
 * @param {string} [_unitName='px'] 
 * @returns {string}
 */
const wUnit = (_val, _unitName = `px`) => `${_val}${_unitName}`;

/**
 * レーン間隔の拡張倍率を取得
 * - Wide / Wider は、外側のステップゾーンが画面端に収まる範囲で自動調整する
 * @param {string} _keyCtrlPtn キー制御パターン
 * @param {number} _width 対象の横幅 (プレイ画面の横幅)
 * @returns {number} 拡張倍率 (Normal: 1)
 */
const getLaneSpreadRate = (_keyCtrlPtn, _width) => {
	const ratio = C_LANE_SPREAD_RATIOS[g_stateObj.laneSpread] ?? 0;
	if (ratio <= 0) return 1;

	const posList = g_keyObj[`pos${_keyCtrlPtn}`];
	const blank = g_keyObj.blank;
	if (!(_width > 0) || !Array.isArray(posList) || posList.length === 0 || !(blank > 0)) return 1;

	const divideCnt = g_keyObj[`div${_keyCtrlPtn}`] - 1;
	if (!Number.isFinite(divideCnt)) return 1;
	const posMax = g_keyObj[`divMax${_keyCtrlPtn}`] ?? Math.max(...posList) + 1;
	const stdPosList = posList.map(posj =>
		posj - ((posj > divideCnt ? posMax : 0) + divideCnt) / 2);
	const minStdPos = Math.min(...stdPosList);
	const maxStdPos = Math.max(...stdPosList);
	if (minStdPos >= 0 && maxStdPos <= 0) return 1;

	const center = (_width - C_ARW_WIDTH) / 2;
	const leftLimit = minStdPos < 0
		? (center - C_LANE_SPREAD_MARGIN) / (-blank * minStdPos) : Infinity;
	const rightLimit = maxStdPos > 0
		? (_width - C_LANE_SPREAD_MARGIN - C_ARW_WIDTH - center) / (blank * maxStdPos) : Infinity;
	const maxRate = Math.max(1, Math.min(leftLimit, rightLimit));

	return 1 + (maxRate - 1) * ratio;
};

/**
 * ブール値への変換
 * @param {string} _val 
 * @param {boolean} [_defaultVal=false]
 * @returns {boolean}
 */
const setBoolVal = (_val, _defaultVal = false) => hasValN(_val) ? g_convFunc.boolean(_val, _defaultVal) : _defaultVal;

/**
 * 整数値への変換
 * @param {string} _val 
 * @param {number} [_defaultVal=0]
 * @returns {number}
 */
const setIntVal = (_val, _defaultVal = 0) => hasValN(_val) ? g_convFunc.number(_val, _defaultVal) : _defaultVal;

/**
 * 先頭のみ大文字に変換（それ以降はそのまま）
 * @param {string} _str 
 * @returns {string}
 */
const toCapitalize = _str => {
	if (!_str || typeof _str !== `string`) return _str;
	return `${_str.charAt(0).toUpperCase()}${_str.slice(1)}`;
};

/**
 * 0以上の数字に変換
 * @param {number} _num 
 * @param {number} [_init=0] 0未満の場合に設定する値
 * @returns {number}
 */
const roundZero = (_num, _init = 0) => _num < 0 ? _init : _num;

/**
 * 配列から_targetに合致する配列位置を返す
 * 存在しない場合は0を返却
 * @param {string[]} _list 
 * @param {string} _target
 * @returns {number}
 */
const getCurrentNo = (_list, _target) => roundZero(_list.indexOf(_target));

/**
 * 配列内に存在するかどうかをチェック
 * @param {string} _val 
 * @param {string[]} _array 
 * @param {number} [_pos=0]
 * @returns {boolean}
 */
const hasValInArray = (_val, _array, _pos = 0) =>
	_array.findIndex(data => data[_pos] === _val) !== -1;

/**
 * 配列が既定長以上かどうかをチェック
 * @param {any[]} _data 
 * @param {number} [_length=1]
 * @returns {boolean}
 */
const hasArrayList = (_data, _length = 1) => _data?.length >= _length;

/**
 * 改行コード区切りの配列展開
 * @param {string} _str
 * @returns {string[]}
 */
const splitLF = _str => _str?.split(`\r`).join(`\n`).split(`\n`);

/**
 * 改行コード区切りを本来の区切り文字に変換して配列展開
 * （改行区切りで間が空行だった場合は無効化）
 * @param {string} _str 
 * @param {string} [_delim='$']
 * @returns {string[]}
 */
const splitLF2 = (_str, _delim = `$`) => splitLF(_str)?.filter(val => val !== ``).join(_delim).split(_delim);

/**
 * カンマ区切り処理
 * （ただし、カンマ+半角スペースの組の場合は区切り文字と見做さない）
 * @param {string} _str 
 * @returns {string[]}
 */
const splitComma = _str => _str?.split(`, `).join(`*comma* `).split(`,`);

/**
 * ストレージ処理のパース
 * @param {string} _keyName 
 * @param {Object} _default 
 * @returns {Object}
 */
const parseStorageData = (_keyName, _default = {}) => {
	const storageText = localStorage.getItem(_keyName);
	if (storageText === null) {
		return _default;
	}
	try {
		return JSON.parse(storageText);
	} catch (err) {
		return _default;
	}
}

/**
 * オブジェクトをキー名でソート
 * @param {Object} _obj 
 * @returns {Object}
 */
const sortObjectByKeys = _obj => Object.keys(_obj).sort().reduce((acc, key) => {
	acc[key] = _obj[key];
	return acc;
}, {});

/**
 * 画面表示用インデント処理
 * @param {number} _level 
 * @returns {string}
 */
const getIndent = (_level) => '&nbsp;'.repeat(_level * 4);

/**
 * ストレージ情報の取得
 * @param {string} _name g_storageFuncの実行キー名
 * @param {string} _key g_storageFuncの実行キーの引数
 * @param {boolean} [_colorFmt=true]
 * @returns {string}
 */
const viewKeyStorage = (_name, _key = ``, _colorFmt = true) => {

	// キャッシュ設定
	if (!viewKeyStorage.cache) {
		viewKeyStorage.cache = new Map();
	}
	const cacheKey = _key + _name + String(_colorFmt);
	if (viewKeyStorage.cache.has(cacheKey)) {
		return viewKeyStorage.cache.get(cacheKey);
	}
	const result = formatObject(g_storageFunc.get(_name)?.(_key) || setVal(_name, ``, C_TYP_CALC), 0, { colorFmt: _colorFmt });
	viewKeyStorage.cache.set(cacheKey, result);
	return result;
}

/**
 * オブジェクトのネスト表示処理
 * @param {Object} _obj 
 * @param {Number} _indent 
 * @param {boolean} [colorFmt=true] フォーマット加工フラグ
 * @param {string} [rootKey=''] オブジェクトの最上位プロパティ名
 * @returns {string}
 */
const formatObject = (_obj, _indent = 0, { colorFmt = true, rootKey = `` } = {}) => {
	const isObj = _obj => typeof _obj === C_TYP_OBJECT && _obj !== null;
	if (!isObj(_obj)) {
		return JSON.stringify(_obj);
	}
	const baseIndent = getIndent(_indent);
	const nestedIndent = getIndent(_indent + 1);

	/**
	 * データの装飾処理
	 * @param {string|boolean|number|Object} _value 
	 * @param {string} _rootKey
	 * @returns {string}
	 */
	const formatValue = (_value, _rootKey) => {
		if (colorFmt) {
			if (typeof _value === C_TYP_STRING) {

				// カラーコードの色付け処理
				_value = escapeHtml(_value).replaceAll(`\n`, `<br>`);
				const colorCodePattern = /(#|0x)(?:[A-Fa-f0-9]{6}(?:[A-Fa-f0-9]{2})?|[A-Fa-f0-9]{4}|[A-Fa-f0-9]{3})/g;
				if (_value === C_FLG_ON) {
					return `<span style="color:#66ff66">${g_emojiObj.checkMark} ON</span>`;
				} else if (colorCodePattern.test(_value)) {
					return _value.replace(colorCodePattern, (match) =>
						`<span style="color:${match.replace(`0x`, `#`)}">◆</span>${match.replace(`0x`, `#`)}`);
				}
			} else if (typeof _value === C_TYP_BOOLEAN) {

				// boolean値の色付け処理
				return (_value ? `<span style="color:#66ff66">${g_emojiObj.checkMark} true</span>` :
					`<span style="color:#ff9999">${g_emojiObj.crossMark} false</span>`);

			} else if (typeof _value === C_TYP_NUMBER) {

				if (_rootKey.startsWith(`scrollDir`)) {
					// scrollDirXのスクロール方向表示処理
					return _value === 1 ? `1|<span style="color:#ff9999">↑</span>` : `-1|<span style="color:#66ff66">↓</span>`;

				} else if (listMatching(_rootKey, [`keyCtrl`, `keyRetry`, `keyTitleBack`, `keyPause`], { prefix: `^` })
					&& !_rootKey.startsWith(`keyCtrlPtn`)) {
					// keyCtrlX, keyRetryX, keyTitleBackX, keyPauseX の対応キー表示処理
					return (g_kCd[_value] && _value !== 0) ? `${_value}|<span style="color:#ffff66">${g_kCd[_value]}</span>` : `----`;
				}
			} else if (isObj(_value)) {
				return formatObject(_value, _indent + 1, { colorFmt, rootKey: _rootKey });
			}
		}
		return JSON.stringify(_value);
	};

	/**
	 * 配列の装飾処理
	 * @param {number[]|string[]} _obj 
	 * @returns {string}
	 */
	const formatArrayValue = (_obj) => {

		const formatSetArray = (_list, _numOfSet = 2) => {
			if (_list.findIndex(val => val === rootKey) >= 0) {
				let result = `[`;
				for (let j = 0; j < _obj.length; j += _numOfSet) {
					result += `<br>${nestedIndent}${escapeHtml(_obj[j])}: ${escapeHtml(_obj[j + 1])}`;
					for (let k = 0; k < _numOfSet - 2; k++) {
						const idx = j + k + 2;
						if (idx < _obj.length) {
							result += `, ${formatValue(_obj[idx], rootKey)}`;
						}
					}
				}
				result += (_obj.length === 0 ? `` : `<br>${baseIndent}`) + `]`;
				return result;
			}
			return ``;
		};
		if (colorFmt) {
			if (typeof _obj[0] === C_TYP_NUMBER) {
				let result;
				Object.keys(g_dataSetObj).forEach(key =>
					result ||= formatSetArray(g_dataSetObj[key], Number(key)));
				if (result !== ``) {
					return result;
				}
			}
			if (_obj.length > 100) {
				const filteredArray = _obj.reduce((result, value, index) => {
					if (hasVal(value)) {
						result.push(`${index}: ${formatValue(value, rootKey)}`);
					}
					return result;
				}, []);
				return `[<br>${nestedIndent}${filteredArray.join(`,<br>${nestedIndent}`)}<br>${baseIndent}]`;
			}
		}
		return ``;
	};

	/**
	 * 配列・オブジェクトのネスト整形処理
	 * @returns {string}
	 */
	const formatCollection = () => {
		const isArray = Array.isArray(_obj);
		const isArrayOfArrays = isArray && _obj.every(item => Array.isArray(item));
		const getNextObject = (_item, _rootKey) => isObj(_item)
			? formatObject(_item, _indent + 1, { colorFmt, rootKey: _rootKey })
			: formatValue(_item, _rootKey);

		if (isArray) {
			let result = formatArrayValue(_obj);
			if (result !== ``) {
				return result;
			}
		}

		// 配列またはオブジェクトの各要素をフォーマット
		const formattedEntries = (isArray
			? _obj.map(item => {
				const formattedValue = isArrayOfArrays
					? `<br>${nestedIndent}${formatValue(item, rootKey)}`
					: getNextObject(item, rootKey);
				return formattedValue;
			})
			: Object.entries(_obj).map(([key, value]) => {
				const formattedValue = getNextObject(value, rootKey === `` ? key : rootKey);
				const formattedKey = colorFmt ? escapeHtml(key) : key;
				return `<br>${nestedIndent}"${formattedKey}": ${formattedValue}`;
			})).filter(val => !hasVal(val) || val !== `----`);

		// 配列なら[]で囲む、オブジェクトなら{}で囲む
		if (isArray) {
			return _obj.length === 0
				? '[]'
				: `[${formattedEntries.join(', ')}${isArrayOfArrays ? `<br>${baseIndent}` : ''}]`;
		} else {
			return `{${formattedEntries.join(',')}<br>${baseIndent}}`;
		}
	};

	let result = formatCollection();
	if (!colorFmt) {
		result = result.replaceAll(`<br>`, `\r\n`).replaceAll(`&nbsp;`, ` `);
	}
	return result;
}

/**
 * 重複を排除した配列の生成
 * @param {any[]} _array1 
 * @param {...any} [_arrays]
 * @returns {any[]}
 */
const makeDedupliArray = (_array1, ..._arrays) =>
	Array.from((new Set([..._array1, ..._arrays.flat()])).values()).filter(val => val !== undefined);

/**
 * 二次元配列のコピー
 * @param {any[][]} _array2d
 * @returns {any[][]}
 */
const copyArray2d = _array2d => structuredClone(_array2d);

/**
 * 配列データを合計
 * @param {number[]} _array
 * @returns {number}
 */
const sumData = _array => _array.reduce((p, x) => p + x);

/**
 * 特定の値で埋めた配列を作成
 * @param {number} _length 
 * @param {string|number} [_val=0] 
 * @returns {string[]|number[]}
 */
const fillArray = (_length, _val = 0) => [...Array(_length)].fill(_val);

/**
 * 最小配列長の配列を作成
 * @param {any[]} _array 
 * @param {number} _minLength 
 * @param {number} _defaultVal
 * @returns {string[]|number[]}
 */
const makeBaseArray = (_array = [], _minLength, _defaultVal) => padArray(_array, fillArray(_minLength, _defaultVal));

/**
 * ベースとする配列に対して別の配列で上書き
 * @param {string[]|number[]} _array 
 * @param {string[]|number[]} _baseArray ベースとする配列
 * @returns {string[]|number[]}
 */
const padArray = (_array, _baseArray) => {
	_array?.filter(val => hasVal(val)).forEach((val, j) => _baseArray[j] = val);
	return _baseArray;
};

/**
 * ベース配列(_baseArray)の空要素のみ、別配列(_array)の対応要素で補完する（既存値は上書きしない）
 * @param {string[]|number[]} _array     補完元（ソース）
 * @param {string[]|number[]} _baseArray ベース（既存値を優先）
 * @returns {string[]|number[]}
 */
const fillMissingArrayElem = (_array = [], _baseArray = []) => {
	const maxLen = Math.max(_baseArray.length, _array.length);
	const res = _baseArray.slice();
	for (let j = 0; j < maxLen; j++) {
		if (!hasVal(res[j]) && hasVal(_array[j])) res[j] = _array[j];
	}
	return res;
}

/**
 * 配列から上位N番目までに一致する位置を取得
 * 
 * ex. 上位3番目 (_num = 3) の場合
 *     [1, 3, 2, 4, 6, 4, 5] -> [[4], [6], [3, 5]]
 *     [9, 6, 9, 9, 8, 7, 5] -> [[0, 2, 3]]
 * @param {number[]} _array 
 * @param {number} [_num=1]
 * @returns {number[][]}
 */
const getMaxValIdxs = (_array, _num = 1) => {
	let baseArray = _array.concat();
	const maxIdxs = [];

	for (let j = 0; j < _num; j++) {
		maxIdxs[j] = [];
		const maxVal = baseArray.reduce((a, b) => Math.max(a, b));
		_array.map((val, idx) => {
			if (val === maxVal) {
				maxIdxs[j].push(idx);
			}
		});
		baseArray = baseArray.filter(val => val < maxVal);

		// 同率で上位N番目まで取得した場合は途中で終了
		if (baseArray.length === 0 || maxIdxs.flat().length >= _num) {
			break;
		}
	}
	return maxIdxs;
};

/**
 * 部分一致検索（リストのいずれかに合致、大小文字問わず）
 * @param {string} _str 検索文字
 * @param {string[]} _list 検索リスト (英字は小文字にする必要あり)
 * @param {string} [object.prefix=''] 前方一致条件 (前方一致時は ^)
 * @param {string} [object.suffix=''] 後方一致条件 (後方一致時は $)
 * @returns {boolean}
 */
const listMatching = (_str, _list, { prefix = ``, suffix = `` } = {}) =>
	_list.findIndex(value => _str.toLowerCase().match(new RegExp(String.raw`${prefix}${value}${suffix}`, 'i'))) !== -1;

/**
 * 前方・後方一致検索の組み合わせ（あいまい検索）
 * @param {string} _str 検索文字
 * @param {string[]} _headerList 前方一致させるリスト
 * @param {string[]} _footerList 後方一致させるリスト
 * @returns {boolean}
 */
const fuzzyListMatching = (_str, _headerList, _footerList) =>
	listMatching(_str, _headerList, { prefix: `^` }) || listMatching(_str, _footerList, { suffix: `$` });

/**
 * 文字列の置換
 * @param {string} _str 
 * @param {string[][]} _pairs 置換ペア配列。[[置換前A,置換後A],[置換前B,置換後B]]の形式で指定
 * @returns {string} 置換後文字列
 */
const replaceStr = (_str, _pairs) => {
	if (_str === undefined) {
		return _str;
	}
	let tmpStr = _str;
	_pairs.forEach(pair => tmpStr = String(tmpStr)?.split(pair[0]).join(pair[1]));
	return tmpStr;
};

/**
 * 文字列のエスケープ処理
 * @param {string} _str 
 * @param {string[][]} [_escapeList=g_escapeStr.escape]
 * @returns {string}
 */
const escapeHtml = (_str, _escapeList = g_escapeStr.escape) => escapeHtmlForEnabledTag(replaceStr(_str, _escapeList));

/**
 * 文字列のエスケープ処理(htmlタグ許容版)
 * @param {string} _str 
 * @returns {string}
 */
const escapeHtmlForEnabledTag = _str => replaceStr(_str, g_escapeStr.escapeTag);

/**
 * HTML Entityから元の文字に戻す
 * @param {string} _str 
 * @returns {string}
 */
const unEscapeEmoji = _str => _str?.replace(/&#(.*?);/g, (_, p1) => String.fromCodePoint(`0${p1}`));

/**
 * エスケープ文字を元の文字に戻す
 * @param {string} _str 
 * @returns {string}
 */
const unEscapeHtml = _str => unEscapeEmoji(replaceStr(_str, g_escapeStr.unEscapeTag));

/**
 * 配列の中身を全てエスケープ処理
 * @param {string[]} _array 
 * @returns {string[]}
 */
const escapeHtmlForArray = _array => _array.map(str => escapeHtml(str));

/**
 * URLのパスを検証し、絶対URLまたは相対パスであればその値を返す
 * @param {string} _input 
 * @param {string} _defaultUrl 
 * @returns {string}
 */
const validatePath = (_input, _defaultUrl = ``) => {
	// 絶対 URL（http, https, ftp, fileなど）
	const absoluteUrlPattern = /^(https?:\/\/|ftp:\/\/|file:\/\/)/;

	// 相対パス（ルート相対 `/path/to/file` もしくは `./file`, `../file` ）
	const relativePathPattern = /^\/|^\.{1,2}\//;

	const raw = _input && (absoluteUrlPattern.test(_input) || relativePathPattern.test(_input))
		? encodeURI(_input) : _defaultUrl;

	// URL または相対パスが合致すればその値を返し、そうでなければデフォルト URL を返す
	return raw.endsWith(`/`) ? raw : raw + `/`;
};

/**
 * 次のカーソルへ移動
 * @param {number} _basePos 
 * @param {number} _num 
 * @param {number} _length
 * @returns {number}
 */
const nextPos = (_basePos, _num, _length) => (_basePos + _num + _length) % _length;

/*-----------------------------------------------------------*/
/* キーコード関連                                             */
/*-----------------------------------------------------------*/

/**
 * 特定キーコードを置換する処理
 * @param {KeyboardEvent} _evt 
 * @returns {string}
 */
const transCode = _evt => {
	const evtCode = _evt.code;
	if (evtCode === `` && _evt.key === `Shift`) {
		return `ShiftRight`;
	}
	return evtCode;
};

/**
 * 特定キーをブロックする処理
 * @param {string} _setCode 
 * @returns {boolean}
 */
const blockCode = _setCode => !C_BLOCK_KEYS.includes(_setCode);

/*-----------------------------------------------------------*/
/* ショートカット制御                                          */
/*-----------------------------------------------------------*/

/**
 * 祖先要素のいずれかが display:none で非表示になっているか
 * (visibility は意図的に非表示のまま押せるボタンがあるため判定対象外)
 * @param {HTMLElement} _el
 * @returns {boolean}
 */
const hasHiddenAncestor = _el => {
	for (let el = _el.parentElement; el !== null; el = el.parentElement) {
		if (getComputedStyle(el).display === C_DIS_NONE) {
			return true;
		}
	}
	return false;
};

/** setClipVisible で隠すときの clip-path */
const C_CLIP_HIDDEN = `inset(100%)`;

/** setClipVisible で隠す前の clip-path の値 (復元用) */
const g_clipBackup = new WeakMap();

/**
 * 要素を、見えない・クリックもできない状態にする/元に戻す
 * - 非選択の項目を一時的に隠したいときに使用する (display は変更しない)
 *   display:none はショートカットの無効化 (hasHiddenAncestor) や、画面側の表示切替と競合するため
 * - clip-path で切り取るため、子要素が visibility / pointer-events を個別指定していても
 *   サブツリーごと描画・クリック判定が消える (visibility や opacity では消えない)
 * - ショートカットは display しか見ないため、隠している間もキー操作は有効
 *   (キー操作も無効にしたい場合は display:none を使用すること)
 * - 隠す前の clip-path は保存し、表示に戻すときに復元する
 * - 隠している間に別の処理が clip-path を書き換えた場合、表示に戻すときはその値を維持する。
 *   clip-path を別の処理で更新する要素 (arrowSprite 等) には使用しないこと
 * @param {HTMLElement|string} _elem 対象要素 or そのid
 * @param {boolean} _visible true: 表示, false: 隠す
 */
const setClipVisible = (_elem, _visible) => {
	const elem = typeof _elem === `string` ? document.getElementById(_elem) : _elem;
	if (elem === null) {
		return;
	}
	if (_visible) {
		if (g_clipBackup.has(elem)) {
			if (elem.style.clipPath === C_CLIP_HIDDEN) {
				elem.style.clipPath = g_clipBackup.get(elem);
			}
			g_clipBackup.delete(elem);
		}
	} else if (!g_clipBackup.has(elem)) {
		g_clipBackup.set(elem, elem.style.clipPath);
		elem.style.clipPath = C_CLIP_HIDDEN;
	}
};

/**
 * キーを押したときの動作（汎用）
 * @param {KeyboardEvent} _evt 
 * @param {string} _displayName 
 * @param {Function} _func
 * @param {boolean} _dfEvtFlg
 * @returns {boolean}
 */
const commonKeyDown = (_evt, _displayName, _func = _code => { }, _dfEvtFlg) => {
	if (!_dfEvtFlg) {
		_evt.preventDefault();
	}
	const setCode = transCode(_evt);
	if (_evt.repeat && (g_unrepeatObj.page.includes(_displayName) || g_unrepeatObj.key.includes(setCode))) {
		return blockCode(setCode);
	}
	g_inputKeyBuffer[setCode] = true;

	// 対象ボタンを検索
	const scLists = Object.keys(g_shortcutObj[_displayName])
		.filter(keys => keys.split(`_`).every(key => keyIsDown(key)));
	if (scLists.length > 0) {
		const shortcut = g_shortcutObj[_displayName][scLists[0]];
		// リンク先にジャンプする場合はonkeyUpイベントが動かないため、事前にキー状態をリセット
		if (shortcut.reset) {
			g_inputKeyBuffer[setCode] = false;
		}
		// 対象ボタン処理を実行
		const targetId = document.getElementById(shortcut.id);
		if (targetId !== null && targetId.style.display !== C_DIS_NONE && targetId.style.pointerEvents !== C_DIS_NONE
			&& targetId.getAttribute(`aria-disabled`) !== `true` && !hasHiddenAncestor(targetId)) {
			targetId.click();
		}
		return blockCode(setCode);
	}
	_func(setCode);
	return blockCode(setCode);
};

/**
 * キーを離したときの動作（汎用）
 * @param {KeyboardEvent} _evt 
 */
const commonKeyUp = _evt => {
	g_inputKeyBuffer[g_kCdNameObj.metaLKey] = false;
	g_inputKeyBuffer[g_kCdNameObj.metaRKey] = false;
	g_inputKeyBuffer[transCode(_evt)] = false;
};

/**
 * ショートカットキー表示
 * @param {object} _obj
 * @param {string} _settingLabel 
 * @param {string} [object.displayName='option'] 
 * @param {string} [object.dfLabel=''] ショートカットキーの表示名
 * @param {string} [object.targetLabel='lnk${_settingLabel}R'] ショートカットキーを押したときのボタン名
 * @param {number} [object.x=g_scViewObj.x]
 * @param {number} [object.y=g_scViewObj.y]
 * @param {number} [object.w=g_scViewObj.w]
 * @param {number} [object.siz=g_scViewObj.siz]
 */
const createScText = (_obj, _settingLabel, { displayName = `option`, dfLabel = ``, targetLabel = `lnk${_settingLabel}R`,
	x = g_scViewObj.x, y = g_scViewObj.y, w = g_scViewObj.w, siz = g_scViewObj.siz } = {}) => {
	const scKey = Object.keys(g_shortcutObj[displayName]).filter(key => g_shortcutObj[displayName][key].id === targetLabel);
	if (scKey.length > 0) {
		multiAppend(_obj,
			createDivCss2Label(`sc${_settingLabel}`,
				g_scViewObj.format.split(`{0}`).join(dfLabel || (`${g_kCd[g_kCdN.findIndex(kCd => kCd === scKey[0])] ?? ''}`)), {
				x, y, w, siz, fontWeight: `bold`, opacity: 0.75,
			})
		);
	}
};

/**
 * 各画面の汎用ショートカットキー表示
 * @param {string} _displayName 
 */
const createScTextCommon = _displayName => {
	if (g_btnPatterns[_displayName]) {
		Object.keys(g_btnPatterns[_displayName]).filter(target => document.getElementById(`btn${target}`) !== null)
			.forEach(target =>
				createScText(document.getElementById(`btn${target}`), target, {
					displayName: _displayName, targetLabel: `btn${target}`,
					dfLabel: g_lblNameObj[`sc_${_displayName}${target}`] ?? ``,
					x: g_btnPatterns[_displayName][target],
				}));
	}
};

/**
 * ショートカットキー有効化
 * @param {string} _displayName
 * @param {Function} _func 
 * @param {boolean} [object.displayFlg=true]
 * @param {boolean} [object.dfEvtFlg=false] 
 */
const setShortcutEvent = (_displayName, _func = () => true, { displayFlg = true, dfEvtFlg = false } = {}) => {
	if (displayFlg) {
		createScTextCommon(_displayName);
	}
	const evList = () => {
		document.onkeydown = evt => commonKeyDown(evt, _displayName, _func, dfEvtFlg);
		document.onkeyup = evt => commonKeyUp(evt);
	};
	if (!g_btnWaitFrame[_displayName] ||
		g_btnWaitFrame[_displayName].s_frame === 0 ||
		(g_initialFlg && g_btnWaitFrame[_displayName].initial)) {
		evList();
	} else {
		setTimeout(() => {
			if (g_currentPage === _displayName) {
				evList();
			}
		}, g_btnWaitFrame[_displayName].s_frame * 1000 / g_fps);
	}
};


/*-----------------------------------------------------------*/
/* ファイル・リンク制御                                        */
/*-----------------------------------------------------------*/

/**
 * 外部リンクを新規タブで開く
 * @param {string} _url 
 */
const openLink = _url => {
	if (_url.match(`^(http|https):/`)) {
		window.open(_url, `_blank`, `noopener`);
	}
};

/**
 * URLのフルパスを取得
 * @param {string} _url
 * @returns {string}
 */
const getFullPath = _url => {
	const link = document.createElement(`a`);
	link.href = _url;
	return link.href;
};

/**
 * プリロードするファイルの設定
 * @param {string} _as 
 * @param {string} _href 
 * @param {string} [_type=''] 
 * @param {string} [_crossOrigin='anonymous'] 
 */
const preloadFile = (_as, _href, _type = ``, _crossOrigin = `anonymous`) => {

	const preloadFlg = g_preloadFiles.all.find(v => v === _href);

	if (preloadFlg === undefined) {
		g_preloadFiles.all.push(_href);
		g_preloadFiles[_as]?.push(_href) || (g_preloadFiles[_as] = [_href]);

		const link = document.createElement(`link`);
		link.rel = `preload`;
		link.as = _as;
		link.href = _href;
		if (_type !== ``) {
			link.type = _type;
		}
		if (!g_isFile) {
			link.crossOrigin = _crossOrigin;
		}
		document.head.appendChild(link);
	}
};

/**
 * 外部jsファイルの読込 (Promise)
 * 読込可否を g_loadObj[ファイル名] で管理 (true: 読込成功, false: 読込失敗)
 * @param {string} _url 
 * @param {boolean} [_requiredFlg=true] 読込必須フラグ
 * @param {string} [_charset='UTF-8']
 * @returns {Promise<any>}
 */
const loadScript2 = (_url, _requiredFlg = true, _charset = `UTF-8`) => {
	const baseUrl = _url.split(`?`)[0];
	g_loadObj[baseUrl] = false;

	return new Promise((resolve, reject) => {
		const script = document.createElement(`script`);
		script.type = `text/javascript`;
		script.src = _url;
		script.charset = _charset;
		script.onload = () => {
			g_loadObj[baseUrl] = true;
			resolve(script);
		};
		script.onerror = _err => {
			if (_requiredFlg) {
				makeWarningWindow(g_msgInfoObj.E_0041.split(`{0}`).join(getFullPath(baseUrl)));
				reject(_err);
			} else {
				resolve(script);
			}
		};
		document.querySelector(`head`).appendChild(script);
	});
};

/**
 * CSSファイルの読み込み (Promise)
 * デフォルトは danoni_skin_default.css を読み込む
 * @param {url} _href 
 * @param {string} [object.crossOrigin='anonymous'] 
 * @returns {Promise<any>}
 */
const importCssFile2 = (_href, { crossOrigin = `anonymous` } = {}) => {
	const baseUrl = _href.split(`?`)[0];
	g_loadObj[baseUrl] = false;

	return new Promise(resolve => {
		const link = document.createElement(`link`);
		link.rel = `stylesheet`;
		link.href = _href;
		if (!g_isFile) {
			link.crossOrigin = crossOrigin;
		}
		link.onload = () => {
			g_loadObj[baseUrl] = true;
			resolve(link);
		};
		link.onerror = () => {
			makeWarningWindow(g_msgInfoObj.E_0041.split(`{0}`).join(getFullPath(baseUrl)), { resetFlg: `title` });
			resolve(link);
		};
		document.head.appendChild(link);
	});
};

/**
 * js, cssファイルの連続読込 (async function)
 * @param {string[]} _fileData 
 * @param {string} _loadType
 * @returns {Promise<void>}
 */
const loadMultipleFiles2 = async (_fileData, _loadType) => {
	await Promise.all(_fileData.map(async filePart => {

		// ファイルが属するドメインがリモートの場合は、キャッシュが使えるようにする
		const urlCacheName = listMatching(filePart[1], g_referenceDomains)
			? g_versionForUrl : g_randTime;
		const filePath = `${filePart[1]}${filePart[0]}?${urlCacheName}`;
		if (filePart[0].endsWith(`.css`)) {
			_loadType = `css`;
		}

		// jsファイル、cssファイルにより呼び出す関数を切替
		if (_loadType === `js`) {
			await loadScript2(filePath, false);
		} else if (_loadType === `css`) {
			const cssPath = filePath.split(`.js?`).join(`.css?`);
			await importCssFile2(cssPath);
		}
	}));
};

/**
 * ユーザー定義のカスタム関数配列を安全に実行する共通関数
 * @param {string} _hookName - 識別名
 * @param {Function[]} _funcArray - カスタム関数の配列
 * @param {...any} args - 関数に渡したい引数（可変長）
 */
const safeExecuteCustomHooks = (_hookName, _funcArray, ...args) => {
	if (!Array.isArray(_funcArray)) return true;
	const errorCache = g_errorCache[_hookName];

	for (const [index, func] of _funcArray.entries()) {
		if (typeof func !== C_TYP_FUNCTION) continue;      // 関数以外が入っていた場合の自衛
		if (errorCache && errorCache[index]?.has(func)) continue;  // エラー検知済みの場合は以後スキップ

		try {
			// ...args で受け取った引数をそのまま横流しして実行
			func(...args);
		} catch (e) {

			if (!errorCache) {
				// ループしない場合のエラー処理
				console.group(`${unEscapeEmoji(g_emojiObj.crossMark)} Custom Function Error: [${_hookName}] (Index: ${index}${func.name ? `, Func: ${func.name}` : ``})`);
				console.error(e);
				console.groupEnd();
				makeInfoWindow(g_msgInfoObj.W_0051, `leftToRightFade`);

			} else if (errorCache && !errorCache[index]?.has(func)) {
				// ループがある場合のエラー処理（初回のみ）
				console.group(`${unEscapeEmoji(g_emojiObj.crossMark)} Custom Function Error: [${_hookName}] (Index: ${index}${func.name ? `, Func: ${func.name}` : ``})`);
				console.error(`${unEscapeEmoji(g_emojiObj.policeLight)} [${g_errorFrames[_hookName]()} Frame] ${g_msgObj.customFunctionError}`, e);
				console.groupEnd();
				errorCache[index] = new Set();
				errorCache[index].add(func);
				makeInfoWindow(g_msgInfoObj.W_0051, `leftToRightFade`);
			}
		}
	}
};

/**
 * 与えられたパスより、キーワードとディレクトリに分割
 * @param {string} _fileName 
 * @param {string} [_directory='']
 * @returns {string[]} [ファイルキーワード, ルートディレクトリ]
 */
const getFilePath = (_fileName, _directory = ``) => {
	if (_fileName.startsWith(`https://`)) {
		return [_fileName, ``];
	}
	let fullPath;
	if (_fileName.startsWith(C_MRK_CURRENT_DIRECTORY)) {
		fullPath = `${g_workPath}${_fileName.slice(C_MRK_CURRENT_DIRECTORY.length)}`;
	} else {
		fullPath = `${g_rootPath}${_directory}${_fileName}`;
	}
	const dirPos = fullPath.lastIndexOf(`/`);
	return [fullPath.slice(dirPos + 1), fullPath.slice(0, dirPos + 1)];
};

/**
 * 画像ファイルの存在チェック後、プリロードする処理
 * @param {string} _imgPath
 * @param {string} [object.directory='']
 * @param {boolean} [object.syncBackPath=true] 
 * @returns {string}
 */
const preloadImgFile = (_imgPath, { directory = ``, syncBackPath = true } = {}) => {

	let imgPath = _imgPath;
	if (g_headerObj.autoPreload && checkImage(_imgPath)) {
		if (syncBackPath) {
			const [file, dir] = getFilePath(_imgPath, directory);
			imgPath = `${dir}${file}`;
		}
		preloadFile(`image`, imgPath);
	}
	return imgPath;
};

/**
 * 画像パス部分の取得
 * @param {string} _str 
 * @returns {string}
 */
const getImageUrlPath = _str => {
	const matches = _str?.match(/url\("([^"]*)"\)/);
	return matches && matches.length >= 2 ? matches[1] : ``;
};

/**
 * カレントディレクトリを含む文字列を置換し、変更後の文字列を作成
 * @param {string} _str 
 * @returns {string}
 */
const reviseCssText = _str => {
	if (getImageUrlPath(_str) !== ``) {
		const imgOriginal = getImageUrlPath(_str);
		const imgPath = preloadImgFile(imgOriginal);
		return replaceStr(_str, [[imgOriginal, imgPath]]);
	}
	return _str;
};

/**
 * 譜面指定用のURLを作成 (dif/scoreId を先、musicId を後ろに付与)
 * @param {number} _scoreId
 * @returns {string}
 */
const getScoreUrl = _scoreId => {
	const url = new URL(g_localStorageUrlOrg);
	url.searchParams.append(...getScoreQuery(_scoreId));
	if (g_headerObj.musicSelectUse) {
		url.searchParams.append(`musicId`, g_settings.musicIdxNum);
	}
	return url.toString().replace(/[\t\n]/g, ``);
};

/**
 * 譜面指定用のクエリを取得 (原則 difficulty、一意にできない場合のみ scoreId)
 * - 検索対象は同じ曲(musicId)内の譜面。選曲モード以外は全譜面
 * @param {number} _scoreId
 * @returns {[string, string]} [パラメータ名, 値]
 */
const getScoreQuery = _scoreId => {
	const sameMusic = j => !g_headerObj.musicSelectUse ||
		(g_headerObj.musicGroups?.[g_headerObj.musicNos[j]] ?? g_headerObj.musicNos[j]) ===
		(g_headerObj.musicGroups?.[g_headerObj.musicNos[_scoreId]] ?? g_headerObj.musicNos[_scoreId]);
	const peers = g_headerObj.selectableScoreIds.filter(sameMusic);
	const key = j => `${getKeyName(g_headerObj.keyLabels[j])}`;
	const base = j => `${key(j)}-${g_headerObj.difLabels[j]}`;
	const full = j => `${base(j)}-${g_headerObj.creatorNames[j]}`;

	// 最短の形式から順に、同じ曲内で一意になるものを採用
	// (表示用の値はエスケープ済みのため元の文字に戻す)
	const found = [key, base, full].find(func =>
		peers.filter(j => func(j) === func(_scoreId)).length === 1 &&
		getScoreIdByDifficulty(unEscapeHtml(func(_scoreId)), g_headerObj, peers) === _scoreId);
	if (found !== undefined) {
		return [`dif`, unEscapeHtml(found(_scoreId))];
	}
	return [`scoreId`, String(_scoreId)];
};

/*-----------------------------------------------------------*/
/* 色・グラデーション設定                                      */
/*-----------------------------------------------------------*/
const g_ctx = document.createElement(`canvas`).getContext(`2d`);

/**
 * 対象のカラーコードが明暗どちらかを判定 (true: 明色, false: 暗色)
 * @param {string} _colorStr
 * @returns {boolean}
 */
const checkLightOrDark = _colorStr => {
	const r = parseInt(_colorStr.substring(1, 3), 16);
	const g = parseInt(_colorStr.substring(3, 5), 16);
	const b = parseInt(_colorStr.substring(5, 7), 16);
	return ((((r * 299) + (g * 587) + (b * 114)) / 1000) < 128);
};

/**
 * 色名をカラーコードに変換
 * @param {string} _color 
 * @returns {string}
 */
const colorNameToCode = _color => {
	g_ctx.fillStyle = _color;
	return g_ctx.fillStyle;
};

/**
 * 10進 -> 16進数変換 (カラーコード形式になるよう0埋め)
 * @param {number} _num 
 * @returns {string}
 */
const byteToHex = _num => _num.toString(16).padStart(2, '0');

/**
 * カラーコードかどうかを判定 (簡易版)
 * @param {string} _str
 * @returns {boolean}
 */
const isColorCd = _str => _str.substring(0, 1) === `#`;

/**
 * CSSの位置表記系かどうかをチェック
 * @param {string} _str
 * @returns {boolean}
 */
const hasAnglePointInfo = _str => fuzzyListMatching(_str, g_checkStr.cssHeader, g_checkStr.cssFooter);

/**
 * 色名をカラーコードへ変換 (元々カラーコードの場合は除外)
 * @param {string} _color 色名
 * @returns {string}
 */
const colorToHex = (_color) => {

	// すでにカラーコードのものやパーセント表記、位置表記系を除外
	if (!isNaN(parseFloat(_color)) || isColorCd(_color) || hasAnglePointInfo(_color)) {
		return _color;
	}

	// 色_位置;透明度 (Ex: red 20%;255) の形式で取り込み
	// 透明度はカラーコード形式に変換してRGBの後ろに設定
	const tmpColor = _color.split(`;`);
	const colorSet = tmpColor[0].split(` `);
	return colorNameToCode(colorSet[0]) +
		(tmpColor.length > 1 ? byteToHex(setIntVal(tmpColor[1], 255)) : '') +
		(colorSet[1] !== undefined ? ` ${colorSet.slice(1).join(' ')}` : '');
};

/**
 * カラーコードの前パディング (旧Option Editor対応)
 * @param {boolean} _useFlg
 * @param {string} _colorStr 
 * @returns {string}
 */
const colorCdPadding = (_useFlg, _colorStr) => _useFlg ? `#${_colorStr.slice(1).padStart(6, `0`)}` : _colorStr;

/**
 * グラデーション用のカラーフォーマットを作成
 * @param {string} _colorStr 
 * @param {string[]} [object._defaultColorgrd=g_headerObj.defaultColorgrd]
 * @param {boolean} [object._colorCdPaddingUse=false]
 * @param {string} [object._objType='normal'] (normal: 汎用, titleMusic: タイトル曲名, titleArrow: タイトル矢印)
 * @param {boolean} [object._shadowFlg=false]
 * @returns {string}
 */
const makeColorGradation = (_colorStr, { _defaultColorgrd = g_headerObj.defaultColorgrd,
	_colorCdPaddingUse = false, _objType = `normal`, _shadowFlg = false } = {}) => {

	// |color_data=300,20,45deg:#ffff99:#ffffff:#9999ff@linear-gradient|
	// |color_data=300,20,#ffff99:#ffffff:#9999ff@radial-gradient|
	// |color_data=300,20,#ffff99:#ffffff:#9999ff@conic-gradient|

	if (_colorStr === `Default` || _colorStr === ``) {
		return _colorStr;
	}

	// 矢印の塗りつぶしの場合：透明度を50%にする
	// 背景矢印の場合       ：透明度を25%にする
	const alphaVal = (_shadowFlg && _objType !== `frz`) ? `80` : (_objType === `titleArrow` ? `40` : ``);

	let convertColorStr = ``;
	const tmpBackgroundStr = _colorStr.split(`;;`);

	// 色情報以外の部分を退避
	const addData = tmpBackgroundStr[1] !== undefined ? tmpBackgroundStr.slice(1).join(` `) : ``;
	if ([``, `-`, `none`].includes(tmpBackgroundStr[0]) ||
		tmpBackgroundStr[0].startsWith(`url(`) || tmpBackgroundStr[0].startsWith(`var(`)) {
		return addData;
	}

	// 色情報からグラデーションを作成
	const tmpColorStr = tmpBackgroundStr[0].split(`@`);
	const colorArray = tmpColorStr[0].split(`:`);
	colorArray.forEach((colorCd, j) => {
		colorArray[j] = colorCdPadding(_colorCdPaddingUse, colorToHex(colorCd.replaceAll(`0x`, `#`)));
		if (isColorCd(colorArray[j]) && colorArray[j].length === 7) {
			colorArray[j] += alphaVal;
		}
	});

	const gradationType = (tmpColorStr.length > 1 ? tmpColorStr[1] : `linear-gradient`);
	const defaultDir = `to ${(_objType === 'titleArrow' ? 'left' : 'right')}, `;
	if (colorArray.length === 1) {
		if (_objType === `titleMusic`) {
			convertColorStr = `${defaultDir}${colorArray[0]} 100%, #eeeeee${alphaVal} 0%`;
		} else if (_defaultColorgrd[0]) {
			convertColorStr = `${defaultDir}${colorArray[0]}, ${_defaultColorgrd[1]}${alphaVal}, ${colorArray[0]}`;
		} else {
			return colorArray[0];
		}
	} else {
		if (gradationType === `linear-gradient` && (isColorCd(colorArray[0]) || !hasAnglePointInfo(colorArray[0]))) {
			// "to XXXX" もしくは "XXXdeg(rad, grad, turn)"のパターン以外は方向を補完する
			convertColorStr = `${defaultDir}`;
		}
		convertColorStr += `${colorArray.join(', ')}`;
	}

	return `${hasVal(addData) ? `${addData} ` : ''}${gradationType}(${convertColorStr})`;
};

/*-----------------------------------------------------------*/
/* フォント設定                                          */
/*-----------------------------------------------------------*/

/**
 * 画面共通のフォント設定 (font-family設定を作成)
 * @param {string} [_priorityFont=''] 優先させるフォント名 
 * @returns {string}
 */
const getBasicFont = (_priorityFont = ``) =>
	[_priorityFont, g_headerObj.customFont, C_LBL_BASICFONT].filter(value => value !== ``).join(`,`);

/**
 * フォントサイズに応じた横幅を取得
 * @param {string} _str 
 * @param {number} _fontsize 
 * @param {string} _font 
 * @returns {number}
 */
const getStrWidth = (_str, _fontsize, _font) => {
	g_ctx.font = `${wUnit(_fontsize)} ${_font}`;
	return g_ctx.measureText(unEscapeHtml(_str)).width;
};

const getStrHeight = (_str, _fontsize, _font = getBasicFont()) => {
	g_ctx.font = `${wUnit(_fontsize)} ${_font}`;
	const lines = unEscapeHtml(_str).split(`<br>`);

	let totalHeight = 0;
	const lineGap = 1;

	lines.forEach((line, index) => {
		const metrics = g_ctx.measureText(line);

		// 基本の高さ（フォントサイズ）を取得
		// fontBoundingBox が使えれば正確ですが、なければ _fontsize を使用
		const h = metrics.fontBoundingBoxAscent
			? (metrics.fontBoundingBoxAscent + metrics.fontBoundingBoxDescent)
			: _fontsize;

		if (index < lines.length - 1) {
			totalHeight += h * lineGap; // 途中の行は行間を足す
		} else {
			totalHeight += h; // 最終行
		}
	});

	return totalHeight;
};

/**
 * Canvas上で使用する絵文字を取得
 * - HTMLのdiv要素に絵文字を設定することで、Canvas上で使用できるようにする
 * @param {string} _str 
 * @returns {string}
 */
const getEmojiForCanvas = _str => {
	const div = document.createElement(`div`);
	div.innerHTML = _str;
	const result = div.innerHTML;
	div.remove();
	return result;
};

/**
 * 複数行に跨る可能性のある文字列を、改行タグ付きの文字列とフォントサイズに変換
 * @param {string} _targetStr 
 * @param {number} _maxWidth 
 * @param {object} object
 * @param {string} [object.font=getBasicFont()]
 * @param {number} [object.maxSiz=14]
 * @param {number} [object.minSiz=5]
 * @param {number} [object.maxSizMulti=maxSiz]
 * @param {string} [object.prefix='']
 * @param {number} [object.len=30]
 * @param {string} [object.delim=' ']
 * @returns {[string, number]}
 */
const getFontSizeMulti = (_targetStr, _maxWidth, { font = getBasicFont(),
	maxSiz = 14, minSiz = 5, maxSizMulti = maxSiz, prefix = ``, len = 20, delim = ` ` } = {}) => {

	// _targetStr が長い場合のみ、その中身を 2つ に分解する
	if (_targetStr.length > len) {
		let breakNum = -1;
		const halfIndex = Math.floor(_targetStr.length / 2);

		// 文字列の中央から前に向かってスペースを探す
		for (let j = halfIndex; j > 0; j--) {
			if (_targetStr[j] === delim) {
				breakNum = j;
				break;
			}
		}
		// スペースがなければ、中央（よりやや左）で強制分割
		if (breakNum === -1) {
			breakNum = halfIndex;
		}
		const isSpace = _targetStr[breakNum] === delim;
		const firstPart = _targetStr.slice(0, breakNum);
		const secondPart = _targetStr.slice(isSpace ? breakNum + delim.length : breakNum);

		// 難易度名の中に <br> を仕込む
		_targetStr = `${firstPart}<br>${secondPart}`;
	}

	// 3. 最終的な文字列を結合（prefix と難易度名の1つ目の塊が1行目になる）
	const fullStr = `${prefix}${_targetStr}`;

	return [fullStr, getFontSize2(fullStr, _maxWidth, { font, maxSiz: _targetStr.includes(`<br>`) ? maxSizMulti : maxSiz, minSiz })];
};

/**
 * 指定した横幅に合ったフォントサイズを取得
 * @param {string} _str 
 * @param {number} _maxWidth 
 * @param {string} [object.font=getBasicFont()]
 * @param {number} [object.maxSiz=14]
 * @param {number} [object.minSiz=5]
 * @returns {number}
 */
const getFontSize2 = (_str, _maxWidth, { font = getBasicFont(), maxSiz = 14, minSiz = 5 } = {}) => {
	// 文字列を改行で分割（null/undefined 対策も含む）
	const lines = _str ? _str.split('<br>') : [];
	if (lines.length === 0) return maxSiz;

	// 大きいサイズから順に試す
	for (let siz = maxSiz; siz >= minSiz; siz--) {
		// すべての行が _maxWidth 以内に収まるかチェック
		const isFitAllLines = lines.every(line => _maxWidth >= getStrWidth(line, siz, font));

		if (isFitAllLines) {
			return siz;
		}
	}
	return minSiz;
};

/**
 * 配列中から最も長い文字列を抽出（本体では未使用）
 * @param {string[]} _array 
 * @returns {string}
 */
const getLongestStr = _array => {
	if (_array === undefined) {
		return ``;
	}
	return _array.reduce((longest, current) => {
		return current.length > longest.length ? current : longest;
	}, ``);
};

/**
 * 補足説明部分のラベル作成
 * @param {string} _id 
 * @param {string} _str 
 * @param {string} [object.altId=_id]
 * @param {number} [object.siz=g_limitObj.mainSiz] 
 * @returns {HTMLDivElement}
 */
const createDescDiv = (_id, _str, { altId = _id, siz = g_limitObj.mainSiz } = {}) =>
	createDivCss2Label(_id, _str, {
		...g_lblPosObj[altId],
		siz: getFontSize2(_str, g_lblPosObj[altId]?.w || g_sWidth, { maxSiz: siz }),
	});

/*-----------------------------------------------------------*/
/* ラベル・ボタン・オブジェクトの作成                           */
/*-----------------------------------------------------------*/

/**
 * 図形の描画 (div要素)
 * - 親divに対してこの関数の返却値に対してappendすることで描画される
 * @param {string} _id
 * @param {number} _x 
 * @param {number} _y 
 * @param {number} _width 
 * @param {number} _height 
 * @param {string[]} _classes
 * @returns {HTMLDivElement}
 */
const createDiv = (_id, _x, _y, _width, _height, _classes = []) => {
	const div = document.createElement(`div`);

	div.id = _id;
	const style = div.style;
	style.left = wUnit(_x);
	style.top = wUnit(_y);
	style.width = wUnit(_width);
	style.height = wUnit(_height);
	style.position = `absolute`;
	div.classList.add(..._classes);
	setUserSelect(style);

	return div;
};

/**
 * 空スプライト(ムービークリップ相当)の作成
 * - 作成済みの場合はすでに作成済のスプライトを返却する
 * @param {HTMLDivElement} _parentObj 親スプライト
 * @param {string} _newObjId 作成する子スプライト名
 * @param {number} [object.x=0]
 * @param {number} [object.y=0]
 * @param {number} [object.w=g_sWidth]
 * @param {number} [object.h=g_sHeight]
 * @param {string} [object.title]
 * @param {...any} [object.rest]
 * @param  {...any} _classes
 * @returns {HTMLDivElement}
 */
const createEmptySprite = (_parentObj, _newObjId, { x = 0, y = 0, w = g_sWidth, h = g_sHeight, title = ``, ...rest } = {}, ..._classes) => {
	if (document.getElementById(_newObjId) !== null) {
		changeStyle(_newObjId, { x, y, w, h, title, ...rest });
		return document.getElementById(_newObjId);
	}
	const div = createDiv(_newObjId, x, y, w, h, _classes);
	div.title = title;

	const style = div.style;
	style.pointerEvents = (title !== `` || rest?.overflow === C_DIS_AUTO)
		? C_DIS_AUTO : C_DIS_NONE;
	Object.keys(rest).forEach(property => style[property] = rest[property]);
	_parentObj.appendChild(div);

	return div;
};

/**
 * 階層スプライト（全体）の作成
 * @param {string} _baseName 
 * @param {number} _num 階層数
 * @param {number} [object.x=0]
 * @returns {HTMLDivElement}
 */
const createMultipleSprite = (_baseName, _num, { x = 0, priority = g_transPriority.layer } = {}) => {
	const sprite = createEmptySprite(divRoot, _baseName);
	for (let j = 0; j <= _num; j++) {
		createEmptySprite(sprite, `${_baseName}${j}`);
	}
	addTransform(_baseName, `root`, `translateX(${wUnit(x)})`, priority);
	return sprite;
};

/**
 * 親スプライト配下の子スプライトを全削除
 * @param {object} _parentObjName 親スプライト名
 */
const deleteChildspriteAll = _parentObjName => {

	const parentsprite = document.getElementById(_parentObjName);
	g_handler.removeByContainer(parentsprite);
	while (parentsprite.hasChildNodes()) {
		parentsprite.removeChild(parentsprite.firstChild);
	}
};

/**
 * div要素の削除
 * @param {object} _parentId 
 * @param {string} _idName 
 */
const deleteDiv = (_parentId, _idName) => {
	if (document.getElementById(_idName) !== null) {
		g_handler.removeByContainer(document.getElementById(_idName));
		_parentId.removeChild(document.getElementById(_idName));
	}
};

/**
 * user-select属性の値変更
 * @param {object} _style 
 * @param {string} _value 
 */
const setUserSelect = (_style, _value = C_DIS_NONE) => {
	_style.userSelect = _value;
	_style.webkitUserSelect = _value;
	_style.webkitTouchCallout = _value;
};

/**
 * 子div要素のラベル文字作成 (CSS版・拡張属性対応)
 * @param {string} _id 
 * @param {string} _text 
 * @param {number} [object.x=0]
 * @param {number} [object.y=0]
 * @param {number} [object.w=g_limitObj.setLblWidth]
 * @param {number} [object.h=g_limitObj.setLblHeight]
 * @param {number} [object.siz=g_limitObj.setLblSiz]
 * @param {number} [object.align='center']
 * @param {...any} [object.rest]
 * @param {...any} _classes 
 * @returns {HTMLDivElement}
 */
const createDivCss2Label = (_id, _text, { x = 0, y = 0, w = g_limitObj.setLblWidth, h = g_limitObj.setLblHeight,
	siz = g_limitObj.setLblSiz, align = C_ALIGN_CENTER, type = `text`, ...rest } = {}, ..._classes) => {
	const div = createDiv(_id, x, y, w, h, [g_cssObj.title_base, ..._classes]);

	const style = div.style;
	style.fontSize = wUnit(siz);
	style.fontFamily = getBasicFont();
	style.textAlign = `${align}`;
	style.pointerEvents = C_DIS_NONE;
	if (rest?.overflow === C_DIS_AUTO || type !== `text`) {
		style.pointerEvents = C_DIS_AUTO;
	}
	div.innerHTML = _text;
	Object.keys(rest).forEach(property => style[property] = rest[property]);

	return div;
};

/**
 * divをドラッグ可能にする関数
 * @param {string} _divName divのid名
 * @param {number} [minX=0]	ドラッグ可能な範囲の左端
 * @param {number} [minY=0]	ドラッグ可能な範囲の上端
 * @param {number} [maxX=g_sWidth]	ドラッグ可能な範囲の右端
 * @param {number} [maxY=g_sHeight]	ドラッグ可能な範囲の下端 
 */
const dragDiv = (_divName, { minX = 0, minY = 0, maxX = g_sWidth, maxY = g_sHeight } = {}) => {
	if (document.getElementById(_divName) === null) return;
	const div = document.getElementById(_divName);
	div.style.touchAction = `none`;
	div.onpointermove = evt => {
		if (evt.buttons) {
			const fullscreenScale = g_pseudoFullscreen.getScale();
			const currentX = div.style.left.endsWith(`px`) ? parseFloat(div.style.left) : div.offsetLeft;
			const currentY = div.style.top.endsWith(`px`) ? parseFloat(div.style.top) : div.offsetTop;
			const nextX = currentX + evt.movementX / fullscreenScale;
			const nextY = currentY + evt.movementY / fullscreenScale;
			const clampMaxX = (maxX === minX) ? maxX : (maxX - div.offsetWidth);
			const clampMaxY = (maxY === minY) ? maxY : (maxY - div.offsetHeight);
			const x = Math.min(Math.max(nextX, minX), clampMaxX);
			const y = Math.min(Math.max(nextY, minY), clampMaxY);
			div.style.left = wUnit(x);
			div.style.top = wUnit(y);
			div.style.position = 'absolute';
			div.draggable = false;
			div.setPointerCapture(evt.pointerId);

			g_posObj[_divName] = { x, y };
		}
	};
};

/**
 * 色付きオブジェクトの作成 (拡張属性対応)
 * @param {string} _id 
 * @param {number} [object.x=0]
 * @param {number} [object.y=0]
 * @param {number} [object.w=C_ARW_WIDTH]
 * @param {number} [object.h=C_ARW_WIDTH]
 * @param {string} [object.rotate='']
 * @param {string} [object.styleName='']
 * @param {...any} [object.rest]
 * @param {...any} _classes 
 * @returns {HTMLDivElement}
 */
const createColorObject2 = (_id,
	{ x = 0, y = 0, w = C_ARW_WIDTH, h = C_ARW_WIDTH, rotate = ``, styleName = ``,
		rotateEnabled = g_stateObj.rotateEnabled, ...rest } = {}, ..._classes) => {

	const div = createDiv(_id, x, y, w, h, _classes);
	const style = div.style;

	// 矢印・オブジェクト判定
	let charaStyle = `arrow${styleName}`;
	if (isNaN(parseFloat(rotate))) {
		const objData = rotate.split(`:`);
		rotate = setVal(objData[1], 0, C_TYP_FLOAT);
		charaStyle = `${objData[0]}${styleName}`;
	}
	if (rotateEnabled) {
		style.transform = `rotate(${rotate}deg)`;
	}

	style.maskImage = `url("${g_imgObj[charaStyle]}")`;
	style.maskSize = `contain`;
	style.webkitMaskImage = `url("${g_imgObj[charaStyle]}")`;
	style.webkitMaskSize = `contain`;
	style.pointerEvents = C_DIS_NONE;
	if (rest?.overflow === C_DIS_AUTO) {
		style.pointerEvents = C_DIS_AUTO;
	}
	Object.keys(rest).forEach(property => style[property] = rest[property]);
	setAttrs(div, { color: rest.background ?? ``, type: charaStyle, cnt: 0, });

	return div;
};

/**
 * ボタンの作成 (CSS版・拡張属性対応)
 * @param {string} _id 
 * @param {string} _text
 * @param {Function} _func
 * @param {number} [object.x]
 * @param {number} [object.y]
 * @param {number} [object.w=g_btnWidth() / 3]
 * @param {number} [object.h=g_limitObj.btnHeight]
 * @param {number} [object.siz=g_limitObj.btnSiz]
 * @param {string} [object.align='center']
 * @param {string} [object.title] ボタンオンマウス時のコメント
 * @param {string} [object.groupName] 画面名 (g_btnWaitFrameで定義しているプロパティ名を指定)
 * @param {boolean} [object.initDisabledFlg=true] ボタン有効化までの時間を設けるかどうか
 * @param {string} [object.ariaLabel=''] 支援技術向けの名前 (テキストだけでは用途が伝わらない場合に指定)
 * @param {boolean} [object.ariaHidden] 支援技術から隠すかどうか (デフォルト: 幅・高さが共に0のショートカット専用ボタンのとき true)
 * @param {Function} [object.resetFunc] カスタム処理後に実行する処理
 * @param {Function} [object.cxtFunc] 右クリック時に実行する処理
 * @param {...any} [object.rest]
 * @param {...any} _classes
 */
const createCss2Button = (_id, _text, _func = () => true, {
	x = 0, y = g_sHeight - 100, w = g_btnWidth() / 3, h = g_limitObj.btnHeight,
	siz = g_limitObj.btnSiz, align = C_ALIGN_CENTER, title = ``, groupName = g_currentPage, initDisabledFlg = true,
	ariaLabel = ``, ariaHidden = (w === 0 && h === 0),
	resetFunc = () => true, cxtFunc = () => true, ...rest } = {}, ..._classes) => {

	const div = createDiv(_id, x, y, w, h, [`button_common`, ..._classes]);
	div.innerHTML = _text;
	div.title = title;

	// 支援技術向け: 不可視のショートカット専用ボタンは隠し、それ以外は button として公開する
	// (tabindex は付与しない。Tab 等は画面別ショートカットで使用しているため、フォーカス移動の対象にはしない)
	if (ariaHidden) {
		div.setAttribute(`aria-hidden`, `true`);
	} else {
		div.setAttribute(`role`, `button`);
		if (hasVal(ariaLabel)) {
			div.setAttribute(`aria-label`, ariaLabel);
		}
	}

	const style = div.style;
	style.textAlign = align;
	style.fontSize = wUnit(siz);
	style.fontFamily = getBasicFont();
	style.pointerEvents = C_DIS_AUTO;
	if (rest.animationName !== undefined) {
		style.animationDuration = `1s`;
	}
	Object.keys(rest).forEach(property => style[property] = rest[property]);

	// ボタン有効化操作
	if (initDisabledFlg) {
		if (!g_btnWaitFrame[groupName] ||
			g_btnWaitFrame[groupName].b_frame === 0 ||
			(g_initialFlg && g_btnWaitFrame[groupName].initial)) {
		} else {
			style.pointerEvents = C_DIS_NONE;
			// 待機中であることを示す。setButtonDisabled で有効に切り替えても、待機が終わるまでは有効にしない
			div.setAttribute(`data-init-wait`, `true`);
			g_timerHandler.setTimeout(() => {
				div.removeAttribute(`data-init-wait`);
				// 待機中に setButtonDisabled で無効化された場合は、有効化しない
				style.pointerEvents = div.getAttribute(`aria-disabled`) === `true` ? C_DIS_NONE : (rest.pointerEvents ?? C_DIS_AUTO);
			}, g_btnWaitFrame[groupName].b_frame * 1000 / g_fps);
		}
	}

	// ボタンを押したときの動作
	g_handler.addListener(div, `click`, evt => {
		// 無効状態では、支援技術やプログラムからのクリックも受け付けない
		if (div.getAttribute(`aria-disabled`) === `true`) {
			return;
		}
		if (!setBoolVal(g_btnDeleteFlg[_id])) {
			_func(evt);
		}
		if (typeof g_btnAddFunc[_id] === C_TYP_FUNCTION) {
			g_btnAddFunc[_id](evt, _func, resetFunc);
		}
		if (!setBoolVal(g_btnDeleteFlg[_id])) {
			resetFunc(evt);
		}
	});
	g_btnFunc.base[_id] = _func;
	g_btnFunc.reset[_id] = resetFunc;

	// 右クリック時の処理
	div.oncontextmenu = evt => {
		if (typeof cxtFunc === C_TYP_FUNCTION) {
			if (!setBoolVal(g_cxtDeleteFlg[_id])) {
				cxtFunc(evt);
			}
			if (typeof g_cxtAddFunc[_id] === C_TYP_FUNCTION) {
				g_cxtAddFunc[_id](evt, cxtFunc);
			}
			g_btnFunc.cxt[_id] = cxtFunc;

		} else if (typeof g_cxtAddFunc[_id] === C_TYP_FUNCTION) {
			g_cxtAddFunc[_id](evt);
		}
		return false;
	};

	return div;
};

/**
 * ボタン(及びその入力欄)の有効・無効の切替
 * - pointer-events / 見た目 / aria-disabled を一括で切り替える
 * - 無効時のクリックは createCss2Button 側で無視されるため、支援技術やショートカットからも実行されない
 * - 無効にする理由(_reason)ごとに状態を持ち、理由が1つでも残っている間は無効のままとする
 *   (例: リングのみ譜面による無効化と、設定自体の無効化 (xxxUse: false) や今後の譜面別の無効化が重なっても、
 *    片方を解除しただけでは有効に戻らない)
 * @param {HTMLElement|null} _el
 * @param {boolean} _disabled
 * @param {boolean} [object.dim=true] 無効時に薄く表示するか
 * @param {string} [object.reason=`default`] 無効にする理由 (同じ理由で有効・無効を切り替える)
 */
const setButtonDisabled = (_el, _disabled, { dim = true, reason = `default` } = {}) => {
	if (_el === null || _el === undefined) {
		return;
	}
	const disabled = updateDisabledReasons(_el, _disabled, reason);
	if (disabled) {
		_el.setAttribute(`aria-disabled`, `true`);
	} else {
		_el.removeAttribute(`aria-disabled`);
	}
	if (_el instanceof HTMLInputElement) {
		_el.disabled = disabled;
	}
	// 初期待機中 (createCss2Button の initDisabledFlg) のボタンは、待機が終わるまで pointer-events を戻さない
	_el.style.pointerEvents = disabled || _el.hasAttribute(`data-init-wait`) ? C_DIS_NONE : C_DIS_AUTO;
	_el.style.opacity = disabled && dim ? 0.4 : ``;
};

/**
 * 要素の「無効にしている理由」の一覧 (data-disabled-by 属性) を更新する
 * - ボタン (setButtonDisabled)、設定名ラベル・ショートカットキー表示 (setSettingDisabled) で共通
 * @param {HTMLElement} _el
 * @param {boolean} _disabled
 * @param {string} _reason
 * @returns {boolean} 理由が1つでも残っている (= 無効のまま) 場合 true
 */
const updateDisabledReasons = (_el, _disabled, _reason) => {
	const reasons = new Set((_el.getAttribute(`data-disabled-by`) ?? ``).split(` `).filter(val => val !== ``));
	if (_disabled) {
		reasons.add(_reason);
	} else {
		reasons.delete(_reason);
	}
	if (reasons.size > 0) {
		_el.setAttribute(`data-disabled-by`, [...reasons].join(` `));
	} else {
		_el.removeAttribute(`data-disabled-by`);
	}
	return reasons.size > 0;
};

/**
 * オブジェクトのスタイル一括変更
 * @param {string} _id 
 * @param {number} [object.x]
 * @param {number} [object.y]
 * @param {number} [object.w]
 * @param {number} [object.h]
 * @param {string} [object.align]
 * @param {string} [object.title]
 * @param {...any} [object.rest]
 */
const changeStyle = (_id, { x, y, w, h, siz, align, title, ...rest } = {}) => {
	const div = document.getElementById(_id);
	const style = div.style;

	const obj = {
		left: x,
		top: y,
		width: w,
		height: h,
		fontSize: siz,
	};
	Object.keys(obj).filter(property => setVal(obj[property], ``, C_TYP_FLOAT) !== ``)
		.forEach(property => style[property] = wUnit(obj[property]));

	if (align !== undefined) {
		style.textAlign = `${align}`;
	}
	if (title !== undefined) {
		div.title = title;
	}
	Object.keys(rest).forEach(property => style[property] = rest[property]);
};

/**
 * タイトル文字描画
 * @param {string} _id 
 * @param {string} _titlename 
 * @param {number} _x 
 * @param {number} _y 
 * @param {...any} [_classes]
 */
const getTitleDivLabel = (_id, _titlename, _x, _y, ..._classes) =>
	createDivCss2Label(_id, _titlename, { x: _x, y: _y, w: g_sWidth, h: 50, siz: g_limitObj.btnSiz }, ..._classes);

/**
 * ローディング文字用ラベルの作成
 * @returns {HTMLDivElement}
 */
const getLoadingLabel = () => createDivCss2Label(`lblLoading`, g_lblNameObj.nowLoading, {
	x: 0, y: g_sHeight - 40, w: g_sWidth, h: g_limitObj.setLblHeight,
	siz: g_limitObj.setLblSiz, align: C_ALIGN_RIGHT,
});

/**
 * Canvasの作成 (拡張属性対応)
 * @param {string} _id 
 * @param {number} [object.x=0]
 * @param {number} [object.y=0]
 * @param {number} [object.w]
 * @param {number} [object.h]
 * @param {string} [object.position='absolute']
 * @param {...any} [object.rest]
 * @returns {HTMLCanvasElement}
 */
const createCanvas = (_id, { x = 0, y = 0, w, h, position = `absolute`, ...rest } = {}) => {
	const cvs = document.createElement(`canvas`);
	if (_id) cvs.id = _id;
	cvs.style.display = `block`;

	if (position) {
		cvs.style.position = position;
		cvs.style.left = wUnit(x);
		cvs.style.top = wUnit(y);
	}

	applyCanvasSize(cvs, w, h);
	Object.keys(rest).forEach(property => cvs.style[property] = rest[property]);

	return cvs;
};

/**
 * 指定された高さに基づいて分割されたCanvasリストを生成する
 * @param {number} _width
 * @param {number} _totalHeight
 * @return {object[]} 分割されたCanvasとそのコンテキスト、オフセット情報を含むリスト
 */
const createSplitCanvases = (_width, _totalHeight) => {
	// バックバッファ（実際のピクセル数）の最大値を 8000 に設定（iOS Safari 8192px 対策）
	const BACKING_STORE_LIMIT = 8000;

	// 論理上の最大高さ（CSSピクセル）を計算
	// g_dpr=2なら4000px、g_dpr=3なら2666px が1枚の限界になる
	const maxLogicalHeight = Math.max(1, Math.floor(BACKING_STORE_LIMIT / g_dpr));
	if (_totalHeight <= 0) return [];

	const count = Math.ceil(_totalHeight / maxLogicalHeight);
	const id = Math.random().toString(36).substring(2, 10); // ランダムなIDを生成
	const list = [];

	for (let i = 0; i < count; i++) {
		// 残りの高さを計算
		const logicalH = (i === count - 1)
			? _totalHeight - (maxLogicalHeight * i)
			: maxLogicalHeight;

		const cvs = createCanvas(`${id}_${i}`, { w: _width, h: logicalH, position: null });

		list.push({
			canvas: cvs,
			ctx: cvs.getContext(`2d`),
			offsetTop: i * maxLogicalHeight,
			logicalHeight: logicalH
		});
	}
	return list;
};

// ctxの任意プロパティのキャッシュ
const g_ctxPropCache = {};

/**
 * ctxの任意プロパティをキャッシュ付きで設定（同一キーなら代入をスキップ）
 * @param {CanvasRenderingContext2D} _ctx 
 * @param {string} _prop 
 * @param {any} _key 
 * @param {Function} _computeValue 
 */
const setCtxProp = (_ctx, _prop, _key, _computeValue = () => _key) => {
	const cache = (g_ctxPropCache[_prop] ??= new WeakMap());
	if (cache.get(_ctx) !== _key) {
		_ctx[_prop] = _computeValue();
		cache.set(_ctx, _key);
	}
};

/**
 * Canvasの実ピクセルサイズ・表示サイズを設定し、scale済みのcontextを返す
 * @param {HTMLCanvasElement} cvs
 * @param {number} w
 * @param {number} h
 * @returns {CanvasRenderingContext2D}
 */
const applyCanvasSize = (cvs, w, h) => {
	cvs.width = w * g_dpr;
	cvs.height = h * g_dpr;
	cvs.style.width = wUnit(w);
	cvs.style.height = wUnit(h);

	const ctx = cvs.getContext(`2d`);
	// width/height代入によりctx状態がリセットされるため、setCtxPropのキャッシュも同期して破棄
	Object.values(g_ctxPropCache).forEach(cache => cache.delete(ctx));
	ctx.scale(g_dpr, g_dpr);
	return ctx;
};

/**
 * 指定スタイルでテキストを描画する共通関数（font文字列は呼び出し側で完成させて渡す）
 * @param {CanvasRenderingContext2D} _ctx
 * @param {string} _text
 * @param {number} _x
 * @param {number} _y
 * @param {object} [object]
 * @param {string} [object.font]
 * @param {string} [object.color]
 * @param {string} [object.align=C_ALIGN_LEFT]
 * @param {string} [object.baseline]
 */
const fillCanvasTextRaw = (_ctx, _text, _x, _y, { font, color, align = C_ALIGN_LEFT, baseline } = {}) => {
	if (font !== undefined) setCtxProp(_ctx, `font`, font);
	if (color !== undefined) setCtxProp(_ctx, `fillStyle`, color);
	setCtxProp(_ctx, `textAlign`, align);
	setCtxProp(_ctx, `textBaseline`, baseline);
	_ctx.fillText(_text, _x, _y);
};

/**
 * wUnit/getBasicFont前提のテキスト描画（既存呼び出し元向け）
 * @param {CanvasRenderingContext2D} _ctx
 * @param {string} _text
 * @param {number} _x
 * @param {number} _y
 * @param {object} [object]
 * @param {number} [object.siz=15]
 * @param {string} [object.font]
 * @param {string} [object.color]
 * @param {string} [object.align=C_ALIGN_LEFT]
 * @param {string} [object.baseline]
 */
const fillCanvasText = (_ctx, _text, _x, _y, { siz = 15, font, color, align = C_ALIGN_LEFT, baseline } = {}) =>
	fillCanvasTextRaw(_ctx, _text, _x, _y, {
		font: `${wUnit(siz)} ${getBasicFont(font)}`,
		color, align, baseline,
	});

/**
 * 画像表示
 * @param {string} _id 
 * @param {string} _imgPath 
 * @param {number} _x 
 * @param {number} _y 
 * @param {number} _width 
 * @param {number} _height 
 * @returns {HTMLDivElement}
 */
const createImg = (_id, _imgPath, _x, _y, _width, _height) => {
	const div = createDiv(_id, _x, _y, _width, _height);
	div.innerHTML =
		`<img id="${_id}img" src="${_imgPath}" style="width:${wUnit(_width)};height:${wUnit(_height)}"` +
		`${g_isFile ? `` : ` crossOrigin="anonimous"`}>`;

	return div;
};

/**
 * ColorPickerの作成
 * @param {string} _parentObj
 * @param {string} _id
 * @param {Function} _func 
 * @param {number} [object.x=0]
 * @param {number} [object.y=0]
 * @returns {HTMLInputElement}
 */
const createColorPicker = (_parentObj, _id, _func, { x = 0, y = 0 } = {}) => {
	const picker = document.createElement(`input`);
	picker.setAttribute(`type`, `color`);
	picker.id = _id;
	picker.style.left = wUnit(x);
	picker.style.top = wUnit(y);
	picker.style.position = `absolute`;
	picker.style.pointerEvents = C_DIS_AUTO;
	g_handler.addListener(picker, `change`, _func);
	_parentObj.appendChild(picker);
	return picker;
};

/**
 * イベントハンドラ用オブジェクト
 * 参考: http://webkatu.com/remove-eventlistener/
 * 
 * - イベントリスナー作成時にリスナーキー(key)を発行する
 * - 削除時は発行したリスナーキーを指定して削除する
 */
const g_handler = (() => {
	const events = {};
	let key = 0;

	return {
		/**
		 * イベントリスナーへの追加
		 * @param {EventTarget} _target 
		 * @param {string} _type 
		 * @param {EventListenerOrEventListenerObject} _listener 
		 * @param {boolean|AddEventListenerOptions} [_options=false] 
		 * @returns {number}
		 */
		addListener: (_target, _type, _listener, _options = false) => {
			_target.addEventListener(_type, _listener, _options);
			events[key] = {
				target: _target,
				type: _type,
				listener: _listener,
				options: _options // boolean/objectどちらでもそのまま保持
			};
			return key++;
		},
		/**
		 * イベントリスナーの削除
		 * @param {number} key 
		 */
		removeListener: key => {
			if (key in events) {
				const e = events[key];
				e.target.removeEventListener(e.type, e.listener, e.options);
				delete events[key];
			}
		},
		/**
		 * すべてのイベントリスナーを削除
		 */
		removeAll: () => {
			Object.values(events).forEach(e => {
				e.target.removeEventListener(e.type, e.listener, e.options);
			});
			for (const k in events) delete events[k];
		},
		/**
		 * 指定した要素配下（自身含む）のイベントリスナーをまとめて削除
		 * @param {HTMLDivElement} _container 
		 */
		removeByContainer: _container => {
			Object.entries(events).forEach(([k, e]) => {
				// WindowやVisualViewportなど、Node以外を対象にしたリスナーは対象外
				if (e.target instanceof Node && _container.contains(e.target)) {
					e.target.removeEventListener(e.type, e.listener, e.options);
					delete events[k];
				}
			});
		}
	};
})();

// setInterval/setTimeout版
const g_timerHandler = (() => {
	const timers = {}; // key -> { id, type: 'interval' | 'timeout' }
	let key = 0;

	const clearByType = entry => {
		if (entry.type === 'interval') {
			clearInterval(entry.id);
		} else {
			clearTimeout(entry.id);
		}
	};

	const clear = key => {
		if (key in timers) {
			clearByType(timers[key]);
			delete timers[key];
		}
	};

	return {
		setInterval: (_callback, _ms) => {
			const id = setInterval(_callback, _ms);
			timers[key] = { id, type: 'interval' };
			return key++;
		},
		setTimeout: (_callback, _ms, ..._args) => {
			const id = setTimeout(() => {
				_callback(..._args);
				delete timers[myKey]; // 発火し終わったら自動で登録簿から消す
			}, _ms);
			const myKey = key;
			timers[key] = { id, type: 'timeout' };
			return key++;
		},
		clear,
		clearInterval: clear,
		clearTimeout: clear,
		clearAll: () => {
			Object.values(timers).forEach(clearByType);
			for (const k in timers) delete timers[k];
		}
	};
})();

// requestAnimationFrame版
const g_rafHandler = (() => {
	const loops = {};
	let key = 0;

	return {
		start: _callback => {
			const myKey = key++;
			function loop() {
				if (!(myKey in loops)) return; // clearAll済みなら自然停止
				_callback();
				loops[myKey] = requestAnimationFrame(loop);
			}
			loops[myKey] = requestAnimationFrame(loop);
			return myKey;
		},
		stop: key => {
			if (key in loops) {
				cancelAnimationFrame(loops[key]);
				delete loops[key];
			}
		},
		stopAll: () => {
			Object.values(loops).forEach(id => cancelAnimationFrame(id));
			for (const k in loops) delete loops[k];
		}
	};
})();

/**
 * キーコントロールの初期化
 */
const resetKeyControl = () => {
	document.onkeyup = () => { };
	document.onkeydown = evt => {
		evt.preventDefault();
		return blockCode(transCode(evt));
	};
	g_inputKeyBuffer = {};
};

/**
 * Canvasのベース背景を作成
 * @param {CanvasRenderingContext2D} _ctx
 * @param {number} [object.w=g_sWidth]
 * @param {number} [object.h=g_sHeight] 
 */
const makeBgCanvas = (_ctx, { w = g_sWidth, h = g_sHeight } = {}) => {
	const grd = _ctx.createLinearGradient(0, 0, 0, h);
	grd.addColorStop(0, `#000000`);
	grd.addColorStop(1, `#222222`);
	_ctx.fillStyle = grd;
	_ctx.fillRect(0, 0, w, h);
};

/**
 * 画面上の描画・オブジェクトを全てクリアし、背景を再描画
 * - divオブジェクト(ボタンなど)はdivRoot配下で管理しているため、子要素のみを全削除している。
 * - dicRoot自体を削除しないよう注意すること。
 * - 再描画時に共通で表示する箇所はここで指定している。
 * @param {string} [_customDisplayName=''] 画面名(メイン画面: 'Main', それ以外: 空)
 */
const clearWindow = (_customDisplayName = ``) => {
	if (g_currentPage === `main`) {
		divRoot.classList.remove(`gamePaused`);
		stopRingKeepAlive();
		g_ringTouchCleanup?.();
		g_ringTouchCleanup = null;
	}
	g_laneTouchCleanup?.();
	g_laneTouchCleanup = null;
	resetLaneTouch();
	closeDisplayPreview();
	closeHelpPane();
	resetKeyControl();
	resetTransform();
	resetXY();

	// ボタン、オブジェクトをクリア (divRoot配下のもの)
	deleteChildspriteAll(`divRoot`);
	divRoot.style.perspective = ``;
	divRoot.style.perspectiveOrigin = ``;

	// 拡張範囲を取得
	const diffX = (_customDisplayName === `Main` && g_workObj.nonDefaultSc ?
		g_headerObj.scAreaWidth * (g_headerObj.playingLayout ? 2 : 1) : 0);

	const getLayerWithClear = (_name) => {
		const layer = document.getElementById(_name);
		const ctx = layer.getContext(`2d`);
		ctx.clearRect(0, 0, layer.width, g_sHeight);
		return ctx;
	};

	if (document.getElementById(`layer0`) !== null) {

		// レイヤー情報取得
		const l0ctx = getLayerWithClear(`layer0`);

		if (document.getElementById(`layer1`) !== null) {
			const l1ctx = getLayerWithClear(`layer1`);

			// 線画 (title-line)
			l1ctx.beginPath();
			l1ctx.strokeStyle = `#cccccc`;
			l1ctx.moveTo(0, 0);
			l1ctx.lineTo(layer1.width, 0);
			l1ctx.stroke();

			l1ctx.beginPath();
			l1ctx.strokeStyle = `#cccccc`;
			l1ctx.moveTo(0, g_sHeight);
			l1ctx.lineTo(layer1.width, g_sHeight);
			l1ctx.stroke();
		}
		if (document.getElementById(`layer2`) !== null) {
			getLayerWithClear(`layer2`);
		}

		// 画面背景を指定 (background-color)
		$id(`canvas-frame`).width = wUnit(g_sWidth + diffX);
		layer0.width = g_sWidth + diffX;
		if (!g_headerObj[`customBack${_customDisplayName}Use`]) {
			makeBgCanvas(l0ctx, { w: g_sWidth + diffX });
		}
	}

	// 背景を再描画
	g_btnAddFunc = {};
	g_btnDeleteFlg = {};
	g_cxtAddFunc = {};
	g_cxtDeleteFlg = {};

	if (document.getElementById(`layer0`) === null ||
		(!g_headerObj[`customBack${_customDisplayName}Use`] && !g_headerObj.defaultSkinFlg)) {

		$id(`canvas-frame`).width = wUnit(g_sWidth + diffX);
		createEmptySprite(divRoot, `divBack`, { w: g_sWidth + diffX });
	}

	// CSSスタイルの初期化
	Object.keys(g_cssBkProperties).forEach(prop =>
		document.documentElement.style.setProperty(prop, g_cssBkProperties[prop]));

	Object.keys(g_headerObj).filter(val => val.startsWith(`--`) && hasVal(g_headerObj[val])).forEach(prop =>
		document.documentElement.style.setProperty(prop, getCssCustomProperty(prop, g_headerObj[prop])));

	// 疑似フルスクリーン表示中は#canvas-frameの幅変更に追従
	g_pseudoFullscreen.fit();
	// ページ遷移時は各画面の初期化でg_currentPageが更新された後、右上ボタンへ状態を反映する
	Promise.resolve().then(() => g_pseudoFullscreen.updateControls(_customDisplayName === `Main`));

	// 画面遷移後にインスペクタを一度だけ更新
	if (g_isDebug) g_idInspector.schedule();
};

/**
 * CSSカスタムプロパティの値を作成
 * @param {string} _prop 
 * @param {string} _propData 
 * @returns {string}
 */
const getCssCustomProperty = (_prop, _propData) =>
	document.documentElement.style.getPropertyValue(_propData) || (g_cssBkProperties[_propData] ?? (
		_prop.endsWith(`-x`) ? _propData : reviseCssText(makeColorGradation(_propData, { _defaultColorgrd: false }))
	));

/**
 * CSSカスタムプロパティの値をオブジェクトへ退避
 */
const getCssCustomProperties = () => {
	try {
		const htmlStyle = document.documentElement.computedStyleMap();
		for (const [propertyName, value] of htmlStyle.entries()) {
			if (/^--/.test(propertyName)) {
				g_cssBkProperties[propertyName] = value.toString();
			}
		}
	} catch (error) {

		try {
			// FirefoxではcomputedStyleMapが使えないため、
			// CSSの全スタイルシート定義から :root がセレクタのルールを抽出し、カスタムプロパティを抽出
			const sheets = document.styleSheets;
			Array.from(sheets).filter(sheet => !g_isFile && sheet.href !== null &&
				sheet.href.includes(`danoni_skin_`) && sheet.cssRules).forEach(sheet => {
					for (const rule of sheet.cssRules) {
						if (rule.selectorText === ':root') {
							for (let i = 0; i < rule.style.length; i++) {
								const propertyName = rule.style.item(i);
								if (/^--/.test(propertyName)) {
									g_cssBkProperties[propertyName] = rule.style.getPropertyValue(propertyName);
								}
							}
						}
					}
				});
		} catch (error) {
			// 上記でもNGの場合は何もしない
		}
	}
};

/**
* クリップボードへのコピー処理
* @param {string} _text コピーする文字列
* @returns {Promise<boolean>} コピーに成功した場合は true
*/
const writeClipboardText = async _text => {
	try {
		await navigator.clipboard.writeText(_text);
		return true;
	} catch (error) {
		// Clipboard APIが使えない場合は従来の方法で代替
		const area = document.createElement(`textarea`);
		try {
			area.value = _text;
			document.body.appendChild(area);
			area.select();
			return document.execCommand(`copy`);
		} finally {
			area.remove();
		}
	}
};

/**
 * クリップボードコピー関数
 * 入力値をクリップボードへコピーし、メッセージを表示
 * @param {string} _textVal 入力値
 * @param {string} _msg
 */
const copyTextToClipboard = async (_textVal, _msg) => {
	try {
		await writeClipboardText(_textVal);
	} finally {
		makeInfoWindow(_msg, `leftToRightFade`);
	}
};

/**
 * フレーム数を時間表示へ変換
 * @param {number} _frame 
 * @returns {string}
 */
const transFrameToTimer = _frame => {
	const minutes = Math.floor(_frame / g_fps / 60);
	const seconds = `${Math.floor((_frame / g_fps) % 60)}`.padStart(2, `0`);
	return `${minutes}:${seconds}`;
};

/**
 * 疑似タイマー表記をフレーム数へ変換
 * |endFrame=1:35.20|
 * @param {string} _str 
 * @returns {number|string}
 */
const transTimerToFrame = _str => {
	if (_str.indexOf(`:`) !== -1) {
		const tmpTimes = _str.split(`:`);
		if (tmpTimes[1].indexOf(`.`) !== -1) {
			const tmpSeconds = tmpTimes[1].split(`.`);
			return g_fps * (Number(tmpTimes[0]) * 60 + Number(tmpSeconds[0])) + Number(tmpSeconds[1]);
		} else {
			return g_fps * (Number(tmpTimes[0]) * 60 + Number(tmpTimes[1]));
		}
	}
	return _str;
};

/**
 * 警告用ウィンドウ（汎用）を表示
 * @param {string} _text 
 * @param {boolean} [object.resetFlg=false] 警告リストをクリアして再作成
 * @param {boolean} [object.backBtnUse=false] Backボタンを付与
 */
const makeWarningWindow = (_text = ``, { resetFlg = false, backBtnUse = false } = {}) => {
	const displayName = (g_currentPage === `initial` ? `title` : g_currentPage);
	if (_text !== ``) {
		if (resetFlg) {
			g_errMsgObj[displayName] = [_text];
		} else if (g_errMsgObj[displayName].findIndex(val => val === _text) === -1) {
			g_errMsgObj[displayName].push(_text);
		}
	}
	if (g_errMsgObj[displayName].length > 0) {
		divRoot.appendChild(setWindowStyle(`<p>${g_errMsgObj[displayName].join('</p><p>')}</p>`, `#ffcccc`, `#660000`));
		setUserSelect(lblWarning.style, `text`);
	}
	if (backBtnUse) {
		// タイトルバック用ボタン
		divRoot.appendChild(createCss2Button(`btnBack`, g_lblNameObj.b_back, () => true, {
			resetFunc: () => titleInit(),
		}, g_cssObj.button_Back));
	}
};

/**
 * お知らせウィンドウ（汎用）を表示
 * @param {string} _text 
 * @param {string} _animationName
 * @param {string} [object._backColor='#ccccff']
 * @param {string} [object._textColor='#000066']
 * @param {string} [object._pointerEvents=C_DIS_NONE]
 * @param {number} [object._x=0]
 * @param {number} [object._y=0]
 * @param {number} [object._w=g_btnWidth()]
 */
const makeInfoWindow = (_text, _animationName = ``, {
	_backColor = `#ccccff`, _textColor = `#000066`, _pointerEvents = C_DIS_NONE, _x = g_btnX(), _y = 0, _w = g_btnWidth()
} = {}) => {
	const lblWarning = setWindowStyle(`<p>${_text}</p>`, _backColor, _textColor, C_ALIGN_CENTER, { _x, _y, _w });
	lblWarning.style.pointerEvents = _pointerEvents;

	if (_animationName !== ``) {
		lblWarning.style.animationName = _animationName;
		lblWarning.style.animationDuration = `2.5s`;
		lblWarning.style.animationFillMode = `forwards`;
		lblWarning.style.animationTimingFunction = `cubic-bezier(1.000, 0.000, 0.000, 1.000)`;
	}
	divRoot.appendChild(lblWarning);
};

/**
 * 警告ウィンドウのスタイル設定
 * @param {string} _text 
 * @param {string} _bkColor 
 * @param {string} _textColor 
 * @param {string} _align
 * @param {number} [object._x=g_btnX()]
 * @param {number} [object._y=0]
 * @param {number} [object._w=g_btnWidth()]
 * @returns {HTMLDivElement}
 */
const setWindowStyle = (_text, _bkColor, _textColor, _align = C_ALIGN_LEFT, { _x = g_btnX(), _y = 0, _w = g_btnWidth() } = {}) => {

	deleteDiv(divRoot, `lblWarning`);

	// ウィンドウ枠の行を取得するために一時的な枠を作成
	const tmplbl = createDivCss2Label(`lblTmpWarning`, _text, {
		x: _x, y: 70, w: _w, h: 20, siz: g_limitObj.mainSiz, lineHeight: wUnit(15), fontFamily: getBasicFont(),
		whiteSpace: `normal`,
	});
	divRoot.appendChild(tmplbl);
	const range = new Range();
	range.selectNode(tmplbl);

	// ウィンドウ枠の行を元に縦の長さを決定(150pxを超えた場合は縦スクロールバーを付与)
	const warnHeight = Math.min(150, Math.max(range.getClientRects().length,
		_text.split(`<br>`).length + _text.split(`<p>`).length - 1) * 21);
	const lbl = createDivCss2Label(`lblWarning`, _text, {
		x: _x, y: 70 + _y, w: _w, h: warnHeight, siz: g_limitObj.mainSiz, backgroundColor: _bkColor,
		opacity: 0.9, lineHeight: wUnit(15), color: _textColor, align: _align, fontFamily: getBasicFont(),
		whiteSpace: `normal`, pointerEvents: C_DIS_AUTO,
	});
	if (warnHeight === 150) {
		lbl.style.overflow = C_DIS_AUTO;
	}

	// 一時的な枠を削除
	divRoot.removeChild(tmplbl);

	return lbl;
};

/**
 * キー数基礎情報の取得
 * @returns {{ 
 * 	keyCtrlPtn: string, keyNum: number, posMax: number,
 * 	divideCnt: number, keyGroupMaps: string[], keyGroupList: string[] 
 * }}
 */
const getKeyInfo = () => {
	const keyCtrlPtn = `${g_keyObj.currentKey}_${g_keyObj.currentPtn}`;
	const keyNum = g_keyObj[`${g_keyObj.defaultProp}${keyCtrlPtn}`].length;
	const posMax = g_keyObj[`divMax${keyCtrlPtn}`] ?? Math.max(...g_keyObj[`pos${keyCtrlPtn}`]) + 1;
	const divideCnt = g_keyObj[`div${keyCtrlPtn}`] - 1;
	const keyGroupMaps = setVal(g_keyObj[`keyGroup${keyCtrlPtn}`], fillArray(keyNum, [`0`]), C_TYP_STRING);
	const keyGroupList = makeDedupliArray(keyGroupMaps.flat()).sort((a, b) => parseInt(a) - parseInt(b));

	return {
		keyCtrlPtn, keyNum, posMax, divideCnt, keyGroupMaps, keyGroupList,
	};
};

/*-----------------------------------------------------------*/
/* デバッグ用: IDインスペクタ (g_isDebug時のみ)                */
/*-----------------------------------------------------------*/

/**
 * 画面上のID付き要素を可視化するデバッグ機能
 * - Alt+Shift+I : OFF -> Hover(ホバー表示) -> All(一括表示) -> OFF の順に切替
 * - Alt+Shift+C : コンテナ(見た目を持たない階層用の要素)も対象にするかを切替
 * - Alt+クリック : IDをコピー (Shiftも押すと divRoot からのパスをコピー)。通常のクリックは素通し
 *
 * 見えている要素だけを対象にする判定:
 * - 表示状態 (visibility / 祖先を含む opacity / overflow による切り抜き) を getComputedStyle で確認
 * - 重なり順は「文書順 = 描画順」と見做す。ポインタ位置を含む要素のうち、
 *   背景・文字・canvas等の「描画物」を持つ最も手前の要素を採用し、それより奥の要素は隠れていると判断
 * - divRoot の外(body直下)に描画し、既存DOMのスタイル・クラスは変更しない
 */
const g_idInspector = (() => {
	const MODES = [`off`, `hover`, `all`];
	const OVERLAY_ID = `danoniIdInspector`;
	const PATH_DEPTH = 4;
	const LABEL_FONT = 11;
	const SCROLL_TIMER_MS = 150;

	let mode = 0;
	let containerFlg = false;
	let overlay = null, canvas = null, box = null, label = null, toast = null, status = null;
	let rafId = null, observer = null, observeTimer = null, toastTimer = null;
	let scrollTimer = null, scrollListener = null, scrollOnly = false;
	let counts = { labeled: 0, total: 0 };
	let bound = false;
	let cache = new Map();
	const pointer = { x: 0, y: 0, valid: false };
	let hoverIdx = 0, hoverKey = ``;   // Hoverモードの候補選択位置と、その候補組の識別キー

	/*-------------------------------------------------------*/
	/* 矩形・色の補助関数                                      */
	/*-------------------------------------------------------*/

	const intersect = (a, b) => ({
		left: Math.max(a.left, b.left), top: Math.max(a.top, b.top),
		right: Math.min(a.right, b.right), bottom: Math.min(a.bottom, b.bottom),
	});
	const isEmpty = r => r.right <= r.left || r.bottom <= r.top;
	const contains = (r, x, y) => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
	const area = r => (r.right - r.left) * (r.bottom - r.top);

	/** computed color のアルファ値 (rgba(r, g, b, a) / rgb(r g b / a) 形式に対応) */
	const colorAlpha = _color => {
		if (_color === `transparent`) return 0;
		let m = _color.match(/^rgba\(.*,\s*([\d.]+)\s*\)$/);
		if (m !== null) return parseFloat(m[1]);
		m = _color.match(/\/\s*([\d.]+)(%?)\s*\)$/);
		if (m !== null) return parseFloat(m[1]) / (m[2] === `%` ? 100 : 1);
		return 1;
	};

	/** 背景・枠線・文字・canvas等の「描画物」を自身で持つか (階層用の空コンテナは false) */
	const isPainted = (_el, _cs) => {
		if ([`CANVAS`, `IMG`, `INPUT`, `TEXTAREA`, `SELECT`].includes(_el.tagName)) return true;
		if (colorAlpha(_cs.backgroundColor) > 0 || _cs.backgroundImage !== `none`) return true;
		if (parseFloat(_cs.borderTopWidth) > 0 && _cs.borderTopStyle !== `none` && colorAlpha(_cs.borderTopColor) > 0) return true;
		if (g_currentPage !== `main`) {
			if (parseFloat(_cs.borderRightWidth) > 0 && _cs.borderRightStyle !== `none` && colorAlpha(_cs.borderRightColor) > 0) return true;
			if (parseFloat(_cs.borderBottomWidth) > 0 && _cs.borderBottomStyle !== `none` && colorAlpha(_cs.borderBottomColor) > 0) return true;
			if (parseFloat(_cs.borderLeftWidth) > 0 && _cs.borderLeftStyle !== `none` && colorAlpha(_cs.borderLeftColor) > 0) return true;
		}
		const ownText = Array.from(_el.childNodes)
			.some(node => node.nodeType === Node.TEXT_NODE && node.textContent.trim() !== ``);
		// ID無しの子孫(span等)だけで文字を構成している場合も描画物とみなす
		return ownText || (_el.querySelector(`[id]`) === null && _el.textContent.trim() !== ``);
	};

	/*-------------------------------------------------------*/
	/* 要素の解析・スキャン                                    */
	/*-------------------------------------------------------*/

	/**
	 * 要素の表示状態を解析 (スキャン単位でキャッシュ)
	 * - clip: overflow によって切り抜かれる祖先の矩形の共通部分
	 * - opacity: 祖先を含めた累積の不透明度
	 */
	const analyze = _el => {
		let info = cache.get(_el);
		if (info !== undefined) return info;

		const cs = getComputedStyle(_el);
		const parent = _el.parentElement;
		const pInfo = (_el.id === `canvas-frame` || parent === null) ? null : analyze(parent);

		let clip = pInfo?.clip ?? null;
		if (pInfo?.clipsChildren) {
			const pr = parent.getBoundingClientRect();
			clip = clip === null ? pr : intersect(clip, pr);
		}
		const opacity = (pInfo?.opacity ?? 1) * parseFloat(cs.opacity);
		info = {
			clip, opacity,
			depth: (pInfo?.depth ?? -1) + 1,
			hidden: cs.visibility !== `visible` || opacity <= 0.01,
			clipsChildren: cs.overflowX !== `visible` || cs.overflowY !== `visible`,
			painted: isPainted(_el, cs),
		};
		cache.set(_el, info);
		return info;
	};

	/**
	 * divRoot 配下の表示中のID付き要素を、文書順(=描画順)で取得
	 * @param {{x: number, y: number}|null} _point 指定時はその位置を含むものだけを対象にする
	 * @returns {{ el: HTMLElement, rect: object, bounds: DOMRect, info: object, idx: number }[]}
	 */
	const scan = (_point = null) => {
		cache = new Map();
		const root = document.getElementById(`divRoot`);
		if (root === null) return [];

		const items = [];
		[root, ...root.querySelectorAll(`[id]`)].forEach(el => {
			const bounds = el.getBoundingClientRect();
			if (bounds.width <= 0 || bounds.height <= 0) return;
			if (_point !== null && !contains(bounds, _point.x, _point.y)) return;

			const info = analyze(el);
			if (info.hidden) return;
			const rect = info.clip === null ? bounds : intersect(bounds, info.clip);
			if (isEmpty(rect) || (_point !== null && !contains(rect, _point.x, _point.y))) return;
			items.push({ el, rect, bounds, info, idx: items.length });
		});
		return items;
	};

	/** ポインタ位置の候補一覧 (先頭ほど優先: 小さい順、同面積は文書順の後ろ=深い方が先) */
	const findHits = () => {
		if (!pointer.valid) return [];
		const items = scan(pointer);
		const topIdx = items.findLastIndex(item => item.info.painted);
		if (!containerFlg) {
			return topIdx >= 0 ? [items[topIdx]] : [];
		}
		const topEl = topIdx >= 0 ? items[topIdx].el : null;
		return items.filter((item, i) => i >= topIdx || (topEl !== null && item.el.contains(topEl)))
			.sort((a, b) => area(a.rect) - area(b.rect) || b.idx - a.idx);
	};

	/** 選択中の候補を返す (hits: 全候補, pos: 選択位置を付与) */
	const findHit = () => {
		const hits = findHits();
		if (hits.length === 0) return null;

		// 候補の組が変わったときだけ選択を先頭へ戻す
		const key = hits.map(hit => hit.el.id).join(`,`);
		if (key !== hoverKey) {
			hoverKey = key;
			hoverIdx = 0;
		}
		hoverIdx = (hoverIdx % hits.length + hits.length) % hits.length;
		return { ...hits[hoverIdx], hits, pos: hoverIdx };
	};

	/** 選択する候補を前後に動かす (Hoverモードのみ) */
	const cycleHit = _dir => {
		if (mode !== 1) return;
		hoverIdx += _dir;
		schedule();
	};

	/*-------------------------------------------------------*/
	/* 表示用テキストの取得                                    */
	/*-------------------------------------------------------*/

	/** 祖先のID連鎖 (_depth個まで。超過分は「…」で省略) */
	const getPath = (_el, _depth = Infinity) => {
		const ids = [];
		for (let p = _el.parentElement; p !== null && p.id !== `canvas-frame`; p = p.parentElement) {
			if (p.id !== ``) ids.unshift(p.id);
		}
		const part = ids.slice(-_depth);
		return (ids.length > part.length ? `… > ` : ``) + part.join(` > `);
	};

	/** インラインstyleを優先し、未指定なら要素の矩形・計算済みスタイルを表示 */
	const getStyleInfo = (_el, _bounds) => {
		const cs = getComputedStyle(_el);
		const pick = (_name, _fallback) => _el.style[_name] || _fallback;
		const rectValue = (_name, _suffix = ``) => _bounds[_name] == null ? `-`
			: `(${_bounds[_name].toFixed(0)}px)${_suffix}`;
		return `x:${pick(`left`, rectValue(`left`))} y:${pick(`top`, rectValue(`top`))}` +
			` w:${pick(`width`, rectValue(`width`))} h:${pick(`height`, rectValue(`height`))}` +
			` siz:${pick(`fontSize`, cs.fontSize)} align:${pick(`textAlign`, cs.textAlign)}`;
	};

	const updateStatus = () => {
		if (status === null) return;
		status.textContent =
			`ID Inspector: ${MODES[mode]}${mode === 2 ? ` (${counts.labeled}/${counts.total} labeled)` : ``}` +
			` | containers: ${containerFlg ? `ON` : `OFF`}\n` +
			`Alt+Shift+I: mode / Alt+Shift+C: containers / Alt+Shift+↑↓: pick overlapped (hover) / Alt+Click: copy ID (+Shift: path)`;
	};

	/*-------------------------------------------------------*/
	/* Hover表示                                              */
	/*-------------------------------------------------------*/

	const render = () => {
		const hit = findHit();
		if (hit === null) {
			box.style.display = `none`;
			label.style.display = `none`;
			return;
		}
		const { el, rect, bounds, info, hits, pos } = hit;
		Object.assign(box.style, {
			display: `block`,
			left: wUnit(rect.left), top: wUnit(rect.top),
			width: wUnit(rect.right - rect.left), height: wUnit(rect.bottom - rect.top),
		});

		const lines = [`#${el.id}${info.painted ? `` : `  (container)`}`, getStyleInfo(el, bounds)];
		if (el.classList.length > 0) lines.push(`class: ${[...el.classList].join(` `)}`);
		const path = getPath(el, PATH_DEPTH);
		if (path !== ``) lines.push(`path: ${path}`);
		if (hits.length > 1) {
			lines.push(`hits: ${pos + 1}/${hits.length} (Alt+Shift+↑↓)`);
			// 選択位置が窓の中に入るようにスクロールさせる (先頭側・末尾側の省略数も表示)
			const winSize = 10;
			const winStart = Math.max(0, Math.min(pos - Math.floor(winSize / 2), hits.length - winSize));
			const winEnd = Math.min(hits.length, winStart + winSize);
			if (winStart > 0) lines.push(`  … ${winStart} more ↑`);
			hits.slice(winStart, winEnd).forEach((h, i) =>
				lines.push(`${winStart + i === pos ? `▶` : `  `}#${h.el.id}`));
			if (winEnd < hits.length) lines.push(`  … ${hits.length - winEnd} more ↓`);
		}
		label.textContent = lines.join(`\n`);
		label.style.display = `block`;

		// ラベルは対象の下側に置き、はみ出す場合は上側 → 画面内の順で退避
		const [lw, lh] = [label.offsetWidth, label.offsetHeight];
		let top = rect.bottom + 4;
		if (top + lh > window.innerHeight) top = rect.top - lh - 4;
		if (top < 0) top = 4;
		label.style.left = wUnit(Math.max(0, Math.min(rect.left, window.innerWidth - lw)));
		label.style.top = wUnit(top);
	};

	/*-------------------------------------------------------*/
	/* All表示 (全要素の枠とIDをcanvasへ描画)                  */
	/*-------------------------------------------------------*/

	const drawAll = () => {
		if (canvas === null) return;
		const [w, h, dpr] = [window.innerWidth, window.innerHeight, g_dpr];
		if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
			canvas.width = Math.round(w * dpr);
			canvas.height = Math.round(h * dpr);
			canvas.style.width = wUnit(w);
			canvas.style.height = wUnit(h);
		}
		const ctx = canvas.getContext(`2d`);
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		ctx.clearRect(0, 0, w, h);

		const viewport = { left: 0, top: 0, right: w, bottom: h };
		const items = scan().map(item => ({ ...item, rect: intersect(item.rect, viewport) }))
			.filter(item => !isEmpty(item.rect));

		// 中心と四隅の5点が全て「後から描画される別要素(子孫を除く)」に覆われていれば、隠れているとみなして除外
		// コンテナ(描画物なし)は、コンテナ込み指定時のみ対象
		const painted = items.filter(item => item.info.painted);
		const isCovered = item => {
			const r = item.rect;
			const pts = [
				[(r.left + r.right) / 2, (r.top + r.bottom) / 2],
				[r.left + 1, r.top + 1], [r.right - 1, r.top + 1],
				[r.left + 1, r.bottom - 1], [r.right - 1, r.bottom - 1],
			];
			return pts.every(([x, y]) => painted.some(other =>
				other.idx > item.idx && !item.el.contains(other.el) && contains(other.rect, x, y)));
		};
		const shown = items.filter(item => (item.info.painted || containerFlg) && !isCovered(item));
		shown.sort((a, b) => area(b.rect) - area(a.rect));   // 面積の大きい順

		const colorOf = depth => `hsl(${(depth * 47) % 360} 90% 60%)`;

		// 枠 (大きい要素から描画し、小さい要素を手前にする)
		ctx.lineWidth = 1;
		shown.forEach(item => {
			const r = item.rect;
			ctx.strokeStyle = colorOf(item.info.depth);
			ctx.strokeRect(r.left + 0.5, r.top + 0.5, r.right - r.left - 1, r.bottom - r.top - 1);
		});

		// ラベル (小さい要素を優先して配置。他のラベルと重なる場合は別の隅へ、置けなければ省略)
		ctx.font = `${LABEL_FONT}px monospace`;
		ctx.textBaseline = `top`;
		const placed = [];
		[...shown].reverse().forEach(item => {
			const r = item.rect;
			const text = item.el.id;
			const [tw, th] = [ctx.measureText(text).width + 6, LABEL_FONT + 4];
			const spots = [
				[r.left, r.top], [r.right - tw, r.top],
				[r.left, r.bottom - th], [r.right - tw, r.bottom - th],
			];
			const spot = spots.find(([x, y]) =>
				x >= 0 && y >= 0 && x + tw <= w && y + th <= h &&
				placed.every(p => x >= p.right || x + tw <= p.left || y >= p.bottom || y + th <= p.top));
			if (spot === undefined) return;

			const [x, y] = spot;
			placed.push({ left: x, top: y, right: x + tw, bottom: y + th });
			ctx.fillStyle = `rgba(0,0,0,0.8)`;
			ctx.fillRect(x, y, tw, th);
			ctx.fillStyle = colorOf(item.info.depth);
			ctx.fillText(text, x + 3, y + 2);
		});
		counts = { labeled: placed.length, total: shown.length };
		updateStatus();
	};

	/*-------------------------------------------------------*/
	/* オーバーレイ・モード管理                                */
	/*-------------------------------------------------------*/

	const schedule = (_scrollOnly = false) => {
		if (mode === 0) return;
		if (rafId !== null) {
			if (!_scrollOnly) scrollOnly = false;
			return;
		}
		scrollOnly = _scrollOnly;
		rafId = window.requestAnimationFrame(() => {
			rafId = null;
			if (scrollOnly && (mode !== 2 || g_currentPage === `main`)) return;
			mode === 1 ? render() : drawAll();
		});
	};

	const makeEl = (_style, _parent = overlay) => {
		const el = document.createElement(`div`);
		Object.assign(el.style, { position: `fixed`, ...(_style) });
		_parent.appendChild(el);
		return el;
	};

	const buildOverlay = () => {
		overlay = document.createElement(`div`);
		overlay.id = OVERLAY_ID;
		Object.assign(overlay.style, {
			position: `fixed`, left: `0`, top: `0`, width: `100vw`, height: `100vh`,
			pointerEvents: `none`, zIndex: `2147483647`,
		});
		document.body.appendChild(overlay);

		canvas = document.createElement(`canvas`);
		Object.assign(canvas.style, { position: `fixed`, left: `0`, top: `0`, display: `none` });
		overlay.appendChild(canvas);

		const textStyle = {
			font: `12px/1.4 monospace`, color: `#ffeeaa`, background: `rgba(0,0,0,0.85)`,
			border: `1px solid #ffcc00`, padding: `4px 6px`, whiteSpace: `pre-wrap`, wordBreak: `break-all`,
		};
		box = makeEl({
			display: `none`, boxSizing: `border-box`,
			border: `2px solid #ffcc00`, background: `rgba(255,204,0,0.12)`,
		});
		label = makeEl({ display: `none`, maxWidth: `480px`, ...textStyle });
		toast = makeEl({ display: `none`, ...textStyle, color: `#aaffaa`, borderColor: `#66cc66` });
		status = makeEl({ right: `4px`, bottom: `4px`, ...textStyle, font: `11px/1.3 monospace`, opacity: `0.85` });
	};

	const destroyOverlay = () => {
		if (rafId !== null) window.cancelAnimationFrame(rafId);
		g_timerHandler.clearTimeout(observeTimer);
		g_timerHandler.clearTimeout(toastTimer);
		rafId = observeTimer = toastTimer = null;
		overlay?.remove();
		overlay = canvas = box = label = toast = status = null;
	};

	/** All表示中は、画面の更新(DOMの変化)に追従して再描画 (main画面は負荷軽減のため追従しない) */
	const startObserve = () => {
		const root = document.getElementById(`divRoot`);
		if (root === null) return;
		observer = new MutationObserver(() => {
			if (g_currentPage === `main`) return;
			g_timerHandler.clearTimeout(observeTimer);
			observeTimer = g_timerHandler.setTimeout(() => {
				observeTimer = null;
				if (mode === 2 && g_currentPage !== `main`) schedule(true);
			}, SCROLL_TIMER_MS);
		});
		observer.observe(root, {
			childList: true, subtree: true, attributes: true, attributeFilter: [`style`, `class`],
		});
	};

	// スクロールが150ms止まった後に、プレイ画面以外で再描画
	const onScroll = () => {
		if (g_currentPage === `main`) return;
		g_timerHandler.clearTimeout(scrollTimer);
		scrollTimer = g_timerHandler.setTimeout(() => {
			scrollTimer = null;
			if (mode === 2 && g_currentPage !== `main`) schedule(true);
		}, SCROLL_TIMER_MS);
	};

	const setMode = _mode => {
		mode = _mode;
		observer?.disconnect();
		observer = null;
		g_handler.removeListener(scrollListener);
		g_timerHandler.clearTimeout(scrollTimer);
		g_timerHandler.clearTimeout(observeTimer);
		scrollListener = scrollTimer = observeTimer = null;
		if (mode === 0) {
			destroyOverlay();
			return;
		}
		if (overlay === null) buildOverlay();
		box.style.display = `none`;
		label.style.display = `none`;
		canvas.style.display = mode === 2 ? `block` : `none`;
		if (mode === 2) {
			startObserve();
			scrollListener = g_handler.addListener(document, `scroll`, onScroll, { capture: true, passive: true });
		}
		updateStatus();
		schedule();
	};

	const toggleContainers = () => {
		containerFlg = !containerFlg;
		updateStatus();
		schedule();
	};

	/*-------------------------------------------------------*/
	/* コピー                                                 */
	/*-------------------------------------------------------*/

	const showToast = _text => {
		if (toast === null) return;
		toast.textContent = _text;
		Object.assign(toast.style, {
			display: `block`,
			left: wUnit(Math.max(0, Math.min(pointer.x + 12, window.innerWidth - 260))),
			top: wUnit(Math.max(0, pointer.y - 32)),
		});
		g_timerHandler.clearTimeout(toastTimer);
		toastTimer = g_timerHandler.setTimeout(() => {
			toastTimer = null;
			if (toast !== null) toast.style.display = `none`;
		}, 1200);
	};

	/*-------------------------------------------------------*/
	/* リスナー登録                                           */
	/*-------------------------------------------------------*/

	/**
	 * リスナー登録 (1回のみ)
	 * - Alt+Shift系のショートカットはキャプチャ段階で受け、該当キーのみ stopImmediatePropagation する
	 *   (document.onkeydown 側の画面別ショートカット・キーコンフィグ割当へ渡さないため)
	 * - Alt+クリックのみ横取りし、通常のクリックはそのままゲーム側へ渡す
	 */
	const bind = () => {
		if (bound) return;
		bound = true;

		const actions = {
			KeyI: () => setMode((mode + 1) % MODES.length),
			KeyC: toggleContainers,
			ArrowUp: () => cycleHit(-1),    // より小さい(子側)の候補へ
			ArrowDown: () => cycleHit(1),   // より大きい(親側)の候補へ
		};
		g_handler.addListener(document, `keydown`, evt => {
			if (!evt.altKey || !evt.shiftKey || evt.ctrlKey || evt.metaKey) return;
			const action = actions[evt.code];
			// 矢印キーはHoverモード中のみ奪う (それ以外は通常のショートカットへ渡す)
			if (action === undefined || (evt.code.startsWith(`Arrow`) && mode !== 1)) return;
			evt.preventDefault();
			evt.stopImmediatePropagation();
			// 矢印は長押しで連続移動できるよう repeat も許可
			if (!evt.repeat || evt.code.startsWith('Arrow')) action();
		}, true);

		g_handler.addListener(document, `pointermove`, evt => {
			pointer.x = evt.clientX;
			pointer.y = evt.clientY;
			pointer.valid = true;
			if (mode === 1) schedule();
		}, { capture: true, passive: true });

		// ウィンドウ外へ出たらホバー表示を消す
		g_handler.addListener(document, `pointerout`, evt => {
			if (evt.relatedTarget !== null) return;
			pointer.valid = false;
			if (mode === 1 && box !== null) {
				box.style.display = `none`;
				label.style.display = `none`;
			}
		}, true);

		g_handler.addListener(window, `resize`, () => {
			if (mode === 2) schedule();
		});

		g_handler.addListener(document, `click`, evt => {
			if (mode === 0 || !evt.altKey) return;
			evt.preventDefault();
			evt.stopImmediatePropagation();
			pointer.x = evt.clientX;
			pointer.y = evt.clientY;
			pointer.valid = true;

			const hit = findHit();
			if (hit === null) {
				showToast(`(no element)`);
				return;
			}
			const path = getPath(hit.el);
			const text = evt.shiftKey ? `${path}${path !== `` ? ` > ` : ``}${hit.el.id}` : hit.el.id;
			writeClipboardText(text)
				.then(copied => showToast(copied ? `Copied: ${text}` : `Copy failed`))
				.catch(() => showToast(`Copy failed`));
		}, true);
	};

	return { bind, setMode, schedule };
})();

/*-----------------------------------------------------------*/
/* 初回ガイド */
/*-----------------------------------------------------------*/

/**
 * ガイドで指す対象が、表示中かつ有効かどうか
 * @param {string} _id 設定名ラベルのid
 * @returns {boolean}
 */
const isGuideTargetUsable = _id => {
	const el = document.getElementById(_id);
	return el !== null && el.getBoundingClientRect().width > 0 &&
		!el.classList.contains(g_cssObj.settings_Disabled);
};

/**
 * 要素の位置・大きさを divRoot 内の座標へ変換 (疑似フルスクリーン等の拡縮を除去)
 * @param {HTMLElement} _el
 * @returns {{ x: number, y: number, w: number, h: number }}
 */
const getRectInRoot = _el => {
	const root = document.getElementById(`divRoot`);
	const rootRect = root.getBoundingClientRect();
	const sx = root.offsetWidth > 0 && rootRect.width > 0 ? rootRect.width / root.offsetWidth : 1;
	const sy = root.offsetHeight > 0 && rootRect.height > 0 ? rootRect.height / root.offsetHeight : 1;
	const r = _el.getBoundingClientRect();
	return { x: (r.left - rootRect.left) / sx, y: (r.top - rootRect.top) / sy, w: r.width / sx, h: r.height / sy };
};

/**
 * ガイドの既読キー (画面別・言語別)
 * @param {string} _page 画面名 (g_currentPage の値)
 * @returns {string}
 */
const getGuideStorageKey = _page => `guideSeen${toCapitalize(_page)}${g_localeObj.val}`;

const isGuideSeen = _page => g_langStorage[getGuideStorageKey(_page)] === true;

/**
 * ガイドを既読にする (言語設定と同じ保存先。セーフモード・Data Save OFFの影響を受けない)
 * @param {string} _page
 */
const markGuideSeen = _page => {
	g_langStorage[getGuideStorageKey(_page)] = true;
	try {
		localStorage.setItem(`danoni-locale`, JSON.stringify(g_langStorage));
	} catch (e) {
		console.warn(`Could not save guide completion:`, e);
	}
};

/** ガイドの対象指定 (ID または ID配列) を、有効なID配列へ変換 */
const toGuideIds = _ids => [_ids].flat().filter(id => id !== undefined);

const isGuideStepUsable = _step => {
	if (_step.enabled?.() === false) {
		return false;
	}
	const ids = toGuideIds(_step.getId());
	return ids.length > 0 && ids.every(id => isGuideTargetUsable(id));
};

/**
 * 対象 (複数の場合は全体を囲む矩形) の位置・大きさを divRoot 内の座標で取得
 * @param {string|string[]} _ids
 * @returns {{ x: number, y: number, w: number, h: number }}
 */
const getGuideRect = _ids => {
	const rects = toGuideIds(_ids).map(id => getRectInRoot(document.getElementById(id)));
	const [x, y] = [Math.min(...rects.map(r => r.x)), Math.min(...rects.map(r => r.y))];
	return {
		x, y,
		w: Math.max(...rects.map(r => r.x + r.w)) - x,
		h: Math.max(...rects.map(r => r.y + r.h)) - y,
	};
};

/**
 * ガイドを開く
 */
const openGuide = _page => {
	const divRoot = document.getElementById(`divRoot`);
	if (divRoot === null || document.getElementById(`settingsGuide`) !== null) return;

	const steps = (g_guideStepsByPage[_page] ?? []).filter(isGuideStepUsable);
	if (steps.length === 0) return;

	const prevPage = g_currentPage;
	const prevKeyDown = document.onkeydown;
	const prevKeyUp = document.onkeyup;
	const prevFocus = document.activeElement;
	g_currentPage = `settingsGuide`;
	const popW = Math.min(320, g_sWidth - 20);
	const popBg = `#ccccff`;
	const popColor = `#000066`;

	// 背景は透明のオーバーレイとし、暗転はスポットライト枠の box-shadow で行う
	const overlay = createEmptySprite(divRoot, `settingsGuide`, {
		w: g_sWidth, h: g_sHeight, pointerEvents: C_DIS_AUTO, overflow: `hidden`,
	});
	createEmptySprite(overlay, `guideSpot`, {
		w: 0, h: 0, border: `2px solid #ffcc00`, borderRadius: `6px`, boxSizing: `border-box`,
		boxShadow: `0 0 0 3000px rgba(0, 0, 0, 0.75)`, transition: `all 0.2s`,
	});
	const popup = createEmptySprite(overlay, `guidePopup`, {
		w: popW, h: 10, background: popBg, borderRadius: `6px`, boxSizing: `border-box`,
		pointerEvents: C_DIS_AUTO,
	});
	popup.style.height = `auto`;
	popup.setAttribute(`role`, `dialog`);
	popup.setAttribute(`aria-label`, g_lblNameObj.b_guide);
	popup.setAttribute(`aria-describedby`, `guideMessage`);
	popup.tabIndex = -1;

	// ステップ移動で本文を読み上げられるよう、ライブリージョンを維持する
	const msgDiv = document.createElement(`div`);
	msgDiv.id = `guideMessage`;
	msgDiv.setAttribute(`aria-live`, `polite`);
	msgDiv.setAttribute(`aria-atomic`, `true`);
	Object.assign(msgDiv.style, {
		fontFamily: getBasicFont(), fontSize: wUnit(14), lineHeight: `1.4`, textAlign: `left`,
		whiteSpace: `pre-line`, wordBreak: `break-word`, padding: `10px 12px 4px`, color: popColor,
	});
	const row = document.createElement(`div`);
	row.id = `guideControls`;
	Object.assign(row.style, { position: `relative`, height: wUnit(34) });
	const tail = document.createElement(`div`);
	popup.append(msgDiv, row, tail);

	/** ガイドを閉じ、元の画面のショートカットを復帰する */
	const closeSettingsGuide = () => {
		markGuideSeen(_page);
		deleteChildspriteAll(`settingsGuide`);
		overlay.remove();
		g_currentPage = prevPage;
		document.onkeydown = prevKeyDown;
		document.onkeyup = prevKeyUp;
		if (prevFocus?.isConnected) prevFocus.focus({ preventScroll: true });
	};

	const showStep = idx => {
		const step = steps[idx];
		const lastFlg = idx === steps.length - 1;
		const rect = getGuideRect(step.getId());
		const pad = 1;
		changeStyle(`guideSpot`, {
			x: rect.x - pad, y: rect.y - pad, w: rect.w + pad * 2, h: rect.h + pad * 2,
		});

		deleteChildspriteAll(`guideControls`);
		msgDiv.textContent = step.getMsg();

		// 最終ステップはSkipを不可視にして、Escでも閉じられるようにする
		const skipPos = lastFlg
			? { x: 0, y: 0, w: 0, h: 0, opacity: 0 }
			: { ...g_lblPosObj.btnGuideBase, x: 10, w: 50 };
		multiAppend(row,
			createDivCss2Label(`lblGuideCount`, `${idx + 1} / ${steps.length}`, {
				...g_lblPosObj.lblGuideCount, color: popColor,
			}),
			createCss2Button(`btnGuideSkip`, g_lblNameObj.b_skip, () => closeSettingsGuide(),
				{ ...skipPos, initDisabledFlg: false }, g_cssObj.button_Default),
			createCss2Button(`btnGuideBack`, `←` + g_lblNameObj.b_back, () => {
				if (idx > 0) showStep(idx - 1);
			}, {
				...g_lblPosObj.btnGuideBase, x: popW - 160, initDisabledFlg: false,
				visibility: idx === 0 ? `hidden` : `visible`,
			}, g_cssObj.button_Back),
			createCss2Button(`btnGuideNext`, lastFlg ? g_lblNameObj.b_gotIt : g_lblNameObj.b_next + `→`,
				() => lastFlg ? closeSettingsGuide() : showStep(idx + 1),
				{ ...g_lblPosObj.btnGuideBase, x: popW - 80, initDisabledFlg: false }, g_cssObj.button_Next),
		);

		// 対象の下に配置し、収まらない場合は上へ。吹き出しの先端は対象の中央へ向ける
		const popH = popup.offsetHeight;
		const gap = pad + 12;
		const belowFlg = rect.y + rect.h + gap + popH <= g_sHeight - 10;
		const aboveFlg = rect.y - gap - popH >= 10;
		const popX = Math.min(Math.max(rect.x - 10, 10), g_sWidth - popW - 10);
		popup.style.left = wUnit(popX);
		// 上下どちらにも収まらない大きい対象は、画面下部に置く (先端は出さない)
		popup.style.top = wUnit(belowFlg ? rect.y + rect.h + gap
			: aboveFlg ? rect.y - gap - popH : g_sHeight - popH - 10);

		Object.assign(tail.style, {
			position: `absolute`, width: wUnit(12), height: wUnit(12), background: popBg,
			display: belowFlg || aboveFlg ? `` : C_DIS_NONE,
			transform: `rotate(45deg)`, top: belowFlg ? wUnit(-6) : ``, bottom: belowFlg ? `` : wUnit(-6),
			left: wUnit(Math.min(Math.max(rect.x + rect.w / 2 - popX - 6, 12), popW - 24)),
		});
	};

	showStep(0);
	setShortcutEvent(g_currentPage, () => true, { displayFlg: false });
	popup.focus({ preventScroll: true });
};

// ライセンス原文、以下は削除しないでください
/*-----------------------------------------------------------*/
/*

MIT License

Copyright (c) 2018 tickle

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

 */
/*-----------------------------------------------------------*/