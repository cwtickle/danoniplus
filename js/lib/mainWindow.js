/**
 * Dancing☆Onigiri (CW Edition)
 * プレイ画面
 * - ページ: main
 *
 * Source by tickle
 * Created : 2026/09/13
 * Revised : 2026/12/12 (v54.1.0)
 *
 * https://github.com/cwtickle/danoniplus
 */

/*-----------------------------------------------------------*/
/* Scene : MAIN [banana] */
/*-----------------------------------------------------------*/

/**
 * 現在の譜面フレーム位置(小数)を返す関数
 * - mainInit内で音源クロック／performance.now()基準の実装に差し替える
 * @param {number} [_eventTime] 入力イベントの発生時刻 (performance.now基準)
 * @returns {number}
 */
let g_getFramePosition = _eventTime => g_scoreObj.frameNum;

/**
 * 60fps基準の判定値を、現在のfpsのフレーム数へ変換
 * @param {number} _frame 60fps基準のフレーム数
 * @returns {number}
 */
const judgFrame = _frame => (_frame + C_JUDG_RANGE_OFFSET) * g_fps / C_JUDG_BASE_FPS;

/**
 * 現在のfpsのフレーム数を60fps基準へ変換
 * @param {number} _frame 現在のfpsのフレーム数
 * @returns {number}
 */
const toBaseFrame = _frame => _frame * C_JUDG_BASE_FPS / g_fps;

/**
 * 入力イベントの発生時刻をperformance.now()基準へ正規化
 * - 未指定・不正値は現在時刻、未来の値は現在時刻に丸める
 * @param {number} [_eventTime] 入力イベントの発生時刻
 * @param {number} [_now] 現在時刻
 * @returns {number}
 */
const normalizeEventTime = (_eventTime, _now = performance.now()) =>
	Number.isFinite(_eventTime) && _eventTime > 0 ? Math.min(_eventTime, _now) : _now;

/**
 * メイン画面初期化
 */
