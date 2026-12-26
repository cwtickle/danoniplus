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

    /** 設定のグループ。items を省略した場合は、page に登録された設定をすべて並べる */
    const groups = [
        {
            name: `settings`, label: () => g_lblNameObj.settings, page: `option`,
            items: [`speed`, `motion`, `reverse`, `scroll`, `shuffle`, `autoPlay`, `gauge`, `adjustment`, `fadein`, `volume`],
            borders: [`adjustment`],
        },
        { name: `display`, label: () => g_lblNameObj.display, page: `settingsDisplay`, borders: [`d_stepzone`, `d_velocity`] },
        { name: `exSetting`, label: () => `EX`, page: `exSetting` },
    ];
    /** スライダーではなく、< > ボタンで値を変える設定 */
    const stepperItems = [];
    let currentGroup = groups[0];
    let currentItem = ``;

    /** 設定の表示名 (大文字小文字の違いを吸収して g_lblNameObj から探す) */
    const getLabel = name => {
        const baseName = name.endsWith(`Type`) ? name.slice(0, -4) : name;
        const key = Object.keys(g_lblNameObj).find(k => k.toLowerCase() === baseName.toLowerCase() || k.toLowerCase() === `d_${baseName.toLowerCase().replace(/^d_/, ``)}`);
        const label = g_lblNameObj[key] ?? name;
        return name.endsWith(`Type`) ? `${label} Type` : label;
    };

    const getItems = group => {
        let names = group.items ?? Object.values(g_settingDefs)
            .filter(def => def.page === group.page).map(def => def.name);
        // Display は Appearance から始め、表示・非表示の設定 (StepZone など) を後ろに回す
        if (group.name === `display`) {
            const idx = names.indexOf(`appearance`);
            if (idx > 0) {
                names = [...names.slice(idx), ...names.slice(0, idx)];
            }
        }
        return names.map(name => ({ name, label: getLabel(name) }));
    };

    /** 標準の設定画面の部品を、非表示の領域に作る (設定の値の保持・更新は、標準の部品が行う) */
    const buildStandardParts = (host, visibleGroups) => {
        // Display は、譜面を切り替えても作り直さないため、リング設定も先に作成しておく
        // (リングノートが無い譜面では無効化され、一覧からも詰めて表示される)
        // displayWindowUse / exSettingWindowUse が false の画面は、タブごと出さないため部品も作らない
        [[createOptionWindow, `option`],
            [host => createSettingsDisplayWindow(host, { createRingSettings: true }), `settingsDisplay`],
            [createExSettingWindow, `exSetting`]]
            .filter(([, page]) => visibleGroups.some(group => group.page === page))
            .forEach(([func, page], i) => {
            // 設定の定義には作成時の画面名が記録されるため、標準の画面名にしてから作る
            g_currentPage = page;
            func(host);
            g_currentPage = PAGE;
            // 各画面が同じID (optionsprite) で作るため、続けて作れるように別のIDへ変更する
            document.getElementById(`optionsprite`).id = `sidemenuStd${i}`;
        });
    };

    const sidemenuOptionInit = () => {
        clearWindow();
        pauseBGM();
        const divRoot = document.getElementById(`divRoot`);
        g_currentPage = PAGE;
        g_stateObj.filterKeys = ``;

        // 楽曲データの表示 (譜面切り替え時に標準の部品が更新するため必要)
        const musicText = getMusicInfoView();
        divRoot.appendChild(createDivCss2Label(`lblMusicInfo`, musicText,
            { ...g_lblPosObj.lblMusicInfo, siz: getFontSize2(musicText, g_btnWidth(3 / 4), { maxSiz: 12 }) }));

        // ショートカット (標準の option からカーソルキー系を除いたものを引き継ぎ、一覧のキー操作を加える)
        // 標準の部品がショートカットの表示を作るため、部品を作る前に用意する
        // displayWindowUse / exSettingWindowUse が false の場合は、その画面のタブを出さない
        // (本体は settingWindows から外すだけのため、ヘッダーの値をここで見る)
        const visibleGroups = groups.filter(group =>
            group.page === `option`
            || setBoolVal(g_rootObj[group.page === `settingsDisplay` ? `displayWindowUse` : `exSettingWindowUse`], true));
        if (!visibleGroups.includes(currentGroup)) {
            currentGroup = visibleGroups[0];
        }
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

        // 標準の部品 (透明にして操作不可にする)。display:none にはしない (ショートカットキーからの操作を妨げないため)
        const host = createEmptySprite(divRoot, `sidemenuHost`, { x: 0, y: 0, w: g_sWidth, h: g_sHeight });
        Object.assign(host.style, { opacity: 0, pointerEvents: C_DIS_NONE });
        buildStandardParts(host, visibleGroups);

        const panelX = SIDE_W + 50;
        const panelW = g_sWidth - panelX - 15;
        const side = createEmptySprite(divRoot, `sidemenuSide`, { x: 30, y: 0, w: SIDE_W, h: g_sHeight });
        const panelH = g_sHeight - 140;
        const panel = createEmptySprite(divRoot, `sidemenuPanel`, { x: panelX, y: 40, w: panelW, h: panelH });

        // 画面上部の左側: グループの切り替え
        const tabW = (SIDE_W - 4) / visibleGroups.length;
        visibleGroups.forEach((group, i) => side.appendChild(
            createCss2Button(`sidemenuTab${group.name}`, group.label(), () => selectGroup(group), {
                x: i * (tabW + 2), y: 10, w: tabW, h: 26, siz: 11, groupName: PAGE,
            }, g_cssObj.button_Default)
        ));

        // 譜面選択 (標準の譜面選択ボタンを操作する。譜面数が多い場合は、譜面選択画面が右側の領域に開く)
        const lnkDifficulty = document.getElementById(`lnkDifficulty`);
        const clickStd = id => () => document.getElementById(id).click();
        multiAppend(side,
            createCss2Button(`sidemenuDifPrev`, `<`, clickStd(`lnkDifficultyL`), { x: 0, y: 44, w: 26, h: 32, siz: 16, groupName: PAGE }, g_cssObj.button_Default),
            createCss2Button(`sidemenuDif`, ``, clickStd(`lnkDifficulty`), {
                x: 28, y: 44, w: SIDE_W - 86, h: 32, siz: 13, groupName: PAGE, cxtFunc: clickStd(`lnkDifficultyL`),
            }, g_cssObj.button_Default),
            createCss2Button(`sidemenuDifNext`, `>`, clickStd(`lnkDifficultyR`), { x: SIDE_W - 56, y: 44, w: 26, h: 32, siz: 16, groupName: PAGE }, g_cssObj.button_Default),
        );
        // キーモードヘルプ (「?」ボタン) は非表示の標準部品側に残るため、譜面選択の右横へ移して押せるようにする
        // 表示・非表示は標準側 (setDifficulty) が切り替える
        const btnKeymodeHelp = document.getElementById(`btnKeymodeHelp`);
        if (btnKeymodeHelp !== null) {
            Object.assign(btnKeymodeHelp.style, {
                left: wUnit(SIDE_W - 28), top: wUnit(44), width: wUnit(28), height: wUnit(32),
            });
            side.appendChild(btnKeymodeHelp);
        }
        // 譜面選択のショートカット表示は非表示の標準部品側に作られるため、譜面選択ボタンの両端へ移す
        // 譜面一覧 (L) を使う場合は L) だけ、使わない場合は D) だけを表示する
        const scDif = document.getElementById(g_headerObj.difSelectorUse ? `scDifficultyList` : `scDifficulty`);
        if (scDif !== null) {
            Object.assign(scDif.style, { left: wUnit(0), top: wUnit(44), width: wUnit(26) });
            side.appendChild(scDif);
        }
        // 譜面名は括弧の前で折り返し、幅に合わせて文字を縮小する
        const updateDif = () => {
            const dif = document.getElementById(`sidemenuDif`);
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
                fontSize: wUnit(getFontSize2(lines.join(`<br>`), SIDE_W - 94, { maxSiz: 13, minSiz: 7 })),
            });
        };
        updateDif();
        // 譜面名の更新を、標準のボタンの表示から追従する
        const difObserver = new MutationObserver(updateDif);
        difObserver.observe(lnkDifficulty, { childList: true, characterData: true, subtree: true });
        g_settingCleanups.push(() => difObserver.disconnect());
        // 譜面一覧は scoreDetail と同じく画面中央に置く
        // 譜面一覧・scoreDetail が開いている間は左右とも半透明にして操作不可にする
        // (iボタンとData Saveは領域の外に置くため押せる)
        const difX = (g_sWidth - 445) / 2;
        setDifSelectorArea(divRoot, {
            cover: { ...g_windowObj.difCover, x: difX, y: g_windowObj.difCover.y + 30 },
            list: { ...g_windowObj.difList, x: difX + 165, y: g_windowObj.difList.y + 30 },
        });
        const updateSidemenuLock = () => {
            const sd = document.getElementById(`scoreDetail`);
            const v = document.getElementById(`difList`) !== null
                || (sd !== null && sd.style.visibility !== `hidden`);
            [side, panel].forEach(el => {
                el.style.opacity = v ? 0.4 : 1;
                el.classList.toggle(`sidemenuLocked`, v);
            });
        };
        const lockObserver = new MutationObserver(updateSidemenuLock);
        lockObserver.observe(divRoot, { childList: true });
        g_settingCleanups.push(() => lockObserver.disconnect());

        // 右側の領域
        const heading = createDivCss2Label(`sidemenuHeading`, ``, { x: 0, y: 0, w: panelW - 40, h: 30, siz: 18, align: C_ALIGN_LEFT });
        const pickerArea = createEmptySprite(panel, `sidemenuPickerArea`, { x: 0, y: 36, w: panelW, h: 90 });
        const helpArea = createEmptySprite(panel, `sidemenuHelpArea`, { x: 0, y: 90, w: panelW, h: panelH - 90 });
        panel.appendChild(heading);
        // キー操作の説明 (Backボタン等の下に常時表示する)
        const shortcutDesc = createDivCss2Label(`sidemenuShortcutDesc`, g_lblNameObj.sidemenuShortcutDesc,
            { x: 30, y: g_sHeight - 48, w: g_sWidth - 60, h: 18, align: C_ALIGN_LEFT,
                siz: getFontSize2(g_lblNameObj.sidemenuShortcutDesc, g_sWidth - 60, { maxSiz: 11, minSiz: 8 }) });
        Object.assign(shortcutDesc.style, { whiteSpace: `nowrap`, overflow: `hidden` });
        divRoot.appendChild(shortcutDesc);

        // 譜面明細: 入口 (i ボタン) を右上へ、明細は一覧・右側より前面へ
        const btnGraph = document.getElementById(`btnGraph`);
        if (btnGraph !== null) {
            [`btnGraph`, `btnGraphB`].forEach(id => {
                const btn = document.getElementById(id);
                Object.assign(btn.style, { left: wUnit(panelX + panelW - 30), top: wUnit(40) });
                divRoot.appendChild(btn);
            });
            const sd = document.getElementById(`scoreDetail`);
            const sdObserver = new MutationObserver(updateSidemenuLock);
            sdObserver.observe(sd, { attributes: true, attributeFilter: [`style`] });
            g_settingCleanups.push(() => sdObserver.disconnect());
            sd.style.left = wUnit((g_sWidth - 460) / 2);
            divRoot.appendChild(sd);
        }

        // ゲージ詳細・Excessive (Gauge を選んだときだけ表示。表の幅は設定ボタンに合わせる)
        const gaugeParts = [`lblGauge2`, `lblExcessive`, `lnkExcessive`].map(id => document.getElementById(id));
        gaugeParts.forEach(el => panel.appendChild(el));
        Object.assign(gaugeParts[0].style, { left: wUnit(0), top: wUnit(90), width: wUnit(panelW) });
        [gaugeParts[1], gaugeParts[2]].forEach(el => Object.assign(el.style, { left: wUnit(0), top: wUnit(150) }));

        // 判定範囲詳細 (JudgRange を選んだときだけ表示)
        const judgRangePart = document.getElementById(`lblJudgRangeView`);
        if (judgRangePart !== null) {
            panel.appendChild(judgRangePart);
            Object.assign(judgRangePart.style, { left: wUnit(0), top: wUnit(90), width: wUnit(panelW), fontSize: wUnit(Math.min(12, 12 * panelW / 405)) });
        }

        // 曲中変更 (Speed を選んだときだけ表示。タッチでも切り替えられるようにする)
        const speedChangeParts = [`lblSpeedChange`, `btnSpeedChange`].map(id => document.getElementById(id)).filter(el => el !== null);
        speedChangeParts.forEach(el => panel.appendChild(el));
        if (speedChangeParts.length === 2) {
            Object.assign(speedChangeParts[0].style, { left: wUnit(0), top: wUnit(86), width: wUnit(80) });
            Object.assign(speedChangeParts[1].style, { left: wUnit(84), top: wUnit(84), width: wUnit(50) });
        }

        let picker = null;
        let previewCleanup = null;
        // Displayプレビューを詳細ヘルプの代わりに表示する設定 (Opacity, HitPosition, StepZone〜Score)
        const previewItems = [`opacity`, `hitPosition`, `d_stepzone`, `d_judgment`, `d_lifegauge`, `d_score`, `d_musicinfo`];
        // 右側の詳細表示を空にする (使える設定が無いグループへ切り替えたとき用)
        const clearDetail = () => {
            currentItem = ``;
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
                    host.appendChild(el);
                    el.style.visibility = `hidden`;
                }
            });
        };
        const showItem = name => {
            currentItem = name;
            // 付随設定のショートカットは、対応する設定の詳細を表示中だけ有効にする
            if (name === `gauge`) { g_shortcutObj[PAGE].KeyE = { id: `lnkExcessive` }; } else { delete g_shortcutObj[PAGE].KeyE; }
            if (name === `speed`) { g_shortcutObj[PAGE].KeyY = { id: `btnSpeedChange` }; } else { delete g_shortcutObj[PAGE].KeyY; }
            picker?.remove();
            picker = null;
            previewCleanup?.();
            previewCleanup = null;
            closeHelpPane();
            heading.textContent = getLabel(name);
            // 値の幅が大きい設定は、< > のボタンで変更する (スライダーは、そのままでは細かい値を選びにくいため)
            const pattern = stepperItems.includes(name) ? `stepper` : undefined;
            picker = createSettingPicker(pickerArea, name, { id: `sidemenuPk`, x: 0, y: 0, w: panelW, h: 44, pattern });
            const gaugeFlg = name === `gauge`;
            // Appearance の範囲スライダーとロックボタンは、選択中だけ右側の領域へ移して表示する
            // (範囲指定のモード以外では、標準画面と同様にスライダーとロックボタンを出さない)
            const appearanceFlg = name === `appearance`;
            const rangeFlg = appearanceFlg && g_appearanceRanges.includes(g_stateObj.appearance);
            const appearanceParts = {
                lblAppearancePos: { left: 0, top: 104, width: panelW - 50, visible: appearanceFlg },
                lblAppearanceBar: { left: 0, top: 84, width: panelW - 50, visible: rangeFlg },
                lnkLockBtn: { left: panelW - 44, top: 84, width: 40, visible: rangeFlg },
            };
            Object.entries(appearanceParts).forEach(([id, pos]) => {
                const el = document.getElementById(id);
                if (el === null) {
                    return;
                }
                (appearanceFlg ? panel : host).appendChild(el);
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
            const helpY = appearanceFlg ? 132 : gaugeFlg ? 180 : judgRangeFlg ? 166 : speedChangeFlg ? 116 : 90;
            helpArea.style.top = wUnit(helpY);
            const key = name;
            if (previewItems.includes(name)) {
                // Opacity・HitPosition・StepZone〜Score は、詳細ヘルプの領域にDisplayプレビューを表示する
                // (設定変更に合わせて再描画され、判定キャラクタなどはドラッグで位置調整できる)
                const desc = createDivCss2Label(`sidemenuPreviewDesc`, `${g_msgObj[key] ?? ``}`.split(`\n`)[0],
                    { x: 0, y: 0, w: panelW - 84, h: 24, siz: 12, align: C_ALIGN_LEFT });
                Object.assign(desc.style, { whiteSpace: `nowrap`, overflow: `hidden`, textOverflow: `ellipsis`, pointerEvents: C_DIS_AUTO });
                // 1行に収まらない説明は、マウスオーバーで全文を表示する
                desc.title = `${g_msgObj[key] ?? ``}`;
                helpArea.appendChild(desc);
                const preview = createDisplayPreview(helpArea,
                    { x: 0, y: 24, w: panelW, h: panelH - helpY - 24 });
                // ドラッグで調整した位置を初期状態に戻す (標準画面のResetボタンと同じ処理)
                const resetBtn = createCss2Button(`sidemenuPreviewReset`, `Reset`, () => {
                    if (resetDisplayPreviewPositions()) {
                        preview.refresh();
                    }
                }, { x: panelW - 80, y: 2, w: 80, h: 20, siz: 11, groupName: PAGE }, g_cssObj.button_Reset);
                helpArea.appendChild(resetBtn);
                previewCleanup = () => {
                    preview.remove();
                    desc.remove();
                    g_handler.removeByContainer(resetBtn);
                    resetBtn.remove();
                };
                return;
            }
            // Gauge は表と Excessive の下に、Excessive の説明も含めて表示する
            const msg = gaugeFlg ? `${g_msgObj.gauge}\n\n[Excessive] ${g_msgObj.excessive}` : g_msgObj[key];
            // プレビューがある場合は概要と現在値の説明だけを表示し、プレビュー・Canvas側を大きく見せる
            openHelpPane(helpArea, msg, key, { x: 0, y: 0, w: panelW, h: panelH - helpY, chips: false, previewRate: 0.68, summary: `current` });
        };

        let list = null;
        const selectGroup = group => {
            currentGroup = group;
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
            list = createSettingList(side, getItems(group), {
                id: `sidemenuList`, x: 0, y: 86, w: SIDE_W, h: g_sHeight - 86 - 110, rowH: 30, siz: 14,
                shortcutPage: PAGE, onSelect: showItem, borders: group.borders ?? [], highlightNonDefault: true,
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
        document.oncontextmenu = () => true;
        g_initialFlg = true;
    };

    // 標準の設定画面 (option) を差し替える。Display, Ex-Settings はグループとして含めるため、設定画面間の移動からは外す
    registerSettingScreen(PAGE, sidemenuOptionInit, { replace: `option` });
    [`settingsDisplay`, `exSetting`].forEach(name => {
        g_settings.settingWindows = g_settings.settingWindows.filter(func => func !== g_settingPages.get(name));
    });
})();
