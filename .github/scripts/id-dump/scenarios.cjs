/**
 * ID収集用シナリオ定義
 *   screens: 訪れる意図のある画面(下記 SCREENS_FULL_TOUR 参照。レポートの「関係するシナリオ」判定に使う)
 *   name : シナリオ名(出力に記録される。'select' で始まるものは選曲モードのタイトル画面として比較される)
 *   page : 開くサンプルHTML(省略時は --page)
 *   dos  : dosへ追記するヘッダー(同名ヘッダーは後勝ち。HTML応答を書き換えるのでファイルは増えない)
 *   query: ページURLに付けるクエリ
 *   run  : (api) => Promise  画面遷移・操作の手順 (対象が古く前提が無い場合は api.skip(理由) で観測IDを集計しない)
 *
 * 方針: ヘッダーは「IDの有無に影響するもの」だけを足す。音楽・譜面内容は最小限でよい。
 */

/** 初回ガイドを最後まで進めて閉じる */
const closeGuide = async api => {
	for (let i = 0; i < 20 && (await api.has('settingsGuide')); i++) {
		if (!(await api.click('btnGuideNext', 300))) {
			await api.click('btnGuideSkip', 300);
		}
		await api.sleep(60);
	}
};

/** btnGuide から現在の画面のガイドを開き、最後まで進める */
const openGuide = async api => {
	if (await api.click('btnGuide', 600)) {
		await api.sleep(150);
		await closeGuide(api);
		await api.sleep(100);
	}
};

/** 詳細ヘルプ: 設定名ラベルを順にクリックして開き、プレビューの選択肢も触って閉じる */
const tourHelps = async (api, spriteId = 'optionsprite') => {
	const labels = await api.eval(sid =>
		[...document.querySelectorAll(`#${sid} [id^=lbl]`)].map(e => e.id), spriteId);
	for (const id of labels) {
		await api.eval(i => document.getElementById(i)?.click(), id);
		await api.sleep(120);
		if (await api.has('helpOverlay')) {
			for (const sel of ['[id^=pvChip]', '[id^=pvSubChip]', '[id^=pvRingChip]']) {
				const ids = await api.eval(s => [...document.querySelectorAll(s)].slice(0, 12).map(e => e.id), sel);
				for (const cid of ids) {
					await api.eval(i => document.getElementById(i)?.click(), cid);
					await api.sleep(150);
				}
			}
			await api.click('btnPvSpeedUp', 150);
			await api.click('btnPvSpeedDown', 150);
			await api.click('btnHelpClose', 500);
			await api.sleep(80);
		}
	}
};

/** g_stateObj の値が条件を満たすまで、ボタンを押し続ける */
const clickUntil = async (api, id, cond, max = 10) => {
	for (let i = 0; i < max; i++) {
		if (await api.eval(c => { try { return !!(new Function('return ' + c))(); } catch (e) { return false; } }, cond)) return true;
		if (!(await api.click(id, 300))) return false;
	}
	return false;
};

/** タイトル周辺: 疑似フルスクリーン・データ管理・前提条件 */
const tourTitleSide = async (api, { keepFullscreen = false } = {}) => {
	await api.require('title');
	await api.suppressGuides();
	if (await api.click('btnFullscreen', 500)) {
		await api.sleep(200);
		if (!keepFullscreen) {
			await api.click('danoniPseudoFullscreenExit', 500);
			await api.sleep(100);
			if (await api.eval(() => document.documentElement.classList.contains('danoni-pseudo-fullscreen'))) {
				await api.click('danoniPseudoFullscreenExit', 500);
			}
		}
	}
	await api.click('btnComment', 300);
	await api.click('btnComment', 300);
	if (await api.click('btnReset', 1000)) {
		await api.require('dataMgt', 3000);
		await api.click('btnEnvironment', 300);
		await api.click('btnHighscores', 300);
		await api.click('btnCustomKey', 300);
		await api.click('btnOthers', 300);
		await api.clickAll('#keyListSprite [id^=btn]', { gap: 40 });
		await api.click('btnPrecond', 500);
		await api.require('precondition', 3000);
		await api.click('btnPrecondNext', 300);
		await api.clickAll('[id^=btnPrecond]:not(#btnPrecondView):not(#btnPrecondNext)', { gap: 40 });
		for (let i = 0; i < 3 && (await api.cur()) !== 'title'; i++) {
			await api.click('btnBack', 800);
			await api.sleep(150);
		}
	}
};