const mainInit = () => {
	clearWindow(`Main`);
	const divRoot = document.getElementById(`divRoot`);
	document.oncontextmenu = () => false;
	g_currentPage = `main`;

	g_currentArrows = 0;
	const wordMaxLen = g_scoreObj.wordMaxDepth + 1;
	g_workObj.lastFadeFrame = fillArray(wordMaxLen);
	g_workObj.wordFadeFrame = fillArray(wordMaxLen);
	const mainCommonPos = { w: g_headerObj.playingWidth, h: g_posObj.arrowHeight };
	const objOpacity = g_stateObj.opacity / 100;

	// 背景スプライトを作成
	createMultipleSprite(`backSprite`, g_scoreObj.backMaxDepth, { x: g_workObj.backX });

	// ステップゾーン、矢印のメインスプライトを作成
	const mainSprite = createEmptySprite(divRoot, `mainSprite`, mainCommonPos);
	if (g_stateObj.frzReturn !== C_FLG_OFF) {
		divRoot.style.perspective = `1400px`;
		divRoot.style.perspectiveOrigin = `center 60%`;
		mainSprite.style.transformOrigin = `center 55%`;
	}

	addTransform(`mainSprite`, `root`,
		`scale(${g_workObj.scale})`, g_transPriority.scale);
	addTransform(`mainSprite`, `main`,
		`translateX(${wUnit(g_workObj.playingX)}) translateY(${wUnit(g_posObj.stepY - C_STEP_Y + g_headerObj.playingY)})`, g_transPriority.shift);

	// 曲情報・判定カウント用スプライトを作成（メインスプライトより上位）
	const infoSprite = createEmptySprite(divRoot, `infoSprite`, mainCommonPos);
	addTransform(`infoSprite`, `main`,
		`translateX(${wUnit(g_workObj.playingX)}) translateY(${wUnit(g_headerObj.playingY)})`, g_transPriority.base);

	// リングノート用スプライト (mainSpriteの外: PlayWindow/Shaking等の影響を受けない)
	let ringSprite = null;
	if ((g_scoreObj.ringData?.length ?? 0) > 0) {
		bindRingPointer(divRoot);
		startRingKeepAlive();
		const ringOffsetX = (g_headerObj.playingWidth - g_headerObj.ringWidth) / 2;
		ringSprite = createEmptySprite(divRoot, `ringSprite`, { ...mainCommonPos, w: g_headerObj.ringWidth, h: g_headerObj.playingHeight });
		addTransform(`ringSprite`, `main`,
			`translateX(${wUnit(g_workObj.playingX + ringOffsetX)}) translateY(${wUnit(g_headerObj.playingY)})`,
			g_transPriority.shift);
	} else {
		stopRingKeepAlive();
	}

	// 判定系スプライトを作成（メインスプライトより上位）
	const judgeSprite = createEmptySprite(divRoot, `judgeSprite`, mainCommonPos);
	addTransform(`judgeSprite`, `main`,
		`translateX(${wUnit(g_workObj.playingX)}) translateY(${wUnit(g_headerObj.playingY)})`, g_transPriority.base);
	const tkObj = getKeyInfo();
	const [keyCtrlPtn, keyNum] = [tkObj.keyCtrlPtn, tkObj.keyNum];

	// マスクスプライトを作成 (最上位)
	createMultipleSprite(`maskSprite`, g_scoreObj.maskMaxDepth, { x: g_workObj.backX });

	// カラー・モーションを適用するオブジェクトの種類
	const objList = (g_stateObj.dummyId === `` && g_autoPlaysBase.includes(g_stateObj.autoPlay)
		? [``] : [`dummy`, ``]);

	// 背景・マスクモーション、スキン変更(0フレーム指定)
	if (g_scoreObj.frameNum === 0) {
		g_animationData.filter(sprite => g_scoreObj[`${sprite}Data`][0] !== undefined).forEach(sprite => {
			g_animationFunc.drawMain[sprite](0, sprite);
			g_scoreObj[`${sprite}Data`][0] = undefined;
		});
	}

	// 矢印・フリーズアロー・速度変化 移動/判定/変化対象の初期化
	const arrowCnts = fillArray(keyNum);
	const frzCnts = fillArray(keyNum);
	const dummyArrowCnts = fillArray(keyNum);
	const dummyFrzCnts = fillArray(keyNum);
	let speedCnts = 0;
	let keychCnts = 0;

	g_workObj.ringOnlyFlg = isRingOnlyScore();
	g_workObj.flatMode = g_stateObj.d_stepzone === `FlatBar` ||
		g_stateObj.scroll.endsWith(`Flat`) ||
		g_keyObj[`flatMode${keyCtrlPtn}`] ||
		(g_stateObj.stepArea === `Halfway` &&
			g_keyObj[`div${keyCtrlPtn}`] < g_keyObj[`${g_keyObj.defaultProp}${keyCtrlPtn}`].length);
	g_workObj.stepZoneDisp = (g_stateObj.d_stepzone === C_FLG_OFF || g_workObj.flatMode || g_workObj.ringOnlyFlg)
		? C_DIS_NONE : C_DIS_INHERIT;

	// mainSprite配下に層別のスプライトを作成し、ステップゾーン・矢印本体・フリーズアローヒット部分に分ける
	const mainSpriteN = [], stepSprite = [], arrowSprite = [], frzHitSprite = [];

	// Hidden+, Sudden+用のライン、パーセント表示
	const filterCss = g_stateObj.filterLock === C_FLG_OFF ? g_cssObj.life_Failed : g_cssObj.life_Cleared;
	const doubleFilterFlg = getDoubleFilterFlg();

	for (let j = 0; j < g_stateObj.layerNum; j++) {
		const mainSpriteJ = createEmptySprite(mainSprite, `mainSprite${j}`, mainCommonPos);
		mainSpriteN.push(mainSpriteJ);
		mainSpriteJ.appendChild(createColorObject2(`filterBar${j}`, g_lblPosObj.filterBar, filterCss));
		if (doubleFilterFlg) {
			mainSpriteJ.appendChild(createColorObject2(`filterBar${j % 2 == 0 ? j + 1 : j - 1}_HS`, g_lblPosObj.filterBar, filterCss));
		}

		// レイヤーごとのTransition設定
		// StepAreaオプションにより、レイヤーが倍化される場合があるため基準レイヤー数ごとに設定
		const transj = j % g_stateObj.layerNumDf;
		const layerTrans = g_workObj.layerTrans[Math.floor(transj / 2) * 2 + (transj + Number(g_stateObj.reverse === C_FLG_ON)) % 2];
		if (layerTrans !== undefined) {
			addTransform(`mainSprite${j}`, `mainSprite${j}`, layerTrans, g_transPriority.layer);
		}

		stepSprite.push(createEmptySprite(mainSpriteJ, `stepSprite${j}`, mainCommonPos));
		arrowSprite.push(createEmptySprite(mainSpriteJ, `arrowSprite${j}`, { ...mainCommonPos, y: g_workObj.hitPosition * (j % 2 === 0 ? 1 : -1) }));
		frzHitSprite.push(createEmptySprite(mainSpriteJ, `frzHitSprite${j}`, mainCommonPos));
	}

	if (g_appearanceRanges.includes(g_stateObj.appearance)) {
		mainSprite.appendChild(createDivCss2Label(`filterView`, ``, g_lblPosObj.filterView));
		if (g_stateObj.d_filterline === C_FLG_ON) {
			$id(`filterView`).opacity = 1;
			for (let j = 0; j < g_stateObj.layerNum; j++) {
				$id(`filterBar${j}`).opacity = 1;
				if (doubleFilterFlg) {
					$id(`filterBar${j}_HS`).opacity = 1;
				}
			}
		}
	}

	// ステップゾーン、フリーズアローヒット部分の生成
	for (let j = 0; j < keyNum; j++) {
		makeStepZone(j, keyCtrlPtn);
	}
	if (g_workObj.flatMode && g_stateObj.d_stepzone !== C_FLG_OFF && !g_workObj.ringOnlyFlg) {

		// スクロール名に`R-`が含まれていればリバースと見做す
		const reverseFlg = g_stateObj.reverse === C_FLG_ON || g_stateObj.scroll.startsWith(`R-`);

		// ステップゾーンの代わり
		const lineY = [(C_ARW_WIDTH - g_stateObj.flatStepHeight) / 2, (C_ARW_WIDTH + g_stateObj.flatStepHeight) / 2];
		const reverses = [reverseFlg, reverseFlg];
		if (makeDedupliArray(g_workObj.scrollDir).length > 1) {
			lineY.push(lineY[0], lineY[1]);
			reverses.push(!reverses[0], !reverses[1]);
		}
		for (let k = 0; k < g_stateObj.layerNum; k += 2) {
			lineY.forEach((y, j) => {
				stepSprite[Number(reverses[j]) + k].appendChild(
					createColorObject2(`stepBar${j + k}`, {
						x: 0, y: C_STEP_Y + g_posObj.reverseStepY * Number(reverses[j]) + y,
						w: g_headerObj.playingWidth - 50, h: 1, styleName: `lifeBar`,
					}, g_cssObj.life_Failed)
				);
			});
		}
	}

	// Appearanceのオプション適用時は一部描画を隠す
	changeAppearanceBar(g_appearanceRanges.includes(g_stateObj.appearance)
		? g_hidSudObj.filterPos : g_hidSudObj.filterPosDefault[g_stateObj.appearance], 0);

	// StepArea処理
	g_stepAreaFunc.get(g_stateObj.stepArea)();

	// mainSpriteのtransform追加処理
	addTransform(`mainSprite`, `playWindow`, g_playWindowFunc.get(g_stateObj.playWindow)(), g_transPriority.playWindow);
	// リングノートにもPlayWindowを適用 (ringSpriteが無い場合は逆行列のみ破棄)
	applyRingPlayWindow(ringSprite);

	// EffectのArrowEffect追加処理
	g_effectFunc.get(g_stateObj.effect)();

	// 現在の矢印・フリーズアローの速度の初期化 (速度変化時に直す)
	g_workObj.currentSpeed = 2;

	// プレイ中の速度変更による倍率 (1: 変更なし)。矢印・フリーズアロー・リングの移動量に掛ける
	g_workObj.userSpeedRate = 1;

	// 開始位置、楽曲再生位置の設定
	const firstFrame = g_scoreObj.frameNum;

	/**
	 * 譜面フレーム位置に対応する実時刻を取得
	 * - 音源クロック基準の現在位置との差分から逆算する
	 * @param {number} _frame 譜面フレーム位置(小数)
	 * @returns {number} performance.now基準の時刻(ms)
	 */
	const getFrameTime = _frame => {
		const now = performance.now();
		return now + (_frame - g_getFramePosition(now)) * 1000 / g_fps;
	};

	/**
	 * レーンで現在ヒット中のフリーズアローを取得
	 * @param {number} _lane
	 * @returns {object|undefined}
	 */
	const getHoldingFrz = _lane => {
		const frz = g_attrObj[`frz${_lane}_${g_workObj.judgFrzCnt?.[_lane]}`];
		return frz !== undefined && frz.releaseTimeAtHit !== null &&
			!frz.isMoving && !frz.judgEndFlg ? frz : undefined;
	};

	/**
	 * フリーズアロー終点の時刻を取得
	 * - 終点は譜面データの終点フレームを音源クロック基準の時刻へ変換して求める
	 * - 停止・逆走中でも譜面通りの終点となり、帯残量には依存しない
	 * @param {object} _frz
	 * @returns {number} performance.now基準の時刻 (終点不明時はInfinity)
	 */
	const getFrzEndTime = _frz => Number.isFinite(_frz.endFrame) ?
		getFrameTime(_frz.endFrame) : Infinity;

	/**
	 * フリーズアロー終点に対応する時刻を取得
	 * - 終点後の離上時間を累計へ含めないための上限
	 * @param {object} _frz
	 * @param {number} [_time=performance.now()]
	 * @returns {number}
	 */
	const getFrzReleaseLimitTime = (_frz, _time = performance.now()) =>
		Math.min(_time, getFrzEndTime(_frz));

	let musicStartFrame = firstFrame + g_headerObj.blankFrame;
	g_audio.volume = (firstFrame === 0 ? g_stateObj.volume / 100 : 0);

	// 曲時間制御変数
	let thisTime;
	let buffTime;
	let musicStartTime;
	let musicStartCtxTime;
	let musicStartFlg = false;
	let inputStartTime = performance.now();
	let isPaused = false; // 一時停止中かどうか(経路によらず共通のフラグ)
	let manualPauseFlg = false; // 手動ポーズによる一時停止かどうか(true時はvisibilitychangeでの自動再開をスキップ)
	let pausedElapsedTime = null; // [AudioPlayer/開始後のみ] 一時停止時点の再生位置(秒)
	let pausedStartAdjustment = null; // [AudioPlayer/開始前のみ] 開始予定までの残り時間(秒)
	let countdownTimeoutId = null; // 再開前カウントダウンのタイマーID。null=カウントダウン中でない
	const mySessionId = ++g_timelineSessionId; // このmainInit()実行を識別するID

	g_inputKeyBuffer = {};
	g_laneReleaseTimes = Array.from({ length: keyNum }, () => ({ elapsed: 0, start: null }));

	const updateLaneRelease = (_lane, _eventTime) => {
		if (isPaused || g_stateObj.autoAll !== C_FLG_OFF) {
			return;
		}
		const time = Math.max(inputStartTime, normalizeEventTime(_eventTime));
		const release = g_laneReleaseTimes[_lane];
		const held = g_touchLanes.has(_lane) || g_workObj.keyCtrlN[_lane].some(keyIsDown);
		if (held) {
			// 押し直しで離上区間を確定する際も、フリーズアロー終点を過ぎた分は加算しない
			const holdingFrz = getHoldingFrz(_lane);
			release.elapsed = getLaneReleasedTime(_lane,
				holdingFrz !== undefined ? getFrzReleaseLimitTime(holdingFrz, time) : time);
			release.start = null;
		} else {
			release.start ??= time;
		}
	};
	// ステップゾーン周辺のタッチ判定
	g_laneTouchCleanup = bindLaneTouch(divRoot, updateLaneRelease);

	// 終了時間の設定
	let duration = g_audio.duration * g_fps;
	g_scoreObj.fadeOutFrame = Infinity;
	g_scoreObj.fadeOutTerm = C_FRM_AFTERFADE;

	// フェードアウト時間指定の場合、その7秒(=420フレーム)後に終了する
	let fadeNo = -1;
	if (g_headerObj.fadeFrame?.length >= g_stateObj.scoreId + 1) {
		fadeNo = (isNaN(parseInt(g_headerObj.fadeFrame[g_stateObj.scoreId][0])) ? -1 : g_stateObj.scoreId);
	}
	if (fadeNo !== -1) {
		// フェードアウト指定の場合、曲長(フェードアウト開始まで)は FadeFrame - (本来のblankFrame)
		duration = parseInt(g_headerObj.fadeFrame[fadeNo][0]) - g_headerObj.blankFrameDef;
		g_scoreObj.fadeOutFrame = Math.ceil(duration / g_headerObj.playbackRate + g_headerObj.blankFrame + g_stateObj.adjustment);

		if (g_headerObj.fadeFrame[fadeNo].length > 1) {
			g_scoreObj.fadeOutTerm = Number(g_headerObj.fadeFrame[fadeNo][1]);
		}
	}

	// 終了時間指定の場合、その値を適用する
	let endFrameUseFlg = false;
	const tmpEndFrame = g_headerObj.endFrame?.[g_stateObj.scoreId] || g_headerObj.endFrame?.[0];
	if (!isNaN(parseInt(tmpEndFrame))) {
		// 終了時間指定の場合、曲長は EndFrame - (本来のblankFrame)
		duration = parseInt(tmpEndFrame) - g_headerObj.blankFrameDef;
		endFrameUseFlg = true;
	}

	let fullFrame = Math.ceil(duration / g_headerObj.playbackRate + g_headerObj.blankFrame + g_stateObj.adjustment);
	if (g_scoreObj.fadeOutFrame !== Infinity && !endFrameUseFlg) {
		fullFrame += g_scoreObj.fadeOutTerm;
	}
	g_scoreObj.fullFrame = fullFrame;
	const fullTime = transFrameToTimer(fullFrame - g_stateObj.intAdjustment);

	// フレーム数
	divRoot.appendChild(createDivCss2Label(`lblframe`, g_scoreObj.baseFrame, { ...g_lblPosObj.lblframe, display: g_workObj.lifegaugeDisp }));

	// ライフ(数字)部作成
	const intLifeVal = Math.floor(g_workObj.lifeVal);
	let lblInitColor = g_cssObj.life_Failed;
	if (g_workObj.lifeVal === g_headerObj.maxLifeVal) {
		lblInitColor = g_cssObj.life_Max;
	} else if (g_workObj.lifeVal >= g_workObj.lifeBorder) {
		lblInitColor = g_cssObj.life_Cleared;
	}

	// 曲名・アーティスト名、譜面名表示
	const playbackView = (g_headerObj.playbackRate === 1 ? `` : ` [Rate:${g_headerObj.playbackRate}]`);
	const musicTitle = (g_headerObj.musicTitles[g_headerObj.musicNos[g_stateObj.scoreId]] || g_headerObj.musicTitle) + playbackView;
	const artistName = g_headerObj.artistNames[g_headerObj.musicNos[g_stateObj.scoreId]] || g_headerObj.artistName;
	const assistFlg = (g_autoPlaysBase.includes(g_stateObj.autoPlay) ? `` : `-${getStgDetailName(g_stateObj.autoPlay)}${getStgDetailName('less')}`);
	const shuffleName = (g_stateObj.shuffle !== C_FLG_OFF ? `: ${getShuffleName()}` : ``);

	// 曲名・アーティスト名、譜面名のサイズ調整
	const checkMusicSiz = (_text, _siz) => getFontSize2(_text, g_headerObj.playingWidth - g_headerObj.customViewWidth - 125, { maxSiz: _siz });

	const makerView = g_headerObj.makerView ? ` (${g_headerObj.creatorNames[g_stateObj.scoreId]})` : ``;
	const transKeyName = getTransKeyName();
	const autoAll = g_stateObj.autoAll === C_FLG_ON ? ` &gt; AutoPlay` : ``;
	let difName = `[${getKeyName(g_headerObj.keyLabels[g_stateObj.scoreId])}${transKeyName} / ` +
		`${g_headerObj.difLabels[g_stateObj.scoreId]}${assistFlg}${shuffleName}${makerView}${autoAll}]`;
	let creditName = `${musicTitle} / ${artistName}`;
	if (checkMusicSiz(creditName, g_limitObj.musicTitleSiz) < 12) {
		creditName = `${musicTitle}`;
		difName = `/ ${artistName} ` + difName;
	}

	multiAppend(infoSprite,

		// ライフ（数字）
		createDivCss2Label(`lblLife`, intLifeVal, {
			x: 0, y: 30, w: 70, h: 20, siz: g_limitObj.jdgCntsSiz, display: g_workObj.lifegaugeDisp,
		}, lblInitColor),

		// ゲージ種類
		createDivCss2Label(`lblGaugeMode`, g_stateObj.gauge, { ...g_lblPosObj.lblGaugeMode, display: g_workObj.musicinfoDisp }),

		// ライフ背景
		createColorObject2(`lifeBackObj`, { ...g_lblPosObj.lifeBackObj, display: g_workObj.lifegaugeDisp }, g_cssObj.life_Background),

		// ライフ本体
		createColorObject2(`lifeBar`, {
			x: 5, y: 50 + (g_headerObj.playingHeight - 100) * (g_headerObj.maxLifeVal - intLifeVal) / g_headerObj.maxLifeVal,
			w: 15, h: (g_headerObj.playingHeight - 100) * intLifeVal / g_headerObj.maxLifeVal, styleName: `lifeBar`,
			display: g_workObj.lifegaugeDisp,
		}, lblInitColor),

		// ライフ：ボーダーライン
		// この背景の画像は40x16で作成しているが、`padding-right:5px`があるためサイズを35x16で作成
		createColorObject2(`lifeBorderObj`, {
			x: 10, y: 42 + (g_headerObj.playingHeight - 100) * (g_headerObj.maxLifeVal - g_workObj.lifeBorder) / g_headerObj.maxLifeVal,
			w: 35, h: 16, background: C_CLR_BORDER, styleName: `lifeBorder`,
			fontFamily: getBasicFont(), display: g_workObj.lifegaugeDisp,
		}, g_cssObj.life_Border, g_cssObj.life_BorderColor),

		// 曲名・アーティスト名表示
		createDivCss2Label(`lblCredit`, creditName, { ...g_lblPosObj.lblCredit, siz: checkMusicSiz(creditName, g_limitObj.musicTitleSiz) }),

		// 譜面名表示
		createDivCss2Label(`lblDifName`, difName, { ...g_lblPosObj.lblDifName, siz: checkMusicSiz(difName, 12) }),

		// 曲時間表示：現在時間
		createDivCss2Label(`lblTime1`, `-:--`, { ...g_lblPosObj.lblTime1, display: g_workObj.musicinfoDisp }),

		// 曲時間表示：総時間
		createDivCss2Label(`lblTime2`, `/ ${fullTime}`, { ...g_lblPosObj.lblTime2, display: g_workObj.musicinfoDisp }),
	);

	if (g_stateObj.frzReturn !== C_FLG_OFF) {
		multiAppend(infoSprite,
			// FrzReturnゲージ
			createColorObject2(`lifeBackFrzObj`, { ...g_lblPosObj.lifeBackFrzObj, display: g_workObj.scoreDisp }, g_cssObj.life_Background),
			createColorObject2(`lifeBarFrz`, { ...g_lblPosObj.lifeBarFrz, display: g_workObj.scoreDisp }, g_cssObj.life_frzNormal),
		)
	}

	if (g_workObj.nonDefaultSc) {
		const diffX = g_sWidth + g_headerObj.scAreaWidth - 85 + g_diffObj.shortcutX;
		const diffY = g_headerObj.playingHeight + g_diffObj.shortcutY;
		multiAppend(infoSprite,
			createDivCss2Label(`lblTitleBack`, `[${g_lblNameObj.l_titleBack}]`, {
				...g_lblPosObj.lblMainScHeader, x: diffX, y: diffY - 95,
			}),
			createDivCss2Label(`lblTitleBackSc`, g_isMac ? `Shift+${g_kCd[g_headerObj.keyRetry]}` : g_kCd[g_headerObj.keyTitleBack], {
				...g_lblPosObj.lblMainScKey, x: diffX, y: diffY - 80,
				fontWeight: g_headerObj.keyTitleBack === C_KEY_TITLEBACK ? `normal` : `bold`,
			}),
			createDivCss2Label(`lblRetry`, `[${g_lblNameObj.l_retry}]`, {
				...g_lblPosObj.lblMainScHeader, x: diffX, y: diffY - 65,
			}),
			createDivCss2Label(`lblRetrySc`, g_kCd[g_headerObj.keyRetry], {
				...g_lblPosObj.lblMainScKey, x: diffX, y: diffY - 50,
				fontWeight: g_headerObj.keyRetry === C_KEY_RETRY ? `normal` : `bold`,
			}),
			createDivCss2Label(`lblPause`, `[${g_lblNameObj.l_pause}]`, {
				...g_lblPosObj.lblMainScHeader, x: diffX, y: diffY - 35,
			}),
			createDivCss2Label(`lblPauseSc`, g_kCd[g_headerObj.keyPause], {
				...g_lblPosObj.lblMainScKey, x: diffX, y: diffY - 20,
				fontWeight: g_headerObj.keyPause === C_KEY_PAUSE ? `normal` : `bold`,
			}),
		);
	}

	// ボーダーライン表示
	lifeBorderObj.textContent = g_workObj.lifeBorder;
	if (g_stateObj.lifeBorder === 0 || g_workObj.lifeVal === g_headerObj.maxLifeVal) {
		lifeBorderObj.style.display = C_DIS_NONE;
	}

	// 歌詞表示
	const wordSprite = createEmptySprite(judgeSprite, `wordSprite`, { w: g_headerObj.playingWidth });
	for (let j = 0; j <= g_scoreObj.wordMaxDepth; j++) {
		const wordY = (j % 2 === 0 ? 10 : (g_headerObj.bottomWordSetFlg ? g_posObj.distY + 10 : g_headerObj.playingHeight - 60));
		wordSprite.appendChild(createDivCss2Label(`lblword${j}`, ``, { ...g_lblPosObj.lblWord, y: wordY, fontFamily: getBasicFont() }));
	}

	const jdgGroups = [`J`, `FJ`];
	const jdgX = [g_headerObj.playingWidth / 2 - 220, g_headerObj.playingWidth / 2 - 120];
	const jdgY = [(g_headerObj.playingHeight + g_posObj.stepYR) / 2 - 60, (g_headerObj.playingHeight + g_posObj.stepYR) / 2 + 10];
	if (g_stateObj.d_background === C_FLG_OFF && g_headerObj.jdgPosReset && g_diffObj.arrowJdgX === 0) {
		// jdgPosResetオプションにより判定位置変更が阻害されることを防ぐため、
		// X座標が変わった場合は判定位置変更が行われたと判断
	} else {
		jdgX[0] += g_diffObj.arrowJdgX;
		jdgX[1] += g_diffObj.frzJdgX;
		jdgY[0] += g_diffObj.arrowJdgY;
		jdgY[1] += g_diffObj.frzJdgY;
	}
	if (g_stateObj.playWindow === `SideScroll`) {
		jdgX[0] += 30;
		jdgX[1] -= 60;
	}

	jdgGroups.forEach((jdg, j) => {
		// キャラクタ表示
		const charaJ = createDivCss2Label(`chara${jdg}`, ``, {
			x: jdgX[j], y: jdgY[j],
			w: g_limitObj.jdgCharaWidth, h: g_limitObj.jdgCharaHeight, siz: g_limitObj.jdgCharaSiz,
			opacity: objOpacity, display: g_workObj.judgmentDisp,
		}, g_cssObj.common_ii);
		charaJ.setAttribute(`cnt`, 0);

		multiAppend(judgeSprite,

			// キャラクタ表示
			charaJ,

			// コンボ表示
			createDivCss2Label(`combo${jdg}`, ``, {
				x: jdgX[j] + 170, y: jdgY[j],
				w: g_limitObj.jdgCharaWidth, h: g_limitObj.jdgCharaHeight, siz: g_limitObj.jdgCharaSiz,
				opacity: objOpacity, display: g_workObj.judgmentDisp,
			}, g_cssObj[`common_combo${jdg}`]),

			// Fast/Slow表示
			createDivCss2Label(`diff${jdg}`, ``, {
				x: jdgX[j] + 170, y: jdgY[j] + 25,
				w: g_limitObj.jdgCharaWidth, h: g_limitObj.jdgCharaHeight, siz: g_limitObj.mainSiz,
				opacity: objOpacity, display: g_workObj.fastslowDisp,
			}, g_cssObj.common_combo),

		);
	});

	// 判定カウンタ表示
	const jdgMainScoreObj = {
		Ii: [`ii`, 0], Shakin: [`shakin`, 1], Matari: [`matari`, 2], Shobon: [`shobon`, 3], Uwan: [`uwan`, 4],
		MCombo: [`combo`, 5], Kita: [`kita`, 7], Iknai: [`iknai`, 8], FCombo: [`combo`, 9],
	};
	Object.keys(jdgMainScoreObj).forEach(jdgScore =>
		infoSprite.appendChild(
			createDivCss2Label(`lbl${jdgScore}`, 0, {
				x: g_headerObj.playingWidth - 110 + (g_workObj.nonDefaultSc ? g_headerObj.scAreaWidth : 0),
				y: g_limitObj.jdgCntsHeight * (jdgMainScoreObj[jdgScore][1] + 1),
				w: g_limitObj.jdgCntsWidth, h: g_limitObj.jdgCntsHeight, siz: g_limitObj.jdgCntsSiz, align: C_ALIGN_RIGHT,
				display: g_workObj.scoreDisp,
			}, g_cssObj[`common_${jdgMainScoreObj[jdgScore][0]}`])
		)
	);

	// パーフェクト演出
	judgeSprite.appendChild(createDivCss2Label(`finishView`, ``, g_lblPosObj.finishView, g_cssObj.common_kita));

	// 曲情報OFF
	if (g_stateObj.d_musicinfo === C_FLG_OFF) {
		[`lblCredit`, `lblDifName`].forEach(labelName => changeStyle(labelName, g_lblPosObj.musicInfoOFF));
	}

	// デバッグ時のみフレーム数を残す
	if (!g_isDebug) {
		lblframe.style.display = C_DIS_NONE;
	}

	// Ready?表示
	if (!g_headerObj.customReadyUse) {
		const readyColor = g_headerObj.readyColor || g_headerObj.setColorOrg[0];
		let readyDelayFrame = 0;
		if (g_stateObj.fadein === 0 && g_headerObj.readyDelayFrame > 0 &&
			g_headerObj.readyDelayFrame + g_stateObj.adjustment > 0) {
			readyDelayFrame = g_headerObj.readyDelayFrame + g_stateObj.adjustment;
		}
		const readyHtml = g_headerObj.readyHtml ||
			`<span style='color:${readyColor};font-size:${wUnit(60)};'>R</span>EADY<span style='font-size:${wUnit(50)};'>?</span>`;

		const baseStyle = {
			x: g_workObj.playingX + (g_headerObj.playingWidth - g_sWidth) / 2,
			y: g_headerObj.playingY + (g_headerObj.playingHeight + g_posObj.stepYR) / 2 - 75,
			w: g_sWidth, h: 50, siz: 40,
			animationDuration: `${g_headerObj.readyAnimationFrame / g_fps}s`,
			animationName: g_headerObj.readyAnimationName,
			animationDelay: `${readyDelayFrame / g_fps}s`, opacity: 0,
		};
		divRoot.appendChild(
			createDivCss2Label(`lblReady`, readyHtml, baseStyle)
		);

		// リングノートがある譜面では、マウス操作が必要なことを Ready? と同じタイミングで案内
		if (ringSprite !== null) {
			divRoot.appendChild(
				createDivCss2Label(`lblRingHint`, `${g_ringObj.hintIcon}<span>${g_lblNameObj.ringHint}</span>`, {
					...baseStyle, siz: 18,
					y: g_headerObj.playingY + (g_headerObj.playingHeight + g_posObj.stepYR) / 2 - 10,
				})
			);
		}
	}

	const msg = [];
	if (getMusicUrl(g_stateObj.scoreId) === `nosound.mp3`) {
		msg.push(g_msgInfoObj.I_0004);
	}
	if (g_stateObj.shuffle.indexOf(`Mirror`) !== -1 &&
		g_stateObj.dataSaveFlg && g_stateObj.autoAll === C_FLG_OFF &&
		g_keyObj[`shuffle${keyCtrlPtn}`].filter((shuffleGr, j) => shuffleGr !== g_keyObj[`shuffle${keyCtrlPtn}_0d`][j]).length > 0) {
		msg.push(g_msgInfoObj.I_0005);
	}
	if (msg.length > 0) {
		makeInfoWindow(msg.join(`<br>`), `leftToRightFade`, { _x: g_workObj.playingX, _y: g_headerObj.playingY });
	}

	// ユーザカスタムイベント(初期)
	safeExecuteCustomHooks(`g_customJsObj.main`, g_customJsObj.main);
	const speedChange = g_headerObj.speedChangeUse ? g_stateObj.speedChange : C_FLG_OFF;
	const ringOnlyFlg = isRingOnlyScore();
	const ringUseFlg = hasRingNotes();

	/**
	 * プレイ中の速度変更の反映
	 * - 画面上にある矢印・フリーズアロー(帯)・リングは、ステップゾーン(到達)までの残り量を新旧の倍率比で換算し直す。
	 *   到達(判定)フレームは変わらず、見た目の移動量のみが変わる
	 * - 初期速度より遅くはできないため、出現位置の引き伸ばしは不要
	 * @param {number} _dir 1: 加速, -1: 減速
	 */
	const changeUserSpeed = _dir => {
		if (speedChange === C_FLG_OFF) {
			return;
		}
		// 下限は初期速度、上限は初期速度の speedChangeMaxRate 倍
		// リングのみの譜面は、Speedが無効のためRingSpeedを基準にする
		const baseSpd = ringOnlyFlg ? g_stateObj.ringSpeed : g_stateObj.speed;
		const nextSpd = Math.min(Math.max(
			Math.round((baseSpd * g_workObj.userSpeedRate + _dir * g_settings.speedChangeStep) * 100) / 100,
			baseSpd), Math.max(baseSpd, baseSpd * g_settings.speedChangeMaxRate));
		const nextRate = nextSpd / baseSpd;
		if (nextRate === g_workObj.userSpeedRate) {
			return;
		}
		const ratio = nextRate / g_workObj.userSpeedRate;
		g_workObj.userSpeedRate = nextRate;
		updatePauseSpeedBtns();

		// 矢印・フリーズアロー
		const rescaleAttr = (_name, _cnts, _judgCnts, _frzFlg) => {
			for (let j = 0; j < keyNum; j++) {
				for (let k = _judgCnts[j]; k <= _cnts[j]; k++) {
					const objName = `${_name}${j}_${k}`;
					const attr = g_attrObj[objName];
					if (attr === undefined || document.getElementById(objName) === null) {
						continue;
					}
					// ヒット中は開始矢印を固定。判定終了後の移動には Motion を適用しない。
					if (!_frzFlg || attr.isMoving || attr.judgEndFlg) {
						const stepY = C_STEP_Y + g_posObj.reverseStepY * attr.dividePos;
						// Motion による残り距離は倍率変更の対象外
						const motionRest = attr.judgEndFlg ? 0 : attr.dir * attr.boostDir *
							sumData(g_workObj.motionOnFrames.slice(0, Math.max(attr.boostCnt + 1, 0)));
						const rescaleY = _y => stepY + motionRest + (_y - stepY - motionRest) * ratio;
						attr.y = rescaleY(attr.y);
						attr.prevY = rescaleY(attr.prevY);
						movArrowY.get(attr.movLockFlg)(objName, attr.y);
					}

					if (_frzFlg) {
						attr.frzBarLength *= ratio;
						const topOffset = attr.hitOffset ?? 0;
						const barOrigin = C_ARW_WIDTH / 2 + topOffset;
						if (attr.judgEndFlg) {
							// 判定終了後は、残り移動距離と表示中の帯の長さが異なる
							attr.barY = barOrigin + (attr.barY - barOrigin) * ratio;
							attr.btmY = topOffset + (attr.btmY - topOffset) * ratio;
							attr.barStyle.height = wUnit(parseFloat(attr.barStyle.height) * ratio);
						} else {
							attr.barY = barOrigin - attr.frzBarLength * attr.dividePos;
							attr.btmY = topOffset + attr.frzBarLength * attr.dir;
							attr.barStyle.height = wUnit(attr.frzBarLength);
						}
						attr.barStyle.top = wUnit(attr.barY);
						attr.btmRootStyle.top = wUnit(attr.btmY);
					}
				}
			}
		};
		rescaleAttr(`dummyArrow`, dummyArrowCnts, g_workObj.judgDummyArrowCnt, false);
		rescaleAttr(`arrow`, arrowCnts, g_workObj.judgArrowCnt, false);
		rescaleAttr(`dummyFrz`, dummyFrzCnts, g_workObj.judgDummyFrzCnt, true);
		rescaleAttr(`frz`, frzCnts, g_workObj.judgFrzCnt, true);

		// リングノート
		rings.forEach(ring => {
			ring.progress = 1 - (1 - ring.progress) * ratio;
			ring.body.style.transform = `scale(${getRingScale(ring.progress)})`;
		});

		// 現在の倍速を一時表示 (Speed / RingSpeed を横並びで「初期 → 現在」の形式で表示)
		// - リングが無い譜面はSpeedのみ、リングのみの譜面はRingSpeedのみ表示
		const speedTxt = (_name, _base) => {
			const cur = `${(_base * nextRate).toFixed(2)}x`;
			return nextRate === 1 ? `${_name}: ${cur}` : `${_name}: ${_base.toFixed(2)}x → ${cur}`;
		};
		const lblList = [
			...(ringOnlyFlg ? [] : [speedTxt(`Speed`, g_stateObj.speed)]),
			...(ringUseFlg ? [speedTxt(`RingSpeed`, g_stateObj.ringSpeed)] : []),
		];
		deleteDiv(divRoot, `lblSpeedChange`);
		const lblArea = createEmptySprite(divRoot, `lblSpeedChange`, {
			x: g_workObj.playingX + g_diffObj.speedUpX, y: g_sHeight - 60 + g_diffObj.speedUpY,
			w: g_sWidth, h: 20, pointerEvents: C_DIS_NONE,
		});
		lblList.forEach((txt, i) => lblArea.appendChild(createDivCss2Label(`lblSpeedChange${i}`, txt, {
			x: g_sWidth / lblList.length * i, y: 0, w: g_sWidth / lblList.length, h: 20,
			siz: lblList.length > 1 ? 14 : 16, align: C_ALIGN_CENTER, pointerEvents: C_DIS_NONE,
		})));
		clearTimeout(g_workObj.speedChangeLblTimer);
		g_workObj.speedChangeLblTimer = setTimeout(() => deleteDiv(divRoot, `lblSpeedChange`), 1500);
	};

	/**
	 * キーを押したときの処理
	 */
	const mainKeyDownActFunc = {

		OFF: (_code, _eventTime, _wasDown) => {
			const matchKeys = g_workObj.keyCtrlN;

			for (let j = 0; j < keyNum; j++) {
				if (!matchKeys[j].includes(_code)) {
					continue;
				}
				updateLaneRelease(j, _eventTime);
				if (!_wasDown && !g_touchLanes.has(j) && !g_judgObj.lockFlgs[j]) {
					g_judgObj.lockFlgs[j] = true;
					try {
						judgeArrow(j, _eventTime);
					} finally {
						// 判定中の例外でロックが残り、以降の入力を無視しないようにする
						g_judgObj.lockFlgs[j] = false;
					}
				}
			}
		},

		ON: (_code) => { },
	};

	// キー操作イベント
	document.onkeydown = async evt => {
		evt.preventDefault();
		const setCode = transCode(evt);

		if (evt.repeat && !g_mainRepeatObj.key.includes(setCode)) {
			return blockCode(setCode);
		}
		if (setCode === g_kCdN[g_headerObj.keyPause]) {
			isPaused ? resumeTimeline(true) : pauseTimeline(true);
			return blockCode(setCode);
		}
		// ポーズ中でも押下状態バッファ自体は常に最新化しておく
		const wasDown = keyIsDown(setCode);
		g_inputKeyBuffer[setCode] = true;
		if (isPaused) {
			if (setCode === g_kCdN[g_keycons.speedChangeKeys.Up]) {
				changeUserSpeed(1);
			} else if (setCode === g_kCdN[g_keycons.speedChangeKeys.Down]) {
				changeUserSpeed(-1);
			}
			return blockCode(setCode);
		}
		mainKeyDownActFunc[g_stateObj.autoAll](setCode, evt.timeStamp, wasDown);

		// 曲中リトライ、タイトルバック
		if (setCode === g_kCdN[g_headerObj.keyRetry]) {

			if (g_isMac && keyIsShift()) {
				// Mac OS、IPad OSはDeleteキーが無いためShift+BSで代用
				g_audio.pause();
				g_timerHandler.clearTimeout(g_timeoutEvtId);
				titleInit();

			} else {
				// その他の環境では単にRetryに対応するキーのみで適用
				await executeRetry(`Retry`);
			}

		} else if (setCode === g_kCdN[g_headerObj.keyTitleBack]) {
			g_audio.pause();
			g_timerHandler.clearTimeout(g_timeoutEvtId);
			if (keyIsShift()) {
				if (g_currentArrows !== g_fullArrows || g_stateObj.lifeMode === C_LFE_BORDER && g_workObj.lifeVal < g_workObj.lifeBorder) {
					g_gameOverFlg = true;
					g_finishFlg = false;
					g_resultObj.gaugeTransition.push([g_scoreObj.baseFrame, 0]);
				}
				resultInit();
			} else {
				titleInit();
			}

		} else if (setCode === g_kCdN[g_keycons.speedChangeKeys.Up]) {
			changeUserSpeed(1);
		} else if (setCode === g_kCdN[g_keycons.speedChangeKeys.Down]) {
			changeUserSpeed(-1);
		} else if (g_appearanceRanges.includes(g_stateObj.appearance) && g_stateObj.filterLock === C_FLG_OFF) {
			const MAX_FILTER_POS = 100;
			const MIN_FILTER_POS = 0;

			if (setCode === g_hidSudObj.pgDown[g_stateObj.appearance][g_stateObj.reverse]) {
				keyIsShift()
					? changeAppearanceBar(g_hidSudObj.filterPos, 2)
					: changeAppearanceFilter(Math.min(g_hidSudObj.filterPos + 1, MAX_FILTER_POS));
			} else if (setCode === g_hidSudObj.pgUp[g_stateObj.appearance][g_stateObj.reverse]) {
				keyIsShift()
					? changeAppearanceBar(g_hidSudObj.filterPos, -2)
					: changeAppearanceFilter(Math.max(g_hidSudObj.filterPos - 1, MIN_FILTER_POS));
			}
		}
		return blockCode(setCode);
	};

	/**
	 * キーを離したときの処理
	 */
	const mainKeyUpActFunc = {

		OFF: () => {
			for (let j = 0; j < keyNum; j++) {
				if (!g_touchLanes.has(j) &&
					g_workObj.keyCtrlN[j].find(key => keyIsDown(key)) === undefined) {
					$id(`stepDiv${j}`).display = C_DIS_NONE;
				}
			}
		},

		ON: () => { },
	};

	document.onkeyup = evt => {
		const setCode = transCode(evt);
		g_inputKeyBuffer[setCode] = false;
		for (let j = 0; j < keyNum; j++) {
			if (g_workObj.keyCtrlN[j].includes(setCode)) {
				updateLaneRelease(j, evt.timeStamp);
			}
		}
		mainKeyUpActFunc[g_stateObj.autoAll]();
	};

	/**
	 * 全体色変化（矢印）
	 * @param {number} _j 矢印位置
	 * @param {number} _k 矢印の表示順
	 * @param {string} _name 通常, ダミー
	 */
	const changeArrowColor = (_j, _k, _name) => {
		if (g_workObj[`mk${toCapitalize(_name)}ColorChangeAll`]?.[g_scoreObj.frameNum]) {

			/**
			 * 全体色の変更処理
			 * - 次の全体色変化対象の色と比較して一致した場合に色を変更
			 * @param {string} _type 
			 * @param {element} _baseObj 
			 */
			const changeColor = (_type, _baseObj) => {
				const cArrowColor = g_workObj[`${_name}${_type}Colors`][_j];
				const cArrowColorAll = g_workObj[`${_name}${_type}ColorsAll`][_j];
				if (_baseObj.getAttribute(`color`) !== cArrowColor && cArrowColorAll === cArrowColor) {
					_baseObj.style.background = cArrowColorAll;
					_baseObj.setAttribute(`color`, cArrowColorAll);
				}
			};

			// 矢印枠の色変化
			const arrowTop = document.getElementById(`${_name}Top${_j}_${_k}`);
			changeColor(``, arrowTop);

			// 矢印塗りつぶし部分の色変化
			if (g_headerObj.setShadowColor[0] !== ``) {
				const arrowShadow = document.getElementById(`${_name}Shadow${_j}_${_k}`);
				changeColor(`Shadow`, arrowShadow);
			}
		}
	};

	/**
	 * 全体色変化（フリーズアロー）
	 * @param {number} _j 矢印位置
	 * @param {number} _k 矢印の表示順
	 * @param {string} _name 通常, ダミー
	 * @param {string} _state フリーズアローの色変化対象 (Normal: 通常時、Hit: ヒット時)
	 */
	const changeFrzColor = (_j, _k, _name, _state) => {

		if (g_workObj[`mk${toCapitalize(_name)}ColorChangeAll`]?.[g_scoreObj.frameNum]) {
			const frzNo = `${_j}_${_k}`;
			const frzTop = document.getElementById(`${_name}Top${frzNo}`);
			const frzBar = document.getElementById(`${_name}Bar${frzNo}`);
			const frzBtm = document.getElementById(`${_name}Btm${frzNo}`);
			const frzTopShadow = document.getElementById(`${_name}TopShadow${frzNo}`);
			const frzBtmShadow = document.getElementById(`${_name}BtmShadow${frzNo}`);

			/**
			 * 全体色の変更処理
			 * @param {string} _type 
			 * @param {element} _baseObj 
			 * @param {element} _baseObj2 
			 */
			const changeColor = (_type, _baseObj, _baseObj2) => {
				const cFrzColor = g_workObj[`${_name}${_state}${_type}Colors`][_j];
				const cFrzColorAll = g_workObj[`${_name}${_state}${_type}ColorsAll`][_j];
				if (_baseObj.getAttribute(`color${_state}`) !== cFrzColor && cFrzColorAll === cFrzColor) {
					if (_baseObj2 && _state === `Normal`) {
						_baseObj2.style.background = cFrzColorAll;
					}
					_baseObj.style.background = cFrzColorAll;
					_baseObj.setAttribute(`color${_state}`, cFrzColorAll);
				}
			};

			// 矢印部分の色変化
			changeColor(``, frzBtm, frzTop);

			// 帯部分の色変化
			changeColor(`Bar`, frzBar);

			// 矢印塗りつぶし部分の色変化
			changeColor(`Shadow`, frzBtmShadow, frzTopShadow);
		}
	};


	/**
	 * 全体色変化
	 */
	const changeColorFunc = {
		arrow: (_j, _k) => changeArrowColor(_j, _k, `arrow`),
		dummyArrow: (_j, _k) => changeArrowColor(_j, _k, `dummyArrow`),
		frz: (_j, _k, _state) => changeFrzColor(_j, _k, `frz`, _state),
		dummyFrz: (_j, _k, _state) => changeFrzColor(_j, _k, `dummyFrz`, _state),
	};

	/**
	 * 矢印・フリーズアロー消去
	 * 
	 * @param {number} _j 矢印位置
	 * @param {string} _deleteName 削除オブジェクト名
	 */
	const judgeObjDelete = {};
	g_typeLists.arrow.forEach(type =>
		judgeObjDelete[type] = (_j, _deleteName) => {
			delete g_transforms[_deleteName];
			g_workObj[`judg${toCapitalize(type)}Cnt`][_j]++;
			document.getElementById(_deleteName).remove();
			delete g_attrObj[_deleteName];
		});

	/**
	 * 到達フレームとの判定ズレを取得 (60fps基準)
	 * - 小数フレームを含む targetFrame を優先し、未設定時は cnt にフォールバック
	 * @param {object} _attr 矢印・フリーズアローの属性情報
	 * @param {number} _cnt ステップゾーン到達までのフレーム数
	 * @returns {number}
	 */
	const getAttrDifFrame = (_attr, _cnt) => _attr?.targetFrame !== undefined ?
		getJudgeDifFrame(_attr) : toBaseFrame(_cnt);

	/**
	 * 自動判定
	 * ※mainInit内部で指定必須（arrowSprite指定）
	 * 
	 * @param {number} _j 矢印位置
	 * @param {object} _arrow 矢印(オブジェクト)
	 * 
	 * @param {number} _k 矢印の表示順
	 * @param {object} _frzRoot フリーズアロー(オブジェクト)
	 * @param {number} _cnt ステップゾーン到達までのフレーム数
	 * @param {number} _keyUpFrame キーを離したフレーム数
	 */
	const judgeMotionFunc = {

		// 矢印(枠外判定、AutoPlay: OFF)
		arrowOFF: (_j, _arrowName, _cnt) => {
			const difFrame = getAttrDifFrame(g_attrObj[_arrowName], _cnt);
			if (difFrame < (-1) * (g_judgObj.arrowJ[g_judgPosObj.shobon] + C_JUDG_RANGE_OFFSET)) {
				judgeUwan(difFrame, _j);
				judgeObjDelete.arrow(_j, _arrowName);
			}
		},

		// 矢印(オート、AutoPlay: ON)
		arrowON: (_j, _arrowName, _cnt) => {
			if (_cnt === 0) {
				const stepDivHit = document.getElementById(`stepHit${_j}`);

				judgeIi(toBaseFrame(_cnt), _j);
				stepDivHit.style.opacity = 1;
				stepDivHit.setAttribute(`cnt`, C_FRM_HITMOTION);
				judgeObjDelete.arrow(_j, _arrowName);
			}
		},

		// ダミー矢印(オート、AutoPlay: OFF)
		dummyArrowOFF: (_j, _arrowName, _cnt) => {
			if (_cnt === 0) {
				const stepDivHit = document.getElementById(`stepHit${_j}`);

				safeExecuteCustomHooks(`g_customJsObj.dummyArrow`, g_customJsObj.dummyArrow, _j);
				stepDivHit.style.top = wUnit(-15);
				stepDivHit.style.opacity = 1;
				stepDivHit.classList.value = ``;
				stepDivHit.classList.add(g_cssObj.main_stepDummy);
				stepDivHit.setAttribute(`cnt`, C_FRM_HITMOTION);
				judgeObjDelete.dummyArrow(_j, _arrowName);
			}
		},

		get dummyArrowON() {
			return this.dummyArrowOFF;
		},

		// フリーズアロー(成功時)
		frzOK: (_j, _k, _frzName, _cnt) => {
			judgeKita(toBaseFrame(_cnt), _j);
			$id(`frzHit${_j}`).opacity = 0;
			g_attrObj[_frzName].judgEndFlg = true;
			judgeObjDelete.frz(_j, _frzName);
		},

		// ダミーフリーズアロー(成功時)
		dummyFrzOK: (_j, _k, _frzName, _cnt) => {
			safeExecuteCustomHooks(`g_customJsObj.dummyFrz`, g_customJsObj.dummyFrz, _j);
			$id(`frzHit${_j}`).opacity = 0;
			g_attrObj[_frzName].judgEndFlg = true;
			judgeObjDelete.dummyFrz(_j, _frzName);
		},

		// フリーズアロー(枠外判定)
		frzNG: (_j, _k, _frzName, _cnt) => {
			const frz = g_attrObj[_frzName];
			// 保持中は終点判定(holdFrz)に任せる
			if (frz === undefined || !frz.isMoving) {
				return;
			}
			// オートプレイは到達フレーム(_cnt)基準で判定し、音源クロックの先行で
			// 開始ヒット(_cnt === 0)より先にミスにしない
			const difFrame = g_stateObj.autoAll === C_FLG_OFF
				? getAttrDifFrame(frz, _cnt)
				: toBaseFrame(_cnt);
			if (difFrame < (-1) * (g_judgObj.frzJ[g_judgPosObj.iknai] + C_JUDG_RANGE_OFFSET)) {
				judgeIknai(difFrame, _j);
				g_attrObj[_frzName].judgEndFlg = true;

				changeFailedFrz(_j, _k);
				if (g_headerObj.frzStartjdgUse) {
					judgeUwan(difFrame, _j);
				}
			}
		},

		// ダミーフリーズアロー(枠外判定)
		dummyFrzNG: (_j, _k, _frzName, _cnt) => { },

		// フリーズアロー(離上時間の累計による判定)
		frzKeyUp: (_j, _k, _frzName, _cnt, _limitTime = performance.now()) => {
			const frz = g_attrObj[_frzName];
			if (frz.releaseTimeAtHit === null) {
				return false;
			}
			const releasedMs = getLaneReleasedTime(_j, _limitTime) - frz.releaseTimeAtHit;
			if (releasedMs > 0) {
				frz.keyUpFrame = 1;
			}
			if (releasedMs > g_headerObj.frzAttempt * 1000 / C_JUDG_BASE_FPS) {
				judgeIknai(toBaseFrame(_cnt), _j);
				frz.judgEndFlg = true;
				changeFailedFrz(_j, _k);
				return true;
			}
			return false;
		},

	};

	/**
	 * 次矢印・フリーズアローへ判定を移すかチェック
	 * 
	 * - 判定対象の矢印／フリーズアローが未判定の状態で、現在の矢印／フリーズアローの判定領域が回復判定内に入った場合、
	 *   自身より前の判定をNG判定とした上で、判定対象の矢印／フリーズアローを強制的に削除
	 * - ただし、判定対象の矢印／フリーズアローがジャスト付近の場合は判定対象を優先する
	 *   (フリーズアローの場合、ヒット中の場合も判定対象が優先される)
	 * 
	 * @param {number} _j 矢印の位置
	 * @param {number} _k 矢印の表示順
	 * @param {number} _cnt ステップゾーン到達までのフレーム数
	 */
	const judgeNextFunc = {

		arrowOFF: (_j, _k, _cnt) => {

			const arrowDifFrame = getAttrDifFrame(g_attrObj[`arrow${_j}_${_k}`], _cnt);

			// 直前のフリーズアローが未判定で、自身の判定範囲がキター(O.K.)の範囲内のとき判定対象を矢印側へ移す
			// 本来はシャキン(Great)の範囲内としたいところだが、実装が複雑になるため上記条件とする
			// 移行判定には矢印自身の判定ズレを使用する
			judgeNextFunc.frzOFF(_j, g_workObj.judgFrzCnt[_j] + 1, _cnt, arrowDifFrame);

			if (g_workObj.judgArrowCnt[_j] !== _k - 1) {
				return;
			}
			if (arrowDifFrame > g_judgObj.arrowJ[g_judgPosObj.shakin] + C_JUDG_RANGE_OFFSET) {
				return;
			}
			const prevArrowName = `arrow${_j}_${g_workObj.judgArrowCnt[_j]}`;
			const prevArrow = g_attrObj[prevArrowName];
			if (prevArrow === undefined) {
				return;
			}
			const prevDifFrame = getAttrDifFrame(prevArrow, prevArrow.cnt);

			if (prevDifFrame < (-1) * (g_judgObj.arrowJ[g_judgPosObj.ii] + C_JUDG_RANGE_OFFSET)) {

				// 自身より前の矢印が未判定の場合、強制的に枠外判定を行い矢印を削除
				if (prevDifFrame >= (-1) * (g_judgObj.arrowJ[g_judgPosObj.uwan] + C_JUDG_RANGE_OFFSET)) {
					judgeUwan(prevDifFrame, _j);
					judgeObjDelete.arrow(_j, prevArrowName);
				}
			}
		},

		arrowON: (_j, _k, _cnt) => true,
		get dummyArrowOFF() {
			return this.arrowON;
		},
		get dummyArrowON() {
			return this.arrowON;
		},

		frzOFF: (_j, _k, _cnt, _limitDifFrame) => {

			// 判定対象が自身より前のフリーズアローで、自身の判定範囲がキター(O.K.)の範囲内のとき
			if (g_workObj.judgFrzCnt[_j] !== _k - 1) {
				return;
			}
			// 矢印から呼ばれた場合は矢印自身の判定ズレを優先する
			const nextDifFrame = _limitDifFrame ??
				getAttrDifFrame(g_attrObj[`frz${_j}_${_k}`], _cnt);
			const prevFrzName = `frz${_j}_${g_workObj.judgFrzCnt[_j]}`;
			const prevFrz = g_attrObj[prevFrzName];
			if (prevFrz === undefined) {
				return;
			}
			const prevDifFrame = getAttrDifFrame(prevFrz, prevFrz.cnt);

			// 判定済み(失敗)のフリーズアローは、次のノーツが後方かつ入力受付範囲内なら削除して対象を移す
			if (prevFrz.judgEndFlg) {
				if (prevDifFrame < nextDifFrame && isNextNoteInFrzRange(nextDifFrame)) {
					judgeObjDelete.frz(_j, prevFrzName);
				}
				return;
			}

			// 自身より前のフリーズアローが移動中かつキター(O.K.)の領域外のとき
			if (prevFrz.isMoving && canAdvanceFrzTarget(prevDifFrame, nextDifFrame)) {

				// 自身より前のフリーズアローは未判定のため、強制的に枠外判定を行う
				judgeIknai(prevDifFrame, _j);
				if (g_headerObj.frzStartjdgUse) {
					judgeUwan(prevDifFrame, _j);
				}
				// 自身より前のフリーズアローを削除して判定対象を自身に変更 (g_workObj.judgFrzCnt[_j]をカウントアップ)
				judgeObjDelete.frz(_j, prevFrzName);
			}
		},

		frzON: (_j, _k, _cnt) => {

			if (_cnt === 0) {
				changeHitFrz(_j, _k, `frz`);
				if (g_headerObj.frzStartjdgUse) {
					judgeIi(toBaseFrame(_cnt), _j);
				}
			}
		},

		dummyFrzOFF: (_j, _k, _cnt) => {
			if (_cnt === 0) {
				changeHitFrz(_j, _k, `dummyFrz`);
			}
		},
		get dummyFrzON() {
			return this.dummyFrzOFF;
		},
	};

	/**
	 * 矢印・フリーズアロー種類別の処理関数
	 * - AutoPlay設定(g_stateObj.autoAll)は譜面中に変わらないため、ここで解決しておき
	 *   フレーム毎の文字列結合・プロパティ検索を避ける
	 * - colorChangeKey: 全体色変化の判定キー (g_workObj[colorChangeKey][フレーム数])
	 */
	const objFuncs = {};
	[`arrow`, `dummyArrow`].forEach(name => {
		objFuncs[name] = {
			colorChangeKey: `mk${toCapitalize(name)}ColorChangeAll`,
			judgeMotion: judgeMotionFunc[`${name}${g_stateObj.autoAll}`],
			judgeNext: judgeNextFunc[`${name}${g_stateObj.autoAll}`],
		};
	});
	[`frz`, `dummyFrz`].forEach(name => {
		objFuncs[name] = {
			colorChangeKey: `mk${toCapitalize(name)}ColorChangeAll`,
			judgeNext: judgeNextFunc[`${name}${g_stateObj.autoAll}`],
			judgeOK: judgeMotionFunc[`${name}OK`],
			judgeNG: judgeMotionFunc[`${name}NG`],
			judgeKeyUp: name === `frz` && g_stateObj.autoAll === C_FLG_OFF ? judgeMotionFunc.frzKeyUp : undefined,
			judgeDelete: judgeObjDelete[name],
		};
	});

	/**
	 * 全体色変化の実行
	 * - 全体色変化があるフレームのみ処理を行う
	 * @param {number} _j 
	 * @param {number} _k 
	 * @param {string} _name 矢印・フリーズアローの種類 (arrow, dummyArrow, frz, dummyFrz)
	 * @param {string} _state Normal: 通常時, Hit: ヒット時 (フリーズアローのみ)
	 */
	const changeColorOnFrame = (_j, _k, _name, _state) => {
		if (g_workObj[objFuncs[_name].colorChangeKey]?.[g_scoreObj.frameNum]) {
			changeColorFunc[_name](_j, _k, _state);
		}
	};

	/**
	 * 矢印・フリーズアロー共通の属性情報の生成
	 * - 初期表示位置(y)もここで算出する
	 * @param {object} _attrs 矢印・フリーズアロー個別の属性
	 *   (pos: 矢印種類, arrivalFrame: 到達フレーム数, initY: 初期表示位置, 
	 *    initBoostY: Motion有効時の初期表示位置加算, motionFrame: アニメーション有効フレーム数)
	 * @param {number} _j 矢印位置
	 * @returns {object}
	 */
	const makeBaseAttr = (_attrs, _j) => {
		const dividePos = g_workObj.dividePos[_j] % 2;
		const stepY = C_STEP_Y + g_posObj.reverseStepY * dividePos;
		// 到達フレームの小数部だけ手前/奥にずらして等間隔を保つ
		const frameOffset = _attrs.frameOffset ?? 0;
		const firstPosY = stepY + ((_attrs.initY + frameOffset * (_attrs.arrivalSpeed ?? 0)) *
			_attrs.boostSpd * g_workObj.userSpeedRate +
			_attrs.initBoostY * _attrs.boostDir) * g_workObj.scrollDir[_j];
		return {
			// 生存フレーム数
			cnt: _attrs.arrivalFrame + 1,
			// 判定基準となる到達フレーム (譜面フレーム)
			targetFrame: g_scoreObj.frameNum + _attrs.arrivalFrame + frameOffset,
			// 生存フレーム数 (ストップ分除去、個別加速/Motionオプション用)
			boostCnt: _attrs.motionFrame,
			// 個別加速量
			boostSpd: _attrs.boostSpd,
			// ステップゾーン位置 (0: デフォルト, 1: リバース)
			dividePos: dividePos,
			// スクロール方向 (1: デフォルト, -1: リバース)
			dir: g_workObj.scrollDir[_j],
			// 個別加速方向 (1: 順方向加速, -1: 逆方向加速)
			boostDir: _attrs.boostDir,
			// 前フレーム時の位置 (判定、Motion適用中のアルファ値制御で使用)
			prevY: firstPosY,
			// 現フレーム時の位置
			y: firstPosY,
			// 移動ロックフラグ(矢印モーション設定後に再設定)
			movLockFlg: false,
		};
	};

	/**
	 * 矢印・フリーズアローのCSSモーション設定
	 * @param {string} _name 矢印・フリーズアローの種類 (arrow, dummyArrow, frz, dummyFrz)
	 * @param {number} _j 矢印位置
	 * @param {number} _arrivalFrame 到達フレーム数
	 * @param {HTMLDivElement} _subRoot 矢印・フリーズアローのサブルート
	 * @param {HTMLDivElement[]} [_arrowRoots] フリーズアローの矢印部分のルート (開始矢印, 後発矢印)
	 */
	const setCssMotions = (_name, _j, _arrivalFrame, _subRoot, _arrowRoots = []) => {
		const duration = `${_arrivalFrame / g_fps}s`;
		if (g_workObj[`${_name}CssMotions`][_j] !== ``) {
			_subRoot.classList.add(g_workObj[`${_name}CssMotions`][_j]);
			_subRoot.style.animationDuration = duration;
		}
		if (_arrowRoots.length > 0 && g_workObj[`${_name}ArrowCssMotions`][_j] !== ``) {
			_arrowRoots.forEach(obj => {
				obj.classList.add(g_workObj[`${_name}ArrowCssMotions`][_j]);
				obj.style.animationDuration = duration;
			});
		}
	};

	/**
	 * 矢印・フリーズアローの初期位置設定
	 * - 移動ロックフラグの確定、初期Y位置・X位置の設定を行う
	 * @param {string} _objName 矢印・フリーズアローのオブジェクト名
	 * @param {string} _name 矢印・フリーズアローの種類 (arrow, dummyArrow, frz, dummyFrz)
	 * @param {number} _j 矢印位置
	 * @param {number} _firstPosY 初期表示位置
	 * @param {number} _dividePos ステップゾーン位置 (0: デフォルト, 1: リバース)
	 */
	const setInitArrowPos = (_objName, _name, _j, _firstPosY, _dividePos) => {
		const stepY = C_STEP_Y + g_posObj.reverseStepY * _dividePos;
		const movLockFlg = g_workObj[`${_name}MovLock`][_j] || g_workObj.movLockEnabled;
		const initManualFlg = g_workObj[`${_name}InitManual`][_j] || g_workObj.initManualEnabled;
		g_attrObj[_objName].movLockFlg = movLockFlg;
		setArrowY.get(`${String(movLockFlg)}_${String(initManualFlg)}`)(_objName, _firstPosY, stepY);
		if (!initManualFlg) {
			addTransform(_objName, `rootX`, `translateX(${wUnit(g_workObj.stepX[_j])})`);
		}
	};

	/**
	 * 矢印・フリーズアロー(移動中)の位置更新
	 * - 個別加速・Motion、移動ロック、Motion適用中のアルファ値制御を含む
	 * - 速度が0(ストップ中)のときは何もしない
	 * @param {string} _objName 矢印・フリーズアローのオブジェクト名
	 * @param {object} _attr g_attrObj[_objName]
	 */
	const updateArrowPos = (_objName, _attr) => {
		if (g_workObj.currentSpeed === 0) {
			return;
		}
		_attr.prevY = _attr.y;
		_attr.y -= (g_workObj.currentSpeed * g_workObj.userSpeedRate * _attr.boostSpd +
			(g_workObj.motionOnFrames[_attr.boostCnt] || 0) * _attr.boostDir) * _attr.dir;
		movArrowY.get(_attr.movLockFlg)(_objName, _attr.y);
		g_motionAlphaFunc.get(g_stateObj.motion)(_objName, _attr);
		_attr.boostCnt--;
	};

	/**
	 * 矢印属性情報の生成
	 * @param {object} _attrs 矢印個別の属性
	 * @param {string} _name 矢印名
	 * @param {number} _j 矢印位置
	 * @returns {object}
	 */
	const makeArrowAttr = (_attrs, _name, _j) => {
		const attr = makeBaseAttr(_attrs, _j);

		// 矢印色の設定
		// - 枠/塗りつぶし色: attr.Arrow / ArrowShadow
		g_typeLists.arrowColor.forEach(val => attr[`Arrow${val}`] = g_workObj[`${_name}${val}Colors`][_j]);
		return attr;
	};

	/**
	 * 矢印オブジェクトの生成
	 * - 後で生成されたものが手前に表示されるため、塗りつぶし ⇒ 枠の順で作成
	 * @param {HTMLDivElement} _arrowSubRoot 矢印のサブルート
	 * @param {string} _name 矢印名
	 * @param {number} _j 矢印位置
	 * @param {number} _arrowCnt 現在の判定矢印順
	 * @param {string} _color 矢印色
	 * @param {string} _shadowColor 矢印塗りつぶし部分の色
	 */
	const makeArrowSprites = (_arrowSubRoot, _name, _j, _arrowCnt, _color, _shadowColor) => {
		const colorPos = g_keyObj[`color${keyCtrlPtn}`][_j];

		// 矢印の内側を塗りつぶすか否か
		if (g_headerObj.setShadowColor[colorPos] !== ``) {
			// 矢印 (塗りつぶし)
			const arrShadow = createColorObject2(`${_name}Shadow${_j}_${_arrowCnt}`, {
				background: _shadowColor === `Default` ? _color : _shadowColor,
				rotate: g_workObj.arrowRtn[_j], styleName: `Shadow`,
			});
			if (_shadowColor === `Default`) {
				arrShadow.style.opacity = 0.5;
			}
			_arrowSubRoot.appendChild(arrShadow);
		}

		// 矢印 (枠)
		_arrowSubRoot.appendChild(createColorObject2(`${_name}Top${_j}_${_arrowCnt}`, {
			background: _color, rotate: g_workObj.arrowRtn[_j],
		}));
	};

	/**
	 * 矢印生成
	 * @param {object} _attrs 矢印個別の属性
	 *   (pos: 矢印種類, arrivalFrame: 到達フレーム数, initY: 初期表示位置, 
	 *    initBoostY: Motion有効時の初期表示位置加算, motionFrame: アニメーション有効フレーム数)
	 * @param {number} _arrowCnt 現在の判定矢印順
	 * @param {string} _name 矢印名
	 * @param {string} _color 矢印色
	 * @param {string} _shadowColor 矢印塗りつぶし部分の色
	 */
	const makeArrow = (_attrs, _arrowCnt, _name, _color, _shadowColor) => {
		const _j = _attrs.pos;
		const arrowName = `${_name}${_j}_${_arrowCnt}`;

		const arrowRoot = createEmptySprite(arrowSprite[g_workObj.dividePos[_j]], arrowName, {
			x: 0, y: 0, w: C_ARW_WIDTH, h: C_ARW_WIDTH,
		});

		// 矢印毎の属性情報
		g_attrObj[arrowName] = makeArrowAttr(_attrs, _name, _j);

		// 初期位置の設定用に、カスタムイベント実行前の値を保持
		const { dividePos, y: firstPosY } = g_attrObj[arrowName];

		// g_attrObj定義後のカスタムイベント
		safeExecuteCustomHooks(`g_customJsObj.preMakeArrow`, g_customJsObj.preMakeArrow, _attrs, arrowName, _name, _arrowCnt);

		arrowSprite[g_workObj.dividePos[_j]].appendChild(arrowRoot);
		const arrowSubRoot = createEmptySprite(arrowRoot, `sub${arrowName}`, { x: 0, y: 0, w: C_ARW_WIDTH, h: C_ARW_WIDTH });

		setCssMotions(_name, _j, _attrs.arrivalFrame, arrowSubRoot);
		setInitArrowPos(arrowName, _name, _j, firstPosY, dividePos);
		makeArrowSprites(arrowSubRoot, _name, _j, _arrowCnt, _color, _shadowColor);

		safeExecuteCustomHooks(`g_customJsObj.makeArrow`, g_customJsObj.makeArrow, _attrs, arrowName, _name, _arrowCnt);
	};

	/**
	 * 矢印移動メイン
	 * @param {number} _j 
	 * @param {number} _k 
	 * @param {string} _name 
	 */
	const movArrow = (_j, _k, _name) => {
		const arrowName = `${_name}${_j}_${_k}`;
		const currentArrow = g_attrObj[arrowName];
		const funcs = objFuncs[_name];

		// 全体色変化 (移動時)
		changeColorOnFrame(_j, _k, _name);

		// 移動
		updateArrowPos(arrowName, currentArrow);
		currentArrow.cnt--;

		funcs.judgeMotion(_j, arrowName, currentArrow.cnt);
		funcs.judgeNext(_j, _k, currentArrow.cnt);
	};

	/**
	 * フリーズアロー属性情報の生成
	 * @param {object} _attrs フリーズアロー個別の属性
	 * @param {string} _name フリーズアロー名
	 * @param {number} _j 矢印位置
	 * @param {number} _firstBarLength 初期のフリーズアロー(帯)の長さ
	 * @returns {object}
	 */
	const makeFrzAttr = (_attrs, _name, _j, _firstBarLength) => {
		const attr = makeBaseAttr(_attrs, _j);
		Object.assign(attr, {
			// 判定終了フラグ (false: 未判定, true: 判定済)
			judgEndFlg: false,
			// 移動中フラグ (false: 押しっぱなしの状態, true: 移動中)
			isMoving: true,
			// フリーズアローの長さ (表示専用。判定にはendFrameを使用)
			frzBarLength: _firstBarLength,
			// フリーズアロー終点の譜面フレーム (成功判定・離上集計の上限)
			endFrame: attr.targetFrame + Math.max(0, _attrs.holdFrames ?? 0),
			// キーを離したことがあるか (0: なし。ヒット表示の抑止に使用)
			keyUpFrame: 0,
			// ヒット時点までのレーンの累計離上時間 (ms)
			releaseTimeAtHit: null,
			// フリーズアロー(帯)の相対位置
			barY: C_ARW_WIDTH / 2 - _firstBarLength * attr.dividePos,
			// フリーズアロー(対矢印)の相対位置
			btmY: _firstBarLength * attr.dir,
		});

		// フリーズアロー色の設定
		// - 通常時 (矢印枠/矢印塗りつぶし/帯): attr.Normal / NormalShadow / NormalBar
		// - ヒット時 (矢印枠/矢印塗りつぶし/帯): attr.Hit / HitShadow / HitBar
		// - ヒット時（矢印枠/矢印塗りつぶし/帯別の生成時全体色）: attr.HitAll / HitShadowAll / HitBarAll
		g_typeLists.frzColor.forEach(val => {
			attr[val] = g_workObj[`${_name}${val}Colors`][_j];
			if (val.startsWith(`Hit`)) {
				attr[`${val}All`] = g_workObj[`${_name}${val}ColorsAll`][_j];
			}
		});
		return attr;
	};

	/**
	 * フリーズアローオブジェクトの生成
	 * @param {HTMLDivElement} _frzSubRoot フリーズアローのサブルート
	 * @param {object} _attr フリーズアロー属性情報
	 * @param {string} _frzNo 位置_順 (例: 0_1)
	 * @param {string} _name フリーズアロー名
	 * @param {number} _j 矢印位置
	 * @param {number} _firstBarLength 初期のフリーズアロー(帯)の長さ
	 * @param {object} _colors 色 (normal: 矢印, bar: 帯, shadow: 塗りつぶし)
	 * @returns {{frzBar: HTMLDivElement, frzTopRoot: HTMLDivElement, frzBtmRoot: HTMLDivElement}}
	 */
	const makeFrzSprites = (_frzSubRoot, _attr, _frzNo, _name, _j, _firstBarLength, _colors) => {
		const shadowColor = _colors.shadow === `Default` ? _colors.normal : _colors.shadow;
		const rotate = g_workObj.frzArrowInitRtn[_j];

		// フリーズアロー帯(frzBar)
		const frzBar = createColorObject2(`${_name}Bar${_frzNo}`, {
			x: 5, y: _attr.barY, w: C_ARW_WIDTH - 10, h: _firstBarLength, background: _colors.bar, styleName: `frzBar`,
			opacity: 0.75,
		});
		multiAppend(_frzSubRoot, frzBar);

		const frzTopRoot = createEmptySprite(_frzSubRoot, `${_name}TopRoot${_frzNo}`,
			{ x: 0, y: 0, w: C_ARW_WIDTH, h: C_ARW_WIDTH });
		const frzBtmRoot = createEmptySprite(_frzSubRoot, `${_name}BtmRoot${_frzNo}`,
			{ x: 0, y: _attr.btmY, w: C_ARW_WIDTH, h: C_ARW_WIDTH });

		multiAppend(frzTopRoot,

			// 開始矢印の塗り部分。ヒット時は前面に表示
			createColorObject2(`${_name}TopShadow${_frzNo}`, {
				background: shadowColor, rotate: rotate, styleName: `Shadow`,
			}, g_cssObj.main_objShadow),

			// 開始矢印。ヒット時は非表示
			createColorObject2(`${_name}Top${_frzNo}`, {
				background: _colors.normal, rotate: rotate,
			}),
		);

		multiAppend(frzBtmRoot,

			// 後発矢印の塗り部分
			createColorObject2(`${_name}BtmShadow${_frzNo}`, {
				background: shadowColor, rotate: rotate, styleName: `Shadow`,
			}, g_cssObj.main_objShadow),

			// 後発矢印
			createColorObject2(`${_name}Btm${_frzNo}`, {
				background: _colors.normal, rotate: rotate,
			}),
		);
		return { frzBar, frzTopRoot, frzBtmRoot };
	};

	/**
	 * フリーズアロー生成
	 * @param {object} _attrs フリーズアロー個別の属性
	 *   (pos: 矢印種類, arrivalFrame: 到達フレーム数, initY: 初期表示位置, 
	 *    initBoostY: Motion有効時の初期表示位置加算, motionFrame: アニメーション有効フレーム数)
	 * @param {number} _arrowCnt 現在の判定フリーズアロー順
	 * @param {string} _name フリーズアロー名
	 * @param {string} _normalColor フリーズアロー(矢印)の色
	 * @param {string} _barColor フリーズアロー(帯)の色
	 * @param {string} _shadowColor フリーズアロー(塗りつぶし)の色
	 */
	const makeFrzArrow = (_attrs, _arrowCnt, _name, _normalColor, _barColor, _shadowColor) => {
		const _j = _attrs.pos;
		const frzNo = `${_j}_${_arrowCnt}`;
		const frzName = `${_name}${frzNo}`;
		const firstBarLength = g_workObj[`mk${toCapitalize(_name)}Length`][_j][(_arrowCnt - 1) * 2] * _attrs.boostSpd * g_workObj.userSpeedRate;

		const frzRoot = createEmptySprite(arrowSprite[g_workObj.dividePos[_j]], frzName, {
			x: 0, y: 0, w: C_ARW_WIDTH, h: C_ARW_WIDTH + firstBarLength,
		});

		// CamoufrageType: FrzArrowの場合のみ、フリーズアローの帯を隠す
		if (g_stateObj.camoufrageType === `FrzArrow`) {
			_barColor = `#00000000`;
		}

		// フリーズアロー毎の属性情報
		g_attrObj[frzName] = makeFrzAttr(_attrs, _name, _j, firstBarLength);
		const frzAttr = g_attrObj[frzName];

		// 初期位置の設定用に、カスタムイベント実行前の値を保持
		const { dividePos, y: firstPosY } = frzAttr;

		// g_attrObj定義後のカスタムイベント
		safeExecuteCustomHooks(`g_customJsObj.preMakeFrzArrow`, g_customJsObj.preMakeFrzArrow, _attrs, frzName, _name, _arrowCnt);

		arrowSprite[g_workObj.dividePos[_j]].appendChild(frzRoot);
		const frzSubRoot = createEmptySprite(frzRoot, `sub${frzName}`, { x: 0, y: 0, w: C_ARW_WIDTH, h: C_ARW_WIDTH + firstBarLength });
		const { frzBar, frzTopRoot, frzBtmRoot } = makeFrzSprites(frzSubRoot, frzAttr, frzNo, _name, _j, firstBarLength,
			{ normal: _normalColor, bar: _barColor, shadow: _shadowColor });

		// ヒット中の描画更新(movFrzHolding)用に、帯・後発矢印の style を保持
		frzAttr.barStyle = frzBar.style;
		frzAttr.btmRootStyle = frzBtmRoot.style;

		setCssMotions(_name, _j, _attrs.arrivalFrame, frzSubRoot, [frzTopRoot, frzBtmRoot]);
		setInitArrowPos(frzName, _name, _j, firstPosY, dividePos);

		safeExecuteCustomHooks(`g_customJsObj.makeFrzArrow`, g_customJsObj.makeFrzArrow, _attrs, frzName, _name, _arrowCnt);
	};

	/**
	 * フリーズアロー処理: 移動中 (未ヒット)
	 * @param {number} _j 
	 * @param {number} _k 
	 * @param {string} _name 
	 * @param {string} _frzName 
	 * @param {object} _frz g_attrObj[_frzName]
	 */
	const movFrz = (_j, _k, _name, _frzName, _frz) => {

		// 全体色変化 (通常時)
		changeColorOnFrame(_j, _k, _name, `Normal`);

		// 移動
		updateArrowPos(_frzName, _frz);
		_frz.cnt--;

		// 次フリーズアローへ判定を移すかチェック
		objFuncs[_name].judgeNext(_j, _k, _frz.cnt);
	};

	/**
	 * フリーズアロー処理: ヒット中 (押しっぱなし)
	 * @param {number} _j 
	 * @param {number} _k 
	 * @param {string} _name 
	 * @param {string} _frzName 
	 * @param {object} _frz g_attrObj[_frzName]
	 * @param {number} _movY 1フレームあたりの移動量
	 */
	const holdFrz = (_j, _k, _name, _frzName, _frz, _movY) => {
		const funcs = objFuncs[_name];

		// 全体色変化 (ヒット時)
		changeColorOnFrame(_j, _k, _name, `Hit`);

		// 押し直し済みでも、終点の成功判定より先に累計離上時間を確認する
		// - 処理落ちで終点を過ぎてからコールバックされた場合に、終点後の離上時間を
		//   加算しないよう、集計時刻をフリーズアロー終点までに制限する
		const releaseLimitTime = getFrzReleaseLimitTime(_frz);
		if (funcs.judgeKeyUp?.(_j, _k, _frzName, _frz.cnt, releaseLimitTime)) {
			return;
		}

		// 譜面データの終点フレーム(音源クロック基準)に達したら成功
		// - 停止・逆走を挟んでも帯残量ではなく譜面通りの終点で判定する
		if (Number.isFinite(_frz.endFrame) &&
			g_getFramePosition() + 1e-9 >= _frz.endFrame) {
			funcs.judgeOK(_j, _k, _frzName, _frz.cnt);
			return;
		}

		// 帯の短縮 (ストップ中は変化しないため描画更新を省略)
		// - 帯残量は表示専用。0になった後は終点まで0のまま保持する
		if (_movY !== 0 && _frz.frzBarLength !== 0) {
			if (_frz.frzBarLength > 0) {
				// 残量より大きく動く場合は、残った分だけ動かす (終端矢印の通り越し防止)
				const shrink = Math.min(_movY * _frz.dir, _frz.frzBarLength);
				_frz.frzBarLength -= shrink;
				// 位置はスクロール方向を含めて更新する (Reverseでは中心側へ移動)
				_frz.barY -= shrink * _frz.dir * _frz.dividePos;
				_frz.btmY -= shrink * _frz.dir;
			} else {
				// 負の帯長 (負のboostSpd等) は従来どおり追従させる
				_frz.frzBarLength -= _movY * _frz.dir;
				_frz.barY -= _movY * _frz.dividePos;
				_frz.btmY -= _movY;
			}

			_frz.barStyle.height = wUnit(_frz.frzBarLength);
			_frz.barStyle.top = wUnit(_frz.barY);
			_frz.btmRootStyle.top = wUnit(_frz.btmY);
		}
	};

	/**
	 * フリーズアロー処理: 判定終了後 (枠外へ流れるまで)
	 * @param {number} _j 
	 * @param {string} _name 
	 * @param {string} _frzName 
	 * @param {object} _frz g_attrObj[_frzName]
	 * @param {number} _movY 1フレームあたりの移動量
	 */
	const endFrz = (_j, _name, _frzName, _frz, _movY) => {
		_frz.frzBarLength -= _movY * _frz.dir;
		if (_frz.frzBarLength > 0) {
			_frz.y -= _movY;
			movArrowY.get(_frz.movLockFlg)(_frzName, _frz.y);
		} else {
			objFuncs[_name].judgeDelete(_j, _frzName);
		}
	};

	/**
	 * フリーズアロー処理メイン
	 * @param {number} _j 
	 * @param {number} _k 
	 * @param {string} _name 
	 */
	const movFrzArrow = (_j, _k, _name) => {
		const frzName = `${_name}${_j}_${_k}`;
		const currentFrz = g_attrObj[frzName];
		const movY = g_workObj.currentSpeed * g_workObj.userSpeedRate * currentFrz.boostSpd * currentFrz.dir;

		if (currentFrz.judgEndFlg) {
			endFrz(_j, _name, frzName, currentFrz, movY);
			return;
		}

		if (currentFrz.isMoving) {
			movFrz(_j, _k, _name, frzName, currentFrz);
		} else {
			holdFrz(_j, _k, _name, frzName, currentFrz, movY);
		}

		// フリーズアローが枠外に出たときの処理
		if (!currentFrz.judgEndFlg) {
			objFuncs[_name].judgeNG(_j, _k, frzName, currentFrz.cnt);
		}
	};

	/**
	 * 歌詞表示の更新
	 * - 歌詞データは [深度, 歌詞 or 制御コマンド, (フェード時間フレーム)] の形式
	 * - 制御コマンド: [fadein], [fadeout], [left], [center], [right], [fontSize=n]
	 *   制御コマンド以外は歌詞として表示する
	 * @param {Array} _wordData 歌詞データ
	 * @param {number} _currentFrame 現在のフレーム数
	 */
	const updateWord = (_wordData, _currentFrame) => {
		const [wordDir, wordDat, wordFadeFrame] = _wordData;
		const wordDepth = Number(wordDir);
		const targetId = `lblword${wordDepth}`;
		const styWord = $id(targetId);

		const wordFadeCmds = new Map([
			[`[fadein]`, [`In`, `Out`]],
			[`[fadeout]`, [`Out`, `In`]],
		]);
		const alignCmds = [`[left]`, `[center]`, `[right]`];

		const fadeTypes = wordFadeCmds.get(wordDat);
		if (fadeTypes !== undefined) {

			// フェードイン・アウト開始（フェードイン中はフェードアウト処理を無効にする。その逆も同様）
			const [onType, offType] = fadeTypes;
			g_wordObj[`fade${onType}Flg${wordDepth}`] = true;
			g_wordObj[`fade${offType}Flg${wordDepth}`] = false;

			const animationName = `fade${onType}0`;
			const isRepeatedFade =
				styWord.animationName === animationName &&
				g_workObj.lastFadeFrame[wordDepth] !== _currentFrame;

			if (isRepeatedFade) {
				styWord.animationName = `none`;

				// 幅の読み取りにより、未反映のスタイル・レイアウトを更新する
				// 幅の値そのものは使わない
				void document.getElementById(targetId).offsetWidth;
			}
			styWord.animationName = animationName;

			const fadeFrame = setIntVal(wordFadeFrame, C_WOD_FRAME);
			g_workObj.lastFadeFrame[wordDepth] = _currentFrame;
			g_workObj.wordFadeFrame[wordDepth] = fadeFrame;

			styWord.animationDuration = `${fadeFrame / g_fps}s`;
			styWord.animationTimingFunction = `linear`;
			styWord.animationFillMode = `forwards`;

		} else if (alignCmds.includes(wordDat)) {

			// 歌詞位置変更
			styWord.textAlign = wordDat.slice(1, -1);

		} else if (/\[fontSize=\d+\]/.test(wordDat)) {

			// フォントサイズ変更
			styWord.fontSize = wUnit(setIntVal(wordDat.match(/\d+/)[0], g_limitObj.mainSiz));

		} else {

			// フェードイン・アウトが完了していれば、アニメーションを解除してから歌詞を表示
			const fadeFinished = _currentFrame - g_workObj.lastFadeFrame[wordDepth] >= g_workObj.wordFadeFrame[wordDepth];
			if (fadeFinished) {
				[`Out`, `In`].forEach(type => {
					const key = `fade${type}Flg${wordDepth}`;
					if (g_wordObj[key]) {
						styWord.animationName = `none`;
						g_wordObj[key] = false;
					}
				});
			}
			document.getElementById(targetId).innerHTML = wordDat;
		}
	};

	/**
	 * リングノート
	 * - 状態は mainInit ローカルのため、リトライ時は自然に初期化される
	 * - cnt === 0 がガイドと一致するフレーム。判定は cnt <= 0 の間のみ行い、
	 *   最初にポインタがガイド内にあったフレームの遅れ (-cnt) で判定する
	 */
	const rings = [];
	let ringCnt = 0;
	const ringFxs = [];

	/**
	 * ヒット・ミス時のエフェクト円
	 * - 矢印のヒットモーションと同じCSSクラス(main_step{判定名})で色を決める
	 * - 対応するクラスが無い判定(ウワァン)は赤
	 * @param {object} _ring
	 * @param {string} _jdg Ii / Shakin / Matari / Shobon / Uwan
	 */
	const addRingFx = (_ring, _jdg) => {
		const d = _ring.radius * 2;
		const cls = g_cssObj[`main_step${_jdg}`];
		const el = createEmptySprite(ringSprite, `ringFx${_ring.seq}`, {
			x: _ring.x - _ring.radius, y: _ring.y - _ring.radius, w: d, h: d,
			borderRadius: `50%`, maskImage: g_ringObj.fxMask, webkitMaskImage: g_ringObj.fxMask,
			opacity: 0.75, ...(cls === undefined ? { background: `#cc6666` } : {}),
		}, ...(cls === undefined ? [] : [cls]));
		ringFxs.push({ el, cnt: 0 });
	};

	const makeRing = _data => {
		const no = ++ringCnt;
		const diameter = _data.radius * 2;
		const pos = { x: _data.x - _data.radius, y: _data.y - _data.radius, w: diameter, h: diameter };
		const circle = { borderRadius: `50%`, boxSizing: `border-box` };

		// ガイド (判定対象のため、エフェクトは掛けない)
		const guide = createEmptySprite(ringSprite, `ringGuide${no}`, {
			...pos, ...circle, border: `solid ${g_ringObj.lineWidth}px ${g_ringObj.guideColor}`,
			visibility: g_stateObj.ringGuide === `Hidden` ? `hidden` : `visible`,
		});

		// リング本体: 外側(エフェクト用)と内側(拡大用)に分ける
		// - CSSアニメーションのtransformが、拡大のtransformを上書きしてしまうのを避けるため
		const root = createEmptySprite(ringSprite, `ringEffect${no}`, pos);
		const body = createEmptySprite(root, `ringBody${no}`, {
			x: 0, y: 0, w: diameter, h: diameter, ...circle,
			border: `solid ${g_ringObj.lineWidth}px ${_data.color}`,
		});
		if (g_workObj.ringCssMotion !== `` && _data.arrivalFrame > 0) {
			root.classList.add(g_workObj.ringCssMotion);
			root.style.animationDuration = `${_data.arrivalFrame / g_fps}s`;
		}
		// 進行度は「到達までの残り量」で換算 (プレイ中の速度変更が有効な場合のみ、倍率により値が変わる)
		const progress = 1 - (1 - _data.progress) * g_workObj.userSpeedRate;
		rings.push({ ..._data, progress, cnt: _data.arrivalFrame + 1, guide, body, root, guideVisible: true });
	};

	const ringDone = new Set(); // 判定済み(削除済み)リングの通し番号
	let ringNextSeq = 0;        // 未判定のうち最小の通し番号

	const removeRing = (_i, _fxJdg) => {
		ringDone.add(rings[_i].seq);
		if (_fxJdg !== undefined) addRingFx(rings[_i], _fxJdg);
		rings[_i].guide.remove();
		rings[_i].root.remove();
		rings.splice(_i, 1);
	};

	const updateRings = _frame => {
		const ringSpeed = getRingSpeedAt(g_workObj.ringSpeedOnFrame, _frame);
		for (let i = rings.length - 1; i >= 0; i--) {
			const ring = rings[i];
			ring.cnt--;
			// 判定用のズレ (60fps換算、正: 到達前 / 負: 到達後)
			const ringDifFrame = toBaseFrame(ring.cnt);

			// リング本体の大きさ (cnt === 0 でガイドと一致)
			// 進行度は全体速度(ストップ・逆走含む)に従って増減し、Motionは表示にのみ適用
			ring.progress += ring.step * ringSpeed * g_workObj.userSpeedRate;
			ring.body.style.transform = `scale(${getRingScale(ring.progress)})`;


			// ガイド到達前は判定しない
			if (ring.cnt > 0) {
				continue;
			}

			// 判定範囲外は、ポインタ位置に関係なくミスにする
			if (ring.cnt < -judgFrame(g_judgObj.arrowJ[g_judgPosObj.shobon])) {
				judgeUwan(ringDifFrame, -1);
				removeRing(i, `Uwan`);
				continue;
			}

			const autoPlay = g_stateObj.autoAll === C_FLG_ON;
			const hit = autoPlay ? ring.cnt === 0 : isPointerInside(ring.guide);

			if (hit) {
				// 判定の選択には正の遅れ、フックには符号付きのカウントを渡す
				const [resultFunc, resultJdg] = checkJudgment(Math.abs(ringDifFrame));
				resultFunc(ringDifFrame, -1);
				playRingSound(ring.sound);
				removeRing(i, resultJdg);
			}
		}

		// ガイドを「次に判定するリング」だけに絞る
		// - 次 = 未判定(未出現を含む)のうち到達が最も早いリング。出現順ではなく譜面上の到達順で決める
		if (g_stateObj.ringGuide === `Next`) {
			while (ringDone.has(ringNextSeq)) {
				ringNextSeq++;
			}
			const nextArrival = g_workObj.ringArrivals[ringNextSeq];
			rings.forEach(ring => {
				const visible = ring.cnt <= 0 || ring.arrival === nextArrival;
				if (ring.guideVisible !== visible) {
					ring.guide.style.visibility = visible ? `visible` : `hidden`;
					ring.guideVisible = visible;
				}
			});
		}
		for (let i = ringFxs.length - 1; i >= 0; i--) {
			const fx = ringFxs[i];
			const t = ++fx.cnt / g_ringObj.fxFrames;
			if (t >= 1) {
				fx.el.remove();
				ringFxs.splice(i, 1);
				continue;
			}
			fx.el.style.transform = `scale(${1 + g_ringObj.fxScale * t})`;
			fx.el.style.opacity = 0.75 * (1 - t);
		}
	};

	/**
	  * ライフ制＆ライフ0の場合の途中終了
	  */
	const isLifeZero = () => g_workObj.lifeVal === 0 && g_workObj.lifeBorder === 0;
	const finishByLifeZero = () => {
		g_audio.pause();
		g_timerHandler.clearTimeout(g_timeoutEvtId);
		g_gameOverFlg = true;
		g_finishFlg = false;
		resultInit();
	};

	/**
	 * 入力処理の機会を作るため、メインスレッドへ一度譲る
	 * - setTimeout(0) は連鎖時に4msへクランプされるため、
	 *   scheduler.yield (Chrome/Firefox)、無ければ MessageChannel (Safari) を使う
	 * - 譲った先の継続は clearTimeout で止められないため、呼び出し側で実行可否を判定する
	 * @param {function} _run 譲った後に実行する処理
	 */
	const yieldToInput = _run => {
		if (typeof globalThis.scheduler?.yield === `function`) {
			globalThis.scheduler.yield().then(_run);
		} else {
			// onmessageの上書きで二重実行しないよう、譲るたびに生成する
			const channel = new MessageChannel();
			channel.port1.onmessage = _run;
			channel.port2.postMessage(null);
		}
	};

	/** タイムライン予約の世代。古いyieldの継続を無効化するために更新する */
	let timelineSeq = 0;

	/** タイムラインを継続してよいか (一時停止・リトライ・終了・セッション切替を除外) */
	const isTimelineActive = () =>
		!isPaused && !g_retryInProgress &&
		mySessionId === g_timelineSessionId && g_currentPage === `main`;

	const scheduleTimeline = _delay => {
		const deadline = performance.now() + _delay;
		const seq = ++timelineSeq;
		g_timeoutEvtId = g_timerHandler.setTimeout(() => {
			// 入力が溜まっている場合や処理落ち時は、枠外判定の前に入力を処理する機会を作る
			const behind = g_getFramePosition() - g_scoreObj.frameNum >= judgFrame(0);
			if (g_stateObj.autoAll === C_FLG_OFF &&
				(behind || performance.now() - deadline >= 500 / C_JUDG_BASE_FPS)) {
				yieldToInput(() => {
					// 譲っている間にポーズ・リトライ・終了・再開があった場合は破棄する
					if (seq === timelineSeq && isTimelineActive()) {
						flowTimeline();
					}
				});
			} else {
				flowTimeline();
			}
		}, _delay);
	};

	/**
	 * フレーム処理(譜面台)
	 */
	const flowTimeline = () => {
		const terminalFrame = g_scoreObj.frameNum >= fullFrame;
		if (!terminalFrame && g_audio instanceof AudioPlayer && g_audioClockSync &&
			musicStartCtxTime !== undefined && g_audio.contextState !== `running`) {
			// 停止中でも、ライフ0の途中終了は待たずに行う
			// (最終フレームは上の terminalFrame で本体へ通し、そちらの判定を優先する)
			if (isLifeZero()) {
				finishByLifeZero();
				return;
			}
			getSharedAudioContext(); // suspended時はresumeを試行
			g_timeoutEvtId = g_timerHandler.setTimeout(flowTimeline, g_maxFrameWait);
			return;
		}

		const currentFrame = g_scoreObj.frameNum;
		lblframe.textContent = g_scoreObj.baseFrame;

		// キー・タッチの押下状態を取得
		for (let j = 0; j < keyNum; j++) {
			const touchHold = g_touchLanes.has(j);
			for (let m = 0; m < g_workObj.keyCtrlN[j].length; m++) {
				g_workObj.keyHitFlg[j][m] = keyIsDown(g_workObj.keyCtrlN[j][m]) || touchHold;
			}
		}

		if (currentFrame === musicStartFrame) {
			musicStartFlg = true;

			// ローカルかつBase64エンコード無し(WebAudioAPI使用不可)のときは従来通り再生
			if (!(g_audio instanceof AudioPlayer)) {
				musicStartTime = performance.now();
				g_audio.play();
				g_audio.dispatchEvent(new CustomEvent(`timeupdate`));
			}
		}

		// 背景・マスクモーション、スキン変更
		g_animationData.filter(sprite => g_scoreObj[`${sprite}Data`][currentFrame] !== undefined)
			.forEach(sprite => g_animationFunc.drawMain[sprite](currentFrame, sprite));

		// フェードイン・アウト
		const isFadeOutArea = currentFrame >= g_scoreObj.fadeOutFrame && currentFrame < g_scoreObj.fadeOutFrame + g_scoreObj.fadeOutTerm;
		if (g_audio.volume >= g_stateObj.volume / 100) {
			musicStartFlg = false;
		}
		if (musicStartFlg) {
			g_audio.volume = Math.min((g_audio.volume + (3 * g_stateObj.volume / 100) / 1000), 1);
		} else if (isFadeOutArea) {
			g_audio.volume = Math.max((g_audio.volume - (3 * g_stateObj.volume / 100 * C_FRM_AFTERFADE / g_scoreObj.fadeOutTerm) / 1000), 0);
		}

		// 画面揺れの設定
		if (g_scoreObj.baseFrame % 2 === 0) {
			g_shakingFunc.get(g_stateObj.shaking)();
		}

		// ユーザカスタムイベント(フレーム毎)
		safeExecuteCustomHooks(`g_customJsObj.mainEnterFrame`, g_customJsObj.mainEnterFrame);

		// 速度変化 (途中変速, 個別加速)
		while (currentFrame >= g_workObj.speedData?.[speedCnts]) {
			g_workObj.currentSpeed = g_workObj.speedData[speedCnts + 1];
			speedCnts += 2;
		}

		objList.forEach(header => {
			const headerU = toCapitalize(header);

			// 個別・全体色変化 (矢印)
			g_typeLists.arrowColor.forEach(ctype =>
				changeColors(g_workObj[`mk${headerU}Color${ctype}`]?.[currentFrame],
					g_workObj[`mk${headerU}Color${ctype}Cd`]?.[currentFrame], header, `arrow${ctype}`));

			// 個別・全体色変化（フリーズアロー）
			g_typeLists.frzColor.forEach(ctype =>
				changeColors(g_workObj[`mk${headerU}FColor${ctype}`]?.[currentFrame],
					g_workObj[`mk${headerU}FColor${ctype}Cd`]?.[currentFrame], header, `frz${ctype}`));

			// 矢印モーション
			changeCssMotions(header, `arrow`, currentFrame);

			// フリーズアローモーション
			changeCssMotions(header, `frz`, currentFrame);

		});

		// キー変化
		while (currentFrame >= g_scoreObj.keychFrames[keychCnts]) {
			for (let j = 0; j < keyNum; j++) {
				appearKeyTypes(j, g_scoreObj.keychTarget[keychCnts], g_scoreObj.keychTargetAlpha[keychCnts]);
			}
			keychCnts++;
		}

		// スクロール変化
		changeScrollArrowDirs(currentFrame);
		changeStepY(currentFrame);

		// ダミー矢印生成（背面に表示するため先に処理）
		g_workObj.mkDummyArrow?.[currentFrame]?.forEach(data =>
			makeArrow(data, ++dummyArrowCnts[data.pos], `dummyArrow`,
				g_workObj.dummyArrowColors[data.pos],
				g_workObj.dummyArrowShadowColors[data.pos]));

		// 矢印生成
		g_workObj.mkArrow[currentFrame]?.forEach(data =>
			makeArrow(data, ++arrowCnts[data.pos], `arrow`,
				g_workObj.arrowColors[data.pos],
				g_workObj.arrowShadowColors[data.pos]));

		// ダミーフリーズアロー生成
		g_workObj.mkDummyFrzArrow?.[currentFrame]?.forEach(data =>
			makeFrzArrow(data, ++dummyFrzCnts[data.pos], `dummyFrz`,
				g_workObj.dummyFrzNormalColors[data.pos],
				g_workObj.dummyFrzNormalBarColors[data.pos],
				g_workObj.dummyFrzNormalShadowColors[data.pos]));

		// フリーズアロー生成
		g_workObj.mkFrzArrow[currentFrame]?.forEach(data =>
			makeFrzArrow(data, ++frzCnts[data.pos], `frz`,
				g_workObj.frzNormalColors[data.pos],
				g_workObj.frzNormalBarColors[data.pos],
				g_workObj.frzNormalShadowColors[data.pos]));

		// 矢印・フリーズアロー移動＆消去
		for (let j = 0; j < keyNum; j++) {
			const stepDivHit = document.getElementById(`stepHit${j}`);

			// ダミー矢印
			for (let k = g_workObj.judgDummyArrowCnt[j]; k <= dummyArrowCnts[j]; k++) {
				movArrow(j, k, `dummyArrow`);
			}

			// 通常矢印
			for (let k = g_workObj.judgArrowCnt[j]; k <= arrowCnts[j]; k++) {
				movArrow(j, k, `arrow`);
			}

			// ダミーフリーズアロー移動
			for (let k = g_workObj.judgDummyFrzCnt[j]; k <= dummyFrzCnts[j]; k++) {
				movFrzArrow(j, k, `dummyFrz`);
			}

			// フリーズアロー移動
			for (let k = g_workObj.judgFrzCnt[j]; k <= frzCnts[j]; k++) {
				movFrzArrow(j, k, `frz`);
			}

			// ステップゾーンのヒット領域は一定時間で非表示化
			let hitCnt = stepDivHit.getAttribute(`cnt`);
			if (hitCnt > 0) {
				stepDivHit.setAttribute(`cnt`, --hitCnt);
				if (hitCnt === 0) {
					stepDivHit.style.opacity = 0;
				}
			}
		}

		// リングノート生成・更新
		g_workObj.mkRing?.[currentFrame]?.forEach(data => makeRing(data));
		updateRings(currentFrame);

		// 歌詞表示
		g_scoreObj.wordData[currentFrame]?.forEach(wordData => updateWord(wordData, currentFrame));

		// 判定キャラクタ消去
		jdgGroups.forEach(jdg => {
			let charaJCnt = document.getElementById(`chara${jdg}`).getAttribute(`cnt`);
			if (charaJCnt > 0) {
				document.getElementById(`chara${jdg}`).setAttribute(`cnt`, --charaJCnt);
				if (charaJCnt === 0) {
					document.getElementById(`chara${jdg}`).textContent = ``;
					document.getElementById(`combo${jdg}`).textContent = ``;
					document.getElementById(`diff${jdg}`).textContent = ``;
				}
			}
		});

		// ユーザカスタムイベント(フレーム毎、タイマー直前)
		safeExecuteCustomHooks(`g_customJsObj.mainBeforeFrameTimer`, g_customJsObj.mainBeforeFrameTimer, {
			arrowCnts, frzCnts, dummyArrowCnts, dummyFrzCnts,
		});

		// 曲終了判定
		if (currentFrame >= fullFrame) {
			if (g_stateObj.lifeMode === C_LFE_BORDER && g_workObj.lifeVal < g_workObj.lifeBorder) {
				g_gameOverFlg = true;
			}
			resetKeyControl();
			g_timerHandler.clearTimeout(g_timeoutEvtId);
			g_workObj.mainEndTime = thisTime;
			resultInit();

		} else if (isLifeZero()) {

			// ライフ制＆ライフ０の場合は途中終了
			finishByLifeZero();

		} else {

			// タイマー
			if (Math.floor(g_scoreObj.baseFrame % g_fps) === 0) {
				if (g_scoreObj.baseFrame >= 0) {
					lblTime1.textContent = transFrameToTimer(g_scoreObj.baseFrame);
				}
			}

			// 60fpsから遅延するため、その差分を取って次回のタイミングで遅れをリカバリする
			// - WebAudioAPI使用時は音源クロック(AudioContext.currentTime)を基準とする
			//   performance.now()とAudioContextの時計は独立して進むため、後者を基準にしないと
			//   再生開始時のオフセットずれやsuspend/resumeによるずれを吸収できない
			thisTime = performance.now();
			buffTime = 0;

			if (g_audio instanceof AudioPlayer && g_audioClockSync && musicStartCtxTime !== undefined) {
				buffTime = (g_audio.contextTime - musicStartCtxTime) * 1000
					- (currentFrame - musicStartFrame) * 1000 / g_fps;
			} else {
				buffTime = thisTime - musicStartTime - (currentFrame - musicStartFrame) * 1000 / g_fps;
			}

			g_scoreObj.frameNum++;
			g_scoreObj.baseFrame++;
			scheduleTimeline(Math.min(Math.max(1000 / g_fps - buffTime, 0), g_maxFrameWait));
		}
	};

	/*
	 * タブのバックグラウンド化に伴う一時停止/再開
	 * - 【既知の制限】movLock/initManual設定(movArrowYがCSS animation任せになるケース)では、
	 *   矢印移動そのものがCSS animation駆動になるため、この一時停止機能はバックグラウンド中の
	 *   一時停止を保証できない(演出効果と異なり判定位置に直結するため実プレイには不適)。
	 *   対処は行わず、既知の制限として明記するに留める。
	 */
	const cancelResumeCountdown = () => {
		if (countdownTimeoutId !== null) {
			g_timerHandler.clearTimeout(countdownTimeoutId);
			countdownTimeoutId = null;
		}
		document.getElementById(`lblResumeCountdown`)?.remove();
	};

	let nativeAudioWasPlaying = false;

	const PAUSE_MENU_ID = `pauseMenu`;
	const PAUSE_SPEED_ID = `pauseSpeedMenu`;

	/**
	 * ポーズメニューの配置を取得
	 * - Resumeのみ左右のボタンより約2倍のサイズにする
	 * @returns {object}
	 */
	const getPauseMenuLayout = () => {
		const btnW = 100;
		const btnH = 40;
		const resumeW = btnW * 2;
		const resumeH = btnH * 2;
		const gap = 10;
		const totalW = btnW * 2 + resumeW + gap * 2;
		return {
			btnW, btnH, resumeW, resumeH, gap, totalW,
			x: g_workObj.playingX + (g_sWidth - totalW) / 2,
			y: g_lblPosObj.lblPauseMark.y + g_lblPosObj.lblPauseMark.h + 12,
		};
	};

	/**
	 * ポーズメニュー(Back/Resume/Retry)を表示
	 * - 疑似フルスクリーン時のみ表示する
	 */
	const showPauseMenu = () => {
		if (!g_pseudoFullscreen.isActive() || document.getElementById(PAUSE_MENU_ID) !== null) {
			return;
		}
		const { btnW, btnH, resumeW, resumeH, gap, totalW, x, y } = getPauseMenuLayout();
		const menu = createEmptySprite(divRoot, PAUSE_MENU_ID, {
			x, y, w: totalW, h: resumeH, pointerEvents: C_DIS_AUTO,
		});
		const sideBtnPos = _x => ({
			x: _x, y: (resumeH - btnH) / 2, w: btnW, h: btnH, siz: 14,
			initDisabledFlg: false, groupName: `main`,
		});
		const resumeX = btnW + gap;
		const iconLabel = (_icon, _label) =>
			`<span><span class="pauseMenuIcon">${_icon}</span> ${_label}</span>`;

		multiAppend(menu,
			createCss2Button(`btnPauseBack`, iconLabel(g_emojiObj.back, g_lblNameObj.b_back), () => {
				if (g_retryInProgress) return;
				g_audio.pause();
				g_timerHandler.clearTimeout(g_timeoutEvtId);
				titleInit();
			}, { ...sideBtnPos(0), title: g_lblNameObj.l_titleBack }, g_cssObj.button_Back),

			createCss2Button(`btnPauseResume`, iconLabel(g_emojiObj.play, g_lblNameObj.b_resume), () => {
				resumeTimeline(true);
			}, {
				x: resumeX, y: 0, w: resumeW, h: resumeH, siz: 24, fontWeight: `bold`,
				initDisabledFlg: false, groupName: `main`, title: g_lblNameObj.l_resume,
			}, g_cssObj.button_Next),

			createCss2Button(`btnPauseRetry`, iconLabel(g_emojiObj.retry, g_lblNameObj.b_retry), async () => {
				if (g_retryInProgress) return;
				await executeRetry(`Retry`);
			}, { ...sideBtnPos(resumeX + resumeW + gap), title: g_lblNameObj.l_retry }, g_cssObj.button_Reset),
		);
	};

	/**
	 * ポーズ表示(Pauseラベル・ポーズメニュー)を表示
	 */
	const showPauseUI = () => {
		if (document.getElementById(`lblPauseMark`) == null) {
			divRoot.appendChild(createDivCss2Label(`lblPauseMark`, `Pause`, {
				...g_lblPosObj.lblPauseMark, x: g_workObj.playingX,
			}));
		}
		showPauseMenu();
		showPauseSpeedMenu();
	};

	/**
	 * ポーズ中の速度変更ボタンの有効/無効を更新
	 * - 下限(初期速度)・上限に達している側のボタンは押せないようにする
	 */
	const updatePauseSpeedBtns = () => {
		const maxRate = Math.max(1, g_settings.speedChangeMaxRate);
		const setBtnState = (_id, _disabled) => setButtonDisabled(document.getElementById(_id), _disabled);
		setBtnState(`btnPauseSpdDown`, g_workObj.userSpeedRate <= 1);
		setBtnState(`btnPauseSpdUp`, g_workObj.userSpeedRate >= maxRate - 1e-9);
	};

	/**
	 * ポーズ中の速度変更ボタン(タッチ操作用)を表示
	 * - プレイ中の速度変更が有効なときのみ。プレイ中はタッチ操作に対応しない
	 */
	const showPauseSpeedMenu = () => {
		if (speedChange === C_FLG_OFF || document.getElementById(PAUSE_SPEED_ID) !== null) {
			return;
		}
		const { btnW, btnH, resumeH, gap, totalW, x, y } = getPauseMenuLayout();
		const menu = createEmptySprite(divRoot, PAUSE_SPEED_ID, {
			x: x + (totalW - btnW * 2 - gap) / 2, y: y + resumeH + gap * 2, w: btnW * 2 + gap, h: btnH, pointerEvents: C_DIS_AUTO,
		});
		multiAppend(menu,
			createCss2Button(`btnPauseSpdDown`, `Speed -`, () => changeUserSpeed(-1), {
				x: 0, y: 0, w: btnW, h: btnH, siz: 14, initDisabledFlg: false, groupName: `main`,
			}, g_cssObj.button_Default),
			createCss2Button(`btnPauseSpdUp`, `Speed +`, () => changeUserSpeed(1), {
				x: btnW + gap, y: 0, w: btnW, h: btnH, siz: 14, initDisabledFlg: false, groupName: `main`,
			}, g_cssObj.button_Default),
		);
		updatePauseSpeedBtns();
	};

	/**
	 * ポーズ表示(Pauseラベル・ポーズメニュー)を非表示
	 */
	const hidePauseUI = () => {
		deleteDiv(divRoot, `lblPauseMark`);
		deleteDiv(divRoot, PAUSE_MENU_ID);
		deleteDiv(divRoot, PAUSE_SPEED_ID);
	};

	const pauseTimeline = (_manual = false) => {
		// カウントダウン中に再度バックグラウンド化した場合は、カウントダウンのみ中断する
		// (音源は既に停止済み・gamePausedも付与済みのため、以降の処理は不要)
		cancelResumeCountdown();
		if (isPaused) {
			if (_manual) {
				// カウントダウン中に手動ポーズキーが押された場合、手動扱いに切り替える
				manualPauseFlg = true;
			}
			// カウントダウン中断時はポーズ表示が消えているため、再表示する
			showPauseUI();
			// カウントダウン中断後は通常のポーズ状態(リジューム表示)へ戻す
			g_pseudoFullscreen.updateControls();
			return;
		}
		isPaused = true;
		manualPauseFlg = _manual;
		pausedElapsedTime = null;
		pausedStartAdjustment = null;
		// 一時停止中の時間をフリーズアロー(NG判定)の離上時間に含めないよう、
		// 現時点までの経過を累計へ反映して計測を一旦止める
		const pauseTime = performance.now();
		g_laneReleaseTimes.forEach((release, lane) => {
			// フリーズアロー終点を過ぎた離上時間を、ポーズ確定時に加算しない
			const holdingFrz = getHoldingFrz(lane);
			release.elapsed = getLaneReleasedTime(lane,
				holdingFrz !== undefined ? getFrzReleaseLimitTime(holdingFrz, pauseTime) : pauseTime);
			release.start = null;
		});
		showPauseUI();

		if (g_audio instanceof AudioPlayer) {
			if (g_audio.contextTime < g_audio.scheduledTime) {
				// 音源開始前は、再生位置ではなく開始予定時刻までの残り時間を保持する。
				// g_audio.play() は g_scheduleLead を加算するため、その分を除く。
				pausedStartAdjustment = g_audio.scheduledTime
					- g_audio.contextTime - g_scheduleLead;
			} else {
				// 音源開始後: 再生位置を保存する。
				pausedElapsedTime = g_audio.elapsedTime - g_scheduleLead;
			}
		} else {
			// `paused` が false の場合だけ、再開時に play() を呼ぶ
			nativeAudioWasPlaying = !g_audio.paused;
		}
		if (g_workObj.frzReturnTimerId) {
			// FrzReturn演出はflowTimelineと独立したタイマーで動いているため、
			// 一時停止時点で早期終了させる(位置復元はせず、通常終了時と同じ後片付けを行う)
			resetFrzReturn();
			g_workObj.frzReturnPausedFlg = true;
		}
		g_timerHandler.clearTimeout(g_timeoutEvtId);
		g_audio.pause();

		// 自動ポーズ(タブ非表示等)の場合のみ強制的に全キー「離した」状態に戻す
		if (!_manual) {
			g_inputKeyBuffer = {};
			g_workObj.keyHitFlg.forEach(lane => lane.fill(false));
			mainKeyUpActFunc[g_stateObj.autoAll]();
		}
		divRoot.classList.add(`gamePaused`);
		g_pseudoFullscreen.updateControls();
	};

	const resumeTimeline = (_manual = false) => {
		if (!isPaused || countdownTimeoutId !== null || g_retryInProgress) {
			return;
		}
		if (!_manual && manualPauseFlg) {
			// 手動ポーズ中は、タブ復帰による自動再開をスキップする
			showPauseUI();
			return;
		}
		hidePauseUI();
		const countdownLabel = createDivCss2Label(`lblResumeCountdown`, ``, {
			...g_lblPosObj.lblPauseMark, x: g_workObj.playingX,
		});
		divRoot.appendChild(countdownLabel);

		const finishResume = () => {
			countdownTimeoutId = null;
			countdownLabel.remove();

			// カウントダウン中に曲中リトライ等でmainInit()が再実行されたりプレイ画面外に移動した場合、
			// 古いセッションのfinishResumeが後から発火して二重再生・二重ループを起こすのを防ぐ
			if (mySessionId !== g_timelineSessionId || g_currentPage !== `main`) {
				return;
			}

			if (g_audio instanceof AudioPlayer) {
				// バックグラウンド中にsuspendされていた場合に備え、先に明示的にresumeを試みる
				getSharedAudioContext();

				if (pausedStartAdjustment !== null) {
					// 開始前: 音源と譜面の残り開始時間を両方維持する。
					g_audio.play(pausedStartAdjustment);
					musicStartCtxTime = g_audio.scheduledTime + g_stateObj.decimalAdjustment / g_fps
						+ (g_audioLatencyCompensation ? g_audio.outputLatency : 0);
					// musicStartFrame は変更しない。
				} else {
					// 開始後: 再生位置から再開し、現在フレームを基準に再アンカーする。
					g_audio.currentTime = pausedElapsedTime;
					g_audio.play();
					musicStartCtxTime = g_audio.scheduledTime
						+ (g_audioLatencyCompensation ? g_audio.outputLatency : 0);
					musicStartFrame = g_scoreObj.frameNum;
				}

			} else {
				if (nativeAudioWasPlaying) {
					g_audio.play();
				}
			}
			// バックグラウンド経過時間をフレーム計算から除外する
			inputStartTime = performance.now();
			const nextFrameTime = inputStartTime + 1000 / g_fps;
			musicStartTime = nextFrameTime - (g_scoreObj.frameNum - musicStartFrame) * 1000 / g_fps;

			divRoot.classList.remove(`gamePaused`);
			isPaused = false;
			manualPauseFlg = false;
			pausedElapsedTime = null;
			pausedStartAdjustment = null;
			g_pseudoFullscreen.updateControls();
			g_laneReleaseTimes.forEach((_, lane) => updateLaneRelease(lane, inputStartTime));
			scheduleTimeline(Math.max(0, nextFrameTime - performance.now()));

			if (g_workObj.frzReturnPausedFlg) {
				startFrzReturn();
				g_workObj.frzReturnPausedFlg = false;
			}
		};

		const tick = _remaining => {
			if (_remaining <= 0) {
				finishResume();
				return;
			}
			countdownLabel.innerHTML = String(_remaining);
			countdownTimeoutId = g_timerHandler.setTimeout(() => tick(_remaining - 1), 1000);
		};
		tick(3);

		// カウントダウン中は右上ボタンをポーズ表示にし、再度ポーズ（カウントダウン中断）できるようにする
		g_pseudoFullscreen.updateControls(true, true);
	};

	g_timelineHooks.pause = pauseTimeline;
	g_timelineHooks.resume = resumeTimeline;
	safeExecuteCustomHooks(`g_skinJsObj.main`, g_skinJsObj.main);

	g_audio.currentTime = firstFrame / g_fps * g_headerObj.playbackRate;
	g_audio.playbackRate = g_headerObj.playbackRate;

	const firstFrameTime = performance.now() + 1000 / g_fps;
	// HTMLAudioの先行表示と実時間判定を、最初のフレームの処理予定時刻に揃える
	if (!(g_audio instanceof AudioPlayer)) {
		musicStartTime = firstFrameTime + (musicStartFrame - firstFrame) * 1000 / g_fps;
	}

	// WebAudioAPIが使用できる場合は小数フレーム分だけ音源位置を調整
	if (g_audio instanceof AudioPlayer) {
		const musicStartAdjustment = (g_headerObj.blankFrame - g_stateObj.decimalAdjustment + 1) / g_fps;
		g_audio.play(musicStartAdjustment);

		// 音源クロック基準の開始時刻(フレーム進行の基準)
		// - g_audioLatencyCompensationが有効な場合は出力遅延分だけ表示を後ろへずらす
		// - 音源を早めた小数フレーム分を戻し、フレーム側の基準は動かさない
		musicStartCtxTime = g_audio.scheduledTime + g_stateObj.decimalAdjustment / g_fps
			+ (g_audioLatencyCompensation ? g_audio.outputLatency : 0);
		musicStartTime = performance.now() + (musicStartCtxTime - g_audio.contextTime) * 1000;
	}

	// 入力時刻から譜面フレーム位置(小数)を求める
	// - WebAudio使用時は音源クロック、それ以外はperformance.now()を基準にする
	// - _eventTime (performance.now基準) を渡すと、イベント発生時点の位置を返す
	g_getFramePosition = _eventTime => {
		const now = performance.now();
		const eventTime = normalizeEventTime(_eventTime, now);
		if (g_audio instanceof AudioPlayer && g_audioClockSync && musicStartCtxTime !== undefined) {
			// contextTimeは秒単位のため、フレームへはg_fpsを掛けるだけでよい
			return musicStartFrame + (g_audio.contextTime - musicStartCtxTime) * g_fps
				- (now - eventTime) * g_fps / 1000;
		}
		if (musicStartTime !== undefined) {
			return musicStartFrame + (eventTime - musicStartTime) * g_fps / 1000;
		}
		return g_scoreObj.frameNum - (now - eventTime) * g_fps / 1000;
	};

	if (document.hidden) {
		pauseTimeline();
	} else {
		scheduleTimeline(Math.max(0, firstFrameTime - performance.now()));
	}
};

