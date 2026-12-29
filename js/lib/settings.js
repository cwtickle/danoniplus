/**
 * Dancing☆Onigiri (CW Edition)
 * Settings, Display, Ex-Settings画面
 * - ページ: option, difSelector, scoreDetail, settingsDisplay, displayPreview, exSetting, helpOverlay
 *
 * Source by tickle
 * Created : 2026/09/13
 * Revised : 2026/12/29 (v54.4.0)
 *
 * https://github.com/cwtickle/danoniplus
 */

/*-----------------------------------------------------------*/
/* Scene : SETTINGS [lime] */
/*-----------------------------------------------------------*/

/**
 * 設定画面の切替ナビ (設定画面ごとのボタンを並べ、押した画面へ移動する)
 * - 並びは設定画面間の移動 (> ボタン) の順番。現在の画面は選択中の色で表示する
 * - 移動は openSettingPage のため、標準の設定画面・カスタム画面のどちらにも移動できる
 * @param {HTMLDivElement} _parent 配置先
 * @param {object} [object]
 * @param {string} [object.id=`settingPageNav`] 部品のID。ボタンは ${id}Btn${画面名}
 * @param {number} [object.x=0] 
 * @param {number} [object.y=0] 
 * @param {number} [object.w=300] 全体の幅 (ボタン数で等分)
 * @param {number} [object.h=g_limitObj.btnHeight] 
 * @param {number} [object.siz=g_limitObj.btnSiz] 
 * @param {boolean} [object.vertical=false] 縦に並べるか (true の場合、h は1ボタンの高さ、全体の高さは h × ボタン数)
 * @param {object} [object.labels] 画面名ごとの表示名 ({option: `Settings`, ...})。省略した画面は標準の名称
 * @returns {HTMLDivElement}
 */
const createSettingPageNav = (_parent, {
	id = `settingPageNav`, x = 0, y = 0, w = 300, h = g_limitObj.btnHeight,
	siz = g_limitObj.btnSiz, vertical = false, labels = {},
} = {}) => {
	const defaultLabels = { option: g_lblNameObj.settings, settingsDisplay: g_lblNameObj.display, exSetting: `EX-${g_lblNameObj.settings}` };
	const pages = g_settings.settingWindows
		.map(initFunc => [...g_settingPages].find(([_, func]) => func === initFunc)?.[0])
		.filter(name => name !== undefined);
	const currentName = g_settingReturnPage || [...g_settingPages].find(([_, func]) => func === g_settings.settingWindows[g_settings.settingWindowNum])?.[0];
	const btnW = vertical ? w : (w - 2 * (pages.length - 1)) / pages.length;

	const nav = createEmptySprite(_parent, id, { x, y, w, h: vertical ? h * pages.length : h });
	pages.forEach((name, i) => {
		nav.appendChild(createCss2Button(`${id}Btn${name}`, labels[name] ?? defaultLabels[name] ?? name, () => true, {
			x: vertical ? 0 : i * (btnW + 2), y: vertical ? i * h : 0, w: btnW, h, siz,
			groupName: g_currentPage, resetFunc: () => openSettingPage(name),
		}, name === currentName ? g_cssObj.button_Setting : g_cssObj.button_Default));
	});
	return nav;
};

/**
 * 設定画面の共通ボタン (Back / KeyConfig / PLAY / 次画面 / Data Save / Setting Summary) の描画
 * - 既定は標準画面の配置。グループ切り替え型の画面では、オプションで配置を変えられる
 * @param {object} [object]
 * @param {boolean} [object.hideNextSetting=false] 次の設定画面への移動ボタンを隠すか (グループ切り替えがある画面用)
 * @param {object} [object.bottomBtn] 下部ボタン3種 (Back / KeyConfig / PLAY) の配置 ({y, h, siz}。指定した項目だけ変える)
 * @param {object} [object.savePos] Data Save ボタンの配置 ({x, y, w}。x の代わりに right で右端位置も指定できる)
 * @param {object} [object.summaryBtn] Setting Summary 開閉ボタンの配置 ({x, y, w, h, siz, label, title, paddingLeft,
 *   shortcut: {x, y, w, align} ショートカット表示の配置。setShortcuts と合わせて使う})
 * @param {object} [object.summary] Setting Summary 本体の配置 ({x, y, w, h, zIndex, envW, labelW}。
 *   envW は環境情報の幅、labelW は明細行の幅)
 * @param {boolean} [object.setShortcuts=false] ボタン描画後にショートカットを設定するか
 *   (summaryBtn.shortcut の配置は、ショートカット表示の生成後に合わせる)
 */
const commonSettingBtn = ({ hideNextSetting = false, bottomBtn, savePos, summaryBtn, summary, setShortcuts = false } = {}) => {

	const switchSave = evt => {
		const from = boolToSwitch(g_stateObj.dataSaveFlg);
		g_stateObj.dataSaveFlg = !g_stateObj.dataSaveFlg;
		updateSettingSummary();

		const to = boolToSwitch(g_stateObj.dataSaveFlg);
		evt.target.classList.replace(g_cssObj[`button_${from}`], g_cssObj[`button_${to}`]);
	};
	const nextPageNum = nextPos(g_settings.settingWindowNum, 1, g_settings.settingWindows.length);
	const labelName = g_settingWindowTitleKeys.get(g_settings.settingWindows[nextPageNum]);

	multiAppend(divRoot,

		// タイトル画面へ戻る
		createCss2Button(`btnBack`, g_lblNameObj.b_back, () => true, {
			...g_lblPosObj.btnBack,
			animationName: (g_initialFlg ? `` : `smallToNormalY`), resetFunc: () => titleInit(),
		}, g_cssObj.button_Back),

		// キーコンフィグ画面へ移動
		createCss2Button(`btnKeyConfig`, g_lblNameObj.b_keyConfig, () => true, {
			...g_lblPosObj.btnKeyConfig,
			animationName: (g_initialFlg ? `` : `smallToNormalY`), resetFunc: () => keyConfigInit(`Main`, true),
		}, g_cssObj.button_Setting),

		// プレイ開始
		makePlayButton(() => loadMusic()),

		// 次の設定へ移動
		createCss2Button(`btnNextSetting`, `>`, () => true, {
			...g_lblPosObj.btnSwitchSetting,
			title: g_msgObj[`to${labelName}`], resetFunc: () => g_moveSettingWindow(),
			cxtFunc: () => g_moveSettingWindow(true, -1),
			display: g_settings.settingWindows.length > 1 ? C_DIS_INHERIT : C_DIS_NONE,
		}, g_cssObj.button_Mini),

		// データセーブフラグの切替
		createCss2Button(`btnSave`, g_lblNameObj.dataSave, evt => switchSave(evt), {
			...g_lblPosObj.btnSave,
			cxtFunc: evt => switchSave(evt),
			display: g_langStorage.safeMode === C_FLG_OFF ? C_DIS_INHERIT : C_DIS_NONE,
		}, g_cssObj.button_Default, (g_stateObj.dataSaveFlg ? g_cssObj.button_ON : g_cssObj.button_OFF)),

		// データ管理画面へ移動
		createCss2Button(`btnReset`, g_lblNameObj.dataReset, () => {
			dataMgtInit();
		}, g_lblPosObj.btnReset, g_cssObj.button_Reset),

		// 前提条件表示用画面へ移動（debug=trueの場合のみ）
		createCss2Button(`btnPrecond`, g_lblNameObj.b_precond, () => true, {
			...g_lblPosObj.btnPrecond,
			resetFunc: () => preconditionInit(),
		}, g_cssObj.button_Setting),

		// 設定内容サマリを表示
		createCss2Button(`btnSettingSummary`, `>`, () => true, {
			...g_lblPosObj.btnSettingSummary,
			resetFunc: () => {
				g_stateObj.settingSummaryVisible = !g_stateObj.settingSummaryVisible;
				visibleSettingSummary(g_stateObj.settingSummaryVisible);
			},
		}, g_cssObj.button_Mini),
	);
	if (hideNextSetting) {
		document.getElementById(`btnNextSetting`).style.display = C_DIS_NONE;
	}
	if (bottomBtn !== undefined) {
		[`btnBack`, `btnKeyConfig`, `btnPlay`].forEach(id => {
			const style = document.getElementById(id).style;
			if (bottomBtn.y !== undefined) style.top = wUnit(bottomBtn.y);
			if (bottomBtn.h !== undefined) style.height = wUnit(bottomBtn.h);
			if (bottomBtn.siz !== undefined) style.fontSize = wUnit(bottomBtn.siz);
		});
	}
	if (savePos !== undefined) {
		const btnSave = document.getElementById(`btnSave`);
		const saveW = savePos.w ?? (parseFloat(btnSave.style.width) || g_btnWidth(1 / 5));
		Object.assign(btnSave.style, {
			left: wUnit(savePos.right !== undefined ? savePos.right - saveW : savePos.x),
			...(savePos.y !== undefined ? { top: wUnit(savePos.y) } : {}),
			...(savePos.w !== undefined ? { width: wUnit(savePos.w) } : {}),
		});
	}
	if (summaryBtn !== undefined) {
		const btnSummary = document.getElementById(`btnSettingSummary`);
		Object.assign(btnSummary.style, {
			left: wUnit(summaryBtn.x), top: wUnit(summaryBtn.y), width: wUnit(summaryBtn.w), height: wUnit(summaryBtn.h),
			fontSize: wUnit(summaryBtn.siz), boxSizing: `border-box`,
			...(summaryBtn.paddingLeft !== undefined ? { paddingLeft: wUnit(summaryBtn.paddingLeft) } : {}),
		});
		if (summaryBtn.label !== undefined && btnSummary.childNodes[0]?.nodeType === Node.TEXT_NODE) {
			btnSummary.childNodes[0].textContent = summaryBtn.label;
		}
		if (summaryBtn.title !== undefined) {
			btnSummary.title = summaryBtn.title;
		}
	}
	makeSettingSummary();
	if (summary !== undefined) {
		const summarySprite = document.getElementById(`settingSumSprite`);
		if (summarySprite !== null) {
			Object.assign(summarySprite.style, {
				left: wUnit(summary.x), top: wUnit(summary.y), width: wUnit(summary.w), height: wUnit(summary.h),
				...(summary.zIndex !== undefined ? { zIndex: `${summary.zIndex}` } : {}),
			});
			// 中身の幅も本体の幅に合わせる (狭い幅ではみ出して横スクロールになるのを避ける)
			const summaryEnv = document.getElementById(`lblSummaryEnvironment`);
			if (summaryEnv !== null && summary.envW !== undefined) {
				summaryEnv.style.width = wUnit(summary.envW);
			}
			if (summary.labelW !== undefined) {
				[`lblSummaryDifInfo`, `lblSummaryPlaystyleInfo`, `lblSummaryDisplayInfo`, `lblSummaryDisplay2Info`]
					.forEach(id => {
						const label = document.getElementById(id);
						if (label !== null) {
							label.style.width = wUnit(summary.labelW);
						}
					});
			}
		}
	}
	if (setShortcuts) {
		setShortcutEvent(g_currentPage, () => true, { dfEvtFlg: true });
		// ショートカット表示 (scSettingSummary) は setShortcutEvent で生成されるため、生成後に配置を合わせる
		const scSummary = document.getElementById(`scSettingSummary`);
		if (scSummary !== null && summaryBtn?.shortcut !== undefined) {
			const sc = summaryBtn.shortcut;
			Object.assign(scSummary.style, {
				left: wUnit(sc.x), top: wUnit(sc.y), width: wUnit(sc.w),
				...(sc.align !== undefined ? { textAlign: sc.align } : {}),
			});
		}
	}
};

const makeSettingSummary = () => {
	const tmpDiv = createEmptySprite(divRoot, `settingSumSprite`, g_windowObj.settingSumSprite);
	tmpDiv.style.background = g_headerObj.baseBrightFlg ? `#ffffffee` : `#000000cc`;

	multiAppend(tmpDiv,
		createDivCss2Label(`lblSummaryHeader`, g_lblNameObj.settingSummary, g_lblPosObj.lblSummaryHeader),
		createDivCss2Label(`lblSummaryEnvironment`, ``, g_lblPosObj.lblSummaryEnvironment),
		createDivCss2Label(`lblSummaryDifHeader`, g_lblNameObj.rt_Difficulty, g_lblPosObj.lblSummaryDifHeader),
		createDivCss2Label(`lblSummaryDifInfo`, ``, g_lblPosObj.lblSummaryDifInfo),
		createDivCss2Label(`lblSummaryPlaystyleHeader`, g_lblNameObj.rt_Style, g_lblPosObj.lblSummaryPlaystyleHeader),
		createDivCss2Label(`lblSummaryPlaystyleInfo`, ``, g_lblPosObj.lblSummaryPlaystyleInfo),
		createDivCss2Label(`lblSummaryDisplayHeader`, g_lblNameObj.rt_Display, g_lblPosObj.lblSummaryDisplayHeader),
		createDivCss2Label(`lblSummaryDisplayInfo`, ``, g_lblPosObj.lblSummaryDisplayInfo),
		createDivCss2Label(`lblSummaryDisplay2Info`, ``, g_lblPosObj.lblSummaryDisplay2Info),
	);
	tmpDiv.style.visibility = g_stateObj.settingSummaryVisible ? `visible` : `hidden`;
	dragDiv(`settingSumSprite`, {
		minX: g_btnX() + 25, maxX: g_btnX() + 25, minY: 10, maxY: g_sHeight - 10,
	});
	if (g_posObj.settingSumSprite?.y !== undefined) {
		document.getElementById(`settingSumSprite`).style.top = wUnit(g_posObj.settingSumSprite.y);
	}
};

const visibleSettingSummary = _visible => {
	const summaryDiv = document.getElementById(`settingSumSprite`);
	if (summaryDiv) {
		summaryDiv.style.visibility = _visible ? `visible` : `hidden`;
		updateSettingSummary();
	}
};

const updateSettingSummary = () => {
	if (document.getElementById(`settingSumSprite`) === null) return;
	const orgShuffleFlg = getOrgShuffleFlg();
	const settingData = getSelectedSettingList(orgShuffleFlg);
	const estimatedHighscoreCondition =
		g_stateObj.dataSaveFlg &&
		g_stateObj.autoPlay !== C_FLG_ALL &&
		g_headerObj.playbackRate === 1 &&
		g_stateObj.fadein < 10 &&
		(g_stateObj.shuffle === C_FLG_OFF || (g_stateObj.shuffle.endsWith(`Mirror`) && orgShuffleFlg));

	document.getElementById(`lblSummaryDifInfo`).innerHTML =
		settingData.difData + `${estimatedHighscoreCondition ? '' : ` | <span class="common_auto common_bold">No Records</span>`}`;
	document.getElementById(`lblSummaryPlaystyleInfo`).textContent =
		settingData.playStyleData + `${g_stateObj.excessive === C_FLG_ON ? ' | Excessive' : ''}`;
	document.getElementById(`lblSummaryDisplayInfo`).textContent = settingData.displayData;
	document.getElementById(`lblSummaryDisplay2Info`).textContent = settingData.display2Data;
	document.getElementById(`lblSummaryEnvironment`).textContent =
		`(Adj: ${g_stateObj.adjustment} f, Volume: ${g_stateObj.volume}%, ` +
		`ColorType: ${g_colorType}, KeyPattern: ${g_keyObj.currentPtn === -1 ? 'Self' : g_keyObj.currentPtn + 1})`;

	safeExecuteCustomHooks(`g_customJsObj.settingSummary`, g_customJsObj.settingSummary);
};

/**
 * PLAYボタンの作成
 * @param {Function} _func 
 * @returns {HTMLDivElement}
 */
const makePlayButton = _func => createCss2Button(`btnPlay`, g_lblNameObj.b_play, () => true, {
	...g_lblPosObj.btnPlay, animationName: (g_initialFlg ? `` : `smallToNormalY`), resetFunc: _func,
}, g_cssObj.button_Next);

/**
 * 設定・オプション画面初期化
 */
const optionInit = () => {

	const divRoot = beginSettingScreen(`option`, { entryFlg: true });

	// 初回のみガイドを表示 (g_initialFlg が true になる前に判定。保存先は言語設定と同じ danoni-locale)
	const guideFlg = !g_initialFlg && !isGuideSeen(`option`);

	// 楽曲データの表示
	const text = getMusicInfoView();
	divRoot.appendChild(createDivCss2Label(`lblMusicInfo`, text,
		{ ...g_lblPosObj.lblMusicInfo, siz: getFontSize2(text, g_btnWidth(3 / 4), { maxSiz: 12 }) }));

	// タイトル文字描画
	divRoot.appendChild(getTitleDivLabel(`lblTitle`, g_lblNameObj.settings, 0, 15, `settings_Title`));

	// オプションボタン用の設置
	createOptionWindow(divRoot);

	// ユーザカスタムイベント(初期)
	safeExecuteCustomHooks(`g_customJsObj.option`, g_customJsObj.option);

	// ボタン描画
	commonSettingBtn();

	// ガイド
	divRoot.appendChild(createCss2Button(`btnGuide`, g_lblNameObj.b_guide,
		() => openGuide(`option`), g_lblPosObj.btnGuide, g_cssObj.button_Setting)
	);

	// キー操作イベント（デフォルト）
	setShortcutEvent(g_currentPage, () => true, { dfEvtFlg: true });
	finishSettingScreen({ entryFlg: true });

	safeExecuteCustomHooks(`g_skinJsObj.option`, g_skinJsObj.option);

	// スキン側で位置が動く場合があるため、最後に表示
	if (guideFlg) {
		openGuide(`option`);
	}
};

/**
 * 設定画面に表示する楽曲・BPM情報の取得
 * @returns {string}
 */
const getMusicInfoView = () => {
	const idx = g_headerObj.musicNos[g_stateObj.scoreId] || 0;
	let text = `♪` + (g_headerObj.musicSelectUse ? `${unEscapeHtml(g_headerObj.musicTitles[idx])} / ` : ``) +
		`BPM: ${g_headerObj.bpms[idx]}`;
	if (!g_headerObj.musicSelectUse && g_headerObj.bpms[idx] === `----`) {
		text = ``;
	}
	return text;
};

/**
 * 設定画面用スプライトリストの作成
 * @param {object} _settingList (設定名、縦位置、縦位置差分、幅差分、高さ差分)を設定別にリスト化
 *   - 任意で x (横位置, 既定25), w (幅, 指定時は dw より優先), hidden (true で非表示) も指定可能
 * @returns
 */
const setSpriteList = _settingList => {
	const optionWidth = (g_sWidth - 450) / 2;
	const spriteList = [];
	Object.keys(_settingList).forEach(setting => {
		const pos = _settingList[setting];
		spriteList[setting] = createEmptySprite(optionsprite, `${setting}Sprite`, {
			x: pos.x ?? 25, y: pos.heightPos * g_limitObj.setLblHeight + (pos.y || 0) + 20,
			w: pos.w ?? optionWidth + (pos.dw || 0), h: g_limitObj.setLblHeight + (pos.dh || 0),
			...(pos.hidden ? { display: C_DIS_NONE } : {}),
		});
	});
	return spriteList;
};

/**
 * スライダー共通処理 (Fadein, Appearance)
 * @param {HTMLInputElement} _slider 
 * @param {HTMLDivElement} _link 
 * @param {string} _type 
 * @returns {string}
 */
const inputSlider = (_slider, _link, _type) => {
	const value = parseInt(_slider.value);
	_link.textContent = g_sliderView.get(_type)(value);
	return value;
};

/**
 * 譜面変更セレクターの削除
 */
let g_difSelectorPrevPage = `option`;
const resetDifWindow = () => {
	if (document.getElementById(`difList`) !== null) {
		deleteChildspriteAll(`difList`);
		[`difList`, `difCover`, `btnDifU`, `btnDifD`].forEach(obj => document.getElementById(obj).remove());
		g_currentPage = g_difSelectorPrevPage || `option`;
		setShortcutEvent(g_currentPage, () => true, { displayFlg: false, dfEvtFlg: g_currentPage !== `scoreDetail` });
	}
};

/**
 * 次の譜面番号を取得 
 * @param {number} _scoreId 
 * @param {number} _scrollNum 
 * @returns {number}
 */
const getNextDifficulty = (_scoreId, _scrollNum) => {
	const currentPosIdx = g_headerObj.viewLists.findIndex(val => val === _scoreId);
	const nextPosIdx = (currentPosIdx === -1 ? 0 : nextPos(currentPosIdx, _scrollNum, g_headerObj.viewLists.length));
	return g_headerObj.viewLists[nextPosIdx];
};

/**
 * 譜面選択処理
 * @param {number} _scrollNum 
 */
const nextDifficulty = (_scrollNum = 1) => {
	g_keyObj.prevKey = g_headerObj.keyLabels[g_stateObj.scoreId];
	g_stateObj.scoreId = getNextDifficulty(g_stateObj.scoreId, _scrollNum);
	setDifficulty(true);
	resetDifWindow();
};

/**
 * 譜面リストの作成
 * @param {HTMLDivElement} _difList 
 * @param {string} _targetKey 
 */
const makeDifList = (_difList, _targetKey = ``) => {
	let k = 0, pos = 0, curk = -1;
	// 一覧の幅に合わせる (標準: 一覧280px - スクロールバー等の30px = 250px)
	// 一覧の幅が数値でない場合は、従来の固定幅にする
	const listW = parseFloat(_difList.style.width);
	const entryW = Number.isFinite(listW)
		? Math.min(g_limitObj.difSelectorWidth, Math.max(listW - 30, 0))
		: g_limitObj.difSelectorWidth;
	g_headerObj.viewLists.forEach(j => {
		const keyLabel = g_headerObj.keyLabels[j];
		if (_targetKey === `` || keyLabel === _targetKey) {

			// 譜面名の表示
			const prefix = `${getKeyName(keyLabel)} / `;
			let text = `${g_headerObj.difLabels[j]}`;
			if (g_headerObj.makerView) {
				text += ` (${g_headerObj.creatorNames[j]})`;
			}
			// キー種と譜面名に分割し、譜面名が長すぎる場合は二段に分割して表示
			const [difText, difSiz] = getFontSizeMulti(text, entryW, {
				maxSiz: g_limitObj.difSelectorSiz, maxSizMulti: 9, prefix, len: 30,
			})
			_difList.appendChild(makeDifLblCssButton(`dif${k}`, difText, k, () => nextDifficulty(
				g_headerObj.viewLists.indexOf(j) - g_headerObj.viewLists.indexOf(g_stateObj.scoreId)), {
				btnStyle: (j === g_stateObj.scoreId ? `Setting` : `Default`), siz: difSiz, w: entryW,
			}));
			document.getElementById(`dif${k}`).style.lineHeight = `9px`;
			if (j === g_stateObj.scoreId) {
				pos = k + 6.5 * (parseInt(_difList.style.height) - 22) / 261;
				curk = k;
			}
			k++;
		}
	});
	if (document.getElementById(`lblDifCnt`) === null) {
		document.getElementById(`difCover`).appendChild(createDivCss2Label(`lblDifCnt`, ``, {
			x: 0, y: 27, w: g_limitObj.difCoverWidth, h: 16, siz: 12, fontWeight: `bold`,
		}));
	}
	// フィルタなし> ALL: 1/ 5, フィルタあり> 7k: 1/ 1 のように現在位置と(フィルタされた)譜面数を表示
	// 現在位置が不確定の場合は、7k: -/ 1 のように現在位置を「-」で表示
	const keyUnitAbbName = getStgDetailName(getKeyUnitName(_targetKey)).slice(0, 1) || ``;
	lblDifCnt.innerHTML = `${_targetKey === '' ? 'ALL' : getKeyName(_targetKey) + keyUnitAbbName}: ${curk === -1 ? '-' : curk + 1} / ${k}`;
	_difList.scrollTop = Math.max(pos * g_limitObj.setLblHeight - parseInt(_difList.style.height), 0);
};

/**
 * 譜面セレクター位置の変更ボタン
 * @param {number} _scrollNum 
 * @param {{x: number, y: number}} [_btnPos] 上下ボタンの中心位置
 */
const makeDifBtn = (_scrollNum = 1, _btnPos = { x: 430, y: 40 }) => {
	const dir = _scrollNum === 1 ? `D` : `U`;
	return createCss2Button(`btnDif${dir}`, g_settingBtnObj.chara[dir], () => {
		do {
			g_stateObj.scoreId = getNextDifficulty(g_stateObj.scoreId, _scrollNum);
		} while (g_stateObj.filterKeys !== `` && g_stateObj.filterKeys !== g_headerObj.keyLabels[g_stateObj.scoreId]);
		setDifficulty(true);
		deleteChildspriteAll(`difList`);
		makeDifList(document.getElementById(`difList`), g_stateObj.filterKeys);
		g_keyObj.prevKey = g_keyObj.currentKey;
	}, {
		x: _btnPos.x + _scrollNum * 10, y: _btnPos.y, w: 20, h: 20, siz: g_limitObj.jdgCntsSiz,
	}, g_cssObj.button_Mini);
};

/**
 * 譜面セレクターの配置先と領域 (setDifSelectorArea で指定。未指定は標準の設定画面の配置)
 * @type {{parent: HTMLDivElement, list: object, cover: object, filter: object}|null}
 */
let g_difSelectorArea = null;

/**
 * 譜面セレクター (difSelector) を表示する配置先と領域を指定する (現在の画面でのみ有効)
 * - 譜面セレクターは配置先の最前面に作成される。他の要素より前面に出したい場合は、その要素より後ろの配置先を指定する
 * - 領域は省略すると標準の設定画面の値 (g_windowObj.difList, difCover, difFilter) を使う。
 *   list は x, y, w, h を指定する。上下ボタンは list の右端に置く。cover (キー別フィルタ) は list の左側が目安
 * @param {HTMLDivElement} _parent 配置先
 * @param {object} [object]
 * @param {object} [object.list] 譜面一覧の配置 ({x, y, w, h})
 * @param {object} [object.cover] フィルタ領域の配置
 * @param {object} [object.filter] フィルタボタン領域の配置 (cover の中の位置)
 */
const setDifSelectorArea = (_parent, { list = g_windowObj.difList, cover = g_windowObj.difCover, filter = g_windowObj.difFilter } = {}) => {
	if (g_difSelectorArea === null) {
		g_settingCleanups.push(() => g_difSelectorArea = null);
	}
	g_difSelectorArea = { parent: _parent, list, cover, filter };
};

/**
 * 譜面変更セレクターの作成・再作成
 * @param {string} [_key=''] 絞り込みするキー名(無指定で絞り込みしない)
 */
const createDifWindow = (_key = ``) => {
	g_currentPage = `difSelector`;
	setShortcutEvent(g_currentPage);

	// 配置先・領域は、setDifSelectorArea で指定されていればそれを使う (配置先が画面から外れている場合は標準の配置)
	const area = g_difSelectorArea?.parent?.isConnected && document.getElementById(`divRoot`)?.contains(g_difSelectorArea.parent) ? g_difSelectorArea : null;
	const parent = area?.parent ?? document.getElementById(`optionsprite`);
	const listPos = area?.list ?? g_windowObj.difList;
	const difList = createEmptySprite(parent, `difList`, { ...g_windowObj.difList, ...listPos }, g_cssObj.settings_DifSelector);
	const difCover = createEmptySprite(parent, `difCover`, area?.cover ?? g_windowObj.difCover, g_cssObj.settings_DifSelector);
	const difFilter = createEmptySprite(difCover, `difFilter`, { ...g_windowObj.difFilter, ...(area?.filter ?? {}) }, g_cssObj.settings_DifSelector)

	// リスト再作成
	makeDifList(difList, _key);

	// ランダム選択
	difCover.appendChild(
		makeDifLblCssButton(`difRandom`, `RANDOM`, 0, () => {
			nextDifficulty(Math.floor(Math.random() * g_headerObj.viewLists.length));
		}, { w: g_limitObj.difCoverWidth })
	);

	// 全リスト
	difCover.appendChild(
		makeDifLblCssButton(`keyFilter`, `ALL`, 1.9, () => {
			resetDifWindow();
			g_stateObj.filterKeys = ``;
			createDifWindow();
		}, { w: g_limitObj.difCoverWidth, btnStyle: (g_stateObj.filterKeys === `` ? `Setting` : `Default`) })
	);

	// キー別フィルタボタン作成
	let pos = 0;
	g_headerObj.viewKeyLists.forEach((targetKey, m) => {
		difFilter.appendChild(
			makeDifLblCssButton(`keyFilter${m}`, `${getKeyName(targetKey)} ${getStgDetailName(getKeyUnitName(targetKey))}`, m, () => {
				resetDifWindow();
				g_stateObj.filterKeys = targetKey;
				createDifWindow(targetKey);
			}, { w: g_limitObj.difCoverWidth, btnStyle: (g_stateObj.filterKeys === targetKey ? `Setting` : `Default`) })
		);
		if (g_stateObj.filterKeys === targetKey) {
			pos = m + 5 * (parseInt(difFilter.style.height) - 70) / 200;
		}
	});
	difFilter.scrollTop = Math.max(pos * g_limitObj.setLblHeight - parseInt(difFilter.style.height), 0);

	// 上下ボタンは、一覧の右端 (標準: x=430, y=40) に置く
	const btnPos = { x: listPos.x + listPos.w - 15, y: listPos.y - 20 };
	multiAppend(parent, makeDifBtn(-1, btnPos), makeDifBtn(1, btnPos));
};

/**
 * 譜面変更ボタンを押したときの処理
 * @param {number} [_num=1] 
 */
const changeDifficulty = (_num = 1) => {
	if (g_headerObj.difSelectorUse) {
		g_stateObj.filterKeys = ``;
		if (document.getElementById(`difList`) === null) {
			g_difSelectorPrevPage = g_currentPage;
			g_keyObj.prevKey = g_keyObj.currentKey;
			createDifWindow();
		} else {
			resetDifWindow();
		}
	} else {
		nextDifficulty(_num);
	}
};

/**
 * 譜面基礎データの取得
 * @param {number} _scoreId 
 * @returns {{ arrowCnts: number, frzCnts: number, apm: number, playingTime: string }}
 */
const getScoreBaseData = _scoreId => {
	const arrowCnts = sumData(g_detailObj.arrowCnt[_scoreId]);
	const frzCnts = sumData(g_detailObj.frzCnt[_scoreId]);
	return {
		arrowCnts: arrowCnts,
		frzCnts: frzCnts,
		apm: Math.round((arrowCnts + frzCnts) / (g_detailObj.playingFrame[_scoreId] / g_fps / 60)),
		playingTime: transFrameToTimer(g_detailObj.playingFrame[_scoreId]),
	};
};

/**
 * Velocityグラフの実効表示対象 (リング無し譜面では常に Arrow)
 * - g_stateObj.speedGraphTarget は「ユーザーが選んだ希望」として保持し、書き換えない
 * @param {number} [_scoreId]
 * @returns {string} Arrow / Ring
 */
const getSpeedGraphTarget = (_scoreId = g_stateObj.scoreId) =>
	(g_detailObj.ringCnt[_scoreId] ?? 0) > 0 && g_stateObj.speedGraphTarget === `Ring` ? `Ring` : `Arrow`;

/**
 * Velocityグラフの表示対象切替
 */
const changeSpeedGraphTarget = () => {
	g_stateObj.speedGraphTarget = g_stateObj.speedGraphTarget === `Ring` ? `Arrow` : `Ring`;
	drawSpeedGraph(g_stateObj.scoreId);
};

/**
 * 速度変化グラフの描画
 * @param {number} _scoreId
 */
const drawSpeedGraph = _scoreId => {
	const startFrame = g_detailObj.startFrame[_scoreId];
	const playingFrame = g_detailObj.playingFrameWithBlank[_scoreId];

	// 表示対象 (Arrow: speed_data/boost_data, Ring: ring_speed_data/ring_boost_data)
	// - ring_speed は矢印と同様に getSpeedFactor を適用
	// - ring_boost は getRingSpeed と同じく生値を使い、0以下は1扱い
	const ringFlg = getSpeedGraphTarget(_scoreId) === `Ring`;
	const dataNames = ringFlg
		? { speed: `ringSpeedAllData`, boost: `ringBoostData` }
		: { speed: `speedData`, boost: `boostData` };
	const convFuncs = ringFlg
		? { speed: getSpeedFactor, boost: _val => _val > 0 ? _val : 1 }
		: { speed: getSpeedFactor, boost: getSpeedFactor };

	// 切替ボタンはリング有り譜面のみ表示
	const targetBtn = document.getElementById(`lnkSpeedTarget`);
	if ((g_detailObj.ringCnt[_scoreId] ?? 0) > 0 && targetBtn === null) {
		multiAppend(detailSpeed,
			makeDifLblCssButton(`lnkSpeedTarget`, g_lblNameObj.s_arrow, 0,
				() => changeSpeedGraphTarget(), g_lblPosObj.lnkSpeedTarget),
		);
	}
	if (targetBtn !== null) {
		targetBtn.style.display = (g_detailObj.ringCnt[_scoreId] ?? 0) > 0 ? C_DIS_INHERIT : C_DIS_NONE;
		targetBtn.textContent = ringFlg ? g_lblNameObj.s_ring : g_lblNameObj.s_arrow;
	}

	const speedObj = {
		speed: { frame: [0], speed: [1], cnt: 0, strokeColor: g_graphColorObj.speed },
		boost: { frame: [0], speed: [1], cnt: 0, strokeColor: g_graphColorObj.boost }
	};

	const tmpSpeedPoint = [0];
	Object.keys(speedObj).forEach(speedType => {
		const frame = speedObj[speedType].frame;
		const speed = speedObj[speedType].speed;
		const speedData = g_detailObj[dataNames[speedType]][_scoreId];

		for (let i = 0; i < speedData?.length; i += 2) {
			if (speedData[i] >= startFrame) {
				frame.push(speedData[i] - startFrame);
				speed.push(convFuncs[speedType](speedData[i + 1]));
				tmpSpeedPoint.push(speedData[i] - startFrame);
			}
			speedObj[speedType].cnt++;
		}
		frame.push(playingFrame);
		speed.push(speed.at(-1));
		tmpSpeedPoint.push(playingFrame);
	});
	const speedPoints = makeDedupliArray(tmpSpeedPoint).sort((a, b) => a - b);
	let speedPointIdx = 0;

	const canvas = document.getElementById(`graphSpeed`);
	const context = canvas.getContext(`2d`);
	const [_a, _b] = [-75, 100];
	const [_min, _max] = [-0.2, 2.2];
	const lineX = [0, 150], lineY = 208;

	const avgX = [0, 0];
	const avgSubX = [0, 0];
	context.clearRect(0, 0, canvas.width, canvas.height);
	drawBaseLine(context, { _fixed: 1, _mark: `x`, _a, _b, _min, _max });

	Object.keys(speedObj).forEach((speedType, j) => {
		const frame = speedObj[speedType].frame;
		const speed = speedObj[speedType].speed;

		context.beginPath();
		let preY;
		let avgSubFrame = 0;

		for (let i = 0; i < frame.length; i++) {
			const x = frame[i] * (g_limitObj.graphWidth - 30) / playingFrame + 30;
			const y = (Math.min(Math.max(speed[i], _min - 0.05), _max + 0.05) - 1) * _a + _b;

			context.lineTo(x, preY);
			context.lineTo(x, y);
			preY = y;

			const prevFrame = (i > 0 ? frame[i - 1] : 0);   // frame[] は startFrame 相対。初回は 0 起点
			const deltaFrame = frame[i] - prevFrame;
			const prevSpeed = (i > 0 ? speed[i - 1] : 1);
			avgX[j] += deltaFrame * prevSpeed;
			if (prevSpeed !== 1) {
				avgSubFrame += deltaFrame;
				avgSubX[j] += deltaFrame * prevSpeed;
			}
		}
		avgX[j] /= playingFrame;
		avgSubX[j] /= Math.max(avgSubFrame, 1);

		context.lineWidth = 2;
		context.strokeStyle = speedObj[speedType].strokeColor;
		context.stroke();

		context.beginPath();
		context.moveTo(lineX[j], lineY);
		context.lineTo(lineX[j] + 25, lineY);
		context.stroke();
		fillCanvasText(context, g_lblNameObj[`s_${speedType}`], lineX[j] + 30, lineY + 3, { siz: g_limitObj.mainSiz });

		const maxSpeed = Math.max(...speed);
		const minSpeed = Math.min(...speed);
		const speedText = `(${minSpeed.toFixed(2)}x` + (minSpeed === maxSpeed ? `` : ` -- ${Math.max(...speed).toFixed(2)}x`) + `)`;
		const avgText = `Avg. ` + (avgX[j] === 1 ? `----` : `${(avgSubX[j]).toFixed(2)}x`);
		fillCanvasText(context, speedText, lineX[j] + 30, lineY + 16, { siz: g_limitObj.graphMiniSiz });
		fillCanvasText(context, avgText, lineX[j] + 30, lineY + 29, { siz: g_limitObj.graphMiniSiz });
		updateScoreDetailLabel(`Speed`, `${speedType}S`, speedObj[speedType].cnt, j, g_lblNameObj[`s_${speedType}`]);
	});
	updateScoreDetailLabel(`Speed`, `avgS`, `${(avgX[0] * avgX[1]).toFixed(2)}x`, 2, g_lblNameObj.s_avg);

	/**
	 * 速度ポインタ位置の変更
	 * @param {number} _num 
	 */
	const changeSpdCursor = (_num = 1) => {
		speedPointIdx = nextPos(speedPointIdx, _num, speedPoints.length);
		movePointer(speedPoints[speedPointIdx]);
	}

	/**
	 * 速度ポインタの移動
	 * @param {number} _frame 
	 */
	const movePointer = _frame => {
		const canvasP = document.getElementById(`graphSpeed2`);
		const contextP = canvasP.getContext(`2d`);
		contextP.clearRect(0, 0, canvas.width, canvas.height);

		const offsetX = _frame * (g_limitObj.graphWidth - 30) / playingFrame + 30;
		const speed = { speed: 0, boost: 0 };

		Object.keys(speedObj).forEach(speedType => {
			const speedFrames = speedObj[speedType].frame.concat(Infinity);
			const speedIndex = speedObj[speedType].frame.findIndex((frame, i) => frame <= _frame && _frame < speedFrames[i + 1]);
			speed[speedType] = speedObj[speedType].speed[speedIndex];
			const y = (Math.min(Math.max(speed[speedType], _min - 0.05), _max + 0.05) - 1) * _a + _b;

			contextP.beginPath();
			contextP.fillStyle = g_graphColorObj[speedType];
			contextP.arc(offsetX, y, 5, 0, 360);
			contextP.closePath();
			contextP.fill();
		});
		calculateTotalSpeed(speed.speed, speed.boost, _frame);
	};

	// 速度計算用ラベルの再作成
	deleteDiv(detailSpeed, `btnSpdCursorL`);
	deleteDiv(detailSpeed, `btnSpdCursorR`);
	if (document.getElementById(`lblSpdHeader`) === null) {
		multiAppend(detailSpeed,
			createDivCss2Label(`lblSpdHeader`, `TotalSpeed`, g_lblPosObj.lblSpdHeader),
			createDivCss2Label(`lblSpdBase`, ``, g_lblPosObj.lblSpdBase),
			createDivCss2Label(`lblSpdOverall`, ``, g_lblPosObj.lblSpdOverall),
			createDivCss2Label(`lblSpdBoost`, ``, g_lblPosObj.lblSpdBoost),
			createDivCss2Label(`lblSpdTotal`, ``, g_lblPosObj.lblSpdTotal),
			createDivCss2Label(`lblSpdFrame`, ``, g_lblPosObj.lblSpdFrame),
		);
	}
	multiAppend(detailSpeed,
		createCss2Button(`btnSpdCursorL`, `<`, () => changeSpdCursor(-1),
			g_lblPosObj.btnSpdCursorL, g_cssObj.button_Mini),
		createCss2Button(`btnSpdCursorR`, `>`, () => changeSpdCursor(),
			g_lblPosObj.btnSpdCursorR, g_cssObj.button_Mini),
	);
	if (document.getElementById(`lnkSpeedTarget`) !== null) {
		createScText(lnkSpeedTarget, `SpeedTarget`, { displayName: `scoreDetail`, targetLabel: `lnkSpeedTarget`, x: -10 });
	}
	movePointer(0);
};

/**
 * 合計速度の表示更新
 * @param {number} _speed 
 * @param {number} _boost 
 * @param {number} _frame 
 */
const calculateTotalSpeed = (_speed = null, _boost = null, _frame = 0) => {
	if (document.getElementById(`lblSpdHeader`) === null) {
		return;
	}
	let speed, boost;
	if (_speed !== null && _boost !== null) {
		speed = _speed;
		boost = _boost;
		lblSpdOverall.textContent = `x${_speed.toFixed(2)}`;
		lblSpdBoost.textContent = `x${_boost.toFixed(2)}`;
	} else {
		speed = Number(lblSpdOverall.textContent.slice(1));
		boost = Number(lblSpdBoost.textContent.slice(1));
	}
	// Ringは矢印の初期倍速ではなく、Displayで設定するRingSpeedを基準にする
	const baseSpeed = getSpeedGraphTarget() === `Ring` ? g_stateObj.ringSpeed : g_stateObj.speed;
	lblSpdBase.textContent = `${baseSpeed.toFixed(2)}`;
	lblSpdTotal.textContent = `=${(baseSpeed * speed * boost).toFixed(2)}`;
	lblSpdFrame.textContent = `[${transFrameToTimer(_frame + g_detailObj.startFrame[g_stateObj.scoreId])}]`;
};

/**
 * 譜面密度グラフの描画
 * @param {number} _scoreId 
 */
const drawDensityGraph = _scoreId => {

	const canvas = document.getElementById(`graphDensity`);
	const context = canvas.getContext(`2d`);
	drawBaseLine(context);
	for (let j = 0; j < g_limitObj.densityDivision; j++) {
		context.beginPath();
		[``, `2Push`, `3Push`].forEach(val => {
			context.fillStyle = (g_detailObj.maxDensity[_scoreId].includes(j)
				? g_graphColorObj[`max${val}`]
				: g_graphColorObj[`default${val}`]
			);
			context.fillRect(16 * j * 16 / g_limitObj.densityDivision + 30,
				195 - 9 * g_detailObj[`density${val}Data`][_scoreId][j] / 10,
				15.5 * 16 / g_limitObj.densityDivision, 9 * g_detailObj[`density${val}Diff`][_scoreId][j] / 10
			);
		});
		context.stroke();
	}

	const lineNames = [`Single`, `Chord`, `Triad+`];
	Object.keys(g_graphColorObj).filter(val => val.indexOf(`max`) !== -1).forEach((val, j) => {
		const lineX = 70 + j * 70;

		context.beginPath();
		context.lineWidth = 3;
		context.strokeStyle = g_graphColorObj[val];
		context.moveTo(lineX, 215);
		context.lineTo(lineX + 20, 215);
		context.stroke();
		fillCanvasText(context, lineNames[j], lineX + 20, 218, { siz: g_limitObj.difSelectorSiz, color: g_rankObj.rankColorAllPerfect });
	});

	const obj = getScoreBaseData(_scoreId);
	updateScoreDetailLabel(`Density`, `APM`, obj.apm, 0, g_lblNameObj.s_apm);
	updateScoreDetailLabel(`Density`, `Time`, obj.playingTime, 1, g_lblNameObj.s_time);
	updateScoreDetailLabel(`Density`, `Arrow`, obj.arrowCnts, 3, g_lblNameObj.s_arrow);
	updateScoreDetailLabel(`Density`, `Frz`, obj.frzCnts, 4,
		`${g_lblNameObj.s_frz}${g_headerObj.frzStartjdgUse ? ' <span class="common_bold">(2x)</span>' : ''}`);
	updateScoreDetailLabel(`Density`, `Ring`, g_detailObj.ringCnt[_scoreId], 5, g_lblNameObj.s_ring);
};

/**
 * 譜面明細内の補足情報の登録・更新
 * @param {string} _name 表示する譜面明細のラベル
 * @param {string} _label 
 * @param {string} _value 
 * @param {number} [_pos=0] 表示位置
 * @param {string} [_labelname=_label]
 */
const updateScoreDetailLabel = (_name, _label, _value, _pos = 0, _labelname = _label) => {
	const baseLabel = (_bLabel, _bLabelname, _bAlign) =>
		document.getElementById(`detail${_name}`).appendChild(
			createDivCss2Label(_bLabel, _bLabelname, {
				x: 10, y: 130 + _pos * 16, w: 100, h: 16, siz: g_limitObj.difSelectorSiz, align: _bAlign,
			})
		);
	if (document.getElementById(`data${_label}`) === null) {
		baseLabel(`lbl${_label}`, `${_labelname}`, C_ALIGN_LEFT);
		baseLabel(`data${_label}`, `${_value}`, C_ALIGN_RIGHT);
	} else {
		document.getElementById(`data${_label}`).textContent = `${_value}`;
	}
};

/**
 * グラフの縦軸を描画
 * @param {CanvasRenderingContext2D} _context 
 * @param {number} [object._fixed=2] y座標）目盛表記する小数桁数
 * @param {string} [object._mark=''] y座標）目盛の単位
 * @param {number} [object._resolution=10] y座標）明細分割数
 * @param {number} [object._a=-90]
 * @param {number} [object._b=105]
 * @param {number} [object._min=0] y座標）目盛の下限値
 * @param {number} [object._max=2] y座標）目盛の上限値
 */
const drawBaseLine = (_context, { _fixed = 2, _mark = ``, _resolution = 10, _a = -90, _b = 105, _min = 0, _max = 2 } = {}) => {
	_context.clearRect(0, 0, g_limitObj.graphWidth, g_limitObj.graphHeight);

	for (let j = _min * _resolution; j <= _max * _resolution; j += 5) {
		for (let k = 0; k < 5; k++) {
			if ((j + k) % 5 === 0) {
				drawLine(_context, (j + k) / _resolution, `main`, { _fixed, _mark, _a, _b });
			} else {
				drawLine(_context, (j + k) / _resolution, `sub`, { _fixed, _mark, _a, _b });
			}
		}
	}
};

/**
 * グラフ上に目盛を表示
 * @param {CanvasRenderingContext2D} _context 
 * @param {number} _y 
 * @param {string} _lineType 
 * @param {number} [object._fixed] y座標）目盛表記する小数桁数
 * @param {string} [object._mark] y座標）目盛の単位
 * @param {number} [object._a]
 * @param {number} [object._b]
 */
const drawLine = (_context, _y, _lineType, { _fixed, _mark, _a, _b } = {}) => {
	const lineY = (_y - 1) * _a + _b;
	_context.beginPath();
	_context.moveTo(30, lineY);
	_context.lineTo(g_limitObj.graphWidth, lineY);
	_context.lineWidth = 1;

	if (_lineType === `main`) {
		const textBaseObj = document.getElementById(`lnkDifficulty`);
		const textColor = textBaseObj === null ? `#ffffff` : window.getComputedStyle(textBaseObj, ``).color;
		_context.strokeStyle = textColor;
		fillCanvasText(_context, _y.toFixed(_fixed) + _mark, 2, lineY + 4, { siz: 12, color: textColor });
	} else {
		_context.strokeStyle = `#646464`;
	}
	_context.stroke();
};

/**
 * 譜面の難易度情報用ラベル作成
 * @param {number} _scoreId 
 */
const makeDifInfoLabels = _scoreId => {

	// ツール難易度
	const detailToolDif = document.getElementById(`detailToolDif`);
	/**
	 * 譜面の難易度情報ラベルの作成
	 * @param {string} _lbl 
	 * @param {string} _data 
	 * @param {object} _obj 
	 * @returns {HTMLDivElement}
	 */
	const makeDifInfoLabel = (_lbl, _data, { x = 130, y = 25, w = 125, h = 35, siz = g_limitObj.difSelectorSiz, ...rest } = {}) =>
		createDivCss2Label(_lbl, _data, { x, y, w, h, siz, align: C_ALIGN_LEFT, ...rest });

	let printData = ``;
	for (let j = 0; j < g_detailObj.arrowCnt.length; j++) {
		const obj = getScoreBaseData(j);
		printData +=
			// 譜面番号
			`[${j + 1}]\t` +
			// ツール値
			`${g_detailObj.toolDif[j].tool}\t` +
			// 同時
			`${g_detailObj.toolDif[j].douji}\t` +
			// 縦連
			`${g_detailObj.toolDif[j].tate}\t` +
			// 総矢印数
			`${(obj.arrowCnts + obj.frzCnts + g_detailObj.ringCnt[j])}\t` +
			// 矢印
			`${obj.arrowCnts}\t` +
			// フリーズアロー
			`${obj.frzCnts}\t` +
			// リングノート
			`${g_detailObj.ringCnt[j]}\t` +
			// APM
			`${obj.apm}\t` +
			// 時間(分秒)
			`${obj.playingTime}\r\n`;
	}
	multiAppend(detailToolDif,
		makeDifInfoLabel(`lblTooldif`, g_lblNameObj.s_level, g_lblPosObj.lblTooldif),
		makeDifInfoLabel(`dataTooldif`, ``, g_lblPosObj.dataTooldif),
		makeDifInfoLabel(`lblDouji`, g_lblNameObj.s_douji, g_lblPosObj.lblDouji),
		makeDifInfoLabel(`lblTate`, g_lblNameObj.s_tate, g_lblPosObj.lblTate),
		makeDifInfoLabel(`dataDouji`, ``, g_lblPosObj.dataDouji),
		makeDifInfoLabel(`dataTate`, ``, g_lblPosObj.dataTate),
		makeDifInfoLabel(`lblArrowInfo`, g_lblNameObj.s_cnts, g_lblPosObj.lblArrowInfo),
		makeDifInfoLabel(`dataArrowInfo`, ``, g_lblPosObj.dataArrowInfo),
		makeDifInfoLabel(`lblArrowInfo2`, ``, g_lblPosObj.lblArrowInfo2),
		makeDifInfoLabel(`dataArrowInfo2`, ``, g_lblPosObj.dataArrowInfo2),
		makeDifLblCssButton(`lnkDifInfo`, g_lblNameObj.s_print, 8, () => {
			copyTextToClipboard(
				`****** ${g_lblNameObj.s_printTitle} [${g_version}] ******\r\n\r\n`
				+ `\t${g_lblNameObj.s_printHeader}\r\n\r\n${printData}`, g_msgInfoObj.I_0003
			);
		}, g_lblPosObj.lnkDifInfo),
	);
	createScText(lnkDifInfo, `DifInfo`, { targetLabel: `lnkDifInfo`, x: -10 });
};

/**
 * 譜面の難易度情報更新
 * @param {number} _scoreId 
 */
const makeDifInfo = _scoreId => {

	const arrowCnts = sumData(g_detailObj.arrowCnt[_scoreId]);
	const frzCnts = sumData(g_detailObj.frzCnt[_scoreId].map(val => Math.floor(val)));
	const push3CntStr = (g_detailObj.toolDif[_scoreId].push3.length === 0
		? `None`
		: `(${g_detailObj.toolDif[_scoreId].push3.join(', ')})`
	);

	if (document.getElementById(`lblTooldif`) === null) {
		makeDifInfoLabels(_scoreId);
	}
	dataTooldif.textContent = g_detailObj.toolDif[_scoreId].tool;
	dataDouji.textContent = g_detailObj.toolDif[_scoreId].douji;
	dataTate.textContent = g_detailObj.toolDif[_scoreId].tate;
	lblArrowInfo2.innerHTML = g_lblNameObj.s_linecnts.split(`{0}`)
		.join(`${makeDedupliArray(g_detailObj.toolDif[_scoreId].push3).length} /cnt:${g_detailObj.toolDif[_scoreId].push3cnt}`);
	dataArrowInfo.innerHTML =
		`${arrowCnts + frzCnts * (g_headerObj.frzStartjdgUse ? 2 : 1) + g_detailObj.ringCnt[_scoreId]} ` +
		`<span style="font-size:${wUnit(g_limitObj.difSelectorSiz)};">` +
		`(${arrowCnts} + ${frzCnts}${g_headerObj.frzStartjdgUse ? ' <span class="common_bold">x 2</span>' : ''}` +
		`${hasRingNotes() ? ` + ${g_detailObj.ringCnt[_scoreId]}` : ''})` +
		`</span>`;

	const makeArrowCntsView = (_cntlist) => {
		const targetKey = g_headerObj.keyLabels[_scoreId];
		const cntlist = [
			_cntlist.filter((val, j) =>
				g_keyObj[`pos${targetKey}_0`][j] < g_keyObj[`div${targetKey}_0`]),
			_cntlist.filter((val, j) =>
				g_keyObj[`pos${targetKey}_0`][j] >= g_keyObj[`div${targetKey}_0`])
		];

		let cntlistStr = ``;
		cntlist.filter(array => array.length > 0).forEach(array => {
			const maxVal = array.reduce((a, b) => Math.max(a, b));
			const minVal = array.reduce((a, b) => Math.min(a, b));

			cntlistStr += `[ `;
			array.forEach((val, j) => {
				if (maxVal !== minVal) {
					array[j] = (val === minVal
						? `<span class="settings_minArrowCnts">${val}</span>`
						: (val === maxVal ? `<span class="settings_maxArrowCnts common_bold">${val}</span>` : val));
				}
				if (val - Math.floor(val) > 0) {
					array[j] = `<span class="keyconfig_warning">${val}</span>`;
				}
			});
			cntlistStr += array.join(`, `) + ` ]`;
		});

		return cntlistStr;
	}

	dataArrowInfo2.innerHTML = `<br>${makeArrowCntsView(g_detailObj.arrowCnt[_scoreId])}<br><br>
			${makeArrowCntsView(g_detailObj.frzCnt[_scoreId])}<br><br>${push3CntStr}`;
};

/**
 * ハイスコア表示
 * @param {number} _scoreId 
 */
const makeHighScore = _scoreId => {
	const detailHighScore = document.getElementById(`detailHighScore`);

	// 再描画のため一度クリア
	deleteChildspriteAll(`detailHighScore`);

	const keyCtrlPtn = `${g_keyObj.currentKey}_${g_keyObj.currentPtn}`;
	const assistFlg = (g_autoPlaysBase.includes(g_stateObj.autoPlay) ? `` : `-${getStgDetailName(g_stateObj.autoPlay)}${getStgDetailName('less')}`);
	const mirrorName = (g_stateObj.shuffle === C_FLG_OFF ? `` : `-${g_stateObj.shuffle}`);
	const transKeyName = getTransKeyName();
	let scoreName = getStorageKeyName(g_headerObj.keyLabels[_scoreId], transKeyName, assistFlg, mirrorName, _scoreId);

	if (!hasVal(g_localStorage.highscores?.[scoreName])) {

		// 古いキー定義の情報を検索
		const relatedKeys = Object.entries(g_keyObj.keyTransPattern)
			.filter(([key, value]) => value === g_headerObj.keyLabels[_scoreId])
			.map(([key]) => key);

		// 古いキー定義のハイスコアがいる場合は、現行キー定義として表示
		for (const legacyKey of relatedKeys) {
			let tmpScoreName = getStorageKeyName(legacyKey, transKeyName, assistFlg, mirrorName, _scoreId);
			const src = g_localStorage.highscores?.[tmpScoreName];
			if (hasVal(src)) {
				g_localStorage.highscores[scoreName] = structuredClone(src);
				break;
			}
		}
	}

	const createScoreLabel = (_id, _text, {
		xPos = 0, yPos = 0, dx = 0, w = 150, h = 17, colorName = _id, align = C_ALIGN_LEFT, overflow = `visible`
	} = {}) =>
		createDivCss2Label(`lblH${toCapitalize(_id)}`, _text, {
			x: xPos * 150 + 130 + dx, y: yPos * 16 + 5, w, h, siz: 14, align, overflow,
		}, g_cssObj[`common_${colorName}`]);

	const charas = [
		`ii`, `shakin`, `matari`, `shobon`, `uwan`, `kita`, `iknai`, `maxCombo`, `fmaxCombo`, ``, `score`,
	];
	const extData = {
		fast: `diffFast`, slow: `diffSlow`, adj: `estAdj`, excessive: `excessive`,
	};
	// 各判定 (FreezeComboとScoreの間に1行の空白を入れる)
	charas.forEach((chara, j) => {
		if (chara === ``) {
			return;
		}
		multiAppend(detailHighScore,
			createScoreLabel(chara, g_lblNameObj[`j_${chara}`], { yPos: j }),
			createScoreLabel(`${chara}S`, g_localStorage.highscores?.[scoreName]?.[chara] ?? C_FLG_HYPHEN,
				{ xPos: 0, yPos: j, align: C_ALIGN_RIGHT }),
		);
	});
	// Fast, Slow, 推定Adj, Excessive (値が無ければスキップ)
	Object.keys(extData).forEach((chara, j) => {
		if (!hasVal(g_localStorage.highscores?.[scoreName]?.[chara], C_FLG_HYPHEN)) {
			return;
		}
		multiAppend(detailHighScore,
			createScoreLabel(chara, g_lblNameObj[`j_${chara}`], { xPos: 1, yPos: j, dx: 20, colorName: extData[chara] }),
			createScoreLabel(`${chara}S`, g_localStorage.highscores?.[scoreName]?.[chara],
				{ xPos: 1, yPos: j, dx: -25, align: C_ALIGN_RIGHT }),
		);
	});
	if (hasVal(g_localStorage.highscores?.[scoreName]?.adj)) {
		multiAppend(detailHighScore, createScoreLabel(`adjF`, `f`, { xPos: 2, yPos: 2, dx: -23 }));
	}

	// カスタム表示 (resultValsViewに指定した表示のみ)
	g_headerObj.resultValsView
		.filter(key => hasVal(g_localStorage.highscores?.[scoreName]?.[g_presetObj.resultVals?.[key]]))
		.forEach((key, j) => {
			multiAppend(detailHighScore,
				createScoreLabel(key, g_presetObj.resultVals[key], { xPos: 1, yPos: j + 5, dx: 20 }),
				createScoreLabel(`${key}S`, g_localStorage.highscores?.[scoreName]?.[g_presetObj.resultVals[key]],
					{ xPos: 1, yPos: j + 5, dx: -25, align: C_ALIGN_RIGHT }),
			);
		});
	// ランク、クリアランプ、特殊設定条件
	multiAppend(detailHighScore,
		createDivCss2Label(`lblHRank`, g_localStorage.highscores?.[scoreName]?.rankMark ?? `--`, {
			...g_lblPosObj.lblHRank,
			color: g_localStorage.highscores?.[scoreName]?.rankColor ?? `#666666`,
			fontFamily: getBasicFont(`"Bookman Old Style"`),
		}),
		createScoreLabel(`dateTime`, g_localStorage.highscores?.[scoreName]?.dateTime ?? `----/--/-- --:--`, { yPos: 12 }),
		createScoreLabel(`marks`,
			`${g_localStorage.highscores?.[scoreName]?.fullCombo ?? '' ? '<span class="result_FullCombo">◆</span>' : ''}` +
			`${g_localStorage.highscores?.[scoreName]?.perfect ?? '' ? '<span class="result_Perfect">◆</span>' : ''}` +
			`${g_localStorage.highscores?.[scoreName]?.allPerfect ?? '' ? '<span class="result_AllPerfect">◆</span>' : ''}`,
			{ xPos: 1, dx: 20, yPos: 12, w: 100, align: C_ALIGN_CENTER }),
		createScoreLabel(`clearLamps`,
			`Cleared: ` + (g_localStorage.highscores?.[scoreName]?.clearLamps?.join(', ') ?? C_FLG_HYPHEN),
			{ yPos: 13, overflow: C_DIS_AUTO, w: g_sWidth / 2 + 40, h: 37 }),

		createScoreLabel(`shuffleS`,
			g_stateObj.shuffle.indexOf(`Mirror`) < 0
				? `` : `Shuffle: <span class="common_shuffle">${g_stateObj.shuffle}</span>`,
			{ yPos: 11.5, dx: -130 }),
		createScoreLabel(`assistS`,
			g_autoPlaysBase.includes(g_stateObj.autoPlay)
				? `` : `Assist: <span class="common_assist">${g_stateObj.autoPlay}</span>`,
			{ yPos: 12.5, dx: -130 }),
		createScoreLabel(`anotherS`,
			!hasVal(g_keyObj[`transKey${keyCtrlPtn}`])
				? `` : `A.Keymode: <span class="common_another">${g_keyObj[`transKey${keyCtrlPtn}`]}</span>`,
			{ yPos: 13.5, dx: -130 }),
	);

	// 結果をクリップボードへコピー (ハイスコア保存分)
	if (g_localStorage.highscores?.[scoreName] !== undefined) {
		const baseTwitUrl = g_isLocal ? `` : getScoreUrl(_scoreId);

		let tweetFrzJdg = ``;
		let tweetMaxCombo = `${g_localStorage.highscores?.[scoreName]?.maxCombo}`;
		if (sumData(g_detailObj.frzCnt[_scoreId]) > 0) {
			tweetFrzJdg = `${g_localStorage.highscores?.[scoreName]?.kita}-${g_localStorage.highscores?.[scoreName]?.iknai}`;
			tweetMaxCombo += `-${g_localStorage.highscores?.[scoreName]?.fmaxCombo}`;
		}

		const musicTitle = g_headerObj.musicTitles[g_headerObj.musicNos[_scoreId]] || g_headerObj.musicTitle;
		let tweetDifData = `${getKeyName(g_headerObj.keyLabels[_scoreId])}${transKeyName}${getStgDetailName('k-')}${g_headerObj.difLabels[_scoreId]}${assistFlg}`;
		if (g_stateObj.shuffle !== `OFF`) {
			tweetDifData += `:${getStgDetailName(g_stateObj.shuffle)}`;
		}

		const storedExcessive = g_localStorage.highscores[scoreName]?.excessive;
		const resultParams = {
			hashTag: (hasVal(g_headerObj.hashTag) ? ` ${g_headerObj.hashTag}` : ``),
			tuning: g_headerObj.creatorNames[_scoreId],
			rankMark: g_localStorage.highscores?.[scoreName]?.rankMark || `--`,
			playStyleData: g_localStorage.highscores[scoreName]?.playStyle || `--`,
			highscore: g_localStorage.highscores[scoreName],
			tweetExcessive: hasVal(storedExcessive, C_FLG_HYPHEN) ? `(+${storedExcessive})` : ``,
			musicTitle, tweetDifData, tweetFrzJdg, tweetMaxCombo, baseTwitUrl,
		};
		const resultCommon = unEscapeHtml(makeResultText(g_templateObj.resultFormatDf, resultParams));
		let tweetResultTmp = makeResultText(g_headerObj.resultFormat, resultParams);
		if (g_presetObj.resultVals !== undefined) {
			Object.keys(g_presetObj.resultVals).forEach(key =>
				tweetResultTmp = tweetResultTmp.split(`[${key}]`).join(g_localStorage.highscores[scoreName][g_presetObj.resultVals[key]] || ``));
		}
		const resultText = `${unEscapeHtml(tweetResultTmp)}`;
		multiAppend(detailHighScore,
			makeDifLblCssButton(`lnkResetHighScore`, g_lblNameObj.s_resetResult, 7, () => {
				if (window.confirm(g_msgObj.highscResetConfirm)) {
					delete g_localStorage.highscores[scoreName];
					makeHighScore(_scoreId);
				}
			}, { ...g_lblPosObj.lnkHighScore, btnStyle: `Reset` }),
			makeDifLblCssButton(`lnkHighScore`, g_lblNameObj.s_result, 8, () => {
				copyTextToClipboard(keyIsShift() ? resultCommon : resultText, g_msgInfoObj.I_0001);
			}, g_lblPosObj.lnkHighScore),
		);
	}
};

/**
 * 譜面ミニマップを描画し、適切なスクロール位置へ調整する。
 * デフォルトはスクロール反転で、現在位置を保つように上下反転する。
 * @param {string} _scoreId - 描画対象の譜面ID
 * @param {object} [_options={}] - オプションパラメータ
 * @param {boolean} [_options._initFlg=false] - 譜面切替モード
 * - 前の譜面での演奏進行度（時間軸の比率）を算出し、新しい譜面でも同じ進行位置を表示する。
 *   位置記憶がない場合はフェードイン設定に基づく初期位置を表示。
 * @param {boolean} [_options._fadeinFlg=false] - フェードインモード。フェードイン設定値を優先して移動する。
 */
const drawMinimap = (_scoreId, { _initFlg = false, _fadeinFlg = false } = {}) => {
	const detailMiniMap = document.getElementById(`detailMiniMap`);
	if (detailMiniMap === null) return;   // scoreDetailUse=false 等で未生成の場合は何もしない

	const isRev = g_stateObj.miniMapRevFlg;
	const subEl = document.getElementById(`detailMiniMapSub`);
	const currentScrollTop = subEl ? subEl.scrollTop : 0;

	// 前の譜面でスクロール可能な状態だったかを判定
	const hasPreviousScrollRange = subEl && subEl.scrollHeight > subEl.clientHeight;

	// 前の譜面での「スクロール位置の比率」を計算
	// 完全に一番上のときは 0、一番下のときは 1 となる比率
	let progressRatio = 0;
	if (hasPreviousScrollRange) {
		const rawRatio = currentScrollTop / (subEl.scrollHeight - subEl.clientHeight);
		// リバース時は「上が終点」なので、進行度としては反転させる
		progressRatio = isRev ? (1.0 - rawRatio) : rawRatio;
	}

	// 再描画のため一度クリア
	deleteChildspriteAll(`detailMiniMap`);

	// --- ミニマップ生成/取得 (Lazy Generation) ---
	let savedCanvases = isRev
		? g_detailObj.scoreMinimapReverse[_scoreId]
		: g_detailObj.scoreMinimap[_scoreId];

	const params = g_detailObj.miniMapParams[_scoreId];
	const kPtn = params._keyCtrlPtn;
	// リング帯の有無で幅が変わるため、キー種 + リング帯有無でキャッシュする
	const headerKey = params.config.ringBandWidth > 0 ? `${kPtn}_ring` : kPtn;
	if (!g_detailObj.scoreMinimapHeader[headerKey]) {
		// ヘッダーはキー種(+リング帯有無)ごとに共通なので、未作成の場合のみ生成してキャッシュ
		g_detailObj.scoreMinimapHeader[headerKey] = createMinimapHeader(params.config, kPtn, params._keyNum);
	}
	if (!savedCanvases) {
		// 未作成の場合のみミニマップを生成（Lazy Generation）
		savedCanvases = generateMinimapData(params, isRev);

		// 生成したものをキャッシュに保存
		if (isRev) {
			g_detailObj.scoreMinimapReverse[_scoreId] = savedCanvases;
		} else {
			g_detailObj.scoreMinimap[_scoreId] = savedCanvases;
		}
	}

	// --- ヘッダー部分 ---
	const detailMiniMapHeader = createEmptySprite(detailMiniMap, `detailMiniMapHeader`, g_windowObj.detailMiniMapHeader);
	$id(`detailMiniMapHeader`).top = wUnit(g_stateObj.miniMapRevFlg ? 230 + g_sHeight - 500 : 0);
	detailMiniMapHeader.appendChild(g_detailObj.scoreMinimapHeader[headerKey]);

	// --- メイン（譜面）部分 ---
	const detailMiniMapSub = createEmptySprite(detailMiniMap, `detailMiniMapSub`, g_windowObj.detailMiniMapSub);
	$id(`detailMiniMapSub`).top = wUnit(g_stateObj.miniMapRevFlg ? 0 : 15);

	Object.assign(detailMiniMapSub.style, {
		overflowX: 'hidden',
		overflowY: 'auto',
		pointerEvents: 'auto',
		display: 'block',
		textAlign: 'left',
	});

	if (savedCanvases && Array.isArray(savedCanvases)) {
		// 退避したCanvasそのものをDOMに追加（再描画不要で高速）
		savedCanvases.forEach(canvas => {
			Object.assign(canvas.style, { position: 'static', display: 'block', height: 'auto' });
			detailMiniMapSub.appendChild(canvas);
		});
	}
	const scrollHeight = Math.max(detailMiniMapSub.scrollHeight - detailMiniMapSub.clientHeight, 0);
	const playingFrame = Math.max(g_detailObj.playingFrame[_scoreId], 1);
	const lastFrame = g_detailObj.startFrame[_scoreId] + g_detailObj.playingFrameWithBlank[_scoreId];
	const firstArrowFrame = lastFrame - g_detailObj.playingFrame[_scoreId];
	const fadeinFrameOffset = Math.max(0, Math.min(
		playingFrame,
		getStartFrame(lastFrame, g_stateObj.fadein, _scoreId) - firstArrowFrame
	));
	const fadeinScrollTop = scrollHeight * fadeinFrameOffset / playingFrame;
	const visualFadeinPos = isRev ? scrollHeight - fadeinScrollTop : fadeinScrollTop;

	// --- スクロール位置の決定ロジック
	let targetScrollTop = 0;

	if (_fadeinFlg) {
		// 【最優先】フェードイン操作時：設定値を強制適用
		targetScrollTop = visualFadeinPos;
	} else if (_initFlg) {
		// 【譜面切替時】
		if (hasPreviousScrollRange) {
			// 以前の進行度を継承
			const visualRatio = isRev ? (1.0 - progressRatio) : progressRatio;
			targetScrollTop = scrollHeight * visualRatio;
		} else {
			// 初回はフェードイン位置
			targetScrollTop = visualFadeinPos;
		}
	} else {
		// 【リバース切替時】物理反転
		targetScrollTop = scrollHeight - currentScrollTop;
	}
	detailMiniMapSub.scrollTop = targetScrollTop;

	if (document.getElementById(`lnkMiniMapRev`) === null) {
		scoreDetail.appendChild(
			makeDifLblCssButton(`lnkMiniMapRev`, g_lblNameObj.s_rev + `${g_stateObj.miniMapRevFlg ? `↑` : `↓`}`, 8, () => {
				g_stateObj.miniMapRevFlg = !g_stateObj.miniMapRevFlg;
				lnkMiniMapRev.textContent = g_lblNameObj.s_rev + `${g_stateObj.miniMapRevFlg ? `↑` : `↓`}`;
				drawMinimap(g_stateObj.scoreId);
				createScText(lnkMiniMapRev, `MiniMapRev`, { targetLabel: `lnkMiniMapRev`, x: -12 });
			}, g_lblPosObj.lnkMiniMapRev)
		);
		createScText(lnkMiniMapRev, `MiniMapRev`, { targetLabel: `lnkMiniMapRev`, x: -12 });
	}
};

/**
 * 譜面ミニマップ：キー名を表示するヘッダーキャンバスを作成する
 * @param {object} _config ミニマップの基本設定
 * @param {number} _config.timeMargin 時間軸のマージン
 * @param {number} _config.laneWidth レーンの幅
 * @param {number} _config.logicalWidth キャンバスの論理幅
 * @param {string} _keyCtrlPtn キーコントロールパターン
 * @param {number} _keyNum キー数
 * @return {HTMLCanvasElement} ヘッダー用のキャンバス要素
 */
const createMinimapHeader = (_config, _keyCtrlPtn, _keyNum) => {
	const { timeMargin, laneWidth, logicalWidth, ringBandWidth = 0 } = _config;
	const headerHeight = 15; // ヘッダーの固定高

	const canvas = createCanvas(null, { w: logicalWidth, h: headerHeight, position: null });
	const ctx = canvas.getContext('2d');

	// 各レーンのキー名を描画
	for (let j = 0; j < _keyNum; j++) {
		// config.laneWidth を使って中央座標を計算
		const x = timeMargin + j * laneWidth + laneWidth / 2;
		const keyText = g_kCd[g_keyObj[`keyCtrl${_keyCtrlPtn}`][j][0]].split(` `).join(``);

		// 視覚的な中央調整で +2px
		fillCanvasText(ctx, keyText, x, headerHeight / 2 + 2, { siz: 10, color: '#999', align: C_ALIGN_CENTER, baseline: `middle` });
	}
	// リングノート帯の見出し
	if (ringBandWidth > 0) {
		const bandX = timeMargin + laneWidth * _keyNum + 4;
		fillCanvasText(ctx, `Ring`, bandX + (ringBandWidth - 4) / 2, headerHeight / 2 + 2,
			{ siz: 10, color: '#999', align: C_ALIGN_CENTER, baseline: `middle` });
	}

	return canvas;
};

/**
 * 譜面ミニマップ：譜面ミニマップ本体生成
 * @param {object} _params ミニマップ生成のためのパラメータオブジェクト
 * @param {object} _params._scoreObj 譜面データオブジェクト
 * @param {number} _params._keyNum キー数
 * @param {number} _params._playingFrame 演奏時間（フレーム数）
 * @param {number} _params._firstArrowFrame 最初の矢印のフレーム位置
 * @param {string} _params._keyCtrlPtn キーコントロールパターン
 * @param {object} _params.config ミニマップの基本設定
 * @param {number} _params.config.scale ミニマップの時間軸のスケール
 * @param {number} _params.config.timeMargin 時間軸のマージン
 * @param {number} _params.config.laneWidth レーンの幅
 * @param {number} _params.config.logicalWidth キャンバスの論理幅
 * @param {number} _params.config.mmMarginY ミニマップの上下マージン
 * @param {boolean} _isReverse ミニマップのリバース表示フラグ
 * @returns {HTMLCanvasElement[]} ミニマップ用のキャンバス要素の配列
 */
const generateMinimapData = (_params, _isReverse) => {
	const { _scoreObj, _keyNum, _playingFrame, _firstArrowFrame, _keyCtrlPtn, config } = _params;
	const { scale, timeMargin, laneWidth, logicalWidth, mmMarginY, ringBandWidth = 0 } = config;

	const mmHeightTotal = _playingFrame * scale + mmMarginY * 2;
	const canvases = createSplitCanvases(logicalWidth, mmHeightTotal);

	const getY = (frame) => {
		const relativeFrame = frame - _firstArrowFrame;
		const rawY = relativeFrame * scale;
		// mmHeightTotalから引くのではなく、中身の演奏時間部分(_playingFrame * scale)を基準にリバース
		return _isReverse
			? (_playingFrame * scale - rawY + mmMarginY)
			: (rawY + mmMarginY);
	};

	// 1. 時間軸描画
	const interval = g_fps;
	for (let f = Math.ceil(_firstArrowFrame / interval) * interval; f <= _firstArrowFrame + _playingFrame; f += interval) {
		const y = getY(f);
		distributeDrawing(canvases, y - 5, 10, g_dpr, (ctx) => {
			ctx.strokeStyle = '#444';
			ctx.fillStyle = '#999';
			ctx.font = `10px ${getBasicFont()}`;
			ctx.textAlign = 'right';
			ctx.textBaseline = 'middle';
			ctx.beginPath(); ctx.moveTo(timeMargin, y); ctx.lineTo(timeMargin + laneWidth * _keyNum, y); ctx.stroke();
			const [m, s] = transFrameToTimer(f).split(':');
			ctx.fillText(`${m.padStart(2, '0')}:${s}`, timeMargin, y);
		});
	}

	// 2. フリーズノート
	for (let j = 0; j < _keyNum; j++) {
		const frz = _scoreObj.frzData[j];
		for (let k = 0; k < frz.length; k += 2) {
			const start = frz[k];
			const end = frz[k + 1];

			// 終了地点がない、またはどちらかが数値でない場合はスキップ
			if (end === undefined || isNaN(start) || isNaN(end)) {
				console.warn(`Minimap: Incomplete freeze note pair at lane ${j}, index ${k}`);
				continue;
			}
			const y1 = getY(start);
			const y2 = getY(end);
			const top = Math.min(y1, y2);
			const h = Math.abs(y2 - y1);
			const x = timeMargin + j * laneWidth;
			distributeDrawing(canvases, top, h, g_dpr, (ctx) => {
				ctx.fillStyle = 'rgba(0, 200, 255, 0.4)';
				ctx.fillRect(x + 2, top, laneWidth - 3, h);
				ctx.strokeStyle = 'rgba(0, 200, 255, 0.8)';
				ctx.strokeRect(x + 2, top, laneWidth - 3, h);
			});
		}
	}

	// 3. 通常ノート
	for (let j = 0; j < _keyNum; j++) {
		const color = g_dfColorObj.setColorType2[g_keyObj[`color${_keyCtrlPtn}_0`][j]] || '#ffffff';
		_scoreObj.arrowData[j].forEach(note => {
			const y = getY(parseFloat(note));
			distributeDrawing(canvases, y - 1.5, 3, g_dpr, (ctx) => {
				ctx.fillStyle = color;
				ctx.fillRect(timeMargin + j * laneWidth + 1, y - 1.5, laneWidth - 1, 3);
			});
		});
	}

	// 4. リングノート (レーンを持たないため、右側の専用帯に出現フレームのみ表示)
	//    座標は使わない。同一フレームに複数ある場合は帯内で横に散らして重なりを避ける
	if (ringBandWidth > 0 && _scoreObj.ringData !== undefined) {
		const bandX = timeMargin + laneWidth * _keyNum + 4;
		const bandW = ringBandWidth - 6;
		const cols = g_ringObj.cols;

		// 帯の背景
		distributeDrawing(canvases, 0, mmHeightTotal, g_dpr, (ctx) => {
			ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
			ctx.fillRect(bandX, 0, bandW, mmHeightTotal);
		});

		// フレーム毎の出現数
		const frameCnts = new Map();
		for (let k = 0; k < _scoreObj.ringData.length; k += cols) {
			const frame = parseFloat(_scoreObj.ringData[k]);
			if (!isNaN(frame)) {
				frameCnts.set(frame, (frameCnts.get(frame) ?? 0) + 1);
			}
		}

		const seen = new Map();
		for (let k = 0; k < _scoreObj.ringData.length; k += cols) {
			const frame = parseFloat(_scoreObj.ringData[k]);
			if (isNaN(frame)) continue;

			const idx = seen.get(frame) ?? 0;
			seen.set(frame, idx + 1);
			const x = bandX + bandW * (idx + 1) / (frameCnts.get(frame) + 1);
			const y = getY(frame);
			distributeDrawing(canvases, y - 4, 8, g_dpr, (ctx) => {
				ctx.fillStyle = 'rgba(255, 170, 60, 0.8)';
				ctx.beginPath();
				ctx.arc(x, y, 3, 0, Math.PI * 2);
				ctx.fill();
			});
		}
	}

	return canvases.map(item => item.canvas);
};

/**
 * 描画対象のCanvasを判定して描画を実行する
 * @param {object[]} _canvases
 * @param {HTMLCanvasElement} _canvases[].canvas 分割されたCanvas要素
 * @param {CanvasRenderingContext2D} _canvases[].ctx Canvasの描画コンテキスト
 * @param {number} _canvases[].offsetTop Canvasの論理上のオフセット位置
 * @param {number} _canvases[].logicalHeight Canvasの論理上の高さ
 * @param {number} _y
 * @param {number} _h
 * @param {number} _dpr
 * @param {Function} _drawFunc
 *   - 描画関数。前後に ctx.save() / ctx.restore() が自動で呼ばれるためctxキャッシュを使った関数
 *     (setCtxProp, fillCanvasText, fillCanvasRect など) は使用できない
 */
const distributeDrawing = (_canvases, _y, _h, _dpr, _drawFunc) => {
	_canvases.forEach(item => {
		const canvasHeight = item.logicalHeight;
		if (_y + _h >= item.offsetTop && _y <= item.offsetTop + canvasHeight) {
			item.ctx.save();
			item.ctx.translate(0, -item.offsetTop);
			_drawFunc(item.ctx);
			item.ctx.restore();
		}
	});
};

/**
 * 指定したキー名のキー別ストレージオブジェクトを取得
 * @param {string} _keyName
 * @returns {[Object, string]} [storageObj, addKey]
 */
const getKeyStorageObjByName = (_keyName) => {
	if (g_headerObj.keyExtraList.includes(_keyName)) {
		return [g_localStorage, _keyName];
	}
	return [parseStorageData(`danonicw-${_keyName}k`, {
		reverse: C_FLG_OFF, keyCtrl: [[]], keyCtrlPtn: 0, setColor: [],
	}), ``];
};

/**
 * 譜面初期化処理
 * - 譜面の基本設定（キー数、初期速度、リバース、ゲージ設定）をここで行う
 * - g_canLoadDifInfoFlg は譜面初期化フラグで、初期化したくない場合は対象画面にて false にしておく
 *   (Display設定画面、キーコンフィグ画面では通常OFF)
 *   この関数を実行後、このフラグはONに戻るようになっている 
 * - [キーコン]->[初期化]->[名称設定]の順に配置する。
 *   初期化処理にてキー数関連の設定を行っているため、この順序で無いとデータが正しく格納されない
 * 
 * @param {boolean} _chartChangeFlg
 */
const setDifficulty = (_chartChangeFlg) => {
	const scoreId = g_stateObj.scoreId;

	// ---------------------------------------------------
	// 1. キーコンフィグ設定 (KeyConfig)
	g_keyObj.currentKey = g_headerObj.keyLabels[scoreId];
	const isNotSameKey = (g_keyObj.prevKey !== g_keyObj.currentKey);

	if (g_headerObj.dummyScoreNos !== undefined) {
		g_stateObj.dummyId = setIntVal(g_headerObj.dummyScoreNos[scoreId], ``);
	}
	// 特殊キーフラグ
	g_stateObj.extraKeyFlg = g_headerObj.keyExtraList.includes(g_keyObj.currentKey);

	// ---------------------------------------------------
	// 2. 初期化設定

	// 保存した設定の再読込条件（設定画面切り替え時はスキップ）
	// ローカルストレージで保存した設定を呼び出し
	let keyCtrlPtn = `${g_keyObj.currentKey}_${g_keyObj.currentPtn}`;
	if ((g_canLoadDifInfoFlg && (isNotSameKey && g_stateObj.dataSaveFlg)) || _chartChangeFlg) {

		if (isNotSameKey && g_keyObj.prevKey !== `Dummy`) {
			// キーパターン初期化
			g_keyObj.currentPtn = 0;
			g_keycons.keySwitchNum = 0;
		}
		keyCtrlPtn = `${g_keyObj.currentKey}_${g_keyObj.currentPtn}`;
		const [storageObj, addKey] = getKeyStorageObjByName(g_keyObj.currentKey);
		if (isNotSameKey) {
			if (!g_stateObj.extraKeyFlg) {
				g_localKeyStorage = storageObj;
			}
			getKeyReverse(storageObj, addKey);

			// キーコンフィグ初期値設定
			if (storageObj[`keyCtrlPtn${addKey}`] === undefined) {
				storageObj[`keyCtrlPtn${addKey}`] = 0;
			}
			getKeyCtrl(storageObj, addKey);
			g_keyObj[`shortcut${g_keyObj.currentKey}_-1`] = structuredClone(storageObj[`shortcut${addKey}`] ?? {});

			// カラーセット初期値設定
			if (storageObj[`setColor${addKey}`] === undefined) {
				storageObj[`setColor${addKey}`] = [];
			}
			if (storageObj[`setColor${addKey}`].length > 0) {
				g_keycons.colorTypes = addValtoArray(g_keycons.colorTypes, g_keycons.colorSelf);
				resetColorType({ _fromObj: storageObj, _from: addKey, _to: g_keycons.colorSelf });
				resetColorType({ _fromObj: storageObj, _from: addKey, _toObj: g_dfColorObj, _to: g_keycons.colorSelf });

			} else {
				if (g_localStorage.colorType === g_keycons.colorSelf) {
					g_colorType = `Default`;
				}
				g_keycons.colorTypes = g_keycons.colorTypes.filter(val => val !== g_keycons.colorSelf);
			}

			// カラーグループ、シャッフルグループの設定
			g_keycons.groups.forEach(type => {
				resetGroupList(type, keyCtrlPtn);
				if (g_keyObj.currentPtn === -1) {
					const storageKeyName = storageObj[`${type}${addKey}`] || storageObj[`${type}${g_keyObj.currentKey}_-1_-1`];
					if (storageKeyName !== undefined) {
						g_keyObj[`${type}${g_keyObj.currentKey}_-1`] = structuredClone(storageKeyName);
					}
					g_keyObj[`${type}${g_keyObj.currentKey}_-1_-1`] = structuredClone(g_keyObj[`${type}${g_keyObj.currentKey}_-1`]);
				} else {
					g_keyObj[`${type}${keyCtrlPtn}`] = structuredClone(g_keyObj[`${type}${keyCtrlPtn}_0`]);
				}
			});
			// 曲中ショートカットキーの切り替え
			setPlayingShortcut();
		}
	}

	// スクロール設定用の配列を入れ替え
	g_settings.scrolls = structuredClone(
		typeof g_keyObj[`scrollDir${keyCtrlPtn}`] === C_TYP_OBJECT
			? Object.keys(g_keyObj[`scrollDir${keyCtrlPtn}`])
			: g_keyObj.scrollName_def
	);

	// アシスト設定の配列を入れ替え
	g_settings.autoPlays = (
		typeof g_keyObj[`assistPos${keyCtrlPtn}`] === C_TYP_OBJECT
			? g_autoPlaysBase.concat(Object.keys(g_keyObj[`assistPos${keyCtrlPtn}`]))
			: g_autoPlaysBase.concat()
	);

	// ゲージ設定配列の入れ替え
	g_settings.gauges = structuredClone(g_gaugeResolvedObj[scoreId].__order);

	// 速度、スクロール、ゲージ、アシスト設定のカーソル位置調整
	if (_chartChangeFlg) {
		g_stateObj.speed = g_headerObj.initSpeeds[scoreId];
		g_settings.speedNum = getCurrentNo(g_settings.speeds, g_stateObj.speed);
	}
	g_settings.scrollNum = getCurrentNo(g_settings.scrolls, g_stateObj.scroll);
	g_settings.gaugeNum = (g_initialFlg ? getCurrentNo(g_settings.gauges, g_stateObj.gauge) : 0);
	g_settings.autoPlayNum = getCurrentNo(g_settings.autoPlays, g_stateObj.autoPlay);


	// 選択中のキーのヘルプ表示
	const targetKeymode = hasVal(g_keyObj[`transKey${keyCtrlPtn}`])
		? g_keyObj[`transKey${keyCtrlPtn}`]
		: g_keyObj.currentKey;
	btnKeymodeHelp.classList.remove(g_cssObj.button_Setting, g_cssObj.button_Tweet);
	btnKeymodeHelp.classList.add(
		g_cssObj[`button_${targetKeymode !== g_keyObj.currentKey
			&& (g_keyObj.defaultKeyList.includes(targetKeymode) || g_lblNameObj[`keyHelp${targetKeymode}`]) ? `Tweet` : `Setting`}`]
	);
	btnKeymodeHelp.style.display = (
		g_keyObj.defaultKeyList.includes(targetKeymode) || g_lblNameObj[`keyHelp${targetKeymode}`]
			? `` : C_DIS_NONE
	);

	// ---------------------------------------------------
	// 3. 名称の設定

	// 譜面名設定 (Difficulty)
	const difBtn = document.getElementById(`lnkDifficulty`);
	const difWidth = difBtn === null ? 200 : parseFloat(difBtn.style.width) - 20;
	const transKeyName = getTransKeyName();
	const keyUnitName = getStgDetailName(getKeyUnitName(g_keyObj.currentKey));

	const prefix = `${getKeyName(g_keyObj.currentKey)}${transKeyName} ${keyUnitName} / `;
	let difLabel = `${g_headerObj.difLabels[scoreId]}`;

	const [difName, difSiz] = getFontSizeMulti(difLabel, difWidth, { maxSiz: g_limitObj.setLblSiz, prefix });
	if (difBtn !== null) difBtn.style.fontSize = wUnit(difSiz);

	const difNames = [difName];
	if (g_headerObj.makerView) {
		difNames.push(`(${g_headerObj.creatorNames[scoreId]})`);
		difNames.forEach((difName, j) => {
			const tmpSize = getFontSize2(difName, difWidth);
			difNames[j] = `<span style="font-size:${wUnit(tmpSize)}">${difName}</span>`;
		});
	}
	if (difBtn !== null) difBtn.innerHTML = difNames.join(``);

	// 速度設定 (Speed)
	setSetting(0, `speed`, { unitName: ` ${g_lblNameObj.multi}` });

	// リバース設定 (Reverse, Scroll)
	if (g_headerObj.scrollUse) {
		g_stateObj.scroll = g_settings.scrolls[g_settings.scrollNum];
		const [visibleScr, hiddenScr] = (g_settings.scrolls.length > 1 ? [`scroll`, `reverse`] : [`reverse`, `scroll`]);
		document.getElementById(`${visibleScr}Sprite`).style.display = g_settingPos.option[visibleScr].hidden ? C_DIS_NONE : C_DIS_INHERIT;
		document.getElementById(`${hiddenScr}Sprite`).style.display = C_DIS_NONE;
		setSetting(0, visibleScr);

		// スクロール設定が表示されている場合は、その中のリバースボタンへ割り当て
		g_shortcutObj.option.KeyR.id = (g_settings.scrolls.length > 1 || g_settings.scrolls.includes(C_FLG_REVERSE)) ?
			g_shortcutObj.option.KeyR.exId : g_shortcutObj.option.KeyR.dfId;

		if (g_settings.scrolls.length > 1) {
			setReverseView(document.getElementById(`btnReverse`));
		}
	} else {
		g_settings.scrolls = structuredClone(g_keyObj.scrollName_def);
		setSetting(0, `reverse`);
	}

	// ゲージ設定
	g_stateObj.gauge = g_settings.gauges[g_settings.gaugeNum];
	setSetting(0, `gauge`);
	setGauge();

	// オート・アシスト設定 (AutoPlay)
	g_stateObj.autoPlay = g_settings.autoPlays[g_settings.autoPlayNum];
	lnkAutoPlay.textContent = getStgDetailName(g_stateObj.autoPlay);

	// 譜面毎のExcessive再設定（意図的に変更した場合のみ元に戻さない）
	if (g_canLoadDifInfoFlg && (g_stateObj.excessiveScoreId !== scoreId)) {
		g_headerObj.excessiveJdgUse = g_headerObj.excessiveJdgUses[scoreId];
		g_stateObj.excessive = boolToSwitch(g_headerObj.excessiveJdgUse);
	}
	g_headerObj.excessiveUse = g_headerObj.excessiveUses[scoreId];
	if (g_headerObj.excessiveUse) {
		setExcessive(document.getElementById(`lnkExcessive`), g_stateObj.excessive === C_FLG_ON);
		lblExcessive.style.display = C_DIS_NONE;
		lnkExcessive.style.display = C_DIS_INHERIT;
	} else {
		g_stateObj.excessiveChgFlg = false;
		lblExcessive.style.display = (g_headerObj.excessiveJdgUses[scoreId] ? C_DIS_INHERIT : C_DIS_NONE);
		lnkExcessive.style.display = C_DIS_NONE;
	}

	// 譜面明細画面の再描画
	if (g_settings.scoreDetails.length > 0) {
		drawSpeedGraph(scoreId);
		drawDensityGraph(scoreId);
		makeDifInfo(scoreId);
		makeHighScore(scoreId);
		drawMinimap(scoreId, { _initFlg: true });
	}

	// 楽曲データの表示
	lblMusicInfo.textContent = getMusicInfoView();
	lblMusicInfo.style.fontSize = wUnit(getFontSize2(lblMusicInfo.textContent, g_btnWidth(3 / 4), { maxSiz: 12 }));

	// ユーザカスタムイベント(初期)
	safeExecuteCustomHooks(`g_customJsObj.difficulty`, g_customJsObj.difficulty, _chartChangeFlg, g_canLoadDifInfoFlg);
	resolveKeyFamily();
	[`option`, `settingsDisplay`, `exSetting`].forEach(page => applyRingOnlyDisabled(page));
	// リング設定は、リングノートが無い譜面では使えない (作成済みの場合のみ)
	[`ringSpeed`, `ringGuide`].forEach(name => {
		if (hasSettingDef(name)) {
			setSettingDisabled(name, !hasRingNotes(), { reason: `noRing` });
		}
	});

	// 譜面切り替えで強制・復元されたDisplay設定も、設定番号とボタンの表示を現在値に合わせる
	g_displays.forEach(name => syncDisplaySetting(name));

	// 譜面切り替えで直接書き換えた設定 (autoPlay / gauge / excessive 等) も部品へ反映する
	g_settings.difficultyNotifyKeys.forEach(key => notifySettingChange(key));

	// 設定サマリー表示の更新
	updateSettingSummary();

	// ---------------------------------------------------
	// 4. 譜面初期情報ロード許可フラグの設定
	g_canLoadDifInfoFlg = true;
};

/**
 * keyLabelの系統ごとに、選択時に強制したい設定値・選択/離脱時の個別処理を登録する
 * @param {string} _name 系統名
 * @param {(key: string, context: { scoreId: number, ptn: string, prevKey: string }) => boolean} _match
 *   この系統に属するkeyLabelかどうかの判定関数。第二引数のcontextは任意で利用可能
 * @param {object} [_fields] path -> 値 or 値を返す関数（単純代入で済むもの）
 * @param {object} [_hooks] { onAcquire, onRelease } 選択/離脱の瞬間に1回だけ呼ばれる（複合処理用）
 * @param {object} [_appliers] path -> 個別の適用関数（単純代入で済まないfields用）
 */
const registerKeyFamily = (_name, _match, _fields = {}, _hooks = {}, _appliers = {}) => {
	g_familyObj.families.push({ name: _name, match: _match, fields: _fields, appliers: _appliers, ..._hooks });
};

/**
 * ファミリーによる強制前の値を取得する
 * @param {string} _path
 * @returns {*}
 */
const getKeyFamilyBaseVal = _path => g_familyObj.ownership[_path]
	? g_familyObj.snapshot[_path] : getPathVal(_path);

/**
 * 所有中のパスの復元値を更新する
 * @param {string} _path
 * @param {*} _value
 * @returns {boolean} ファミリーが所有している場合 true
 */
const updateKeyFamilySnapshot = (_path, _value) => {
	if (!g_familyObj.ownership[_path]) return false;
	g_familyObj.snapshot[_path] = _value;
	return true;
};

/**
 * 現在のキー状態に応じて適用すべき設定群を判定し、
 * 各パラメータの値・スナップショット・フックを管理・適用する
 */
const resolveKeyFamily = () => {
	// match() へ渡す追加情報。第一引数(keyLabel)だけで判定できる場合は無視してよい
	const context = {
		scoreId: g_stateObj.scoreId,
		ptn: g_keyObj.currentPtn,
		prevKey: g_keyObj.prevKey,
	};

	// 1. 現在のキーに一致するファミリーを検索（見つからなければ null ＝ 標準状態）
	const newFamily = g_familyObj.families.find(f => f.match(g_keyObj.currentKey, context)) ?? null;

	// 2. ファミリーが切り替わった瞬間（入場・離脱）にフック（固有の副作用）を実行
	if (newFamily !== g_familyObj.currentFamily) {
		g_familyObj.currentFamily?.onRelease?.();
		newFamily?.onAcquire?.();
		g_familyObj.currentFamily = newFamily;
	}

	// 3. 登録されているすべてのファミリーが持つパス（プロパティ）の全リストを取得
	const allPaths = new Set(g_familyObj.families.flatMap(f => Object.keys(f.fields)));
	allPaths.forEach(path => {
		const spec = newFamily?.fields[path];

		if (spec !== undefined) {
			// 【変更値の適用】現在のファミリーにそのプロパティの設定がある場合
			// 初めて書き換えるプロパティの場合のみ、元の値をスナップショット（初期値）として退避
			if (!g_familyObj.ownership[path]) {
				g_familyObj.snapshot[path] = getPathVal(path);
			}
			// 関数なら評価し、値ならそのまま適用値とする
			g_familyObj.ownership[path] = newFamily;
			const applier = newFamily.appliers[path] ?? (v => setPathVal(path, v));
			applyIfChanged(path, typeof spec === `function` ? spec() : spec, applier);

		} else if (g_familyObj.ownership[path]) {
			// 【標準への復元】別のファミリーに移行し、かつ元々自分が書き換えていたプロパティの場合
			// スナップショットから元の値（初期値）を復元し、オーナーシップを解放
			const applier = g_familyObj.ownership[path].appliers[path] ?? (v => setPathVal(path, v));
			applyIfChanged(path, g_familyObj.snapshot[path], applier);
			g_familyObj.ownership[path] = null;
		}
		// ownership[path]がnullのままなら、標準同士の切り替えでも一切触らない
	});
};

/**
 * 値に変更がある場合のみ、代入またはカスタム処理を実行する
 * - 「エンジンが前回適用した値」ではなく「実際に今その場所にある値」と比較することで、
 *   ユーザーの手動操作など、本エンジンを介さずに値が変更されたケースでも
 *   正しく差分を検知できるようにしている
 * @param {string} _path 設定のパス
 * @param {string|number} _value 適用する値
 * @param {Function} _applier 実際の適用処理を行う関数
 */
const applyIfChanged = (_path, _value, _applier) => {
	// 実際の現在値と適用したい値が一致していれば、無駄な再描画や再代入を防ぐためスキップ
	if (getPathVal(_path) === _value) return;

	// 実際の反映処理（値の代入、または画像再描画などの副作用）を実行
	_applier(_value);
};

/**
 * 譜面明細表示／非表示ボタンの処理
 * @param {boolean} [_resetFlg=false] Qキーのカーソル位置を先頭へ戻す (ハードリセット)
 */
let g_scoreDetailPrevPage = `option`;
const setScoreDetail = (_resetFlg = false) => {
	if (g_currentPage === `difSelector`) {
		resetDifWindow();
		g_stateObj.scoreDetailViewFlg = false;
		g_shortcutObj.difSelector.KeyQ.id = g_settings.scoreDetailCursors[0];
	}
	const scoreDetail = document.getElementById(`scoreDetail`);
	const detailObj = document.getElementById(`detail${g_stateObj.scoreDetail}`);
	const visibles = [`hidden`, `visible`];

	g_stateObj.scoreDetailViewFlg = !g_stateObj.scoreDetailViewFlg;
	scoreDetail.style.visibility = visibles[Number(g_stateObj.scoreDetailViewFlg)];
	detailObj.style.visibility = visibles[Number(g_stateObj.scoreDetailViewFlg)];
	visibleSettingSummary(g_stateObj.scoreDetailViewFlg ? false : g_stateObj.settingSummaryVisible);

	if (g_stateObj.scoreDetailViewFlg) {
		if (g_currentPage !== `scoreDetail`) {
			g_scoreDetailPrevPage = g_currentPage;
		}
		g_currentPage = `scoreDetail`;
	} else {
		g_currentPage = g_scoreDetailPrevPage || `option`;
	}
	setShortcutEvent(g_currentPage, () => true, { displayFlg: false });

	// Qキーのカーソル位置は、ハードリセットまたはスコア明細を閉じるときに先頭へ戻す
	if (_resetFlg || !g_stateObj.scoreDetailViewFlg) {
		[`option`, `difSelector`, `scoreDetail`].forEach(page => g_shortcutObj[page].KeyQ.id = g_settings.scoreDetailCursors[0]);
	}
	const miniMapRev = document.getElementById(`lnkMiniMapRev`);
	if (miniMapRev !== null) {
		miniMapRev.style.display =
			g_stateObj.scoreDetail === `MiniMap` && g_stateObj.scoreDetailViewFlg ? C_DIS_INHERIT : C_DIS_NONE;
	}
};

/**
 * 譜面明細の入口ボタン (「i」ボタンとハードリセット用の不可視ボタン) を作成
 * - 配置先は任意。標準画面では Speed の設定行に置く (Speed 以外の設定を選んでいる画面では、別の親に置ける)
 * @param {HTMLDivElement} _parent 配置先
 * @param {object} [object]
 * @param {number} [object.x=-25]
 * @param {number} [object.y=-60]
 * @param {number} [object.w=30]
 * @param {number} [object.h=30]
 */
const createScoreDetailEntry = (_parent, { x = -25, y = -60, w = 30, h = 30 } = {}) => {
	multiAppend(_parent,
		createCss2Button(`btnGraphB`, ``, () => true, {
			x, y, w: 0, h: 0, opacity: 0, resetFunc: () => setScoreDetail(true),
		}, g_cssObj.button_Mini),
		createCss2Button(`btnGraph`, `i`, () => true, {
			x, y, w, h, siz: g_limitObj.jdgCharaSiz, title: g_msgObj.graph,
			resetFunc: () => setScoreDetail(), cxtFunc: () => setScoreDetail(),
		}, g_cssObj.button_Mini)
	);
};

/**
 * 譜面明細画面 (Speed, Density, ToolDif, HighScore, MiniMap の切替ボタンと各明細) を作成
 * - 他の設定の領域より前面に置きたい場合は、配置先に選択領域より後ろの要素を指定する
 * @param {HTMLDivElement} _parent 配置先
 * @param {object} [_pos=g_windowObj.scoreDetail] 配置・大きさ
 * @returns {HTMLDivElement}
 */
const createScoreDetailLayer = (_parent, _pos = g_windowObj.scoreDetail) => {
	g_stateObj.scoreDetailViewFlg = false;
	const scoreDetail = createEmptySprite(_parent, `scoreDetail`, { ..._pos, visibility: `hidden` }, g_cssObj.settings_DifSelector);

	/**
	 * 譜面明細の1画面 (グラフ等を載せる領域) を作成
	 * @param {HTMLDivElement} _parent 譜面明細の領域 (scoreDetail)
	 * @param {string} _name 明細名 (Speed, Density, ToolDif, HighScore, MiniMap)
	 * @param {boolean} [_graphUseFlg=true] グラフ用のcanvasを作成するか
	 * @param {number} [_graphNum=1] canvasの重ね枚数
	 * @returns {HTMLDivElement}
	 */
	const createScoreDetailPane = (_parent, _name, _graphUseFlg = true, _graphNum = 1) => {
		const detailObj = createEmptySprite(_parent, `detail${_name}`, g_windowObj.detailObj);

		if (_graphUseFlg) {
			// グラフの背景色は譜面選択ボタン (lnkDifficulty) に合わせる。ボタンが無い画面では既定の背景とする
			const textBaseObj = document.getElementById(`lnkDifficulty`);
			const bkColor = textBaseObj === null ? `#00000080` : window.getComputedStyle(textBaseObj, ``).backgroundColor;
			for (let j = 0; j < _graphNum; j++) {
				detailObj.appendChild(
					createCanvas(`graph${_name}${j > 0 ? j + 1 : ``}`, {
						x: 125, y: 0, w: g_limitObj.graphWidth, h: g_limitObj.graphHeight,
						background: j === 0 ? bkColor : `#ffffff00`,
					})
				);
			}
		}
		return detailObj;
	};

	/**
	 * 譜面明細表示の切替 (明細を開いた状態で、表示する明細を変える)
	 * @param {number} [_val=0] g_settings.scoreDetails の番号
	 */
	const changeScoreDetail = (_val = 0) => {
		if (g_currentPage === `difSelector`) {
			resetDifWindow();
		}
		if (!g_stateObj.scoreDetailViewFlg && g_currentPage !== `scoreDetail`) {
			g_scoreDetailPrevPage = g_currentPage;
		}
		g_currentPage = `scoreDetail`;
		setShortcutEvent(g_currentPage, () => true, { displayFlg: false });
		g_stateObj.scoreDetailViewFlg = true;
		document.getElementById(`scoreDetail`).style.visibility = `visible`;
		visibleSettingSummary(false);

		// 表示内容を非表示化、ボタン色をデフォルトに戻す
		$id(`detail${g_stateObj.scoreDetail}`).visibility = `hidden`;
		document.getElementById(`lnk${g_stateObj.scoreDetail}G`).classList.replace(g_cssObj.button_Setting, g_cssObj.button_Default);

		// 選択先を表示、ボタン色を選択中に変更
		// Qキーを押したときのリンク先を次の明細へ変更
		g_stateObj.scoreDetail = g_settings.scoreDetails[_val];
		[`option`, `difSelector`, `scoreDetail`].forEach(page =>
			g_shortcutObj[page].KeyQ.id = g_settings.scoreDetailCursors[nextPos(_val, 1, g_settings.scoreDetailCursors.length)]);
		g_shortcutObj.scoreDetail.ArrowDown.id = g_settings.scoreDetailCursorsOrg[nextPos(_val, 1, g_settings.scoreDetailCursorsOrg.length)];
		g_shortcutObj.scoreDetail.ArrowUp.id = g_settings.scoreDetailCursorsOrg[nextPos(_val, -1, g_settings.scoreDetailCursorsOrg.length)];

		$id(`detail${g_stateObj.scoreDetail}`).visibility = `visible`;
		document.getElementById(`lnk${g_stateObj.scoreDetail}G`).classList.replace(g_cssObj.button_Default, g_cssObj.button_Setting);

		const miniMapRev = document.getElementById(`lnkMiniMapRev`);
		if (miniMapRev !== null) {
			miniMapRev.style.display =
				g_stateObj.scoreDetail === `MiniMap` && g_stateObj.scoreDetailViewFlg ? C_DIS_INHERIT : C_DIS_NONE;
		}
	};

	multiAppend(scoreDetail,
		createScoreDetailPane(scoreDetail, `Speed`, true, 2),
		createScoreDetailPane(scoreDetail, `Density`),
		createScoreDetailPane(scoreDetail, `ToolDif`, false),
		createScoreDetailPane(scoreDetail, `HighScore`, false),
		createScoreDetailPane(scoreDetail, `MiniMap`, false),
	);
	g_settings.scoreDetails.forEach((sd, j) => {
		scoreDetail.appendChild(
			makeDifLblCssButton(`lnk${sd}G`, getStgDetailName(sd), j, () => changeScoreDetail(j), {
				w: g_limitObj.difCoverWidth, h: 20, title: g_msgObj[`s_${sd}`],
				btnStyle: (g_stateObj.scoreDetail === sd ? `Setting` : `Default`),
			})
		);
		createScText(document.getElementById(`lnk${sd}G`), `${sd}G`, { targetLabel: `lnk${sd}G`, x: -5 });
	});
	return scoreDetail;
};

/**
 * 譜面選択の入口 (設定名ラベル、譜面名ボタン、右回し・左回しボタン、ショートカット表示) を作成
 * - 譜面名ボタン (lnkDifficulty) は譜面の切替時に表示が更新されるため、譜面選択を持つ画面には必ず置く
 * - 譜面数が多い場合 (difSelectorUse) は、譜面名ボタンから譜面選択画面 (difSelector) へ移動する
 * @param {HTMLDivElement} _parent 配置先
 * @param {object} [object]
 * @param {boolean} [object.labelFlg=true] 設定名ラベルを作成するか
 * @returns {HTMLDivElement} 譜面名ボタン
 */
const createDifficultyEntry = (_parent, { labelFlg = true } = {}) => {
	if (labelFlg) {
		_parent.appendChild(createLblSetting(`Difficulty`, -5));
	}
	const lnkDifficulty = makeSettingLblCssButton(`lnkDifficulty`, ``, 0, () => changeDifficulty(), {
		y: -10, h: g_limitObj.setLblHeight + 10, cxtFunc: () => changeDifficulty(-1),
	});

	// 譜面選択ボタン（メイン、右回し、左回し）
	multiAppend(_parent,
		lnkDifficulty,
		makeMiniCssButton(`lnkDifficulty`, `R`, 0, () => nextDifficulty(), { dy: -10, dh: 10 }),
		makeMiniCssButton(`lnkDifficulty`, `L`, 0, () => nextDifficulty(-1), { dy: -10, dh: 10 }),
	);
	createScText(_parent, `Difficulty`);
	if (g_headerObj.difSelectorUse) {
		createScText(_parent, `DifficultyList`, { x: 154, y: -10, targetLabel: `lnkDifficulty` });
	}
	return lnkDifficulty;
};

/**
 * キーモード別のヘルプ (「?」ボタン) を作成
 * @param {HTMLDivElement} _parent 配置先
 * @param {object} [_pos=g_lblPosObj.btnKeymodeHelp] 配置・大きさ
 */
const createKeymodeHelpButton = (_parent, _pos = g_lblPosObj.btnKeymodeHelp) => {
	_parent.appendChild(
		createCss2Button(`btnKeymodeHelp`, `?`, () => {
			const keyCtrlPtn = `${g_keyObj.currentKey}_${g_keyObj.currentPtn}`;
			const targetKeymode = hasVal(g_keyObj[`transKey${keyCtrlPtn}`])
				? g_keyObj[`transKey${keyCtrlPtn}`] : g_keyObj.currentKey;
			openLink(
				g_keyObj.defaultKeyList.includes(targetKeymode)
					? g_lblNameObj.keymodeUrl + targetKeymode
					: g_lblNameObj[`keyHelp${targetKeymode}`]);
		}, _pos, g_cssObj.button_Setting)
	);
};

/**
 * ゲージ設定詳細 (開始値・ボーダー・回復・ダメージ・達成率の表の領域) を作成
 * - 表の中身は setGauge (ゲージ設定の変更時) が lblGauge2 に描画する
 * @param {HTMLDivElement} _parent 配置先
 * @param {object} [_pos=g_lblPosObj.lblGauge2] 配置・大きさ
 */
const createGaugeDetail = (_parent, _pos = g_lblPosObj.lblGauge2) => {
	_parent.appendChild(createDivCss2Label(`lblGauge2`, ``, _pos));
};

/**
 * 空押し判定設定 (Excessive) の表示とボタンを作成
 * @param {HTMLDivElement} _parent 配置先
 * @param {object} [object]
 * @param {object} [object.lblPos=g_lblPosObj.lblExcessive] 設定名ラベル (使えない場合の表示) の配置
 * @param {object} [object.btnPos=g_lblPosObj.btnExcessive] ボタンの配置
 */
const createExcessiveSetting = (_parent, { lblPos = g_lblPosObj.lblExcessive, btnPos = g_lblPosObj.btnExcessive } = {}) => {
	const lnkExcessive = createCss2Button(`lnkExcessive`, g_lblNameObj.Excessive, evt => setExcessive(evt.target), {
		...btnPos,
		title: g_msgObj.excessive, cxtFunc: evt => setExcessive(evt.target),
	}, g_cssObj.button_Default, g_cssObj[`button_Rev${g_stateObj.excessive}`]);
	multiAppend(_parent,
		createDivCss2Label(`lblExcessive`, `${g_lblNameObj.Excessive}:${C_FLG_ON}`,
			lblPos, g_cssObj[`button_Disabled${C_FLG_ON}`]
		),
		lnkExcessive,
	);
	createScText(lnkExcessive, `Excessive`, { x: -13, targetLabel: `lnkExcessive` });
};

/**
 * 判定範囲詳細 (判定ごとの許容範囲の表) を作成
 * - JudgRange の変更に追従して表を作り直す。表の幅は配置先の幅に合わせる
 * @param {HTMLDivElement} _parent 配置先
 * @param {object} [_pos] 配置・大きさ
 * @returns {HTMLDivElement}
 */
const createJudgRangeDetail = (_parent, _pos = { x: 0, y: 0, w: 300, h: 64, siz: 12 }) => {
	const root = createDivCss2Label(`lblJudgRangeView`, ``, _pos);
	_parent.appendChild(root);
	const render = () => {
		if (!root.isConnected) {
			return;
		}
		const [arrowJ, frzJ] = g_judgRanges[g_stateObj.judgRange] ?? [g_judgObj.arrowJ, g_judgObj.frzJ];
		const tables = [
			[
				[g_lblNameObj.j_ii, `common_ii`, `±${arrowJ[0]} f`],
				[g_lblNameObj.j_shakin, `common_shakin`, `±${arrowJ[1]} f`],
				[g_lblNameObj.j_matari, `common_matari`, `±${arrowJ[2]} f`],
				[g_lblNameObj.j_shobon, `common_shobon`, `±${arrowJ[3]} f`],
				[g_lblNameObj.j_uwan, `common_uwan`, `> ±${arrowJ[3]} f`],
			],
			[
				[g_lblNameObj.j_kita, `common_kita`, `±${frzJ[1]} f`],
				[g_lblNameObj.j_iknai, `common_iknai`, `> ±${frzJ[1]} f`],
			],
		];
		root.textContent = ``;
		tables.forEach(cells => {
			const table = document.createElement(`div`);
			table.className = `settings_judgRangeTable`;
			cells.forEach(([name, className, value]) => {
				const cell = document.createElement(`div`);
				cell.className = `settings_judgRangeCell`;
				cell.style.width = `${100 / cells.length}%`;
				const nameElm = document.createElement(`span`);
				nameElm.className = `settings_judgRangeName ${className}`;
				nameElm.textContent = name;
				const valueElm = document.createElement(`span`);
				valueElm.className = `settings_judgRangeValue`;
				valueElm.textContent = value;
				cell.append(nameElm, valueElm);
				table.appendChild(cell);
			});
			root.appendChild(table);
		});
	};
	render();
	onSettingChange(`judgRange`, render);
	return root;
};

/**
 * 設定・オプション画面のラベル・ボタン処理の描画
 * @param {Object} _sprite 基準とするスプライト(ここで指定する座標は、そのスプライトからの相対位置)
 */
const createOptionWindow = _sprite => {

	// 各ボタン用のスプライトを作成
	const optionsprite = createEmptySprite(_sprite, `optionsprite`, g_windowObj.optionSprite);

	// 設定毎に個別のスプライトを作成し、その中にラベル・ボタン類を配置
	const spriteList = setSpriteList(g_settingPos.option);

	// ---------------------------------------------------
	// 難易度 (Difficulty)
	// 縦位置: 0 
	createDifficultyEntry(spriteList.difficulty);
	createKeymodeHelpButton(difficultySprite);

	// ---------------------------------------------------
	// 速度(Speed)
	// 縦位置: 2  短縮ショートカットあり
	createGeneralSetting(spriteList.speed, `speed`, {
		skipTerms: g_settings.speedTerms, hiddenBtn: true, scLabel: g_lblNameObj.sc_speed, roundNum: 5,
		unitName: ` ${g_lblNameObj.multi}`, addRFunc: () => calculateTotalSpeed(),
	});

	// 速度のサブ設定: プレイ中の速度変更 (縦位置: 2)
	if (g_headerObj.speedChangeUse) {
		g_settings.speedChangeNum = Math.max(g_settings.speedChanges.indexOf(g_stateObj.speedChange), 0);
		g_stateObj.speedChange = g_settings.speedChanges[g_settings.speedChangeNum];

		const setSpeedChange = _num => {
			const list = g_settings.speedChanges;
			g_settings.speedChangeNum = (g_settings.speedChangeNum + _num + list.length) % list.length;
			g_stateObj.speedChange = list[g_settings.speedChangeNum];
			const btn = document.getElementById(`btnSpeedChange`);
			btn.textContent = g_stateObj.speedChange;
			btn.classList.remove(g_cssObj.button_RevON, g_cssObj.button_RevOFF);
			btn.classList.add(g_cssObj[`button_Rev${boolToSwitch(g_stateObj.speedChange !== C_FLG_OFF)}`]);
			if (document.getElementById(`settingSumSprite`) !== null) {
				updateSettingSummary();
			}
			createScText(btn, `SpeedChange`, { x: -32, y: 0, targetLabel: `btnSpeedChange` });
			notifySettingChange(`speedChange`);
		};
		// ラベルとON/OFFボタンのみを、設定行の左端に寄せて配置する
		const lblSpeedChange = createDivCss2Label(`lblSpeedChange`, g_lblNameObj.speedChange, {
			...g_lblPosObj.lblSpeedChange, pointerEvents: C_DIS_AUTO,
		});
		lblSpeedChange.title = g_msgObj.speedChange ?? ``;
		multiAppend(spriteList.speedChange,
			lblSpeedChange,
			createCss2Button(`btnSpeedChange`, g_stateObj.speedChange, () => setSpeedChange(1), {
				...g_lblPosObj.btnSpeedChange, cxtFunc: () => setSpeedChange(-1),
			}, g_cssObj.button_Default, g_cssObj[`button_Rev${boolToSwitch(g_stateObj.speedChange !== C_FLG_OFF)}`])
		);
	}
	if (g_headerObj.baseSpeed !== 1) {
		divRoot.appendChild(
			createDivCss2Label(`lblBaseSpd`, `Δv: ${Math.round(g_headerObj.baseSpeed * 100) / 100}x`, g_lblPosObj.lblBaseSpd)
		);
	}

	// 譜面明細 (入口のボタンと明細画面)
	if (g_settings.scoreDetails.length > 0) {
		createScoreDetailEntry(spriteList.speed);
		createScoreDetailLayer(optionsprite);
	}

	// ---------------------------------------------------
	// 速度モーション (Motion)
	// 縦位置: 3
	createGeneralSetting(spriteList.motion, `motion`);

	// ---------------------------------------------------
	// リバース (Reverse) / スクロール (Scroll)
	// 縦位置: 4
	createGeneralSetting(spriteList.reverse, `reverse`, {
		// Scrollの選択肢にReverseがある場合や、reverseUse=false の場合は、Reverse設定は使えない (setReverse と同じ条件)
		isAvailable: () => !g_settings.scrolls.includes(C_FLG_REVERSE) && g_headerObj.reverseUse,
		addRFunc: () => {
			if (g_headerObj.scrollUse && g_settings.scrolls.length > 1) {
				setReverseView(document.getElementById(`btnReverse`));
			}
		}
	});
	if (g_headerObj.scrollUse) {
		createGeneralSetting(spriteList.scroll, `scroll`, {
			scLabel: g_lblNameObj.sc_scroll,
			// 選択肢が '---' のみの場合は、Scroll設定は使えない
			isAvailable: () => g_settings.scrolls.length > 1,
		});
		[$id(`lnkScroll`).left, $id(`lnkScroll`).width] = [
			wUnit(parseFloat($id(`lnkScroll`).left) + 90), wUnit(parseFloat($id(`lnkScroll`).width) - 90)
		];

		spriteList.scroll.appendChild(
			createCss2Button(`btnReverse`, `${g_lblNameObj.Reverse}:${getStgDetailName(g_stateObj.reverse)}`, evt => setReverse(evt.target), {
				...g_lblPosObj.btnReverse,
				cxtFunc: evt => setReverse(evt.target),
			}, g_cssObj.button_Default, g_cssObj[`button_Rev${g_stateObj.reverse}`])
		);
		spriteList[g_settings.scrolls.length > 1 ? `reverse` : `scroll`].style.display = C_DIS_NONE;

		// スクロール内のリバースボタンは、リバース設定の非表示指定に従う
		if (g_settingPos.option.reverse.hidden) {
			$id(`btnReverse`).display = C_DIS_NONE;
		}
	} else {
		spriteList.scroll.style.pointerEvents = C_DIS_NONE;
	}

	// ---------------------------------------------------
	// ミラー・ランダム (Shuffle)
	// 縦位置: 5.5
	createGeneralSetting(spriteList.shuffle, `shuffle`, g_settings.scoreDetails.length > 0 ? {
		addRFunc: () => makeHighScore(g_stateObj.scoreId),
	} : {});

	// ---------------------------------------------------
	// 鑑賞モード設定 (AutoPlay)
	// 縦位置: 6.5
	createGeneralSetting(spriteList.autoPlay, `autoPlay`, g_settings.scoreDetails.length > 0 ? {
		addRFunc: () => makeHighScore(g_stateObj.scoreId),
	} : {});

	// ---------------------------------------------------
	// ゲージ設定 (Gauge)
	// 縦位置: 7.5
	createGeneralSetting(spriteList.gauge, `gauge`, {
		addRFunc: () => setGauge(),
	});
	createGaugeDetail(spriteList.gauge);
	createExcessiveSetting(spriteList.gauge);

	// ---------------------------------------------------
	// タイミング調整 (Adjustment)
	// 縦位置: 10.6  短縮ショートカットあり
	createGeneralSetting(spriteList.adjustment, `adjustment`, {
		skipTerms: g_settings.adjustmentTerms, hiddenBtn: true, scLabel: g_lblNameObj.sc_adjustment, roundNum: 5,
		unitName: g_lblNameObj.frame, addRFunc: () => viewAdjustment(),
	});

	const viewAdjustment = () => {
		if (g_headerObj.playbackRate !== 1) {
			const adjustmentVal = isLocalMusicFile(g_stateObj.scoreId)
				? Math.round(g_stateObj.adjustment / g_headerObj.playbackRate)
				: (g_stateObj.adjustment / g_headerObj.playbackRate).toFixed(1);
			document.getElementById(`lnkAdjustment`).textContent = ``;
			if (document.getElementById(`lnkAdjustment1`) === null) {
				multiAppend(
					adjustmentSprite,
					createDivCss2Label(`lnkAdjustment1`, ``, g_lblPosObj.lnkAdjustment1),
					createDivCss2Label(`lnkAdjustment2`, ``, g_lblPosObj.lnkAdjustment2),
				);
			}
			document.getElementById(`lnkAdjustment1`).textContent =
				`${adjustmentVal}${g_lblNameObj.frame}`;
			document.getElementById(`lnkAdjustment2`).textContent =
				`(${g_stateObj.adjustment.toFixed(1)}${g_localStorage.adjustment === g_stateObj.adjustment ? '*' : ''})`;
		}
	};
	viewAdjustment();

	// ---------------------------------------------------
	// フェードイン (Fadein)
	// 縦位置: 11.6 スライダーあり
	spriteList.fadein.appendChild(createLblSetting(`Fadein`));

	const lnkFadein = createDivCss2Label(`lnkFadein`, `${g_stateObj.fadein}${g_lblNameObj.percent}`,
		g_lblPosObj.lnkFadein, g_cssObj.settings_FadeinBar);
	spriteList.fadein.appendChild(lnkFadein);

	const setFadein = (_sign, _step = 1) => {
		g_stateObj.fadein = nextPos(g_stateObj.fadein, _sign * _step, 100);
		fadeinSlider.value = g_stateObj.fadein;
		lnkFadein.textContent = `${g_stateObj.fadein}${g_lblNameObj.percent}`;
		updateSettingSummary();
		drawMinimap(g_stateObj.scoreId, { _fadeinFlg: true });
		notifySettingChange(`fadein`);
	};

	multiAppend(spriteList.fadein,

		// 右回し・左回しボタン
		makeMiniCssButton(`lnkFadein`, `R`, 0, () => setFadein(1)),
		makeMiniCssButton(`lnkFadein`, `L`, 0, () => setFadein(-1)),

		// フェードインのスライダー処理
		createDivCss2Label(`lblFadeinBar`, `<input id="fadeinSlider" type="range" value="${g_stateObj.fadein}" min="0" max="99" step="1">`,
			g_lblPosObj.lblFadeinBar),

	);

	const fadeinSlider = document.getElementById(`fadeinSlider`);
	g_handler.addListener(fadeinSlider, `input`, () => {
		g_stateObj.fadein = inputSlider(fadeinSlider, lnkFadein, `fadein`);
		updateSettingSummary();
		drawMinimap(g_stateObj.scoreId, { _fadeinFlg: true });
		notifySettingChange(`fadein`);
	}, false);

	// 設定の定義を登録 (スライダー設定のため、値は 0〜99 の数値。level 0 は 10 刻み)
	g_settingDefs.fadein = {
		name: `fadein`, page: `option`, pattern: `slider`, linkId: `lnkFadeinR`, list: () => [...Array(100).keys()], unitName: g_lblNameObj.percent, skipTerms: [10, 1, 1],
		text: () => `${g_stateObj.fadein}${g_lblNameObj.percent}`,
		change: (_dir, _level) => setFadein(_dir, _level === 0 ? 10 : 1),
		set: _num => {
			g_stateObj.fadein = Math.min(Math.max(Number(_num), 0), 99);
			fadeinSlider.value = g_stateObj.fadein;
			lnkFadein.textContent = `${g_stateObj.fadein}${g_lblNameObj.percent}`;
			updateSettingSummary();
			drawMinimap(g_stateObj.scoreId, { _fadeinFlg: true });
			notifySettingChange(`fadein`);
		},
	};

	// ---------------------------------------------------
	// ボリューム (Volume) 
	// 縦位置: 12.6
	createGeneralSetting(spriteList.volume, `volume`, { unitName: g_lblNameObj.percent });

	// 譜面番号の再取得
	g_stateObj.scoreId = getNextDifficulty(g_stateObj.scoreId, 0);
	const keyLists = makeDedupliArray(g_headerObj.viewLists.map(j => g_headerObj.keyLabels[j]));
	g_headerObj.viewKeyLists = keyLists.sort((a, b) => parseInt(a) - parseInt(b));
	g_headerObj.difSelectorUse = getDifSelectorUse(g_rootObj.difSelectorUse);

	// 設定画面の一通りのオブジェクトを作成後に譜面・速度・ゲージ設定をまとめて行う
	setDifficulty(false);
	optionsprite.oncontextmenu = () => false;
};

/**
 * 設定の定義 (createGeneralSetting で作成した設定を、設定名をキーにして登録)
 * - スキンなどが、設定画面のボタンを介さずに、値の変更・取得を行うために使用する
 * - 値の変更・取得は、stepSetting / getSettingText / isSettingDisabled を使用すること
 * - list: 設定リストが g_settings.xxxs と異なる設定 (Display設定) のみ、設定リストを返す処理
 * - グループ設定 (children を持つ親) は、子設定を束ねて1項目として表示する。親の現在値は value() で返す
 *   子設定は parent に親の設定名を持ち、一覧・カードには出さない
 * @type {Object.<string, { name: string, page: string, linkId: string, unitName: string, skipTerms: number[], isAvailable: Function, list: Function, change: Function, set: Function, children: string[], parent: string, label: string, helpKey: string, value: Function, text: Function }>}
 */
const g_settingDefs = {};

/**
 * 設定画面に、その設定が作成されているか (画面を切り替えた後は false)
 * @param {string} _settingName 設定名 (speed, motion など)
 * @returns {boolean}
 */
const hasSettingDef = _settingName =>
	g_settingDefs[_settingName] !== undefined
	&& (g_settingDefs[_settingName].linkId === undefined
		|| document.getElementById(g_settingDefs[_settingName].linkId) !== null);

/**
 * 設定の現在値 (グループ設定は子設定から組み立てた値)
 * @param {string} _settingName 設定名
 * @returns {*} 現在値
 */
const getSettingValue = _settingName =>
	g_settingDefs[_settingName]?.value?.() ?? g_stateObj[_settingName];

/**
 * 設定が使えない状態かどうか (xxxUse: false、リングのみの譜面など。ボタンの無効表示と同じ状態。
 * Scrollの選択肢にReverseがある場合のReverseのように、設定ごとの使用条件 (isAvailable) を満たさない場合も含む)
 * @param {string} _settingName 設定名
 * @returns {boolean}
 */
const isSettingDisabled = _settingName =>
	document.getElementById(g_settingDefs[_settingName]?.linkId)?.getAttribute(`aria-disabled`) === `true`
	|| g_settingDefs[_settingName]?.isAvailable?.() === false;

/**
 * 設定の値を前後に動かす (設定画面のボタンと同じ処理で、無効な設定は動かさない)
 * @param {string} _settingName 設定名 (speed, motion など)
 * @param {number} _dir 1: 次へ、-1: 前へ
 * @param {object} [object]
 * @param {number} [object.level=1] 動かす幅。設定ボタンのスキップ間隔 (skipTerms) の番号。0: 外側ボタン、1: 設定ボタン本体 (既定)・内側ボタン、2: 最内側ボタン
 * @returns {boolean} 値を動かしたか (設定がない・無効な場合は false)
 */
const stepSetting = (_settingName, _dir, { level = 1 } = {}) => {
	if (!hasSettingDef(_settingName) || isSettingDisabled(_settingName)) {
		return false;
	}
	g_settingDefs[_settingName].change(Math.sign(_dir) || 1, level);
	return true;
};

/**
 * 設定を、指定した値にする (設定画面のボタンと同じ処理で、無効な設定は動かさない)
 * @param {string} _settingName 設定名 (speed, motion など)
 * @param {string|number} _val 設定リスト (g_settings.xxxs) にある値
 * @returns {boolean} 値を変えたか (設定がない・無効・設定リストにない値の場合は false)
 */
const setSettingValue = (_settingName, _val) => {
	if (!hasSettingDef(_settingName) || isSettingDisabled(_settingName)) {
		return false;
	}
	const settingList = g_settingDefs[_settingName].list?.() ?? g_settings[`${_settingName}s`] ?? [];
	const settingNum = settingList.findIndex(val => val === _val || `${val}` === `${_val}`);
	if (settingNum < 0) {
		return false;
	}
	g_settingDefs[_settingName].set(settingNum);
	return true;
};

/**
 * 設定の現在値の表示名 (設定ボタンの表示から、保存済みの印を除いたもの)
 * @param {string} _settingName 設定名
 * @returns {string} 設定がない場合は空文字
 */
const getSettingText = _settingName => {
	const def = g_settingDefs[_settingName];
	return def === undefined ? `` : (def.text?.() ?? `${getStgDetailName(getSettingValue(_settingName))}${def.unitName}`);
};

/**
 * 設定変更の通知先 (現在の画面でのみ有効。画面を切り替えるときに clearSettingListeners で破棄する)
 * @type {Array<{keys: string[]|null, func: function}>}
 */
let g_settingListeners = [];

/**
 * 画面を切り替えるときに実行する後始末 (部品が登録したショートカットの削除など)
 * @type {function[]}
 */
const g_settingCleanups = [];

/** 設定一覧・カード一覧が登録したショートカット (破棄済みの先行登録を飛ばして復元するため) */
const g_settingShortcutRegs = [];

/**
 * 設定の変更・有効/無効の切り替えを受け取る関数を登録する
 * @param {string|string[]|null} _keys 対象の設定キー (g_stateObj のキー)。null で全ての設定
 * @param {function(string|undefined): void} _func 通知時に呼ぶ関数。引数は変更された設定のキー (全体の更新は undefined)
 * @returns {function} 登録解除用の関数
 */
const onSettingChange = (_keys, _func) => {
	const listener = { keys: _keys === null ? null : [_keys].flat(), func: _func, active: true };
	g_settingListeners.push(listener);
	return () => {
		// 通知の途中で解除された場合も、その通知では呼ばれないようにする
		// (通知先一覧のコピーを回しているため、配列から外すだけでは残ってしまう)
		listener.active = false;
		g_settingListeners = g_settingListeners.filter(val => val !== listener);
	};
};

/**
 * 設定画面に登録された通知先をすべて破棄する (画面の切り替え時)
 */
const clearSettingListeners = () => {
	g_settingListeners.forEach(listener => { listener.active = false; });
	g_settingListeners = [];
	g_settingCleanups.splice(0).reverse().forEach(func => func());
	g_settingShortcutRegs.length = 0;
};

/**
 * 設定が変更されたことを通知する
 * - 埋め込み詳細ヘルプと、onSettingChange で登録した部品の表示を更新する
 * - 通知先の処理で例外が出ても、他の通知先には影響させない
 * @param {string} [_key] 変更された設定のキー。省略時は全ての設定が変更されたものとして扱う
 */
const notifySettingChange = _key => {
	refreshHelpPane(_key);
	[...g_settingListeners].forEach(listener => {
		const { keys, func } = listener;
		if (listener.active && (_key === undefined || keys === null || keys.includes(_key))) {
			try {
				func(_key);
			} catch (e) {
				console.error(e);
			}
		}
	});
};

/**
 * 設定の表示名 (大文字小文字の違いや d_ 接頭辞、末尾の Type を吸収して g_lblNameObj から探す)
 * @param {string} _settingName 設定名 (speed, d_stepzone, appearanceType など)
 * @returns {string} 表示名 (見つからない場合は設定名そのまま。末尾が Type の場合は「表示名 Type」)
 */
const getSettingLabel = _settingName => {
	if (g_settingDefs[_settingName]?.label !== undefined) {
		return g_settingDefs[_settingName].label;
	}
	// 大文字小文字の違いと d_ 接頭辞の有無を吸収して表示名を探す
	// 正確な形 (先頭を大文字化したキーなど) を最優先し、大小だけ違うキーが
	// 両方定義されている場合に意図しない方を拾わないようにする
	const findLabel = _name => {
		const lowerName = _name.toLowerCase();
		const hasPrefix = lowerName.startsWith(`d_`);
		const altName = hasPrefix ? lowerName.slice(2) : `d_${lowerName}`;
		const exactKeys = [toCapitalize(_name), _name];
		const altExactKeys = hasPrefix
			? [toCapitalize(_name.slice(2)), _name.slice(2)]
			: [`d_${toCapitalize(_name)}`, `d_${_name}`];
		const keys = Object.keys(g_lblNameObj);
		const key = exactKeys.find(k => g_lblNameObj[k] !== undefined)
			?? keys.find(k => k.toLowerCase() === lowerName)
			?? altExactKeys.find(k => g_lblNameObj[k] !== undefined)
			?? keys.find(k => k.toLowerCase() === altName);
		return key === undefined ? undefined : g_lblNameObj[key];
	};
	// 明示的に定義された表示名 (カスタムスキンの PlayWindowType など) を最優先する
	const explicitLabel = findLabel(_settingName);
	if (explicitLabel !== undefined) {
		return explicitLabel;
	}
	if (!_settingName.toLowerCase().endsWith(`type`) || _settingName.length <= 4) {
		return _settingName;
	}
	const baseLabel = findLabel(_settingName.slice(0, -4));
	return baseLabel === undefined ? _settingName : `${baseLabel} Type`;
};

/**
 * 設定のグループ一覧 (Settings / Display / Ex-Settings)
 * - visible は、その画面を使うかどうか (displayWindowUse / exSettingWindowUse が false の画面は false)
 * @returns {Array<{name: string, label: string, page: string, visible: boolean}>}
 */
const getSettingGroups = () => [
	{ name: `settings`, label: g_lblNameObj.settings, page: `option`, visible: true },
	{ name: `display`, label: g_lblNameObj.display, page: `settingsDisplay`,
		visible: setBoolVal(g_rootObj.displayWindowUse, true) },
	{ name: `exSetting`, label: `EX`, page: `exSetting`,
		visible: setBoolVal(g_rootObj.exSettingWindowUse, true) },
];

/**
 * 画面に登録された設定の一覧 (設定定義の page による自動列挙)
 * - Display は Appearance から始め、表示・非表示の設定 (StepZone など) を後ろに回す
 * - 標準の部品を作成した後 (prepareSettingScreens の後) に呼ぶこと
 * @param {string} _page 画面名 (option, settingsDisplay, exSetting)
 * @returns {Array<{name: string, label: string}>}
 */
const getSettingItems = _page => {
	let names = Object.values(g_settingDefs)
		.filter(def => def.page === _page && def.parent === undefined).map(def => def.name);
	if (_page === `settingsDisplay`) {
		const idx = names.indexOf(`appearance`);
		if (idx > 0) {
			names = [...names.slice(idx), ...names.slice(0, idx)];
		}
	}
	return names.map(name => ({ name, label: getSettingLabel(name) }));
};

/**
 * グループ切り替え型の設定画面で引き継ぐ、標準画面のショートカット対象ID
 * - 設定そのものを変更するショートカット (S: Shuffle など) は含めない
 *   (タブを切り替えても裏で設定が変わってしまうため)
 */
const g_settingShortcutKeepIds = [`btnGuide`, `lnkDifficultyL`, `lnkDifficultyR`, `lnkDifficulty`, `btnKeymodeHelp`,
	`btnGraph`, `lnkDensityG`, `lnkSpeedG`, `lnkToolDifG`, `lnkHighScoreG`, `lnkMiniMapG`, `lnkDifInfo`,
	`lnkMiniMapRev`, `btnSave`, `lnkHighScore`, `btnBack`, `btnKeyConfig`, `btnPlay`, `btnSettingSummary`, ``];

/**
 * 標準画面 (option) のショートカットを、グループ切り替え型の設定画面へ引き継ぐ
 * - カーソルキー系と、設定そのものを変更するものは引き継がず、画面操作のものだけ残す
 * - Tab / Shift+Tab はグループ切り替えに割り当てる (切り替え先は createSettingGroupTabs の選択で更新する)
 * - 標準の部品がショートカットの表示を作るため、prepareSettingScreens の前に呼ぶこと
 * @param {string} _page 呼び出し側の画面名
 * @param {object} [object]
 * @param {Array} [object.visibleGroups] 使うグループ (既定: getSettingGroups の visible なもの)
 * @param {string} [object.idPrefix=setting] タブのIDの接頭辞 (タブは ${idPrefix}Tab${グループ名})
 * @param {object} [object.extra] 画面固有のショートカット ({キー名: {id}}。引き継いだものより優先する)
 */
const inheritSettingShortcuts = (_page, { visibleGroups, idPrefix = `setting`, extra = {} } = {}) => {
	const groups = visibleGroups ?? getSettingGroups().filter(group => group.visible);
	const keepIds = new Set(g_settingShortcutKeepIds);
	g_shortcutObj[_page] = { ...Object.fromEntries(Object.entries(g_shortcutObj.option)
		.filter(([key, val]) => !key.includes(`Arrow`) && keepIds.has(val.id))),
		Tab: { id: `${idPrefix}Tab${groups[1]?.name ?? `settings`}` },
		ShiftLeft_Tab: { id: `${idPrefix}Tabsettings` }, ShiftRight_Tab: { id: `${idPrefix}Tabsettings` },
		...extra };
	// ショートカット表示 (Back / KeyConfig / PLAY / Data Save / Setting Summary) の対象ボタン
	g_btnPatterns[_page] = { Back: 0, KeyConfig: 0, Play: 0, Save: -10, SettingSummary: -10 };
};

/**
 * 設定グループの切り替えタブ (Settings / Display / Ex-Settings)
 * - 選択中のタブは選択中の色で表示し、Tab / Shift+Tab の切り替え先も選択に合わせて更新する
 * - タブを押すと選択状態を更新してから onSelect を呼ぶ。プログラムから切り替える場合は
 *   戻り値の select を呼ぶ (onSelect は呼ばないため、呼び出し側の切り替え処理から使える)
 * @param {HTMLDivElement} _parent 配置先
 * @param {Array} _visibleGroups 使うグループ (getSettingGroups の visible なもの)
 * @param {object} [object]
 * @param {string} [object.page] 呼び出し側の画面名 (ボタンのグループ名と、Tab の付け替え先)
 * @param {string} [object.idPrefix=setting] タブのIDの接頭辞 (タブは ${idPrefix}Tab${グループ名})
 * @param {number} [object.x=0] 先頭タブの左位置
 * @param {number} [object.y=0] タブの上位置
 * @param {number} [object.tabW] 1タブの幅 (既定: g_btnWidth(1 / 4) をタブ数で等分)
 * @param {number} [object.h=26] タブの高さ
 * @param {number} [object.siz=13] 文字サイズ
 * @param {number} [object.gap=6] タブ同士の間隔
 * @param {function} [object.onSelect] タブを押したときに呼ぶ関数 (引数: グループ)
 * @returns {{select: function}} select: 選択状態と Tab の付け替えだけを行う
 */
const createSettingGroupTabs = (_parent, _visibleGroups, {
	page, idPrefix = `setting`, x = 0, y = 0, tabW, h = 26, siz = 13, gap = 6, onSelect,
} = {}) => {
	const width = tabW ?? (g_btnWidth(1 / 4) - gap * (_visibleGroups.length - 1)) / _visibleGroups.length;
	const select = group => {
		const groupIdx = _visibleGroups.indexOf(group);
		const nextGroup = _visibleGroups[(groupIdx + 1) % _visibleGroups.length];
		const prevGroup = _visibleGroups[(groupIdx + _visibleGroups.length - 1) % _visibleGroups.length];
		if (page !== undefined && g_shortcutObj[page] !== undefined) {
			g_shortcutObj[page].Tab = { id: `${idPrefix}Tab${nextGroup.name}` };
			g_shortcutObj[page].ShiftLeft_Tab = { id: `${idPrefix}Tab${prevGroup.name}` };
			g_shortcutObj[page].ShiftRight_Tab = { id: `${idPrefix}Tab${prevGroup.name}` };
		}
		_visibleGroups.forEach(g => {
			const tab = document.getElementById(`${idPrefix}Tab${g.name}`);
			tab.classList.replace(g === group ? g_cssObj.button_Default : g_cssObj.button_Setting,
				g === group ? g_cssObj.button_Setting : g_cssObj.button_Default);
		});
	};
	_visibleGroups.forEach((group, i) => _parent.appendChild(
		createCss2Button(`${idPrefix}Tab${group.name}`, group.label, () => { select(group); onSelect?.(group); }, {
			x: x + i * (width + gap), y, w: width, h, siz, groupName: page,
		}, g_cssObj.button_Default)
	));
	return { select };
};

/**
 * 初期値と異なる設定の件数表示 (全グループ分)
 * - 設定の変更に追従して更新する。件数が0のときは何も表示しない
 * - 標準の部品を作成した後 (prepareSettingScreens の後) に呼ぶこと
 * @param {HTMLDivElement} _parent 配置先
 * @param {object} [object]
 * @param {string} [object.id=settingNonDefaultCount] 部品のID
 * @param {Array} [object.groups] 集計するグループ (既定: getSettingGroups の visible なもの)
 * @param {number} [object.x=0]
 * @param {number} [object.y=0]
 * @param {number} [object.w] 幅 (既定: g_btnWidth(1 / 4))
 * @param {number} [object.h=16]
 * @param {number} [object.siz=12] 文字サイズ
 * @param {string} [object.align] 文字の寄せ (既定: 右寄せ)
 * @param {string} [object.label] 件数の前に付ける表示名
 * @returns {HTMLDivElement}
 */
const createNonDefaultCountLabel = (_parent, {
	id = `settingNonDefaultCount`, groups, x = 0, y = 0, w = g_btnWidth(1 / 4), h = 16, siz = 12,
	align = C_ALIGN_RIGHT, label = g_lblNameObj.tileNonDefaultCount,
} = {}) => {
	const visibleGroups = groups ?? getSettingGroups().filter(group => group.visible);
	const countLabel = createDivCss2Label(id, ``, { x, y, w, h, siz, align });
	_parent.appendChild(countLabel);
	const updateCount = () => {
		const count = visibleGroups.flatMap(group => getSettingItems(group.page))
			.filter(({ name }) => getSettingHighlight(name, true).nonDefault).length;
		countLabel.textContent = count === 0 ? `` : `${label}: ${count}`;
		countLabel.style.color = g_headerObj.baseBrightFlg ? `#cc6600` : `#ffcc66`;
	};
	onSettingChange(null, updateCount);
	updateCount();
	return countLabel;
};

/**
 * 標準の設定画面の部品を、非表示の領域に作る
 * - カスタム設定画面で、設定の定義登録と値の保持・更新を標準の部品に任せるための準備
 * - displayWindowUse / exSettingWindowUse が false の画面は部品も作らない
 * - Display は、譜面を切り替えても作り直さないため、リング設定も先に作成する
 *   (リングノートが無い譜面では無効化され、一覧からも詰めて表示される)
 * - 標準の部品がショートカットの表示を作るため、ショートカットの用意はこの前に行うこと
 * @param {HTMLDivElement} _divRoot 配置先 (画面のルート要素)
 * @param {string} _page 呼び出し側の画面名 (部品作成後に g_currentPage を戻す先)
 * @param {object} [object]
 * @param {string} [object.hostId=settingHost] 非表示領域のID
 * @param {string} [object.idPrefix=settingStd] 各画面のルート要素 (optionsprite) の付け替え先IDの接頭辞
 * @returns {{host: HTMLDivElement, visibleGroups: Array}} host: 非表示領域、visibleGroups: 使うグループ (getSettingGroups の visible なもの)
 */
const prepareSettingScreens = (_divRoot, _page, { hostId = `settingHost`, idPrefix = `settingStd` } = {}) => {
	// 楽曲データの表示は標準の部品が譜面切り替え時に更新するため、部品を作る前に用意する
	if (document.getElementById(`lblMusicInfo`) === null) {
		const musicText = getMusicInfoView();
		_divRoot.appendChild(createDivCss2Label(`lblMusicInfo`, musicText,
			{ ...g_lblPosObj.lblMusicInfo, siz: getFontSize2(musicText, g_btnWidth(3 / 4), { maxSiz: 12 }) }));
	}
	const visibleGroups = getSettingGroups().filter(group => group.visible);
	// 透明にして操作不可にする。display:none にはしない (ショートカットキーからの操作を妨げないため)
	const host = createEmptySprite(_divRoot, hostId, { x: 0, y: 0, w: g_sWidth, h: g_sHeight });
	// 子要素のボタンは pointerEvents: auto を持つため、クラス側の子孫ルールでまとめて操作不可にする
	// (ホスト外へ移した部品はこのルールの対象外になり、操作可能に戻る)
	host.classList.add(g_cssObj.setting_Host);
	Object.assign(host.style, { opacity: 0, pointerEvents: C_DIS_NONE });
	const builders = {
		option: createOptionWindow,
		settingsDisplay: _host => createSettingsDisplayWindow(_host, { createRingSettings: true }),
		exSetting: createExSettingWindow,
	};
	visibleGroups.forEach((group, i) => {
		// 設定の定義には作成時の画面名が記録されるため、標準の画面名にしてから作る
		g_currentPage = group.page;
		builders[group.page](host);
		g_currentPage = _page;
		// 各画面が同じID (optionsprite) で作るため、続けて作れるように別のIDへ変更する
		document.getElementById(`optionsprite`).id = `${idPrefix}${i}`;
	});
	return { host, visibleGroups };
};

/**
 * 設定画面のヘッダー部品 (楽曲情報・譜面選択・scoreDetail入口)
 * - 標準の部品を作成した後 (prepareSettingScreens の後) に呼ぶこと
 * - 譜面選択は標準の譜面選択ボタンを操作し、譜面名は括弧の前で折り返して幅に合わせて縮小する
 * - 譜面一覧・scoreDetail は画面中央に置き、開いている間は lockTargets を半透明にして操作不可にする
 *   (scoreDetail入口は lockTargets の外に置くため、開いている間も押せる)
 * @param {HTMLDivElement} _divRoot 配置先 (画面のルート要素。楽曲情報とscoreDetail入口を置く)
 * @param {string} _page 呼び出し側の画面名 (ボタンのグループ名)
 * @param {object} [object]
 * @param {HTMLDivElement} [object.parent] 譜面選択の配置先 (既定: _divRoot。ロック対象の中に置く場合はその要素)
 * @param {string} [object.idPrefix=setting] 譜面選択ボタンのIDの接頭辞 (DifPrev / Dif / DifNext)
 * @param {number} [object.x] 譜面選択の左位置 (既定: g_btnX())
 * @param {number} [object.y=44] 譜面選択の上位置
 * @param {number} [object.w] 譜面選択全体の幅 (既定: g_btnWidth(1 / 4))
 * @param {Array<HTMLDivElement>} [object.lockTargets=[]] 譜面一覧・scoreDetail表示中にロックする要素
 * @param {number} [object.scoreDetailX] scoreDetail入口の左位置 (既定: g_sWidth - g_btnX() - 30)
 * @param {number} [object.scoreDetailY=40] scoreDetail入口の上位置
 * @param {object} [object.musicInfoPos] 楽曲情報 (BPM) の配置 ({x, y, w, h, align}。省略時は標準の配置)
 * @param {object} [object.baseSpeedPos] Δv表示の配置 ({x, y, w, h, align}。省略時は標準の配置)
 * @returns {{updateLock: function}} updateLock: ロック状態を現在の表示に合わせる
 */
const createSettingHeader = (_divRoot, _page, {
	parent = _divRoot, idPrefix = `setting`, x = g_btnX(), y = 44, w = g_btnWidth(1 / 4),
	lockTargets = [], scoreDetailX = g_sWidth - g_btnX() - 30, scoreDetailY = 40, musicInfoPos, baseSpeedPos,
} = {}) => {
	// 楽曲データの表示 (通常は prepareSettingScreens が用意する。無い場合だけ作る)
	if (document.getElementById(`lblMusicInfo`) === null) {
		const musicText = getMusicInfoView();
		_divRoot.appendChild(createDivCss2Label(`lblMusicInfo`, musicText,
			{ ...g_lblPosObj.lblMusicInfo, siz: getFontSize2(musicText, g_btnWidth(3 / 4), { maxSiz: 12 }) }));
	}

	// 楽曲情報・Δv表示の配置 (全体幅に上限がある画面など、標準の配置では見切れる場合に移す)
	const applyLabelPos = (id, pos) => {
		const label = document.getElementById(id);
		if (label === null || pos === undefined) {
			return;
		}
		Object.assign(label.style, {
			...(pos.x !== undefined ? { left: wUnit(pos.x) } : {}),
			...(pos.y !== undefined ? { top: wUnit(pos.y) } : {}),
			...(pos.w !== undefined ? { width: wUnit(pos.w) } : {}),
			...(pos.h !== undefined ? { height: wUnit(pos.h) } : {}),
			...(pos.align !== undefined ? { textAlign: pos.align } : {}),
		});
	};
	applyLabelPos(`lblMusicInfo`, musicInfoPos);
	if (musicInfoPos !== undefined) {
		document.getElementById(`lblMusicInfo`).textContent = getMusicInfoView();
	}
	applyLabelPos(`lblBaseSpd`, baseSpeedPos);

	// 譜面選択 (標準の譜面選択ボタンを操作する)
	const lnkDifficulty = document.getElementById(`lnkDifficulty`);
	const clickStd = id => () => document.getElementById(id).click();
	multiAppend(parent,
		createCss2Button(`${idPrefix}DifPrev`, `<`, clickStd(`lnkDifficultyL`), { x, y, w: 26, h: 32, siz: 16, groupName: _page }, g_cssObj.button_Default),
		createCss2Button(`${idPrefix}Dif`, ``, clickStd(`lnkDifficulty`), {
			x: x + 28, y, w: w - 86, h: 32, siz: 13, groupName: _page, cxtFunc: clickStd(`lnkDifficultyL`),
		}, g_cssObj.button_Default),
		createCss2Button(`${idPrefix}DifNext`, `>`, clickStd(`lnkDifficultyR`), { x: x + w - 56, y, w: 26, h: 32, siz: 16, groupName: _page }, g_cssObj.button_Default),
	);
	// キーモードヘルプ (「?」ボタン) は非表示の標準部品側に残るため、譜面選択の右横へ移して押せるようにする
	// 表示・非表示は標準側 (setDifficulty) が切り替える
	const btnKeymodeHelp = document.getElementById(`btnKeymodeHelp`);
	if (btnKeymodeHelp !== null) {
		Object.assign(btnKeymodeHelp.style, {
			left: wUnit(x + w - 28), top: wUnit(y), width: wUnit(28), height: wUnit(32),
		});
		parent.appendChild(btnKeymodeHelp);
	}
	// 譜面選択のショートカット表示は非表示の標準部品側に作られるため、譜面選択ボタンの両端へ移す
	// 譜面一覧 (L) を使う場合は L) だけ、使わない場合は D) だけを表示する
	const scDif = document.getElementById(g_headerObj.difSelectorUse ? `scDifficultyList` : `scDifficulty`);
	if (scDif !== null) {
		Object.assign(scDif.style, { left: wUnit(x), top: wUnit(y), width: wUnit(26) });
		parent.appendChild(scDif);
	}
	// 譜面名は括弧の前で折り返し、幅に合わせて文字を縮小する
	const updateDif = () => {
		const dif = document.getElementById(`${idPrefix}Dif`);
		if (dif === null) {
			return;
		}
		const text = lnkDifficulty.textContent;
		const parenIdx = Math.max(text.lastIndexOf(`(`), text.lastIndexOf(`（`));
		const lines = parenIdx > 0 ? [text.slice(0, parenIdx), text.slice(parenIdx)] : [text];
		dif.textContent = ``;
		lines.forEach((line, i) => {
			if (i > 0) {
				dif.appendChild(document.createElement(`br`));
			}
			dif.appendChild(document.createTextNode(line));
		});
		Object.assign(dif.style, {
			whiteSpace: `normal`, lineHeight: `1.1`, overflow: `hidden`,
			fontSize: wUnit(getFontSize2(lines.join(`<br>`), w - 94, { maxSiz: 13, minSiz: 7 })),
		});
	};
	updateDif();
	// 譜面名の更新を、標準のボタンの表示から追従する
	const difObserver = new MutationObserver(updateDif);
	difObserver.observe(lnkDifficulty, { childList: true, characterData: true, subtree: true });
	g_settingCleanups.push(() => difObserver.disconnect());
	// 譜面一覧は scoreDetail と同じく画面中央に置く
	const difX = (g_sWidth - 445) / 2;
	setDifSelectorArea(_divRoot, {
		cover: { ...g_windowObj.difCover, x: difX, y: g_windowObj.difCover.y + 30 },
		list: { ...g_windowObj.difList, x: difX + 165, y: g_windowObj.difList.y + 30 },
	});
	// 譜面一覧・scoreDetail が開いている間は、ロック対象を半透明にして操作不可にする
	const updateLock = () => {
		const sd = document.getElementById(`scoreDetail`);
		const v = document.getElementById(`difList`) !== null
			|| (sd !== null && sd.style.visibility !== `hidden`);
		lockTargets.forEach(el => {
			el.style.opacity = v ? 0.4 : 1;
			el.classList.toggle(g_cssObj.setting_Locked, v);
		});
	};
	const lockObserver = new MutationObserver(updateLock);
	lockObserver.observe(_divRoot, { childList: true });
	g_settingCleanups.push(() => lockObserver.disconnect());

	// 譜面明細: 入口 (i ボタン) を指定位置へ、明細は画面中央へ
	const btnGraph = document.getElementById(`btnGraph`);
	if (btnGraph !== null) {
		[`btnGraph`, `btnGraphB`].forEach(id => {
			const btn = document.getElementById(id);
			Object.assign(btn.style, { left: wUnit(scoreDetailX), top: wUnit(scoreDetailY) });
			_divRoot.appendChild(btn);
		});
		const sd = document.getElementById(`scoreDetail`);
		const sdObserver = new MutationObserver(updateLock);
		sdObserver.observe(sd, { attributes: true, attributeFilter: [`style`] });
		g_settingCleanups.push(() => sdObserver.disconnect());
		sd.style.left = wUnit((g_sWidth - 460) / 2);
		_divRoot.appendChild(sd);
	}
	return { updateLock };
};

/**
 * ON/OFF型の設定かどうか (pickerのtoggle判定と同じ: pattern指定があればそれを優先し、無ければ選択肢2つ)
 * @param {string} _name 設定名
 * @returns {boolean}
 */
const isToggleSetting = _name => {
	const def = g_settingDefs[_name];
	if (def === undefined || (def.pattern !== undefined && def.pattern !== `toggle`)) {
		return false;
	}
	return (def.list?.() ?? g_settings[`${_name}s`] ?? []).length === 2;
};

/**
 * スライダー型の設定かどうか (pickerの既定判定と同じ: pattern指定があればそれを優先し、無ければ選択肢13以上)
 * @param {string} _name 設定名
 * @returns {boolean}
 */
const isSliderSetting = _name => {
	const def = g_settingDefs[_name];
	if (def === undefined) {
		return false;
	}
	return def.pattern !== undefined ? def.pattern === `slider`
		: (def.list?.() ?? g_settings[`${_name}s`] ?? []).length > 12;
};

/**
 * 設定値の変更部品。設定画面のボタンとは別の場所に、同じ設定を操作する部品を置く
 * - 表示パターンは設定定義の pattern が既定で、呼び出し側の pattern で上書きできる
 *   slider: スライダーと左右ボタンで選ぶ (左右ボタンは1目盛りずつ微調整) / toggle: 2択ボタン / stepper: 「 < 」 現在値 「 > 」 / popup: ボタンを押すと全選択肢が出て選ぶ
 *   chips: 全選択肢を横並びのチップで表示して選ぶ (収まらない分は折り返し、選択中は背景色で示す)
 * - 既定パターンが未定義の場合は、選択肢が2つなら toggle、12以下なら popup、それ以外は slider (選択肢数が変わったら決め直す)
 * - 横幅は g_btnWidth(3 / 4) を上限とする
 * - 他の操作による変更や、設定の有効/無効の切り替えも反映する (画面を切り替えると通知先は破棄される)
 * @param {HTMLDivElement} _parent 配置先
 * @param {string} _settingName 設定名 (speed, motion など)
 * @param {object} [object]
 * @param {string} [object.id] 部品のID (既定: pk + 設定名)
 * @param {string} [object.pattern] 表示パターン (popup / slider / toggle / stepper / chips)
 * @param {number} [object.x=0]
 * @param {number} [object.y=0]
 * @param {number} [object.w] 全体の幅 (既定・上限とも g_btnWidth(3 / 4)。maxW で上限を変えられる)
 * @param {number} [object.maxW=g_btnWidth(3 / 4)] 全体の幅の上限 (横長の領域に置く場合に広げる)
 * @param {number} [object.h=g_limitObj.btnHeight] 1行分の高さ
 * @param {number} [object.siz=g_limitObj.btnSiz] 文字サイズ
 * @param {number} [object.level=1] stepper で1回に動かす幅 (skipTerms の番号)
 * @param {number} [object.stepNum=1] slider の左右ボタンで1回に動かす目盛り数
 * @returns {{id: string, update: function, remove: function}|null} remove: 部品と通知登録を破棄する
 */
const createSettingPicker = (_parent, _settingName, {
	id = `pk${toCapitalize(_settingName)}`, pattern, x = 0, y = 0,
	w = g_btnWidth(3 / 4), maxW = g_btnWidth(3 / 4), h = g_limitObj.btnHeight, siz = g_limitObj.btnSiz, level = 1, stepNum = 1, highlightNonDefault = false,
} = {}) => {
	if (!hasSettingDef(_settingName) || document.getElementById(id) !== null) {
		return null;
	}
	const width = Math.min(w, maxW);
	const getList = () => g_settingDefs[_settingName].list?.() ?? g_settings[`${_settingName}s`] ?? [];
	// 表示パターンが未指定の場合は選択肢数で決める。Scroll のように譜面で選択肢数が変わる設定があるため、作り直すたびに決め直す
	const fixedPattern = pattern ?? g_settingDefs[_settingName].pattern;
	let mode = fixedPattern ?? `popup`;
	const picker = createEmptySprite(_parent, id, { x, y, w: width, h });
	const controls = [];
	let renderedList = [];
	let slider = null;
	let valEl = null;
	let disposed = false;

	const rebuild = () => {
		if (disposed) {
			return;
		}
		g_handler.removeByContainer(picker);
		picker.textContent = ``;
		controls.length = 0;
		slider = null;
		const list = getList();
		renderedList = [...list];
		mode = fixedPattern ?? (list.length === 2 ? `toggle` : list.length <= 12 ? `popup` : `slider`);
		const disabled = isSettingDisabled(_settingName);
		if (mode === `slider` && list.length > 1) {
			// スライダーだけでは細かい値を選びにくいため、左右ボタンで stepNum 目盛りずつ調整できるようにする
			const btnW = Math.min(h, width / 4);
			const step = dir => () => {
				const currentList = getList();
				let idx = currentList.findIndex(val => `${val}` === `${getSettingValue(_settingName)}`);
				if (idx < 0 && currentList.every(val => Number.isFinite(Number(val))) && Number.isFinite(Number(getSettingValue(_settingName)))) {
					idx = currentList.reduce((best, val, i) =>
						Math.abs(Number(val) - Number(getSettingValue(_settingName))) < Math.abs(Number(currentList[best]) - Number(getSettingValue(_settingName))) ? i : best, 0);
				}
				const nextIdx = dir > 0
					? Math.min((Math.floor(idx / stepNum) + 1) * stepNum, currentList.length - 1)
					: Math.max((Math.ceil(idx / stepNum) - 1) * stepNum, 0);
				if (idx >= 0 && nextIdx !== idx) {
					setSettingValue(_settingName, currentList[nextIdx]);
				}
				update();
			};
			const btnPrev = createCss2Button(`${id}Prev`, `<`, step(-1),
				{ x: 0, y: 0, w: btnW, h, siz, groupName: g_currentPage }, g_cssObj.button_Default);
			const btnNext = createCss2Button(`${id}Next`, `>`, step(1),
				{ x: width - btnW, y: 0, w: btnW, h, siz, groupName: g_currentPage }, g_cssObj.button_Default);
			controls.push(btnPrev, btnNext);
			valEl = createDivCss2Label(`${id}Val`, escapeHtml(getSettingText(_settingName)),
				{ x: btnW, y: 0, w: width - btnW * 2, h: h / 2, siz, align: C_ALIGN_CENTER });
			const bar = createDivCss2Label(`${id}Bar`,
				`<input id="${id}Slider" type="range" min="0" max="${list.length - 1}" step="1" style="width:100%">`,
				{ x: btnW, y: h / 2, w: width - btnW * 2, h: h / 2, pointerEvents: C_DIS_AUTO });
			multiAppend(picker, btnPrev, btnNext, valEl, bar);
			slider = bar.querySelector(`input`);
			slider.disabled = disabled;
			g_handler.addListener(slider, `input`, () => {
				setSettingValue(_settingName, list[Number(slider.value)]);
			}, false);
			picker.style.height = wUnit(h);
		} else if (mode === `popup`) {
			const closePopup = () => {
				const old = document.getElementById(`${id}Popup`);
				if (old !== null) {
					g_handler.removeByContainer(old);
					old.remove();
				}
			};
			const openPopup = () => {
				closePopup();
				const cols = Math.max(1, 2);
				const itemH = 32;
				const rows = Math.ceil(list.length / cols);
				const popup = createEmptySprite(picker, `${id}Popup`, {
					x: 0, y: h + 4, w: width, h: Math.min(rows, 10) * itemH + 8, overflowY: rows > 10 ? C_DIS_AUTO : `hidden`, overflowX: `hidden`, pointerEvents: C_DIS_AUTO,
				});
				Object.assign(popup.style, {
					zIndex: `20`, background: `rgba(30,30,30,0.97)`, border: `1px solid rgba(255,255,255,0.25)`,
					borderRadius: `8px`, boxShadow: `0 8px 24px rgba(0,0,0,0.5)`, padding: `4px`,
					boxSizing: `border-box`,
				});
				list.forEach((val, idx) => {
					const itemText = `${getStgDetailName(val)}${g_settingDefs[_settingName].unitName ?? ``}`;
					const itemW = (width - 8) / cols;
					const item = createCss2Button(`${id}Item${idx}`, escapeHtml(itemText),
						() => { setSettingValue(_settingName, val); closePopup(); update(); },
						{ x: 4 + (idx % cols) * itemW, y: 4 + Math.floor(idx / cols) * itemH, w: itemW, h: itemH, siz: getFontSize2(itemText, itemW - 10, { maxSiz: siz }),
							groupName: g_currentPage }, g_cssObj.button_Default);
					if (`${val}` === `${getSettingValue(_settingName)}`) {
						item.style.background = `rgba(255,255,255,0.18)`;
					}
					popup.appendChild(item);
				});
			};
			valEl = createCss2Button(`${id}Val`, escapeHtml(getSettingText(_settingName)), openPopup,
				{ x: 0, y: 0, w: width, h, siz, groupName: g_currentPage }, g_cssObj.button_Default);
			controls.push(valEl);
			picker.appendChild(valEl);
			picker.style.height = wUnit(h);
		} else if (mode === `stepper`) {
			const btnW = h;
			const step = dir => () => { stepSetting(_settingName, dir, { level }); update(); };
			const btnPrev = createCss2Button(`${id}Prev`, `<`, step(-1),
				{ x: 0, y: 0, w: btnW, h, siz, groupName: g_currentPage }, g_cssObj.button_Default);
			const btnNext = createCss2Button(`${id}Next`, `>`, step(1),
				{ x: width - btnW, y: 0, w: btnW, h, siz, groupName: g_currentPage }, g_cssObj.button_Default);
			valEl = createCss2Button(`${id}Val`, escapeHtml(getSettingText(_settingName)), step(1),
				{ x: btnW, y: 0, w: width - btnW * 2, h, siz, groupName: g_currentPage, cxtFunc: step(-1) }, g_cssObj.button_Default);
			controls.push(btnPrev, btnNext, valEl);
			multiAppend(picker, btnPrev, btnNext, valEl);
			picker.style.height = wUnit(h);
		} else if (mode === `chips`) {
			// chips: 全選択肢を横並びで表示し、収まらない分は折り返す (チップ幅は文字数から決める)
			let chipX = 0;
			let chipY = 0;
			list.forEach((val, idx) => {
				const chipText = `${getStgDetailName(val)}${g_settingDefs[_settingName].unitName ?? ``}`;
				const textW = [...chipText].reduce((sum, ch) => sum + (ch.charCodeAt(0) > 0xff ? siz : siz * 0.55), 0);
				const chipW = Math.min(width, Math.max(siz <= 11 ? 30 : 40, Math.ceil(textW) + (siz <= 11 ? 6 : 16)));
				if (chipX > 0 && chipX + chipW > width) {
					chipX = 0;
					chipY += h + 4;
				}
				const chip = createCss2Button(`${id}Chip${idx}`, escapeHtml(chipText),
					() => { setSettingValue(_settingName, val); update(); },
					{ x: chipX, y: chipY, w: chipW, h,
						siz: getFontSize2(chipText, chipW - 10, { maxSiz: siz }), groupName: g_currentPage },
					g_cssObj.button_Default);
				controls.push(chip);
				picker.appendChild(chip);
				chipX += chipW + 4;
			});
			picker.style.height = wUnit(chipY + h);
			picker.style.overflowY = C_DIS_AUTO;
		} else {
			// toggle: 2択を直接タップで選ぶ
			const cols = Math.max(1, 2);
			const chipW = width / cols;
			list.forEach((val, idx) => {
				const chipText = `${getStgDetailName(val)}${g_settingDefs[_settingName].unitName ?? ``}`;
				const chip = createCss2Button(`${id}Chip${idx}`, escapeHtml(chipText),
					() => { setSettingValue(_settingName, val); update(); },
					{ x: (idx % cols) * chipW, y: Math.floor(idx / cols) * h, w: chipW, h,
						siz: getFontSize2(chipText, chipW - 10, { maxSiz: siz }), groupName: g_currentPage },
					g_cssObj.button_Default);
				controls.push(chip);
				picker.appendChild(chip);
			});
			picker.style.height = wUnit(Math.ceil(list.length / cols) * h);
		}
		update();
	};

	const update = () => {
		if (disposed || !picker.isConnected) {
			return;
		}
		const disabled = isSettingDisabled(_settingName);
		if (valEl !== null) {
			valEl.textContent = getSettingText(_settingName);
			valEl.style.opacity = disabled ? 0.4 : ``;
		}
		if (slider !== null) {
			const idx = getList().findIndex(val => `${val}` === `${getSettingValue(_settingName)}`);
			if (idx >= 0) {
				slider.value = idx;
			}
			slider.disabled = disabled;
		}
		controls.forEach((btn, idx) => {
			setButtonDisabled(btn, disabled, { reason: `picker` });
			if (mode !== `stepper` && mode !== `popup` && mode !== `slider`) {
				const selected = `${getList()[idx]}` === `${getSettingValue(_settingName)}`;
				btn.style.background = mode === `chips` && selected ? `rgba(255,255,255,0.22)` : ``;
				btn.style.outline = selected ? `2px solid currentColor` : ``;
				// グループの子設定は、メイン側と同じく初期値と異なる場合だけ現在値を黄色 (明背景では濃いオレンジ) にする
				const highlight = highlightNonDefault && selected ? getSettingHighlight(_settingName, true) : null;
				btn.style.color = highlight?.nonDefault ? highlight.color : ``;
				btn.style.fontWeight = highlight?.nonDefault ? `bold` : ``;
				// 隣のボタンに選択枠が隠れないよう、枠はボタン内側に描く
				btn.style.outlineOffset = selected ? `-2px` : ``;
				btn.style.opacity = disabled ? 0.4 : selected ? 1 : 0.75;
			}
		});
	};
	rebuild();
	// 選択肢自体が変わる場合 (譜面切り替えなど) に備え、全体通知では作り直す
	const unsubscribe = onSettingChange([_settingName, `${_settingName}Type`], key => {
		if (disposed) {
			return;
		}
		const list = getList();
		if (key === undefined || list.length !== renderedList.length ||
			list.some((val, idx) => `${val}` !== `${renderedList[idx]}`)) {
			rebuild();
		} else {
			update();
		}
	});
	const remove = () => {
		if (disposed) {
			return;
		}
		// 破棄後に通知や再描画が届いても、切り離した部品へリスナーを登録し直さない
		disposed = true;
		unsubscribe();
		g_handler.removeByContainer(picker);
		picker.remove();
	};
	return { id, update, remove };
};

/**
 * グループの子設定固有の短い説明 (親の説明と重ねない)
 * - Backgroundの子設定は、親の説明文の [Background] / [Lyrics] 行だけを使う
 * @param {string} _child 子設定名
 * @returns {string} 説明文
 */
const getGroupChildHelpText = _child => {
	const bracketName = { d_background: `Background`, d_lyrics: `Lyrics` }[_child];
	if (bracketName !== undefined) {
		const line = `${g_msgObj.d_background ?? ``}`.split(/\r?\n/)
			.find(val => val.startsWith(`[${bracketName}]`));
		if (line !== undefined) {
			return line.slice(bracketName.length + 2).trim();
		}
	}
	return `${g_msgObj[g_settingDefs[_child]?.helpKey ?? _child] ?? ``}`;
};

/**
 * グループ設定の変更部品 (子設定のpickerを、ラベル付きで並べる)
 * - rows: 子設定を縦に並べる (詳細ペイン用)。inline: 横に並べる (選択肢帯用)
 * - 選択不可の子設定 (xxxUse: false など) はサブメニューに出さない
 * - 子設定が多い場合は、3種以上の設定はチップで全選択肢、2択の設定は名前+現在値のトグルで表示する
 *   (rows: チップ行 + トグル2列 / inline: 1段目チップ、2段目トグル)
 * - キー操作用のフォーカス (focusChild / moveFocus / stepFocused) を持ち、フォーカス中の子設定に枠を付ける
 * @param {HTMLDivElement} _parent 配置先
 * @param {string} _settingName グループ設定名 (children を持つ設定)
 * @param {object} [object]
 * @param {string} [object.id] 部品のID (既定: gpk + 設定名)
 * @param {string} [object.layout=`rows`] 並び方 (rows / inline)
 * @param {number} [object.x=0]
 * @param {number} [object.y=0]
 * @param {number} [object.w] 全体の幅 (既定: g_btnWidth(3 / 4))
 * @param {number} [object.h=44] 1行分の高さ
 * @param {number} [object.siz=14] 子設定名の文字サイズ
 * @returns {{id: string, height: number, children: string[], update: function, remove: function,
 *   focusChild: function, moveFocus: function, stepFocused: function, clearFocus: function,
 *   getFocusedChild: function}|null}
 */
const g_groupPickers = new Map();
const createSettingGroupPicker = (_parent, _settingName, {
	id = `gpk${toCapitalize(_settingName)}`, layout = `rows`, x = 0, y = 0,
	w = g_btnWidth(3 / 4), h = 44, siz = 14, onChildActivate = () => { },
} = {}) => {
	const allChildren = g_settingDefs[_settingName]?.children;
	if (allChildren === undefined || document.getElementById(id) !== null) {
		return null;
	}
	// 選択不可の子設定はサブメニューから外す
	const children = allChildren.filter(child => hasSettingDef(child) && !isSettingDisabled(child));
	const inline = layout === `inline`;
	const multi = children.length > 2;
	const chipChildren = multi ? children.filter(child => (g_settingDefs[child].list?.() ?? []).length > 2) : [];
	const toggleChildren = multi ? children.filter(child => !chipChildren.includes(child)) : [];
	const rowH = inline ? Math.max(24, Math.floor((h - 6) / 2)) : 26;
	// 詳細ペインでは、幅に余裕があればトグルを1行に並べてプレビュー領域を広く取る
	const toggleCols = !inline && w >= 320 ? Math.max(1, toggleChildren.length) : 2;
	const height = children.length === 0 ? 0
		: !multi ? (inline ? h : h * children.length)
		: inline ? rowH * 2 + 6
		: chipChildren.length * rowH + Math.ceil(toggleChildren.length / toggleCols) * rowH;
	const picker = createEmptySprite(_parent, id, { x, y, w, h: height });
	const childPickers = [];
	const childEls = new Map();
	let focused = -1;
	const refreshFocus = () => {
		// 上下キーで移動するため、フォーカス中の行は背景強調+左端マーカー+太枠で一目で分かるようにする
		// (通常の設定と同じ長方形・黒/グレー/白基調。明暗で反転させる)
		children.forEach((child, i) => {
			const el = childEls.get(child);
			if (el !== undefined) {
				const on = i === focused;
				el.style.outline = on ? `1px solid ${g_headerObj.baseBrightFlg ? `#666666` : `#999999`}` : ``;
				el.style.outlineOffset = on ? `-1px` : ``;
				el.style.borderRadius = `0`;
				el.style.background = on
					? (g_headerObj.baseBrightFlg ? `rgba(0, 0, 0, 0.14)` : `rgba(255, 255, 255, 0.16)`)
					: ``;
				el.style.boxShadow = on ? `inset 3px 0 0 ${g_headerObj.baseBrightFlg ? `#666666` : `#999999`}` : ``;
				el.style.fontWeight = on ? `bold` : ``;
				el.style.zIndex = on ? `2` : ``;
			}
		});
	};
	const addChild = (child, childX, childY, childW, childH, mode) => {
		const i = children.indexOf(child);
		const container = createEmptySprite(picker, `${id}Child${i}`, { x: childX, y: childY, w: childW, h: childH });
		picker.appendChild(container);
		childEls.set(child, container);
		const labelText = getSettingLabel(child);
		// 通常の設定と同じ見た目にし、子設定ごとの枠は強調しない (選択肢部分の強調で示す)
		Object.assign(container.style, {
			boxSizing: `border-box`, borderRadius: `0`, border: `none`, background: ``,
		});
		// 意味が分かるよう、既存の詳細ヘルプ説明文をマウスオーバーで出す
		const helpText = getGroupChildHelpText(child);
		container.title = helpText === `` ? labelText : `${labelText}: ${helpText}`;
		container.addEventListener(`mouseenter`, () => onChildActivate(child));
		if (mode === `toggle`) {
			// トグル: 名前+現在値の1ボタン。押すたびに切り替わる
			const btn = createCss2Button(`${id}Tgl${i}`, ``, () => { focused = i; refreshFocus(); stepSetting(child, 1); },
				{ x: 0, y: 0, w: childW, h: childH, siz: 13, groupName: g_currentPage }, g_cssObj.button_Default);
			Object.assign(btn.style, { display: `flex`, flexDirection: `row`, alignItems: `center`, justifyContent: `space-between`, padding: `0 6px 0 12px`, boxSizing: `border-box`, whiteSpace: `nowrap`, fontSize: toggleCols > 2 ? `10px` : inline ? `11px` : `` });
			const updateBtn = () => {
				// ON/OFFの差が一目で分かるよう、ONは明るい背景+太字、OFFは暗く薄くする
				const on = getSettingValue(child) !== C_FLG_OFF;
				const bright = g_headerObj.baseBrightFlg;
				// メイン側と同じく、初期値と異なる場合は名前と現在値を黄色 (明背景では濃いオレンジ)、デフォルトは白にする
				const { nonDefault, color } = getSettingHighlight(child, true);
				btn.innerHTML = `<span style="line-height:1${nonDefault ? `;color:${color};font-weight:bold` : ``}">${escapeHtml(labelText)}</span>`
					+ `<span style="line-height:1;font-weight:bold;padding:1px 7px;border-radius:0;`
					+ (nonDefault ? `background:${color};color:#111111`
						: on ? `background:${bright ? `#111111` : `#ffffff`};color:${bright ? `#ffffff` : `#111111`}`
						: `background:${bright ? `rgba(0,0,0,0.18)` : `rgba(255,255,255,0.14)`};color:${bright ? `#666666` : `#999999`}`)
					+ `">${escapeHtml(getSettingText(child))}</span>`;
				btn.style.opacity = on || nonDefault ? 1 : 0.55;
				btn.style.fontWeight = on ? `bold` : ``;
				btn.style.background = ``;
			};
			updateBtn();
			const unsubscribe = onSettingChange([child], updateBtn);
			childPickers.push({ update: updateBtn, remove: () => { unsubscribe(); g_handler.removeByContainer(btn); } });
			container.appendChild(btn);
			return;
		}
		const labelSiz = inline && multi ? 11 : siz;
		const textW = [...labelText].reduce((sum, ch) => sum + (ch.charCodeAt(0) > 0xff ? labelSiz : labelSiz * 0.55), 0);
		const labelW = inline && multi ? Math.ceil(textW) + 6
			: inline || multi ? Math.min(104, Math.ceil(textW) + 12)
			: Math.min(120, Math.max(72, w * 0.42));
		const label = createDivCss2Label(`${id}Lbl${i}`, escapeHtml(labelText), {
			x: inline && multi ? 4 : 0, y: Math.max(0, (childH - 24) / 2), w: labelW, h: 24, siz: labelSiz, align: C_ALIGN_LEFT,
		});
		label.style.paddingLeft = `7px`;
		label.style.whiteSpace = `nowrap`;
		label.style.overflow = `hidden`;
		label.style.display = `flex`;
		label.style.alignItems = `center`;
		container.appendChild(label);
		const updateLabel = () => {
			const { nonDefault, color } = getSettingHighlight(child, true);
			label.style.color = nonDefault ? color : ``;
			label.style.fontWeight = nonDefault ? `bold` : ``;
		};
		updateLabel();
		const unsubscribeLabel = onSettingChange([child], updateLabel);
		const pickerW = childW - labelW - (inline && multi ? 8 : 4);
		const childPicker = createSettingPicker(container, child, inline || mode === `chips`
			? { id: `${id}Pk${i}`, pattern: `chips`, x: labelW + (inline && multi ? 8 : 4), y: Math.max(0, (childH - 24) / 2), w: pickerW, maxW: pickerW, h: 24, siz: inline && multi ? 11 : 13, highlightNonDefault: true }
			: { id: `${id}Pk${i}`, x: labelW + 4, y: Math.max(0, (childH - 32) / 2), w: pickerW, maxW: pickerW, h: Math.min(32, childH), siz: Math.min(siz, 13), highlightNonDefault: true });
		childPickers.push({ update: () => { updateLabel(); childPicker?.update(); },
			remove: () => { unsubscribeLabel(); childPicker?.remove(); } });
	};
	if (!multi) {
		children.forEach((child, i) => {
			if (inline) {
				const childW = (w - 24 * (children.length - 1)) / children.length;
				const childX = i * (childW + 24);
				if (i > 0) {
					// 子設定の境目に区切り線を入れる
					const divider = createEmptySprite(picker, `${id}Divider${i}`, {
						x: childX - 12, y: 6, w: 1, h: h - 12,
						background: g_headerObj.baseBrightFlg ? `#dddddd` : `#333333`,
					});
					picker.appendChild(divider);
				}
				addChild(child, childX, 3, childW, 24, `chips`);
			} else {
				addChild(child, 0, i * h, w, h, `picker`);
			}
		});
	} else if (inline) {
		// 1段目: チップ設定を横並び、2段目: トグルを横並び
		chipChildren.forEach((child, i) => {
			const childW = (w - 12 * (chipChildren.length - 1)) / Math.max(1, chipChildren.length);
			addChild(child, i * (childW + 12), 0, childW, rowH, `chips`);
		});
		toggleChildren.forEach((child, i) => {
			const childW = (w - 8 * (toggleChildren.length - 1)) / Math.max(1, toggleChildren.length);
			addChild(child, i * (childW + 8), rowH + 6, childW, rowH, `toggle`);
		});
	} else {
		chipChildren.forEach((child, i) => addChild(child, 0, i * rowH, w, rowH, `chips`));
		toggleChildren.forEach((child, i) => {
			const childW = (w - 8 * (toggleCols - 1)) / toggleCols;
			addChild(child, (i % toggleCols) * (childW + 8), chipChildren.length * rowH + Math.floor(i / toggleCols) * rowH, childW, rowH - 4, `toggle`);
		});
	}
	const api = {
		id, height, children,
		update: () => childPickers.forEach(childPicker => childPicker?.update()),
		remove: () => {
			childPickers.forEach(childPicker => childPicker?.remove());
			if (g_groupPickers.get(_settingName) === api) {
				g_groupPickers.delete(_settingName);
			}
			picker.remove();
		},
		focusChild: idx => {
			focused = children.length === 0 ? -1 : Math.min(Math.max(idx, 0), children.length - 1);
			refreshFocus();
			onChildActivate(children[focused] ?? null);
			return focused >= 0;
		},
		// フォーカスを移動する (cols: 横方向の列数。rows表示のトグル2列など)
		moveFocus: (dir, cols = 1) => {
			if (children.length === 0 || focused + dir < 0 || focused + dir >= children.length) {
				// 端では回らず false を返し、呼び出し側で次の親項目へ移る
				return false;
			}
			focused = focused < 0 ? 0 : focused + dir;
			refreshFocus();
			onChildActivate(children[focused] ?? null);
			return true;
		},
		stepFocused: (dir, level = 1) => focused >= 0 && stepSetting(children[focused], dir, { level }),
		clearFocus: () => { focused = -1; refreshFocus(); onChildActivate(null); },
		getFocusedChild: () => children[focused] ?? ``,
	};
	g_groupPickers.set(_settingName, api);
	return api;
};

/**
 * 設定リスト部品 (設定名と現在値を縦に並べ、選択中の設定を切り替える)
 * - 使えない設定 (isSettingDisabled) は隠さず、リストから詰めて表示する。使えるようになると元の位置に戻る
 * - 選択中の設定が使えなくなった場合は、次の設定を選択する
 * - 表示しきれない場合は縦スクロールできる。選択が変わると選択中の行が見える位置にスクロールする
 * - 設定ボタンの操作や、他の部品からの変更も現在値の表示に反映する
 * @param {HTMLDivElement} _parent 配置先
 * @param {Array<string|{name: string, label: string}>} _items 設定名 (speed, motion など) の一覧。label を指定すると表示名を変更できる
 * @param {object} [object]
 * @param {string} [object.id=`settingList`] 部品のID。行は ${id}Row${設定名}
 * @param {number} [object.x=g_btnX()]
 * @param {number} [object.y=0]
 * @param {number} [object.w=g_btnWidth(1 / 4)]
 * @param {number} [object.h=g_sHeight - 200]
 * @param {number} [object.rowH=g_limitObj.btnHeight] 1行の高さ
 * @param {number} [object.siz=g_limitObj.btnSiz] 文字サイズ
 * @param {boolean} [object.showValue=true] 行に現在値を表示するか
 * @param {string} [object.selected] 最初に選択する設定名 (省略時は先頭の使える設定)
 * @param {function(string): void} [object.onSelect] 選択が変わったときの処理 (引数: 設定名)
 * @param {string} [object.shortcutPage] ショートカットキーを登録する画面名 (g_shortcutObj のキー)。省略時は登録しない
 * @param {boolean} [object.highlightNonDefault=false] 初期値 (g_settingDefaults) と異なる設定の現在値を強調するか (Speedは対象外)
 * @param {Array<string>} [object.borders] カテゴリの境界として上辺にボーダーを引く設定名の一覧。
 *   その設定が使えず一覧から詰められる場合は、次に表示される設定の上辺に引く (先頭になる場合は引かない)
 * @returns {{id: string, select: function, getSelected: function, moveItem: function, stepValue: function, refresh: function, remove: function}|null} 同じIDの部品が既にある場合は null
 */
const createSettingList = (_parent, _items, {
	id = `settingList`, x = g_btnX(), y = 0, w = g_btnWidth(1 / 4), h = g_sHeight - 200, rowH = g_limitObj.btnHeight,
	siz = g_limitObj.btnSiz, showValue = true, selected, onSelect = () => { }, shortcutPage, borders = [], highlightNonDefault = false,
} = {}) => {
	if (document.getElementById(id) !== null) {
		return null;
	}
	const items = [...new Map(_items.map(item => typeof item === `string` ? { name: item, label: getSettingLabel(item) } : item).map(item => [item.name, item])).values()];
	const names = items.map(item => item.name);
	// 縦スクロールバーの分だけ行がはみ出して横スクロールバーが出ないよう、横方向は隠して行幅を実表示幅に合わせる
	const outer = createEmptySprite(_parent, id, { x, y, w, h, overflowX: `hidden`, overflowY: C_DIS_AUTO, pointerEvents: C_DIS_AUTO });
	const inner = createEmptySprite(outer, `${id}Inner`, { x: 0, y: 0, w: w, h: 0 });
	inner.style.width = `100%`;
	let current = selected !== undefined && names.includes(selected) ? selected : ``;

	const rowId = name => `${id}Row${name}`;
	const isUsable = name => hasSettingDef(name) && !isSettingDisabled(name);
	const rows = new Map();
	items.forEach(({ name, label }) => {
		const row = createCss2Button(rowId(name), ``, () => select(name), {
			x: 0, y: 0, w, h: rowH, siz, align: C_ALIGN_LEFT, groupName: g_currentPage, display: C_DIS_NONE,
			ariaLabel: label,
		}, g_cssObj.button_Default);
		row.style.width = `100%`;
		inner.appendChild(row);
		rows.set(name, { row, label });
	});

	// 行の表示 (使える設定だけを上から詰める)。選択中の設定が使えない場合は次の設定へ移す
	const refresh = () => {
		if (!outer.isConnected) {
			return;
		}
		const usable = names.filter(isUsable);
		const prevCurrent = current;
		if (!usable.includes(current)) {
			const idx = names.indexOf(current);
			const next = [...names.slice(Math.max(idx, 0)), ...names.slice(0, Math.max(idx, 0))].find(isUsable) ?? ``;
			if (next !== current) {
				current = next;
				if (current !== ``) {
					onSelect(current);
				}
			}
		}
		const prevTop = rows.get(current)?.row.style.top;
		// カテゴリ境界のボーダーは、境界の設定が詰められても次の表示設定へ移す
		const borderNames = new Set(borders.filter(name => names.includes(name))
			.map(name => names.slice(names.indexOf(name)).find(isUsable)).filter(name => name !== undefined));
		let pos = 0;
		names.forEach(name => {
			const { row, label } = rows.get(name);
			const visible = usable.includes(name);
			row.style.display = visible ? `` : C_DIS_NONE;
			if (!visible) {
				return;
			}
			row.style.top = wUnit(pos * rowH);
			const borderFlg = pos > 0 && borderNames.has(name);
			row.style.borderTop = borderFlg ? `2px solid rgba(128, 128, 128, 0.9)` : ``;
			row.style.boxSizing = borderFlg ? `border-box` : ``;
			const { nonDefault, subText, color } = getSettingHighlight(name, highlightNonDefault);
			row.innerHTML = showValue ? `${escapeHtml(label)}<span style="float:right;font-size:70%;${nonDefault ? `color:${color};font-weight:bold` : `opacity:0.75`}">${escapeHtml(getSettingText(name))}${subText === `` ? `` : ` ${escapeHtml(subText)}`}</span>` : escapeHtml(label);
			// 選択中の行は、譜面明細 (scoreDetail) の選択中ボタンと同じ表示にする
			row.classList.toggle(g_cssObj.button_Setting, name === current);
			row.classList.toggle(g_cssObj.button_Default, name !== current);
			if (name === current) {
				row.setAttribute(`aria-current`, `true`);
			} else {
				row.removeAttribute(`aria-current`);
			}
			pos++;
		});
		inner.style.height = wUnit(pos * rowH);
		if (current !== prevCurrent || rows.get(current)?.row.style.top !== prevTop) {
			scrollToCurrent();
		}
	};

	const scrollToCurrent = () => {
		const cur = rows.get(current)?.row;
		if (cur === undefined) {
			return;
		}
		const top = parseFloat(cur.style.top) || 0;
		if (top < outer.scrollTop) {
			outer.scrollTop = top;
		} else if (top + rowH > outer.scrollTop + outer.clientHeight) {
			outer.scrollTop = top + rowH - outer.clientHeight;
		}
	};

	const select = name => {
		if (!isUsable(name) || !names.includes(name)) {
			return false;
		}
		if (name !== current) {
			exitSubmenu();
			current = name;
			refresh();
			onSelect(name);
		}
		scrollToCurrent();
		return true;
	};

	// グループ設定のサブメニュー (→で子設定へ入り、↑↓で子移動、←→で値切替、Escで一覧へ戻る)
	let submenuName = ``;
	const submenuPicker = () => submenuName === `` ? null : g_groupPickers.get(submenuName) ?? null;
	const exitSubmenu = () => { submenuPicker()?.clearFocus(); submenuName = ``; };
	const enterSubmenu = (dir = 1) => {
		const picker = g_groupPickers.get(current);
		if (g_settingDefs[current]?.children === undefined || picker === undefined || picker.children.length === 0) {
			return false;
		}
		submenuName = current;
		return picker.focusChild(dir > 0 ? 0 : picker.children.length - 1);
	};

	/** 使える設定の中で、選択を前後に動かす (端で止まらずに回る) */
	const moveItem = dir => {
		// 項目移動の途中でサブメニューへ入り、子設定を通って次の項目へ抜ける
		if (submenuName !== ``) {
			if (submenuPicker()?.moveFocus(dir) ?? false) {
				return true;
			}
			exitSubmenu();
		} else if (enterSubmenu(dir)) {
			return true;
		}
		const usable = names.filter(isUsable);
		if (usable.length === 0) {
			return false;
		}
		const idx = usable.indexOf(current);
		const moved = select(usable[nextPos(idx < 0 ? 0 : idx, Math.sign(dir) || 1, usable.length)]);
		if (moved) {
			enterSubmenu(dir);
		}
		return moved;
	};

	/** 選択中の設定の値を前後に動かす (level は stepSetting と同じ) */
	const stepValue = (dir, level = 1) => {
		if (submenuName !== ``) {
			return submenuPicker()?.stepFocused(dir, level) ?? false;
		}
		// グループ設定は全パターン走査せず、→でサブメニューへ入る (←は何もしない)
		if (g_settingDefs[current]?.children !== undefined) {
			return dir > 0 ? enterSubmenu() : false;
		}
		return current !== `` && stepSetting(current, dir, { level });
	};

	const unsubscribe = onSettingChange(null, refresh);
	refresh();
	if (current === `` && names.some(isUsable)) {
		current = names.find(isUsable);
		refresh();
	}
	scrollToCurrent();

	// ショートカットキー (↑↓: 設定の切り替え、←→: 値の変更、Shift+←→: 大きく変更)
	// 既存の仕組み (g_shortcutObj のIDをクリック) に合わせ、見えないボタンを用意してそのIDを登録する
	const scKeys = [];
	const prevShortcuts = new Map();
	const ownShortcuts = new Map();
	let prevShortcutOrder = [];
	let shortcutReg = null;
	if (shortcutPage !== undefined) {
		const actions = [
			[`Prev`, () => moveItem(-1)], [`Next`, () => moveItem(1)],
			[`Dec`, () => stepValue(-1)], [`Inc`, () => stepValue(1)],
			[`DecL`, () => stepValue(-1, 0)], [`IncL`, () => stepValue(1, 0)],
			[`ExitSub`, () => { if (submenuName !== ``) { exitSubmenu(); } else { document.getElementById(`btnBack`)?.click(); } }],
		];
		actions.forEach(([suffix, func]) =>
			outer.appendChild(createCss2Button(`${id}Sc${suffix}`, ``, func, { x: 0, y: 0, w: 0, h: 0, groupName: g_currentPage })));
		const map = [
			[`ShiftLeft_ArrowRight`, `IncL`], [`ShiftRight_ArrowRight`, `IncL`],
			[`ShiftLeft_ArrowLeft`, `DecL`], [`ShiftRight_ArrowLeft`, `DecL`],
			[`ArrowRight`, `Inc`], [`ArrowLeft`, `Dec`], [`ArrowUp`, `Prev`], [`ArrowDown`, `Next`],
			[`Escape`, `ExitSub`],
		];
		// 既存の判定順 (Alt+矢印など) を保ちつつ、Shift 付きだけ通常の矢印より前に置く
		g_shortcutObj[shortcutPage] ??= {};
		const existing = g_shortcutObj[shortcutPage];
		prevShortcutOrder = Object.keys(existing);
		map.forEach(([key]) => prevShortcuts.set(key, existing[key]));
		map.forEach(([key, suffix]) => ownShortcuts.set(key, { id: `${id}Sc${suffix}` }));
		const rebuilt = {};
		const shiftMap = map.filter(([key]) => key.startsWith(`Shift`));
		let shiftInserted = false;
		Object.entries(existing).forEach(([key, val]) => {
			if (!shiftInserted && (key === `ArrowRight` || key === `ArrowLeft`)) {
				shiftMap.forEach(([sKey]) => { rebuilt[sKey] = ownShortcuts.get(sKey); });
				shiftInserted = true;
			}
			const own = map.find(([mKey]) => mKey === key);
			rebuilt[key] = own ? ownShortcuts.get(key) : val;
		});
		map.forEach(([key]) => { rebuilt[key] ??= ownShortcuts.get(key); });
		g_shortcutObj[shortcutPage] = rebuilt;
		scKeys.push(...map.map(([key]) => key));
		shortcutReg = { page: shortcutPage, own: ownShortcuts, prev: prevShortcuts, removed: false };
		g_settingShortcutRegs.push(shortcutReg);
	}

	const remove = () => {
		unsubscribe();
		if (shortcutReg !== null) {
			shortcutReg.removed = true;
		}
		if (scKeys.length > 0 && g_shortcutObj[shortcutPage] !== undefined) {
			const currentMap = g_shortcutObj[shortcutPage];
			const restored = {};
			// 復元先が破棄済みの先行登録なら、その先まで飛ばす
			const resolvePrev = (key, val) => {
				let cur = val;
				const seen = new Set();
				while (cur !== undefined && !seen.has(cur)) {
					seen.add(cur);
					const owner = g_settingShortcutRegs.find(reg => reg.page === shortcutPage && reg.own.get(key) === cur);
					if (owner === undefined || !owner.removed) {
						break;
					}
					cur = owner.prev.get(key);
				}
				return cur;
			};
			// 後続の登録が生きている場合は現在の判定順を保ち、最後の登録を外すときだけ元の順に戻す
			const hasSurvivor = Object.values(currentMap).some(val =>
				g_settingShortcutRegs.some(reg => reg !== shortcutReg && !reg.removed &&
					reg.page === shortcutPage && [...reg.own.values()].includes(val)));
			const order = hasSurvivor ? Object.keys(currentMap) : prevShortcutOrder;
			order.forEach(key => {
				const val = currentMap[key] === ownShortcuts.get(key) ? resolvePrev(key, prevShortcuts.get(key)) : currentMap[key];
				if (val !== undefined) {
					restored[key] = val;
				}
			});
			Object.entries(currentMap).forEach(([key, val]) => {
				if (!(key in restored) && val !== ownShortcuts.get(key)) {
					restored[key] = val;
				}
			});
			g_shortcutObj[shortcutPage] = restored;
		}
		g_handler.removeByContainer(outer);
		outer.remove();
		const cleanupIdx = g_settingCleanups.indexOf(remove);
		if (cleanupIdx !== -1) {
			g_settingCleanups.splice(cleanupIdx, 1);
		}
	};
	g_settingCleanups.push(remove);
	return { id, select, getSelected: () => current, moveItem, stepValue, refresh, remove };
};

/**
 * 初期値と異なる設定の強調情報 (一覧・カードで共有)
 * @param {string} _name 設定名
 * @param {boolean} _highlightNonDefault 強調するか (Speedは対象外)
 * @returns {{nonDefault: boolean, subText: string, color: string}}
 */
const getSettingHighlight = (_name, _highlightNonDefault) => {
	const children = g_settingDefs[_name]?.children;
	const nonDefault = _highlightNonDefault && _name !== `speed`
		&& (children !== undefined
			? children.some(child => child in g_settingDefaults && g_stateObj[child] !== g_settingDefaults[child])
			: _name in g_settingDefaults && g_stateObj[_name] !== g_settingDefaults[_name]);
	// 一覧に無い付随設定 (曲中変更・Excessive) が初期値と異なる場合は、親の設定に添えて示す
	const subName = { speed: `speedChange`, gauge: `excessive` }[_name];
	const subNonDefault = _highlightNonDefault && subName !== undefined && g_stateObj[subName] === C_FLG_ON;
	return {
		nonDefault: nonDefault || subNonDefault,
		subText: subNonDefault ? `+${g_lblNameObj[subName] ?? subName}` : ``,
		color: g_headerObj.baseBrightFlg ? `#cc6600` : `#ffcc66`,
	};
};

/**
 * 設定カード一覧 (タイル型レイアウト用)
 * - 使える設定だけを詰めて表示し、選択中の設定が使えなくなったら次の設定へ移す
 * - カードには設定名と現在値を表示し、初期値と異なる設定は強調する
 * @param {HTMLDivElement} _parent 配置先
 * @param {Array<string|{name: string, label: string}>} _items 設定の一覧
 * @param {object} [object]
 * @param {string} [object.id=`settingCards`] 部品のID。カードは ${id}Card${設定名}
 * @param {number} [object.x=g_btnX()]
 * @param {number} [object.y=0]
 * @param {number} [object.w] 全体の幅 (既定: g_sWidth - g_btnX() * 2)
 * @param {number} [object.h=g_sHeight - 200]
 * @param {number} [object.cols] 列数 (省略時はカード幅120pxを目安に幅から決める)
 * @param {number} [object.cardW] カードの固定幅。指定すると全体の幅に合わせて広がらず、広い幅では見える列数が増える
 *   (横スクロール時、カードが全体の幅に収まる場合は中央に寄せる)
 * @param {number} [object.cardH=72] カードの高さ
 * @param {number} [object.gap=8] カード間の隙間
 * @param {string} [object.selected] 最初に選択する設定名
 * @param {function(string): void} [object.onSelect] 選択が変わったときの処理
 * @param {function(string, object): void} [object.onReselect] 選択中のカードをもう一度押したときの処理
 *   (引数: 設定名と位置情報。toggleOnClick のON/OFF型では値の切り替えも行われる)
 * @param {string} [object.shortcutPage] 矢印キー (←→↑↓: カード移動) を登録する画面名
 * @param {boolean} [object.highlightNonDefault=false] 初期値と異なる設定を強調するか
 * @param {boolean} [object.toggleOnClick=false] ON/OFF型 (選択肢2つ) の設定は、カードのクリックで選択と同時に値を切り替えるか
 *   (スライダー型・popup型は選択のみ。切り替えられるカードには右上に ⇄ を表示する)
 * @param {number} [object.rows] 段数。指定すると、段方向に詰めて列方向へ並べ、横スクロールする形になる
 *   (↑↓: 段の移動、←→: 列の移動。ただしスライダー型の設定を選択中は、←→で値を微調整する。
 *   次の列が少し見切れる幅にし、スクロールできることが分かるようにする)
 * @param {boolean} [object.rowMajor=false] 横スクロール時に、段方向ではなく行方向へ並べるか
 *   (1段目に先頭から並べ、2段目に続きを並べる形。←→は前後の項目、↑↓は同じ列の段移動になる)
 * @param {function(object): void} [object.onRefresh] 再配置のたびに呼ぶ処理 (引数: 選択中カードの位置情報)
 * @param {boolean} [object.valueKeys=false] , / . キーで選択中の設定の値を前後に切り替えられるようにするか
 *   (Shift+, / Shift+. で大きく変更。shortcutPage の指定が必要。矢印キーがカード移動に使われる画面で、
 *   キーボードだけでも値を変更できるようにするためのもの。無効な設定では stepSetting 側で弾かれる)
 * @param {boolean} [object.sliderArrowValue=true] 横スクロール時に、スライダー型の設定を選択中の ←→ で値を微調整するか
 *   (false の場合は ←→ は常に列の移動になり、値の調整は , / . キーなどに寄せる)
 * @returns {{id: string, select: function, getSelected: function, getSelectedInfo: function, moveItem: function, moveRow: function, stepValue: function, refresh: function, remove: function}|null}
 */
const createSettingCards = (_parent, _items, {
	id = `settingCards`, x = g_btnX(), y = 0, w = g_sWidth - g_btnX() * 2, h = g_sHeight - 200,
	cols, cardW: fixedCardW, cardH = 72, gap = 8, selected, onSelect = () => { }, onReselect = () => { }, shortcutPage, highlightNonDefault = false, toggleOnClick = false,
	rows, onRefresh = () => { }, valueKeys = false, sliderArrowValue = true, rowMajor = false, onEnterSubmenu = () => { },
} = {}) => {
	if (document.getElementById(id) !== null) {
		return null;
	}
	const items = [...new Map(_items.map(item => typeof item === `string` ? { name: item, label: getSettingLabel(item) } : item).map(item => [item.name, item])).values()];
	const names = items.map(item => item.name);
	const colNum = Math.max(1, cols ?? Math.floor((w + gap) / (120 + gap)));
	const rowNum = Math.max(1, rows ?? 1);
	const horizontal = rows !== undefined;
	// 横スクロール時は、次の列が少し見切れる分だけカード幅を詰める (スクロールできることが分かるように)
	const cardWFor = usableNum => fixedCardW ?? (horizontal && Math.ceil(usableNum / rowNum) > colNum
		? (w - gap * (colNum - 1) - 24) / colNum
		: (w - gap * (colNum - 1)) / colNum);
	let cardW = cardWFor(names.length);
	const outer = createEmptySprite(_parent, id, { x, y, w, h,
		overflowX: horizontal ? C_DIS_AUTO : `hidden`, overflowY: horizontal ? `hidden` : C_DIS_AUTO, pointerEvents: C_DIS_AUTO });
	const inner = createEmptySprite(outer, `${id}Inner`, { x: 0, y: 0, w, h: 0 });
	if (!horizontal) {
		inner.style.width = `100%`;
	}
	// 並び順での位置 (段・列)。rowMajor の場合は1段目に先頭から並べ、2段目に続きを並べる
	const posOf = (pos, usableNum) => {
		const totalCols = Math.max(1, Math.ceil(usableNum / rowNum));
		if (horizontal && rowMajor) {
			return { row: Math.floor(pos / totalCols), col: pos % totalCols, cols: totalCols };
		}
		return horizontal
			? { row: pos % rowNum, col: Math.floor(pos / rowNum), cols: totalCols }
			: { row: Math.floor(pos / colNum), col: pos % colNum, cols: colNum };
	};
	// 選択中カードの位置 (段・列)。使える設定だけを詰めた並びでの位置
	const selectedInfo = () => {
		const usable = names.filter(isUsable);
		const idx = usable.indexOf(current);
		return idx < 0 ? { name: current, index: -1, row: 0, col: 0, cols: posOf(0, usable.length).cols }
			: { name: current, index: idx, ...posOf(idx, usable.length) };
	};
	let current = selected !== undefined && names.includes(selected) ? selected : ``;
	const isUsable = name => hasSettingDef(name) && !isSettingDisabled(name);
	const cards = new Map();
	items.forEach(({ name, label }) => {
		const card = createCss2Button(`${id}Card${name}`, ``, evt => {
			// 右・中クリックでは選択も切り替えもしない (プログラム的クリック・ショートカットは evt なし / button 0)
			if (evt?.button !== undefined && evt.button !== 0) {
				return;
			}
			const reselectFlg = name === current;
			// ON/OFF型は選択と同時に切り替える (選択を先に行い、詳細ペインを表示してから値を変える)
			if (select(name) && toggleOnClick && isToggleSetting(name)) {
				stepSetting(name, 1);
			}
			// 選択中のカードをもう一度押した場合は、利用側へ知らせる (選択肢の開閉などに使う)
			if (reselectFlg) {
				onReselect(name, selectedInfo());
			}
		}, {
			x: 0, y: 0, w: cardW, h: cardH, siz: 13, groupName: g_currentPage, display: C_DIS_NONE, ariaLabel: label,
		}, g_cssObj.button_Default);
		inner.appendChild(card);
		cards.set(name, { card, label });
	});
	const scrollToCurrent = () => {
		const cur = cards.get(current)?.card;
		if (cur === undefined) {
			return;
		}
		if (horizontal) {
			const left = parseFloat(cur.style.left) || 0;
			if (left < outer.scrollLeft) {
				outer.scrollLeft = left;
			} else if (left + cardW > outer.scrollLeft + outer.clientWidth) {
				outer.scrollLeft = left + cardW - outer.clientWidth;
			}
			return;
		}
		const top = parseFloat(cur.style.top) || 0;
		if (top < outer.scrollTop) {
			outer.scrollTop = top;
		} else if (top + cardH > outer.scrollTop + outer.clientHeight) {
			outer.scrollTop = top + cardH - outer.clientHeight;
		}
	};
	const refresh = () => {
		if (!outer.isConnected) {
			return;
		}
		const usable = names.filter(isUsable);
		const prevCurrent = current;
		if (!usable.includes(current)) {
			const idx = names.indexOf(current);
			const next = [...names.slice(Math.max(idx, 0)), ...names.slice(0, Math.max(idx, 0))].find(isUsable) ?? ``;
			if (next !== current) {
				current = next;
				if (current !== ``) {
					onSelect(current, selectedInfo());
				}
			}
		}
		const prevPos = horizontal ? cards.get(current)?.card.style.left : cards.get(current)?.card.style.top;
		cardW = cardWFor(usable.length);
		let pos = 0;
		names.forEach(name => {
			const { card, label } = cards.get(name);
			const visible = usable.includes(name);
			card.style.display = visible ? `` : C_DIS_NONE;
			if (!visible) {
				return;
			}
			const { row, col } = posOf(pos, usable.length);
			Object.assign(card.style, {
				left: wUnit(col * (cardW + gap)), top: wUnit(row * (cardH + gap)),
				width: wUnit(cardW), height: wUnit(cardH),
			});
			const { nonDefault, subText, color } = getSettingHighlight(name, highlightNonDefault);
			const toggleFlg = toggleOnClick && isToggleSetting(name);
			card.title = toggleFlg ? `${label}: ${g_lblNameObj.cardToggleHint}` : ``;
			card.style.cursor = toggleFlg ? `pointer` : ``;
			// 付随設定の表示で3行になる場合、<br> がflex項目として高さを持ち上下にはみ出すため、
			// その場合だけ改行を使わず各行をブロック表示にして枠内に収める (通常の2行表示は従来どおり)
			const valueHtml = `<span style="${subText === `` ? `` : `display:block;`}font-size:130%;${nonDefault ? `color:${color};font-weight:bold` : ``}">${escapeHtml(getSettingText(name))}</span>`;
			card.innerHTML = (toggleFlg ? `<span style="position:absolute;top:2px;right:6px;opacity:0.55;font-size:90%">⇄</span>` : ``)
				+ (subText === ``
					? `${escapeHtml(label)}<br>${valueHtml}`
					: `<span style="display:block">${escapeHtml(label)}</span>${valueHtml}`
						+ `<span style="display:block;font-size:80%;color:${color};font-weight:bold">${escapeHtml(subText)}</span>`);
			card.classList.toggle(g_cssObj.button_Setting, name === current);
			card.classList.toggle(g_cssObj.button_Default, name !== current);
			if (name === current) {
				card.setAttribute(`aria-current`, `true`);
			} else {
				card.removeAttribute(`aria-current`);
			}
			pos++;
		});
		if (horizontal) {
			const contentW = Math.ceil(pos / rowNum) * (cardW + gap);
			inner.style.width = wUnit(contentW);
			inner.style.height = wUnit(rowNum * (cardH + gap));
			// カードが全体の幅に収まる場合は中央に寄せる (固定幅のカードで右側だけ空くのを避ける)
			inner.style.left = wUnit(Math.max(0, (w - contentW) / 2));
		} else {
			inner.style.height = wUnit(Math.ceil(pos / colNum) * (cardH + gap));
		}
		// 再配置で選択中カードが表示範囲外へ出た場合だけ追従する (値だけの更新ではスクロールしない)
		if (current !== prevCurrent
			|| (horizontal ? cards.get(current)?.card.style.left : cards.get(current)?.card.style.top) !== prevPos) {
			scrollToCurrent();
		}
		onRefresh(selectedInfo());
	};
	const select = name => {
		if (!isUsable(name) || !names.includes(name)) {
			return false;
		}
		if (name !== current) {
			current = name;
			refresh();
			onSelect(name, selectedInfo());
		}
		scrollToCurrent();
		return true;
	};
	/** 使える設定の中で、選択を前後に動かす (端で止まらずに回る。上下移動は列数分のオフセットを保つ) */
	const moveItem = dir => {
		const usable = names.filter(isUsable);
		if (usable.length === 0) {
			return false;
		}
		const idx = usable.indexOf(current);
		// 一覧が列数より短い場合でも折り返しが正しくなるよう、オフセットを一覧の長さで正規化する
		const offset = (dir || 1) % usable.length;
		return select(usable[nextPos(idx < 0 ? 0 : idx, offset, usable.length)]);
	};
	/** 同じ列のまま段を移動する (端の段では反対側の段へ回る。移る先の段に同じ列が無い場合はその段の最後の項目) */
	const moveRow = dir => {
		const usable = names.filter(isUsable);
		if (usable.length === 0) {
			return false;
		}
		if (!horizontal) {
			return moveItem(dir * colNum);
		}
		if (!rowMajor) {
			return moveItem(dir);
		}
		const idx = Math.max(0, usable.indexOf(current));
		const totalCols = Math.max(1, Math.ceil(usable.length / rowNum));
		// 項目数が少なく実際に使われている段が rowNum より少ない場合は、その段数で回る
		// (空の段へ移ろうとすると、存在しない項目を選んでしまうため)
		const actualRows = Math.max(1, Math.ceil(usable.length / totalCols));
		const row = Math.floor(idx / totalCols);
		const col = idx % totalCols;
		const targetRow = (row + dir + actualRows) % actualRows;
		const colsInTarget = Math.min(totalCols, usable.length - targetRow * totalCols);
		return select(usable[targetRow * totalCols + Math.min(col, colsInTarget - 1)]);
	};
	const unsubscribe = onSettingChange(null, refresh);
	refresh();
	if (current === `` && names.some(isUsable)) {
		current = names.find(isUsable);
		refresh();
	}
	scrollToCurrent();
	// グループ設定のサブメニュー (帯へフォーカス中は矢印で子移動、, / . で値切替、Escでカードへ戻る)
	const submenuPicker = () => {
		const picker = g_groupPickers.get(current);
		return picker !== undefined && picker.getFocusedChild() !== `` ? picker : null;
	};
	// グループ設定のサブメニューへ入る (帯を開いて先頭/末尾の子設定へフォーカス)
	const enterSubmenu = (dir = 1) => {
		const picker = g_groupPickers.get(current);
		if (g_settingDefs[current]?.children === undefined || picker === undefined || picker.children.length === 0) {
			return false;
		}
		onEnterSubmenu(current);
		return picker.focusChild(dir > 0 ? 0 : picker.children.length - 1);
	};
	// 項目移動の途中でサブメニューへ入り、子設定を通って次の項目へ抜ける
	const moveThrough = (dir, move) => {
		const picker = submenuPicker();
		if (picker !== null) {
			if (picker.moveFocus(dir)) {
				return;
			}
			picker.clearFocus();
			moveItem(dir);
			enterSubmenu(dir);
			return;
		}
		if (enterSubmenu(dir)) {
			return;
		}
		move();
		enterSubmenu(dir);
	};
	/** 選択中の設定の値を前後に動かす (level は stepSetting と同じ。一覧部品の stepValue と同じ形) */
	const stepValue = (dir, level = 1) => {
		const picker = submenuPicker();
		if (picker !== null) {
			return picker.stepFocused(dir, level);
		}
		// グループ設定は全パターン走査しない (Oキーで帯のサブメニューへ入る)
		if (g_settingDefs[current]?.children !== undefined) {
			return false;
		}
		return current !== `` && stepSetting(current, dir, { level });
	};

	// ショートカットキー (←→: 左右のカード、↑↓: 上下のカードへ移動。
	// 横スクロール時は ↑↓ が段の移動、←→ が列の移動で、sliderArrowValue 指定時はスライダー型の選択中だけ ←→ で値を微調整する。
	// valueKeys 指定時は , / . で選択中の設定の値を切り替える (Shift 併用で大きく変更。一覧部品の Shift+←→ と同じ幅))
	const prevShortcuts = new Map();
	const ownShortcuts = new Map();
	let prevShortcutOrder = [];
	let shortcutReg = null;
	if (shortcutPage !== undefined) {
		const stepOrMove = dir => () => {
			if (submenuPicker() === null && horizontal && sliderArrowValue && isSliderSetting(current)
				&& g_settingDefs[current]?.children === undefined) {
				stepSetting(current, dir);
				return;
			}
			moveThrough(dir, () => moveItem(dir * (horizontal && !rowMajor ? rowNum : 1)));
		};
		const actions = [[`Left`, stepOrMove(-1)], [`Right`, stepOrMove(1)],
			[`Up`, () => moveThrough(-1, () => moveRow(-1))],
			[`Down`, () => moveThrough(1, () => moveRow(1))],
			[`ExitSub`, () => { const picker = submenuPicker(); if (picker !== null) { picker.clearFocus(); } else { document.getElementById(`btnBack`)?.click(); } }],
			...(valueKeys ? [[`Dec`, () => stepValue(-1)], [`Inc`, () => stepValue(1)],
				[`DecL`, () => stepValue(-1, 0)], [`IncL`, () => stepValue(1, 0)]] : [])];
		actions.forEach(([suffix, func]) =>
			outer.appendChild(createCss2Button(`${id}Sc${suffix}`, ``, func, { x: 0, y: 0, w: 0, h: 0, groupName: g_currentPage })));
		const keyMap = [[`ArrowLeft`, `Left`], [`ArrowRight`, `Right`], [`ArrowUp`, `Up`], [`ArrowDown`, `Down`], [`Escape`, `ExitSub`],
			...(valueKeys ? [[`ShiftLeft_Comma`, `DecL`], [`ShiftRight_Comma`, `DecL`],
				[`ShiftLeft_Period`, `IncL`], [`ShiftRight_Period`, `IncL`],
				[`Comma`, `Dec`], [`Period`, `Inc`]] : [])];
		// ショートカット照合は登録順の先勝ちのため、Shift付き (, / .) を通常キーより前に置く
		// (通常キーが先だと Shift+, / Shift+. が通常の , / . に先取りされ、大きい変更が実行されない)
		g_shortcutObj[shortcutPage] ??= {};
		const existing = g_shortcutObj[shortcutPage];
		prevShortcutOrder = Object.keys(existing);
		keyMap.forEach(([key]) => prevShortcuts.set(key, existing[key]));
		keyMap.forEach(([key, suffix]) => ownShortcuts.set(key, { id: `${id}Sc${suffix}` }));
		const rebuilt = {};
		const shiftMap = keyMap.filter(([key]) => key.startsWith(`Shift`));
		let shiftInserted = false;
		Object.entries(existing).forEach(([key, val]) => {
			if (!shiftInserted && (key === `Comma` || key === `Period`)) {
				shiftMap.forEach(([sKey]) => { rebuilt[sKey] = ownShortcuts.get(sKey); });
				shiftInserted = true;
			}
			const own = keyMap.find(([mKey]) => mKey === key);
			rebuilt[key] = own ? ownShortcuts.get(key) : val;
		});
		keyMap.forEach(([key]) => { rebuilt[key] ??= ownShortcuts.get(key); });
		g_shortcutObj[shortcutPage] = rebuilt;
		// 一覧部品と同じく登録しておき、削除時の復元で破棄済みの先行登録を飛ばせるようにする
		shortcutReg = { page: shortcutPage, own: ownShortcuts, prev: prevShortcuts, removed: false };
		g_settingShortcutRegs.push(shortcutReg);
	}
	const remove = () => {
		unsubscribe();
		if (shortcutReg !== null) {
			shortcutReg.removed = true;
		}
		if (shortcutPage !== undefined && g_shortcutObj[shortcutPage] !== undefined) {
			// 復元先が破棄済みの先行登録なら、その先まで飛ばす
			// (同じ画面にカード一覧が2つあり、先に作った方から削除した場合に、
			//  後から削除した方の復元が削除済みコンテナのIDを指して矢印キーが効かなくなるのを防ぐ)
			const resolvePrev = (key, val) => {
				let cur = val;
				const seen = new Set();
				while (cur !== undefined && !seen.has(cur)) {
					seen.add(cur);
					const owner = g_settingShortcutRegs.find(reg => reg.page === shortcutPage && reg.own.get(key) === cur);
					if (owner === undefined || !owner.removed) {
						break;
					}
					cur = owner.prev.get(key);
				}
				return cur;
			};
			const currentMap = g_shortcutObj[shortcutPage];
			const restored = {};
			// 後続の登録が生きている場合は現在の判定順を保ち、最後の登録を外すときだけ元の順に戻す
			const hasSurvivor = Object.values(currentMap).some(val =>
				g_settingShortcutRegs.some(reg => reg !== shortcutReg && !reg.removed &&
					reg.page === shortcutPage && [...reg.own.values()].includes(val)));
			const order = hasSurvivor ? Object.keys(currentMap) : prevShortcutOrder;
			order.forEach(key => {
				const val = currentMap[key] === ownShortcuts.get(key) ? resolvePrev(key, prevShortcuts.get(key)) : currentMap[key];
				if (val !== undefined) {
					restored[key] = val;
				}
			});
			Object.entries(currentMap).forEach(([key, val]) => {
				if (!(key in restored) && val !== ownShortcuts.get(key)) {
					restored[key] = val;
				}
			});
			g_shortcutObj[shortcutPage] = restored;
		}
		g_handler.removeByContainer(outer);
		outer.remove();
		const cleanupIdx = g_settingCleanups.indexOf(remove);
		if (cleanupIdx !== -1) {
			g_settingCleanups.splice(cleanupIdx, 1);
		}
	};
	g_settingCleanups.push(remove);
	return { id, select, getSelected: () => current, getSelectedInfo: selectedInfo, moveItem, moveRow, stepValue, refresh, remove };
};

/**
 * 設定の選択肢帯 (選択中の設定の選択肢を、チップまたはスライダーで横長の帯に表示する)
 * - スライダー型は横長のスライダー、それ以外は全選択肢のチップで表示する
 *   (譜面切り替えなどで選択肢数が変わり、スライダー型かどうかが変わった場合は表示形式も切り替える)
 * - 帯の配置 (反対段に重ねる、下部シート内、展開行など) は利用側が決め、帯自体は幅・位置・開閉・対象設定を受け取る
 * - 右端に閉じるボタンを置く。利用側のボタン (段切り替えなど) は extraButtons でその左に並べられる
 * - 閉じている間は、対象設定の要素 (markElement) に破線の枠を付けて示す
 *   (ON/OFF型はクリックで値が切り替わるため、開閉の案内titleは付けない)
 * - 開閉のショートカットは、非表示ボタン (${idPrefix}BandToggle) のクリックに割り当てる形で用意する
 *   (キーの登録自体は inheritSettingShortcuts の extra などで利用側が行う)
 * @param {HTMLDivElement} _parent 配置先
 * @param {object} [object]
 * @param {string} [object.idPrefix=`setting`] 部品IDの接頭辞 (帯は ${idPrefix}ChipBand、pickerは ${idPrefix}ChipPk、
 *   閉じるボタンは ${idPrefix}BandClose、開閉ボタンは ${idPrefix}BandToggle)
 * @param {string} [object.page] 呼び出し側の画面名 (ボタンのグループ名)
 * @param {number} [object.x=0] 帯の左位置
 * @param {number} [object.y=0] 帯の上位置 (setY で後から変えられる)
 * @param {number} [object.w] 帯の幅 (既定: g_btnWidth(3 / 4))
 * @param {number} [object.h=56] 帯の高さ
 * @param {boolean} [object.open=false] 最初から開いた状態にするか
 * @param {number} [object.closeW=64] 閉じるボタンの幅
 * @param {Array<{id: string, label: string, w: number, onClick: function}>} [object.extraButtons=[]]
 *   閉じるボタンの左に並べる利用側のボタン (段切り替えなど)。戻り値の extraButtons で要素を受け取り、表示名を更新できる
 * @param {function(string): (HTMLDivElement|null)} [object.markElement] 対象設定の要素を返す関数 (カードなど。閉じている間の印に使う)
 * @returns {{element: HTMLDivElement, extraButtons: Array<HTMLDivElement>, show: function, setOpen: function,
 *   toggle: function, isOpen: function, getCurrent: function, setY: function, refreshMark: function, remove: function}}
 */
const createSettingChoiceBand = (_parent, {
	idPrefix = `setting`, page, x = 0, y = 0, w = g_btnWidth(3 / 4), h = 56, open = false, closeW = 64,
	extraButtons = [], markElement = () => null, onChildActivate = () => { },
} = {}) => {
	const band = createEmptySprite(_parent, `${idPrefix}ChipBand`, { x, y, w, h, compact: true });
	Object.assign(band.style, {
		background: g_headerObj.baseBrightFlg ? `#f4f4f4` : `#101028`,
		borderRadius: `8px`, zIndex: `5`, overflowY: C_DIS_AUTO, overflowX: `hidden`, pointerEvents: C_DIS_AUTO,
	});
	// 右端のボタン群 (閉じるボタンと、利用側のボタン)。選択肢の幅はその分を引く
	const btnH = Math.max(24, h - 8);
	let extraRight = w - closeW - 4;
	const extraBtnEls = extraButtons.map(({ id, label, w: btnW, onClick }) => {
		extraRight -= 8 + btnW;
		const btn = createCss2Button(id, label, onClick, {
			x: extraRight, y: 4, w: btnW, h: btnH, siz: 12, groupName: page,
		}, g_cssObj.button_Default);
		band.appendChild(btn);
		return btn;
	});
	band.appendChild(createCss2Button(`${idPrefix}BandClose`, g_lblNameObj.tileBandClose, () => setOpen(false), {
		x: w - closeW - 4, y: 4, w: closeW, h: btnH, siz: 12, groupName: page,
	}, g_cssObj.button_Default));
	// 追加ボタンが2個以上の場合は、ボタン間の隙間 (8px) も確保幅に含める
	// (含めないと、追加ボタンの個数が増えるほど選択肢の右端がボタンに重なる)
	const extraW = extraButtons.reduce((sum, btn) => sum + btn.w, 0)
		+ Math.max(0, extraButtons.length - 1) * 8;

	let bandOpen = open;
	let current = ``;
	let picker = null;
	let disposed = false;
	let pickerSliderFlg = false;
	let markedEl = null;
	// 対象要素に付けた印・開閉案内titleを外す (titleは帯が付けたものだけを消す)
	const clearMark = () => {
		if (markedEl !== null) {
			markedEl.style.outline = ``;
			if (markedEl.title === g_lblNameObj.tileBandCloseHint
				|| markedEl.title === g_lblNameObj.tileBandOpenHint) {
				markedEl.title = ``;
			}
			markedEl = null;
		}
	};
	// 開閉の表示反映 (帯の表示・非表示と、対象要素の印・title)
	const refreshMark = () => {
		band.style.display = bandOpen ? `` : C_DIS_NONE;
		clearMark();
		const el = current === `` ? null : markElement(current);
		if (el !== null) {
			markedEl = el;
			if (!bandOpen) {
				// 閉じている間は破線の枠で示す (もう一度押すと開くことが分かるように)
				el.style.outline = `2px dashed currentColor`;
				el.style.outlineOffset = `-4px`;
			}
			if (!isToggleSetting(current)) {
				el.title = bandOpen ? g_lblNameObj.tileBandCloseHint : g_lblNameObj.tileBandOpenHint;
			}
		}
	};
	const setOpen = _open => {
		bandOpen = _open;
		if (!_open) {
			g_groupPickers.get(current)?.clearFocus();
		}
		refreshMark();
	};
	// 開閉のショートカット用 (帯が隠れている間も押せるよう、帯の外に置く)
	// グループ設定では、開いている帯へフォーカスを入れる (もう一度押すと閉じる)
	const toggleBtn = createCss2Button(`${idPrefix}BandToggle`, ``, () => {
		const groupPicker = g_settingDefs[current]?.children !== undefined ? g_groupPickers.get(current) : undefined;
		if (bandOpen && groupPicker !== undefined && groupPicker.getFocusedChild() === ``
			&& groupPicker.children.length > 0) {
			groupPicker.focusChild(0);
			return;
		}
		setOpen(!bandOpen);
		if (bandOpen) {
			groupPicker?.focusChild(0);
		}
	}, { x: 0, y: 0, w: 0, h: 0, groupName: page });
	_parent.appendChild(toggleBtn);
	// 対象設定のpickerを作る (スライダー型かどうかで表示形式を決める)
	const buildPicker = name => {
		pickerSliderFlg = isSliderSetting(name);
		// 選択肢の幅は帯の幅に合わせる (右端のボタン群の分は引く。スライダーも同じ幅にそろえる)
		const pickerW = w - 16 - extraW - closeW - 8;
		// グループ設定は、子設定のpickerを横並びで表示する
		// (子設定が多い場合は2段になるため、帯の高さも広げる)
		if (g_settingDefs[name]?.children !== undefined) {
			const groupH = g_settingDefs[name].children.length > 2 ? Math.max(h, 72) : h;
			band.style.height = wUnit(groupH);
			picker = createSettingGroupPicker(band, name, {
				id: `${idPrefix}ChipPk`, layout: `inline`, x: 8, y: 3, w: pickerW, h: groupH - 6, siz: 13, onChildActivate,
			});
			return;
		}
		band.style.height = wUnit(h);
		picker = createSettingPicker(band, name, pickerSliderFlg
			? { id: `${idPrefix}ChipPk`, pattern: `slider`, x: 8, y: Math.max(0, (h - 44) / 2), w: pickerW, maxW: pickerW, h: 44 }
			: { id: `${idPrefix}ChipPk`, pattern: `chips`, x: 8, y: 3, w: pickerW, maxW: pickerW, h: 24, siz: 13 });
	};
	// 対象設定の選択肢を表示する (同じ設定の場合は表示の更新だけ行う。
	// ただし譜面切り替えなどで選択肢数が変わり、スライダー型かどうかが変わった場合はpickerを作り直す)
	const show = name => {
		if (disposed) {
			return;
		}
		if (name === current && picker !== null) {
			if (pickerSliderFlg !== isSliderSetting(name)) {
				picker.remove();
				buildPicker(name);
			} else {
				picker.update();
			}
			refreshMark();
			return;
		}
		current = name;
		picker?.remove();
		picker = null;
		if (name !== ``) {
			buildPicker(name);
		}
		refreshMark();
	};
	// 譜面切り替えなどで対象設定の選択肢リストが変わった場合も、表示形式を追従させる
	// (picker自体は選択肢の変化で作り直すが、チップ／スライダーの別は帯が決めているため)
	const unsubscribe = onSettingChange(null, key => {
		if (current !== `` && (key === undefined || key === current || key === `${current}Type`
			|| (g_settingDefs[current]?.children ?? []).includes(key))) {
			show(current);
		}
	});
	const remove = () => {
		if (disposed) {
			return;
		}
		disposed = true;
		unsubscribe();
		picker?.remove();
		picker = null;
		clearMark();
		g_handler.removeByContainer(band);
		band.remove();
		// 開閉ボタンは帯の外にあるため、リスナーを個別に外す (外さないと画面を開くたびに残る)
		g_handler.removeByContainer(toggleBtn);
		toggleBtn.remove();
		const cleanupIdx = g_settingCleanups.indexOf(remove);
		if (cleanupIdx !== -1) {
			g_settingCleanups.splice(cleanupIdx, 1);
		}
	};
	g_settingCleanups.push(remove);
	refreshMark();
	return {
		element: band, extraButtons: extraBtnEls, show, setOpen,
		toggle: () => setOpen(!bandOpen), isOpen: () => bandOpen, getCurrent: () => current,
		setY: _y => { band.style.top = wUnit(_y); }, refreshMark, remove,
	};
};

/**
 * 設定の詳細ペイン (選択中設定の見出し・picker・詳細ヘルプ / Displayプレビュー・付随部品)
 * - 標準の部品を作成した後 (prepareSettingScreens の後) に呼ぶこと
 * - Gauge表・Excessive、JudgRange表、曲中変更、Appearanceの範囲スライダーは、対応する設定の表示中だけ移して表示する
 * - 付随ショートカット (E: Excessive、Y: 曲中変更) は、対応する設定の表示中だけ有効にする
 * @param {HTMLDivElement} _parent 配置先
 * @param {object} [object]
 * @param {string} [object.idPrefix=`settingDetail`] 部品IDの接頭辞
 * @param {HTMLDivElement} [object.host] 付随部品を戻す非表示領域 (prepareSettingScreens の host)
 * @param {string} [object.page] 呼び出し側の画面名 (ショートカット登録先)
 * @param {number} [object.x=0]
 * @param {number} [object.y=0]
 * @param {number} [object.w] 幅 (既定: g_btnWidth(3 / 4))
 * @param {number} [object.h=g_sHeight - 200] 高さ (付随部品で足りない分はスクロールする)
 * @param {boolean} [object.compact=false] 下部ストリップ向けに縦の間隔を詰めるか
 * @param {boolean} [object.toggleOnClick=false] Displayプレビューの要素を直接触って、対応する表示設定のON/OFFを切り替えられるようにするか
 * @param {boolean} [object.toggleHint=false] Displayプレビューで、クリックでON/OFFできる要素を破線枠と案内で示すか (toggleOnClick と合わせて有効化する)
 * @param {boolean} [object.showPicker=true] 詳細ペイン内にpickerを表示するか (falseの場合は、選択肢を別の場所に置く想定で、ヘルプ・プレビューに高さを回す)
 * @param {boolean} [object.helpPreviewSide=false] 詳細ヘルプのプレビューを、概要の右に高さいっぱいで大きく表示するか (横幅440px未満では従来の上下配置)。
 *   Gauge表・Excessive、JudgRange表も、概要の右に並べて表示する
 * @returns {{show: function(string): void, clear: function, getCurrent: function(): string}}
 */
const createSettingDetail = (_parent, {
	idPrefix = `settingDetail`, host, page = g_currentPage, x = 0, y = 0, w = g_btnWidth(3 / 4), h = g_sHeight - 200, compact = false, toggleOnClick = false, toggleHint = false, showPicker = true, helpPreviewSide = false,
} = {}) => {
	const panel = createEmptySprite(_parent, `${idPrefix}DetailPanel`, { x, y, w, h, overflowX: `hidden`, overflowY: C_DIS_AUTO, pointerEvents: C_DIS_AUTO });
	const heading = createDivCss2Label(`${idPrefix}Heading`, ``, { x: 0, y: 0, w: w - 40, h: compact ? 24 : 30, siz: compact ? 16 : 18, align: C_ALIGN_LEFT });
	const pickerArea = createEmptySprite(panel, `${idPrefix}PickerArea`, { x: 0, y: compact ? 26 : 36, w, h: 90 });
	// pickerを出さない場合は、見出しの直下からヘルプ・プレビューを始める
	const helpBaseY = showPicker ? (compact ? 72 : 90) : (compact ? 26 : 36);
	const helpArea = createEmptySprite(panel, `${idPrefix}HelpArea`, { x: 0, y: helpBaseY, w, h: Math.max(0, h - helpBaseY) });
	panel.appendChild(heading);
	// ゲージ詳細・Excessive (Gauge を選んだときだけ表示。表の幅は設定ボタンに合わせる)
	const gaugeParts = [`lblGauge2`, `lblExcessive`, `lnkExcessive`].map(id => document.getElementById(id)).filter(el => el !== null);
	gaugeParts.forEach(el => panel.appendChild(el));
	if (gaugeParts.length > 0) {
		Object.assign(gaugeParts[0].style, { left: wUnit(0), top: wUnit(helpBaseY), width: wUnit(w) });
	}
	gaugeParts.slice(1).forEach(el => Object.assign(el.style, { left: wUnit(0), top: wUnit(helpBaseY + 60) }));
	// 判定範囲詳細 (JudgRange を選んだときだけ表示)
	const judgRangePart = document.getElementById(`lblJudgRangeView`);
	if (judgRangePart !== null) {
		panel.appendChild(judgRangePart);
		Object.assign(judgRangePart.style, { left: wUnit(0), top: wUnit(helpBaseY), width: wUnit(w), fontSize: wUnit(Math.min(12, 12 * w / 405)) });
	}
	// 曲中変更 (Speed を選んだときだけ表示。タッチでも切り替えられるようにする)
	const speedChangeParts = [`lblSpeedChange`, `btnSpeedChange`].map(id => document.getElementById(id)).filter(el => el !== null);
	speedChangeParts.forEach(el => panel.appendChild(el));
	if (speedChangeParts.length === 2) {
		Object.assign(speedChangeParts[0].style, { left: wUnit(0), top: wUnit(helpBaseY - 4), width: wUnit(80) });
		Object.assign(speedChangeParts[1].style, { left: wUnit(84), top: wUnit(helpBaseY - 6), width: wUnit(50) });
	}
	let current = ``;
	let picker = null;
	let previewCleanup = null;
	// 子設定の説明 (tileのようにpickerを帯に出す画面で、フォーカス/ホバー中の子設定の意味を左下に出す)
	const childDesc = createDivCss2Label(`${idPrefix}ChildDesc`, ``, {
		x: 0, y: Math.max(0, h - 66), w: Math.min(300, Math.floor(w * 0.38)), h: 62, siz: 12, align: C_ALIGN_LEFT,
	});
	Object.assign(childDesc.style, {
		whiteSpace: `normal`, overflow: `hidden`, pointerEvents: `none`, display: C_DIS_NONE,
		padding: `4px 6px`, boxSizing: `border-box`, borderRadius: `0`,
		background: ``, border: `none`,
	});
	panel.appendChild(childDesc);
	const showChildDescription = child => {
		if (child === null || child === undefined || g_settingDefs[current]?.children === undefined) {
			childDesc.style.display = C_DIS_NONE;
			return;
		}
		const helpText = getGroupChildHelpText(child);
		childDesc.textContent = helpText === `` ? getSettingLabel(child) : `${getSettingLabel(child)}: ${helpText}`;
		childDesc.style.display = ``;
	};
	// Displayプレビューを詳細ヘルプの代わりに表示する設定 (Opacity, HitPosition, StepZone〜Score)
	const previewItems = [`opacity`, `hitPosition`, `d_displayGroup`, `d_stepzone`, `d_judgment`, `d_lifegauge`, `d_score`, `d_musicinfo`];
	const clear = () => {
		current = ``;
		childDesc.style.display = C_DIS_NONE;
		picker?.remove();
		picker = null;
		previewCleanup?.();
		previewCleanup = null;
		closeHelpPane();
		heading.textContent = ``;
		gaugeParts.forEach(el => el.style.visibility = `hidden`);
		if (judgRangePart !== null) judgRangePart.style.visibility = `hidden`;
		speedChangeParts.forEach(el => el.style.visibility = `hidden`);
		[`lblAppearancePos`, `lblAppearanceBar`, `lnkLockBtn`].forEach(id => {
			const el = document.getElementById(id);
			if (el !== null) {
				host?.appendChild(el);
				el.style.visibility = `hidden`;
			}
		});
		if (g_shortcutObj[page] !== undefined) {
			delete g_shortcutObj[page].KeyE;
			delete g_shortcutObj[page].KeyY;
		}
	};
	const show = name => {
		current = name;
		childDesc.style.display = C_DIS_NONE;
		// 付随設定のショートカットは、対応する設定の詳細を表示中だけ有効にする
		if (g_shortcutObj[page] !== undefined) {
			if (name === `gauge`) { g_shortcutObj[page].KeyE = { id: `lnkExcessive` }; } else { delete g_shortcutObj[page].KeyE; }
			if (name === `speed`) { g_shortcutObj[page].KeyY = { id: `btnSpeedChange` }; } else { delete g_shortcutObj[page].KeyY; }
		}
		picker?.remove();
		picker = null;
		previewCleanup?.();
		previewCleanup = null;
		closeHelpPane();
		heading.textContent = getSettingLabel(name);
		const groupChildren = g_settingDefs[name]?.children;
		picker = !showPicker ? null : groupChildren !== undefined
			? createSettingGroupPicker(pickerArea, name, { id: `${idPrefix}Pk`, layout: `rows`, x: 0, y: 0, w, h: 44 })
			: createSettingPicker(pickerArea, name, { id: `${idPrefix}Pk`, x: 0, y: 0, w, h: 44 });
		// グループ設定は子設定の分だけpickerが高くなるため、ヘルプの開始位置を下げる
		// (選択不可の子設定はpickerに出ないため、実際のpickerの高さで決める)
		const detailHelpBaseY = showPicker && groupChildren !== undefined
			? (compact ? 26 : 36) + (picker?.height ?? 0) + 6 : helpBaseY;
		const gaugeFlg = name === `gauge`;
		// Appearance の範囲スライダーとロックボタンは、選択中だけ詳細ペインへ移して表示する
		// (範囲指定のモード以外では、標準画面と同様にスライダーとロックボタンを出さない)
		const appearanceFlg = name === `appearance`;
		const rangeFlg = appearanceFlg && g_appearanceRanges.includes(g_stateObj.appearance);
		const appearanceParts = {
			lblAppearancePos: { left: 0, top: helpBaseY + 14, width: w - 50, visible: appearanceFlg },
			lblAppearanceBar: { left: 0, top: helpBaseY - 6, width: w - 50, visible: rangeFlg },
			lnkLockBtn: { left: w - 44, top: helpBaseY - 6, width: 40, visible: rangeFlg },
		};
		Object.entries(appearanceParts).forEach(([id, pos]) => {
			const el = document.getElementById(id);
			if (el === null) {
				return;
			}
			(appearanceFlg ? panel : host)?.appendChild(el);
			Object.assign(el.style, {
				left: wUnit(pos.left), top: wUnit(pos.top), width: wUnit(pos.width),
				visibility: pos.visible ? `visible` : `hidden`,
			});
		});
		gaugeParts.forEach(el => el.style.visibility = gaugeFlg ? `visible` : `hidden`);
		const judgRangeFlg = name === `judgRange`;
		if (judgRangePart !== null) judgRangePart.style.visibility = judgRangeFlg ? `visible` : `hidden`;
		const speedChangeFlg = name === `speed` && speedChangeParts.length === 2;
		speedChangeParts.forEach(el => el.style.visibility = speedChangeFlg ? `visible` : `hidden`);
		// Gauge・JudgRange は、プレビューの左右配置と同じく概要を左・表 (とExcessive) を右に並べる
		// (縦に積むと概要が下に押し出されて見づらいため。横幅440px未満では従来の上下配置)
		const attachedSideFlg = helpPreviewSide && w >= 440 && (gaugeFlg || judgRangeFlg);
		const bodyW = Math.floor(w * 0.36);
		const rightX = bodyW + 8;
		const rightW = w - rightX;
		if (gaugeParts.length > 0) {
			Object.assign(gaugeParts[0].style, attachedSideFlg
				? { left: wUnit(rightX), top: wUnit(helpBaseY), width: wUnit(rightW) }
				: { left: wUnit(0), top: wUnit(helpBaseY), width: wUnit(w) });
			gaugeParts.slice(1).forEach(el => Object.assign(el.style,
				{ left: wUnit(attachedSideFlg ? rightX : 0), top: wUnit(helpBaseY + 60) }));
		}
		if (judgRangePart !== null) {
			Object.assign(judgRangePart.style, attachedSideFlg
				? { left: wUnit(rightX), top: wUnit(helpBaseY), width: wUnit(rightW), fontSize: wUnit(Math.min(12, 12 * rightW / 405)) }
				: { left: wUnit(0), top: wUnit(helpBaseY), width: wUnit(w), fontSize: wUnit(Math.min(12, 12 * w / 405)) });
		}
		const helpY = detailHelpBaseY + (attachedSideFlg ? 0 : appearanceFlg ? 42 : gaugeFlg ? 90 : judgRangeFlg ? 76 : speedChangeFlg ? 26 : 0);
		helpArea.style.top = wUnit(helpY);
		helpArea.style.width = wUnit(attachedSideFlg ? bodyW : w);
		helpArea.style.height = wUnit(Math.max(60, h - helpY));
		if (previewItems.includes(name)) {
			// Opacity・HitPosition・StepZone〜Score は、詳細ヘルプの領域にDisplayプレビューを表示する
			// (設定変更に合わせて再描画され、判定キャラクタなどはドラッグで位置調整できる)
			// 横幅に余裕がある場合は、説明を左・プレビューを右に並べてプレビューを大きく見せる
			const sideFlg = helpPreviewSide && w >= 440;
			const descW = sideFlg ? Math.floor(w * 0.36) : w - 84;
			const desc = createDivCss2Label(`${idPrefix}PreviewDesc`, `${g_msgObj[name] ?? ``}`.split(`\n`)[0],
				{ x: 0, y: 0, w: descW, h: sideFlg ? Math.max(60, h - helpY) : 18, siz: 12, align: C_ALIGN_LEFT });
			Object.assign(desc.style, sideFlg
				? { whiteSpace: `normal`, overflow: `hidden`, pointerEvents: C_DIS_AUTO }
				: { whiteSpace: `nowrap`, overflow: `hidden`, textOverflow: `ellipsis`, pointerEvents: C_DIS_AUTO });
			// 1行に収まらない説明は、マウスオーバーで全文を表示する
			desc.title = `${g_msgObj[name] ?? ``}`;
			helpArea.appendChild(desc);
			const preview = createDisplayPreview(helpArea, sideFlg
				? { x: descW + 8, y: 0, w: w - descW - 8, h: Math.max(60, h - helpY), toggleOnClick, toggleHint }
				: { x: 0, y: 18, w, h: Math.max(60, h - helpY - 18), toggleOnClick, toggleHint });
			// ドラッグで調整した位置を初期状態に戻す (標準画面のResetボタンと同じ処理)
			const resetBtn = createCss2Button(`${idPrefix}PreviewReset`, `Reset`, () => {
				if (resetDisplayPreviewPositions()) {
					preview.refresh();
				}
			}, { x: sideFlg ? 0 : w - 80, y: sideFlg ? Math.max(60, h - helpY) - 24 : 2, w: 80, h: 20, siz: 11, groupName: page }, g_cssObj.button_Reset);
			helpArea.appendChild(resetBtn);
			previewCleanup = () => {
				preview.remove();
				desc.remove();
				g_handler.removeByContainer(resetBtn);
				resetBtn.remove();
			};
			return;
		}
		// Gauge は Excessive の説明も含めて表示する
		const helpKey = g_settingDefs[name]?.helpKey ?? name;
		const msg = gaugeFlg ? `${g_msgObj.gauge}\n\n[Excessive] ${g_msgObj.excessive}` : g_msgObj[helpKey];
		// プレビューがある場合は概要と現在値の説明だけを表示し、プレビュー・Canvas側を大きく見せる
		// 表を右に置く場合は、概要を左列の幅で表示し、選択肢行の名前と説明は縦に積む
		openHelpPane(helpArea, msg, helpKey, { x: 0, y: 0, w: attachedSideFlg ? bodyW : w, h: Math.max(60, h - helpY), chips: false, previewRate: 0.68, previewSide: helpPreviewSide, summary: groupChildren !== undefined ? true : `current`, stackedRows: attachedSideFlg, keepNames: gaugeFlg ? [`Excessive`] : [] });
	};
	return { show, clear, getCurrent: () => current, showChildDescription };
};

/**
 * 汎用設定
 * @param {HTMLDivElement} _obj 
 * @param {string} _settingName 
 * @param {string} [object.unitName=''] 設定名の単位
 * @param {number[]} [object.skipTerms] ボタンの設定スキップ間隔(デフォルト:[1(外側), 1(内側), 1(最内側)])
 * @param {boolean} [object.hiddenBtn=false] 隠しボタン(ショートカットキーのみ)の利用有無
 * @param {Function} [object.addRFunc] 右側のボタンを押したときの追加処理
 * @param {Function} [object.addLFunc] 左側のボタンを押したときの追加処理
 * @param {string} [object.settingLabel=_settingName] 設定名
 * @param {string} [object.displayName] 画面名
 * @param {string} [object.scLabel=''] ショートカットキーの表示名
 * @param {number} [object.roundNum=0] 設定スキップ間隔の丸め基準数
 * @param {number} [object.adjY=0] 設定ボタンのY座標位置
 * @param {Function} [object.isAvailable] 設定が使える状態かを返す処理 (使えない状態では、stepSetting / setSettingValue は値を変えない)
 */
const createGeneralSetting = (_obj, _settingName, { unitName = ``,
	skipTerms = fillArray(3, 1), hiddenBtn = false, addRFunc = () => { }, addLFunc = addRFunc,
	settingLabel = _settingName, displayName = g_currentPage, scLabel = ``, roundNum = 0, adjY = 0,
	isAvailable = () => true } = {}) => {

	const settingUpper = toCapitalize(_settingName);
	const linkId = `lnk${settingUpper}`;
	const initName = `${getStgDetailName(g_stateObj[_settingName])}${unitName}`;
	_obj.appendChild(createLblSetting(settingUpper, adjY, toCapitalize(settingLabel)));

	// 設定自体が使えない場合 (xxxUse: false) も同じボタン構成で表示し、ボタンはリングノートのみの譜面と同じ表現 (薄く表示・操作不可・aria-disabled) で無効にする
	const disabledFlg = g_headerObj[`${_settingName}Use`] !== undefined && !g_headerObj[`${_settingName}Use`];

	multiAppend(_obj,
		makeSettingLblCssButton(linkId, `${initName}${g_localStorage[_settingName] === g_stateObj[_settingName] ? ' *' : ''}`, 0,
			() => {
				setSetting(skipTerms[1], _settingName, { func: () => addRFunc(), unitName, roundNum });
			}, {
			cxtFunc: () => {
				setSetting(skipTerms[1] * (-1), _settingName, { func: () => addLFunc(), unitName, roundNum });
			}
		}),

		// 右回し・左回しボタン（外側）
		makeMiniCssButton(linkId, `R`, 0, () =>
			setSetting(skipTerms[0], _settingName, { func: () => addRFunc(), unitName, roundNum })),
		makeMiniCssButton(linkId, `L`, 0, () =>
			setSetting(skipTerms[0] * (-1), _settingName, { func: () => addLFunc(), unitName, roundNum })),
	);

	// 右回し・左回しボタン（内側）
	if (skipTerms[1] > 1) {
		multiAppend(_obj,
			makeMiniCssButton(linkId, `RR`, 0, () =>
				setSetting(skipTerms[1], _settingName, { func: () => addRFunc(), unitName, roundNum })),
			makeMiniCssButton(linkId, `LL`, 0, () =>
				setSetting(skipTerms[1] * (-1), _settingName, { func: () => addLFunc(), unitName, roundNum })),
		);
	}

	// 右回し・左回しボタン（最内側）
	if (skipTerms[2] > 1) {
		multiAppend(_obj,
			makeMiniCssButton(linkId, `RRR`, 0, () =>
				setSetting(skipTerms[2], _settingName, { func: () => addRFunc(), unitName, roundNum })
				, { dw: -g_limitObj.setMiniWidth / 2 }),
			makeMiniCssButton(linkId, `LLL`, 0, () =>
				setSetting(skipTerms[2] * (-1), _settingName, { func: () => addLFunc(), unitName, roundNum })
				, { dw: -g_limitObj.setMiniWidth / 2 }),
		);
	}

	// 右回し・左回しボタン（不可視）
	if (hiddenBtn) {
		multiAppend(_obj,
			makeMiniCssButton(linkId, `HR`, 0, () =>
				setSetting(1, _settingName, { func: () => addRFunc(), unitName, roundNum }), { visibility: `hidden` }),
			makeMiniCssButton(linkId, `HL`, 0, () =>
				setSetting(-1, _settingName, { func: () => addLFunc(), unitName, roundNum }), { visibility: `hidden` }),
		);
	}

	// ショートカットキー表示
	createScText(_obj, settingUpper, { displayName: displayName, dfLabel: scLabel });

	// 設定の定義を登録 (スキンなどが、ボタンを介さずに値の変更・取得を行うため)
	g_settingDefs[_settingName] = {
		name: _settingName, page: displayName, linkId, unitName, skipTerms, isAvailable,
		// 値を前後に動かす処理 (各ボタンと同じ処理)
		change: (_dir, _level) => setSetting(skipTerms[_level] * _dir, _settingName,
			{ func: () => (_dir > 0 ? addRFunc : addLFunc)(), unitName, roundNum }),
		// 設定リストの指定した番号の値にする処理
		set: _num => applySettingNum(_settingName, _num, { func: () => addRFunc(), unitName }),
	};

	// 設定自体が使えない場合。有効な項目は何もしない (ボタンは createCss2Button による初期待機の状態をそのまま使う)
	if (disabledFlg) {
		setSettingDisabled(_settingName, true);
	}
};

/**
 * 設定項目 (createGeneralSetting で作成した一式) の有効・無効の切替
 * - ボタンは薄く表示して操作不可 (aria-disabled)、設定名ラベルは灰色、ショートカットキー表示は非表示にする
 * - 設定自体が使えない場合 (xxxUse: false)、リングのみの譜面など、譜面ごとに設定項目の有効・無効を切り替える場合は
 *   いずれもこの関数を使う
 * - 無効にする理由(reason)ごとに状態を持つため、他の理由の無効化とは干渉しない
 *   (すべての理由が解除されたときだけ、有効の表示に戻る)
 * @param {string} _settingName 設定名 (motion, hitPosition など)
 * @param {boolean} _disabled
 * @param {string} [object.reason=`use`] 無効にする理由。`use`: 設定自体が使えない (xxxUse: false)、`ring`: リングのみの譜面、`noRing`: リングノートが無い譜面
 */
const setSettingDisabled = (_settingName, _disabled, { reason = `use` } = {}) => {
	const settingUpper = toCapitalize(_settingName);

	// サブ設定 (xxxType) の利用可否は xxxTypeUse で別に決まるため、xxxUse=false (理由: use) では対象にしない
	const typeFlg = reason !== `use`;

	[``, `R`, `L`, `RR`, `LL`, `RRR`, `LLL`, `HR`, `HL`, ...(typeFlg ? [`Type`] : [])].forEach(suffix =>
		setButtonDisabled(document.getElementById(`lnk${settingUpper}${suffix}`), _disabled, { reason }));

	// 設定名ラベル (灰色)
	const lbl = document.getElementById(`lbl${settingUpper}`);
	if (lbl !== null) {
		lbl.classList.toggle(g_cssObj.settings_Disabled, updateDisabledReasons(lbl, _disabled, reason));
	}

	// ショートカットキー表示 (非表示)。サブ設定 (xxxType) のショートカットキーも対象
	[settingUpper, ...(typeFlg ? [`${settingUpper}Type`] : [])].forEach(name => {
		const sc = document.getElementById(`sc${name}`);
		if (sc !== null) {
			sc.style.display = updateDisabledReasons(sc, _disabled, reason) ? C_DIS_NONE : ``;
		}
	});
	notifySettingChange(_settingName);
	if (typeFlg && document.getElementById(`lnk${settingUpper}Type`) !== null) {
		notifySettingChange(`${_settingName}Type`);
	}
};

/**
 * 設定画面用ラベルの作成
 * @param {string} _settingName 
 * @param {number} _adjY 
 * @param {string} _settingLabel 
 * @returns {HTMLDivElement}
 */
const createLblSetting = (_settingName, _adjY = 0, _settingLabel = _settingName) => {
	const lbl = createDivCss2Label(`lbl${_settingName}`, g_lblNameObj[_settingLabel], {
		x: -5, y: _adjY, w: 110, pointerEvents: C_DIS_AUTO,
	}, `settings_${_settingName}`);
	const msgKey = `${_settingName.charAt(0).toLowerCase()}${_settingName.slice(1)}`;
	attachHelp(lbl, g_msgObj[msgKey], { title: g_lblNameObj[_settingLabel], stateKey: msgKey });
	return lbl;
};

/**
 * 要素にヘルプを付与する
 * - 短文: 従来どおり title のみ
 * - 長文: title は1行目のみ。クリックで全文オーバーレイを表示
 * @param {HTMLElement} _elem
 * @param {string} _msg g_msgObj の文字列(文面はユーザが上書き可能なため、構造は仮定しない)
 * @param {string} [object.title=''] オーバーレイの見出し
 * @param {string} [object.stateKey=''] 現在値の突き合わせ先 (g_stateObj のキー)
 */
const attachHelp = (_elem, _msg, { title = ``, stateKey = `` } = {}) => {
	if (!hasVal(_msg)) return;
	const longFlg = isLongHelp(_msg);
	if (!longFlg && g_helpPreviewDefs[stateKey] === undefined) {
		_elem.title = _msg;
		return;
	}
	_elem.title = longFlg ? `${_msg.split(/\r?\n/)[0]} …` : _msg;
	_elem.style.cursor = `help`;
	g_handler.addListener(_elem, `click`, () => openHelpOverlay(title, _msg, stateKey));
};

/**
 * ヘルプ文面を行ごとに分解する
 * `[名前] 説明` 形式の行は選択肢行、それ以外は通常の文として扱う
 * @param {string} _msg
 * @returns {{ name?: string, desc?: string, text?: string }[]}
 */
const parseHelpLines = _msg => _msg.split(/\r?\n/).map(line => {
	const m = line.match(/^\[(.+?)\]\s*(.*)$/);
	return m ? { name: m[1], desc: m[2] } : { text: line };
});

/**
 * 詳細ヘルプの説明文と照合するための、設定の現在値・選択肢の名前を取得する
 * - 説明文の [名前] は、値そのもの、または表示名 (getStgDetailName) のどちらでも指定できる
 * - Typeがある設定は、Typeの値・選択肢も含める
 * @param {string} _stateKey g_stateObj のキー
 * @returns {{ sub: string, subList: string[], currentVals: string[], currentNames: string[], optNames: Map }}
 */
const getHelpValueNames = _stateKey => {
	// グループ設定は、組み合わせ名と、有効な子設定の表示名を現在値として扱う
	const groupDef = Object.values(g_settingDefs).find(def => def.children !== undefined
		&& (def.helpKey ?? def.name) === _stateKey);
	if (groupDef !== undefined) {
		const currentVals = [groupDef.value()];
		const currentNames = [...currentVals,
			...groupDef.children.filter(child => g_stateObj[child] === C_FLG_ON)
				.map(child => g_lblNameObj[`d_${toCapitalize(child.slice(2))}`] ?? getSettingLabel(child))];
		const optNames = new Map([
			...(groupDef.list?.() ?? []).map(val => [val, [val, getStgDetailName(val)]]),
			...groupDef.children.map(child => {
				const label = g_lblNameObj[`d_${toCapitalize(child.slice(2))}`] ?? getSettingLabel(child);
				return [label, [label]];
			}),
		]);
		return { sub: undefined, subList: [], currentVals, currentNames, optNames };
	}
	const sub = g_helpPreviewDefs[_stateKey]?.sub || (_stateKey + `Type`);
	const subList = sub !== undefined ? (g_settings[`${sub}s`] ?? []) : [];
	const currentVals = [g_stateObj[_stateKey], ...(subList.length > 0 ? [g_stateObj[sub]] : [])];
	const currentNames = currentVals.flatMap(val => [val, getStgDetailName(val)]);
	const optNames = new Map([...(g_settings[`${_stateKey}s`] ?? []), ...subList]
		.map(val => [val, [val, getStgDetailName(val)]]));
	return { sub, subList, currentVals, currentNames, optNames };
};

/**
 * 詳細ヘルプのうち、概要と現在値の説明だけを取得する (詳細ヘルプを開かずに、1行説明などを表示するため)
 * @param {string} _msgKey g_msgObj のキー (詳細ヘルプの設定キー)
 * @param {string} [_stateKey=_msgKey] g_stateObj のキー
 * @returns {{ summary: string[], current: { name: string, desc: string }[] }}
 *   summary: 概要 (選択肢ごとの説明を除いた行)、current: 現在値の説明 (Typeがある設定は本体・Typeの順)
 */
const getHelpCurrentLine = (_msgKey, _stateKey = _msgKey) => {
	const { sub, subList, currentNames } = getHelpValueNames(_stateKey);
	const helpMsg = [g_msgObj[_msgKey], ...(subList.length > 0 ? [g_msgObj[sub]] : [])].filter(hasVal).join(`\n\n`);
	const lines = parseHelpLines(helpMsg);
	return {
		summary: lines.filter(line => line.name === undefined && line.text !== ``).map(line => line.text),
		// Fast/Slow のように区切り文字を含む選択肢名があるため、名前全体でも照合する
		current: lines.filter(line => line.name !== undefined &&
			[line.name, ...line.name.split(`/`).map(name => name.trim())]
				.some(name => currentNames.includes(name))).map(line => ({ name: line.name, desc: line.desc })),
	};
};

/**
 * 詳細ヘルプの本文 (説明文) を作成し、現在値の行を強調する
 * - 現在値は g_currentPage を参照して取得するため、オーバーレイ表示用に画面名を切り替える前に呼ぶこと
 * @param {HTMLDivElement} _body 本文の表示先 (スクロール可能な領域)
 * @param {string} _msg g_msgObj の文字列
 * @param {string} _stateKey g_stateObj のキー
 * @param {object} [_opt] 表示オプション
 * @param {boolean} [_opt.stackedRows=false] 選択肢行の名前と説明を縦に積むか
 *   (概要を左・プレビューを右に並べる狭い本文では、名前列10emで説明が数文字幅に潰れるため)
 * @param {string[]} [_opt.keepNames] 選択肢の絞り込み (hideOptionRows) でも隠さない説明行の名前
 *   (Gauge の [Excessive] のように、選択肢ではない付随設定の説明に使う)
 * @returns {{ markHelpRows: Function, markCurrentRows: Function, hideOptionRows: Function }}
 *   選択行・現在値の強調を更新する処理、選択肢ごとの説明行 ([名前] 説明) を隠す処理
 */
const makeHelpBody = (_body, _msg, _stateKey, { stackedRows = false, keepNames = [] } = {}) => {
	const { sub, subList, currentVals, optNames } = getHelpValueNames(_stateKey);

	// Typeがある設定は、本体の説明文の後にTypeの説明文を続ける
	const helpMsg = [_msg, ...(subList.length > 0 ? [g_msgObj[sub]] : [])].filter(hasVal).join(`\n\n`);
	const rowElms = [];
	const bright = g_headerObj.baseBrightFlg;

	parseHelpLines(helpMsg).forEach(line => {
		const row = document.createElement(`div`);
		Object.assign(row.style, {
			fontFamily: getBasicFont(), fontSize: wUnit(14), lineHeight: `1.1`, textAlign: `left`,
			whiteSpace: `normal`, wordBreak: `break-word`, padding: `2px 6px`,
			color: bright ? `#222222` : `#eeeeee`,
		});
		if (line.name === undefined) {
			row.textContent = line.text;
			if (line.text === ``) row.style.height = `0.8em`;
		} else {
			// Fast/Slow のように区切り文字を含む選択肢名があるため、名前全体も候補に入れる
			const nameList = [...new Set([line.name, ...line.name.split(`/`).map(name => name.trim())])];
			const nameElm = document.createElement(`span`);
			const descElm = document.createElement(`span`);
			nameElm.textContent = `[${line.name}]`;
			nameElm.style.fontWeight = `bold`;
			descElm.textContent = line.desc;
			Object.assign(row.style, stackedRows ? {
				display: `grid`, gridTemplateColumns: `1fr`,
				borderLeft: `3px solid transparent`,
			} : {
				display: `grid`, gridTemplateColumns: `10em 1fr`, columnGap: `0.8em`,
				borderLeft: `3px solid transparent`,
			});
			row.append(nameElm, descElm);
			rowElms.push({ nameList, row });
		}
		_body.appendChild(row);
	});

	// 説明文の選択行 (背景) をプレビューのカーソルに追従させる
	const markHelpRows = (_vals, _focus = 0) => {
		const names = _vals.flatMap(val => optNames.get(val) ?? [val]);
		const focusNames = optNames.get(_vals[_focus]) ?? [_vals[_focus]];
		rowElms.forEach(({ nameList, row }) => {
			const on = nameList.some(name => names.includes(name));
			row.style.background = on ? `rgba(80,140,255,0.25)` : ``;
			// 隠している行は offsetTop が 0 になるため、スクロール位置の調整から除く
			if (row.style.display !== `none` && nameList.some(name => focusNames.includes(name))) {
				// 本文がスクロールする場合は、選択行が見える位置へ寄せる
				const [top, bottom] = [row.offsetTop, row.offsetTop + row.offsetHeight];
				if (top < _body.scrollTop) {
					_body.scrollTop = top;
				} else if (bottom > _body.scrollTop + _body.clientHeight) {
					_body.scrollTop = bottom - _body.clientHeight;
				}
			}
		});
	};
	const markCurrentRows = () => {
		const { currentNames } = getHelpValueNames(_stateKey);
		rowElms.forEach(({ nameList, row }) => {
			row.style.borderLeftColor = nameList.some(name => currentNames.includes(name)) ? `#66aaff` : `transparent`;
		});
	};
	markCurrentRows();
	markHelpRows(currentVals);

	// summary: true は概要のみ (説明行を全て隠す)、false は選択肢にある説明だけ、
	// 'current' は概要と現在値の説明だけを表示する
	const hideOptionRows = (_summary = true) => {
		const names = new Set([...optNames.values()].flat().map(String));
		// ラベル置換が無効でも、ヘルプ本文の表示名 (360° など) を選択肢として認識する
		[...optNames.keys()].forEach(val => {
			if (g_lblNameObj[`u_${val}`] !== undefined) names.add(g_lblNameObj[`u_${val}`]);
		});
		// Display設定のON/OFFはg_settingsの拡張リストには含まれない
		if (g_displayHelpDefs[_stateKey] !== undefined) {
			[C_FLG_ON, C_FLG_OFF].forEach(val => {
				names.add(val);
				names.add(getStgDetailName(val));
			});
		}
		const { currentNames } = getHelpValueNames(_stateKey);
		[...optNames.keys()].forEach(val => {
			if (currentNames.includes(val) && g_lblNameObj[`u_${val}`] !== undefined) currentNames.push(g_lblNameObj[`u_${val}`]);
		});
		rowElms.forEach(({ nameList, row }) => {
			if (nameList.some(name => keepNames.includes(name))) return;
			if (_summary === true
				|| (_summary === `current` ? !nameList.some(name => currentNames.includes(name))
					: !nameList.some(name => names.has(name)))) row.style.display = `none`;
		});
		// 全行表示の状態で現在行へ寄せたスクロール位置が残らないよう、先頭へ戻す
		_body.scrollTop = 0;
	};

	return { markHelpRows, markCurrentRows, hideOptionRows };
};

/**
 * 詳細ヘルプ内プレビューを持つ設定かどうか
 * @param {string} _key g_stateObj のキー
 * @returns {boolean}
 */
const hasHelpPreview = _key => g_helpPreviewDefs[_key] !== undefined || g_displayHelpDefs[_key] !== undefined;

/**
 * 設定に応じた詳細ヘルプ内プレビューを作成する
 * @param {HTMLDivElement} _parent プレビューの親要素
 * @param {string} _key g_stateObj のキー
 * @param {number} _top 配置Y座標
 * @param {number} _height 領域の高さ
 * @param {object} [_area] 配置領域 ({ x, w })。省略時は画面幅から左右30pxを除いた領域
 * @returns {boolean} プレビューを描画したかどうか
 */
const makeHelpPreviewArea = (_parent, _key, _top, _height, _area) => {
	if (g_displayHelpDefs[_key] !== undefined) {
		return makeDisplayHelpPreview(_parent, _key, _top, _height, _area);
	} else if (g_helpPreviewDefs[_key]?.ring) {
		return makeRingHelpPreview(_parent, _key, _top, _height, _area);
	}
	return makeHelpPreview(_parent, _key, _top, _height, _area);
};

/**
 * 詳細ヘルプのオーバーレイを開く
 * @param {string} _title
 * @param {string} _msg
 * @param {string} _stateKey
 */
const openHelpOverlay = (_title, _msg, _stateKey) => {
	const divRoot = document.getElementById(`divRoot`);
	if (!divRoot || document.getElementById(`helpOverlay`) !== null) return;
	if (![`option`, `exSetting`, `settingsDisplay`].includes(g_currentPage)) return;

	removeHelpPane();

	const bright = g_headerObj.baseBrightFlg;
	const overlay = createEmptySprite(divRoot, `helpOverlay`, {
		w: g_sWidth, h: g_sHeight, background: bright ? `#eeeeeeee` : `#111111ee`, pointerEvents: C_DIS_AUTO,
	});
	// オーバーレイ自身(背景)をクリックしたときだけ閉じる。子要素(隠しボタン等)のクリックは対象外
	g_handler.addListener(overlay, `click`, evt => {
		if (evt.target === overlay) {
			closeHelpOverlay();
		}
	});

	// プレビューがある設定は、本文の下にプレビュー領域を確保する
	// グループ設定は2×2パネルになるため、本文よりプレビューを大きく取る
	const groupFlg = g_settingDefs[g_displayHelpDefs[_stateKey]?.setting]?.children !== undefined;
	const previewH = hasHelpPreview(_stateKey)
		? Math.round(g_sHeight * (groupFlg ? 0.6 : g_limitObj.helpPreviewRate)) : 0;

	// 本文(スクロール可)。本文内のクリックでは閉じない
	const body = createEmptySprite(overlay, `helpBody`, {
		x: g_btnX() + 30, y: 60, w: g_btnWidth() - 60, h: g_sHeight - 90 - (previewH > 0 ? previewH + 10 : 0),
		overflowY: `auto`, pointerEvents: C_DIS_AUTO,
	});
	g_handler.addListener(body, `click`, evt => evt.stopPropagation());

	const { markHelpRows, markCurrentRows, hideOptionRows } = makeHelpBody(body, _msg, _stateKey);
	hideOptionRows(false);
	g_helpSelectHook = (_vals, _focus) => { markHelpRows(_vals, _focus); markCurrentRows(); };

	// 現在値の取得が済んだため、画面名を切り替える
	g_helpPrevPage = g_currentPage;
	g_currentPage = `helpOverlay`;

	// 上下キー: プレビューの選択肢移動、または本文のスクロール
	// (プレビューが描画できなかった場合は、本文のスクロールに切り替える)
	let previewDrawn = previewH > 0;
	const moveHelp = _dir => {
		if (previewDrawn) {
			g_helpPreviewMove(_dir);
		} else {
			body.scrollTop += _dir * 32;
		}
	};

	multiAppend(overlay,
		createDivCss2Label(`lblHelpTitle`, `${g_emojiObj[_title] || ''} ` + _title, { x: 0, y: 15, w: g_sWidth, h: 30, siz: 20 }),
		createCss2Button(`btnHelpClose`, g_lblNameObj.b_back, () => true, {
			x: g_btnX() + 30, y: 15, w: 100, h: 30, siz: 14, resetFunc: () => closeHelpOverlay(),
		}, g_cssObj.button_Back),

		// 選択肢の前後移動 (ショートカットキー専用の隠しボタン)
		createCss2Button(`btnHelpPrev`, ``, () => true, {
			x: 0, y: 0, w: 0, h: 0, opacity: 0, resetFunc: () => moveHelp(-1),
		}, g_cssObj.button_Mini),
		createCss2Button(`btnHelpNext`, ``, () => true, {
			x: 0, y: 0, w: 0, h: 0, opacity: 0, resetFunc: () => moveHelp(1),
		}, g_cssObj.button_Mini),

		// 操作対象の列の切り替え (本体 / Type)
		createCss2Button(`btnHelpLeft`, ``, () => true, {
			x: 0, y: 0, w: 0, h: 0, opacity: 0, resetFunc: () => g_helpPreviewColumn(-1),
		}, g_cssObj.button_Mini),
		createCss2Button(`btnHelpRight`, ``, () => true, {
			x: 0, y: 0, w: 0, h: 0, opacity: 0, resetFunc: () => g_helpPreviewColumn(1),
		}, g_cssObj.button_Mini),
	);
	createScText(btnHelpClose, `HelpClose`, { displayName: `helpOverlay`, targetLabel: `btnHelpClose`, x: -5 });
	if (previewH > 0 && !makeHelpPreviewArea(overlay, _stateKey, g_sHeight - 30 - previewH, previewH, { applySpeed: true })) {
		// プレビューが描画されなかった場合は、確保していた領域を本文に明け渡す
		previewDrawn = false;
		body.style.height = wUnit(g_sHeight - 90);
	}
	// ユーザカスタムイベント(ヘルプ表示)
	safeExecuteCustomHooks(`g_customJsObj.helpOverlay`, g_customJsObj.helpOverlay);

	setShortcutEvent(g_currentPage, () => true, { displayFlg: false });
};

/**
 * 詳細ヘルプのオーバーレイを閉じ、元の画面のショートカットを復帰する
 */
const closeHelpOverlay = () => {
	const overlay = document.getElementById(`helpOverlay`);
	if (overlay === null) return;
	g_helpPreviewStop();
	g_helpSelectHook = _val => true;
	deleteChildspriteAll(`helpOverlay`);
	overlay.remove();
	g_currentPage = g_helpPrevPage;
	setShortcutEvent(g_currentPage, () => true, {
		displayFlg: false, dfEvtFlg: g_currentPage !== `settingsDisplay`,
	});

	// 埋め込み表示していた詳細ヘルプを復元する (画面が切り替わっていた場合は破棄)
	if (g_helpPane !== null) {
		if (g_helpPane.parent.isConnected) {
			renderHelpPane();
		} else {
			g_helpPane = null;
		}
	}
};

/**
 * 埋め込み表示中の詳細ヘルプの設定 (オーバーレイを開く間は一時的に外し、閉じたときに復元する)
 * - rendered: 画面上に作成済みかどうか
 * - stop: 作成したプレビューの停止処理 (親要素が外れた後でも、自分のプレビューだけを止めるために保持)
 * @type {{ parent: HTMLElement, msg: string, stateKey: string, area: object, summary: boolean|string, preview: object, rendered: boolean, stop: Function }|null}
 */
let g_helpPane = null;

/** 埋め込み表示のプレビュー自身が設定を変更している間は true (再作成させないため) */
let g_helpPaneLock = false;

/**
 * 埋め込み表示のプレビュー自身による設定変更を行う (その間は、埋め込み表示を作り直さない)
 * @param {Function} _func 設定を変更する処理
 * @returns {*} _func の戻り値
 */
const withHelpPaneLock = _func => {
	g_helpPaneLock = true;
	try {
		return _func();
	} finally {
		g_helpPaneLock = false;
	}
};

/**
 * 詳細ヘルプを、指定した領域に埋め込んで表示する (オーバーレイと異なり、画面の操作は継続できる)
 * - 本文と、設定によってはプレビューを表示する。見出しや閉じるボタンは表示しない
 * - 表示済みの場合は、内容を差し替える
 * - 設定が変更されたときは、自動的に内容を作り直す (refreshHelpPane)
 * - summary: true の場合は概要とプレビューだけ、'current' の場合は概要・現在値の説明とプレビューだけ、
 *   false の場合は選択肢にある説明だけを表示する
 * @param {HTMLElement} _parent 表示先の親要素
 * @param {string} _msg g_msgObj の文字列
 * @param {string} _stateKey g_stateObj のキー
 * @param {object} _area 表示領域
 * @param {number} _area.x 配置X座標
 * @param {number} _area.y 配置Y座標
 * @param {number} _area.w 幅
 * @param {number} _area.h 高さ (プレビューがある設定は、この高さの helpPreviewRate 分をプレビューに使用)
 * @param {boolean|string} [_area.summary=true] true: 概要のみ表示 / 'current': 概要と現在値の説明だけを表示 /
 *   false: 選択肢にある説明だけを表示 (プレビューがある場合、または stackedRows 指定時に絞る。それ以外は全て表示)
 * @param {boolean} [_area.apply=true] プレビューの選択を、実際の設定 (g_stateObj) へ反映するか。
 *   反映する場合、プレビューの自動切替は行わず、設定が使えない場合 (xxxUse: false など) は選択できない。
 *   設定画面に対象の設定がない場合は、反映せず従来どおり (自動切替あり) の表示になる
 * @param {boolean} [_area.chips=true] プレビューの選択肢ボタンを表示するか (Speedの加減速・リング設定・Display設定を含む。
 *   設定側にボタンがある場合に、プレビューを大きく表示したいときは false)
 * @param {number} [_area.previewRate=g_limitObj.helpPreviewRate] 領域の高さのうち、プレビューに使う割合
 * @param {boolean} [_area.previewSide=false] 概要を左・プレビューを右に並べ、プレビューを高さいっぱいで大きく表示するか
 *   (横幅440px未満では従来の上下配置。previewRate は使わない)
 * @param {boolean} [_area.stackedRows=false] 選択肢行の名前と説明を縦に積むか (概要を狭い列に表示する場合)
 * @param {string[]} [_area.keepNames] 選択肢の絞り込みでも隠さない説明行の名前 (付随設定の説明など)
 */
const openHelpPane = (_parent, _msg, _stateKey, {
	x = 0, y = 0, w = g_sWidth, h = g_sHeight, summary = true, apply = true, chips = true, previewRate = g_limitObj.helpPreviewRate, previewSide = false, stackedRows = false, keepNames = [],
} = {}) => {
	closeHelpPane();
	if (_parent === null || !hasVal(_msg)) return;
	g_helpPane = { parent: _parent, msg: _msg, stateKey: _stateKey, area: { x, y, w, h }, summary, stackedRows, keepNames, preview: { apply, chips, rate: previewRate, side: previewSide }, rendered: false, stop: () => true };

	// オーバーレイ表示中は、ID重複とプレビュー停止処理の競合を避けるため、作成を保留する
	// (オーバーレイを閉じたときに、closeHelpOverlay が作成する)
	if (document.getElementById(`helpOverlay`) === null) {
		renderHelpPane();
	}
};

/**
 * 埋め込み表示の詳細ヘルプを作成する (g_helpPane の内容で作成)
 */
const renderHelpPane = () => {
	const { parent, msg, stateKey, area: { x, y, w, h }, summary, stackedRows, keepNames, preview } = g_helpPane;
	// 横幅に余裕がある場合は、Displayプレビューと同様に概要を左・プレビューを右に並べて大きく見せる
	const sideFlg = preview.side && w >= 440 && hasHelpPreview(stateKey);
	const previewH = hasHelpPreview(stateKey) ? (sideFlg ? h : Math.round(h * preview.rate)) : 0;
	const bodyW = sideFlg ? Math.floor(w * 0.36) : w;

	const root = createEmptySprite(parent, `helpPane`, { x, y, w, h });
	const body = createEmptySprite(root, `helpPaneBody`, {
		x: 0, y: 0, w: bodyW, h: sideFlg ? h : h - (previewH > 0 ? previewH + 10 : 0), overflowY: `auto`, pointerEvents: C_DIS_AUTO,
	});
	const { markHelpRows, markCurrentRows, hideOptionRows } = makeHelpBody(body, msg, stateKey, { stackedRows: sideFlg || stackedRows, keepNames });
	g_helpPane.markCurrentRows = markCurrentRows;
	g_helpSelectHook = markHelpRows;
	g_helpPane.rendered = true;

	if (previewH > 0) {
		// プレビューを描画できない場合も、summary の指定どおりに説明行を絞る
		// (領域不足でプレビューが出ないときに、説明文だけが全て表示される形にしないため)
		hideOptionRows(summary);
		// 静止プレビューは停止処理を設定しないため、他のプレビューの停止処理を保持しないよう初期化しておく
		g_helpPreviewStop = () => true;
		// 埋め込み表示は設定側のボタンと並ぶため、Displayプレビューの選択肢は設定リストの順 (OFF, ON, ...) に合わせる
		// (オーバーレイは説明文の順 (ON, OFF, ...) のまま)
		const previewArea = sideFlg
			? { x: bodyW + 8, w: w - bodyW - 8, apply: preview.apply, chips: preview.chips, optionOrder: `setting` }
			: { x: 0, w, apply: preview.apply, chips: preview.chips, optionOrder: `setting` };
		if (makeHelpPreviewArea(root, stateKey, sideFlg ? 0 : h - previewH, previewH, previewArea)) {
			g_helpPane.stop = g_helpPreviewStop;
		} else {
			// プレビューが描画されなかった場合は、本文に領域を明け渡す
			body.style.width = wUnit(w);
			body.style.height = wUnit(h);
		}
	} else if (stackedRows) {
		// 表などを右に置く狭い左列では、プレビューが無くても概要と現在値の説明だけを表示する
		hideOptionRows(summary);
	}
};

/**
 * 埋め込み表示の詳細ヘルプを画面から外す (設定は保持し、オーバーレイを閉じたときに復元する)
 * - 親要素が既に外れていても、自分のプレビューは確実に止める
 * - オーバーレイ表示中 (外している間) は何もしない。オーバーレイ側のプレビューを止めないため
 */
const removeHelpPane = () => {
	if (g_helpPane === null || !g_helpPane.rendered) return;
	g_helpPane.stop();
	g_helpPane.stop = () => true;
	g_helpPane.rendered = false;
	delete g_helpPane.markCurrentRows;
	g_helpSelectHook = _val => true;

	const root = document.getElementById(`helpPane`);
	if (root !== null) {
		deleteChildspriteAll(`helpPane`);
		root.remove();
	}
};

/**
 * 埋め込み表示の詳細ヘルプを閉じる
 */
const closeHelpPane = () => {
	removeHelpPane();
	g_helpPane = null;
};

/**
 * 設定が変更されたときに、埋め込み表示の詳細ヘルプを作り直す
 * - 表示中の設定 (またはそのType) が変更された場合のみ作り直す。_key を省略した場合は常に作り直す
 * - プレビュー自身による変更 (g_helpPaneLock) では現在値の強調のみ更新する。オーバーレイ表示中は何もしない
 * @param {string} _key 変更された設定のキー (g_stateObj のキー)
 */
const refreshHelpPane = _key => {
	if (g_helpPane === null || !g_helpPane.rendered) return;
	if (!g_helpPane.parent.isConnected) {
		if (g_helpPaneLock) return;
		// 親要素が外れている場合は、外れた要素へ描画しないよう破棄する (プレビューも停止)
		closeHelpPane();
		return;
	}
	const { stateKey } = g_helpPane;
	const subKey = g_helpPreviewDefs[stateKey]?.sub || `${stateKey}Type`;
	const groupDef = Object.values(g_settingDefs).find(def => def.children !== undefined
		&& (def.helpKey ?? def.name) === stateKey);
	const relatedKeys = [stateKey, subKey, groupDef?.name, ...(groupDef?.children ?? [])];
	if (_key !== undefined && !relatedKeys.includes(_key)) return;
	if (g_helpPaneLock) {
		g_helpPane.markCurrentRows();
		return;
	}

	removeHelpPane();
	renderHelpPane();
};

/** 詳細ヘルプを開く直前のページ名 */
let g_helpPrevPage = ``;

/** プレビューの選択が変わったときに、説明文の選択行を更新する処理 (ヘルプ表示中のみ差し替わる) */
let g_helpSelectHook = _val => true;

/**
 * 詳細ヘルプを出すべき長文かどうかの判定
 * @param {string} _msg
 * @returns {boolean}
 */
const isLongHelp = _msg =>
	_msg.split(/\r?\n/).length - 1 >= g_limitObj.helpLongLines || _msg.length > g_limitObj.helpLongChars;

/*-----------------------------------------------------------*/
/* 詳細ヘルプ内プレビュー */
/*-----------------------------------------------------------*/

/**
 * Display設定の詳細ヘルプ内プレビュー
 * - キー名は g_stateObj のキー名 (d_*)
 * - 選択肢ごとの違いを図で示す (文章だけでは有無・度合いが伝わりにくいため)
 */
const g_displayHelpDefs = {
	d_velocity: {},
	d_color: { options: [`ON`, `OFF`] },
	d_background: { options: [`ON`, `BackMask`, `Lyrics`, `OFF`], setting: `d_backgroundGroup` },
	d_arroweffect: { options: [`ON`, `OFF`] },
};

/** Display設定の詳細ヘルプ内プレビューで使う色 */
const g_displayHelpColors = {
	common: {
		fg: { bright: `#222222`, dark: `#eeeeee` },
		grid: { bright: `#cccccc`, dark: `#444444` },
		accent: `#66aaff`,
		panelFill: `rgba(80,140,255,0.12)`,
		base: `#8fb4ff`,
		dim: { bright: `#aaaaaa`, dark: `#666666` },
		stageBg: { bright: `#dddddd`, dark: `#1c1c24` },
	},
	velocity: {
		bright: { ON: `#1e90d6`, OFF: `#666666`, Extreme: `#e64545`, Soft: `#1da851` },
		dark: { ON: `#64c8ff`, OFF: `#969696`, Extreme: `#ff7878`, Soft: `#8cffa0` },
	},
	color: { individual: `#ff8fb0`, global: `#ffc66b` },
	background: {
		grad: [`#3b6fd8`, `#8fd0ff`],
		sun: `#ffe58a`,
		mountain: `#2f5aa8`,
		mask: `rgba(0,0,0,0.55)`,
		lyricsBg: `rgba(0,0,0,0.6)`,
		lyricsFg: `#ffffff`,
	},
	arroweffect: { frzBand: `rgba(143,180,255,0.45)` },
};


/**
 * Display設定の詳細ヘルプ内プレビュー (Canvas描画)
 * @param {HTMLDivElement} _parent オーバーレイ
 * @param {string} _key g_displayHelpDefs のキー
 * @param {number} _top 配置Y座標
 * @param {number} _height 領域の高さ
 * @param {object} [_area] 配置領域 (省略時は画面幅から左右30pxを除いた領域)
 * @param {number} [_area.x=30] 配置X座標
 * @param {number} [_area.w=g_sWidth-60] 領域の幅
 * @param {boolean} [_area.apply=true] 選択を実際の設定 (g_stateObj) へ反映するか
 *   (Display設定は図だけでは操作しにくいため、オーバーレイも含めて既定で反映する。
 *   設定画面に対象の設定がない場合は、apply の指定に関わらず、図のみの表示)
 * @param {boolean} [_area.chips=true] 選択肢ボタンを表示するか
 * @param {string} [_area.optionOrder=`help`] 選択肢の並び順。`help` は説明文の順 (ON, OFF, ...)、
 *   `setting` は設定リストの順 (OFF, ON, ...)
 * @returns {boolean} プレビューを描画したかどうか (領域が小さすぎる場合などは false)
 */
const makeDisplayHelpPreview = (_parent, _key, _top, _height, { x: areaX = 30, w: areaW = g_sWidth - 60, apply = true, chips: chipsUse = true, optionOrder = `help` } = {}) => {
	// Backgroundグループは、オーバーレイでは2×2パネル (行=背景・マスク、列=歌詞)、
	// 埋め込み表示では現在値の1パネルだけを表示する
	// 高さは、d_background のミニ画面の太陽の半径が負になる (IndexSizeError) 72pxを下回らないようにするための下限も兼ねる
	const settingName = g_displayHelpDefs[_key].setting ?? _key;
	const groupFlg = g_settingDefs[settingName]?.children !== undefined;
	const helpOptions = _key === `d_velocity` ? [`ON`, `OFF`, `Extreme`, `Soft`] : g_displayHelpDefs[_key].options;
	const settingOptions = g_settingDefs[settingName]?.list?.() ?? [C_FLG_OFF, C_FLG_ON];
	const options = groupFlg && !chipsUse ? [getSettingValue(settingName)]
		: groupFlg ? helpOptions
		: optionOrder === `setting`
			? [...settingOptions.filter(opt => helpOptions.includes(opt)), ...helpOptions.filter(opt => !settingOptions.includes(opt))]
			: helpOptions;
	const optionNum = options.length;
	const panelCols = groupFlg && chipsUse ? 2 : optionNum;
	const panelRows = Math.ceil(optionNum / panelCols);
	const panelGap = 12;
	const panelLayout = {
		cols: panelCols, rows: panelRows, gap: panelGap,
		panelW: (areaW - panelGap * (panelCols - 1)) / panelCols,
		panelH: (_height - panelGap * (panelRows - 1)) / panelRows,
	};
	const minW = 240;
	// 速度グラフの凡例は4件あり、最後の Soft ボタンの下端 (130px) まで必要
	const minH = _key === `d_velocity` ? 130 : 96;
	if (areaW < minW || _height < minH) {
		console.warn(`makeDisplayHelpPreview: 領域(${areaW}x${_height}px)が小さすぎます (${_key}: ${minW}x${minH}px 以上が必要です)`);
		return false;
	}
	const bright = g_headerObj.baseBrightFlg;
	const area = createEmptySprite(_parent, `helpPreview`, {
		x: areaX, y: _top, w: areaW, h: _height, pointerEvents: C_DIS_AUTO,
	});
	g_handler.addListener(area, `click`, evt => evt.stopPropagation());
	const w = areaW;
	const canvas = createCanvas(`helpPreviewCanvas`, { w, h: _height, pointerEvents: C_DIS_NONE });
	area.appendChild(canvas);
	const ctx = canvas.getContext(`2d`);
	const fg = bright ? g_displayHelpColors.common.fg.bright : g_displayHelpColors.common.fg.dark;
	const grid = bright ? g_displayHelpColors.common.grid.bright : g_displayHelpColors.common.grid.dark;
	setCtxProp(ctx, `font`, `14px ${getBasicFont()}`);
	setCtxProp(ctx, `textBaseline`, `middle`);

	const label = (text, x, y, color = fg) =>
		fillCanvasTextRaw(ctx, text, x, y, { color, baseline: `middle` });

	// 設定への反映 (設定画面に対象の設定がある場合のみ)。反映する場合は、図の選択肢をボタンにして、図は選択に合わせて描き直す
	const applyMain = apply && hasSettingDef(settingName);
	const legendW = w < 300 ? 110 : 150;
	const velocityLayout = { legendW, gx0: w < 300 ? 44 : 70, gx1: w - legendW };

	const draw = () => {
		ctx.clearRect(0, 0, w, _height);
		if (_key === `d_velocity`) {
			// 速度変化のグラフ: 選択肢ごとに振れ幅がどう変わるか
			const { gx0, gx1 } = velocityLayout;
			const gy0 = 20, gy1 = _height - 40;
			ctx.strokeStyle = grid;
			ctx.strokeRect(gx0, gy0, gx1 - gx0, gy1 - gy0);
			for (let i = 1; i < 4; i++) {
				const yy = gy0 + (gy1 - gy0) * i / 4;
				ctx.beginPath(); ctx.moveTo(gx0, yy); ctx.lineTo(gx1, yy); ctx.stroke();
			}
			// 縦軸は0.4〜2.6倍。ラベルも曲線と同じ変換で配置する
			const toY = v => gy1 - (v - 0.4) / 2.2 * (gy1 - gy0);
			label(`2.0x`, w < 300 ? 4 : 10, toY(2));
			label(`1.0x`, w < 300 ? 4 : 10, toY(1));
			const base = [1, 1, 1.6, 1.6, 0.7, 0.7, 1.3, 1.3, 1, 1];
			const series = [
				{ name: `ON`, color: g_displayHelpColors.velocity[bright ? `bright` : `dark`].ON, vals: base },
				{ name: `OFF`, color: g_displayHelpColors.velocity[bright ? `bright` : `dark`].OFF, vals: base.map(() => 1) },
				{ name: `Extreme`, color: g_displayHelpColors.velocity[bright ? `bright` : `dark`].Extreme, vals: base.map(v => Math.abs(v) === 1 ? v : v * (Math.abs(v) > 1 ? 1.5 : 0.75)) },
				{ name: `Soft`, color: g_displayHelpColors.velocity[bright ? `bright` : `dark`].Soft, vals: base.map(v => 1 + (v - 1) * 0.5) },
			];
			// 重なる区間では Soft > ON > Extreme > OFF の順で手前に来るよう描画順を変える (凡例は選択肢の並び順)
			const drawOrder = { OFF: 0, Extreme: 1, ON: 2, Soft: 3 };
			[...series].sort((a, b) => drawOrder[a.name] - drawOrder[b.name]).forEach(s => {
				ctx.strokeStyle = s.color;
				ctx.lineWidth = s.name === `ON` ? 3 : 2;
				ctx.beginPath();
				// 速度変化は段階的に切り替わるため、斜めではなく横→縦の階段状に描く
				s.vals.forEach((v, i) => {
					const x = gx0 + (gx1 - gx0) * i / (s.vals.length - 1);
					const y = toY(v);
					if (i === 0) {
						ctx.moveTo(x, y);
					} else {
						ctx.lineTo(x, toY(s.vals[i - 1]));
						ctx.lineTo(x, y);
					}
				});
				ctx.stroke();
			});
			[...series].sort((a, b) => options.indexOf(a.name) - options.indexOf(b.name)).forEach((s, si) => {
				ctx.strokeStyle = s.color;
				ctx.lineWidth = s.name === `ON` ? 3 : 2;
				const ly = gy0 + 14 + si * 28;
				const lineX = gx1 + (legendW < 150 ? 10 : 16);
				ctx.beginPath(); ctx.moveTo(lineX, ly); ctx.lineTo(lineX + (legendW < 150 ? 24 : 36), ly); ctx.stroke();
				if (!applyMain || !chipsUse) {
					label(s.name, gx1 + (legendW < 150 ? 40 : 60), ly);
				}
			});
		} else {
			drawDisplayHelpPanels(ctx, _key, w, _height, { fg, grid, bright, title: !applyMain || !chipsUse, layout: panelLayout, options });
		}
	};
	draw();

	if (applyMain) {
		// 選択肢のボタン (図の各パネルの見出し位置、または速度グラフの凡例位置に重ねる)
		const { cols, rows, gap, panelW, panelH } = panelLayout;
		const btns = !chipsUse ? [] : options.map((opt, i) => {
			const col = i % cols, row = Math.floor(i / cols);
			const rowOffsetX = row === rows - 1
				? (cols - (options.length - cols * (rows - 1))) * (panelW + gap) / 2 : 0;
			const [bx, by, bw, bh] = _key === `d_velocity`
				? [velocityLayout.gx1 + (legendW < 150 ? 40 : 56), 20 + 14 + i * 28 - 12, legendW - (legendW < 150 ? 40 : 66), 24]
				: [rowOffsetX + col * (panelW + gap) + 8, row * (panelH + gap) + 5, panelW - 16, 26];
			return createCss2Button(`pvDisplayChip${i}`, getStgDetailName(opt), () => {
				if (withHelpPaneLock(() => setSettingValue(settingName, opt))) {
					draw();
					markBtns();
				}
			}, { x: bx, y: by, w: bw, h: bh, siz: 13 }, g_cssObj.button_Default);
		});
		const markBtns = () => {
			btns.forEach((btn, i) => {
				btn.classList.remove(g_cssObj.button_Default, g_cssObj.button_Setting);
				btn.classList.add(options[i] === getSettingValue(settingName) ? g_cssObj.button_Setting : g_cssObj.button_Default);
			});
			g_helpSelectHook([getSettingValue(settingName)]);
		};
		multiAppend(area, ...btns);
		// 設定が使えない場合 (表示されない場合など) は、設定ボタンと同じく選択できない状態で表示する
		if (isSettingDisabled(settingName)) {
			btns.forEach(btn => setButtonDisabled(btn, true));
		}
		markBtns();
		// 上下キー: 選択肢を前後に動かす (設定が使えない場合は setSettingValue が false を返し、何もしない)
		// グループ設定は、上下キーで1つ目の子設定、左右キーで2つ目の子設定を切り替える
		const toggleChild = child => {
			if (withHelpPaneLock(() => setSettingValue(child,
				g_stateObj[child] === C_FLG_ON ? C_FLG_OFF : C_FLG_ON))) {
				draw();
				markBtns();
			}
		};
		g_helpPreviewMove = _dir => {
			if (groupFlg) {
				toggleChild(g_settingDefs[settingName].children[0]);
				return;
			}
			const opt = options[nextPos(options.indexOf(getSettingValue(settingName)), _dir, options.length)];
			if (withHelpPaneLock(() => setSettingValue(settingName, opt))) {
				draw();
				markBtns();
			}
		};
		if (groupFlg) {
			g_helpPreviewColumn = _dir => toggleChild(g_settingDefs[settingName].children[1]);
		}
		g_helpPreviewStop = () => {
			g_helpPreviewStop = () => true;
			g_helpPreviewMove = _dir => true;
			g_helpPreviewColumn = _dir => true;
		};
	}
	return true;
};

/**
 * Display設定の詳細ヘルプ: 選択肢ごとのパネル描画 (Color / Background / ArrowEffect)
 * - 選択肢を並べ、現在選択中のパネルを枠色で強調する (説明文の選択行と同じ青)
 * @param {CanvasRenderingContext2D} ctx
 * @param {string} _key g_displayHelpDefs のキー
 * @param {number} _w 描画領域の幅
 * @param {number} _h 描画領域の高さ
 * @param {object} _colors 描画色 { fg, grid, bright }、パネルの見出し (選択肢名) を描画するか (title)、パネル配置 (layout)、選択肢の並び順 (options)
 */
const drawDisplayHelpPanels = (ctx, _key, _w, _h, { fg, grid, bright, title = true, layout, options = g_displayHelpDefs[_key].options }) => {
	const current = _key === `d_background` ? getBackgroundCombo() : g_stateObj[_key];
	const gap = layout?.gap ?? 12;
	const cols = layout?.cols ?? options.length;
	const rows = layout?.rows ?? 1;
	const panelW = layout?.panelW ?? (_w - gap * (options.length - 1)) / options.length;
	const panelH = layout?.panelH ?? _h;
	const scale = Math.min(1, panelW / 130, panelH / 110);
	const accent = g_displayHelpColors.common.accent;
	const baseCol = g_displayHelpColors.common.base, indivCol = g_displayHelpColors.color.individual, globalCol = g_displayHelpColors.color.global;
	const dim = bright ? g_displayHelpColors.common.dim.bright : g_displayHelpColors.common.dim.dark;
	const stageBg = bright ? g_displayHelpColors.common.stageBg.bright : g_displayHelpColors.common.stageBg.dark;

	const text = (str, x, y, { color = fg, align = `center`, bold = false, siz = 13 } = {}) =>
		fillCanvasTextRaw(ctx, str, x, y, {
			font: `${bold ? `bold ` : ``}${siz}px ${getBasicFont()}`, color, align, baseline: `middle`,
		});
	/** 矢印 (三角形。rot: 回転角[rad]、0で下向き) */
	const arrow = (cx, cy, size, color, rot = 0, alpha = 1) => {
		// save/restore を使うと setCtxProp のキャッシュと実際の fillStyle がずれるため、座標を直接回転させる
		const cos = Math.cos(rot), sin = Math.sin(rot);
		const pt = (x, y) => [cx + x * cos - y * sin, cy + x * sin + y * cos];
		ctx.globalAlpha = alpha;
		setCtxProp(ctx, `fillStyle`, color);
		ctx.beginPath();
		ctx.moveTo(...pt(0, size * 0.6));
		ctx.lineTo(...pt(size * 0.55, -size * 0.5));
		ctx.lineTo(...pt(-size * 0.55, -size * 0.5));
		ctx.closePath();
		ctx.fill();
		ctx.globalAlpha = 1;
	};
	/** 矢印4つ分の並び */
	const arrowRow = (x, cy, colors, size = 13, step = 18) =>
		colors.forEach((col, i) => arrow(x + step * i, cy, size, col));

	options.forEach((opt, oi) => {
		const col = oi % cols, row = Math.floor(oi / cols);
		const rowOffsetX = row === rows - 1
			? (cols - (options.length - cols * (rows - 1))) * (panelW + gap) / 2 : 0;
		const px = rowOffsetX + col * (panelW + gap);
		const py = row * (panelH + gap);
		const on = opt === current;
		const enabled = opt === `ON`;

		// パネル枠とタイトル
		ctx.lineWidth = on ? 2 : 1;
		ctx.strokeStyle = on ? accent : grid;
		ctx.beginPath();
		ctx.roundRect(px + 1, py + 1, panelW - 2, panelH - 2, 8);
		if (on) {
			setCtxProp(ctx, `fillStyle`, g_displayHelpColors.common.panelFill);
			ctx.fill();
		}
		ctx.stroke();
		if (title) {
			text(opt, px + panelW / 2, py + 18, { bold: true, siz: 15 * scale, color: on ? accent : fg });
		}

		const pad = Math.min(12, panelW * 0.08);
		const innerX = px + pad, innerW = panelW - pad * 2;
		const top = py + (panelH < 110 ? 32 : 36), innerH = py + panelH - top - 8;

		if (_key === `d_color`) {
			// 縦軸は時間 (上が後に来る矢印)。1つのレーンだけに着目し、色が変わる範囲の違いを示す
			// - 個別色変化: ある矢印以降 (これから流れてくる矢印) のみ色が変わる
			// - 全体色変化: あるフレーム以降、すでに表示されている矢印も含めて色が変わる
			const colW = innerW / 2;
			const stageH = innerH - 54, laneStep = Math.min(16, innerW / 8);
			[
				{ lbl: g_lblNameObj.hlpIndividual, desc: g_lblNameObj.hlpIndividualDesc, newCnt: 3, color: indivCol },
				{ lbl: g_lblNameObj.hlpGlobal, desc: g_lblNameObj.hlpGlobalDesc, newCnt: 5, color: globalCol },
			].forEach((col, ci) => {
				const cx = innerX + colW * ci + colW / 2;
				text(col.lbl, cx, top + 6, { siz: 12 * scale, bold: true, color: enabled ? fg : dim });
				const sy = top + 18, sx = cx - laneStep * 2;
				setCtxProp(ctx, `fillStyle`, stageBg);
				ctx.fillRect(sx - 4, sy, laneStep * 4 + 8, stageH);
				// 4レーン。2レーン目のみ色変化の対象 (上から5個の矢印)
				[[0, [0.6]], [2, [0.35, 0.85]], [3, [0.15, 0.7]]].forEach(([lane, ys]) =>
					ys.forEach(r => arrow(sx + laneStep * (lane + 0.5), sy + stageH * r, Math.min(11, laneStep * 0.9), baseCol)));
				const lx = sx + laneStep * 1.5;
				const arrowYs = [0, 1, 2, 3, 4].map(k => sy + 12 + k * ((stageH - 24) / 4));
				arrowYs.forEach((y, k) => arrow(lx, y, Math.min(11, laneStep * 0.9), enabled && k < col.newCnt ? col.color : baseCol));
				if (enabled) {
					// 色が切り替わる境界 (個別: この矢印から / 全体: このフレームから)
					const by = (arrowYs[2] + arrowYs[3]) / 2;
					ctx.strokeStyle = col.color;
					ctx.lineWidth = 1;
					ctx.setLineDash([3, 3]);
					ctx.beginPath(); ctx.moveTo(sx - 4, by); ctx.lineTo(sx + laneStep * 4 + 4, by); ctx.stroke();
					ctx.setLineDash([]);
				}
				col.desc.split(`\n`).forEach((line, li) =>
					text(line, cx, sy + stageH + 12 + li * 14 * scale, { siz: 11 * scale, color: enabled ? fg : dim }));
			});

		} else if (_key === `d_background`) {
			// 背景 / マスク / 歌詞 のレイヤーを重ねたミニ画面
			const [sx, sy, sw, sh] = [innerX, top, innerW, innerH - 22];
			setCtxProp(ctx, `fillStyle`, stageBg);
			ctx.fillRect(sx, sy, sw, sh);
			const showBack = opt === `ON` || opt === `BackMask`, showMask = showBack, showLyrics = opt === `ON` || opt === `Lyrics`;
			if (showBack) {
				const grad = ctx.createLinearGradient(sx, sy, sx, sy + sh);
				grad.addColorStop(0, g_displayHelpColors.background.grad[0]);
				grad.addColorStop(1, g_displayHelpColors.background.grad[1]);
				setCtxProp(ctx, `fillStyle`, grad);
				ctx.fillRect(sx, sy, sw, sh);
				setCtxProp(ctx, `fillStyle`, g_displayHelpColors.background.sun);
				ctx.beginPath(); ctx.arc(sx + sw * 0.75, sy + sh * 0.3, sh * 0.16, 0, Math.PI * 2); ctx.fill();
				setCtxProp(ctx, `fillStyle`, g_displayHelpColors.background.mountain);
				ctx.beginPath();
				ctx.moveTo(sx, sy + sh); ctx.lineTo(sx + sw * 0.3, sy + sh * 0.45); ctx.lineTo(sx + sw * 0.6, sy + sh);
				ctx.closePath(); ctx.fill();
			}
			if (showMask) {
				setCtxProp(ctx, `fillStyle`, g_displayHelpColors.background.mask);
				ctx.fillRect(sx, sy, sw * 0.3, sh);
				ctx.fillRect(sx + sw * 0.7, sy, sw * 0.3, sh);
			}
			// 矢印は常に表示される
			const arrowStep = Math.min(18, sw / 5);
			arrowRow(sx + sw / 2 - arrowStep * 1.5, sy + sh * 0.5, [baseCol, baseCol, baseCol, baseCol],
				Math.min(11, arrowStep * 0.65), arrowStep);
			if (showLyrics) {
				const lyricsH = Math.min(18, sh * 0.6);
				setCtxProp(ctx, `fillStyle`, g_displayHelpColors.background.lyricsBg);
				ctx.fillRect(sx + 6, sy + sh - lyricsH - 3, sw - 12, lyricsH);
				text(`♪ ${g_lblNameObj.hlpSample}`, sx + sw / 2, sy + sh - lyricsH / 2 - 3,
					{ siz: Math.min(12, sh * 0.45) * scale, color: g_displayHelpColors.background.lyricsFg });
			}
			ctx.lineWidth = 1;
			ctx.strokeStyle = grid;
			ctx.strokeRect(sx, sy, sw, sh);

			// 有効なレイヤーの一覧
			const chips = [[g_lblNameObj.hlpBack, showBack], [g_lblNameObj.hlpMask, showMask], [g_lblNameObj.hlpLyrics, showLyrics]];
			chips.forEach(([name, flg], ci) => {
				text(`${flg ? `○` : `×`}${name}`, innerX + innerW * (ci + 0.5) / 3, top + sh + 11,
					{ siz: 12 * scale, color: flg ? fg : dim });
			});

		} else if (_key === `d_arroweffect`) {
			// 矢印 / フリーズアロー の軌道: ONは揺れ・回転、OFFはまっすぐ
			const colW = innerW / 2;
			const [y0, y1] = [top + 22, top + innerH - 4];
			[g_lblNameObj.hlpArrow, g_lblNameObj.hlpFrz].forEach((lbl, ci) => {
				const cx = innerX + colW * ci + colW / 2;
				text(lbl, cx, top + 8, { siz: 12 * scale, color: enabled ? fg : dim });
				const posX = t => cx + (enabled ? Math.sin(t * Math.PI * 3) * Math.min(22, colW * 0.42) : 0);
				if (ci === 0) {
					// 流れる軌跡(残像)
					[0.1, 0.32, 0.54, 0.76, 0.95].forEach((t, k) => {
						const y = y0 + (y1 - y0) * t;
						const rot = enabled ? Math.cos(t * Math.PI * 3) * 0.7 : 0;
						arrow(posX(t), y, 14 * scale, baseCol, rot, 0.3 + k * 0.17);
					});
				} else {
					// フリーズアローの帯
					setCtxProp(ctx, `fillStyle`, g_displayHelpColors.arroweffect.frzBand);
					ctx.beginPath();
					const steps = 24, half = 7 * scale;
					for (let k = 0; k <= steps; k++) {
						const t = k / steps;
						ctx.lineTo(posX(t) - half, y0 + 8 + (y1 - y0 - 16) * t);
					}
					for (let k = steps; k >= 0; k--) {
						const t = k / steps;
						ctx.lineTo(posX(t) + half, y0 + 8 + (y1 - y0 - 16) * t);
					}
					ctx.closePath(); ctx.fill();
					arrow(posX(0), y0 + 8, 14 * scale, baseCol, 0);
					arrow(posX(1), y1 - 8, 14 * scale, baseCol, 0);
				}
			});
		}
	});
};

/**
 * 詳細ヘルプ内でプレビューを出す設定
 * - キー名は g_stateObj のキー名 (選択肢は g_settings[`${key}s`] を使用)
 * - splitLayer: 右半分のレーンを逆スクロール(レイヤー1)側に配置する
 * - currentKey: サンプルキーではなく実際のキーに合わせてマッピングする (StepAreaは実際のキーには非対応)
 * - shuffle   : 選択中のキーのシャッフルグループを使い、元レーンの流れ込み先を表示する
 * - frzUse    : サンプルでフリーズアローを使用するかどうか
 * - btnUse	   : 選択肢ボタン列を出すかどうか (Typeがある場合は2列目に追加する)
 * - speedBtn   : 速度の加減速ボタンを出すかどうか (Speedのみ。↑↓キーでも速度を変更する)
 * - sub       : 派生する設定 (Typeなど)。選択肢の列を2列目に追加する
 * - mustMain  : 派生設定を選択した場合、メイン設定をOFF/Default以外にする
 * - keyLabel  : 対応するキーの表示（実際のキー限定）
 * - ring      : リングのプレビューを出す
 * - withRing  : リングノートがある譜面では、矢印のプレビューにリングも重ねて表示する
 */
const g_helpPreviewDefs = {
	speed: { sub: `speedChange`, btnUse: false, speedBtn: true },
	motion: { withRing: true },
	scroll: { currentKey: true, sub: `reverse` },
	reverse: { currentKey: true },
	shuffle: { currentKey: true, shuffle: true },
	appearance: { splitLayer: true },
	playWindow: { sub: `playWindowType`, mustMain: true, withRing: true },
	stepArea: {},
	shaking: { splitLayer: true, withRing: true },
	frzReturn: { sub: `frzReturnType`, mustMain: true, subDefault: false, },
	effect: { frzUse: true, splitLayer: true, withRing: true },
	camoufrage: { currentKey: true, frzUse: true, sub: `camoufrageType`, keyLabel: true },
	swapping: { currentKey: true, frzUse: true, keyLabel: true },
	ringSpeed: { ring: true },
	ringGuide: { ring: true },
};

/**
 * StepAreaプレビュー用のレーン配置 (4レーン分のレイヤー番号。偶数: 通常スクロール、奇数: 逆スクロール)
 * - キー非依存のため、サンプル用に定義
 */
const g_helpStepAreaLayouts = {
	Default: [0, 0, 0, 0],
	Halfway: [0, 0, 1, 1],
	'2Step': [0, 0, 2, 2],
	Mismatched: [0, 0, 1, 1],
	'R-Mismatched': [0, 0, 1, 1],
	'X-Flower': [0, 0, 2, 2],
	'Alt-Crossing': [0, 2, 0, 2],
};

/** プレビューの停止処理 (プレビュー表示中のみ差し替わる) */
let g_helpPreviewStop = () => true;

/** プレビューの選択肢を前後へ動かす処理 (プレビュー表示中のみ差し替わる) */
let g_helpPreviewMove = _dir => true;

/** プレビューの操作対象の列を切り替える処理 (-1: 本体、1: Type。プレビュー表示中のみ差し替わる) */
let g_helpPreviewColumn = _dir => true;

/**
 * 詳細ヘルプ内プレビューの作成
 * @param {HTMLDivElement} _parent オーバーレイ
 * @param {string} _key g_helpPreviewDefs のキー
 * @param {number} _top 配置Y座標
 * @param {number} _height 領域の高さ
 * @param {object} [_area] 配置領域 (省略時は画面幅から左右30pxを除いた領域)
 * @param {number} [_area.x=30] 配置X座標
 * @param {number} [_area.w=g_sWidth-60] 領域の幅
 * @param {boolean} [_area.apply=false] 選択肢の選択を、実際の設定 (g_stateObj) へ反映するか (反映する場合は自動切替を行わない)
 * @param {boolean} [_area.applySpeed=false] オーバーレイのSpeed操作を実際の設定へ反映するか
 * @param {boolean} [_area.chips=true] 選択肢ボタンを表示するか
 * @returns {boolean} プレビューを描画したかどうか (領域が小さすぎる場合などは false)
 */
const makeHelpPreview = (_parent, _key, _top, _height, {
	x: areaX = 30, w: areaW = g_sWidth - 60, apply = false, applySpeed = false, chips: chipsUse = true,
} = {}) => {
	const def = g_helpPreviewDefs[_key];
	const optList = g_settings[`${_key}s`];
	if (def === undefined || optList === undefined || document.getElementById(`mainSprite`) !== null) {
		return false;
	}
	const playH = g_headerObj.playingHeight || g_sHeight;
	const subList = def.sub !== undefined ? g_settings[`${def.sub}s`] : undefined;
	const subUse = subList !== undefined;
	const btnUse = def.btnUse !== false && chipsUse;
	const speedBtnUse = def.speedBtn === true && chipsUse;

	// 設定への反映 (設定画面に対象の設定がある場合のみ)
	const applyMain = apply && hasSettingDef(_key);
	const applySub = applyMain && subUse && hasSettingDef(def.sub);
	const writeSpeed = applyMain || applySpeed;
	const setStateValue = (_name, _val, _enabled) =>
		!_enabled || withHelpPaneLock(() => setSettingValue(_name, _val));
	const colW = subUse ? 90 : 120;
	// ボタン列の全体幅 (選択肢にTypeがある場合は2列、速度の加減速ボタンは1列)
	const chipW = btnUse ? (subUse ? colW * 2 + 6 : colW) : (speedBtnUse ? colW : 0);
	if (areaW <= chipW + 15) {
		// ボタン列を除いた領域が無いと、縮小率が0以下になり描画できない
		console.warn(`makeHelpPreview: 領域の幅(${areaW}px)が狭すぎます (${_key}: ${chipW + 15}px を超える必要があります)`);
		return false;
	}
	// 選択肢ボタン列と、速度の加減速ボタン (Speed - の下端: 82px) が領域内に収まらない場合は描画しない
	const chipCnt = btnUse ? Math.max(optList.length, subUse ? subList.length : 0) : 0;
	const minH = Math.max(speedBtnUse ? 82 : 0, chipCnt * g_limitObj.helpPreviewMinChipH);
	if (_height < minH) {
		console.warn(`makeHelpPreview: 領域の高さ(${_height}px)が低すぎます (${_key}: ${minH}px 以上が必要です)`);
		return false;
	}

	// レーン定義: Scrollのみ現在選択中のキー・パターンの定義を使用 (他は4レーン固定)
	const tkObj = def.currentKey === true ? getKeyInfo() : null;
	const useKey = tkObj !== null && tkObj.keyNum > 0;
	const keyCtrlPtn = useKey ? tkObj.keyCtrlPtn : ``;
	const laneNum = useKey ? tkObj.keyNum : 4;
	const laneW = (useKey ? g_keyObj[`blank${keyCtrlPtn}`] : null) ?? g_keyObj.blank_def;
	const keyPos = useKey ? g_keyObj[`pos${keyCtrlPtn}`] : null;

	// 表示するレーン (キースイッチがあるキーは、選択中のキーグループのレーンのみ)
	const configKeyGroupList = useKey
		? (g_headerObj.keyGroupOrder?.[g_stateObj.scoreId] ?? g_keyObj[`keyGroupOrder${keyCtrlPtn}`] ?? tkObj.keyGroupList)
		: [];
	const activeGroup = configKeyGroupList[g_keycons.keySwitchNum] ?? configKeyGroupList[0];
	const laneVisible = [...Array(laneNum).keys()].map(j =>
		!useKey || configKeyGroupList.length <= 1 || (tkObj.keyGroupMaps[j]?.includes(activeGroup) ?? true));
	const visibleLanes = [...Array(laneNum).keys()].filter(j => laneVisible[j]);
	if (visibleLanes.length === 0) {
		visibleLanes.push(...Array(laneNum).keys());   // 該当レーンが無い場合は全て表示
		laneVisible.fill(true);
	}

	// Swapping: ゲーム側と同じく、キースイッチで非表示のレーンも含めたシャッフルグループ
	const swapMap = {};
	(g_keyObj[`shuffle${keyCtrlPtn}`] ?? fillArray(laneNum)).forEach((val, j) => (swapMap[val] ??= []).push(j));
	const swapGroups = Object.values(swapMap);

	// Shuffle: 選択中のキー・パターンのシャッフルグループ (prepareScoreData の g_workObj.shuffleGroupMap と同じ作り方)
	const shuffleFlg = def.shuffle === true;
	const shuffleVals = shuffleFlg ? (g_keyObj[`shuffle${keyCtrlPtn}`] ?? fillArray(laneNum)) : [];
	const shuffleMap = {};
	// 非表示レーン(キースイッチで選択外)は、着地しても見えないためグループから除外する
	shuffleVals.forEach((val, j) => laneVisible[j] && (shuffleMap[val] ??= []).push(j));
	const shuffleGroupList = Object.values(shuffleMap);
	const shuffleGroupNo = [];
	shuffleGroupList.forEach((group, gi) => group.forEach(j => shuffleGroupNo[j] = gi));
	const groupColors = [...Array(10).keys()].map(k => g_dfColorObj.setColorType2[k]);
	const getGroupColor = j => groupColors[shuffleGroupNo[j] % groupColors.length];

	// 段 (下段: pos が divideCnt を超えるレーン) と、中央からのX座標差分
	// prepareScoreData の stdPos と同じ式。下段は既定で逆スクロールになる
	const laneLower = [...Array(laneNum).keys()].map(j => useKey && keyPos[j] > tkObj.divideCnt);
	const laneOffsets = [...Array(laneNum).keys()].map(j => useKey
		? laneW * (keyPos[j] - ((laneLower[j] ? tkObj.posMax : 0) + tkObj.divideCnt) / 2)
		: (j - (laneNum - 1) / 2) * laneW);

	// レイヤー数 (layerGroup 指定のあるキーは4を超える)
	const baseLayers = useKey ? (g_keyObj[`layerGroup${keyCtrlPtn}`] ?? []) : [];
	const layerCnt = Math.max(4, (Math.max(0, ...baseLayers) + 1) * 2);
	const layerNumDf = Math.max((Math.max(0, ...baseLayers) + 1) * 2, 2);
	const layerTransList = useKey ? (g_keyObj[`layerTrans${keyCtrlPtn}`]?.[0] ?? []) : [];

	// キーが多い場合はフレームを広げ、縮小率で収める
	const halfSpan = Math.max(...laneOffsets.map(Math.abs)) + C_ARW_WIDTH / 2;
	const playW = Math.max(g_headerObj.playingWidth || g_sWidth, Math.ceil(halfSpan * 2) + 60);
	const rate = Math.min(g_limitObj.helpPreviewMaxRate, _height / playH, (areaW - chipW - 15) / playW);
	const viewW = Math.round(playW * rate);
	const baseX = Math.max(Math.round((areaW - viewW - chipW - 15) / 2), 0);

	// 領域内のクリックでオーバーレイが閉じないようにする
	const area = createEmptySprite(_parent, `helpPreview`, {
		x: areaX, y: _top, w: areaW, h: _height, pointerEvents: C_DIS_AUTO,
	});
	g_handler.addListener(area, `click`, evt => evt.stopPropagation());

	// ---------------------------------------------------
	// ミニプレイ画面 (縮小表示)
	const scaler = createEmptySprite(area, `pvScale`, {
		x: baseX, y: 0, w: playW, h: playH, transform: `scale(${rate})`, transformOrigin: `top left`,
	});
	const pvFrame = createEmptySprite(scaler, `pvFrame`, {
		w: playW, h: playH, background: g_headerObj.baseBrightFlg ? `#eeeeee` : `#111111`,
		border: `1px solid #444444`, boxSizing: `border-box`, overflow: `hidden`,
		perspective: `1400px`, perspectiveOrigin: `center 60%`,
	});

	// g_shakingFunc などが決め打ちで参照する id (設定画面には存在しないためここで作る)
	const spriteIds = [`mainSprite`, `infoSprite`, `judgeSprite`];
	const mainSprite = createEmptySprite(pvFrame, `mainSprite`, { w: playW, h: playH });

	// レイヤー (StepAreaで最大4レイヤー)。ゲーム側と同じ id でステップ・矢印・フリーズヒット用スプライトを持つ
	const layerSprites = [], stepSprites = [], arrowSprites = [], frzHitSprites = [];
	for (let j = 0; j < layerCnt; j++) {
		const layer = createEmptySprite(mainSprite, `mainSprite${j}`, { w: playW, h: playH });
		layerSprites.push(layer);
		stepSprites.push(createEmptySprite(layer, `stepSprite${j}`, { w: playW, h: playH }));
		arrowSprites.push(createEmptySprite(layer, `arrowSprite${j}`, { w: playW, h: playH }));
		frzHitSprites.push(createEmptySprite(layer, `frzHitSprite${j}`, { w: playW, h: playH }));
		spriteIds.push(`mainSprite${j}`, `stepSprite${j}`, `arrowSprite${j}`, `frzHitSprite${j}`);
	}
	const infoSprite = createEmptySprite(pvFrame, `infoSprite`, { w: playW, h: playH });

	// リングノート (リングがある譜面のみ。ゲーム側と同様に mainSprite の外に置く)
	// - g_shakingFunc が `ringSprite` の id を決め打ちで参照するため、同じ id で作る
	const ringUse = def.withRing === true && hasRingNotes();
	const ringSprite = ringUse ? createEmptySprite(pvFrame, `ringSprite`, { w: playW, h: playH }) : null;
	if (ringUse) {
		spriteIds.push(`ringSprite`);
	}
	const judgeSprite = createEmptySprite(pvFrame, `judgeSprite`, { w: playW, h: playH });
	if (_key === `frzReturn`) {
		mainSprite.style.transformOrigin = `center 55%`;
		mainSprite.style.transformStyle = `preserve-3d`;
	}

	// レーン、ステップゾーン (4レーン。splitLayer時は右2レーンを逆スクロール側へ)
	const stepY = C_STEP_Y;
	const revStepY = playH - C_STEP_Y - C_ARW_WIDTH;
	const baseRtns = useKey
		? (g_keyObj[`stepRtn${keyCtrlPtn}`] ?? Array(laneNum).fill(0))
		: [0, -90, 90, 180];
	let rtnOffset = 0;   // SideScroll時はゲーム側と同様に矢印を90度回転する
	// 数値は加算、AA名("onigiri" や "giko:90")は :角度 として加算 (ゲーム側 rotateBy と同じ)
	const addRtn = (val, delta) => {
		if (delta === 0) return val;
		if (Number.isFinite(Number(val))) return Number(val) + delta;
		const [type, deg = `0`] = String(val).split(`:`);
		return `${type}:${Number(deg) + delta}`;
	};
	const getRtn = (j, delta = 0) => addRtn(baseRtns[j], rtnOffset + delta);
	const colorIdx = useKey ? (g_keyObj[`color${keyCtrlPtn}`] ?? []) : [0, 1, 3, 4];
	const colors = colorIdx.map(c => useKey
		? (g_headerObj.setColor?.[c] ?? g_dfColorObj.setColorType1[c] ?? `#ffffff`)
		: g_dfColorObj.setColorType1[c]);

	// Camoufrage: 位置 j に見せる元レーン (ゲーム側 randArray と同じ向き)。選択肢ごとに再抽選
	const camoUse = _key === `camoufrage`;
	let camoMode = C_FLG_OFF;
	let camoPerm = [...Array(laneNum).keys()];
	const makeCamoPerm = () => {
		const perm = [...Array(laneNum).keys()];
		if (visibleLanes.length < 2) return perm;
		let tries = 0;
		do {
			const arr = visibleLanes.concat();
			for (let i = arr.length - 1; i > 0; i--) {
				const r = Math.floor(Math.random() * (i + 1));
				[arr[i], arr[r]] = [arr[r], arr[i]];
			}
			visibleLanes.forEach((lane, i) => perm[lane] = arr[i]);
		} while (visibleLanes.every(lane => perm[lane] === lane) && ++tries < 10);
		return perm;
	};
	const camoOn = type => camoUse && camoMode !== C_FLG_OFF && camoMode.includes(type);
	const stepSrc = j => camoOn(`Step`) ? camoPerm[j] : j;
	const arrowSrc = j => camoOn(`Arrow`) ? camoPerm[j] : j;
	const colorSrc = j => camoOn(`Color`) ? camoPerm[j] : j;
	const frzColorOf = j => (camoUse || _key === `swapping`)
		? (g_headerObj.frzColor?.[colorIdx[colorSrc(j)]]
			?? g_dfColorObj.frzColorType1[colorIdx[colorSrc(j)]]
			?? g_dfColorObj.frzColorType1[0])
		: g_dfColorObj.frzColorType1[0];
	const laneX = j => Math.round(laneOffsets[j] + (playW - C_ARW_WIDTH) / 2);
	const getLaneInfo = xs => xs.map(x => ({ x, layer: 0, dir: 1, stepTop: stepY }));

	// レーンの配置 (layer / dir / stepTop は assignLanes で設定)
	let laneInfo = getLaneInfo([...Array(laneNum).keys()].map(laneX));
	let stepElms = [];

	// ヒットモーション用の要素 (ゲーム側の stepHit と同じ位置・大きさ)
	const hitPos = g_lblPosObj.stepHit;
	const hitCnts = Array(laneNum).fill(0);
	const makeHitElms = () => laneInfo.map((lane, j) => createColorObject2(`pvStepHit${j}`, {
		...hitPos, x: lane.x + hitPos.x, y: stepY + hitPos.y, rotate: getRtn(j), styleName: `StepHit`, opacity: 0,
	}, g_cssObj.main_stepDefault));
	let hitElms = [];   // applyOption → assignSwapping で生成

	// フリーズアローのヒット表示 (ゲーム側の frzHit と同じ構成。先頭の矢印位置のみ光らせる)
	const frzHitFrames = 20;
	const frzHitColor = g_dfColorObj.frzColorType1[0][2];
	const frzHitCnts = Array(laneNum).fill(0);
	const makeFrzHitElms = () => laneInfo.map((lane, j) => {
		const root = createEmptySprite(frzHitSprites[0], `pvFrzHit${j}`, {
			x: lane.x, y: stepY, w: C_ARW_WIDTH, h: C_ARW_WIDTH, opacity: 0,
		});
		if (isNaN(parseFloat(baseRtns[arrowSrc(j)]))) {
			multiAppend(root,
				createColorObject2(`pvFrzHitShadow${j}`, { rotate: getRtn(arrowSrc(j)), styleName: `Shadow` }, g_cssObj.main_objShadow),
				createColorObject2(`pvFrzHitTop${j}`, { background: frzHitColor, rotate: getRtn(arrowSrc(j)) }),
			);
		} else {
			root.appendChild(createColorObject2(`pvFrzHitTop${j}`, {
				...g_lblPosObj.frzHitTop, rotate: getRtn(arrowSrc(j)), styleName: `Shadow`,
			}, g_cssObj.main_frzHitTop));
		}
		return root;
	});
	let frzHitElms = [];

	const assignSwapping = (_xs, _swapOpt = C_FLG_OFF) => {
		laneInfo = getLaneInfo(_xs);
		laneInfo.forEach((lane, j) => {
			document.getElementById(`pvStep${j}`)?.remove();
			document.getElementById(`pvStepHit${j}`)?.remove();
			document.getElementById(`pvFrzHit${j}`)?.remove();
		});
		// 位置が入れ替わったステップゾーンは、ゲーム側と同じ配色 (Mirror+: Shobon, それ以外: Matari)
		stepElms = laneInfo.map((lane, j) => {
			const cls = lane.x === laneX(j) ? `Default` : (_swapOpt === `Mirror+` ? `Shobon` : `Matari`);
			return createColorObject2(`pvStep${j}`, { x: lane.x, y: stepY, rotate: getRtn(stepSrc(j)) }, g_cssObj[`main_step${cls}`]);
		});
		hitElms = makeHitElms();
		frzHitElms = makeFrzHitElms();
	};
	const assignLanes = layout => laneInfo.forEach((lane, j) => {
		lane.layer = layout[j];
		lane.dir = lane.layer % 2 === 0 ? 1 : -1;
		lane.stepTop = lane.dir === 1 ? stepY : revStepY;
		stepElms[j].style.top = wUnit(lane.stepTop);
		stepElms[j].style.display = laneVisible[j] ? `` : C_DIS_NONE;
		stepSprites[lane.layer].appendChild(stepElms[j]);
		hitElms[j].style.top = wUnit(lane.stepTop + hitPos.y);
		stepSprites[lane.layer].appendChild(hitElms[j]);
		frzHitElms[j].style.top = wUnit(lane.stepTop);
		frzHitSprites[lane.layer].appendChild(frzHitElms[j]);
	});

	// ライフゲージ、判定キャラクタ (画面全体を揺らす設定の確認用)
	multiAppend(infoSprite,
		createDivCss2Label(`pvLifeBack`, ``, g_lblPosObj.previewLifeBack, g_cssObj.life_Background),
		createDivCss2Label(`pvLifeBar`, ``, g_lblPosObj.previewLifeBar, g_cssObj.life_Cleared),
	);
	const jdgPos = { y: Math.round(playH / 2 - 60), w: g_limitObj.jdgCharaWidth, h: g_limitObj.jdgCharaHeight, siz: g_limitObj.jdgCharaSiz };
	multiAppend(judgeSprite,
		createDivCss2Label(`pvChara`, g_lblNameObj.j_ii, { ...jdgPos, x: Math.round(playW / 2 - 220) }, g_cssObj.common_ii),
		createDivCss2Label(`pvCombo`, `5 Combo!!`, { ...jdgPos, x: Math.round(playW / 2 - 50) }, g_cssObj.common_comboJ),
	);

	/** Scroll: 選択中のキー・パターンのスクロール方向 (1: 通常、-1: 逆) をレイヤー番号 (0, 1) へ変換 */
	const getScrollLayout = (opt, reverse = g_stateObj.reverse) => {
		const dirs = g_keyObj[`scrollDir${keyCtrlPtn}`]?.[opt] ?? Array(laneNum).fill(1);
		return [...Array(laneNum).keys()].map(j => (baseLayers[j] || 0) * 2 +
			((laneLower[j] ? 1 : 0) + (dirs[j] === 1 ? 0 : 1) + (reverse === C_FLG_OFF ? 0 : 1)) % 2);
	};

	/** 各レーンのステップゾーンX座標 (Swapping: getSwappingStyle で入れ替え、Mirror+: 全体を左右反転) */
	const getLaneXs = opt => {
		const base = [...Array(laneNum).keys()].map(laneX);
		if (opt === `Mirror+`) {
			return base.map(x => playW - C_ARW_WIDTH - x);
		}
		if (!g_settings.swappingSubs.includes(opt)) {
			return base;
		}
		const [styleDf, styleTrans] = getSwappingStyle(swapGroups, getScrollLayout(g_stateObj.scroll), opt);
		const xs = base.concat();
		styleTrans.forEach((group, i) => group.forEach((lane, k) => xs[lane] = base[styleDf[i][k]]));
		return xs;
	};

	/**
	 * 各ステップゾーン付近のキー名 (Swapping/Camoufrage: どのキーを押すかを示す)
	 * - レーンのレイヤーに置くので、layerTrans や StepArea の移動・回転にも追従する
	 * - 矢印はステップゾーンの手前側 (出現側) から来るため、その反対側に置く
	 */
	let keyLblElms = [];
	const makeKeyLabels = () => {
		keyLblElms.forEach(elm => elm.remove());
		keyLblElms = [];
		if (!def.keyLabel) return;
		laneInfo.forEach((lane, j) => {
			if (!laneVisible[j]) return;
			const keyName = (g_kCd[g_keyObj[`keyCtrl${keyCtrlPtn}`]?.[j]?.[0]] ?? ``).split(` `).join(``);
			const lbl = createDivCss2Label(`pvKey${j}`, keyName, {
				x: lane.x, y: lane.dir === 1 ? lane.stepTop - 16 : lane.stepTop + C_ARW_WIDTH + 2,
				w: C_ARW_WIDTH, h: 14, siz: 16, opacity: 0.85,
			});
			layerSprites[lane.layer].appendChild(lbl);
			keyLblElms.push(lbl);
		});
	};

	// Shuffle: 元レーンの見出し (キーコンフィグと同様にグループ番号を表示)。ノーツ出現時に該当レーンを光らせる
	const srcIdleOpacity = 0.5;
	const srcFlash = fillArray(laneNum);
	const scrollDir = getScrollLayout(g_stateObj.scroll);
	const orgScrollDir = getScrollLayout(g_settings.scrolls[0]);
	const srcElms = shuffleFlg ? [...Array(laneNum).keys()].map(j => {
		const color = getGroupColor(j);
		return createDivCss2Label(`pvSrc${j}`, `${shuffleVals[j] + 1}`, {
			x: laneX(j), y: (g_stateObj.scroll.endsWith(`Flat`) && scrollDir[j] !== orgScrollDir[j] ? 28 : 0) +
				(scrollDir[j] % 2 === 0 ? 10 : playH - 60),
			w: C_ARW_WIDTH, h: 24, siz: 20, opacity: srcIdleOpacity,
			color, border: `2px solid ${color}`, boxSizing: `border-box`, lineHeight: `20px`, fontWeight: `bold`,
			visibility: laneVisible[j] ? `visible` : `hidden`,
		});
	}) : [];
	// ソースレーンのレイヤーへ配置し、layerTrans の移動・回転に追従させる
	srcElms.forEach((elm, j) => layerSprites[scrollDir[j]]?.appendChild(elm));
	const flashSrc = j => {
		srcElms[j].style.opacity = 1;
		srcElms[j].style.backgroundColor =
			`color-mix(in srgb, ${getGroupColor(j)} 30%, transparent)`;
		srcFlash[j] = 12;
	};

	// ---------------------------------------------------
	// プレビュー状態
	const noteInterval = Math.max(8, Math.round(24 * 4 / visibleLanes.length));
	const gcd = (a, b) => b === 0 ? a : gcd(b, a % b);
	let stride = Math.max(Math.round(visibleLanes.length * 0.6), 1);
	while (gcd(stride, visibleLanes.length) !== 1) stride++;
	let selected = ``;
	let subSelected = subUse ? (subList.includes(g_stateObj[def.sub]) ? g_stateObj[def.sub] : subList[0]) : ``;
	let updateSpeedControls = () => true;
	let activeCol = 0;   // 上下キーの対象列 (0: 本体、1: Type)
	let frameCnt = 0;
	let noteCnt = 0;
	let autoCnt = 0;   // 自動切替までの経過フレーム数
	let timerId = null;
	let notes = [];
	let dist = [];
	let bStart = 0;
	let effectCls = { arrow: ``, frz: ``, frzArrow: ``, ring: `` };
	let filterElms = [];   // Appearanceのフィルターバー・ラベル
	let shuffleDest = [...Array(laneNum).keys()];   // Shuffle: 元レーン -> 流れ込み先レーン
	let shuffleCnt = 0;
	let recentLanes = [];                           // Shuffle(Scatter系): 直近の着地レーン
	const frzLen = 90;   // Effectプレビュー用フリーズアローの長さ(px)
	const work = { drunkXFlg: true, drunkYFlg: true, drunkAxisFlg: false, drunkRotateFlg: false };
	const frz = { seq: null, seqNo: 0, axes: [], start: 0, next: 0 };

	/** layerTrans: ゲーム側 mainInit / getArrowSettings と同じ添字・Reverse反転でレイヤーへ適用 */
	const applyLayerTrans = opt => {
		if (layerTransList.length === 0) return;
		const revFlg = (_key === `reverse` ? opt : (def.sub === `reverse` ? subSelected : g_stateObj.reverse)) === C_FLG_ON;
		const mirrorY = _key === `swapping` && opt === `Mirror+`;
		const list = layerTransList.map(val => {
			let v = revFlg ? invertSpecificTransforms(val, [`translateX`]) : val;
			return mirrorY ? invertSpecificTransforms(v, [`translateY`]) : v;
		});
		for (let j = 0; j < layerCnt; j++) {
			const transj = j % layerNumDf;
			const trans = list[Math.floor(transj / 2) * 2 + (transj + Number(revFlg)) % 2];
			if (trans !== undefined) {
				addTransform(`mainSprite${j}`, `mainSprite${j}`, trans, g_transPriority.layer);
			}
		}
	};

	/** 付与したtransformの初期化 */
	const resetTransforms = () => spriteIds.forEach(id => {
		delete g_transforms[id];
		const elm = document.getElementById(id);
		if (elm !== null) {
			elm.style.transform = ``;
			elm.style.opacity = ``;
		}
	});

	const clearNotes = () => {
		notes.forEach(note => note.el.remove());
		notes = [];
		hitCnts.fill(0);
		frzHitCnts.fill(0);
		hitElms.forEach(elm => elm.style.opacity = 0);
		frzHitElms.forEach(elm => elm.style.opacity = 0);
	};

	/** ヒットモーション (矢印のみ。自動判定時と同様、イイ判定の見た目で表示) */
	const hitArrow = j => {
		const hit = hitElms[j];
		hit.style.opacity = 0.75;
		hit.classList.value = ``;
		hit.classList.add(g_cssObj.main_stepIi);
		hitCnts[j] = C_FRM_HITMOTION;
	};

	/** フリーズアローのヒット表示 (先頭の矢印位置のみ。長さは待たず、一定フレームで消す) */
	const hitFrz = j => {
		frzHitElms[j].style.opacity = 0.9;
		frzHitCnts[j] = frzHitFrames;
	};

	// ---------------------------------------------------
	// リングノート (ringUse 時のみ。生成・更新は共通処理を使用)
	const ringInterval = 70;    // リングの出現間隔 (矢印より控えめにする)
	const ringPv = ringUse ? makeRingPreviewCore(ringSprite, playW, playH, {
		// Motionは、Motionのヘルプを開いているときだけ選択中の値を反映 (g_ringMotionFunc は getRingScale と同じ)
		getScale: _t => Math.max(g_ringObj.startRate + (1 - g_ringObj.startRate) *
			g_ringMotionFunc.get(_key === `motion` ? selected : C_FLG_OFF)(_t), 0),
		getEffectClass: () => effectCls.ring,
	}) : null;

	/**
	 * Effectのクラス名取得
	 * - g_effectFunc は g_workObj.*CssMotions / ringCssMotion へ書き込むため、呼び出し中だけ空へ差し替え、
	 *   ユーザ個別指定のモーションを排除したうえで元に戻す
	 */
	const getEffectClasses = opt => {
		const keys = [`arrowCssMotions`, `frzCssMotions`, `frzArrowCssMotions`];
		const org = {};
		const orgRing = g_workObj.ringCssMotion;
		const result = { arrow: ``, frz: ``, frzArrow: ``, ring: `` };
		keys.forEach(key => {
			org[key] = g_workObj[key];
			g_workObj[key] = [];
		});
		g_workObj.ringCssMotion = ``;
		try {
			g_effectFunc.get(opt)();
			result.arrow = g_workObj.arrowCssMotions[0] ?? ``;
			result.frz = g_workObj.frzCssMotions[0] ?? ``;
			result.frzArrow = g_workObj.frzArrowCssMotions[0] ?? ``;
			result.ring = g_workObj.ringCssMotion ?? ``;
		} catch (e) {
			console.warn(`Effect preview error: ${e}`);
		} finally {
			keys.forEach(key => g_workObj[key] = org[key]);
			g_workObj.ringCssMotion = orgRing;
		}
		return result;
	};

	/** StepArea: ゲーム側の関数を、プレビュー用の状態に一時的に差し替えて実行 */
	const runStepArea = opt => {
		const orgState = {
			layerNum: g_stateObj.layerNum, layerNumDf: g_stateObj.layerNumDf, appearance: g_stateObj.appearance,
		};
		const orgFlatFlg = g_workObj.orgFlatFlg;
		Object.assign(g_stateObj, {
			layerNumDf: 2, layerNum: g_settings.stepAreaLayers.includes(opt) ? 4 : 2, appearance: `Visible`,
		});
		g_workObj.orgFlatFlg = false;
		try {
			g_stepAreaFunc.get(opt)();
		} finally {
			Object.assign(g_stateObj, orgState);
			g_workObj.orgFlatFlg = orgFlatFlg;
		}
	};

	/**
	 * Appearance: フィルター範囲の切り抜きとフィルターバーの表示
	 * - changeAppearanceFilter は g_hidSudObj.filterPos の書き換えやカスタムフックの実行を伴うため使わず、
	 *   切り抜き範囲の考え方 (g_hidSudObj の上下対応) のみ同じにして自前で設定する
	 */
	const applyAppearance = opt => {
		arrowSprites.forEach(sprite => sprite.style.clipPath = ``);
		filterElms.forEach(elm => elm.remove());
		filterElms = [];
		const defaultFilterPos = 30;

		const hidSudFlg = opt === `Hid&Sud+`;
		// 選択中の設定は現在のフィルター位置に追従し、それ以外は既定の位置で表示する
		let num = g_appearanceRanges.includes(opt)
			? (opt === g_stateObj.appearance ? g_hidSudObj.filterPos : defaultFilterPos)
			: (g_hidSudObj.filterPosDefault[opt] ?? 0);
		if (hidSudFlg) {
			num = Math.min(num, 50);
		}
		if (num <= 0) return;

		const numPlus = hidSudFlg ? num : 0;
		const topNum = g_hidSudObj[opt];
		const edges = new Set();
		[0, 1].forEach(s => {
			const [cutTop, cutBottom] = s === topNum ? [num, numPlus] : [numPlus, num];
			arrowSprites[s].style.clipPath = `inset(${cutTop}% 0% ${cutBottom}% 0%)`;
			if (cutTop > 0) edges.add(cutTop);
			if (cutBottom > 0) edges.add(100 - cutBottom);
		});

		const filterCss = g_stateObj.filterLock === C_FLG_OFF ? g_cssObj.life_Failed : g_cssObj.life_Cleared;
		[...edges].forEach((pct, i) => {
			const bar = createColorObject2(`pvFilterBar${i}`, {
				x: 0, y: Math.round(playH * pct / 100), w: playW - 50, h: 4, styleName: `lifeBar`, opacity: 1,
			}, filterCss);
			mainSprite.appendChild(bar);
			filterElms.push(bar);
		});

		// 割合の表示 (最も上のバーの下、右端)
		const viewText = `${num}%` + (g_appearanceRanges.includes(opt) ? `↑↓` : ``);
		const view = createDivCss2Label(`pvFilterView`, viewText, {
			x: playW - 120, y: Math.round(playH * Math.min(...edges) / 100) + 6, w: 100, h: 26, siz: 24, align: C_ALIGN_RIGHT,
		});
		mainSprite.appendChild(view);
		filterElms.push(view);
	};

	/**
	 * Shuffle: 元レーン -> 流れ込み先レーン の対応表を作成
	 * - 並べ替えの決め方は dataLoader.js の get*Style (ゲーム側と共通) を使用
	 * - S-Random/Scatter系は矢印単位で決まるため対応表にならず、ここでは恒等とする (pickShuffleLane で矢印ごとに決定)
	 */
	const makeShuffleDest = opt => {
		let groups = shuffleGroupList;
		let style;
		if (opt === `Mirror`) {
			style = getMirrorStyle(groups)[0];
		} else if (opt === `X-Mirror`) {
			style = getMirrorStyle(groups, true)[0];
		} else if (opt === `Turning`) {
			style = getTurningStyle(groups);
		} else if (opt === `Random`) {
			style = getRandomStyle(groups);
		} else if (opt === `Random+`) {
			groups = [visibleLanes];
			style = getRandomStyle(groups);
		} else {
			return [...Array(laneNum).keys()];
		}
		const dest = [];
		getShuffleIndex(laneNum, groups, style).forEach((src, i) => dest[src] = i);
		return dest;
	};

	/** Shuffle: ノーツ1つ分の着地レーンを決定 (S-Random/Scatter系は矢印ごとに群内 (+は全体) からランダム) */
	const pickShuffleLane = src => {
		const randomFlg = selected.startsWith(`S-Random`) || selected.startsWith(`Scatter`);
		if (!randomFlg) {
			return shuffleDest[src];
		}
		const pool = selected.endsWith(`+`) ? visibleLanes : shuffleGroupList.find(group => group.includes(src));
		// Scatter系は直近2矢印と同じレーンを避ける
		const cands = selected.startsWith(`Scatter`) ? pool.filter(j => !recentLanes.includes(j)) : pool;
		const list = cands.length > 0 ? cands : pool;
		const j = list[Math.floor(Math.random() * list.length)];
		recentLanes = [...recentLanes, j].slice(-2);
		return j;
	};

	/** Flat系のスクロール: ステップゾーンを帯状 (横線2本) に切り替える */
	let flatElms = [];
	const applyFlat = opt => {
		flatElms.forEach(elm => elm.remove());
		flatElms = [];
		const flatFlg = g_helpPreviewDefs[_key]?.currentKey && (_key === `scroll` ? opt : g_stateObj.scroll).endsWith(`Flat`);
		stepElms.forEach((elm, j) => elm.style.display = (flatFlg || !laneVisible[j]) ? C_DIS_NONE : ``);
		if (!flatFlg) return;

		[...new Set(laneInfo.map(lane => lane.layer))].forEach(layer => {
			const top = layer % 2 === 0 ? stepY : revStepY;
			const h = g_stateObj.flatStepHeight;
			[(C_ARW_WIDTH - h) / 2, (C_ARW_WIDTH + h) / 2].forEach((y, k) => {
				const bar = createColorObject2(`pvFlatBar${layer}_${k}`, {
					x: 25, y: top + y, w: playW - 50, h: 1, styleName: `lifeBar`, background: `#999999`
				}, g_cssObj.life_Failed);
				stepSprites[layer].appendChild(bar);
				flatElms.push(bar);
			});
		});
	};

	/** Typeの選択値を、ゲーム側の関数が参照する g_stateObj へ一時的に差し替えて実行 (g_playWindowDir など) */
	const withSub = func => {
		if (!subUse) return func();
		const org = g_stateObj[def.sub];
		g_stateObj[def.sub] = subSelected;
		try {
			return func();
		} finally {
			g_stateObj[def.sub] = org;
		}
	};

	/**
	 * 選択肢の適用
	 * - Motion: 「配列の15がステップゾーン上」として、ステップゾーンからの距離を逆算する
	 *   distance(b) = Σ(speed + motion[i]), i = 16..b (b: 到達までの残りフレーム数)
	 */
	const applyOption = opt => {
		selected = opt;
		resetTransforms();
		applyLayerTrans(opt);
		clearNotes();
		ringPv?.clear();
		if (shuffleFlg) {
			shuffleDest = makeShuffleDest(opt);
			recentLanes = [];
			noteCnt = 0;   // 元レーンの掃引を先頭から始める
		}
		camoMode = camoUse ? opt : C_FLG_OFF;
		if (camoUse) {
			camoPerm = makeCamoPerm();
		}
		effectCls = _key === `effect` ? getEffectClasses(opt) : { arrow: ``, frz: ``, frzArrow: ``, ring: `` };

		// SideScrollのみ矢印を90度回転 (ステップ生成より前に決める)
		rtnOffset = (_key === `playWindow` && opt === `SideScroll` && g_stateObj.rotateEnabled)
			? 90 * (subSelected === C_FLG_REVERSE2 ? -1 : 1) : 0;
		const swapOpt = _key === `swapping` ? opt : C_FLG_OFF;
		assignSwapping(getLaneXs(swapOpt), swapOpt);
		// レーンのレイヤー配置 (StepAreaは選択肢ごと、Shakingは右半分を逆スクロール側へ)
		assignLanes((g_helpPreviewDefs[_key]?.currentKey
			? getScrollLayout(_key === `scroll` ? opt : g_stateObj.scroll,
				_key === `reverse` ? opt : (def.sub === `reverse` ? subSelected : g_stateObj.reverse)) : null)
			?? (_key === `stepArea` ? g_helpStepAreaLayouts[opt] : null)
			?? (def.splitLayer ? [0, 0, 1, 1] : [0, 0, 0, 0])
				.map(val => g_stateObj.reverse === C_FLG_OFF ? val : val ^ 1));
		makeKeyLabels();
		applyFlat(opt);
		if (_key === `stepArea`) {
			runStepArea(opt);
		}
		if (_key === `appearance`) {
			applyAppearance(opt);
		}

		// Motion用の加算フレーム数計算
		const trace = g_motionFunc.get(_key === `motion` ? opt : C_FLG_OFF)(fillArray(101));
		const distRate = _key === `motion` ? (g_settings.motionDistRates[g_settings.motions.indexOf(opt)] ?? 1) : 1;
		const stretchRate = g_headerObj.stretchYRate?.[g_stateObj.scoreId] ?? 1;
		const distY = Math.max(stretchRate, distRate) * (g_posObj.distY || (playH - C_STEP_Y));
		const frameSpd = (_key === `speed` && !writeSpeed ? opt : g_stateObj.speed) * g_headerObj.baseSpeed * 2;
		bStart = C_MOTION_STD_POS + Math.ceil(distY / frameSpd);
		dist = [];
		dist[C_MOTION_STD_POS] = 0;
		for (let b = C_MOTION_STD_POS + 1; b <= bStart; b++) {
			dist[b] = dist[b - 1] + frameSpd + (trace[b] || 0);
		}
		if (_key === `playWindow`) {
			addTransform(`mainSprite`, `playWindow`, withSub(() => g_playWindowFunc.get(opt)()), g_transPriority.playWindow);
		}
		if (ringUse) {
			// ゲーム側 applyRingPlayWindow と同様に、Reverse時の180度回転とPlayWindowをringSpriteへ適用
			if (g_stateObj.reverse === C_FLG_ON) {
				addTransform(`ringSprite`, `ringReverse`, `scaleY(-1)`, g_transPriority.ringReverse);
			}
			if (_key === `playWindow`) {
				addTransform(`ringSprite`, `playWindow`, withSub(() => g_playWindowFunc.get(opt)()), g_transPriority.playWindow);
			}
			ringPv.spawn();
		}
		if (_key === `shaking`) {
			Object.assign(work, { drunkXFlg: true, drunkYFlg: true, drunkAxisFlg: false, drunkRotateFlg: false });
		}
		if (_key === `frzReturn`) {
			frz.seq = null;
			frz.seqNo = 0;
			frz.next = frameCnt + 30;
		}
	};

	const spawnNote = () => {
		// Shuffle: 元レーンを順に (0, 1, 2, ...) 流し、並べ替え後の着地レーンを求める
		const srcNo = shuffleFlg ? noteCnt % visibleLanes.length : (noteCnt * stride) % visibleLanes.length;
		const src = visibleLanes[srcNo];
		if (shuffleFlg && srcNo === 0 && shuffleCnt % 2 === 0 && [`Turning`, `Random`, `Random+`].includes(selected)) {
			// 1周ごとに再抽選し、毎回違う並びになる様子を見せる
			shuffleDest = makeShuffleDest(selected);
		}
		if (srcNo === 0) {
			shuffleCnt++;
		}
		const j = shuffleFlg ? pickShuffleLane(src) : src;
		const lane = laneInfo[j];
		const frzFlg = g_helpPreviewDefs[_key]?.frzUse && noteCnt % 4 === 2;
		const len = frzFlg ? frzLen : 0;
		noteCnt++;

		const el = createEmptySprite(arrowSprites[lane.layer], `pvNote${noteCnt}`, {
			x: lane.x, y: 0, w: C_ARW_WIDTH, h: C_ARW_WIDTH + len,
		});
		const sub = createEmptySprite(el, `pvSub${noteCnt}`, { x: 0, y: 0, w: C_ARW_WIDTH, h: C_ARW_WIDTH + len });

		// setCssMotions と同様に、クラス付与と到達フレーム数に合わせたアニメーション時間を設定
		const duration = `${(bStart - C_MOTION_STD_POS) / g_fps}s`;
		const addEffect = (target, cls) => {
			if (cls !== ``) {
				target.classList.add(cls);
				target.style.animationDuration = duration;
			}
		};

		if (!frzFlg) {
			// Shuffle: 色は元レーンのグループ色 (どのグループから来たかを見せる)、矢印の向きは着地レーン側 (ゲームと同じ)
			sub.appendChild(createColorObject2(`pvNoteTop${noteCnt}`, {
				background: shuffleFlg ? getGroupColor(src) : colors[colorSrc(j)], rotate: getRtn(arrowSrc(j)),
			}));
			addEffect(sub, effectCls.arrow);
		} else {
			const [normalColor, barColor] = frzColorOf(j);
			// CamoufrageType: FrzArrow は帯を隠し、矢印を180度回転して表示 (ゲーム側と同じ)
			const frzCamo = camoUse && subSelected === `FrzArrow`;
			const frzRtn = getRtn(arrowSrc(j), frzCamo && g_stateObj.rotateEnabled ? 180 : 0);
			const makeArrowRoot = (_name, _y) => {
				const root = createEmptySprite(sub, `pv${_name}Root${noteCnt}`, { x: 0, y: _y, w: C_ARW_WIDTH, h: C_ARW_WIDTH });
				root.appendChild(createColorObject2(`pv${_name}${noteCnt}`, { background: normalColor, rotate: frzRtn }));
				addEffect(root, effectCls.frzArrow);
				return root;
			};
			sub.appendChild(createColorObject2(`pvBar${noteCnt}`, {
				x: 5, y: C_ARW_WIDTH / 2 + (lane.dir === 1 ? 0 : -len), w: C_ARW_WIDTH - 10,
				h: len, background: frzCamo ? `#00000000` : barColor, styleName: `frzBar`, opacity: 0.75,
			}));
			makeArrowRoot(`Top`, 0);
			makeArrowRoot(`Btm`, lane.dir === 1 ? len : -len);
			addEffect(sub, effectCls.frz);
		}
		const note = { el, lane, j, src, frzFlg, b: bStart };
		placeNote(note);
		notes.push(note);
	};

	const placeNote = note => {
		const d = dist[note.b];
		note.el.style.top = wUnit(note.lane.dir === 1 ? stepY + d : revStepY - d);
	};

	/** Shaking: ゲーム側の関数を、プレビュー用の状態に一時的に差し替えて実行 */
	const runShaking = () => {
		const orgWork = {};
		Object.keys(work).forEach(key => orgWork[key] = g_workObj[key]);
		const orgState = { layerNum: g_stateObj.layerNum, layerNumDf: g_stateObj.layerNumDf };
		const orgFrame = g_scoreObj.baseFrame;

		Object.assign(g_workObj, work);
		Object.assign(g_stateObj, { layerNum: 2, layerNumDf: 2 });
		g_scoreObj.baseFrame = frameCnt;
		try {
			g_shakingFunc.get(selected)();
		} finally {
			Object.keys(work).forEach(key => work[key] = g_workObj[key]);
			Object.assign(g_workObj, orgWork);
			Object.assign(g_stateObj, orgState);
			g_scoreObj.baseFrame = orgFrame;
		}
	};

	/** FrzReturn: 回転配列・回転軸はゲーム側の定義を使用し、一定間隔で自動実行 */
	const runFrzReturn = () => {
		if (selected === C_FLG_OFF) return;
		if (frz.seq === null) {
			if (frameCnt < frz.next) return;
			const seqs = (g_frzReturnSeqFunc.get(subSelected) ?? g_frzReturnSeqFunc.get(`360deg`))();
			frz.seq = seqs[frz.seqNo++ % seqs.length];
			frz.axes = [...g_frzReturnFunc.get(selected)()].filter(Boolean);
			frz.start = frameCnt;
		}
		const idx = Math.floor((frameCnt - frz.start) * 1000 / g_fps / 20);
		if (idx >= frz.seq.length) {
			frz.seq = null;
			frz.next = frameCnt + 60;
			delTransform(`mainSprite`, `frzReturn`);
			mainSprite.style.opacity = 1;
			return;
		}
		const deg = frz.seq[idx];
		const rad360 = ((deg % 360) + 360) % 360;
		const isBack = frz.axes.some(axis => (axis === `X` || axis === `Y`) && rad360 > 90 && rad360 < 270);
		mainSprite.style.opacity = isBack ? 0.7 : 1;
		addTransform(`mainSprite`, `frzReturn`,
			frz.axes.map(axis => `rotate${axis}(${deg}deg)`).join(` `), g_transPriority.frzReturn);
	};

	const tick = () => {
		if (document.getElementById(`pvFrame`) === null) {
			stop();
			return;
		}
		frameCnt++;
		if (!applyMain && ++autoCnt >= g_limitObj.helpPreviewAutoFrames && g_limitObj.helpPreviewAutoFrames > 0) {
			autoCnt = 0;
			moveOption(1);
		}
		if (frameCnt % noteInterval === 0) {
			spawnNote();
		}
		notes = notes.filter(note => {
			note.b--;
			if (note.b <= C_MOTION_STD_POS) {
				if (note.frzFlg) {
					hitFrz(note.j);
				} else {
					hitArrow(note.j);
				}
				if (shuffleFlg) {
					flashSrc(note.src);
				}
				note.el.remove();
				return false;
			}
			placeNote(note);
			return true;
		});

		// リングの出現・更新
		if (ringUse) {
			if (frameCnt % ringInterval === 0) {
				ringPv.spawn();
			}
			ringPv.update();
		}

		// ヒットモーションの消去 (一定フレームで非表示)
		hitCnts.forEach((cnt, j) => {
			if (cnt > 0 && --hitCnts[j] === 0) {
				hitElms[j].style.opacity = 0;
			}
		});
		frzHitCnts.forEach((cnt, j) => {
			if (cnt > 0 && --frzHitCnts[j] === 0) {
				frzHitElms[j].style.opacity = 0;
			}
		});
		srcFlash.forEach((cnt, j) => {
			if (cnt > 0 && --srcFlash[j] === 0) {
				srcElms[j].style.opacity = srcIdleOpacity;
				srcElms[j].style.backgroundColor = `transparent`;
			}
		});
		if (_key === `shaking` && frameCnt % 2 === 0) {
			runShaking();
		} else if (_key === `frzReturn`) {
			runFrzReturn();
		}
		timerId = g_timerHandler.setTimeout(tick, 1000 / g_fps);
	};

	const stop = () => {
		if (timerId !== null) {
			g_timerHandler.clearTimeout(timerId);
		}
		timerId = null;
		spriteIds.forEach(id => delete g_transforms[id]);
		g_helpPreviewStop = () => true;
		g_helpPreviewMove = _dir => true;
		g_helpPreviewColumn = _dir => true;
	};
	g_helpPreviewStop = stop;

	// ---------------------------------------------------
	// 選択肢ボタン (本体の列と、Typeがある設定のみTypeの列)
	const chipX = baseX + viewW + 15;
	const colMain = createEmptySprite(area, `pvColMain`, { x: chipX, y: 0, w: colW, h: _height });
	const colSub = subUse ? createEmptySprite(area, `pvColSub`, { x: chipX + colW + 6, y: 0, w: colW, h: _height }) : null;

	const makeChips = (_list, _prefix, _onSelect) => {
		const chipH = Math.min(20, Math.floor(_height / _list.length));
		return _list.map((opt, i) =>
			createCss2Button(`${_prefix}${i}`, getStgDetailName(opt), () => _onSelect(opt), {
				x: 0, y: i * chipH, w: colW, h: chipH - 2, siz: 12,
			}, g_cssObj.button_Default));
	};
	const chips = btnUse ? makeChips(optList, `pvChip`, opt => selectMain(opt)) : [];
	const subChips = btnUse && subUse ? makeChips(subList, `pvSubChip`, opt => selectSub(opt)) : [];
	if (btnUse) {
		multiAppend(colMain, ...chips);
		if (subUse) {
			multiAppend(colSub, ...subChips);
		}
	}

	// 設定が使えない場合 (xxxUse: false など) は、設定ボタンと同じく選択できない状態で表示する
	if (applyMain && isSettingDisabled(_key)) {
		chips.forEach(chip => setButtonDisabled(chip, true));
	}
	if ((applySub && isSettingDisabled(def.sub)) || (applyMain && !applySub)) {
		subChips.forEach(chip => setButtonDisabled(chip, true));
	}

	const markChips = () => {
		const mark = (_list, _chips, _current) => _chips.forEach((chip, i) => {
			chip.classList.remove(g_cssObj.button_Default, g_cssObj.button_Setting);
			chip.classList.add(_list[i] === _current ? g_cssObj.button_Setting : g_cssObj.button_Default);
		});
		mark(optList, chips, selected);
		if (subUse) {
			mark(subList, subChips, subSelected);
			colSub.style.opacity = activeCol === 1 ? 1 : 0.5;   // 操作対象でない列は薄く表示
		}
		colMain.style.opacity = subUse && activeCol !== 0 ? 0.5 : 1;
		updateSpeedControls();
		if (g_isDebug) g_idInspector.schedule();
		g_helpSelectHook(subUse ? [selected, subSelected] : [selected], activeCol);
		safeExecuteCustomHooks(`g_customJsObj.helpPreview`, g_customJsObj.helpPreview, _key, selected,
			{ pvFrame, mainSprite, stepSprites, arrowSprites, playW, playH, sub: subSelected });
	};

	// 本体の選択（選択時は自動移動時間を2倍にする）
	const selectMain = opt => {
		if (!setStateValue(_key, opt, applyMain)) return;
		autoCnt = -g_limitObj.helpPreviewAutoFrames;
		activeCol = 0;
		applyOption(opt);
		markChips();
	};

	// Typeの選択 (mustMainがtrueで本体を変更できる場合は、OFF/Default以外にする)
	const selectSub = opt => {
		// 本体を設定へ反映するのに、Typeは反映できない場合 (Type設定が使えないなど) は、本体だけが変わらないよう何も変えない
		if (applyMain && !applySub) return;
		const base = g_helpPreviewDefs[_key]?.mustMain ? optList[1] : optList[0];
		const nextMain = selected === optList[0] && optList.includes(base) ? base : selected;
		if (!setStateValue(def.sub, opt, applySub)) return;
		const main = nextMain !== selected && setStateValue(_key, nextMain, applyMain) ? nextMain : selected;
		autoCnt = -g_limitObj.helpPreviewAutoFrames;
		activeCol = 1;
		subSelected = opt;
		applyOption(main);
		markChips();
	};

	// 上下キー: 操作対象の列の選択肢を前後に動かす (端では反対側へ循環)
	const moveOption = _dir => {
		const opt = optList[nextPos(optList.indexOf(selected), _dir, optList.length)];
		if (!setStateValue(_key, opt, applyMain)) return;
		shuffleCnt = 0;
		applyOption(opt);
		markChips();
	};
	g_helpPreviewMove = _dir => {
		if (subUse && activeCol === 1) {
			selectSub(subList[nextPos(subList.indexOf(subSelected), _dir, subList.length)]);
		} else {
			autoCnt = -g_limitObj.helpPreviewAutoFrames;
			moveOption(_dir);
		}
	};

	// 左右キー: 操作対象の列を切り替える (←: 本体、→: Type)
	g_helpPreviewColumn = _dir => {
		if (!subUse) return;
		activeCol = _dir > 0 ? 1 : 0;
		markChips();
	};

	// 速度の加減速ボタン (Speedのみ。設定画面側の内側ボタンと同じ刻みで変更し、プレビューへ即時反映する)
	if (speedBtnUse && g_headerObj.speedUse && document.getElementById(`lnkSpeed`) !== null && !isRingOnlyScore()) {
		const unitName = ` ${g_lblNameObj.multi}`;
		const speedIndex = () => writeSpeed ? g_settings.speedNum : optList.indexOf(selected);
		const isSpeedBound = _dir =>
			_dir > 0 ? speedIndex() >= optList.length - 1 : speedIndex() <= 0;
		const changeSpeed = _dir => {
			// 上限・下限では反対側へ一周させない
			if (isSpeedBound(_dir)) return;
			autoCnt = -g_limitObj.helpPreviewAutoFrames;
			const step = g_settings.speedTerms[1] * _dir;
			if (writeSpeed) {
				withHelpPaneLock(() => setSetting(step, `speed`, {
					func: () => calculateTotalSpeed(), unitName, roundNum: 5,
				}));
				applyOption(g_stateObj.speed);
			} else {
				applyOption(optList[getNextSettingNum(speedIndex(), optList.length - 1, step, 5)]);
			}
			markChips();
		};
		const lblPvSpeed = createDivCss2Label(`lblPvSpeed`, ``, { x: 0, y: 0, w: colW, h: 22, siz: 14 });
		// 速度の表示が変わったときに支援技術へ伝える (要素は作り直さず、テキストのみ更新される)
		lblPvSpeed.setAttribute(`aria-live`, `polite`);
		multiAppend(colMain,
			lblPvSpeed,
			createCss2Button(`btnPvSpeedUp`, `Speed +`, () => changeSpeed(1), {
				x: 0, y: 26, w: colW, h: 26, siz: 13,
			}, g_cssObj.button_Default),
			createCss2Button(`btnPvSpeedDown`, `Speed -`, () => changeSpeed(-1), {
				x: 0, y: 56, w: colW, h: 26, siz: 13,
			}, g_cssObj.button_Default),
		);
		updateSpeedControls = () => {
			lblPvSpeed.textContent = `${getStgDetailName(writeSpeed ? g_stateObj.speed : selected)}${unitName}`;
			setButtonDisabled(document.getElementById(`btnPvSpeedUp`), isSpeedBound(1));
			setButtonDisabled(document.getElementById(`btnPvSpeedDown`), isSpeedBound(-1));
		};
		// 上キー: 加速、下キー: 減速 (上限・下限では動かさない)
		g_helpPreviewMove = _dir => {
			changeSpeed(-_dir);
		};
	}

	// 初期表示: 現在値
	const current = g_stateObj[_key];
	applyOption(optList.includes(current) ? current : optList[0]);
	markChips();
	timerId = g_timerHandler.setTimeout(tick, 1000 / g_fps);
	return true;
};

/**
 * 詳細ヘルプ内リングプレビューの共通処理 (リング本体・ガイド・ヒットモーションの生成と更新)
 * - makeHelpPreview (矢印プレビューへの重ね表示) と makeRingHelpPreview (リング専用) で共用
 * - 判定はオートプレイ相当 (到達フレームで判定済み扱い。ポインタ判定は再現しない)
 * @param {HTMLDivElement} _sprite リングを配置するスプライト
 * @param {number} _playW プレイ画面の幅
 * @param {number} _playH プレイ画面の高さ
 * @param {object} [object]
 * @param {() => number} [object.getTotal] 出現～到達フレーム数
 * @param {(t: number) => number} [object.getScale] 進行度(0～1) -> 本体の拡大率
 * @param {() => string} [object.getGuideMode] ガイド表示 (ALL / Next / Hidden)
 * @param {() => string} [object.getEffectClass] リング外側に付与するEffectのclass名
 * @returns {{ spawn: Function, update: Function, clear: Function }}
 */
const makeRingPreviewCore = (_sprite, _playW, _playH, {
	getTotal = () => Math.max(Math.round(g_ringObj.baseFrame / g_stateObj.ringSpeed), 1),
	getScale = _t => g_ringObj.startRate + (1 - g_ringObj.startRate) * _t,
	getGuideMode = () => `ALL`,
	getEffectClass = () => ``,
} = {}) => {
	const radius = g_ringObj.radius;
	const color = g_headerObj.baseBrightFlg ? g_ringObj.colorLight : g_ringObj.color;
	const spots = [[0.3, 0.3], [0.65, 0.4], [0.45, 0.62], [0.75, 0.72], [0.25, 0.68], [0.55, 0.25]];
	const holdFrames = 6;   // 到達後に残すフレーム数 (判定の瞬間を見せる)
	let rings = [];
	let fxs = [];
	let ringNo = 0;
	let fxNo = 0;

	const clear = () => {
		rings.forEach(ring => {
			ring.guide.remove();
			ring.root.remove();
		});
		rings = [];
		fxs.forEach(fx => fx.el.remove());
		fxs = [];
	};

	const spawn = () => {
		const [rx, ry] = spots[ringNo % spots.length];
		const no = ++ringNo;
		const d = radius * 2;
		const pos = { x: Math.round(_playW * rx) - radius, y: Math.round(_playH * ry) - radius, w: d, h: d };
		const circle = { borderRadius: `50%`, boxSizing: `border-box` };
		const total = getTotal();
		const guideVisible = getGuideMode() !== `Hidden`;

		// ガイド / リング本体 (外側: Effect用、内側: 拡大用。ゲーム側 makeRing と同じ構成)
		const guide = createEmptySprite(_sprite, `pvRingGuide${no}`, {
			...pos, ...circle, border: `solid ${g_ringObj.lineWidth}px ${g_ringObj.guideColor}`,
			visibility: guideVisible ? `visible` : `hidden`,
		});
		const root = createEmptySprite(_sprite, `pvRingRoot${no}`, pos);
		const body = createEmptySprite(root, `pvRingBody${no}`, {
			x: 0, y: 0, w: d, h: d, ...circle,
			border: `solid ${g_ringObj.lineWidth}px ${color}`,
			transform: `scale(${g_ringObj.startRate})`,
		});
		const effectCls = getEffectClass();
		if (effectCls !== ``) {
			root.classList.add(effectCls);
			root.style.animationDuration = `${total / g_fps}s`;
		}
		rings.push({ guide, root, body, total, cnt: total + 1, guideVisible, x: pos.x, y: pos.y, d, fxDone: false });
	};

	/** 到達時のヒットモーション (プレビューは常にイイ判定の見た目) */
	const addFx = ring => {
		const el = createEmptySprite(_sprite, `pvRingFx${++fxNo}`, {
			x: ring.x, y: ring.y, w: ring.d, h: ring.d,
			borderRadius: `50%`, maskImage: g_ringObj.fxMask, webkitMaskImage: g_ringObj.fxMask,
			opacity: 0.75,
		}, g_cssObj.main_stepIi);
		fxs.push({ el, cnt: 0 });
	};

	const update = () => {
		rings = rings.filter(ring => {
			ring.cnt--;
			if (ring.cnt <= 0 && !ring.fxDone) {
				ring.fxDone = true;
				addFx(ring);
			}
			if (ring.cnt < -holdFrames) {
				ring.guide.remove();
				ring.root.remove();
				return false;
			}
			// 本体の大きさ (cnt === 0 でガイドと一致)
			const t = Math.min(Math.max(1 - ring.cnt / ring.total, 0), 1);
			ring.body.style.transform = `scale(${getScale(t)})`;
			ring.body.style.opacity = ring.cnt > 0 ? 1 : Math.max((holdFrames + ring.cnt) / holdFrames, 0);
			return true;
		});

		// ガイド表示 (ゲーム側 updateRings と同じ条件。Next: 到達済み or 次に判定するリングのみ)
		const mode = getGuideMode();
		const nextRing = rings.find(ring => ring.cnt > 0);
		rings.forEach(ring => {
			const visible = mode === `Hidden` ? false
				: mode === `Next` ? (ring.cnt <= 0 || ring === nextRing) : true;
			if (ring.guideVisible !== visible) {
				ring.guide.style.visibility = visible ? `visible` : `hidden`;
				ring.guideVisible = visible;
			}
		});

		// ヒットモーションの進行
		fxs = fxs.filter(fx => {
			const t = ++fx.cnt / g_ringObj.fxFrames;
			if (t >= 1) {
				fx.el.remove();
				return false;
			}
			fx.el.style.transform = `scale(${1 + g_ringObj.fxScale * t})`;
			fx.el.style.opacity = 0.75 * (1 - t);
			return true;
		});
	};

	return { spawn, update, clear };
};

/**
 * リングノート設定 (RingSpeed / RingGuide) 用の詳細ヘルプ内プレビュー
 * - ゲーム側 makeRing/updateRings と同じ構成 (ガイド円 + 収束する本体円) を縮小表示する
 * - 判定はオートプレイ相当 (到達フレームで判定済み扱い)。ポインタ判定は再現しない
 * - RingSpeed: 現在の倍率での出現～到達フレーム数で収束させる
 * - RingGuide: ガイドの違いが分かるよう、複数のリングが同時に出る固定の速さで表示する
 * @param {HTMLDivElement} _parent オーバーレイ
 * @param {string} _key ringSpeed / ringGuide
 * @param {number} _top 配置Y座標
 * @param {number} _height 領域の高さ
 * @param {object} [_area] 配置領域 (省略時は画面幅から左右30pxを除いた領域)
 * @param {number} [_area.x=30] 配置X座標
 * @param {number} [_area.w=g_sWidth-60] 領域の幅
 * @param {boolean} [_area.apply=false] 選択肢の選択を、実際の設定 (g_stateObj) へ反映するか (反映する場合は自動切替を行わない)
 * @param {boolean} [_area.chips=true] 選択肢ボタンを表示するか
 * @returns {boolean} プレビューを描画したかどうか (領域が小さすぎる場合などは false)
 */
const makeRingHelpPreview = (_parent, _key, _top, _height, { x: areaX = 30, w: areaW = g_sWidth - 60, apply = false, chips: chipsUse = true } = {}) => {
	if (document.getElementById(`pvRingFrame`) !== null) {
		return false;
	}
	const isSpeed = _key === `ringSpeed`;
	const optList = g_settings[`${_key}s`];
	const round2 = _val => Math.round(_val * 100) / 100;
	const sameVal = (_a, _b) => (isSpeed ? round2(_a) === round2(_b) : _a === _b);

	// 設定への反映 (設定画面に対象の設定がある場合のみ)
	const applyMain = apply && hasSettingDef(_key);
	const setStateValue = _val => !applyMain || withHelpPaneLock(() => setSettingValue(_key, _val));

	// チップに出す選択肢 (RingSpeedは数が多いため 0.5x 刻みの代表値のみ)
	const chipList = isSpeed ? optList.filter(val => Math.round(val * 100) % 50 === 0) : optList;

	const playW = g_headerObj.playingWidth || g_sWidth;
	const playH = g_headerObj.playingHeight || g_sHeight;
	const chipW = chipsUse ? 100 : 0;
	if (areaW <= chipW + 15) {
		console.warn(`makeRingHelpPreview: 領域の幅(${areaW}px)が狭すぎます (${_key}: ${chipW + 15}px を超える必要があります)`);
		return false;
	}
	// 選択肢ボタン列と、その下の情報ラベル (高さ32px) が領域内に収まらない場合は描画しない
	const chipH = chipsUse ? Math.min(20, Math.floor(_height / (chipList.length + 2))) : 0;
	if (chipsUse && (chipH < g_limitObj.helpPreviewMinChipH || chipList.length * chipH + 4 + 32 > _height)) {
		console.warn(`makeRingHelpPreview: 領域の高さ(${_height}px)が低すぎます (${_key})`);
		return false;
	}
	const rate = Math.min(g_limitObj.helpPreviewMaxRate, _height / playH, (areaW - chipW - 15) / playW);
	const viewW = Math.round(playW * rate);
	const baseX = Math.max(Math.round((areaW - viewW - chipW - 15) / 2), 0);

	// 領域内のクリックでオーバーレイが閉じないようにする
	const area = createEmptySprite(_parent, `helpPreview`, {
		x: areaX, y: _top, w: areaW, h: _height, pointerEvents: C_DIS_AUTO,
	});
	g_handler.addListener(area, `click`, evt => evt.stopPropagation());

	// ---------------------------------------------------
	// ミニプレイ画面 (縮小表示)
	const scaler = createEmptySprite(area, `pvRingScale`, {
		x: baseX, y: 0, w: playW, h: playH, transform: `scale(${rate})`, transformOrigin: `top left`,
	});
	const pvFrame = createEmptySprite(scaler, `pvRingFrame`, {
		w: playW, h: playH, background: g_headerObj.baseBrightFlg ? `#eeeeee` : `#111111`,
		border: `1px solid #444444`, boxSizing: `border-box`, overflow: `hidden`,
	});
	const ringSprite = createEmptySprite(pvFrame, `pvRingSprite`, { w: playW, h: playH });

	// ---------------------------------------------------
	// プレビュー状態
	const guideDuration = 90, guideInterval = 28;   // RingGuide用 (同時に3個前後出る)
	const speedInterval = 45;                       // RingSpeed用

	let selected = isSpeed
		? (optList.find(val => sameVal(val, g_stateObj.ringSpeed)) ?? optList[0])
		: (optList.includes(g_stateObj.ringGuide) ? g_stateObj.ringGuide : optList[0]);
	let frameCnt = 0;
	let autoCnt = 0;
	let timerId = null;

	const getTotal = () => isSpeed ? Math.max(Math.round(g_ringObj.baseFrame / selected), 1) : guideDuration;
	const getInterval = () => isSpeed ? speedInterval : guideInterval;
	const guideMode = () => isSpeed ? `ALL` : selected;

	const core = makeRingPreviewCore(ringSprite, playW, playH, { getTotal, getGuideMode: guideMode });

	// ---------------------------------------------------
	// 選択肢ボタン
	const colMain = createEmptySprite(area, `pvColMain`, {
		x: chipsUse ? baseX + viewW + 15 : Math.max(areaW - 100, 0), y: chipsUse ? 0 : _height - 32, w: 100, h: chipsUse ? _height : 32,
	});
	const getChipName = opt => isSpeed ? `${opt} ${g_lblNameObj.multi}` : getStgDetailName(opt);
	const chips = chipsUse ? chipList.map((opt, i) =>
		createCss2Button(`pvRingChip${i}`, getChipName(opt), () => selectOption(opt), {
			x: 0, y: i * chipH, w: chipW, h: chipH - 2, siz: 12,
		}, g_cssObj.button_Default)) : [];
	multiAppend(colMain, ...chips);
	// 設定が使えない場合 (xxxUse: false など) は、設定ボタンと同じく選択できない状態で表示する
	if (applyMain && isSettingDisabled(_key)) {
		chips.forEach(chip => setButtonDisabled(chip, true));
	}

	// RingSpeed: 現在の倍率と出現～到達フレーム数
	const lblInfo = createDivCss2Label(`pvRingInfo`, ``, {
		x: 0, y: chipsUse ? chipList.length * chipH + 4 : 0, w: 100, h: 32, siz: 12, align: C_ALIGN_LEFT,
	});
	colMain.appendChild(lblInfo);

	const markChips = () => {
		chips.forEach((chip, i) => {
			chip.classList.remove(g_cssObj.button_Default, g_cssObj.button_Setting);
			chip.classList.add(sameVal(chipList[i], selected) ? g_cssObj.button_Setting : g_cssObj.button_Default);
		});
		lblInfo.textContent = isSpeed ? `${round2(selected)} ${g_lblNameObj.multi} (${getTotal()}f)` : ``;
		if (g_isDebug) g_idInspector.schedule();
		g_helpSelectHook([selected], 0);
		safeExecuteCustomHooks(`g_customJsObj.helpPreview`, g_customJsObj.helpPreview, _key, selected,
			{ pvFrame, ringSprite, playW, playH });
	};

	const applyOption = opt => {
		selected = opt;
		core.clear();
		frameCnt = 0;
		core.spawn();
	};
	const selectOption = opt => {
		if (!setStateValue(opt)) return;
		autoCnt = -g_limitObj.helpPreviewAutoFrames;
		applyOption(opt);
		markChips();
	};

	// 上下キー: RingSpeedは内側ボタンと同じ5つ刻み (0.25x)、RingGuideは1つずつ
	const moveOption = _step => {
		const idx = Math.max(optList.findIndex(val => sameVal(val, selected)), 0);
		const opt = optList[nextPos(idx, _step, optList.length)];
		if (!setStateValue(opt)) return;
		applyOption(opt);
		markChips();
	};
	// 自動切替: RingSpeedは代表値 (チップ) を順に巡回
	const autoOption = () => {
		if (!isSpeed) {
			moveOption(1);
			return;
		}
		const next = chipList.find(val => round2(val) > round2(selected));
		applyOption(next ?? chipList[0]);
		markChips();
	};

	const stop = () => {
		if (timerId !== null) {
			g_timerHandler.clearTimeout(timerId);
		}
		timerId = null;
		g_helpPreviewStop = () => true;
		g_helpPreviewMove = _dir => true;
		g_helpPreviewColumn = _dir => true;
	};
	g_helpPreviewStop = stop;
	g_helpPreviewMove = _dir => {
		autoCnt = -g_limitObj.helpPreviewAutoFrames;
		moveOption(_dir * (isSpeed ? g_settings.ringSpeedTerms[1] : 1));
	};

	const tick = () => {
		if (document.getElementById(`pvRingFrame`) === null) {
			stop();
			return;
		}
		frameCnt++;
		if (!applyMain && g_limitObj.helpPreviewAutoFrames > 0 && ++autoCnt >= g_limitObj.helpPreviewAutoFrames) {
			autoCnt = 0;
			autoOption();
		}
		if (frameCnt % getInterval() === 0) {
			core.spawn();
		}
		core.update();
		timerId = g_timerHandler.setTimeout(tick, 1000 / g_fps);
	};

	// 初期表示: 現在の設定値
	applyOption(selected);
	markChips();
	timerId = g_timerHandler.setTimeout(tick, 1000 / g_fps);
	return true;
};

/**
 * 設定名の置き換え処理（未指定時は原則g_lblNameObjの値を使用、明示的な指定がある場合のみ元の名前を返却）
 * @param {string} _name 
 * @returns {string}
 */
const getStgDetailName = _name => {
	return g_lblNameObj[`u_${_name}`] !== undefined && (
		g_presetObj.lblRenames === undefined ||
		g_presetObj.lblRenames[g_currentPage] === undefined ||
		g_presetObj.lblRenames[g_currentPage]
	) ? g_lblNameObj[`u_${_name}`] : _name;
};

// 設定ボタンとプレビューで、同じ刻み・丸め処理を使う
const getNextSettingNum = (settingNum, settingMax, _scrollNum, roundNum) => {
	// _roundNum単位で丸める
	if (roundNum > 0 && _scrollNum >= roundNum) {
		settingNum = Math.floor(settingNum / roundNum) * roundNum;
	} else if (roundNum > 0 && -_scrollNum >= roundNum) {
		settingNum = Math.ceil(settingNum / roundNum) * roundNum;
	}

	if (_scrollNum > 0) {
		settingNum = (settingNum === settingMax ? 0 : Math.min(settingNum + _scrollNum, settingMax));
	} else if (_scrollNum < 0) {
		settingNum = (settingNum === 0 ? settingMax : Math.max(settingNum + _scrollNum, 0));
	}
	return settingNum;
};

/**
 * 設定メイン・汎用
 * @param {number} _scrollNum
 * @param {string} _settingName
 * @param {Function} [func=()=>true] 設定ボタンを押した後の追加処理
 * @param {string} [unitName=''] 設定の単位名
 * @param {number} [roundNum=0] 設定スキップ間隔の丸め基準数
 */
const setSetting = (_scrollNum, _settingName, { func = () => true, unitName = ``, roundNum = 0, maxSiz = g_limitObj.setLblSiz } = {}) => {
	const settingNum = getNextSettingNum(g_settings[`${_settingName}Num`],
		g_settings[`${_settingName}s`].length - 1, _scrollNum, roundNum);
	applySettingNum(_settingName, settingNum, { func, unitName, maxSiz });
};

/**
 * 設定を、設定リストの指定した番号の値にする (設定ボタンの表示・概要・詳細ヘルプの更新を含む)
 * - setSetting (前後に動かす) と、setSettingValue (値を指定する) の共通処理
 * @param {string} _settingName 設定名
 * @param {number} _settingNum 設定リスト (g_settings.xxxs) の番号
 * @param {object} [object]
 * @param {Function} [object.func] 値を変えた後の追加処理
 * @param {string} [object.unitName] 単位名
 * @param {number} [object.maxSiz] 設定ボタンの最大フォントサイズ
 */
const applySettingNum = (_settingName, _settingNum, { func = () => true, unitName = ``, maxSiz = g_limitObj.setLblSiz } = {}) => {
	g_stateObj[_settingName] = g_settings[`${_settingName}s`][_settingNum];
	g_settings[`${_settingName}Num`] = _settingNum;

	const settingName = `${getStgDetailName(g_stateObj[_settingName])}${unitName}` +
		`${g_localStorage[_settingName] === g_stateObj[_settingName] ? ' *' : ''}`;
	const lnkName = `lnk${toCapitalize(_settingName)}`;
	document.getElementById(lnkName).textContent = settingName;
	$id(lnkName).fontSize = wUnit(getFontSize2(settingName, parseFloat($id(lnkName).width), { maxSiz }));

	func();

	if (document.getElementById(`settingSumSprite`) !== null) {
		updateSettingSummary();
	}
	notifySettingChange(_settingName);
};

/**
 * 無効化用ラベル作成
 * @param {string} _id 
 * @param {number} _heightPos 
 * @param {string} _defaultStr 
 * @returns {HTMLDivElement}
 */
const makeDisabledLabel = (_id, _heightPos, _defaultStr) =>
	createDivCss2Label(_id, _defaultStr, {
		x: g_limitObj.setLblLeft, y: g_limitObj.setLblHeight * _heightPos,
	}, g_cssObj.settings_Disabled);

/**
 * 保存済みリバース取得処理
 * @param {object} _localStorage 保存先のローカルストレージ名
 * @param {string} _extraKeyName 特殊キー名(通常キーは省略)
 */
const getKeyReverse = (_localStorage, _extraKeyName = ``) => {
	if (_localStorage[`reverse${_extraKeyName}`] !== undefined && g_headerObj.reverseUse) {
		g_stateObj.reverse = _localStorage[`reverse${_extraKeyName}`] ?? C_FLG_OFF;
		g_settings.reverseNum = roundZero(g_settings.reverses.findIndex(reverse => reverse === g_stateObj.reverse));
	} else {
		setReverseDefault();
	}
};

/**
 * リバースのデフォルト化処理
 */
const setReverseDefault = () => {
	g_stateObj.reverse = C_FLG_OFF;
	g_settings.reverseNum = 0;
};

const setReverse = _btn => {
	if (!g_settings.scrolls.includes(C_FLG_REVERSE) && g_headerObj.reverseUse) {
		g_settings.reverseNum = (g_settings.reverseNum + 1) % 2;
		g_stateObj.reverse = g_settings.reverses[g_settings.reverseNum];
		setReverseView(_btn);
		updateSettingSummary();
		notifySettingChange(`reverse`);
	}
};

const setReverseView = _btn => {
	_btn.classList.replace(g_cssObj[`button_Rev${g_settings.reverses[(g_settings.reverseNum + 1) % 2]}`],
		g_cssObj[`button_Rev${g_settings.reverses[g_settings.reverseNum]}`]);
	if (!g_settings.scrolls.includes(C_FLG_REVERSE) && g_headerObj.reverseUse) {
		_btn.textContent = `${g_lblNameObj.Reverse}:${getStgDetailName(g_stateObj.reverse)}`;
	} else {
		_btn.textContent = `X`;
		setReverseDefault();
	}
};

/**
 * ゲージ設定切替後の設定処理
 */
const setGauge = () => {
	const value = g_gaugeResolvedObj[g_stateObj.scoreId][g_stateObj.gauge];
	g_stateObj.lifeMode = (value.Border === `x` ? C_LFE_SURVIVAL : C_LFE_BORDER);
	g_stateObj.lifeBorder = (value.Border === `x` ? 0 : value.Border);
	g_stateObj.lifeInit = value.Init;
	g_stateObj.lifeRcv = value.Recovery;
	g_stateObj.lifeDmg = value.Damage;
	g_stateObj.lifeVariable = value.Variable;
	gaugeFormat(
		g_stateObj.lifeMode,
		g_stateObj.lifeBorder,
		g_stateObj.lifeRcv,
		g_stateObj.lifeDmg,
		g_stateObj.lifeInit,
		g_stateObj.lifeVariable
	);
};

/**
 * ゲージ設定の詳細表示を整形
 * @param {string} _mode 
 * @param {number} _border 
 * @param {number} _rcv 
 * @param {number} _dmg 
 * @param {number} _init 
 * @param {string} _lifeValFlg 
 * @param {string} ゲージ詳細表示用のhtml（互換のため。利用なしでも作成される）
 */
const gaugeFormat = (_mode, _border, _rcv, _dmg, _init, _lifeValFlg) => {
	const initVal = g_headerObj.maxLifeVal * _init / 100;
	const borderVal = g_headerObj.maxLifeVal * _border / 100;

	// 整形用にライフ初期値を整数、回復・ダメージ量を小数第2位に丸める
	const init = Math.round(initVal);
	const borderText = (_mode === C_LFE_BORDER && _border !== 0 ? Math.round(borderVal) : `-`);
	const round2 = _val => Math.round(_val * 100) / 100;

	let rcvText = round2(_rcv), dmgText = round2(_dmg);
	let realRcv = _rcv, realDmg = _dmg;
	const allCnt = sumData(g_detailObj.arrowCnt[g_stateObj.scoreId]) +
		(g_headerObj.frzStartjdgUse ? 2 : 1) * sumData(g_detailObj.frzCnt[g_stateObj.scoreId]) +
		g_detailObj.ringCnt[g_stateObj.scoreId];

	// ゲージ設定が矢印数依存の場合、実際の値に変換して表示する
	// 表示上、計算した値は小数第二位までの表示とする（それ以外はそのまま）
	if (_lifeValFlg === C_FLG_ON) {
		rcvText = ``, dmgText = ``;
		if (allCnt > 0) {
			realRcv = Math.min(calcLifeVal(_rcv, allCnt), g_headerObj.maxLifeVal);
			realDmg = Math.min(calcLifeVal(_dmg, allCnt), g_headerObj.maxLifeVal);
			rcvText = `${realRcv.toFixed(2)}<br>`;
			dmgText = `${realDmg.toFixed(2)}<br>`;
		}
		rcvText += `<span class="settings_lifeVal">(${round2(_rcv)})</span>`;
		dmgText += `<span class="settings_lifeVal">(${round2(_dmg)})</span>`;
	}

	// 達成率(Accuracy)・許容ミス数の計算
	const [rateText, allowableCntsText] = getAccuracy(borderVal, realRcv, realDmg, initVal, allCnt);
	g_workObj.requiredAccuracy = rateText;

	// createDiv が付与するインラインの配置・サイズ指定を解除し、CSSクラス側のレイアウトを使う
	const reset = { position: ``, left: ``, top: ``, width: ``, height: `` };
	const labelReset = { ...reset, fontSize: ``, fontFamily: ``, textAlign: `` };

	// このテーブルのみpointer-eventsを有効にする（オンマウス許可）
	deleteChildspriteAll(`lblGauge2`);
	const cover = createEmptySprite(lblGauge2, `gaugeDivCover`,
		{ ...reset, pointerEvents: C_DIS_AUTO }, `settings_gaugeDivCover`);

	const cell = (_id, _text, _classes, _style = {}) =>
		createDivCss2Label(_id, _text, { ...labelReset, ..._style }, `settings_gaugeDivTableCol`, ..._classes);

	// ラベル行
	const lblTable = createEmptySprite(cover, `lblGaugeDivTable`, reset, `settings_gaugeDivTable`);
	const lblBaseClass = [`settings_gaugeEtc`];
	multiAppend(lblTable,
		cell(`lblGaugeStart`, g_lblNameObj.g_start, [`settings_gaugeStart`]),
		cell(`lblGaugeBorder`, g_lblNameObj.g_border, lblBaseClass),
		cell(`lblGaugeRecovery`, g_lblNameObj.g_recovery, lblBaseClass),
		cell(`lblGaugeDamage`, g_lblNameObj.g_damage, lblBaseClass),
		cell(`lblGaugeRate`, g_lblNameObj.g_rate, lblBaseClass),
	)

	// 値行
	const dataTable = createEmptySprite(cover, `dataGaugeDivTable`, reset, `settings_gaugeDivTable`);
	const dataBaseClass = [`settings_gaugeVal`, `settings_gaugeEtc`];
	multiAppend(dataTable,
		cell(`dataGaugeStart`, `${init}/${g_headerObj.maxLifeVal}`,
			[`settings_gaugeVal`, `settings_gaugeStart`]),
		cell(`dataGaugeBorder`, `${borderText}`, dataBaseClass),
		cell(`dataGaugeRecovery`, `${rcvText}`, dataBaseClass),
		cell(`dataGaugeDamage`, `${dmgText}`, dataBaseClass),
		cell(`dataGaugeRate`, `${rateText}<br><span style="font-size: 10px;">${allowableCntsText}</span>`,
			dataBaseClass, { lineHeight: `12px` }),
	)
	return lblGauge2.innerHTML;
};

/**
 * 達成率、許容ミス数の取得
 * @param {number} _border 
 * @param {number} _rcv 
 * @param {number} _dmg 
 * @param {number} _init 
 * @param {number} _allCnt 
 * @returns {string[]}
 */
const getAccuracy = (_border, _rcv, _dmg, _init, _allCnt) => {
	const justPoint = _rcv + _dmg > 0 ? Math.max(_border - _init + _dmg * _allCnt, 0) / (_rcv + _dmg) : 0;
	const minRecovery = (_border === 0 ? Math.floor(justPoint + 1) : Math.ceil(justPoint));
	const rate = Math.max(minRecovery / _allCnt * 100, 0);
	let rateText = _allCnt > 0 ? (rate <= 100 ? `${rate.toFixed(2)}%` : `<span class="settings_lifeVal">${rate.toFixed(2)}%</span>`) : `----`;

	// 許容ミス数の計算
	const allowableCnts = Math.min(_allCnt - minRecovery, _allCnt);
	let allowableCntsText = _allCnt > 0 && allowableCnts !== 0
		? (allowableCnts > 0 ? `${allowableCnts}miss↓` : `(${allowableCnts}miss)`)
		: ``;

	if ((_rcv === 0 && _dmg === 0) || _rcv < 0 || _dmg < 0) {
		rateText = `----`;
		allowableCntsText = ``;
	}
	return [rateText, allowableCntsText];
};

/**
 * 空押し判定の設定
 * @param {HTMLDivElement} _btn
 */
const setExcessive = (_btn, _val) => {
	const curExcessive = Number(g_settings.excessiveNum);
	g_settings.excessiveNum = _val !== undefined ? Number(_val) : (curExcessive + 1) % 2;
	g_stateObj.excessiveChgFlg = _val === undefined;
	if (g_stateObj.excessiveChgFlg) {
		g_stateObj.excessiveScoreId = g_stateObj.scoreId;
	}
	g_stateObj.excessive = g_settings.excessives[g_settings.excessiveNum];
	updateSettingSummary();
	_btn.classList.replace(g_cssObj[`button_Rev${g_settings.excessives[curExcessive]}`],
		g_cssObj[`button_Rev${g_settings.excessives[g_settings.excessiveNum]}`]);
	notifySettingChange(`excessive`);
};

/**
 * 保存済みキーコンフィグ取得処理
 * @param {object} _localStorage 保存先のローカルストレージ名
 * @param {string} _extraKeyName 特殊キー名(通常キーは省略)
 */
const getKeyCtrl = (_localStorage, _extraKeyName = ``) => {
	g_keyObj.storagePtn = _localStorage[`keyCtrlPtn${_extraKeyName}`];
	const basePtn = `${g_keyObj.currentKey}_${g_keyObj.storagePtn}`;
	if (g_keyObj[`keyCtrl${basePtn}`] === undefined || hasVal(g_keyObj[`transKey${basePtn}`])) {
		return;
	}
	const baseKeyNum = g_keyObj[`${g_keyObj.defaultProp}${basePtn}`].length;

	if (_localStorage[`keyCtrl${_extraKeyName}`]?.[0].length > 0) {
		const prevPtn = g_keyObj.currentPtn;
		g_keyObj.currentPtn = -1;
		const copyPtn = `${g_keyObj.currentKey}_-1`;
		g_keyObj[`keyCtrl${copyPtn}`] = [...Array(baseKeyNum)].map(() => []);
		g_keyObj[`keyCtrl${copyPtn}d`] = [...Array(baseKeyNum)].map(() => []);

		for (let j = 0; j < baseKeyNum; j++) {
			for (let k = 0; k < g_keyObj[`keyCtrl${basePtn}`][j].length; k++) {
				g_keyObj[`keyCtrl${copyPtn}d`][j][k] = g_keyObj[`keyCtrl${copyPtn}`][j][k] = _localStorage[`keyCtrl${_extraKeyName}`][j][k];
			}
		}

		const isUpdate = prevPtn !== -1 && g_keyObj.prevKey !== g_keyObj.currentKey;
		g_keyCopyLists.multiple.filter(header => g_keyObj[`${header}${basePtn}`] !== undefined && isUpdate)
			.forEach(header => g_keyObj[`${header}${copyPtn}`] = structuredClone(g_keyObj[`${header}${basePtn}`]));
		g_keyCopyLists.simple.filter(header => g_keyObj[`${header}${basePtn}`] !== undefined && isUpdate)
			.forEach(header => g_keyObj[`${header}${copyPtn}`] = g_keyObj[`${header}${basePtn}`]);

		g_keycons.groups.forEach(type => {
			let maxPtn = 0;
			while (g_keyObj[`${type}${basePtn}_${maxPtn}`] !== undefined) {
				maxPtn++;
			}
			for (let j = 0; j < maxPtn; j++) {
				g_keyObj[`${type}${copyPtn}_${j}`] = structuredClone(g_keyObj[`${type}${basePtn}_${j}`]);
			}
			g_keyObj[`${type}${copyPtn}_0d`] = structuredClone(g_keyObj[`${type}${copyPtn}_0`]);
		});
	}
};

/**
 * 設定・オプション表示用ボタン
 * @param {string} _id 
 * @param {string} _name 初期設定文字
 * @param {number} _heightPos 上からの配置順
 * @param {Function} _func 通常ボタン処理
 * @param {number} [object.x]
 * @param {number} [object.y]
 * @param {number} [object.w]
 * @param {number} [object.h]
 * @param {number} [object.siz]
 * @param {Function} [object.cxtFunc] 右クリック時の処理
 * @param {...any} [object.rest]
 * @param {...any} _classes 追加するクラス
 * @returns {HTMLDivElement}
 */
const makeSettingLblCssButton = (_id, _name, _heightPos, _func, {
	x = g_limitObj.setLblLeft, y = g_limitObj.setLblHeight * _heightPos,
	w = g_limitObj.setLblWidth, h = g_limitObj.setLblHeight, siz = g_limitObj.setLblSiz,
	cxtFunc = () => true, ...rest
} = {}, ..._classes) =>
	createCss2Button(_id, _name, _func, {
		x, y, w, h, siz: getFontSize2(_name, w, { maxSiz: siz }), cxtFunc, ...rest
	}, g_cssObj.button_Default, ..._classes);

/**
 * 譜面変更セレクター用ボタン
 * @param {string} _id
 * @param {string} _name 初期設定文字
 * @param {number} _heightPos 上からの配置順
 * @param {Function} _func
 * @param {number} [object.x]
 * @param {number} [object.h]
 * @param {number} [object.y=h*_heightPos]
 * @param {number} [object.w]
 * @param {number} [object.siz]
 * @param {string} [object.btnStyle='Default']
 * @returns {HTMLDivElement}
 */
const makeDifLblCssButton = (_id, _name, _heightPos, _func, {
	x = 0, h = g_limitObj.setLblHeight, y = h * _heightPos,
	w = g_limitObj.difSelectorWidth, siz = g_limitObj.difSelectorSiz, btnStyle = `Default`,
} = {}) =>
	createCss2Button(_id, _name, _func, {
		x, y, w, h, siz, borderStyle: `solid`, title: g_msgObj[_id] ?? ``,
	}, g_cssObj[`button_${btnStyle}`], g_cssObj.button_ON);

/**
 * 設定・オプション用の設定変更ミニボタン
 * @param {string} _id 
 * @param {string} _directionFlg 表示用ボタンのどちら側に置くかを設定。(R, RR:右、L, LL:左)
 * @param {number} _heightPos 上からの配置順
 * @param {Function} _func 
 * @param {number} [object.dx=0]
 * @param {number} [object.dy=0]
 * @param {number} [object.dw=0]
 * @param {number} [object.dh=0]
 * @param {number} [object.dsiz=0]
 * @param {string} [object.visibility='visible']
 * @returns {HTMLDivElement}
 */
const makeMiniCssButton = (_id, _directionFlg, _heightPos, _func, {
	dx = 0, dy = 0, dw = 0, dh = 0, dsiz = 0, visibility = `visible`,
} = {}) =>
	createCss2Button(`${_id}${_directionFlg}`, g_settingBtnObj.chara[_directionFlg], _func, {
		x: g_settingBtnObj.pos[_directionFlg] + dx, y: g_limitObj.setLblHeight * _heightPos + dy,
		w: g_limitObj.setMiniWidth + dw, h: g_limitObj.setLblHeight + dh, siz: g_limitObj.setLblSiz + dsiz, visibility,
	}, g_cssObj.button_Mini);

/*-----------------------------------------------------------*/
/* Scene : SETTINGS-DISPLAY [lemon] */
/*-----------------------------------------------------------*/

const settingsDisplayInit = () => {

	const divRoot = beginSettingScreen(`settingsDisplay`);

	// 譜面初期情報ロード許可フラグ
	g_canLoadDifInfoFlg = false;

	// タイトル文字描画
	divRoot.appendChild(getTitleDivLabel(`lblTitle`, g_lblNameObj.display, 0, 15, `settings_Display`));

	// オプションボタン用の設置
	createSettingsDisplayWindow(divRoot);

	// ショートカットキーメッセージ
	multiAppend(divRoot,
		createDescDiv(`scMsg`, g_lblNameObj.sdShortcutDesc),
		createCss2Button(`btnDisplayPreview`, `↓ Preview`, _evt => {
			toggleDisplayPreview();
		}, g_lblPosObj.btnDisplayPreview, g_cssObj.button_Setting),
	);
	createScText(btnDisplayPreview, `DisplayPreview`, { displayName: `settingsDisplay`, targetLabel: `btnDisplayPreview`, x: -25 });

	// ユーザカスタムイベント(初期)
	safeExecuteCustomHooks(`g_customJsObj.settingsDisplay`, g_customJsObj.settingsDisplay);

	// ボタン描画
	commonSettingBtn();

	// ガイド
	divRoot.appendChild(createCss2Button(`btnGuide`, g_lblNameObj.b_guide,
		() => openGuide(`settingsDisplay`), g_lblPosObj.btnGuide, g_cssObj.button_Setting)
	);

	// キー操作イベント（デフォルト）
	setShortcutEvent(g_currentPage);
	finishSettingScreen();

	safeExecuteCustomHooks(`g_skinJsObj.settingsDisplay`, g_skinJsObj.settingsDisplay);

	// 初回ガイド (スキン側で位置が動く場合があるため、最後に表示)
	if (!isGuideSeen(`settingsDisplay`)) {
		openGuide(`settingsDisplay`);
	}
};

/** プレビューウィンドウのルートdiv */
let g_previewRoot = null;

/** オーバーレイ表示中のDisplayプレビュー部品 */
let g_displayPreview = null;

/** プレビュー内の各UIオブジェクトの現在座標 */
const g_previewPos = {
	arrowJdg: { x: null, y: null },   // 通常判定キャラクタ・コンボ
	frzJdg: { x: null, y: null },     // フリーズ判定キャラクタ・コンボ
	shortcut: { x: null, y: null },
};

/**
 * プレビューのトグル（表示 / 非表示）
 */
const toggleDisplayPreview = () => {
	if (g_previewRoot && document.getElementById(`displayPreviewOverlay`)) {
		closeDisplayPreview();
		g_currentPage = `settingsDisplay`;
	} else {
		openDisplayPreview();
		g_currentPage = `displayPreview`;
	}
	setShortcutEvent(g_currentPage, () => true, { displayFlg: false });
};

/**
 * プレビューオーバーレイを開く
 */
const openDisplayPreview = () => {
	const divRoot = document.getElementById(`divRoot`);
	if (!divRoot) return;

	// 既存があれば削除
	closeDisplayPreview();

	// ============================================================
	// オーバーレイ本体
	// ============================================================
	const overlay = createEmptySprite(divRoot, `displayPreviewOverlay`, {
		w: g_sWidth, h: g_sHeight, background: g_headerObj.baseBrightFlg ? `#eeeeeeee` : `#111111dd`, pointerEvents: C_DIS_AUTO,
	});
	g_previewRoot = overlay;
	multiAppend(overlay,
		createDivCss2Label(`lblDisplayPreview`, `Display Preview`,
			g_lblPosObj.lblDisplayPreview, g_cssObj.settings_Display),
		createCss2Button(`btnDisplayPreview2`, `↑ Preview`, _evt => {
			toggleDisplayPreview();
		}, g_lblPosObj.btnDisplayPreview, g_cssObj.button_Setting),
		createCss2Button(`btnDisplayReset`, `Reset`, _evt => {
			if (resetDisplayPreviewPositions()) {
				closeDisplayPreview();
				openDisplayPreview();
			}
		}, g_lblPosObj.btnDisplayReset, g_cssObj.button_Reset),
		createDescDiv(`lblDisplayPreviewMsg`, g_lblNameObj.displayPreviewDesc),
	);
	if (g_headerObj.scAreaWidth > 0) {
		overlay.appendChild(createDescDiv(`lblDisplayPreviewMsg2`, g_lblNameObj.displayPreviewDesc2));
	}
	createScText(btnDisplayReset, `DisplayPreviewReset`, { displayName: `displayPreview`, targetLabel: `btnDisplayReset`, x: -15 });

	// Displayプレビュー部品をオーバーレイ全体に配置する
	g_displayPreview = createDisplayPreview(overlay, { w: g_sWidth, h: g_sHeight, rate: 0.8 });
};

/**
 * Displayプレビューでドラッグ調整したオブジェクトの位置を初期状態に戻す
 * @returns {boolean} リセットした場合は true (確認でキャンセルした場合は false)
 */
const resetDisplayPreviewPositions = () => {
	if (!window.confirm(g_msgObj.displayPreviewResetConfirm)) {
		return false;
	}
	Object.assign(g_diffObj, g_diffInitObj);
	Object.keys(g_diffInitObj).forEach(key => {
		g_localStorage[key] = g_diffInitObj[key];
	});
	Object.keys(g_previewPos).forEach(key => g_previewPos[key] = { x: null, y: null });
	return true;
};

/**
 * Displayプレビュー部品を作成する (指定した領域にプレイ画面を縮小表示する)
 * - 判定キャラクタ・ショートカット・速度変更表示はドラッグで位置を調整できる
 * - 関係する設定が変更されたら、自動で再描画する
 * @param {HTMLElement} _parent 配置先
 * @param {object} [_pos] 配置・大きさ
 * @param {number} [_pos.x=0]
 * @param {number} [_pos.y=0]
 * @param {number} [_pos.w=g_sWidth]
 * @param {number} [_pos.h=g_sHeight]
 * @param {number} [_pos.rate] 縮小率 (省略時は領域に収まる率)
 * @param {boolean} [_pos.toggleOnClick=false] 要素を直接触って、対応する表示設定のON/OFFを切り替えられるようにするか
 * @param {boolean} [_pos.toggleHint=false] 切り替えられる要素を破線枠 (ホバーで実線) と案内表示で示すか
 * @returns {{root: HTMLElement, refresh: Function, remove: Function}}
 */
const createDisplayPreview = (_parent, { x = 0, y = 0, w = g_sWidth, h = g_sHeight, rate, toggleOnClick = false, toggleHint = false } = {}) => {
	const playW = g_headerObj.playingWidth || g_sWidth;
	const playH = g_headerObj.playingHeight || g_sHeight;
	const scale = rate ?? Math.min(w / playW, h / playH);

	// ペイン自体はクリックを通し、ドラッグ可能な要素だけを操作できるようにする
	// (オーバーレイ表示で、閉じる・リセットボタンを遮らないため)
	const root = createEmptySprite(_parent, `displayPreviewPane`, {
		x, y, w, h, overflow: `hidden`, pointerEvents: C_DIS_NONE,
	});
	const frame = createEmptySprite(root, `previewFrame`, {
		x: Math.round((w - playW * scale) / 2), y: Math.round((h - playH * scale) / 2),
		w: playW, h: playH,
		background: g_headerObj.baseBrightFlg ? `#eeeeee` : `#111111`,
		border: `1px solid #444444`,
		boxSizing: `border-box`,
		transform: `scale(${scale})`,
		transformOrigin: `top left`,
	});

	// 進行中のプレビュー要素ジェスチャの後始末 (再描画・削除時にまとめて取り消すため)
	const activeGestures = new Set();
	const cancelGestures = () => [...activeGestures].forEach(end => end());

	let toggleHintEl = null;
	if (toggleOnClick && toggleHint) {
		// タッチでも分かるよう、プレビュー左上に短い案内を出す (操作は通す)
		const hint = createDivCss2Label(`previewToggleHint`, g_lblNameObj.previewToggleHint,
			{ x: 4, y: 4, w: Math.min(w - 8, 280), h: 18, siz: 11, align: C_ALIGN_LEFT });
		Object.assign(hint.style, {
			width: `auto`, maxWidth: wUnit(Math.min(w - 8, 320)),
			background: `rgba(0,0,0,0.55)`, color: `#ffffff`, borderRadius: `4px`,
			padding: `1px 6px`, pointerEvents: C_DIS_NONE, whiteSpace: `nowrap`, overflow: `hidden`,
		});
		root.appendChild(hint);
		toggleHintEl = hint;
	}

	const refresh = () => {
		if (!root.isConnected) {
			return;
		}
		// 再描画で要素が消える前に、進行中のジェスチャを取り消す (windowリスナーを残さない)
		cancelGestures();
		deleteChildspriteAll(`previewFrame`);
		buildPreviewUI(frame, playW, playH, scale);
		if (toggleOnClick) {
			// プレビュー要素を直接触って、対応する表示設定のON/OFFを切り替える
			// (ドラッグ可能な要素は、移動量が小さい場合だけクリックとして扱う)
			const toggleTargets = {
				d_stepzone: `[id^="previewStep"], #previewDisableBox_StepZone, #previewDisableBox_StepZone_Rev`,
				d_judgment: `[id^="previewGrp_"], #previewDisableBox_Judgment`,
				d_lifegauge: `#previewLifeBack, #previewLifeBar, #previewLifeNum, #previewDisableBox_LifeGauge`,
				d_score: `[id^="previewScore"], #previewDisableBox_Score`,
				d_musicinfo: `#previewCredit, #previewDifName, #previewTime1, #previewTime2, #previewGauge, #previewDisableBox_MusicInfo, #previewDisableBox_GaugeName`,
			};
			// 変更が無効な設定 (xxxUse: false の常時表示・非表示、リングのみの譜面など) は、
			// 値を変えられないため、押せる表示 (破線枠・pointer・案内) も付けない
			// (stepSetting 側でも弾かれるが、見た目と実態を合わせる。ドラッグ可能な要素の位置調整は従来どおり)
			const enabledTargets = Object.entries(toggleTargets)
				.filter(([name]) => hasSettingDef(name) && !isSettingDisabled(name));
			if (toggleHintEl !== null) {
				toggleHintEl.style.display = enabledTargets.length > 0 ? `` : C_DIS_NONE;
			}
			enabledTargets.forEach(([name, selector]) => {
				frame.querySelectorAll(selector).forEach(el => {
					el.style.pointerEvents = C_DIS_AUTO;
					el.style.cursor = `pointer`;
					el.title = `${getSettingLabel(name)}: ${g_stateObj[name]}`
						+ (toggleHint ? ` (${g_lblNameObj.cardToggleHint})` : ``);
					if (toggleHint) {
						// 押せる要素が分かるよう常時うっすら破線枠を出し、ホバーで実線にする
						// (OFF時の「✕ ○○」表示も同じ対象に含まれる)
						const hintColor = g_headerObj.baseBrightFlg ? `rgba(204,102,0,0.65)` : `rgba(255,204,102,0.65)`;
						el.style.outline = `2px dashed ${hintColor}`;
						el.style.outlineOffset = `-2px`;
						el.addEventListener(`mouseenter`, () => { el.style.outlineStyle = `solid`; });
						el.addEventListener(`mouseleave`, () => { el.style.outlineStyle = `dashed`; });
					}
					// 主ボタン (タッチ含む) の、ほぼ動かさない操作だけをクリックとして扱う
					// (ドラッグして開始位置付近へ戻して離した場合も、途中の最大移動量で切り替えを抑止する)
					let downPos = null;
					let downId = null;
					let maxDist = 0;
					const trackMove = e => {
						if (downPos !== null && e.pointerId === downId) {
							maxDist = Math.max(maxDist, Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y));
						}
					};
					const endGesture = () => {
						downPos = null;
						downId = null;
						activeGestures.delete(endGesture);
						window.removeEventListener(`pointermove`, trackMove, true);
						window.removeEventListener(`pointerup`, finishGesture, true);
						window.removeEventListener(`pointercancel`, finishGesture, true);
					};
					// 要素の外で離した場合も後始末できるよう、終了は window のキャプチャ段階で受ける
					// (ドラッグできない要素では pointerup が要素に届かず、リスナーが残って積み上がるため。
					//  切り替えは、要素の上で離した場合だけ行う)
					const finishGesture = e => {
						if (downPos === null || e.pointerId !== downId) {
							return;
						}
						const toggleFlg = e.type === `pointerup` && e.button === 0 && maxDist < 5
							&& Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) < 5
							&& (e.target === el || el.contains(e.target));
						endGesture();
						if (toggleFlg) {
							// 切り替えはドラッグ終了処理の後に回す
							// (windowキャプチャで先に切り替えると、プレビュー再構築でドラッグ側リスナーが消え、
							//  5px未満ドラッグの位置保存がされず元の位置に戻ってしまうため)
							setTimeout(() => stepSetting(name, 1), 0);
						}
					};
					el.addEventListener(`pointerdown`, e => {
						if (e.button !== 0 || downPos !== null) {
							return;
						}
						downPos = { x: e.clientX, y: e.clientY };
						downId = e.pointerId;
						maxDist = 0;
						activeGestures.add(endGesture);
						// ドラッグ処理が伝播を止めても移動量と終了を追えるよう、window のキャプチャ段階で受ける
						window.addEventListener(`pointermove`, trackMove, true);
						window.addEventListener(`pointerup`, finishGesture, true);
						window.addEventListener(`pointercancel`, finishGesture, true);
					});
				});
			});
		}
	};
	refresh();

	// プレビューに反映される設定が変わったら再描画する
	// (譜面切り替え時は d_stepzone の通知で再描画される)
	const unsubscribe = onSettingChange([
		`d_stepzone`, `d_judgment`, `d_lifegauge`, `d_score`, `d_musicinfo`,
		`opacity`, `hitPosition`, `frzReturn`, `speedChange`, `speed`, `ringSpeed`,
	], refresh);

	return {
		root,
		refresh,
		remove: () => {
			unsubscribe();
			cancelGestures();
			g_handler.removeByContainer(root);
			root.remove();
		},
	};
};

/**
 * プレビューオーバーレイを閉じる
 */
const closeDisplayPreview = () => {
	g_displayPreview?.remove();
	g_displayPreview = null;
	const overlay = document.getElementById(`displayPreviewOverlay`);
	if (overlay) {
		deleteChildspriteAll(`displayPreviewOverlay`);
		overlay.remove();
	}
	g_previewRoot = null;
};

/**
 * プレビュー内のUI要素を構築する
 * @param {HTMLElement} _frame     プレイ画面フレーム要素
 * @param {number}      _playW     プレイ幅(px)
 * @param {number}      _playH     プレイ高さ(px)
 * @param {number}      [_scale=0.8] フレームの縮小率 (ドラッグ時の移動量の換算に使う)
 */
const buildPreviewUI = (_frame, _playW, _playH, _scale = 0.8) => {

	// --- Display設定の現在値を取得 ---
	const d = {
		stepzone: g_stateObj.d_stepzone,
		judgment: g_stateObj.d_judgment,
		lifegauge: g_stateObj.d_lifegauge,
		score: g_stateObj.d_score,
		musicinfo: g_stateObj.d_musicinfo,
	};

	const disableBox = (_name, { x, y, w, h } = {}) =>
		createDivCss2Label(`previewDisableBox_${_name}`, `${g_emojiObj.crossMark} ${_name}`, {
			x, y, w, h, background: `rgba(0,0,0,0.5)`, border: `1px dashed #555555`,
			size: 32, color: `#cccccc`, align: C_ALIGN_LEFT,
		});

	// ============================================================
	// ステップゾーン（中央横帯）
	// ============================================================
	const stepY = g_posObj.stepY ?? C_STEP_Y;
	const revStepY = g_posObj.reverseStepY;
	const hitPos = g_stateObj.hitPosition ?? 0;

	// 簡易ステップゾーン（7レーン分）
	const laneCount = 7;
	const laneW = 50;
	const totalW = laneCount * laneW;
	const startX = Math.round((_playW - totalW) / 2);

	if (d.stepzone === C_FLG_OFF) {
		multiAppend(_frame,
			disableBox(`StepZone`, { x: Math.round(_playW / 2 - 200), y: stepY, w: 400, h: 50 }),
			disableBox(`StepZone_Rev`, { x: Math.round(_playW / 2 - 200), y: C_STEP_Y + revStepY, w: 400, h: 50 }),
		);
	} else {
		for (let j = 0; j < laneCount; j++) {
			createEmptySprite(_frame, `previewStep${j}`, {
				x: startX + j * laneW + 2, y: stepY + 2, w: laneW - 4, h: laneW - 4,
				background: `rgba(100,100,200,0.25)`,
				border: `1px solid rgba(150,150,255,0.5)`,
			});
			createEmptySprite(_frame, `previewStepR${j}`, {
				x: startX + j * laneW + 2, y: C_STEP_Y + revStepY + 2, w: laneW - 4, h: laneW - 4,
				background: `rgba(200,100,100,0.20)`,
				border: `1px solid rgba(255,150,150,0.4)`,
			});
		}
	}

	// ============================================================
	// HitPosition を視覚化する判定基準ライン
	// ============================================================
	// 通常譜面用の判定ライン（赤または目立つ色で、レーン幅全体をカバー）
	// 上から下に流れる場合、hitPosがプラスなら「ステップゾーンより下」にラインが来る
	const lineNormal = createEmptySprite(_frame, `previewHitPosLine`, {
		x: startX,
		y: stepY + Math.round(laneW / 2) + hitPos, // ステップゾーンの中心 + hitPos 
		w: totalW,
		h: 2, // 2pxの横線
		background: `#33aaff`,
		boxShadow: `0 0 4px #33aaff`, // ネオンっぽく光らせて目立たせる
	});

	// 青いラインの右端（totalW から10pxほど外側）に数値を表示
	multiAppend(
		lineNormal,
		createDivCss2Label(`previewHitPosTitle`, `Hit`, {
			...g_lblPosObj.previewHitPosText, x: -60, y: -14, align: C_ALIGN_RIGHT,
		}),
		createDivCss2Label(`previewHitPosTitle2`, `Position`, {
			...g_lblPosObj.previewHitPosText, x: -60, y: -2, align: C_ALIGN_RIGHT,
		}),
		createDivCss2Label(`previewHitPosText`, `${hitPos > 0 ? '+' : ''}${hitPos}px↑↓`, {
			...g_lblPosObj.previewHitPosText, x: totalW + 5, y: -8, align: C_ALIGN_LEFT,
		}),
	);

	// リバース譜面用の判定ライン
	// 下から上に流れる場合、hitPosがプラスなら「ステップゾーンより上（座標としてはマイナス）」に来る
	createEmptySprite(_frame, `previewHitPosLineRev`, {
		x: startX,
		y: (C_STEP_Y + revStepY) + Math.round(laneW / 2) - hitPos, // ステップゾーンの中心 - hitPos
		w: totalW,
		h: 2,
		background: `#ffaa00`,
		boxShadow: `0 0 4px #ffaa00`,
	});

	// ============================================================
	// 判定エリア（ドラッグ可能）
	// ============================================================
	if (d.judgment === C_FLG_OFF) {
		_frame.appendChild(disableBox(`Judgment`, {
			x: Math.round(_playW / 2 - 220), y: Math.round((_playH + (g_posObj?.stepYR ?? 0)) / 2 - 60), w: 440, h: 120,
		}));
	} else {
		const opacity = g_stateObj.opacity / 100;
		const jdgCenterY = Math.round((_playH + (g_posObj?.stepYR ?? 0)) / 2);
		const groupW = 370;
		const groupH = 51;

		const jdgSettings = [
			{
				key: `arrowJdg`,
				stdYOffset: -60,
				offsetX: g_diffObj.arrowJdgX ?? 0,
				offsetY: g_diffObj.arrowJdgY ?? 0,
				chara: d.judgment === C_FLG_ON ? g_lblNameObj.j_ii : ``,
				css: [g_cssObj.common_ii, g_cssObj.common_kita], // [chara, combo]
				toast: g_lblNameObj.arrowJdgUpdate,
			},
			{
				key: `frzJdg`,
				stdYOffset: 10,
				offsetX: g_diffObj.frzJdgX ?? 0,
				offsetY: g_diffObj.frzJdgY ?? 0,
				chara: d.judgment === C_FLG_ON ? g_lblNameObj.j_kita : ``,
				css: [g_cssObj.common_kita, g_cssObj.common_ii],
				toast: g_lblNameObj.frzJdgUpdate,
			}
		];

		jdgSettings.forEach(item => {

			const stdX = Math.round(_playW / 2 - (item.key === `arrowJdg` ? 220 : 120));
			const initX = g_previewPos[item.key].x ?? (stdX + item.offsetX);
			const initY = g_previewPos[item.key].y ?? (jdgCenterY + item.offsetY + item.stdYOffset);

			// グループコンテナの生成
			const group = createEmptySprite(_frame, `previewGrp_${item.key}`, {
				x: initX, y: initY, w: groupW, h: groupH, pointerEvents: C_DIS_AUTO,
			});

			// ラベル類の配置
			multiAppend(group,
				createDivCss2Label(`previewChara_${item.key}`, item.chara, {
					x: 0, y: 0, w: g_limitObj.jdgCharaWidth, h: g_limitObj.jdgCharaHeight,
					siz: g_limitObj.jdgCharaSiz, opacity,
				}, item.css[0]),
				createDivCss2Label(`previewCombo_${item.key}`, d.judgment === C_FLG_ON ? `5 Combo!!` : ``, {
					x: 170, y: 0, w: g_limitObj.jdgCharaWidth, h: g_limitObj.jdgCharaHeight,
					siz: g_limitObj.jdgCharaSiz, opacity,
				}, item.css[1]),
				createDivCss2Label(`previewDiff_${item.key}`, `Fast 3 Frames`, {
					x: 170, y: 25, w: g_limitObj.jdgCharaWidth, h: g_limitObj.jdgCharaHeight,
					siz: g_limitObj.mainSiz, color: `#ff9966`, opacity,
				}, g_cssObj.common_fast),
			);

			// ドラッグ機能を付与
			makeElementDraggable(group, item.key, _playW, _playH, { w: groupW, h: groupH, scale: _scale }, {
				toastTitle: item.toast,
				getStdPos: () => ({
					x: stdX,
					y: Math.round(jdgCenterY + item.stdYOffset),
				}),
			});
		});
	}

	// ============================================================
	// ライフゲージ（左縦帯）
	// ============================================================
	if (d.lifegauge === C_FLG_OFF) {
		_frame.appendChild(disableBox(`LifeGauge`, g_lblPosObj.previewLifeDisabled));
	} else {
		multiAppend(_frame,
			createDivCss2Label(`previewLifeBack`, ``, g_lblPosObj.previewLifeBack, g_cssObj.life_Background),
			createDivCss2Label(`previewLifeBar`, ``, g_lblPosObj.previewLifeBar, g_cssObj.life_Cleared),
			createDivCss2Label(`previewLifeNum`, `700`, g_lblPosObj.previewLifeNum, g_cssObj.life_Cleared),
		);
	}

	// ============================================================
	// スコア・判定カウンタ（右端縦列）
	// ============================================================
	if (d.score === C_FLG_OFF) {
		_frame.appendChild(disableBox(`Score`, g_lblPosObj.previewScoreDisabled));

		if (g_stateObj.frzReturn !== C_FLG_OFF) {
			_frame.appendChild(disableBox(`FrzReturnBar`, g_lblPosObj.previewLifeFrzDisabled));
		}
	} else {
		const scoreItems = [
			{ name: `ii`, cnt: `5` },
			{ name: `shakin`, cnt: `0` },
			{ name: `matari`, cnt: `0` },
			{ name: `shobon`, cnt: `0` },
			{ name: `uwan`, cnt: `0` },
			{ name: `combo`, cnt: `5` },
			{},
			{ name: `kita`, cnt: `5` },
			{ name: `iknai`, cnt: `0` },
			{ name: `combo`, cnt: `5` },
		];
		const sx = _playW - 110 + g_headerObj.scAreaWidth;
		scoreItems.forEach((item, i) => {
			_frame.appendChild(
				createDivCss2Label(`previewScore${i}`, item.cnt || ``, {
					x: sx + 50, y: 20 * (i + 1), w: 50, h: 20,
					siz: 16, align: `right`,
				}, g_cssObj[`common_${item.name}`]),
			);
		});

		// FrzReturn用ゲージ
		if (g_stateObj.frzReturn !== C_FLG_OFF) {
			multiAppend(_frame,
				createDivCss2Label(`previewFrzLifeBack`, ``, g_lblPosObj.previewFrzLifeBack, g_cssObj.life_Background),
				createDivCss2Label(`previewFrzLifeBar`, ``, g_lblPosObj.previewFrzLifeBar, g_cssObj.life_frzNormal),
			);
		}
	}

	// ============================================================
	// 曲名・制作者（左下）
	// ============================================================
	if (d.musicinfo === C_FLG_OFF) {
		_frame.appendChild(disableBox(`MusicInfo`, g_lblPosObj.previewMusicInfoDisabled));
		_frame.appendChild(disableBox(`GaugeName`, g_lblPosObj.previewGaugeNameDisabled));
	} else {
		const creditName = `Sample Music / Artist Name`;
		const difName = `[7key / Normal]`;
		const checkMusicSiz = (_text, _siz) =>
			getFontSize2(_text, g_headerObj.playingWidth - g_headerObj.customViewWidth - 125, { maxSiz: _siz });

		multiAppend(_frame,
			createDivCss2Label(`previewCredit`, creditName, {
				...g_lblPosObj.lblCredit, siz: checkMusicSiz(creditName, g_limitObj.musicTitleSiz)
			}),
			createDivCss2Label(`previewDifName`, difName, {
				...g_lblPosObj.lblDifName, siz: checkMusicSiz(difName, 12)
			}),
			createDivCss2Label(`previewTime1`, `0:04 /`, g_lblPosObj.lblTime1),
			createDivCss2Label(`previewTime2`, `2:54`, g_lblPosObj.lblTime2),

			// ゲージ設定名
			createDivCss2Label(`previewGauge`, `Original`, g_lblPosObj.lblGaugeMode),
		)
	}

	// ============================================================
	// ショートカット表示
	// ============================================================
	const scGroup = createEmptySprite(_frame, `previewScGroup`, {
		x: g_sWidth + g_headerObj.scAreaWidth - 85 + g_diffObj.shortcutX,
		y: _playH - 100 + g_diffObj.shortcutY, w: 80, h: 100, pointerEvents: C_DIS_AUTO,
	});
	multiAppend(scGroup,
		createDivCss2Label(`lblTitleBack`, `[${g_lblNameObj.l_titleBack}]`, {
			...g_lblPosObj.lblMainScHeader, x: 0, y: 0,
		}),
		createDivCss2Label(`lblTitleBackSc`, g_isMac ? `Shift+${g_kCd[g_headerObj.keyRetry]}` : g_kCd[g_headerObj.keyTitleBack], {
			...g_lblPosObj.lblMainScKey, x: 0, y: 15,
			fontWeight: g_headerObj.keyTitleBack === C_KEY_TITLEBACK ? `normal` : `bold`,
		}),
		createDivCss2Label(`lblRetry`, `[${g_lblNameObj.l_retry}]`, {
			...g_lblPosObj.lblMainScHeader, x: 0, y: 35,
		}),
		createDivCss2Label(`lblRetrySc`, g_kCd[g_headerObj.keyRetry], {
			...g_lblPosObj.lblMainScKey, x: 0, y: 50,
			fontWeight: g_headerObj.keyRetry === C_KEY_RETRY ? `normal` : `bold`,
		}),
		createDivCss2Label(`lblPause`, `[${g_lblNameObj.l_pause}]`, {
			...g_lblPosObj.lblMainScHeader, x: 0, y: 70,
		}),
		createDivCss2Label(`lblPauseSc`, g_kCd[g_headerObj.keyPause], {
			...g_lblPosObj.lblMainScKey, x: 0, y: 85,
			fontWeight: g_headerObj.keyPause === C_KEY_PAUSE ? `normal` : `bold`,
		}),
	);
	const scConfig = {
		toastTitle: g_lblNameObj.shortcutUpdate,
		getStdPos: () => ({
			x: g_sWidth + g_headerObj.scAreaWidth - 85,
			y: _playH - 100
		}),
	};
	makeElementDraggable(scGroup, `shortcut`, _playW, _playH, { w: 80, h: 100, scale: _scale }, scConfig);

	// ============================================================
	// 速度の変更表示
	// ============================================================
	if (g_headerObj.speedChangeUse && g_stateObj.speedChange === C_FLG_ON) {
		const ringOnlyFlg = isRingOnlyScore();
		const ringUseFlg = hasRingNotes();
		const speedTxt = (_name, _base) => `${_name}: ${_base.toFixed(2)}x → ${(_base * 1.5).toFixed(2)}x`;
		const lblList = [
			...(ringOnlyFlg ? [] : [speedTxt(`Speed`, g_stateObj.speed)]),
			...(ringUseFlg ? [speedTxt(`RingSpeed`, g_stateObj.ringSpeed)] : []),
		];
		const font = getBasicFont();
		const siz = lblList.length > 1 ? 14 : 16;
		const labelSlotW = g_sWidth / lblList.length;
		// 本番と同じ位置に文字を配置し、ドラッグ範囲は文字列の幅に合わせる
		const labels = lblList.map((txt, i) => {
			const w = Math.ceil(getStrWidth(txt, siz, font));
			return { txt, x: labelSlotW * (i + 0.5) - w / 2, w };
		});
		const stdX = Math.floor(Math.min(...labels.map(({ x }) => x)));
		const groupW = Math.ceil(Math.max(...labels.map(({ x, w }) => x + w))) - stdX;
		// 本番の画面座標をプレイ領域内の相対座標に変換する
		const stdY = g_sHeight - 60 - g_headerObj.playingY;
		const speedGroup = createEmptySprite(_frame, `previewSpeedGroup`, {
			x: stdX + g_diffObj.speedUpX, y: stdY + g_diffObj.speedUpY, w: groupW, h: 20,
			pointerEvents: C_DIS_AUTO,
		});
		labels.forEach(({ txt, x, w }, i) => speedGroup.appendChild(createDivCss2Label(`lblSpeedChange${i}`, txt, {
			x: x - stdX, y: 0, w, h: 20, siz, align: C_ALIGN_CENTER, whiteSpace: `nowrap`,
		})));
		makeElementDraggable(speedGroup, `speedUp`, _playW, _playH, { w: groupW, h: 20, scale: _scale }, {
			toastTitle: g_lblNameObj.speedUpdate,
			getStdPos: () => ({ x: stdX, y: stdY }),
		});
	}

	// ユーザカスタムイベント(プレビュー表示用)
	safeExecuteCustomHooks(`g_customJsObj.displayPreview`, g_customJsObj.displayPreview, _frame, _playW, _playH);
};

/**
 * プレビューが表示されたまま、HitPositionのラインだけを動かす
 * @param {number} _newHitPos 新しい g_stateObj.hitPosition の値
 */
const updatePreviewHitPositionLine = (_newHitPos) => {

	// 表示用の文字列を作成（例: "+15px", "-8px", "0px"）
	const sign = _newHitPos > 0 ? `+` : ``;
	const textValue = `${sign}${_newHitPos}px↑↓`;

	// 1. 各種基準座標を再取得（buildPreviewUI 内の計算ロジックと同期）
	const stepY = g_posObj.stepY ?? C_STEP_Y;
	const revStepY = g_posObj.reverseStepY;
	const laneW = 50;

	// 2. DOM要素を直接取得
	const lineNormal = document.getElementById(`previewHitPosLine`);
	const lineReverse = document.getElementById(`previewHitPosLineRev`);
	const textNormal = document.getElementById(`previewHitPosText`);

	// 3. プレビューが表示されている場合のみ、style.top を直接書き換える
	if (lineNormal) {
		const newY = stepY + Math.round(laneW / 2) + _newHitPos;
		lineNormal.style.top = wUnit(newY);
	}
	if (textNormal) {
		textNormal.textContent = textValue;
	}

	if (lineReverse) {
		const newY = (C_STEP_Y + revStepY) + Math.round(laneW / 2) - _newHitPos;
		lineReverse.style.top = wUnit(newY);
	}
};

/**
 * 要素をドラッグ可能にする（汎用ユーティリティ）
 * @param {HTMLElement} _target ドラッグ対象の要素
 * @param {string} _key 座標保存用のキー（g_previewPosオブジェクトのプロパティ名）
 * @param {number} _playW 制限範囲の幅
 * @param {number} _playH 制限範囲の高さ
 * @param {object} _bounds 要素自体のサイズ { w, h, scale } (はみ出し防止用)
 * @param {object} _config 座標反映ルールオブジェクト
 */
const makeElementDraggable = (_target, _key, _playW, _playH, _bounds, _config) => {
	let dragging = false;
	let dragStartX = 0, dragStartY = 0;
	let elemStartX = 0, elemStartY = 0;
	let dragScale = 0;

	const boundsW = _bounds?.w ?? _target.offsetWidth ?? 0;
	const boundsH = _bounds?.h ?? _target.offsetHeight ?? 0;
	const scale = _bounds?.scale ?? 0.8;

	// ドラッグハンドル（薄い枠）を作成
	const handleId = _target.id ? `handle_${_target.id}` : `dragHandle_${Math.random().toString(36).slice(2, 9)}`;
	_target.style.cursor = `grab`;
	_target.style.touchAction = `none`;

	const bgColor = g_headerObj.baseBrightFlg ? `0,0,0` : `255,255,255`;
	createEmptySprite(_target, handleId, {
		x: 0, y: 0, w: boundsW, h: boundsH,
		border: `1px dashed rgba(${bgColor},0.3)`,
		boxSizing: `border-box`, borderRadius: `2px`,
		background: `rgba(${bgColor},0.04)`,
	});

	g_handler.addListener(_target, `pointerdown`, _evt => {
		dragging = true;
		dragStartX = _evt.clientX;
		dragStartY = _evt.clientY;
		elemStartX = parseInt(_target.style.left, 10) || 0;
		elemStartY = parseInt(_target.style.top, 10) || 0;
		dragScale = scale * g_pseudoFullscreen.getScale();
		_target.style.cursor = `grabbing`;
		_target.setPointerCapture(_evt.pointerId);
		_evt.stopPropagation();
	});

	g_handler.addListener(_target, `pointermove`, _evt => {
		if (!dragging) return;

		// 拡縮率が変わった場合（疑似フルスクリーンの再計算）は、現在位置を基準に再設定
		const totalScale = scale * g_pseudoFullscreen.getScale();
		if (totalScale !== dragScale) {
			dragScale = totalScale;
			dragStartX = _evt.clientX;
			dragStartY = _evt.clientY;
			elemStartX = parseInt(_target.style.left, 10) || 0;
			elemStartY = parseInt(_target.style.top, 10) || 0;
		}

		// 1. マウスの実際の移動量を計算
		const mouseDx = _evt.clientX - dragStartX;
		const mouseDy = _evt.clientY - dragStartY;

		// 2. 【最重要】スケール逆算して、縮小空間内の移動量に変換
		//    疑似フルスクリーン時は祖先要素の拡縮率も加味する
		const dx = mouseDx / totalScale;
		const dy = mouseDy / totalScale;

		// 3. 境界値制限
		const minX = g_headerObj.playingLayout ? -g_headerObj.scAreaWidth : 0;
		const newX = Math.max(minX, Math.min(_playW + g_headerObj.scAreaWidth - boundsW, elemStartX + dx));
		const newY = Math.max(0, Math.min(_playH - boundsH, elemStartY + dy));

		_target.style.left = wUnit(newX);
		_target.style.top = wUnit(newY);
		_evt.stopPropagation();
	});

	g_handler.addListener(_target, `pointerup`, _evt => {
		if (!dragging) return;
		dragging = false;
		_target.style.cursor = `grab`;

		const finalX = parseInt(_target.style.left, 10) || 0;
		const finalY = parseInt(_target.style.top, 10) || 0;

		if (g_previewPos[_key]) {
			g_previewPos[_key].x = finalX;
			g_previewPos[_key].y = finalY;
		}
		if (_config) {
			applyElementPositionToGame(finalX, finalY, _config, _key);
		}
		_evt.stopPropagation();
	});

	g_handler.addListener(_target, `pointercancel`, _evt => {
		dragging = false;
		_target.style.cursor = `grab`;
	});
};

/**
 * ドラッグ結果の座標をゲーム本体の設定に汎用的に反映する
 * @param {number} _x 確定したframe相対X
 * @param {number} _y 確定したframe相対Y
 * @param {object} _config 反映用の設定オブジェクト
 * @param {string} _key 保存用キー(g_diffObjのプロパティ名の接頭辞)
 */
const applyElementPositionToGame = (_x, _y, _config, _key) => {

	// 1. 各要素固有の「標準座標（基準点）」を計算
	const std = _config.getStdPos();

	// 2. オフセット（差分）を計算
	const diffX = _x - std.x;
	const diffY = _y - std.y;

	// 3. 指定された保存先にオフセットを格納
	g_diffObj[`${_key}X`] = diffX;
	g_diffObj[`${_key}Y`] = diffY;
	g_localStorage[`${_key}X`] = diffX;
	g_localStorage[`${_key}Y`] = diffY;

	// 4. トースト表示 (通知が不要な要素なら省略可能にする)
	if (_config.toastTitle) {
		showToast(`${_config.toastTitle}: dX=${diffX}, dY=${diffY}`);
	}
};

/**
 * 画面上部に一時的なトーストメッセージを表示する
 * @param {string} _msg
 */
const showToast = _msg => {
	const existing = document.getElementById(`previewToast`);
	if (existing) existing.remove();

	const toast = createDivCss2Label(`previewToast`, _msg, {
		x: g_btnX() + g_btnWidth() / 2, y: 50, w: g_btnWidth() / 2, h: 10, siz: 12,
		transform: `translateX(-50%)`,
		background: `rgba(0,40,80,0.92)`,
		color: `#aaddff`,
		border: `1px solid #3366aa`,
		borderRadius: `6px`,
		padding: `6px 16px`,
		fontFamily: `monospace`,
		whiteSpace: `nowrap`,
		pointerEvents: C_DIS_NONE,
		transition: `opacity 0.4s`,
		opacity: `1`,
	});
	divRoot.appendChild(toast);
	g_timerHandler.setTimeout(() => { toast.style.opacity = `0`; }, 2200);
	g_timerHandler.setTimeout(() => { if (toast.parentNode) toast.remove(); }, 2700);
};

/**
 * 設定・オプション画面のラベル・ボタン処理の描画
 * @param {Object} _sprite 基準とするスプライト(ここで指定する座標は、そのスプライトからの相対位置)
 * @param {object} [object]
 * @param {boolean} [object.createRingSettings] リング設定 (RingSpeed / RingGuide) を作成するか
 *   (既定: 選択中の譜面にリングノートがある場合のみ。譜面切り替えで画面を作り直さない場合は true にし、
 *   リングノートが無い譜面では無効化された状態で保持する)
 */
const createSettingsDisplayWindow = (_sprite, { createRingSettings = hasRingNotes() } = {}) => {

	// 前回の画面で登録したDisplayボタンの表示切替関数を破棄
	Object.keys(g_displayDisabledViews).forEach(key => delete g_displayDisabledViews[key]);
	Object.keys(g_displaySyncViews).forEach(key => delete g_displaySyncViews[key]);

	/**
	 * Display表示/非表示ボタン
	 * @param {string} _name 
	 * @param {number} _heightPos 縦位置
	 * @param {number} _widthPos 横位置
	 */
	// Displayグループ (StepZone〜FilterLine) は、sidemenu/tileの一覧・カードで親1項目に束ねる
	// (デフォルト画面のボタン・枠・ショートカットは従来どおり個別)
	const displayGroupNames = [`stepZone`, `judgment`, `lifeGauge`, `score`, `musicInfo`, `filterLine`];
	const registerDisplayGroup = () => {
		if (g_settingDefs.d_displayGroup !== undefined) {
			return;
		}
		const children = displayGroupNames.map(name => `d_${name.toLowerCase()}`);
		const summary = () => {
			// 全ての子設定が選択不可の場合は「ー」とし、詳細はDisplay Previewだけ表示する
			if (displayGroupNames.every(name => !g_headerObj[`${name}Use`])) {
				return `ー`;
			}
			const onNum = children.filter(child => g_stateObj[child] !== C_FLG_OFF).length;
			return onNum === children.length ? C_FLG_ON : onNum === 0 ? C_FLG_OFF : `${onNum}/${children.length} ON`;
		};
		g_settingDefs.d_displayGroup = {
			name: `d_displayGroup`, page: g_currentPage, unitName: ``, skipTerms: fillArray(3, 1),
			label: `Display`, helpKey: `d_displayGroup`, children,
			isAvailable: () => true,
			list: () => [],
			value: summary,
			text: summary,
			// 親の値変更はサブメニュー (子設定) で行うため、全パターン走査はしない
			change: () => { },
			set: () => { },
		};
	};

	const makeDisplayButton = (_name, _heightPos, _widthPos) => {

		// Background は背景・マスク (d_background) と歌詞 (d_lyrics) のグループ設定
		const bgFlg = _name === `background`;
		const flg = bgFlg ? getBackgroundCombo() : g_stateObj[`d_${_name.toLowerCase()}`];
		const linkId = `lnk${_name}`;

		/**
		 * 使用できない場合の表示 (「設定名:ON/OFF」の灰色ラベル)
		 * - 設定自体が使えない場合 (xxxUse: false) と、リングのみの譜面などで無効にする場合で共通
		 */
		const makeDisabledDisplayLabel = (_id, _stateText, _flg, _extraStyle = {}) =>
			createDivCss2Label(_id, `${g_lblNameObj[`d_${toCapitalize(_name)}`]}:${_stateText}`, {
				x: 30 + 180 * _widthPos, y: 3 + 20 * _heightPos,
				w: 170, siz: g_limitObj.difSelectorSiz, ..._extraStyle,
			}, g_cssObj[`button_Disabled${_flg}`]);

		// ArrowEffect は Effect の値で arrowEffectUse が切り替わるため、元の使用可否でボタンを作り、
		// 使えない間は setDisplayDisabled で無効表示にする (DisplayとEx-Settingsを同時に保持する画面でも戻せるようにするため)
		const useFlg = _name === `arrowEffect`
			? g_headerObj.arrowEffectUseOrg ?? g_headerObj.arrowEffectUse
			: bgFlg ? g_headerObj.backgroundUse || g_headerObj.lyricsUse
			: g_headerObj[`${_name}Use`];
		if (useFlg) {

			// 設定名、CSS名(2種)、表示名
			const list = [C_FLG_OFF, C_FLG_ON]
				.concat(g_settings[`d_${_name}s`] || []);
			const cssBarList = [C_FLG_OFF, C_FLG_ON]
				.concat(Array(g_settings[`d_${_name}s`]?.length).fill(g_settings.d_cssBarExName) || []);
			const cssBgList = [g_settings.d_cssBgName, g_settings.d_cssBgName]
				.concat(Array(g_settings[`d_${_name}s`]?.length).fill(g_settings.d_cssBgExName) || []);
			const lbls = [toCapitalize(_name), toCapitalize(_name)]
				.concat(g_settings[`d_${_name}s`] || []);

			const dispView = () => [C_FLG_OFF, C_FLG_ON].includes(bgFlg ? getBackgroundCombo() : g_stateObj[`d_${_name.toLowerCase()}`])
				? g_lblNameObj[`d_${toCapitalize(_name)}`]
				: getStgDetailName(lbls[g_settings.displayNum[_name]]);

			// オーバーレイ表示中 (g_currentPage が helpOverlay) に変更されても、元の画面のショートカット表示を復元する
			const displayPage = g_currentPage;
			const withShortCutDesc = () => createScText(document.getElementById(linkId), `${toCapitalize(_name)}`,
				{ displayName: displayPage, targetLabel: linkId, x: -5 });

			// Backgroundグループの子設定をまとめて反映する
			// (使えない子設定は、ヘッダーで指定された値に固定する)
			const applyBackground = (_nextBack, _nextLyrics) => {
				const displayKeys = Object.keys(g_stateObj).filter(key => key.startsWith(`d_`));
				const prevStates = displayKeys.map(key => g_stateObj[key]);
				const prevBack = g_stateObj.d_background, prevLyrics = g_stateObj.d_lyrics;
				g_stateObj.d_background = g_headerObj.backgroundUse ? _nextBack : g_headerObj.backgroundSet;
				g_stateObj.d_lyrics = g_headerObj.lyricsUse ? _nextLyrics : g_headerObj.lyricsSet;
				syncDisplaySetting(_name, { disabled: false });
				if (g_stateObj.d_background !== prevBack) {
					interlockingButton(g_headerObj, `background`, g_stateObj.d_background, prevBack, true);
				}
				if (g_stateObj.d_lyrics !== prevLyrics) {
					interlockingButton(g_headerObj, `lyrics`, g_stateObj.d_lyrics, prevLyrics, true);
				}
				syncDisplaySetting(_name, { disabled: false });
				updateSettingSummary();
				displayKeys.forEach((key, i) => {
					if (g_stateObj[key] !== prevStates[i]) {
						notifySettingChange(key);
					}
				});
				notifySettingChange(`d_backgroundGroup`);
			};
			const comboToChildren = _combo => [
				_combo === C_FLG_ON || _combo === `BackMask` ? C_FLG_ON : C_FLG_OFF,
				_combo === C_FLG_ON || _combo === `Lyrics` ? C_FLG_ON : C_FLG_OFF,
			];
			// 使えない子設定の固定値と矛盾しない組み合わせだけを巡回対象にする
			const allowedCombos = () => list.filter(combo => {
				const [back, lyrics] = comboToChildren(combo);
				return (g_headerObj.backgroundUse || back === g_headerObj.backgroundSet)
					&& (g_headerObj.lyricsUse || lyrics === g_headerObj.lyricsSet);
			});

			/**
			 * Displayを、選択肢リスト (OFF, ON, 拡張設定...) の指定した番号にする
			 * @param {number} _nextDisp 選択肢リストの番号
			 */
			const setDisplayNum = _nextDisp => {
				if (bgFlg) {
					applyBackground(...comboToChildren(list[_nextDisp]));
					return;
				}
				// 連動して変更される設定も検出するため、変更前の Display設定の状態を保持
				const displayKeys = Object.keys(g_stateObj).filter(key => key.startsWith(`d_`));
				const prevStates = displayKeys.map(key => g_stateObj[key]);

				const prevDisp = g_settings.displayNum[_name];

				g_stateObj[`d_${_name.toLowerCase()}`] = list[_nextDisp];
				syncDisplaySetting(_name, { disabled: false });
				// 連動先へ渡すのはCSS名ではなくON/OFF (拡張設定からOFFにした場合も、連動先はONに戻す)
				interlockingButton(g_headerObj, _name, boolToSwitch(_nextDisp !== 0), boolToSwitch(prevDisp !== 0), true);
				updateSettingSummary();

				// 値が変更された設定 (連動して変更されたものを含む) のみ、詳細ヘルプの埋め込み表示に通知
				displayKeys.forEach((key, i) => {
					if (g_stateObj[key] !== prevStates[i]) {
						notifySettingChange(key);
					}
				});
			};

			/**
			 * Displayボタン処理
			 * @param {number} _scrollNum
			 * @param {boolean} _filterFlg
			 */
			const switchDisplay = (_scrollNum = 1, _filterFlg = true) => {
				if (!bgFlg) {
					setDisplayNum(nextPos(g_settings.displayNum[_name], _scrollNum, _filterFlg ? 2 : list.length));
					return;
				}
				if (_filterFlg) {
					// 本体ボタンは、使える子設定をまとめてON/OFFする
					const enabledOn = (g_headerObj.backgroundUse && g_stateObj.d_background === C_FLG_ON)
						|| (g_headerObj.lyricsUse && g_stateObj.d_lyrics === C_FLG_ON);
					const next = enabledOn ? C_FLG_OFF : C_FLG_ON;
					applyBackground(next, next);
				} else {
					// ミニボタンは4組み合わせを巡回する
					const combos = allowedCombos();
					const nextCombo = combos[nextPos(combos.indexOf(getBackgroundCombo()), _scrollNum, combos.length)];
					applyBackground(...comboToChildren(nextCombo));
				}
			};

			// 設定の定義を登録 (stepSetting / setSettingValue から、ボタンを介さずに変更するため)
			// level: 0 は ON/OFF以外も巡回する右側のミニボタン、1 以上は ON/OFF の切替ボタンと同じ処理
			if (bgFlg) {
				const buttonVisible = () => document.getElementById(linkId)?.style.display !== C_DIS_NONE;
				// 親 (グループ) は、Shiftの有無によらず4組み合わせを巡回する
				g_settingDefs.d_backgroundGroup = {
					name: `d_backgroundGroup`, page: g_currentPage, linkId, unitName: ``, skipTerms: fillArray(3, 1),
					label: g_lblNameObj.d_Background, helpKey: `d_background`,
					children: [`d_background`, `d_lyrics`],
					isAvailable: () => (g_headerObj.backgroundUse || g_headerObj.lyricsUse) && buttonVisible(),
					list: () => list,
					value: () => getBackgroundCombo(),
					// 親の値変更はサブメニュー (子設定) で行うため、全組み合わせ巡回はしない
					change: () => { },
					set: _num => setDisplayNum(_num),
				};
				// 子設定 (背景・マスク / 歌詞) は、それぞれON/OFFで切り替える
				[[`d_background`, g_lblNameObj.hlpBackMask, `background`],
					[`d_lyrics`, g_lblNameObj.hlpLyrics, `lyrics`]].forEach(([child, label, headerName]) => {
					g_settingDefs[child] = {
						name: child, page: g_currentPage, linkId, unitName: ``, skipTerms: fillArray(3, 1),
						label, parent: `d_backgroundGroup`,
						isAvailable: () => g_headerObj[`${headerName}Use`] && buttonVisible(),
						list: () => [C_FLG_OFF, C_FLG_ON],
						change: () => {
							const next = g_stateObj[child] === C_FLG_ON ? C_FLG_OFF : C_FLG_ON;
							if (child === `d_background`) {
								applyBackground(next, g_stateObj.d_lyrics);
							} else {
								applyBackground(g_stateObj.d_background, next);
							}
						},
						set: _num => {
							const next = [C_FLG_OFF, C_FLG_ON][_num];
							if (child === `d_background`) {
								applyBackground(next, g_stateObj.d_lyrics);
							} else {
								applyBackground(g_stateObj.d_background, next);
							}
						},
					};
				});
			} else {
				if (_name === `stepZone`) {
					registerDisplayGroup();
				}
				g_settingDefs[`d_${_name.toLowerCase()}`] = {
					name: `d_${_name.toLowerCase()}`, page: g_currentPage, linkId, unitName: ``, skipTerms: fillArray(3, 1),
					...(displayGroupNames.includes(_name) ? { parent: `d_displayGroup` } : {}),
					// 非表示 (リングのみの譜面などで無効にしている場合) は使えない
					// FilterLineは、Appearanceが範囲指定 (Hidden+など) のときだけ使える
					isAvailable: () => g_headerObj[`${_name}Use`] && document.getElementById(linkId)?.style.display !== C_DIS_NONE
						&& (_name !== `filterLine` || g_appearanceRanges.includes(g_stateObj.appearance)),
					list: () => list,
					change: (_dir, _level) => switchDisplay(_dir, _level !== 0),
					set: _num => {
						if (_num !== g_settings.displayNum[_name]) {
							setDisplayNum(_num);
						}
					},
				};
			}

			// Displayボタン初期化
			g_settings.displayNum[_name] = list.findIndex(flg => flg === (bgFlg ? getBackgroundCombo() : g_stateObj[`d_${_name.toLowerCase()}`]));
			displaySprite.appendChild(
				makeSettingLblCssButton(linkId, dispView(), _heightPos, () => switchDisplay(), {
					x: 30 + 180 * _widthPos, y: 20 * _heightPos, w: 170, h: 18,
					// 詳細ヘルプがある項目は、他の設定と同様に説明の1行目だけをマウスオーバー表示にする
					title: g_displayHelpDefs[`d_${_name.toLowerCase()}`] === undefined
						? g_msgObj[`d_${_name.toLowerCase()}`]
						: g_msgObj[`d_${_name.toLowerCase()}`]?.split(/\r?\n/)[0],
					borderStyle: `solid`, cxtFunc: () => switchDisplay(-1),
				}, `button_${cssBgList[g_settings.displayNum[_name]]}`, `button_${cssBarList[g_settings.displayNum[_name]]}`)
			);
			withShortCutDesc();

			// 詳細ヘルプがある項目は、ボタンの右横にヘルプアイコンを出す
			if (g_displayHelpDefs[`d_${_name.toLowerCase()}`] !== undefined) {
				displaySprite.appendChild(
					makeSettingLblCssButton(`btnHelp${toCapitalize(_name)}`, `?`, _heightPos,
						() => openHelpOverlay(g_lblNameObj[`d_${toCapitalize(_name)}`],
							g_msgObj[`d_${_name.toLowerCase()}`], `d_${_name.toLowerCase()}`), {
						// 既存ボタンの右横に追加する (ボタン自体のサイズ・位置は変えない)
						x: 14 + 372 * _widthPos, w: 16, y: 3 + 20 * _heightPos, h: 16, siz: 11, title: g_lblNameObj.hlpTitle,
					}, g_cssObj.button_Help)
				);
			}

			// Display切替ボタン（ON/OFF以外用）
			if (g_settings[`d_${_name}s`] !== undefined) {
				displaySprite.appendChild(
					makeSettingLblCssButton(`${linkId}R`, `>`, _heightPos, () => switchDisplay(1, false), {
						x: 175 + 180 * _widthPos, w: 25, y: 2 + 20 * _heightPos, h: 18, cxtFunc: () => switchDisplay(-1, false),
					}, g_cssObj.button_Mini)
				);
			}

			// リングのみの譜面など、譜面ごとに無効にする場合の表示用ラベル (通常は非表示)
			// ボタンと切り替えて表示する (setDisplayDisabled から呼ばれる)
			const disabledLbl = makeDisabledDisplayLabel(`${linkId}Disabled`, flg, flg === C_FLG_OFF ? C_FLG_OFF : C_FLG_ON, { display: C_DIS_NONE });
			displaySprite.appendChild(disabledLbl);
			g_displayDisabledViews[_name] = (_disabled, _state = C_FLG_OFF) => {
				const stateText = bgFlg && _disabled ? getBackgroundCombo() : _state;
				disabledLbl.textContent = `${g_lblNameObj[`d_${toCapitalize(_name)}`]}:${stateText}`;
				disabledLbl.classList.remove(g_cssObj.button_DisabledON, g_cssObj.button_DisabledOFF);
				disabledLbl.classList.add(g_cssObj[`button_Disabled${stateText === C_FLG_OFF ? C_FLG_OFF : C_FLG_ON}`]);

				disabledLbl.style.display = _disabled ? C_DIS_INHERIT : C_DIS_NONE;
				[linkId, `${linkId}R`, `btnHelp${toCapitalize(_name)}`].forEach(id => {
					const el = document.getElementById(id);
					if (el !== null) {
						el.style.display = _disabled ? C_DIS_NONE : ``;
					}
				});
			};

			// 他の設定との連動で値が変わった場合も、ボタンの表示を現在値に合わせる
			// (連動で強制されている間は、無効表示の色を保つ)
			g_displaySyncViews[_name] = ({ disabled } = {}) => {
				const btn = document.getElementById(linkId);
				if (!btn?.isConnected) {
					return;
				}
				const nextDisp = g_settings.displayNum[_name];
				const state = bgFlg ? getBackgroundCombo() : g_stateObj[`d_${_name.toLowerCase()}`];
				const disabledFlg = disabled ?? [g_cssObj.button_DisabledON, g_cssObj.button_DisabledOFF]
					.some(className => btn.classList.contains(className));
				const barColor = disabledFlg && [C_FLG_OFF, C_FLG_ON].includes(state)
					? `Disabled${state}` : cssBarList[nextDisp];
				btn.innerHTML = dispView();
				btn.classList.remove(...cssBarList.map(color => g_cssObj[`button_${color}`]),
					...cssBgList.map(color => g_cssObj[`button_${color}`]),
					g_cssObj.button_DisabledOFF, g_cssObj.button_DisabledON);
				btn.classList.add(g_cssObj[`button_${cssBgList[nextDisp]}`], g_cssObj[`button_${barColor}`]);
				withShortCutDesc();
			};
		} else {
			if (_name === `stepZone`) {
				registerDisplayGroup();
			}
			// 固定表示のラベル。リングのみの譜面などで無効にする場合は、他のボタンと同様に OFF 表示にする
			// (通常時は、設定された状態 (xxxUse=false,ON/OFF) のまま。ファミリーが強制中の値ではなく、復元値を基準にする)
			const baseCombo = () => {
				const back = getKeyFamilyBaseVal(`g_stateObj.d_background`);
				const lyrics = getKeyFamilyBaseVal(`g_stateObj.d_lyrics`);
				return back === C_FLG_ON ? (lyrics === C_FLG_ON ? C_FLG_ON : `BackMask`)
					: (lyrics === C_FLG_ON ? `Lyrics` : C_FLG_OFF);
			};
			const baseFlg = bgFlg ? baseCombo() : getKeyFamilyBaseVal(`g_stateObj.d_${_name.toLowerCase()}`);
			const staticLbl = makeDisabledDisplayLabel(linkId, baseFlg, baseFlg === C_FLG_OFF ? C_FLG_OFF : C_FLG_ON);
			displaySprite.appendChild(staticLbl);
			g_displayDisabledViews[_name] = (_disabled, _state = C_FLG_OFF) => {
				// 無効でない場合は、その時点の設定値 (連動更新後の値を含む) に戻す
				const viewFlg = _disabled ? _state : bgFlg ? baseCombo() : getKeyFamilyBaseVal(`g_stateObj.d_${_name.toLowerCase()}`);
				staticLbl.textContent = `${g_lblNameObj[`d_${toCapitalize(_name)}`]}:${viewFlg}`;
				staticLbl.classList.remove(g_cssObj.button_DisabledON, g_cssObj.button_DisabledOFF);
				staticLbl.classList.add(g_cssObj[`button_Disabled${viewFlg === C_FLG_OFF ? C_FLG_OFF : C_FLG_ON}`]);
			};

			// 他の設定との連動で値が変わった場合も、固定表示を現在値に合わせる
			// (別の理由で無効表示中は、その表示を保つ)
			g_displaySyncViews[_name] = () => {
				if (!staticLbl.isConnected || staticLbl.hasAttribute(`data-disabled-by`)) {
					return;
				}
				const viewFlg = bgFlg ? baseCombo() : getKeyFamilyBaseVal(`g_stateObj.d_${_name.toLowerCase()}`);
				staticLbl.textContent = `${g_lblNameObj[`d_${toCapitalize(_name)}`]}:${viewFlg}`;
				staticLbl.classList.remove(g_cssObj.button_DisabledON, g_cssObj.button_DisabledOFF);
				staticLbl.classList.add(g_cssObj[`button_Disabled${viewFlg === C_FLG_OFF ? C_FLG_OFF : C_FLG_ON}`]);
			};
		}
	};

	// 各ボタン用のスプライトを作成
	const optionsprite = createEmptySprite(_sprite, `optionsprite`, g_windowObj.optionSprite);

	// 設定毎に個別のスプライトを作成し、その中にラベル・ボタン類を配置
	const displaySprite = createEmptySprite(optionsprite, `displaySprite`, g_windowObj.displaySprite);
	const spriteList = setSpriteList(g_settingPos.settingsDisplay);

	_sprite.appendChild(createDivCss2Label(`sdDesc`, g_lblNameObj.sdDesc, g_lblPosObj.sdDesc));
	g_displays.forEach((name, j) => makeDisplayButton(name, j % 6, Math.floor(j / 6)));

	// ---------------------------------------------------
	// 矢印の見え方 (Appearance)
	// 縦位置: 5.8
	createGeneralSetting(spriteList.appearance, `appearance`, {
		addRFunc: () => dispAppearanceSlider(),
	});

	// Hidden+/Sudden+初期値用スライダー、ロックボタン
	multiAppend(spriteList.appearance,
		createDivCss2Label(`lblAppearancePos`,
			`${g_hidSudObj.distH[g_stateObj.appearance](g_hidSudObj.filterPos)}`,
			g_lblPosObj.lblAppearancePos),
		createDivCss2Label(`lblAppearanceBar`,
			`<input id="appearanceSlider" type="range" value="${g_hidSudObj.filterPos}" min="0" max="100" step="1">`,
			g_lblPosObj.lblAppearanceBar),
		createCss2Button(`lnkLockBtn`, g_lblNameObj.filterLock, evt => setLockView(evt.target), {
			...g_lblPosObj.lnkLockBtn, cxtFunc: evt => setLockView(evt.target),
		}, g_cssObj.button_Default, g_cssObj[`button_Rev${g_stateObj.filterLock}`]),
	);

	const setLockView = (_btn) => {
		const prevLock = g_stateObj.filterLock;
		g_settings.filterLockNum = (g_settings.filterLockNum + 1) % 2;
		g_stateObj.filterLock = g_settings.filterLocks[g_settings.filterLockNum];

		_btn.classList.replace(g_cssObj[`button_Rev${prevLock}`],
			g_cssObj[`button_Rev${g_stateObj.filterLock}`]);
		updateSettingSummary();
	};

	const appearanceSlider = document.getElementById(`appearanceSlider`);
	g_handler.addListener(appearanceSlider, `input`, () => {
		g_hidSudObj.filterPos = inputSlider(appearanceSlider, lblAppearancePos, `appearance`);
		updateSettingSummary();
		notifySettingChange(`appearance`);
	}, false);

	const dispAppearanceSlider = () => {
		[`lblAppearanceBar`, `lnkLockBtn`, `lnkfilterLine`].forEach(obj =>
			$id(obj).visibility = g_appearanceRanges.includes(g_stateObj.appearance) ? `Visible` : `Hidden`);
		inputSlider(appearanceSlider, lblAppearancePos, `appearance`);
	};
	dispAppearanceSlider();

	// ---------------------------------------------------
	// 判定表示系の不透明度 (Opacity)
	// 縦位置: 7.4
	g_headerObj.opacityUse = g_headerObj.judgmentUse || g_headerObj.judgmentSet === C_FLG_ON;

	createGeneralSetting(spriteList.opacity, `opacity`, { unitName: g_lblNameObj.percent });

	// ---------------------------------------------------
	// タイミング調整 (HitPosition)
	// 縦位置: 8.4
	createGeneralSetting(spriteList.hitPosition, `hitPosition`, {
		skipTerms: g_settings.hitPositionTerms, scLabel: g_lblNameObj.sc_hitPosition, roundNum: 5,
		unitName: g_lblNameObj.pixel,
		addRFunc: () => updatePreviewHitPositionLine(g_stateObj.hitPosition),
	});

	if (createRingSettings) {
		// ---------------------------------------------------
		// リングノートの速度 (RingSpeed)
		// 縦位置: 9.8
		g_settings.ringSpeedNum = Math.max(g_settings.ringSpeeds.indexOf(g_stateObj.ringSpeed), 0);
		g_stateObj.ringSpeed = g_settings.ringSpeeds[g_settings.ringSpeedNum];
		createGeneralSetting(spriteList.ringSpeed, `ringSpeed`, {
			skipTerms: g_settings.ringSpeedTerms, unitName: ` ${g_lblNameObj.multi}`, isAvailable: () => hasRingNotes(),
		});

		// ---------------------------------------------------
		// リングノートのガイド表示 (RingGuide)
		// 縦位置: 10.8
		g_settings.ringGuideNum = Math.max(g_settings.ringGuides.indexOf(g_stateObj.ringGuide), 0);
		g_stateObj.ringGuide = g_settings.ringGuides[g_settings.ringGuideNum];
		createGeneralSetting(spriteList.ringGuide, `ringGuide`, { isAvailable: () => hasRingNotes() });
		[`ringSpeed`, `ringGuide`].forEach(name =>
			setSettingDisabled(name, !hasRingNotes(), { reason: `noRing` }));
	}
	// Effect が有効な間は ArrowEffect を使えないため、無効表示にする
	setDisplayDisabled(`arrowEffect`, !g_headerObj.arrowEffectUse,
		{ reason: `use`, state: g_stateObj.d_arroweffect });
	applyRingOnlyDisabled(`settingsDisplay`);
};

/**
 * 選択中の譜面にリングノートが含まれるかをチェック
 * @returns {boolean}
 */
const hasRingNotes = () => (g_detailObj.ringCnt[g_stateObj.scoreId] ?? 0) > 0;

/**
 * リングノートのみの譜面で強制する設定値を、UI・設定番号ごと更新する関数を作成
 * @param {string} _name g_stateObj のプロパティ名
 * @returns {Function}
 */
const makeRingOnlyApplier = _name => _val => {
	g_stateObj[_name] = _val;
	const list = g_settings[`${_name}s`];
	if (list !== undefined) {
		g_settings[`${_name}Num`] = roundZero(list.indexOf(_val));
	}
	const lnk = document.getElementById(`lnk${toCapitalize(_name)}`);
	if (lnk !== null) {
		lnk.textContent = getStgDetailName(_val);
	}
	// ハイスコア表示はシャッフルに依存するため再描画
	if (_name === `shuffle` && document.getElementById(`detailHighScore`) !== null) {
		makeHighScore(g_stateObj.scoreId);
	}
};

/** リングノートのみの譜面で強制する設定 (離脱時は自動で元の値へ復元) */
const registerRingOnlyFamily = () => {
	const forced = {
		'g_stateObj.shuffle': C_FLG_OFF,
		'g_stateObj.stepArea': `Default`,
		'g_stateObj.appearance': `Visible`,
		'g_stateObj.frzReturn': C_FLG_OFF,
		'g_stateObj.camoufrage': C_FLG_OFF,
		'g_stateObj.camoufrageType': C_FLG_HYPHEN,
		'g_stateObj.swapping': C_FLG_OFF,
		// Display (使えない設定。Displayボタンは setDisplayDisabled で無効表示にする)
		'g_stateObj.d_stepzone': C_FLG_OFF,
		'g_stateObj.d_color': C_FLG_OFF,
	};
	const appliers = {};
	Object.keys(forced).forEach(path => appliers[path] = makeRingOnlyApplier(path.split(`.`)[1]));

	registerKeyFamily(`ringOnly`, (_key, { scoreId }) => isRingOnlyScore(scoreId), forced, {}, appliers);
};

/**
 * リングノートのみの譜面かどうか
 * @param {number} [_scoreId]
 * @returns {boolean}
 */
const isRingOnlyScore = (_scoreId = g_stateObj.scoreId) =>
	(g_detailObj.ringCnt[_scoreId] ?? 0) > 0 &&
	sumData(g_detailObj.arrowCnt[_scoreId]) + sumData(g_detailObj.frzCnt[_scoreId]) <= 0;

/**
 * Displayボタンを無効にしたときの表示切替関数 (Displayボタン名 -> 関数)
 * - createSettingsDisplayWindow で、有効なDisplayボタンごとに登録する
 */
const g_displayDisabledViews = {};

/**
 * Displayボタンの表示を現在値に合わせる関数 (Displayボタン名 -> 関数)
 * - createSettingsDisplayWindow で、Displayボタンごとに登録する
 */
const g_displaySyncViews = {};

/**
 * Display設定の設定番号とボタンの表示を、現在値に合わせる
 * - 他の設定との連動 (Effect / ChainOFF) や譜面切り替えで、ボタンを介さずに値が変わった場合に使う
 * @param {string} _name Displayボタン名 (stepZone, color など)
 * @param {object} [object]
 * @param {boolean} [object.disabled] 連動で強制されている表示にするか (省略時は現在の表示を保つ)
 */
const syncDisplaySetting = (_name, { disabled } = {}) => {
	// 歌詞はBackgroundグループの一部として表示するため、Backgroundボタンへ反映する
	if (_name === `lyrics`) {
		syncDisplaySetting(`background`, { disabled });
		return;
	}
	const list = [C_FLG_OFF, C_FLG_ON].concat(g_settings[`d_${_name}s`] || []);
	const nextDisp = list.indexOf(_name === `background` ? getBackgroundCombo() : g_stateObj[`d_${_name.toLowerCase()}`]);
	if (nextDisp >= 0) {
		g_settings.displayNum[_name] = nextDisp;
	}
	g_displaySyncViews[_name]?.({ disabled });
};

/**
 * Displayボタンの有効・無効の切替
 * - 無効時は、設定自体が使えない場合 (xxxUse: false) と同じ表示 (「設定名:ON/OFF」の灰色ラベル、ショートカットキー非表示) にする
 * - 譜面ごとに切り替える場合を含め、無効にする理由(reason)ごとに状態を持つ
 * @param {string} _name Displayボタン名 (stepZone, color など)
 * @param {boolean} _disabled
 * @param {string} [object.reason=`ring`] 無効にする理由
 * @param {string} [object.state=`OFF`] 無効時に表示する状態 (ON/OFF)。使えない設定は OFF とする
 */
const setDisplayDisabled = (_name, _disabled, { reason = `ring`, state = C_FLG_OFF } = {}) => {
	const btn = document.getElementById(`lnk${_name}`);
	if (btn === null) {
		return;
	}
	let disabled;
	if (btn.classList.contains(`button_common`)) {
		[btn, document.getElementById(`lnk${_name}R`)].forEach(el => setButtonDisabled(el, _disabled, { reason, dim: false }));
		disabled = btn.hasAttribute(`aria-disabled`);
	} else {
		// 固定表示のラベル (xxxUse: false) は操作対象ではないため、理由の管理と表示の切替のみ行う
		disabled = updateDisabledReasons(btn, _disabled, reason);
	}
	g_displayDisabledViews[_name]?.(disabled, state);
};

/**
 * リングノートのみの譜面のとき、関係しない設定を操作不可にする (違う譜面なら元に戻す)
 * - ショートカットは pointerEvents を見て弾かれるため、ボタン側を無効化すれば効く
 * @param {string} _page g_ringOnlyDisabled のキー
 */
const applyRingOnlyDisabled = _page => {
	const flg = isRingOnlyScore();
	(g_ringOnlyDisabled[_page] ?? []).forEach(id => {
		const target = document.getElementById(id);
		if (target === null) return;
		// Displayボタンは、設定自体が使えない場合と同じ表示にする
		if (id.startsWith(`lnk`) && g_displayDisabledViews[id.slice(`lnk`.length)] !== undefined) {
			setDisplayDisabled(id.slice(`lnk`.length), flg, { reason: `ring` });
			return;
		}
		// 設定項目のスプライトは、設定名ラベル・ショートカットキー表示も含めて切り替える
		if (id.endsWith(`Sprite`)) {
			setSettingDisabled(id.slice(0, -`Sprite`.length), flg, { reason: `ring` });
		}
		const els = target.classList.contains(`button_common`)
			? [target] : [...target.querySelectorAll(`.button_common, input`)]
				.filter(el => !g_ringOnlyExcludeIds.includes(el.id));
		// 他の理由 (xxxUse: false など) で無効な項目は、リングのみ譜面でなくなっても無効のまま残る
		els.forEach(el => setButtonDisabled(el, flg, { reason: `ring` }));
	});
};

/**
 * 拡張設定の各設定部品の作成
 * @param {HTMLDivElement} _sprite 配置先
 */
const createExSettingWindow = _sprite => {
	// 各ボタン用のスプライトを作成
	createEmptySprite(_sprite, `optionsprite`, g_windowObj.optionSprite);
	const spriteList = setSpriteList(g_settingPos.exSetting);

	createGeneralSettingEx(spriteList, `playWindow`, { defaultList: [`Default`] });
	createGeneralSetting(spriteList.stepArea, `stepArea`);
	createGeneralSettingEx(spriteList, `frzReturn`);
	createGeneralSetting(spriteList.shaking, `shaking`);
	createGeneralSetting(spriteList.effect, `effect`, {
		addRFunc: () => {
			g_stateObj.d_arroweffect = boolToSwitch(g_stateObj.effect !== C_FLG_OFF || g_headerObj.arrowEffectSetFlg);
			g_headerObj.arrowEffectUse = g_stateObj.effect === C_FLG_OFF && g_headerObj.arrowEffectUseOrg;
			g_headerObj.arrowEffectSet = g_stateObj.d_arroweffect;
			setDisplayDisabled(`arrowEffect`, !g_headerObj.arrowEffectUse,
				{ reason: `use`, state: g_stateObj.d_arroweffect });
			syncDisplaySetting(`arrowEffect`);
			notifySettingChange(`d_arroweffect`);
		},
	});
	createGeneralSettingEx(spriteList, `camoufrage`, { defaultList: [] });
	createGeneralSetting(spriteList.swapping, `swapping`);
	createGeneralSetting(spriteList.judgRange, `judgRange`, {
		addRFunc: () => {
			[g_judgObj.arrowJ, g_judgObj.frzJ] = g_judgRanges[g_stateObj.judgRange];
		}
	});
	createGeneralSetting(spriteList.autoRetry, `autoRetry`);
	applyRingOnlyDisabled(`exSetting`);

	// 判定範囲の設定を表で表示 (右端は「>」ボタンの右端に合わせる)
	const judgRangeDetailX = parseFloat($id(`lblJudgRange`).left) + 10;
	createJudgRangeDetail(judgRangeSprite, {
		x: judgRangeDetailX, y: parseFloat($id(`lblJudgRange`).top) + 25,
		w: g_settingBtnObj.pos.R + g_limitObj.setMiniWidth - judgRangeDetailX,
		h: 64, siz: 12, align: C_ALIGN_LEFT,
	});
};

/**
 * Displayボタンを切り替えたときに連動して切り替えるボタンの設定
 * @param {object} _headerObj 
 * @param {string} _name 
 * @param {string} _current 変更元
 * @param {string} _next 変更先
 * @param {boolean} _buttonFlg ボタンフラグ (false: 初期, true: ボタン)
 */
const interlockingButton = (_headerObj, _name, _current, _next, _buttonFlg = false, _visited = new Set()) => {
	// ChainOFFが循環している場合でも無限再帰にならないよう、たどった設定を記録する
	// (記録は経路ごとに分け、別の経路から到達した場合は連動を伝える)
	if (_visited.has(_name)) return;
	const visited = new Set(_visited);
	visited.add(_name);
	let includeDefaults = [];
	if (g_stateObj[`d_${_name.toLowerCase()}`] === C_FLG_OFF) {
		g_displays.forEach(option => {
			if (option === _name) {
				return;
			}
			if (g_stateObj[`d_${option.toLowerCase()}`] === C_FLG_ON && _headerObj[`${option}Default`] !== undefined) {
				includeDefaults = includeDefaults.concat(_headerObj[`${option}ChainOFF`]);
			}
		});
	}

	if ((_headerObj[`${_name}ChainOFF`] ?? []).length !== 0) {

		// 連動してOFFにするボタンの設定
		_headerObj[`${_name}ChainOFF`].filter(defaultOption => !includeDefaults.includes(defaultOption))
			.forEach(defaultOption => {
				// 使えない設定は、ヘッダーで指定された固定値を保つ
				const nextVal = _headerObj[`${defaultOption}Use`] === false
					? _headerObj[`${defaultOption}Set`] : _next;
				// リングのみの譜面などでファミリーが強制中の場合は、強制値を保つため復元値のみ更新し、表示も変えない
				const owned = updateKeyFamilySnapshot(`g_stateObj.d_${defaultOption.toLowerCase()}`, nextVal);
				if (!owned) {
					g_stateObj[`d_${defaultOption.toLowerCase()}`] = nextVal;
				}
				if (_buttonFlg && !owned) {
					syncDisplaySetting(defaultOption, { disabled: true });
				}
				// さらに連動する場合は設定を反転
				interlockingButton(_headerObj, defaultOption, nextVal, _current, _buttonFlg, visited);
				// 歌詞側が未指定でBackground側を引き継いだ場合は、歌詞も同じ値に合わせる
				// (明示的な連動先や、歌詞自身の切り替えから始まった場合は上書きしない)
				if (defaultOption === `background` && _headerObj.lyricsInherited && _headerObj.lyricsUse
					&& !(_headerObj.backgroundChainOFF ?? []).includes(`lyrics`) && !visited.has(`lyrics`)) {
					const lyricsOwned = updateKeyFamilySnapshot(`g_stateObj.d_lyrics`, nextVal);
					if (!lyricsOwned) {
						g_stateObj.d_lyrics = nextVal;
					}
					if (_buttonFlg && !lyricsOwned) {
						syncDisplaySetting(`lyrics`, { disabled: true });
					}
					interlockingButton(_headerObj, `lyrics`, nextVal, _current, _buttonFlg, visited);
				}
			});
	}
};

/*-----------------------------------------------------------*/
/* Scene : EX-SETTINGS [apple] */
/*-----------------------------------------------------------*/

const exSettingInit = () => {
	const divRoot = beginSettingScreen(`exSetting`);

	multiAppend(divRoot,

		// 画面タイトル
		getTitleDivLabel(`lblTitle`,
			`<div class="settings_Title">EX-</div><div class="settings_Title2">SETTINGS</div>`
				.replace(/[\t\n]/g, ``), 0, 15, g_cssObj.flex_centering),

	);

	// オプションボタン用の設置
	createExSettingWindow(divRoot);

	// ユーザカスタムイベント(初期)
	safeExecuteCustomHooks(`g_customJsObj.exSetting`, g_customJsObj.exSetting);

	// 設定系のボタン群をまとめて作成（Data Save, Display切替, Back, KeyConfig, Playボタン）
	commonSettingBtn();

	// キー操作イベント（デフォルト）
	setShortcutEvent(g_currentPage, () => true, { dfEvtFlg: true });
	finishSettingScreen();

	safeExecuteCustomHooks(`g_skinJsObj.exSetting`, g_skinJsObj.exSetting);
};

/**
 * 拡張設定込みの標準設定
 * @param {any[]} _spriteList
 * @param {string} _name 
 * @param {{ defaultList?: string[], displayName?: string, func?: Function, funcEx?: Function }} [options={}]
 * @param {string[]} [options.defaultList=[C_FLG_OFF]] 拡張設定未使用の設定リスト
 * @param {string} [options.displayName='exSetting']
 * @param {Function} [options.func=()=>true] 通常ボタン用追加関数
 * @param {Function} [options.funcEx=()=>true] 拡張ボタン用追加関数
 */
const createGeneralSettingEx = (_spriteList, _name, { defaultList = [C_FLG_OFF], displayName = `exSetting`,
	func = () => true, funcEx = () => true } = {}) => {
	if (_spriteList?.[_name] === undefined) return;

	/**
	 * 拡張ボタンの表示・非表示と通常ボタンの幅変更
	 */
	const setExpandedBtnSiz = () => {
		const camelH = toCapitalize(_name);
		const isDefault = defaultList.includes(g_stateObj[_name]);
		if (isDefault) {
			$id(`lnk${camelH}Type`).display = C_DIS_NONE;
			$id(`lnk${camelH}`).left = wUnit(g_limitObj.setLblLeft);
			$id(`lnk${camelH}`).width = wUnit(g_limitObj.setLblWidth);
		} else {
			$id(`lnk${camelH}Type`).display = C_DIS_INHERIT;
			$id(`lnk${camelH}`).left = wUnit(g_limitObj.setLblLeftShort);
			$id(`lnk${camelH}`).width = wUnit(g_limitObj.setLblWidthShort);
		}
		const labelWidth = isDefault ? g_limitObj.setLblWidth : g_limitObj.setLblWidthShort - 10;
		$id(`lnk${camelH}`).fontSize = wUnit(getFontSize2(
			getStgDetailName(g_stateObj[_name]), labelWidth, { maxSiz: g_limitObj.setLblSiz }
		));
	};

	/**
	 * 拡張ボタンの作成
	 * @returns {HTMLDivElement}
	 */
	const createExpandedBtn = () =>
		createCss2Button(`lnk${toCapitalize(_name)}Type`, getStgDetailName(g_stateObj[`${_name}Type`]),
			() => {
				setSetting(1, `${_name}Type`, { maxSiz: g_limitObj.difSelectorSiz });
				funcEx();
				createExpandedScView(_name);
			},
			{
				...g_lblPosObj.btnReverse,
				cxtFunc: () => {
					setSetting(-1, `${_name}Type`, { maxSiz: g_limitObj.difSelectorSiz });
					funcEx();
					createExpandedScView(_name);
				},
				// 拡張ボタンの説明文表示は「拡張元」設定のヘルプが長い場合、詳細ヘルプ表示側で表示するため省略する
				title: isLongHelp(g_msgObj[`${_name}`] ?? ``) || g_helpPreviewDefs[_name] !== undefined
					? ``
					: (g_msgObj[`${_name}Type`] ?? ``),
			}, g_cssObj.button_Default, g_cssObj.button_RevON);

	/**
	 * 拡張ボタンのショートカット表示、拡張ボタンのCSS切り替え
	 */
	const createExpandedScView = () => {
		const settingLabel = `${toCapitalize(_name)}Type`;
		if (document.getElementById(`sc${settingLabel}`) === null) {
			createScText(document.getElementById(`lnk${settingLabel}`), settingLabel, {
				displayName, targetLabel: `lnk${settingLabel}`, x: -13
			});
		}
		document.getElementById(`lnk${settingLabel}`).classList.remove(g_cssObj.button_RevON, g_cssObj.button_RevOFF);
		document.getElementById(`lnk${settingLabel}`).classList.add(
			g_cssObj[`button_Rev${boolToSwitch(g_stateObj[`${_name}Type`] !== C_FLG_HYPHEN)}`]
		);
	};

	// TypeUse 未定義時は true 扱いにする
	const typeEnabled = setBoolVal(g_headerObj[`${_name}TypeUse`], true);
	createGeneralSetting(_spriteList[_name], _name, {
		addRFunc: () => {
			if (typeEnabled) {
				setExpandedBtnSiz();
			}
			func();
		},
	});
	if (typeEnabled) {
		_spriteList[_name].appendChild(createExpandedBtn());
		g_settingDefs[`${_name}Type`] = {
			name: `${_name}Type`, page: displayName, linkId: `lnk${toCapitalize(_name)}Type`, unitName: ``, skipTerms: fillArray(3, 1),
			change: _dir => {
				setSetting(_dir, `${_name}Type`, { maxSiz: g_limitObj.difSelectorSiz });
				funcEx();
				createExpandedScView(_name);
			},
			set: _num => {
				applySettingNum(`${_name}Type`, _num, { maxSiz: g_limitObj.difSelectorSiz });
				funcEx();
				createExpandedScView(_name);
			},
		};
		setExpandedBtnSiz();
		createExpandedScView();

		// 設定項目が既に無効の場合 (リングのみ譜面など) は、後から作成した拡張ボタンとショートカットキー表示にも
		// 同じ理由を引き継ぐ。xxxUse=false (use) は引き継がない。無効の理由が無い場合は何もしない
		(document.getElementById(`lbl${toCapitalize(_name)}`)?.getAttribute(`data-disabled-by`) ?? ``)
			.split(` `).filter(reason => reason !== `` && reason !== `use`)
			.forEach(reason => setSettingDisabled(_name, true, { reason }));
	}
};