/** 難易度セレクター(difSelectorUse=true のとき) */
const tourDifSelector = async (api, expected = false) => {
	await api.click('lnkDifficulty', 300);   // difSelectorUse=true のとき、このボタンで譜面セレクターが開く
	await api.sleep(200);
	if (await api.has('difList')) {
		// 絞り込み・前後ボタンは、セレクターを開いたまま操作できる
		await api.click('keyFilter', 200);
		await api.clickAll('#difFilter [id^=keyFilter]', { gap: 80 });
		await api.click('keyFilter', 200);
		await api.click('btnDifU', 200);
		await api.click('btnDifD', 200);
		// ランダム選択は nextDifficulty → resetDifWindow を呼び、セレクター(difList/difCover/btnDifU/btnDifD)を閉じるため最後に行う
		await api.click('difRandom', 200);
		await api.sleep(200);
	} else if (expected) {
		api.fails.push('譜面セレクター(difList)が開きませんでした');
	}
	// 念のため、セレクターが残っていれば設定画面に戻す(状態は保持される)
	await api.eval(() => { if (g_currentPage === 'difSelector') optionInit(); });
	await api.sleep(200);
};

/** 設定画面(option)の巡回 */
const tourOption = async (api, opt = {}) => {
	if (!(await api.require('option'))) return;
	await openGuide(api);
	if (await api.click('btnGraph', 800)) {
		for (const id of ['lnkSpeedG', 'lnkDensityG', 'lnkToolDifG', 'lnkHighScoreG', 'lnkMiniMapG', 'lnkMiniMapRev', 'lnkSpeedTarget', 'btnSpdCursorL', 'btnSpdCursorR']) {
			await api.click(id, 300);
			await api.sleep(80);
		}
		await api.click('lnkSpeedG', 300);
		await api.click('btnGraph', 500);
	}
	await tourDifSelector(api, opt.difSelector);
	await api.click('btnSettingSummary', 300);
	await api.click('btnSettingSummary', 300);
	await api.click('btnKeymodeHelp', 300);
	await tourHelps(api);
	// 譜面データ(frz/ring等)は1譜面目にしか定義していないため、セレクターで動いた譜面を1譜面目へ戻す
	if (opt.firstDif) await clickUntil(api, 'lnkDifficultyR', `g_stateObj.scoreId === 0`, 10);
	if (opt.scrollFlat) {
		api.notes.push(await api.eval(() => JSON.stringify({ scrollInfo: { key: g_keyObj.currentKey, scrolls: g_settings.scrolls, scroll: g_stateObj.scroll, btn: !!document.getElementById('lnkScrollR') } })));
		await clickUntil(api, 'lnkScrollR', `g_stateObj.scroll.includes('Flat')`, 12);
	}
	if (opt.autoPlay) await clickUntil(api, 'lnkAutoPlayR', `g_stateObj.autoPlay !== 'OFF'`, 3);
	if (opt.speedChange) await api.click('btnSpeedChange', 300);
	if (opt.difNext) for (let i = 0; i < opt.difNext; i++) await api.click('lnkDifficultyR', 300);
};