/** マウス/タッチ位置 (リングノートの判定用) */
const g_pointer = { x: 0, y: 0, valid: false, type: null, id: null };

// 接触中のタッチ位置
const g_touchPointers = new Map();
let g_ringTouchCleanup = null;

/** タッチ判定中のレーン */
const g_touchLanes = new Set();

/** レーンごとの累計離上時間 (ms) と、現在の離上開始時刻 */
let g_laneReleaseTimes = [];

const getLaneReleasedTime = (_lane, _time) => {
	const { elapsed, start } = g_laneReleaseTimes[_lane];
	return elapsed + (start === null ? 0 : Math.max(0, _time - start));
};

/** タッチ判定用のポインタ状態 */
const g_laneTouchPointers = new Map();

/** タッチ判定リスナーの解除関数 */
let g_laneTouchCleanup = null;

/** デバイス待機防止用の維持音 */
let g_ringKeepAlive = null;

/**
 * リングノートの効果音が欠けないよう、聞こえないレベルのノイズを鳴らし続ける
 * - 完全な無音だとデバイスが省電力に入り、その直後の短い効果音が欠けることがある
 * - 振幅1e-4は16bitで約3LSB(約-80dBFS)で、聞こえない
 */
const startRingKeepAlive = () => {
	stopRingKeepAlive();
	const ctx = getSharedAudioContext();
	const buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
	const data = buffer.getChannelData(0);
	for (let i = 0; i < data.length; i++) {
		data[i] = (Math.random() * 2 - 1) * 1e-4;
	}
	const source = ctx.createBufferSource();
	source.buffer = buffer;
	source.loop = true;
	source.connect(ctx.destination);
	source.start();
	g_ringKeepAlive = source;
};

