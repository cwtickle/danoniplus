'use strict';
/**
 * Dancing☆Onigiri スキンjsファイル (sidemenu)
 *
 * 設定画面を「左: 設定の一覧 / 右: 選択中の設定とヘルプ」の構成に組み替えるサンプルスキン。
 * - 設定 (Settings) / 表示 (Display) / 拡張設定 (Ex-Settings) を、同じ画面のグループとして切り替える
 * - 使えない設定 (譜面ヘッダーの xxxUse など) は、一覧から詰めて表示する
 * - 画面上部の左側でグループを切り替える。右側は、選択中の設定の変更ボタンと、詳細ヘルプ (プレビューから直接変更可能)
 * - キー操作: ↑↓ で設定の切り替え、←→ で値の変更、Shift+←→ で大きく変更
 *
 * 設定画面 (option) を差し替えるため、タイトル画面・設定画面間の移動・キーコンフィグなどから戻る画面も、この画面になる。
 * 標準の設定画面 (settingsDisplay, exSetting) は、設定画面間の移動の順番からは外すが、openSettingPage で開くこともできる。
 *
 * 使い方: 譜面ヘッダーで |skinType=default,sidemenu| を指定する。
 *         |skinType=$light$default,sidemenu| のように $ 区切りで指定すると、タイトル画面で切り替えられる。
 *
 * カスタムイベントは、標準の設定画面 (option) とは分けて sidemenuOption を使う。
 * 従来の option 向けに div 要素を指定するような処理が、この画面でエラーになるのを避けるため。
 * 派生スキンを作る場合は、このファイルで定義する拡張プロパティとして扱う。
 * スキンjsとカスタムjsの読み込み順は保証されないため、登録側でも ??= で用意してから push する。
 *   (g_customJsObj.sidemenuOption ??= []).push(() => { ... });
 *   (g_skinJsObj.sidemenuOption ??= []).push(() => { ... });
 */