/** Display画面 */
const tourDisplay = async (api, opt = {}) => {
	if (!(await api.require('settingsDisplay', 4000))) return;
	if (!opt.skipHelps) {
		await openGuide(api);
		await tourHelps(api);
		// Display項目の詳細ヘルプ (ヘルプアイコン)
		for (const id of ['btnHelpVelocity']) {
			if (await api.click(id, 500)) {
				await api.sleep(200);
				await api.click('btnHelpClose', 500);
				await api.sleep(100);
			}
		}
	}
	const toggles = '#displaySprite [id^=lnk]:not([id$=R]):not([id$=Disabled])';
	// 1) 全項目OFF → プレビューに(*A)無効化ボックスを出す
	await api.clickAll(toggles, { gap: 50 });
	if (await api.click('btnDisplayPreview', 800)) {
		await api.require('displayPreview', 2000);
		await api.sleep(400);
		await api.click('btnDisplayReset', 300);
		await api.click('btnDisplayPreview2', 500);
		await api.require('settingsDisplay', 2000);
	}
	// 2) 全項目ONへ戻して再度プレビュー((*B)有効時の表示)
	await api.clickAll(toggles, { gap: 50 });
	if (opt.appearance) await clickUntil(api, 'lnkAppearanceR', `g_stateObj.appearance === 'Hid&Sud+'`, 8);
	for (const id of ['lnkRingSpeedR', 'lnkRingGuideR', 'lnkHitPositionR', 'lnkOpacityR']) await api.click(id, 150);
	if (await api.click('btnDisplayPreview', 800)) {
		await api.require('displayPreview', 2000);
		await api.sleep(400);
		// ドラッグ可能要素を動かすと previewToast が出る
		await api.drag('[id^=handle_]', 30, 20);
		await api.sleep(300);
		await api.click('btnDisplayPreview2', 500);
		await api.require('settingsDisplay', 2000);
	}
};

/** 拡張設定画面 */
const tourExSetting = async (api, opt = {}) => {
	if (!(await api.require('exSetting', 4000))) return;
	await tourHelps(api);
	if (opt.frzReturn) await api.click('lnkFrzReturnR', 300);
	// Appearance=Hid&Sud+ と組み合わせると、フィルターバー(_HS)が追加される
	if (opt.stepAreaHalfway) await clickUntil(api, 'lnkStepAreaR', `g_stateObj.stepArea === 'Halfway'`, 8);
};

/** キーコンフィグ画面 */
const tourKeyConfig = async api => {
	if (!(await api.require('keyConfig', 4000))) return;
	await openGuide(api);
	await api.click('btnKbPreview', 800);
	await api.sleep(300);
	await api.click('btnKbLane', 300);
	await api.click('btnKbPreview', 500);
	for (const id of ['lnkColorTypeR', 'lnkImgTypeR', 'lnkLaneSpreadR', 'lnkColorGroupR', 'lnkShuffleGroupR', 'lnkStepRtnGroupR', 'btnPtnChangeR', 'btnPtnChangeL', 'btnKeyLock', 'lnkColorR', 'lnkColorCopy', 'lnkColorReset', 'btnPtnSelf']) {
		await api.click(id, 200);
	}
};

/** プレイ〜結果画面 */
const tourPlayAndResult = async (api, { pause = true, mash = 0, resultWait = 90000 } = {}) => {
	api.notes.push(await api.eval(() => JSON.stringify({
		appearance: g_stateObj.appearance, scroll: g_stateObj.scroll, frzReturn: g_stateObj.frzReturn, autoPlay: g_stateObj.autoPlay,
		scoreId: g_stateObj.scoreId, key: g_keyObj.currentKey,
	})));
	await api.click('btnPlay', 1500);
	for (let i = 0; i < 10 && !(await api.waitPage('main', 1500)); i++) {
		await api.click('btnPlay', 200);
	}
	if (!(await api.require('main', 30000))) return;
	await api.sleep(600);
	if (pause) {
		await api.press('Pause', 19);
		await api.sleep(300);
		await api.press('ArrowUp', 38);
		await api.press('ArrowDown', 40);
		await api.click('btnPauseResume', 300);
		if (await api.has('lblPauseMark')) await api.press('Pause', 19);
	}
	if (mash) await api.mash(mash);
	if (!(await api.require('result', resultWait))) return;
	await api.sleep(1800);
	await api.click('btnGaugeTransition', 400);
	await api.click('btnGaugeTrR', 200);
	await api.click('btnGaugeTrL', 200);
	await api.click('btnGaugeTransition', 400);
};