const stopRingKeepAlive = () => {
	if (g_ringKeepAlive) {
		try {
			g_ringKeepAlive.stop();
		} catch (e) { /* 既に停止済み */ }
		g_ringKeepAlive.disconnect();
		g_ringKeepAlive = null;
	}
};

// ポインタ状態をクリア
const resetRingPointers = () => {
	g_pointer.valid = false;
	g_touchPointers.clear();
};

// タッチ判定状態をクリア
const resetLaneTouch = () => {
	g_laneTouchPointers.clear();
	g_touchLanes.clear();
};

// プレイ開始前に一度だけ登録する。
// document のリスナーは clearWindow では解除されない。
const bindRingMouse = () => {
	const update = evt => {
		if (evt.pointerType !== `mouse`) {
			return;
		}
		g_pointer.x = evt.clientX;
		g_pointer.y = evt.clientY;
		g_pointer.type = `mouse`;
		g_pointer.id = evt.pointerId;
		g_pointer.valid = true;
	};

	g_handler.addListener(document, `pointermove`, update, true);
	g_handler.addListener(document, `pointerdown`, update, true);
	g_handler.addListener(document, `pointerover`, evt => {
		// 文書外から入った場合だけ更新する。
		if (evt.relatedTarget === null) {
			update(evt);
		}
	}, true);
	g_handler.addListener(document, `pointerout`, evt => {
		if (evt.pointerType === `mouse` && evt.relatedTarget === null &&
			g_pointer.type === `mouse`) {
			g_pointer.valid = false;
		}
	}, true);
};

