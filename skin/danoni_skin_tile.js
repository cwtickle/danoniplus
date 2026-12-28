'use strict';
/**
 * Dancing☆Onigiri スキンjsファイル (tile)
 *
 * 設定画面を「カード一覧＋下部詳細」のタイル型構成に組み替えるサンプルスキン。
 * - 設定 (Settings) / 表示 (Display) / 拡張設定 (Ex-Settings) を、同じ画面のグループとして切り替える
 * - 使えない設定 (譜面ヘッダーの xxxUse など) は、カード一覧から詰めて表示する
 * - カードには設定名と現在値を表示し、初期値と異なる設定は強調する
 * - ON/OFF型の設定は、カードのクリックで選択と同時に切り替わる (右上に ⇄ 表示。スライダー型・popup型は選択のみ)
 * - Displayプレビューでは、破線枠の要素を直接触ってON/OFFを切り替えられる
 * - 画面下部に、選択中の設定の変更ボタンと詳細ヘルプ (Displayはプレビュー) を表示する
 * - キー操作: 矢印キーでカードの切り替え、Tab でグループ切り替え
 *
 * 幅は最小500px以上で可変、高さは基本500pxでパラメータ変更可を前提とし、
 * 列数は幅から決め、高さが伸びた分はカード一覧と詳細領域に配分する。
 *
 * 設定画面 (option) を差し替えるため、タイトル画面・設定画面間の移動・キーコンフィグなどから戻る画面も、この画面になる。
 * 標準の設定画面 (settingsDisplay, exSetting) は、設定画面間の移動の順番からは外すが、openSettingPage で開くこともできる。
 *
 * 使い方: 譜面ヘッダーで |skinType=default,tile| を指定する。
 *         |skinType=$light$default,tile| のように $ 区切りで指定すると、タイトル画面で切り替えられる。
 *
 * カスタムイベントは、標準の設定画面 (option) とは分けて tileOption を使う。
 * 従来の option 向けに div 要素を指定するような処理が、この画面でエラーになるのを避けるため。
 * 派生スキンを作る場合は、このファイルで定義する拡張プロパティとして扱う。
 * スキンjsとカスタムjsの読み込み順は保証されないため、登録側でも ??= で用意してから push する。
 *   (g_customJsObj.tileOption ??= []).push(() => { ... });
 *   (g_skinJsObj.tileOption ??= []).push(() => { ... });
 */