(() => {
    // カスタムイベント用の拡張プロパティ (本体の g_customJsObj / g_skinJsObj には無いため、ここで定義する)
    g_customJsObj.sidemenuOption ??= [];
    g_skinJsObj.sidemenuOption ??= [];

    const SIDE_W = 190;
    const PAGE = `sidemenuOption`;

    /** グループごとのカテゴリ境界 (一覧の区切り線を引く設定)。グループ自体は本体の getSettingGroups を使う */
    const groupBorders = { settings: [`adjustment`], display: [`d_stepzone`, `d_velocity`] };
    let currentGroupName = `settings`;

    const sidemenuOptionInit = divRoot => {

        // ショートカット (標準の option からカーソルキー系を除いたものを引き継ぎ、一覧のキー操作を加える)
        // 標準の部品がショートカットの表示を作るため、部品を作る前に用意する
        // displayWindowUse / exSettingWindowUse が false の画面は、タブごと出さない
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
            Tab: { id: `sidemenuTab${visibleGroups[1]?.name ?? `settings`}` }, ShiftLeft_Tab: { id: `sidemenuTabsettings` }, ShiftRight_Tab: { id: `sidemenuTabsettings` } };
        // ショートカット表示 (Back / KeyConfig / PLAY / Data Save) の対象ボタン
        g_btnPatterns[PAGE] = { Back: 0, KeyConfig: 0, Play: 0, Save: -10, SettingSummary: -10 };

        // 標準の部品を非表示の領域に作る (設定の値の保持・更新は、標準の部品が行う)
        const { host } = prepareSettingScreens(divRoot, PAGE, { hostId: `sidemenuHost`, idPrefix: `sidemenuStd` });

        const panelX = SIDE_W + 50;
        const panelW = g_sWidth - panelX - 15;
        const side = createEmptySprite(divRoot, `sidemenuSide`, { x: 30, y: 0, w: SIDE_W, h: g_sHeight });
        const panelH = g_sHeight - 140;
        const panel = createEmptySprite(divRoot, `sidemenuPanel`, { x: panelX, y: 40, w: panelW, h: panelH });

        // 画面上部の左側: グループの切り替え
        const tabW = (SIDE_W - 4) / visibleGroups.length;
        visibleGroups.forEach((group, i) => side.appendChild(
            createCss2Button(`sidemenuTab${group.name}`, group.label, () => selectGroup(group), {
                x: i * (tabW + 2), y: 10, w: tabW, h: 26, siz: 11, groupName: PAGE,
            }, g_cssObj.button_Default)
        ));

        // ヘッダー (楽曲情報・譜面選択・scoreDetail入口。譜面一覧・scoreDetail表示中は左右をロックする)
        createSettingHeader(divRoot, PAGE, {
            parent: side, idPrefix: `sidemenu`, x: 0, y: 44, w: SIDE_W,
            lockTargets: [side, panel], scoreDetailX: panelX + panelW - 30, scoreDetailY: 40,
        });

        // 右側の領域 (詳細ペイン部品)
        const detail = createSettingDetail(panel, { idPrefix: `sidemenu`, host, page: PAGE, x: 0, y: 0, w: panelW, h: panelH });
        const showItem = name => detail.show(name);
        const clearDetail = () => detail.clear();
        // キー操作の説明 (Backボタン等の下に常時表示する)
        const shortcutDesc = createDivCss2Label(`sidemenuShortcutDesc`, g_lblNameObj.sidemenuShortcutDesc,
            { x: 30, y: g_sHeight - 48, w: g_sWidth - 60, h: 18, align: C_ALIGN_LEFT,
                siz: getFontSize2(g_lblNameObj.sidemenuShortcutDesc, g_sWidth - 60, { maxSiz: 11, minSiz: 8 }) });
        Object.assign(shortcutDesc.style, { whiteSpace: `nowrap`, overflow: `hidden` });
        divRoot.appendChild(shortcutDesc);

        let list = null;
        const selectGroup = group => {
            currentGroupName = group.name;
            // Tab / Shift+Tab で、グループを前後に切り替える
            const groupIdx = visibleGroups.indexOf(group);
            const nextGroup = visibleGroups[(groupIdx + 1) % visibleGroups.length];
            const prevGroup = visibleGroups[(groupIdx + visibleGroups.length - 1) % visibleGroups.length];
            g_shortcutObj[PAGE].Tab = { id: `sidemenuTab${nextGroup.name}` };
            g_shortcutObj[PAGE].ShiftLeft_Tab = { id: `sidemenuTab${prevGroup.name}` };
            g_shortcutObj[PAGE].ShiftRight_Tab = { id: `sidemenuTab${prevGroup.name}` };
            list?.remove();
            visibleGroups.forEach(g => {
                const tab = document.getElementById(`sidemenuTab${g.name}`);
                tab.classList.replace(g === group ? g_cssObj.button_Default : g_cssObj.button_Setting,
                    g === group ? g_cssObj.button_Setting : g_cssObj.button_Default);
            });
            list = createSettingList(side, getSettingItems(group.page), {
                id: `sidemenuList`, x: 0, y: 86, w: SIDE_W, h: g_sHeight - 86 - 110, rowH: 30, siz: 14,
                shortcutPage: PAGE, onSelect: showItem, borders: groupBorders[group.name] ?? [], highlightNonDefault: true,
            });
            const first = list.getSelected();
            if (first !== ``) {
                showItem(first);
            } else {
                // 使える設定が無い場合は、前のグループの詳細表示を残さない
                clearDetail();
            }
        };
        selectGroup(currentGroup);

        // ユーザカスタムイベント(初期)。標準の option とは分けて sidemenuOption を呼ぶ
        safeExecuteCustomHooks(`g_skinJsObj.sidemenuOption`, g_skinJsObj.sidemenuOption);
        safeExecuteCustomHooks(`g_customJsObj.sidemenuOption`, g_customJsObj.sidemenuOption);

        // ボタン描画 (設定画面間の移動ボタンは、グループの切り替えがあるため使わない)
        commonSettingBtn();
        document.getElementById(`btnNextSetting`).style.display = C_DIS_NONE;
        // Data Save は「i」ボタンの左横に置く (BPM表示・Δv表示とは重ならない)
        const btnSave = document.getElementById(`btnSave`);
        const saveW = parseFloat(btnSave.style.width) || g_btnWidth(1 / 5);
        Object.assign(btnSave.style, { left: wUnit(panelX + panelW - 38 - saveW), top: wUnit(47) });

        setShortcutEvent(g_currentPage, () => true, { dfEvtFlg: true });
    };

    // 標準の設定画面 (option) を差し替える。Display, Ex-Settings はグループとして含めるため、設定画面間の移動からは外す
    registerSettingScreen(PAGE, sidemenuOptionInit, { replace: `option` });
    [`settingsDisplay`, `exSetting`].forEach(name => {
        g_settings.settingWindows = g_settings.settingWindows.filter(func => func !== g_settingPages.get(name));
    });
})();