// タッチを document で追跡し、子要素のクリック先を変更しない。
const bindRingTouchTracking = _root => {
	const ignoreSelector = [
		`.button_common`,
		`button`, `input`, `select`, `textarea`, `a[href]`,
		`[role="button"]`, `[data-ring-ignore]`,
	].join(`,`);

	const onDown = evt => {
		if (evt.pointerType !== `touch` ||
			!(evt.target instanceof Element) || !_root.contains(evt.target)) {
			return;
		}

		// 除外したコントロールでも、古いマウス・ペン位置は無効にする。
		g_pointer.valid = false;
		if (evt.target.closest(ignoreSelector)) {
			return;
		}

		g_touchPointers.set(evt.pointerId, {
			x: evt.clientX,
			y: evt.clientY,
			startTarget: evt.target,
		});
	};

	const onMove = evt => {
		const pointer = g_touchPointers.get(evt.pointerId);
		if (!pointer) return;
		if (!_root.contains(pointer.startTarget)) {
			g_touchPointers.delete(evt.pointerId);
			return;
		}
		pointer.x = evt.clientX;
		pointer.y = evt.clientY;
	};

	const onEnd = evt => {
		g_touchPointers.delete(evt.pointerId);
	};

	const listenerIds = [
		g_handler.addListener(document, `pointerdown`, onDown, true),
		g_handler.addListener(document, `pointermove`, onMove, true),
		...[`pointerup`, `pointercancel`, `lostpointercapture`].map(type =>
			g_handler.addListener(document, type, onEnd, true)),
	];

	return () => {
		listenerIds.forEach(id => g_handler.removeListener(id));
		g_touchPointers.clear();
	};
};