(() => {
    // カスタムイベント用の拡張プロパティ (本体の g_customJsObj / g_skinJsObj には無いため、ここで定義する)
    g_customJsObj.tileOption ??= [];
    g_skinJsObj.tileOption ??= [];

    const PAGE = `tileOption`;
    let currentGroupName = `settings`;

    const tileOptionInit = divRoot => {
        const visibleGroups = getSettingGroups().filter(group => group.visible);
        const currentGroup = visibleGroups.find(group => group.name === currentGroupName) ?? visibleGroups[0];
        currentGroupName = currentGroup.name;
        // 標準画面の設定ショートカット (S: Shuffle など) は引き継がず、画面操作のものだけ残す
        // (タブを切り替えても裏で設定が変わってしまうため)
        const keepShortcutIds = new Set([`btnGuide`, `lnkDifficultyL`, `lnkDifficultyR`, `lnkDifficulty`, `btnKeymodeHelp`,
            `btnGraph`, `lnkDensityG`, `lnkSpeedG`, `lnkToolDifG`, `lnkHighScoreG`, `lnkMiniMapG`, `lnkDifInfo`,
            `lnkMiniMapRev`, `btnSave`, `lnkHighScore`, `btnBack`, `btnKeyConfig`, `btnPlay`, `btnSettingSummary`, ``]);
        g_shortcutObj[PAGE] = { ...Object.fromEntries(Object.entries(g_shortcutObj.option)
            .filter(([key, val]) => !key.includes(`Arrow`) && keepShortcutIds.has(val.id))),
            Tab: { id: `tileTab${visibleGroups[1]?.name ?? `settings`}` }, ShiftLeft_Tab: { id: `tileTabsettings` }, ShiftRight_Tab: { id: `tileTabsettings` } };
        g_btnPatterns[PAGE] = { Back: 0, KeyConfig: 0, Play: 0, Save: -10, SettingSummary: -10 };

        // 標準の部品を非表示の領域に作る (設定の値の保持・更新は、標準の部品が行う)
        const { host } = prepareSettingScreens(divRoot, PAGE, { hostId: `tileHost`, idPrefix: `tileStd` });

        const marginX = 20;
        const areaW = g_sWidth - marginX * 2;
        // 下部ボタン3種 (Back / KeyConfig / PLAY) は高さを半分にし、浮いた分をカード一覧へ回す
        // (600x500でカードが2行見える形にする。高さが伸びた分は、カード一覧と詳細領域に配分する)
        const detailH = 220 + Math.max(0, Math.floor((g_sHeight - 500) * 2 / 3));
        const detailY = g_sHeight - 50 - detailH;
        const cardsY = 88;
        const cardsH = Math.max(80, detailY - cardsY - 8);

        const main = createEmptySprite(divRoot, `tileMain`, { x: marginX, y: 0, w: areaW, h: g_sHeight });
        const detailArea = createEmptySprite(divRoot, `tileDetailArea`, { x: marginX, y: detailY, w: areaW, h: detailH, compact: true });

        // ヘッダー (楽曲情報は左、譜面選択とscoreDetail入口は右。譜面一覧・scoreDetail表示中はロックする)
        const lblMusicInfo = document.getElementById(`lblMusicInfo`);
        if (lblMusicInfo !== null) {
            Object.assign(lblMusicInfo.style, {
                left: wUnit(marginX), top: wUnit(14), width: wUnit(Math.max(120, areaW - 330)), textAlign: C_ALIGN_LEFT,
            });
            lblMusicInfo.textContent = getMusicInfoView();
        }
        createSettingHeader(divRoot, PAGE, {
            parent: main, idPrefix: `tile`, x: areaW - 276, y: 6, w: 240,
            lockTargets: [main, detailArea], scoreDetailX: g_sWidth - marginX - 30, scoreDetailY: 6,
        });

        // グループの切り替えタブ
        const tabW = 110;
        visibleGroups.forEach((group, i) => main.appendChild(
            createCss2Button(`tileTab${group.name}`, group.label, () => selectGroup(group), {
                x: i * (tabW + 6), y: 42, w: tabW, h: 26, siz: 13, groupName: PAGE,
            }, g_cssObj.button_Default)
        ));
        // 初期値と異なる設定の件数 (全グループ分)。タブやData Saveと重ならないよう、タブの下の行に置く
        const countLabel = createDivCss2Label(`tileNonDefaultCount`, ``,
            { x: 0, y: 70, w: areaW, h: 16, siz: 12, align: C_ALIGN_RIGHT });
        main.appendChild(countLabel);
        const updateCount = () => {
            const count = visibleGroups.flatMap(group => getSettingItems(group.page))
                .filter(({ name }) => getSettingHighlight(name, true).nonDefault).length;
            countLabel.textContent = count === 0 ? `` : `${g_lblNameObj.tileNonDefaultCount}: ${count}`;
            countLabel.style.color = g_headerObj.baseBrightFlg ? `#cc6600` : `#ffcc66`;
        };
        onSettingChange(null, updateCount);
        updateCount();

        // 下部の詳細 (選択中の設定の変更ボタンと詳細ヘルプ / Displayプレビュー)
        const detail = createSettingDetail(detailArea, { idPrefix: `tile`, host, page: PAGE, x: 0, y: 0, w: areaW, h: detailH, compact: true, toggleOnClick: true, toggleHint: true });

        let cards = null;
        const selectGroup = group => {
            currentGroupName = group.name;
            const groupIdx = visibleGroups.indexOf(group);
            const nextGroup = visibleGroups[(groupIdx + 1) % visibleGroups.length];
            const prevGroup = visibleGroups[(groupIdx + visibleGroups.length - 1) % visibleGroups.length];
            g_shortcutObj[PAGE].Tab = { id: `tileTab${nextGroup.name}` };
            g_shortcutObj[PAGE].ShiftLeft_Tab = { id: `tileTab${prevGroup.name}` };
            g_shortcutObj[PAGE].ShiftRight_Tab = { id: `tileTab${prevGroup.name}` };
            cards?.remove();
            visibleGroups.forEach(g => {
                const tab = document.getElementById(`tileTab${g.name}`);
                tab.classList.replace(g === group ? g_cssObj.button_Default : g_cssObj.button_Setting,
                    g === group ? g_cssObj.button_Setting : g_cssObj.button_Default);
            });
            cards = createSettingCards(main, getSettingItems(group.page), {
                id: `tileCards`, x: 0, y: cardsY, w: areaW, h: cardsH, cardH: 60, gap: 8,
                shortcutPage: PAGE, onSelect: name => detail.show(name), highlightNonDefault: true, toggleOnClick: true,
            });
            const first = cards.getSelected();
            if (first !== ``) {
                detail.show(first);
            } else {
                detail.clear();
            }
        };
        selectGroup(currentGroup);

        // ユーザカスタムイベント(初期)。標準の option とは分けて tileOption を呼ぶ
        safeExecuteCustomHooks(`g_skinJsObj.tileOption`, g_skinJsObj.tileOption);
        safeExecuteCustomHooks(`g_customJsObj.tileOption`, g_customJsObj.tileOption);

        // ボタン描画 (設定画面間の移動ボタンは、グループの切り替えがあるため使わない)
        commonSettingBtn();
        document.getElementById(`btnNextSetting`).style.display = C_DIS_NONE;
        // 下部ボタン3種は、タイル型でのみ高さを半分にする (文字も合わせて小さくする)
        [`btnBack`, `btnKeyConfig`, `btnPlay`].forEach(id => Object.assign(document.getElementById(id).style, {
            top: wUnit(g_sHeight - 50), height: wUnit(g_limitObj.btnHeight / 2),
            fontSize: wUnit(g_limitObj.btnSiz * 2 / 3),
        }));
        // 設定内容サマリの入口は詳細領域の右端に置く
        Object.assign(document.getElementById(`btnSettingSummary`).style,
            { left: wUnit(g_sWidth - 18), top: wUnit(detailY), height: wUnit(60) });
        // Data Save はタブの行の右端に置く
        const btnSave = document.getElementById(`btnSave`);
        Object.assign(btnSave.style, { left: wUnit(g_sWidth - marginX - 90), top: wUnit(44), width: wUnit(90) });

        setShortcutEvent(g_currentPage, () => true, { dfEvtFlg: true });
    };

    // 標準の設定画面 (option) を差し替える。Display, Ex-Settings はグループとして含めるため、設定画面間の移動からは外す
    registerSettingScreen(PAGE, tileOptionInit, { replace: `option` });
    [`settingsDisplay`, `exSetting`].forEach(name => {
        g_settings.settingWindows = g_settings.settingWindows.filter(func => func !== g_settingPages.get(name));
    });
})();