/** 結果画面から戻り、保存されたハイスコアを設定画面の譜面詳細で表示する */
const tourHighScoreRevisit = async api => {
	if ((await api.cur()) !== 'result') return;
	await api.click('btnBack', 800);
	await api.require('title', 5000);
	await api.click('btnStart', 2000);
	if (await api.require('option', 5000)) {
		if (await api.click('btnGraph', 800)) {
			await api.click('lnkHighScoreG', 400);
			await api.sleep(300);
			await api.click('btnGraph', 400);
		}
	}
};

/** 1周: タイトル → 設定 → Display → 拡張設定 → キーコンフィグ → プレイ → 結果 */
const fullTour = async (api, opt = {}) => {
	await tourTitleSide(api, opt);
	await api.click('btnStart', 2000);
	await tourOption(api, opt);
	await api.click('btnNextSetting', 800);
	await tourDisplay(api, opt);
	await api.click('btnNextSetting', 800);
	await tourExSetting(api, opt);
	if (opt.frzReturn) {
		// ExSettingで有効にしたFrzReturnをDisplayプレビューへ反映させるため、Display画面をもう一度巡回
		await api.click('btnNextSetting', 600);
		await api.click('btnNextSetting', 600);
		await tourDisplay(api, { ...opt, skipHelps: true });
	}
	await api.click('btnKeyConfig', 800);
	await tourKeyConfig(api);
	await tourPlayAndResult(api, opt);
	if (opt.revisit) await tourHighScoreRevisit(api);
};

/**
 * 各シナリオが「訪れる意図のある画面」の宣言 (screens)。
 * レポートでは、セクションに関係するシナリオをこの宣言で判定する(観測できた画面ではなく意図で判定するため、
 * 途中で失敗したシナリオも、到達するはずだった画面の関係シナリオとして扱われる)。
 * 値は g_currentPage の画面名。'pseudoFullscreen' は body 直下に作られる疑似フルスクリーン用の擬似名。
 * シナリオの巡回内容を変えたら、ここも更新すること(宣言外の画面を観測すると、実行時に警告が出る)。
 */
const SCREENS_FULL_TOUR = ['title', 'dataMgt', 'precondition', 'option', 'scoreDetail', 'settingsGuide', 'helpOverlay',
	'settingsDisplay', 'displayPreview', 'exSetting', 'keyConfig', 'loading', 'main', 'result', 'pseudoFullscreen'];

// 結果画面まで短時間で到達させる共通ヘッダー(プレイ時間の短縮のみ。ID構造には影響しない)
const SHORT = '|endFrame=420|fadeFrame=380|';