// mainInit のたびに登録する。
// clearWindow は _root のリスナーを解除する。
const bindRingPointer = _root => {
	g_ringTouchCleanup?.();
	g_touchPointers.clear();

	// マウスの位置だけをリトライ後も保持する。
	if (g_pointer.type !== `mouse`) {
		g_pointer.valid = false;
	}

	g_ringTouchCleanup = bindRingTouchTracking(_root);

	const update = evt => {
		// マウスとタッチは document 側で追跡する。
		if (evt.pointerType === `mouse` || evt.pointerType === `touch`) {
			return;
		}
		g_pointer.x = evt.clientX;
		g_pointer.y = evt.clientY;
		g_pointer.type = evt.pointerType;
		g_pointer.id = evt.pointerId;
		g_pointer.valid = true;
	};

	const release = evt => {
		if (evt.pointerType === `touch`) {
			g_touchPointers.delete(evt.pointerId);
		} else if (evt.type === `pointercancel` &&
			g_pointer.type === evt.pointerType && g_pointer.id === evt.pointerId) {
			g_pointer.valid = false;
		}
	};

	const leave = evt => {
		if (evt.pointerType !== `touch` && evt.type === `pointercancel` &&
			g_pointer.type === evt.pointerType && g_pointer.id === evt.pointerId) {
			g_pointer.valid = false;
		}
	};

	g_handler.addListener(_root, `pointermove`, update);
	g_handler.addListener(_root, `pointerdown`, update);
	g_handler.addListener(_root, `pointerup`, release);
	g_handler.addListener(_root, `pointercancel`, release);
	g_handler.addListener(_root, `pointerleave`, leave);
};

/**
 * ステップゾーン周辺のタッチ判定を登録
 * - 見た目より広い範囲をタップ判定とする
 * - 複数タッチに対応し、フリーズアローの押しっぱなしも扱う
 * @param {HTMLDivElement} _root
 * @returns {Function} 解除関数
 */
const bindLaneTouch = (_root, _updateLaneRelease) => {

	/**
	 * タップ位置に最も近いレーンを取得
	 * @param {number} _x
	 * @param {number} _y
	 * @returns {number} レーン番号 (該当なしは-1)
	 */
	const getLaneAt = (_x, _y) => {
		let targetLane = -1;
		let minDist = Infinity;

		for (let j = 0; j < g_workObj.keyCtrlN.length; j++) {
			const stepRoot = document.getElementById(`stepRoot${j}`);
			if (stepRoot === null) continue;

			const rect = stepRoot.getBoundingClientRect();
			if (rect.width <= 0 || rect.height <= 0) continue;

			const halfW = rect.width / 2 + C_TOUCH_JUDGE_MARGIN_X;
			const halfH = rect.height / 2 + C_TOUCH_JUDGE_MARGIN_Y;
			const dx = _x - (rect.left + rect.width / 2);
			const dy = _y - (rect.top + rect.height / 2);

			if (Math.abs(dx) <= halfW && Math.abs(dy) <= halfH) {
				const dist = (dx * dx) / (halfW * halfW) + (dy * dy) / (halfH * halfH);
				if (dist < minDist) {
					minDist = dist;
					targetLane = j;
				}
			}
		}
		return targetLane;
	};

	/**
	 * キーボード・タッチともに押されていない場合に空押し表示を消す
	 * @param {number} _j
	 */
	const hideStepDiv = _j => {
		if (g_touchLanes.has(_j) ||
			g_workObj.keyCtrlN[_j]?.find(key => keyIsDown(key)) !== undefined) {
			return;
		}
		const stepDiv = document.getElementById(`stepDiv${_j}`);
		if (stepDiv !== null) {
			stepDiv.style.display = C_DIS_NONE;
		}
	};

	const onDown = evt => {
		if (evt.pointerType !== `touch` && evt.pointerType !== `pen`) return;
		if (g_currentPage !== `main` || g_stateObj.autoAll !== C_FLG_OFF) return;
		if (_root.classList.contains(`gamePaused`)) return;
		if (g_laneTouchPointers.has(evt.pointerId)) return;
		if (!(evt.target instanceof Element) || !_root.contains(evt.target) ||
			evt.target.closest(`.button_common, button, input, select, textarea, a[href], [role="button"]`)) {
			return;
		}

		const lane = getLaneAt(evt.clientX, evt.clientY);
		if (lane < 0) return;

		evt.preventDefault();
		g_laneTouchPointers.set(evt.pointerId, lane);
		g_touchLanes.add(lane);
		_updateLaneRelease(lane, evt.timeStamp);

		if (!g_judgObj.lockFlgs[lane]) {
			g_judgObj.lockFlgs[lane] = true;
			try {
				judgeArrow(lane, evt.timeStamp);
			} finally {
				// 判定中の例外でロックが残り、以降の入力を無視しないようにする
				g_judgObj.lockFlgs[lane] = false;
			}
		}
	};

	const onEnd = evt => {
		const lane = g_laneTouchPointers.get(evt.pointerId);
		if (lane === undefined) return;

		g_laneTouchPointers.delete(evt.pointerId);
		if (!Array.from(g_laneTouchPointers.values()).includes(lane)) {
			g_touchLanes.delete(lane);
			_updateLaneRelease(lane, evt.timeStamp);
			hideStepDiv(lane);
		}
	};

	const listenerIds = [
		g_handler.addListener(_root, `pointerdown`, onDown, { passive: false }),
		g_handler.addListener(document, `pointerup`, onEnd, true),
		g_handler.addListener(document, `pointercancel`, onEnd, true),
		g_handler.addListener(document, `lostpointercapture`, onEnd, true),
	];
	_root.style.touchAction = `none`;

	return () => {
		listenerIds.forEach(id => g_handler.removeListener(id));
		resetLaneTouch();
		_root.style.touchAction = ``;
	};
};

/**
 * リング本体の拡大率 (進行度 -> 表示倍率)
 * - 進行度が0未満の間は最小、1を超える場合は超過分を線形に加算 (逆走・折り返し用)
 * - Motionは0～1の範囲にのみ適用し、p=1で必ず1に戻る
 * @param {number} _p 進行度
 * @returns {number}
 */
const getRingScale = _p => {
	const q = Math.min(Math.max(_p, 0), 1);
	const disp = g_ringMotionFunc.get(g_stateObj.motion)(q) + Math.max(_p - 1, 0);
	return Math.max(g_ringObj.startRate + (1 - g_ringObj.startRate) * disp, 0);
};

/**
 * リングノート用効果音の再生
 * @param {number} _no 音番号 (0: 無音)
 */
const playRingSound = _no => {
	const buffer = g_ringSoundBuffers.get(_no);
	if (_no <= 0 || buffer === undefined) {
		return;
	}
	const ctx = getSharedAudioContext();
	const source = ctx.createBufferSource();
	const gain = ctx.createGain();
	source.buffer = buffer;
	gain.gain.value = g_stateObj.volume / 100;
	source.connect(gain);
	gain.connect(ctx.destination);
	source.onended = () => {
		source.disconnect();
		gain.disconnect();
	};
	source.start();
};

// ringSpriteの変形の逆行列 (判定用。null: 変形なし)
let g_ringInv = null;

/**
 * リングノートへのPlayWindow適用と、判定用の逆行列の保持
 * @param {HTMLDivElement|null} _ringSprite
 */
const applyRingPlayWindow = _ringSprite => {
	g_ringInv = null;
	if (_ringSprite === null) {
		return;
	}
	// ringRev_data等の特定条件データを使う場合は、作者の配置をそのまま使うため反転しない
	if (g_stateObj.reverse === C_FLG_ON && !g_scoreObj.ringSpecificFlg) {
		addTransform(`ringSprite`, `ringReverse`, `scaleY(-1)`, g_transPriority.ringReverse);
	}
	addTransform(`ringSprite`, `playWindow`, g_playWindowFunc.get(g_stateObj.playWindow)(), g_transPriority.playWindow);

	const m = new DOMMatrix(getComputedStyle(_ringSprite).transform);
	const det = m.a * m.d - m.b * m.c;
	if (Math.abs(det) > 1e-6) {
		g_ringInv = { a: m.d / det, b: -m.b / det, c: -m.c / det, d: m.a / det };
	}
};

/**
 * 要素(ガイド円)の内側にポインタがあるか
 * - 画面の拡縮・transform後の実座標で判定するため getBoundingClientRect を使用
 */
const isPointerInside = _el => {
	const root = document.getElementById(`divRoot`);
	const rect = _el.getBoundingClientRect();
	const centerX = rect.left + rect.width / 2;
	const centerY = rect.top + rect.height / 2;
	const radius = _el.offsetWidth / 2; // 変形前の半径

	// 祖先(divRoot自身を含む)による拡縮: 画面上のサイズ ÷ レイアウトサイズ
	// (ringSpriteの変形は含まない。祖先の回転は想定しない)
	const rootRect = root.getBoundingClientRect();
	const sx = root.offsetWidth > 0 && rootRect.width > 0 ? rootRect.width / root.offsetWidth : 1;
	const sy = root.offsetHeight > 0 && rootRect.height > 0 ? rootRect.height / root.offsetHeight : 1;

	const inside = pointer => {
		// 画面座標の差分を、祖先の拡縮を除いたdivRoot内の座標へ戻す
		const dx = (pointer.x - centerX) / sx;
		const dy = (pointer.y - centerY) / sy;
		// ringSpriteの変形(回転・スキュー)を逆変換して、元の円との距離で判定
		const lx = g_ringInv ? g_ringInv.a * dx + g_ringInv.c * dy : dx;
		const ly = g_ringInv ? g_ringInv.b * dx + g_ringInv.d * dy : dy;
		return lx * lx + ly * ly <= radius * radius;
	};

	if (g_pointer.valid && inside(g_pointer)) {
		return true;
	}
	for (const [id, pointer] of g_touchPointers) {
		// 開始要素が削除されたタッチは、古い座標で判定しない。
		if (!root?.contains(pointer.startTarget)) {
			g_touchPointers.delete(id);
			continue;
		}
		if (inside(pointer)) {
			return true;
		}
	}
	return false;
};

/**
 * 矢印・フリーズアローの初期位置
 * - true_true:    スクロールなし/初期位置マニュアル
 * - true_false:   スクロールなし/初期位置自動
 * - false_true:   スクロールあり/初期位置マニュアル
 * - false_false:  スクロールあり/初期位置自動
 */
const setArrowY = new Map([
	[`true_true`, (_name, _startY, _stepY) => { }],
	[`true_false`, (_name, _startY, _stepY) => addTransform(_name, `root`, `translateY(${wUnit(_stepY)})`)],
	[`false_true`, (_name, _startY, _stepY) => addTransform(_name, `root`, `translateY(${wUnit(_startY)})`)],
	[`false_false`, (_name, _startY, _stepY) => addTransform(_name, `root`, `translateY(${wUnit(_startY)})`)],
]);

/**
 * 矢印・フリーズアローの移動処理
 */
const movArrowY = new Map([
	[true, (_name, _y) => { }],
	[false, (_name, _y) => addTransform(_name, `root`, `translateY(${wUnit(_y)})`)],
]);

/**
 * ステップゾーン、フリーズアローヒット部分の生成
 * @param {number} _j 
 * @param {string} _keyCtrlPtn 
 */
const makeStepZone = (_j, _keyCtrlPtn) => {

	const colorPos = g_keyObj[`color${_keyCtrlPtn}`][_j];
	const stepSpriteJ = document.getElementById(`stepSprite${g_workObj.dividePos[_j]}`);
	const frzHitSpriteJ = document.getElementById(`frzHitSprite${g_workObj.dividePos[_j]}`);

	// ステップゾーンルート
	const stepRoot = createEmptySprite(stepSpriteJ, `stepRoot${_j}`, {
		x: g_workObj.stepX[_j], y: C_STEP_Y + g_posObj.reverseStepY * (g_workObj.dividePos[_j] % 2),
		w: C_ARW_WIDTH, h: C_ARW_WIDTH,
	});

	// 矢印の内側を塗りつぶすか否か
	if (g_headerObj.setShadowColor[colorPos] !== ``) {
		stepRoot.appendChild(
			createColorObject2(`stepShadow${_j}`, {
				rotate: g_workObj.stepRtn[_j], styleName: `ShadowStep`,
				opacity: 0.7, display: g_workObj.stepZoneDisp,
			}, g_cssObj.main_objStepShadow)
		);
	}

	appearStepZone(_j, C_DIS_NONE);

	// ステップゾーン
	multiAppend(stepRoot,

		// 本体
		createColorObject2(`step${_j}`, {
			rotate: g_workObj.stepRtn[_j], styleName: `Step`, display: g_workObj.stepZoneDisp,
		}, g_cssObj[`main_step${g_workObj.stepX[_j] === g_workObj.stepX_df[_j] ? 'Default'
			: g_stateObj.swapping === 'Mirror+' ? 'Shobon' : 'Matari'}`]),

		// 空押し
		createColorObject2(`stepDiv${_j}`, {
			rotate: g_workObj.stepRtn[_j], styleName: `Step`, display: C_DIS_NONE,
		}, g_cssObj.main_stepKeyDown),

		// ヒット時モーション
		createColorObject2(`stepHit${_j}`, {
			...g_lblPosObj.stepHit, rotate: g_workObj.stepHitRtn[_j], styleName: `StepHit`, opacity: 0,
		}, g_cssObj.main_stepDefault),

	);

	// フリーズアローヒット部分
	const frzHit = createEmptySprite(frzHitSpriteJ, `frzHit${_j}`, {
		x: g_workObj.stepX[_j], y: C_STEP_Y + g_posObj.reverseStepY * (g_workObj.dividePos[_j] % 2),
		w: C_ARW_WIDTH, h: C_ARW_WIDTH, opacity: 0,
	});
	if (isNaN(parseFloat(g_workObj.arrowRtn[_j]))) {
		multiAppend(frzHit,
			createColorObject2(`frzHitShadow${_j}`, {
				rotate: g_workObj.arrowRtn[_j], styleName: `Shadow`,
			}, g_cssObj.main_objShadow),
			createColorObject2(`frzHitTop${_j}`, {
				background: g_workObj.frzHitColors[_j], rotate: g_workObj.arrowRtn[_j],
			})
		);
	} else {
		frzHit.appendChild(
			createColorObject2(`frzHitTop${_j}`, {
				...g_lblPosObj.frzHitTop, rotate: g_workObj.arrowRtn[_j], styleName: `Shadow`,
			}, g_cssObj.main_frzHitTop)
		);
	}
};

/**
 * フィルターバーが同一層で複数必要かを確認
 * @returns {boolean}
 */
const getDoubleFilterFlg = () =>
	g_settings.stepAreaLayers.includes(g_stateObj.stepArea) ||
	(g_stateObj.stepArea === `Halfway` && g_stateObj.appearance === `Hid&Sud+`);

/**
 * フィルターバーの対象表示変更
 * @param {number} _num 
 * @param {number} _dirPlus 
 */
const changeAppearanceBar = (_num = 10, _dirPlus = 2) => {
	if (_dirPlus !== 0) {
		const step = Math.trunc(_dirPlus / 2) * 2;
		g_workObj.aprFilterCnt = nextPos(g_workObj.aprFilterCnt, step, g_stateObj.layerNum);
	}
	const doubleFilterFlg = changeAppearanceFilter(_num);

	// フィルターバーを使用するオプションのみ以下を適用
	if (g_appearanceRanges.includes(g_stateObj.appearance) && g_stateObj.d_filterline === C_FLG_ON) {

		// 階層が多い場合はShift+pgUp/pgDownで表示する階層グループを切り替え
		const topNum = g_hidSudObj[g_stateObj.appearance];
		const bottomNum = (g_hidSudObj[g_stateObj.appearance] + 1) % 2;

		for (let j = 0; j < g_stateObj.layerNum; j += 2) {
			[`${topNum + j}`, `${bottomNum + j}`].forEach(type => {
				const displayState = (j === g_workObj.aprFilterCnt ? C_DIS_INHERIT : C_DIS_NONE);
				$id(`filterBar${type}`).display = displayState;

				if (doubleFilterFlg) {
					$id(`filterBar${type}_HS`).display = displayState;
				}
			});
		}

		// フィルターバーの非表示条件
		const baseLayer = g_workObj.aprFilterCnt;
		const dividePosPart = g_workObj.dividePos.filter(v => Math.floor(v / 2) === g_workObj.aprFilterCnt / 2);
		const currentBarNum = g_hidSudObj.std[g_stateObj.appearance][
			dividePosPart.length > 0
				? dividePosPart[0] % 2 === 0 ? C_FLG_OFF : C_FLG_ON
				: g_stateObj.reverse
		];

		if (dividePosPart.length > 0
			&& dividePosPart.every(v => v % 2 === dividePosPart[0] % 2)) {
			if (g_stateObj.appearance !== `Hid&Sud+` || (g_stateObj.appearance === `Hid&Sud+` && g_stateObj.stepArea === `Halfway`)) {
				// スクロールが1種類の場合、対面のフィルターバーは不要なため非表示にする
				$id(`filterBar${(currentBarNum + 1) % 2 + baseLayer}`).display = C_DIS_NONE;

				if (g_settings.stepAreaLayers.includes(g_stateObj.stepArea)) {
					$id(`filterBar${(currentBarNum + 1) % 2 + baseLayer}_HS`).display = C_DIS_NONE;
				} else if (g_stateObj.appearance === `Hid&Sud+` && g_stateObj.stepArea === `Halfway`) {
					$id(`filterBar${(currentBarNum) % 2 + baseLayer}_HS`).display = C_DIS_NONE;
				}
			}
		}
	}
};

/**
 * アルファマスクの再描画 (Appearance: Hidden+, Sudden+ 用)
 * @param {number} _num 
 * @returns {boolean} フィルターバーを複数利用するかどうかのフラグ (changeAppearanceBarで利用)
 */
const changeAppearanceFilter = (_num = 10) => {
	const MAX_FILTER_POS = 100;
	const topNum = g_hidSudObj[g_stateObj.appearance];
	const bottomNum = (g_hidSudObj[g_stateObj.appearance] + 1) % 2;
	if (g_stateObj.appearance === `Hid&Sud+` && _num > MAX_FILTER_POS / 2) {
		_num = MAX_FILTER_POS / 2;
	}

	// アルファマスクの位置設定
	const numPlus = (g_stateObj.appearance === `Hid&Sud+` ? _num : 0);
	const topShape = `inset(${_num}% 0% ${numPlus}% 0%)`;
	const bottomShape = `inset(${numPlus}% 0% ${_num}% 0%)`;

	// フィルターバーの位置設定
	const appearPers = [_num, MAX_FILTER_POS - _num];
	const topDist = g_posObj.arrowHeight * appearPers[topNum] / MAX_FILTER_POS;
	const bottomDist = g_posObj.arrowHeight * appearPers[bottomNum] / MAX_FILTER_POS;
	const doubleFilterFlg = getDoubleFilterFlg();

	for (let j = 0; j < g_stateObj.layerNum; j += 2) {
		$id(`arrowSprite${topNum + j}`).clipPath = topShape;
		$id(`arrowSprite${bottomNum + j}`).clipPath = bottomShape;

		addTransform(`filterBar${topNum + j}`, `appearance`,
			`translateY(${wUnit(parseFloat($id(`arrowSprite${j}`).top) + topDist)})`, g_transPriority.layer);
		addTransform(`filterBar${bottomNum + j}`, `appearance`,
			`translateY(${wUnit(parseFloat($id(`arrowSprite${j + 1}`).top) + bottomDist)})`, g_transPriority.layer);

		if (doubleFilterFlg) {
			addTransform(`filterBar${bottomNum + j}_HS`, `appearance`,
				`translateY(${wUnit(parseFloat($id(`arrowSprite${j}`).top) + bottomDist)})`, g_transPriority.layer);
			addTransform(`filterBar${topNum + j}_HS`, `appearance`,
				`translateY(${wUnit(parseFloat($id(`arrowSprite${j + 1}`).top) + topDist)})`, g_transPriority.layer);
		}
	}

	// フィルターバーのパーセント表示（フィルターバーが複数表示されるなど複雑なため、最初の階層グループの位置に追従）
	if (g_appearanceRanges.includes(g_stateObj.appearance)) {
		const currentBarNum = g_hidSudObj.std[g_stateObj.appearance][g_stateObj.reverse];
		addTransform(`filterView`, `appearance`,
			`translateY(${wUnit(parseFloat($id(`arrowSprite${currentBarNum % 2}`).top) +
				(currentBarNum % 2 === 0 ? bottomDist : topDist))})`, g_transPriority.layer);
		filterView.textContent = `${_num}%`;
		g_hidSudObj.filterPos = _num;
	}

	// ユーザカスタムイベント(アルファマスクの再描画)
	safeExecuteCustomHooks(`g_customJsObj.appearanceFilter`, g_customJsObj.appearanceFilter, topNum, bottomNum);

	return doubleFilterFlg;
};

/**
 * ステップゾーンの表示・非表示切替
 * @param {number} _j
 * @param {string} _display
 * @param {number} [_alpha=1] 
 */
const appearStepZone = (_j, _display, _alpha = 1) => {
	$id(`stepRoot${_j}`).display = _display;
	$id(`stepRoot${_j}`).opacity = _alpha;
};

/**
 * 部分キーのステップゾーン出現処理
 * @param {number} _j 
 * @param {string[]} _targets
 * @param {number[]} [_alphas] ステップゾーン毎の可視状況 (style.opacity の値)
 */
const appearKeyTypes = (_j, _targets, _alphas = fillArray(_targets.length, 1)) => {
	appearStepZone(_j, C_DIS_NONE);
	_targets.forEach((target, k) => {
		if (g_workObj.keyGroupMaps[_j].includes(target)) {
			appearStepZone(_j, C_DIS_INHERIT, _alphas[k]);
		}
	});
};

/**
 * FrzReturnの開始条件
 */
const startFrzReturn = () => {
	if (!g_workObj.frzReturnFlg) {
		if (g_workObj.frzReturnTimerId) {
			g_timerHandler.clearTimeout(g_workObj.frzReturnTimerId);
			g_workObj.frzReturnTimerId = null;
		}
		lifeBarFrz.classList.remove(g_cssObj.life_frzNormal, g_cssObj.life_frzActive);
		lifeBarFrz.classList.add(g_cssObj.life_frzActive);
		const seqLen = g_workObj.frzReturnSeq.length;
		executeFrzReturn(
			g_workObj.frzReturnSeq[seqLen > 1 ? Math.floor(Math.random() * seqLen) : 0], 0,
			g_frzReturnFunc.get(g_stateObj.frzReturn)()
		);
	}
};

/**
 * FrzReturnの停止・後片付け(通常終了時／一時停止による中断時で共通)
 */
const resetFrzReturn = () => {
	if (g_workObj.frzReturnTimerId) {
		g_timerHandler.clearTimeout(g_workObj.frzReturnTimerId);
	}
	g_workObj.frzReturnTimerId = null;
	g_workObj.frzReturnFlg = false;
	delTransform(`mainSprite`, `frzReturn`);
	const mainSprite = document.getElementById(`mainSprite`);
	if (mainSprite) {
		mainSprite.style.opacity = 1;
	}
	const frzReturnGauge = document.getElementById(`lifeBarFrz`);
	if (frzReturnGauge) {
		frzReturnGauge.classList.remove(g_cssObj.life_frzNormal, g_cssObj.life_frzActive);
		frzReturnGauge.classList.add(g_cssObj.life_frzNormal);
	}
};

/**
 * FrzReturnの実行
 * @param {number[]} _seq FrzReturnの移動配列
 * @param {number} _idx FrzReturnの移動配列のインディクス（transformの決定に利用）
 * @param {number[]} _axis 回転軸（X, Y, X-Yなど）
 */
const executeFrzReturn = (_seq, _idx, _axis) => {

	const sprite = document.getElementById(`mainSprite`);
	if (sprite === null) {
		// 画面がプレイ画面から移動した場合
		g_workObj.frzReturnFlg = false;
		g_workObj.frzReturnTimerId = null;
		g_workObj.frzReturnPausedFlg = false;
		return;
	}

	if (!_seq || _idx >= _seq.length) {
		// 移動終了時
		resetFrzReturn();
		return;
	}

	g_workObj.frzReturnFlg = true;
	const _rad = _seq[_idx];

	let _transform = `rotate${_axis[0]}(${_rad}deg)`;
	if (_axis[1] !== undefined) {
		_transform += ` rotate${_axis[1]}(${_rad}deg)`;
	}

	sprite.style.transformStyle = `preserve-3d`;
	const rad360 = ((_rad % 360) + 360) % 360;

	let isBack = false;

	// 単軸回転
	if (_axis.length === 1) {
		const axis = _axis[0];
		if (axis === 'Y' || axis === 'X') {
			isBack = rad360 > 90 && rad360 < 270;
		}
		// Z軸は平面回転なので「裏側」は存在しない
	}

	// 2軸回転（XZ / XY / YZ）
	if (_axis.length === 2) {
		// 2軸回転は「どちらかの軸が裏側なら裏側」とみなす
		const [a1, a2] = _axis;
		const back1 = (a1 === 'Y' || a1 === 'X') && (rad360 > 90 && rad360 < 270);
		const back2 = (a2 === 'Y' || a2 === 'X') && (rad360 > 90 && rad360 < 270);
		isBack = back1 || back2;
	}
	sprite.style.opacity = isBack ? 0.7 : 1;

	addTransform(`mainSprite`, `frzReturn`, _transform, g_transPriority.frzReturn);

	g_workObj.frzReturnTimerId = g_timerHandler.setTimeout(() => executeFrzReturn(_seq, _idx + 1, _axis), 20);
};

/**
 * 曲中リトライの共通処理
 * - 手動リトライ、AutoRetryの両方から呼ばれる
 * - g_retryInProgressによる多重実行防止、失敗時のログ出力・フラグ復帰を一括で行う
 * @param {string} [_logLabel='Retry'] エラーログに表示するラベル(手動/自動の区別用)
 */
const executeRetry = async (_logLabel = `Retry`) => {
	if (g_retryInProgress) {
		return;
	}
	g_retryInProgress = true;
	try {
		g_audio.pause();
		g_timerHandler.clearTimeout(g_timeoutEvtId);
		clearWindow(`Main`);
		await musicAfterLoaded();
		await loadChartFile();
		prepareScoreData(true);
		mainInit();
	} catch (e) {
		// loading扱いで警告メッセージを出す
		clearWindow();
		g_currentPage = `loading`;
		makeWarningWindow(`${_logLabel} error: ${e}`, { resetFlg: true, backBtnUse: true });
	} finally {
		g_retryInProgress = false;
	}
};

/**
 * AutoRetryの設定
 * @param {string} _retryCondition リトライ基準となるAutoRetry名
 */
const quickRetry = (_retryCondition) => {
	const retryNum = g_settings.autoRetrys.findIndex(val => val === _retryCondition);
	if (retryNum < 0) {
		return;
	}
	if (g_settings.autoRetryNum >= retryNum && !g_retryInProgress) {
		g_timerHandler.setTimeout(async () => {
			await executeRetry(`AutoRetry`);
		}, 16);
	}
};

/**
 * 個別・全体色変化
 * @param {number[]} _mkColor 
 * @param {string[]} _mkColorCd 
 * @param {string} _header
 * @param {string} _name
 */
const changeColors = (_mkColor, _mkColorCd, _header, _name) => {

	if (_mkColor === undefined) {
		return;
	}
	const camelHeader = _header === `` ? _name : `${_header}${toCapitalize(_name)}`;
	_mkColor.forEach((tempj, j) => {
		const targetj = tempj % 1000;
		g_workObj[`${camelHeader}Colors`][targetj] = _mkColorCd[j];
		if (tempj >= 1000) {
			g_workObj[`${camelHeader}ColorsAll`][targetj] = _mkColorCd[j];
			if (camelHeader.indexOf(`frzHitBar`) !== -1 && isNaN(Number(g_workObj.arrowRtn[targetj]))) {
				$id(`frzHitTop${targetj}`).background = _mkColorCd[j];
			}
		}
	});
};

/**
 * 個別モーション
 * @param {string} _header
 * @param {string} _name
 * @param {number} _frameNum
 */
const changeCssMotions = (_header, _name, _frameNum) => {
	const camelHeader = _header === `` ? _name : `${_header}${toCapitalize(_name)}`;
	g_workObj[`mk${toCapitalize(camelHeader)}CssMotion`]?.[_frameNum]?.forEach((targetj, j) => {
		g_workObj[`${camelHeader}CssMotions`][targetj] =
			g_workObj[`mk${toCapitalize(camelHeader)}CssMotionName`][_frameNum][2 * j + (g_workObj.dividePos[targetj] % 2)]
		g_workObj[`${camelHeader}MovLock`][targetj] = g_workObj[`mk${toCapitalize(camelHeader)}MovLock`][_frameNum][j];
		g_workObj[`${camelHeader}InitManual`][targetj] = g_workObj[`mk${toCapitalize(camelHeader)}InitManual`][_frameNum][j];
	});
};

/**
 * 基準となる階層グループの取得
 * @param {number} _layerGroup 
 * @param {number} _j 
 * @returns {number}
 */
const getBaseLayerGroup = (_layerGroup, _j) =>
	_layerGroup === -1
		? Math.floor(g_workObj.dividePosDefault[_j] / 2)
		: _layerGroup + (g_workObj.dividePosDefault[_j] > g_stateObj.layerNumDf ? g_stateObj.layerNumDf / 2 : 0);

/**
 * スクロール方向、レイヤーの変更（矢印・フリーズアロー）
 * StepAreaがDefault/Halfway以外の場合はレイヤー数が倍化するため、その設定にも追従する
 * @param {number} _frameNum 
 */
const changeScrollArrowDirs = (_frameNum) => {
	if (g_workObj.mkScrollchArrow?.[_frameNum] === undefined) {
		return;
	}
	const tmpObj = new Map();
	g_workObj.mkScrollchArrow?.[_frameNum]?.forEach((targetj, j) => {
		g_workObj.scrollDir[targetj] = g_workObj.scrollDirDefault[targetj] * g_workObj.mkScrollchArrowDir[_frameNum][j];

		// レイヤー変更
		const baseLayer = getBaseLayerGroup(g_workObj.mkScrollchArrowLayerGroup[_frameNum][j], targetj);
		g_workObj.dividePos[targetj] = baseLayer * 2 + (g_workObj.scrollDir[targetj] === 1 ? 0 : 1);

		// 対象の矢印が属するレイヤーに対するTransitionを設定
		// ステップゾーンの移動よりも矢印・フリーズアローの方が早く変わるため、この関数のみ適用
		if (g_workObj.mkScrollchArrowLayerTrans[_frameNum][j] !== ``) {
			tmpObj.set(g_workObj.dividePos[targetj], g_workObj.mkScrollchArrowLayerTrans[_frameNum][j]);
		}
	});
	tmpObj.forEach((val, key, map) => addTransform(`mainSprite${key}`, `scrollch`, val, g_transPriority.layer));
};

/**
 * ステップゾーンの位置反転
 * @param {number} _frameNum 
 */
const changeStepY = (_frameNum) =>
	g_workObj.mkScrollchStep?.[_frameNum]?.forEach((targetj, j) => {
		const dividePos = (g_workObj.scrollDirDefault[targetj] * g_workObj.mkScrollchStepDir[_frameNum][j] === 1 ? 0 : 1);

		// 移動元のステップゾーンの不透明度、表示・非表示を退避
		const _stepOpacity = $id(`stepRoot${targetj}`).opacity;
		const _stepDisplay = $id(`stepRoot${targetj}`).display;

		// 移動元のステップゾーンを消去
		document.getElementById(`stepRoot${targetj}`).remove();
		document.getElementById(`frzHit${targetj}`).remove();

		// レイヤーを変更しステップゾーンを再生成。移動元の不透明度、表示・非表示を反映
		const baseLayer = getBaseLayerGroup(g_workObj.mkScrollchStepLayerGroup[_frameNum][j], targetj);
		g_workObj.dividePos[targetj] = baseLayer * 2 + dividePos;
		makeStepZone(targetj, `${g_keyObj.currentKey}_${g_keyObj.currentPtn}`);
		appearStepZone(targetj, _stepDisplay, _stepOpacity);
	});

/**
 * フリーズアローヒット時の描画変更
 * @param {number} _j 
 * @param {number} _k 
 * @param {string} _name
 * @param {number} [_difFrame=0]
 * @param {number} [_eventTime] 入力イベントの発生時刻 (performance.now基準)
 */
const changeHitFrz = (_j, _k, _name, _difFrame = 0, _eventTime) => {
	const frzNo = `${_j}_${_k}`;
	const frzName = `${_name}${frzNo}`;
	const currentFrz = g_attrObj[frzName];

	if (currentFrz.keyUpFrame !== 0) {
		return;
	}

	const styfrzBar = $id(`${_name}Bar${frzNo}`);
	const styfrzBtmRoot = $id(`${_name}BtmRoot${frzNo}`);
	const styfrzBtm = $id(`${_name}Btm${frzNo}`);
	const styfrzTopRoot = $id(`${_name}TopRoot${frzNo}`);
	const styfrzBtmShadow = $id(`${_name}BtmShadow${frzNo}`);

	// フリーズアロー位置の修正（ステップゾーン上に来るように）
	const delFrzLength = parseFloat($id(`stepRoot${_j}`).top) - currentFrz.y;

	// 早押ししたboostCnt分のフリーズアロー終端位置の修正
	const delFrzMotionLength = sumData(g_workObj.motionOnFrames.slice(0, currentFrz.boostCnt + 1));

	// 判定位置調整分の補正
	const hitPos = g_workObj.hitPosition * g_workObj.scrollDir[_j];
	currentFrz.hitOffset = -hitPos;

	currentFrz.frzBarLength -= (delFrzLength + delFrzMotionLength) * currentFrz.dir;
	currentFrz.barY -= (delFrzLength + delFrzMotionLength) * currentFrz.dividePos + hitPos;
	currentFrz.btmY -= delFrzLength + delFrzMotionLength + hitPos;
	currentFrz.y += delFrzLength;
	currentFrz.isMoving = false;
	if (_name === `frz` && g_stateObj.autoAll === C_FLG_OFF) {
		currentFrz.releaseTimeAtHit = getLaneReleasedTime(_j, normalizeEventTime(_eventTime));
	}
	movArrowY.get(currentFrz.movLockFlg)(frzName, currentFrz.y);

	/**
	 * フリーズアロー(ヒット時)の色変更
	 * - 生成時以降で全体色変化がある場合はその値へ置き換える
	 * @param {string} _type 
	 * @returns {string}
	 */
	const getColor = (_type) => {
		const cColorAll = g_workObj[`${_name}${_type}ColorsAll`][_j];
		return currentFrz[_type] !== cColorAll && currentFrz[`${_type}All`] !== cColorAll
			? cColorAll : currentFrz[_type];
	};

	const tmpHitColor = getColor(`Hit`);
	styfrzBar.top = wUnit(currentFrz.barY);
	styfrzBar.height = wUnit(currentFrz.frzBarLength);
	styfrzBar.background = getColor(`HitBar`);
	styfrzBtmRoot.top = wUnit(currentFrz.btmY);
	styfrzBtm.background = tmpHitColor;
	styfrzTopRoot.top = wUnit(- hitPos);
	if (_name === `frz`) {
		const tmpShadowColor = getColor(`HitShadow`);
		styfrzBtmShadow.background = tmpShadowColor === `Default` ? tmpHitColor : tmpShadowColor;
		$id(`frzHit${_j}`).opacity = 0.9;
		$id(`frzTop${frzNo}`).display = C_DIS_NONE;
		if (isNaN(parseFloat(g_workObj.arrowRtn[_j]))) {
			$id(`frzHitTop${_j}`).background = tmpHitColor;
		}
	}

	// FrzReturnの設定
	if (g_stateObj.frzReturn !== C_FLG_OFF) {
		startFrzReturn();
	}
	safeExecuteCustomHooks(`g_customJsObj.judg_${_name}Hit`, g_customJsObj[`judg_${_name}Hit`], _difFrame, _j);
};

/**
 * フリーズアロー失敗時の描画変更
 * @param {number} _j 
 * @param {number} _k 
 */
const changeFailedFrz = (_j, _k) => {
	const frzNo = `${_j}_${_k}`;
	$id(`frzHit${_j}`).opacity = 0;
	$id(`frzTop${frzNo}`).display = C_DIS_INHERIT;
	$id(`frzTop${frzNo}`).background = `#cccccc`;
	$id(`frzTopShadow${frzNo}`).background = `#333333`;
	$id(`frzBtmShadow${frzNo}`).background = `#333333`;
	$id(`frzBar${frzNo}`).background = `#999999`;
	$id(`frzBar${frzNo}`).opacity = 1;
	$id(`frzBtm${frzNo}`).background = `#cccccc`;

	// FrzReturnの設定
	if (g_stateObj.frzReturn !== C_FLG_OFF) {
		startFrzReturn();
	}
};

/**
 * キーを押したかどうかを判定
 * @param {number} _keyCode 
 * @returns {boolean}
 */
const keyIsDown = _keyCode => g_inputKeyBuffer[_keyCode];

/**
 * 押したキーがシフトキーかどうかを判定
 * @returns {boolean}
 */
const keyIsShift = () => keyIsDown(g_kCdNameObj.shiftLKey) || keyIsDown(g_kCdNameObj.shiftRKey);

/**
 * 入力時点の判定ズレを取得
 * - 正: 到達前 (Fast)、負: 到達後 (Slow)、単位は60fps換算フレーム
 * @param {object} _attr 矢印・フリーズアローの属性情報
 * @param {number} [_eventTime] 入力イベントの発生時刻 (performance.now基準)
 * @returns {number}
 */
const getJudgeDifFrame = (_attr, _eventTime) => {
	if (_attr === undefined) {
		return Infinity;
	}
	if (_attr.targetFrame === undefined) {
		return toBaseFrame(_attr.cnt);
	}
	return (_attr.targetFrame - g_getFramePosition(_eventTime)) * C_JUDG_BASE_FPS / g_fps;
};

/**
 * 手動入力時点の判定ズレを取得
 * - 旧実装は入力時点で最後に処理済みのフレームの整数cntを判定に使っていたため、
 *   連続時刻の入力でも同じ判定境界になるよう0.5フレーム遅らせて扱う
 * @param {object} _attr 矢印・フリーズアローの属性情報
 * @param {number} [_eventTime] 入力イベントの発生時刻 (performance.now基準)
 * @returns {number}
 */
const getInputJudgeDifFrame = (_attr, _eventTime) =>
	_attr?.targetFrame === undefined
		? getJudgeDifFrame(_attr, _eventTime)
		: getJudgeDifFrame(_attr, _eventTime) + C_JUDG_INPUT_OFFSET;

/**
 * 前のフリーズアローから次のノーツへ判定を移せるか
 * - 次のノーツがキター(O.K.)の範囲内で、前のフリーズアローがその範囲外のとき
 * - 前のフリーズアローより手前の矢印が来た場合は、判定対象を移さない
 * @param {number} _prevDifFrame 前のフリーズアローの判定ズレ
 * @param {number} _nextDifFrame 次のノーツの判定ズレ
 * @returns {boolean}
 */
const canAdvanceFrzTarget = (_prevDifFrame, _nextDifFrame) =>
	_prevDifFrame < _nextDifFrame &&
	_nextDifFrame <= g_judgObj.frzJ[g_judgPosObj.sfsf] + C_JUDG_RANGE_OFFSET &&
	_prevDifFrame < -(g_judgObj.frzJ[g_judgPosObj.kita] + C_JUDG_RANGE_OFFSET);

/**
 * 判定済みフリーズアローを次のノーツへ譲ってよいか
 * - 既に判定済みで入力を受け付けられないため、次のノーツが入力受付範囲に入った時点で譲る
 * - キター(O.K.)の範囲で譲ると、その手前の押下が判定されずに捨てられてしまう
 * @param {number} _nextDifFrame 次のノーツの判定ズレ
 * @returns {boolean}
 */
const isNextNoteInFrzRange = _nextDifFrame =>
	_nextDifFrame <= g_judgObj.frzJ[g_judgPosObj.iknai] + C_JUDG_RANGE_OFFSET;

/**
 * 入力時点でフリーズアローを削除し、判定対象を次へ進める
 * @param {number} _j 対象レーン
 * @param {string} _frzName 削除するフリーズアロー名
 */
const deleteFrzAtInput = (_j, _frzName) => {
	delete g_transforms[_frzName];
	document.getElementById(_frzName)?.remove();
	delete g_attrObj[_frzName];
	g_workObj.judgFrzCnt[_j]++;
};

/**
 * 入力時点で終点を通過している保持中フリーズアローの判定を確定
 * - 処理落ちで holdFrz より先に入力が届いた場合でも、終点の成功/失敗を確定する
 * @param {number} _j 対象レーン
 * @param {number} _eventTime 入力イベントの発生時刻 (performance.now基準)
 * @returns {boolean} 判定を確定したか
 */
const finalizeHeldFrzAtInput = (_j, _eventTime) => {
	const frzNo = g_workObj.judgFrzCnt[_j];
	const frzName = `frz${_j}_${frzNo}`;
	const frz = g_attrObj[frzName];
	if (frz === undefined || frz.isMoving || frz.judgEndFlg ||
		frz.releaseTimeAtHit === null || !Number.isFinite(frz.endFrame)) {
		return false;
	}
	if (g_getFramePosition(_eventTime) + 1e-9 < frz.endFrame) {
		return false;
	}

	// 終点時刻を求め、終点後の離上時間を加算しない
	const now = performance.now();
	const eventTime = normalizeEventTime(_eventTime, now);
	const endTime = now + (frz.endFrame - g_getFramePosition(now)) * 1000 / g_fps;
	const releasedMs = getLaneReleasedTime(_j, Math.min(eventTime, endTime)) - frz.releaseTimeAtHit;

	if (releasedMs > g_headerObj.frzAttempt * 1000 / C_JUDG_BASE_FPS) {
		judgeIknai(toBaseFrame(frz.cnt), _j);
		frz.judgEndFlg = true;
		changeFailedFrz(_j, frzNo);
		return true;
	}

	// 成功確定 (frzOK と同じ処理)
	judgeKita(toBaseFrame(frz.cnt), _j);
	$id(`frzHit${_j}`).opacity = 0;
	frz.judgEndFlg = true;
	deleteFrzAtInput(_j, frzName);
	return true;
};

/**
 * 入力時点で判定範囲を過ぎた先頭フリーズアローを枠外判定する
 * - 判定対象の移行で新しい先頭が期限切れになる場合があるため、都度呼び出せるようにする
 * - 失敗表示は描画側と揃えて残し、削除は次ノーツの移行判定に委ねる
 * @param {number} _j 対象レーン
 * @param {number} _eventTime 入力イベントの発生時刻 (performance.now基準)
 * @returns {boolean} 枠外判定したか
 */