const scenarios = [
	// 1) 標準: danoni1.html そのまま(7key/6key/8key の3譜面、歌詞・背景・マスクモーションあり)
	{
		name: 'default',
		screens: SCREENS_FULL_TOUR,
		dos: SHORT,
		run: api => fullTour(api, { mash: 4000, revisit: true }),
	},

	// 2) 全部入り: 条件付きで出るIDを出すためのヘッダーを足し、疑似フルスクリーンのままプレイする
	{
		name: 'rich',
		screens: [...SCREENS_FULL_TOUR, 'difSelector'],
		dos: [
			SHORT,
			'|commentVal=Test comment<br>line2|',
			'|difSelectorUse=true|',
			'|difData=7,Normal,3.5,70,2,7$7,Hard,3.5,70,2,7$7,Another,3.5,70,2,7$7,Extra,3.5,70,2,7$7,Insane,3.5,70,2,7$7,Ultra,3.5,70,2,7$6,Six,3.5,70,2,7|',
			'|playbackRate=1.5|',
			'|scArea=60|keyRetry=9|keyTitleBack=46|',
			'|masktitle_data=\n0,0,../img/classic/frzbar.png,,0,250,500,250,1\n700,0\n|',
			'|backresult_data=\n0,0,../img/classic/frzbar.png,,0,250,500,250,1\n700,0\n|',
			'|word_data=\n210,0,TEST LYRICS\n300,1,TEST LYRICS 2\n380,0,\n|',
			'|customBackMainUse=false|',
			'|frzLeft_data=300,380,450,520|frzRight_data=330,410|',
			'|setShadowColor=Default|frzShadowColor=Default|',
			'|excessiveJdgUse=true|',
			'|stepY=100|',
		].join('\n'),
		run: api => fullTour(api, { keepFullscreen: true, difSelector: true, firstDif: true, appearance: true, frzReturn: true, stepAreaHalfway: true, speedChange: true, mash: 5000 }),
	},

	// 3) リングノート: ringtest.html (リングノートのみの譜面)
	{
		name: 'ring',
		screens: SCREENS_FULL_TOUR,
		page: 'danoni/ringtest.html',
		dos: '|endFrame=760|fadeFrame=720|',
		run: api => fullTour(api, { mash: 6000 }),
	},

	// 4) 選曲モード: packageName を指定して複数曲化 (BGM再生ON)
	{
		name: 'select',
		screens: ['title', 'dataMgt', 'option', 'scoreDetail'],
		dos: [
			SHORT,
			'|packageName=Test Package,ON|',
			'|commentVal=Test comment|',
			'|masktitle_data=\n0,0,../img/classic/frzbar.png,,0,250,500,250,1\n700,0\n|',
			'|musicTitle=Song A,Tester,http://example.com/$Song B,Tester,http://example.com/$Song C,Tester,http://example.com/|',
			'|musicUrl=nosound.mp3$nosound.mp3$nosound.mp3|',
			'|musicNo=0$0$1$1$2$2$2|',
			'|difData=7,A1,3.5$7,A2,3.5$7,B1,3.5$7,B2,3.5$7,C1,3.5$7,C2,3.5$7,C3,3.5|',
		].join('\n'),
		run: async api => {
			await api.require('title', 20000);
			await api.sleep(1500);
			await api.suppressGuides();
			for (const id of ['btnMusicSelectNext', 'btnMusicSelectNext', 'btnMusicSelectPrev', 'btnMusicSelectRandom', 'btnBgmMute', 'btnBgmMute', 'btnBgmVolumeR', 'btnBgmVolumeL', 'btnComment']) {
				await api.click(id, 400);
			}
			await api.clickAll('#keyTitleSprite [id^=btn]', { gap: 60 });
			await api.click('btnReset', 500);
			if ((await api.cur()) !== 'title') {
				for (let i = 0; i < 3 && (await api.cur()) !== 'title'; i++) await api.click('btnBack', 800);
			}
			await api.click('btnStart', 2000);
			if (await api.require('option', 5000)) {
				await api.click('btnGraph', 600);
				await api.click('btnGraph', 400);
				await api.click('btnBack', 800);
			}
		},
	},

	// 5) キーグループ: danoni5.html (複数キー・transKey・keyGroupOrder を使うサンプル)
	{
		name: 'keygroup',
		screens: ['title', 'option', 'settingsGuide', 'keyConfig'],
		page: 'danoni/danoni5.html',
		dos: '|endFrame=420|fadeFrame=380|',
		run: async api => {
			await api.require('title');
			await api.suppressGuides();
			await api.click('btnStart', 2000);
			await api.require('option');
			await api.click('btnKeyConfig', 800);
			await tourKeyConfig(api);
		},
	},

	// 6) Flatスクロール: Flatを持つキー(11key)で、ステップゾーン代わりのバー(stepBar*N*, pvFlatBar*N*_*K*)を出す
	{
		name: 'flat',
		screens: ['title', 'option', 'helpOverlay', 'loading', 'main', 'result'],
		dos: [SHORT, '|difData=11,Flat11,3.5|'].join('\n'),
		run: async api => {
			await api.require('title');
			await api.suppressGuides();
			await api.click('btnStart', 2000);
			await api.require('option');
			api.notes.push(await api.eval(() => JSON.stringify({ key: g_keyObj.currentKey, scrolls: g_settings.scrolls })));
			await clickUntil(api, 'lnkScrollR', `g_stateObj.scroll.includes('Flat')`, 12);
			await tourHelps(api);
			await tourPlayAndResult(api, { pause: false });
		},
	},

	// 7) オートプレイ: 結果画面の (No Record) 表示など
	{
		name: 'autoplay',
		screens: ['title', 'option', 'loading', 'main', 'result'],
		dos: SHORT,
		run: async api => {
			await api.require('title');
			await api.suppressGuides();
			await api.click('btnStart', 2000);
			await api.require('option');
			await clickUntil(api, 'lnkAutoPlayR', `g_stateObj.autoPlay !== 'OFF'`, 3);
			await tourPlayAndResult(api, { pause: false });
		},
	},
	// 8) 17key + 高密度譜面: 条件付きでしか出ないIDをまとめて出す軽量シナリオ
	//    - キーコンフィグ: color / shuffle / stepRtn の3種ともグループパターンが複数あるのは17keyのみ
	//      (danoni1 は shuffleUse=false のため、shuffleUse=true の上書きも必要)
	//    - キーコンフィグ: imgType 指定で ImgType系 (lnkImgTypeR 等) も出す
	//    - 結果画面: lblAdj / lblAdjS は判定数が20を超えたときだけ出るため、
	//      space レーンに30個の矢印を置き、フレーム同期の自動ヒットで確実に判定させる
	{
		name: 'dense17',
		screens: ['title', 'option', 'settingsGuide', 'keyConfig', 'loading', 'main', 'result', 'scoreDetail'],
		dos: [
			SHORT,
			'|difData=17,Dense17,3.5|',
			'|excessiveJdgUse=true|',
			'|setColor=#99ffff,#CCCC33,#FFFFFF,#ff0066,#66ff99|',
			'|frzColor=#66ffff,#6666ff,#ffff66,#ffff66,#99ff99|',
			'|shuffleUse=true|',
			'|imgType=note|',
			'|space_data=' + Array.from({ length: 30 }, (_, i) => 90 + i * 10).join(',') + '|',
		].join('\n'),
		run: async api => {
			await api.require('title');
			await api.suppressGuides();
			await api.click('btnStart', 2000);
			await api.require('option');
			await api.click('btnKeyConfig', 800);
			await tourKeyConfig(api);
			// ハイスコア詳細の lblHAdj / lblHExcessive は、Excessive ON・判定21個以上で
			// dataSave保存された記録がある場合のみ出る
			if (await api.eval(() => g_stateObj.excessive !== 'ON')) await api.click('lnkExcessive', 500);
			await api.startAutoHit();
			try {
				await tourPlayAndResult(api, { pause: false });
			} finally {
				await api.stopAutoHit();
			}
			await tourHighScoreRevisit(api);
		},
	},
	// 9) Selfパターン取込ボタン (btnPtnSelf): 別キーモードのSelf保存パターンがある場合のみ表示される
	//    7i譜面でキー割り当てを変更してプレイし (dataSave有効時にローカルストレージへ保存)、
	//    タイトルへ戻って7key譜面のキーコンフィグで keyPattern:3 (7i) を選ぶと現れる
	{
		name: 'keyself',
		screens: ['title', 'option', 'keyConfig', 'loading', 'main', 'result'],
		dos: [SHORT, '|difData=7i,Self7i,3.5$7,Normal7,3.5|'].join('\n'),
		run: async api => {
			await api.require('title');
			await api.suppressGuides();
			await api.click('btnStart', 2000);
			await api.require('option');
			await api.click('btnKeyConfig', 800);
			await api.require('keyConfig', 4000);
			// 割り当てキーを変更してSelfパターンとして保存させる。
			// キーコンフィグ表示直後はキー割り当てが有効になるまで待ち時間 (30フレーム) があるため、
			// 待ち時間を過ぎてから押し、割り当てが実際に変わったことを確認する
			await api.sleep(600);
			let assigned = false;
			for (let i = 0; i < 3 && !assigned; i++) {
				await api.press('KeyQ', 81);
				assigned = await api.eval(() => document.getElementById('keycon0_0')?.textContent === 'Q');
				if (!assigned) await api.sleep(300);
			}
			if (!assigned) api.fails.push('キー割り当てを変更できませんでした');
			await tourPlayAndResult(api, { pause: false });
			await api.click('btnBack', 1000);
			await api.require('title', 5000);
			await api.click('btnStart', 2000);
			await api.require('option');
			await clickUntil(api, 'lnkDifficultyR', `g_keyObj.currentKey === '7'`, 4);
			await api.click('btnKeyConfig', 800);
			await api.require('keyConfig', 4000);
			await clickUntil(api, 'btnPtnChangeR', `g_keyObj.currentPtn === 2`, 6);
			await api.click('btnPtnSelf', 500);
		},
	},
	// 10) デバッグモード: ?debug=true (g_isDebug) のときだけ出るID (キーコンフィグの arrowChara*N* 等)
	{
		name: 'debug',
		screens: ['title', 'option', 'keyConfig'],
		query: '?debug=true',
		dos: SHORT,
		run: async api => {
			await api.require('title');
			await api.suppressGuides();
			await api.click('btnStart', 2000);
			await api.require('option');
			await api.click('btnKeyConfig', 800);
			await api.require('keyConfig', 4000);
			await api.sleep(500);
		},
	},
	// 12) スキン切替: skinType の $ 区切り候補が複数あるときだけ、タイトルに切替ボタン (btnSkinType) が出る
	//     $ 区切りは新しい対象でしか解釈されないため、rich には入れず単独シナリオにする
	//     古い対象 (g_skinTypeObj が無い) では、default$light が1つのスキンとして扱われてしまうため、
	//     スキップして観測IDを集計しない
	{
		name: 'skin',
		screens: ['title'],
		dos: '|skinType=default$light|',
		run: async api => {
			if (!(await api.require('title'))) {
				return;
			}
			if (await api.eval(() => typeof g_skinTypeObj === 'undefined')) {
				api.skip('対象が古く、skinTypeの$区切り候補に対応していません');
				return;
			}
			await api.suppressGuides();
			if (!(await api.has('btnSkinType'))) {
				api.fails.push('スキン切替ボタン(btnSkinType)が表示されませんでした');
			}
		},
	},
	// 11) iOS/iPadOS: ロード画面のPlayボタン (btnPlay) は g_isIos のときだけ出る
	{
		name: 'ios',
		screens: ['title', 'option', 'loading', 'main'],
		ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
		dos: SHORT,
		run: async api => {
			await api.require('title');
			await api.suppressGuides();
			await api.click('btnStart', 2000);
			await api.require('option');
			await api.click('btnPlay', 1500);
			if (await api.require('loadingIos', 10000)) {
				await api.sleep(500);
				await api.click('btnPlay', 1000);
				await api.sleep(1000);
			}
		},
	},
];

module.exports = { scenarios, closeGuide, openGuide, tourTitleSide, tourOption, tourDisplay, tourExSetting, tourKeyConfig, tourPlayAndResult, fullTour, SHORT };