const judgeExpiredFrzAtInput = (_j, _eventTime) => {
	const expiredNo = g_workObj.judgFrzCnt[_j];
	const expiredName = `frz${_j}_${expiredNo}`;
	const expiredFrz = g_attrObj[expiredName];
	// 早押し失敗で judgFrzHitCnt だけ進んだ未判定ヘッドも、枠外なら期限切れにする
	// (保持中は isMoving、判定済みは judgEndFlg で除外する)
	if (expiredFrz === undefined || !expiredFrz.isMoving || expiredFrz.judgEndFlg ||
		document.getElementById(expiredName) === null) {
		return false;
	}
	const difFrame = getInputJudgeDifFrame(expiredFrz, _eventTime);
	if (difFrame >= -(g_judgObj.frzJ[g_judgPosObj.iknai] + C_JUDG_RANGE_OFFSET)) {
		return false;
	}
	judgeIknai(difFrame, _j);
	expiredFrz.judgEndFlg = true;
	changeFailedFrz(_j, expiredNo);
	if (g_headerObj.frzStartjdgUse) {
		judgeUwan(difFrame, _j);
	}
	return true;
};

/**
 * 入力時点の判定ズレで、判定対象を次の矢印へ移す
 * @param {number} _j 対象レーン
 * @param {number} _eventTime 入力イベントの発生時刻 (performance.now基準)
 * @returns {boolean} 判定対象を移したか
 */
const advanceArrowTargetAtInput = (_j, _eventTime) => {
	const currentNo = g_workObj.judgArrowCnt[_j];
	const nextArrow = g_attrObj[`arrow${_j}_${currentNo + 1}`];
	if (nextArrow === undefined) {
		return false;
	}
	const nextDifFrame = getInputJudgeDifFrame(nextArrow, _eventTime);
	if (nextDifFrame > g_judgObj.arrowJ[g_judgPosObj.shakin] + C_JUDG_RANGE_OFFSET) {
		return false;
	}

	const prevArrowName = `arrow${_j}_${currentNo}`;
	const prevArrow = g_attrObj[prevArrowName];
	if (prevArrow === undefined || document.getElementById(prevArrowName) === null) {
		return false;
	}
	const prevDifFrame = getInputJudgeDifFrame(prevArrow, _eventTime);
	if (prevDifFrame >= -(g_judgObj.arrowJ[g_judgPosObj.ii] + C_JUDG_RANGE_OFFSET) ||
		prevDifFrame < -(g_judgObj.arrowJ[g_judgPosObj.uwan] + C_JUDG_RANGE_OFFSET)) {
		return false;
	}

	// 自身より前の矢印を強制的に枠外判定し、判定対象を次へ移す
	judgeUwan(prevDifFrame, _j);
	delete g_transforms[prevArrowName];
	document.getElementById(prevArrowName).remove();
	delete g_attrObj[prevArrowName];
	g_workObj.judgArrowCnt[_j]++;
	return true;
};

/**
 * 入力時点の判定ズレで、判定対象を次のフリーズアローへ移す
 * @param {number} _j 対象レーン
 * @param {number} _eventTime 入力イベントの発生時刻 (performance.now基準)
 * @returns {boolean} 判定対象を移したか
 */
const advanceFrzTargetAtInput = (_j, _eventTime) => {
	const currentNo = g_workObj.judgFrzCnt[_j];
	const nextFrz = g_attrObj[`frz${_j}_${currentNo + 1}`];
	if (nextFrz === undefined) {
		return false;
	}
	const nextDifFrame = getInputJudgeDifFrame(nextFrz, _eventTime);

	const prevFrzName = `frz${_j}_${currentNo}`;
	const prevFrz = g_attrObj[prevFrzName];
	if (prevFrz === undefined || document.getElementById(prevFrzName) === null) {
		return false;
	}

	// 判定済み(失敗)のフリーズアローは、次のフリーズアローが入力受付範囲内なら削除して対象を移す
	// - 描画側の枠外削除を待たずに、入力時点で次ノーツを判定できるようにする
	if (prevFrz.judgEndFlg) {
		if (!isNextNoteInFrzRange(nextDifFrame)) {
			return false;
		}
		deleteFrzAtInput(_j, prevFrzName);
		return true;
	}

	if (!prevFrz.isMoving) {
		return false;
	}
	const prevDifFrame = getInputJudgeDifFrame(prevFrz, _eventTime);
	if (!canAdvanceFrzTarget(prevDifFrame, nextDifFrame)) {
		return false;
	}

	// 自身より前のフリーズアローは未判定のため、強制的に枠外判定を行う
	judgeIknai(prevDifFrame, _j);
	if (g_headerObj.frzStartjdgUse) {
		judgeUwan(prevDifFrame, _j);
	}
	deleteFrzAtInput(_j, prevFrzName);
	return true;
};

/**
 * 入力時点の判定ズレで、フリーズアローから通常矢印へ判定対象を移す
 * - 通常矢印が判定範囲に入った時点で、前のフリーズアローを枠外判定して削除する
 * @param {number} _j 対象レーン
 * @param {number} _eventTime 入力イベントの発生時刻 (performance.now基準)
 * @returns {boolean} 判定対象を移したか
 */
const advanceFrzForArrowAtInput = (_j, _eventTime) => {
	const currentNo = g_workObj.judgFrzCnt[_j];
	const prevFrzName = `frz${_j}_${currentNo}`;
	const prevFrz = g_attrObj[prevFrzName];
	if (prevFrz === undefined) {
		return false;
	}
	const currentArrow = g_attrObj[`arrow${_j}_${g_workObj.judgArrowCnt[_j]}`];
	if (currentArrow === undefined || document.getElementById(prevFrzName) === null) {
		return false;
	}
	const nextDifFrame = getInputJudgeDifFrame(currentArrow, _eventTime);
	const prevDifFrame = getInputJudgeDifFrame(prevFrz, _eventTime);

	// 判定済み(失敗)のフリーズアローは、次の矢印が後方かつ入力受付範囲内なら削除して対象を移す
	if (prevFrz.judgEndFlg) {
		if (prevDifFrame < nextDifFrame && isNextNoteInFrzRange(nextDifFrame)) {
			deleteFrzAtInput(_j, prevFrzName);
			return true;
		}
		return false;
	}

	if (!prevFrz.isMoving) {
		return false;
	}
	if (!canAdvanceFrzTarget(prevDifFrame, nextDifFrame)) {
		return false;
	}

	// 自身より前のフリーズアローは未判定のため、強制的に枠外判定を行う
	judgeIknai(prevDifFrame, _j);
	if (g_headerObj.frzStartjdgUse) {
		judgeUwan(prevDifFrame, _j);
	}
	deleteFrzAtInput(_j, prevFrzName);
	return true;
};

/**
 * 矢印・フリーズアロー判定
 * @param {number} _j 対象矢印・フリーズアロー
 * @param {number} [_eventTime] 入力イベントの発生時刻 (performance.now基準)
 */
const judgeArrow = (_j, _eventTime) => {

	// 判定範囲を過ぎた先頭ノーツは、入力時点の時刻で枠外判定してから次を判定する
	// - フレーム更新前に届いた入力で、期限切れのノーツが次のノーツの判定を塞ぐのを防ぐ
	const isManualPlay = g_stateObj.autoAll === C_FLG_OFF;
	while (isManualPlay) {
		const expiredNo = g_workObj.judgArrowCnt[_j];
		const expiredName = `arrow${_j}_${expiredNo}`;
		const expiredArrow = g_attrObj[expiredName];
		if (expiredArrow === undefined || document.getElementById(expiredName) === null) {
			break;
		}
		const difFrame = getInputJudgeDifFrame(expiredArrow, _eventTime);
		if (difFrame >= -(g_judgObj.arrowJ[g_judgPosObj.shobon] + C_JUDG_RANGE_OFFSET)) {
			break;
		}
		judgeUwan(difFrame, _j);
		delete g_transforms[expiredName];
		document.getElementById(expiredName).remove();
		delete g_attrObj[expiredName];
		g_workObj.judgArrowCnt[_j]++;
	}
	if (isManualPlay) {
		// 判定範囲を過ぎた先頭フリーズアローは、入力時点の時刻で枠外判定する
		judgeExpiredFrzAtInput(_j, _eventTime);

		// 終点を過ぎた保持中フリーズアローを入力時点で確定する
		finalizeHeldFrzAtInput(_j, _eventTime);

		// 次ノーツが判定範囲内なら、入力時点のズレで判定対象を次へ移す
		let moved = true;
		while (moved) {
			moved = false;
			// 判定対象の移行で新しい先頭が期限切れになる場合があるため、都度再評価する
			if (judgeExpiredFrzAtInput(_j, _eventTime)) {
				moved = true;
			}
			if (advanceArrowTargetAtInput(_j, _eventTime)) {
				moved = true;
			}
			if (advanceFrzForArrowAtInput(_j, _eventTime)) {
				moved = true;
			}
			if (advanceFrzTargetAtInput(_j, _eventTime)) {
				moved = true;
			}
		}
	}

	const currentNo = g_workObj.judgArrowCnt[_j];
	const arrowName = `arrow${_j}_${currentNo}`;
	const currentArrow = g_attrObj[arrowName];
	const existJudgArrow = document.getElementById(arrowName) !== null;

	const fcurrentNo = g_workObj.judgFrzCnt[_j];
	const frzName = `frz${_j}_${fcurrentNo}`;
	const currentFrz = g_attrObj[frzName];
	const existJudgFrz = document.getElementById(frzName) !== null && !currentFrz?.judgEndFlg;

	const judgeTargetArrow = _difFrame => {
		const _difCnt = Math.abs(_difFrame);
		const stepHitTargetArrow = _resultJdg => {
			const stepDivHit = document.getElementById(`stepHit${_j}`);
			stepDivHit.style.top = wUnit(
				currentArrow.prevY - parseFloat($id(`stepRoot${_j}`).top) - 15 + g_workObj.hitPosition * g_workObj.scrollDir[_j]
			);
			stepDivHit.style.opacity = 0.75;
			stepDivHit.classList.value = ``;
			stepDivHit.classList.add(g_cssObj[`main_step${_resultJdg}`]);
			stepDivHit.setAttribute(`cnt`, C_FRM_HITMOTION);
		};

		if (g_stateObj.excessive === C_FLG_ON &&
			_difFrame <= g_judgObj.arrowJ[g_judgPosObj.uwan] + C_JUDG_RANGE_OFFSET &&
			_difFrame > g_judgObj.arrowJ[g_judgPosObj.shobon] + C_JUDG_RANGE_OFFSET) {
			// 空押し判定（有効かつ早押し時のみ）
			displayDiff(_difFrame);
			stepHitTargetArrow(`Excessive`);
			safeExecuteCustomHooks(`g_customJsObj.judg_excessive`, g_customJsObj.judg_excessive, _difFrame, _j);
			return true;

		} else if (_difCnt <= g_judgObj.arrowJ[g_judgPosObj.shobon] + C_JUDG_RANGE_OFFSET) {
			// 通常判定
			const [resultFunc, resultJdg] = checkJudgment(_difCnt);
			resultFunc(_difFrame, _j);
			displayDiff(_difFrame);
			stepHitTargetArrow(resultJdg);
			document.getElementById(arrowName).remove();
			g_workObj.judgArrowCnt[_j]++;
			return true;
		}
		return false;
	};

	const judgeTargetFrzArrow = _difFrame => {
		const _difCnt = Math.abs(_difFrame);
		if (_difCnt <= g_judgObj.frzJ[g_judgPosObj.iknai] + C_JUDG_RANGE_OFFSET && !currentFrz.judgEndFlg
			&& g_workObj.judgFrzHitCnt[_j] <= fcurrentNo) {

			if (g_headerObj.frzStartjdgUse) {
				const [resultFunc] = checkJudgment(_difCnt);
				resultFunc(_difFrame, _j);
				displayDiff(_difFrame);
			} else {
				displayDiff(_difFrame, `F`);
			}

			if (_difCnt <= g_judgObj.frzJ[g_judgPosObj.sfsf] + C_JUDG_RANGE_OFFSET) {
				changeHitFrz(_j, fcurrentNo, `frz`, _difFrame, _eventTime);
			} else {
				changeFailedFrz(_j, fcurrentNo);
				if (g_headerObj.frzStartjdgUse) {
					judgeIknai(_difFrame, _j);
					currentFrz.judgEndFlg = true;
				}
			}
			g_workObj.judgFrzHitCnt[_j] = fcurrentNo + 1;
			return true;
		}
		return false;
	};

	let judgeFlg = false;
	const difFrame = (existJudgArrow ? getInputJudgeDifFrame(currentArrow, _eventTime) : Infinity);
	const frzDifFrame = (existJudgFrz
		? (currentFrz.isMoving ? getInputJudgeDifFrame(currentFrz, _eventTime) : toBaseFrame(currentFrz.cnt))
		: Infinity);
	if (difFrame < frzDifFrame) {
		judgeFlg = judgeTargetArrow(difFrame);
	} else if (difFrame > frzDifFrame) {
		judgeFlg = judgeTargetFrzArrow(frzDifFrame);
	}
	if (!judgeFlg && !g_workObj.ringOnlyFlg) {
		$id(`stepDiv${_j}`).display = C_DIS_INHERIT;
	}
};

/**
 * タイミングズレを表示
 * @param {number} _difFrame 
 * @param {string} _fjdg フリーズアロー判定有無 (フリーズアローのときは"F"が入る)
 * @param {number} _justFrames Fast/Slowの表示条件フレーム数 (60fps基準)
 */
const displayDiff = (_difFrame, _fjdg = ``, _justFrames = g_headerObj.justFrames) => {
	g_workObj.diffList.push(_difFrame);

	const difCnt = Math.abs(_difFrame);
	const difMs = Math.round(difCnt * 1000 / C_JUDG_BASE_FPS);
	const justFrames = _justFrames > 0 ? _justFrames + C_JUDG_RANGE_OFFSET : 0;
	const diffJ = document.getElementById(`diff${_fjdg}J`);

	let text = ``;
	let activeClass = ``;

	// 1. 各条件の処理
	if (_difFrame > g_judgObj.arrowJ[g_judgPosObj.shobon] + C_JUDG_RANGE_OFFSET) {
		text = `Excessive`;
		activeClass = g_cssObj.common_Excessive;
		g_resultObj.excessive++;
		lifeDamage(true);

	} else if (_difFrame > justFrames) {
		text = `Fast ${difMs} ms`;
		activeClass = g_cssObj.common_diffFast;
		g_resultObj.fast++;
		quickRetry(`Fast/Slow`);

	} else if (_difFrame < justFrames * -1) {
		text = `Slow ${difMs} ms`;
		activeClass = g_cssObj.common_diffSlow;
		g_resultObj.slow++;
		quickRetry(`Fast/Slow`);

	}

	// 2. DOMへの反映
	diffJ.textContent = text;
	diffJ.classList.value = ``;
	if (activeClass) {
		diffJ.classList.add(activeClass);
	}
};

/**
 * ライフゲージバーの色、数値を変更
 * @param {string} [_state=''] 
 */
const changeLifeColor = (_state = ``) => {
	const lblLife = document.getElementById(`lblLife`);
	const lifeBar = document.getElementById(`lifeBar`);

	if (_state !== `` && _state !== g_workObj.currentLifeState) {
		const lifeCss = g_cssObj[`life_${_state}`];
		[lblLife, lifeBar].forEach(elm => {
			elm.classList.remove(g_cssObj.life_Max, g_cssObj.life_Cleared, g_cssObj.life_Failed);
			elm.classList.add(lifeCss);
		});
		g_workObj.currentLifeState = _state;
	}

	const intLifeVal = Math.floor(g_workObj.lifeVal);
	lblLife.textContent = intLifeVal;

	const playableHeight = g_headerObj.playingHeight - 100;
	lifeBar.style.top = wUnit(50 + playableHeight * (g_headerObj.maxLifeVal - intLifeVal) / g_headerObj.maxLifeVal);
	lifeBar.style.height = wUnit(playableHeight * intLifeVal / g_headerObj.maxLifeVal);
};

/**
 * 判定カスタムフック名 (リングノートは _j = -1 で専用フックへ)
 */
const judgHookName = (_name, _j) => _j < 0 ? `judg_ring_${_name}` : `judg_${_name}`;

/**
 * ゲージ回復処理
 */
const lifeRecovery = () => {
	g_workObj.lifeVal += g_workObj.lifeRcv;

	if (g_workObj.lifeVal >= g_headerObj.maxLifeVal) {
		g_workObj.lifeVal = g_headerObj.maxLifeVal;
		changeLifeColor(`Max`);
	} else {
		changeLifeColor(g_workObj.lifeVal >= g_workObj.lifeBorder ? `Cleared` : ``);
	}
	g_resultObj.gaugeTransition.push([g_scoreObj.baseFrame, g_workObj.lifeVal]);
};

/**
 * ゲージダメージ処理
 * @param {boolean} [_excessive=false] 空押し判定有無
 */
const lifeDamage = (_excessive = false) => {
	g_workObj.lifeVal -= g_workObj.lifeDmg * (_excessive ? 0.25 : 1);
	quickRetry(`Miss`);

	if (g_workObj.lifeVal <= 0) {
		g_workObj.lifeVal = 0;
		changeLifeColor();
	} else {
		changeLifeColor(g_workObj.lifeVal < g_workObj.lifeBorder ? `Failed` : `Cleared`);
	}
	g_resultObj.gaugeTransition.push([g_scoreObj.baseFrame, g_workObj.lifeVal]);
};

/**
 * 判定キャラクタの表示、判定済矢印数・判定数のカウンタ
 * @param {string} _name 
 * @param {string} _character 
 * @param {string} [_fjdg=''] 
 */
const changeJudgeCharacter = (_name, _character, _fjdg = ``) => {
	g_resultObj[_name]++;
	g_currentArrows++;
	const jdgJ = document.getElementById(`chara${_fjdg}J`);
	jdgJ.classList.value = ``;
	jdgJ.classList.add(g_cssObj[`common_${_name}`]);
	jdgJ.textContent = _character;
	jdgJ.setAttribute(`cnt`, C_FRM_JDGMOTION);
	document.getElementById(`lbl${toCapitalize(_name)}`).textContent = g_resultObj[_name];
};

/**
 * コンボの更新
 */
const updateCombo = () => {
	if (++g_resultObj.combo > g_resultObj.maxCombo) {
		g_resultObj.maxCombo = g_resultObj.combo;
		lblMCombo.textContent = g_resultObj.maxCombo;
	}
	comboJ.textContent = `${g_resultObj.combo} Combo!!`;
};

/**
 * 回復判定の共通処理
 * @param {string} _name 
 * @param {number} _difFrame 
 * @param {number} _j
 */
const judgeRecovery = (_name, _difFrame, _j) => {
	changeJudgeCharacter(_name, g_lblNameObj[`j_${_name}`]);
	updateCombo();
	lifeRecovery();
	finishViewing();

	if (g_stateObj.frzReturn !== C_FLG_OFF) {
		g_workObj.arrowReturnVal = (g_resultObj.ii + g_resultObj.shakin) % 100;
		const playableHeight = g_headerObj.playingHeight - 100;
		$id(`lifeBarFrz`).top = wUnit(50 + playableHeight * (100 - g_workObj.arrowReturnVal) / 100);
		$id(`lifeBarFrz`).height = wUnit(playableHeight * g_workObj.arrowReturnVal / 100);
		if (g_workObj.arrowReturnVal === 0) {
			startFrzReturn();
		}
	}
	if (_name === `shakin`) {
		quickRetry(`Shakin(Great)`);
	}
	safeExecuteCustomHooks(`g_customJsObj.${judgHookName(_name, _j)}`, g_customJsObj[judgHookName(_name, _j)], _difFrame, _j);
};

/**
 * ダメージ系共通処理
 * @param {string} _name 
 * @param {number} _difFrame 
 * @param {number} _j
 */
const judgeDamage = (_name, _difFrame, _j) => {
	changeJudgeCharacter(_name, g_lblNameObj[`j_${_name}`]);
	g_resultObj.combo = 0;
	comboJ.textContent = ``;
	diffJ.textContent = ``;
	lifeDamage();
	safeExecuteCustomHooks(`g_customJsObj.${judgHookName(_name, _j)}`, g_customJsObj[judgHookName(_name, _j)], _difFrame, _j);
};

/**
 * 判定処理：イイ
 * @param {number} _difFrame 
 * @param {number} _j
 */
const judgeIi = (_difFrame, _j) => judgeRecovery(`ii`, _difFrame, _j);

/**
 * 判定処理：シャキン
 * @param {number} _difFrame 
 * @param {number} _j
 */
const judgeShakin = (_difFrame, _j) => judgeRecovery(`shakin`, _difFrame, _j);

/**
 * 判定処理：マターリ
 * @param {number} _difFrame 
 * @param {number} _j
 */
const judgeMatari = (_difFrame, _j) => {
	changeJudgeCharacter(`matari`, g_lblNameObj.j_matari);
	comboJ.textContent = ``;
	finishViewing();
	quickRetry(`Matari(Good)`);

	safeExecuteCustomHooks(`g_customJsObj.${judgHookName(`matari`, _j)}`, g_customJsObj[judgHookName(`matari`, _j)], _difFrame, _j);
};

/**
 * 判定処理：ショボーン
 * @param {number} _difFrame 
 * @param {number} _j
 */
const judgeShobon = (_difFrame, _j) => judgeDamage(`shobon`, _difFrame, _j);

/**
 * 判定処理：ウワァン
 * @param {number} _difFrame 
 * @param {number} _j
 */
const judgeUwan = (_difFrame, _j) => judgeDamage(`uwan`, _difFrame, _j);

/**
 * 判定処理：キター
 * @param {number} _difFrame 
 * @param {number} _j
 */
const judgeKita = (_difFrame, _j) => {
	changeJudgeCharacter(`kita`, g_lblNameObj.j_kita, `F`);

	if (++g_resultObj.fCombo > g_resultObj.fmaxCombo) {
		g_resultObj.fmaxCombo = g_resultObj.fCombo;
		lblFCombo.textContent = g_resultObj.fmaxCombo;
	}
	comboFJ.textContent = `${g_resultObj.fCombo} Combo!!`;

	lifeRecovery();
	finishViewing();

	safeExecuteCustomHooks(`g_customJsObj.judg_kita`, g_customJsObj.judg_kita, _difFrame, _j);
};

/**
 * 判定処理：イクナイ
 * @param {number} _difFrame 
 * @param {number} _j
 */
const judgeIknai = (_difFrame, _j) => {
	changeJudgeCharacter(`iknai`, g_lblNameObj.j_iknai, `F`);
	comboFJ.textContent = ``;
	g_resultObj.fCombo = 0;

	lifeDamage();

	safeExecuteCustomHooks(`g_customJsObj.judg_iknai`, g_customJsObj.judg_iknai, _difFrame, _j);
};

const jdgList = [`ii`, `shakin`, `matari`, `shobon`].map(jdg => toCapitalize(jdg));
const jdgFuncList = [judgeIi, judgeShakin, judgeMatari, judgeShobon];
const checkJudgment = (_difCnt) => {
	const idx = g_judgObj.arrowJ.findIndex(jdgCnt => _difCnt <= jdgCnt + C_JUDG_RANGE_OFFSET);
	return [jdgFuncList[idx], jdgList[idx]];
};

/**
 * クリア表示
 * @param {string} _state 
 * @returns {string}
 */
const resultViewText = _state => _state === `` ? `` :
	`<span class="result_${toCapitalize(_state)}">${g_lblNameObj[_state]}</span>`;

/**
 * フルコンボ・パーフェクト演出の作成
 * @param {string} _text 
 */
const makeFinishView = _text => {
	finishView.innerHTML = _text;
	finishView.style.opacity = 1;
	[`charaJ`, `comboJ`, `diffJ`, `charaFJ`, `comboFJ`, `diffFJ`].forEach(label =>
		document.getElementById(label).textContent = ``);
};

const finishViewing = () => {
	if (g_currentArrows === g_fullArrows) {
		if (g_resultObj.ii + g_resultObj.kita === g_fullArrows) {
			g_resultObj.spState = `allPerfect`;
		} else if (g_resultObj.ii + g_resultObj.shakin + g_resultObj.kita === g_fullArrows) {
			g_resultObj.spState = `perfect`;
		} else if (g_resultObj.uwan === 0 && g_resultObj.shobon === 0 && g_resultObj.iknai === 0) {
			g_resultObj.spState = `fullCombo`;
		}
		if (g_headerObj.finishView !== C_DIS_NONE && [`allPerfect`, `perfect`, `fullCombo`].includes(g_resultObj.spState)) {
			makeFinishView(resultViewText(g_resultObj.spState));
		}
	}
};
