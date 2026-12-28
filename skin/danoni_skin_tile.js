'use strict';
/**
 * Dancing☆Onigiri スキンjsファイル (tile)
 *
 * 設定画面を「カード一覧＋下部詳細」のタイル型構成に組み替えるサンプルスキン。
 * - 設定 (Settings) / 表示 (Display) / 拡張設定 (Ex-Settings) を、同じ画面のグループとして切り替える
 * - 使えない設定 (譜面ヘッダーの xxxUse など) は、カード一覧から詰めて表示する
 * - カードには設定名と現在値を表示し、初期値と異なる設定は強調する
 * - ON/OFF型の設定は、カードのクリックで選択と同時に切り替わる (右上に ⇄ 表示。スライダー型・popup型は選択のみ)
 * - カード一覧は2段で行方向に並べ (1段目に1,2,3…、2段目に続き)、見える範囲を超える分は右方向へスクロールする。
 *   選択中のカードと反対の段に、その設定の選択肢をチップで表示する
 *   (チップ帯の右端の段切り替えボタンで、タッチだけでも反対段のカードへ選択を移せる)
 *   (スライダー型はチップの代わりに横長のスライダーを表示する)
 * - 選択肢のチップ帯は、初期表示とグループ切り替え直後は閉じた状態で、2段ともカードが見える。
 *   別のカードを選ぶか選択中のカードをもう一度押すと開き、選択中のカードの再押し・帯の「✕ 閉じる」・Oキーで閉じられる。
 *   ON/OFF型のカードはクリックで値を切り替えるため、開いているときの再押しでは閉じない (閉じるのは帯のボタンかOキー)
 * - Setting Summary の開閉ボタンは「初期値と異なる設定」の件数の横に置き、開いたときはカード2段の上にオーバーラップして表示する
 * - Displayプレビューでは、破線枠の要素を直接触ってON/OFFを切り替えられる
 * - 画面下部に、選択中の設定の詳細ヘルプ (Displayはプレビュー) を表示する
 * - キー操作: ↑↓で段の移動、←→で列の移動 (設定によらず項目移動に統一)、, / . で選択中の設定の値を切り替え
 *   (Shift+, / Shift+. で大きく変更)、Oで選択肢の開閉、Tab でグループ切り替え
 *
 * 幅は最小500px以上で可変、高さは基本500pxでパラメータ変更可を前提とする。
 * カード幅は固定し、広い幅では見える列数が増える。全体の幅には上限があり、それより広い場合は中央に寄せる。
 * 高さが伸びた分はカード一覧と詳細領域に配分する。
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
            Tab: { id: `tileTab${visibleGroups[1]?.name ?? `settings`}` }, ShiftLeft_Tab: { id: `tileTabsettings` }, ShiftRight_Tab: { id: `tileTabsettings` },
            KeyO: { id: `tileBandToggle` } };
        g_btnPatterns[PAGE] = { Back: 0, KeyConfig: 0, Play: 0, Save: -10, SettingSummary: -10 };

        // 標準の部品を非表示の領域に作る (設定の値の保持・更新は、標準の部品が行う)
        const { host } = prepareSettingScreens(divRoot, PAGE, { hostId: `tileHost`, idPrefix: `tileStd` });

        // 全体の幅には上限を設け、それより広い場合は中央に寄せる
        // (カードや詳細がウィンドウ幅に合わせて際限なく広がるのを避ける)
        const areaW = Math.min(g_sWidth - 40, 760);
        const marginX = (g_sWidth - areaW) / 2;
        // 下部ボタン3種 (Back / KeyConfig / PLAY) は高さを半分にし、浮いた分をカード一覧へ回す
        // (600x500でカードが2行見える形にする。高さが伸びた分は、カード一覧と詳細領域に配分する)
        const detailH = 220 + Math.max(0, Math.floor((g_sHeight - 500) * 2 / 3));
        const detailY = g_sHeight - 50 - detailH;
        const cardsY = 88;
        const cardsH = Math.max(80, detailY - cardsY - 8);
        // カードは2段で横スクロールする。段の高さは、スクロールバーの分を引いて2等分する
        const cardH = Math.floor((cardsH - 8 - 14) / 2);

        const main = createEmptySprite(divRoot, `tileMain`, { x: marginX, y: 0, w: areaW, h: g_sHeight });
        const detailArea = createEmptySprite(divRoot, `tileDetailArea`, { x: marginX, y: detailY, w: areaW, h: detailH, compact: true });

        // ヘッダー (楽曲情報は左、譜面選択とscoreDetail入口は右。譜面一覧・scoreDetail表示中はロックする)
        const lblMusicInfo = document.getElementById(`lblMusicInfo`);
        if (lblMusicInfo !== null) {
            Object.assign(lblMusicInfo.style, {
                left: wUnit(marginX), top: wUnit(4), width: wUnit(Math.max(120, areaW - 330)), height: wUnit(16),
                textAlign: C_ALIGN_LEFT,
            });
            lblMusicInfo.textContent = getMusicInfoView();
        }
        // Δv表示は標準では右上 (画面右端) に置かれるが、タイル型では全体幅の上限の外に出て
        // scoreDetail入口と重なって見切れるため、左端の楽曲情報 (BPM) の下へ移す
        const lblBaseSpd = document.getElementById(`lblBaseSpd`);
        if (lblBaseSpd !== null) {
            Object.assign(lblBaseSpd.style, {
                left: wUnit(marginX), top: wUnit(23), width: wUnit(100), height: wUnit(16), textAlign: C_ALIGN_LEFT,
            });
        }
        createSettingHeader(divRoot, PAGE, {
            parent: main, idPrefix: `tile`, x: areaW - 276, y: 6, w: 240,
            lockTargets: [main, detailArea], scoreDetailX: marginX + areaW - 30, scoreDetailY: 6,
        });

        // グループの切り替えタブ
        const tabW = 110;
        visibleGroups.forEach((group, i) => main.appendChild(
            createCss2Button(`tileTab${group.name}`, group.label, () => selectGroup(group), {
                x: i * (tabW + 6), y: 42, w: tabW, h: 26, siz: 13, groupName: PAGE,
            }, g_cssObj.button_Default)
        ));
        // 初期値と異なる設定の件数 (全グループ分)。タブやData Saveと重ならないよう、タブの下の行に置く
        // 右端には Setting Summary の開閉ボタンを置くため、その分だけ幅を空ける
        const countLabel = createDivCss2Label(`tileNonDefaultCount`, ``,
            { x: 0, y: 70, w: areaW - 88, h: 16, siz: 12, align: C_ALIGN_RIGHT });
        main.appendChild(countLabel);
        // キー操作の案内 (件数表示と同じ行の左側。キーボードだけでも値を変更できることが分かるように)
        // 最小500px幅でも省略されず全文が見えるよう、文言は短くし、件数表示とSummaryボタンの分だけ幅を空ける
        const shortcutDesc = createDivCss2Label(`tileShortcutDesc`, g_lblNameObj.tileShortcutDesc,
            { x: 0, y: 70, w: Math.max(120, areaW - 218), h: 16, siz: 10.5, align: C_ALIGN_LEFT });
        shortcutDesc.style.opacity = `0.75`;
        Object.assign(shortcutDesc.style, { overflow: `visible`, whiteSpace: `nowrap` });
        main.appendChild(shortcutDesc);
        const updateCount = () => {
            const count = visibleGroups.flatMap(group => getSettingItems(group.page))
                .filter(({ name }) => getSettingHighlight(name, true).nonDefault).length;
            countLabel.textContent = count === 0 ? `` : `${g_lblNameObj.tileNonDefaultCount}: ${count}`;
            countLabel.style.color = g_headerObj.baseBrightFlg ? `#cc6600` : `#ffcc66`;
        };
        onSettingChange(null, updateCount);
        updateCount();

        // 下部の詳細 (選択中の設定の詳細ヘルプ / Displayプレビュー。選択肢はカードの反対段のチップで出すため、pickerは表示しない)
        const detail = createSettingDetail(detailArea, { idPrefix: `tile`, host, page: PAGE, x: 0, y: 0, w: areaW, h: detailH, compact: true, toggleOnClick: true, toggleHint: true, showPicker: false, helpPreviewSide: true });

        // 選択肢のチップ帯 (選択中のカードと反対の段に重ねて表示する)
        // 右端に段切り替えボタンと閉じるボタンを常時置き、タッチだけでも反対段のカードへ選択を移したり、
        // 帯を閉じて2段ともカードを見たりできるようにする (チップ帯が反対段を覆うため)
        // 閉じている間は段切り替えボタンも帯と一緒に隠れる (2段とも直接押せるため不要)
        const chipBand = createEmptySprite(main, `tileChipBand`, { x: 0, y: cardsY + cardH + 8, w: areaW, h: cardH, compact: true });
        Object.assign(chipBand.style, {
            background: g_headerObj.baseBrightFlg ? `#f4f4f4` : `#101028`,
            borderRadius: `8px`, zIndex: `5`, overflowY: C_DIS_AUTO, overflowX: `hidden`, pointerEvents: C_DIS_AUTO,
        });
        let cards = null;
        let currentRow = 0;
        // 選択肢帯の開閉 (初期表示とグループ切り替え直後は閉じた状態で、2段ともカードが見える。
        // 別のカードの選択で開く。ON/OFF型は再押しで閉じられないため、閉じた状態から始める)
        let bandOpen = false;
        let markedCard = null;
        const rowSwitchW = 72;
        const bandCloseW = 64;
        const rowSwitchBtn = createCss2Button(`tileRowSwitch`, g_lblNameObj.tileRowSwitchDown, () => {
            if (cards === null) {
                return;
            }
            // 同じ列の反対段へ移る (端の列で反対段にカードが無い場合は、その段の最後のカードへ移る)
            cards.moveRow(currentRow === 0 ? 1 : -1);
        }, {
            x: areaW - bandCloseW - rowSwitchW - 12, y: 4, w: rowSwitchW, h: Math.max(24, cardH - 8), siz: 12, groupName: PAGE,
        }, g_cssObj.button_Default);
        chipBand.appendChild(rowSwitchBtn);
        const bandCloseBtn = createCss2Button(`tileBandClose`, g_lblNameObj.tileBandClose, () => setBandOpen(false), {
            x: areaW - bandCloseW - 4, y: 4, w: bandCloseW, h: Math.max(24, cardH - 8), siz: 12, groupName: PAGE,
        }, g_cssObj.button_Default);
        chipBand.appendChild(bandCloseBtn);
        // ON/OFF型かどうか (カード一覧部品の切り替え判定と同じ)
        const isToggleName = name => {
            const def = g_settingDefs[name];
            return def !== undefined && (def.pattern === undefined || def.pattern === `toggle`)
                && (def.list?.() ?? g_settings[`${name}s`] ?? []).length === 2;
        };
        // 開閉の表示反映 (帯の表示・非表示と、選択中カードの印・title)
        const applyBandMark = () => {
            chipBand.style.display = bandOpen ? `` : C_DIS_NONE;
            if (markedCard !== null) {
                markedCard.style.outline = ``;
                markedCard = null;
            }
            const selected = cards?.getSelected() ?? ``;
            const card = selected === `` ? null : document.getElementById(`tileCardsCard${selected}`);
            if (card !== null) {
                markedCard = card;
                if (!bandOpen) {
                    // 閉じている間は破線の枠で示す (もう一度押すと開くことが分かるように)
                    card.style.outline = `2px dashed currentColor`;
                    card.style.outlineOffset = `-4px`;
                }
                if (!isToggleName(selected)) {
                    card.title = bandOpen ? g_lblNameObj.tileBandCloseHint : g_lblNameObj.tileBandOpenHint;
                }
            }
        };
        const setBandOpen = open => {
            bandOpen = open;
            applyBandMark();
        };
        // Oキーで開閉する (ショートカットは非表示ボタンのクリックに割り当てる)
        main.appendChild(createCss2Button(`tileBandToggle`, ``, () => setBandOpen(!bandOpen),
            { x: 0, y: 0, w: 0, h: 0, groupName: PAGE }));
        let chipPicker = null;
        let chipName = ``;
        const showChips = name => {
            if (name === chipName && chipPicker !== null) {
                chipPicker.update();
                return;
            }
            chipName = name;
            chipPicker?.remove();
            chipPicker = null;
            if (name === ``) {
                return;
            }
            const def = g_settingDefs[name];
            const list = def?.list?.() ?? g_settings[`${name}s`] ?? [];
            const sliderFlg = def?.pattern !== undefined ? def.pattern === `slider` : list.length > 12;
            // 選択肢の幅は全体の幅に合わせる (全体の幅自体に上限があるため、横長画面ではチップが1行に多く並ぶ。
            // 段切り替え・閉じるボタンの分は引く。スライダーも同じ幅にそろえる)
            const chipW = areaW - 16 - rowSwitchW - bandCloseW - 8;
            chipPicker = createSettingPicker(chipBand, name, sliderFlg
                ? { id: `tileChipPk`, pattern: `slider`, x: 8, y: Math.max(0, (cardH - 44) / 2), w: chipW, maxW: chipW, h: 44 }
                : { id: `tileChipPk`, pattern: `chips`, x: 8, y: 3, w: chipW, maxW: chipW, h: 24, siz: 13 });
        };
        // チップ帯は、選択中のカードと反対の段に置く (再配置で段が変わった場合も追従する)
        // 段切り替えボタンの表示も、移る先の段に合わせる
        const placeChipBand = info => {
            currentRow = info.row;
            chipBand.style.top = wUnit(cardsY + (info.row === 0 ? cardH + 8 : 0));
            rowSwitchBtn.textContent = info.row === 0 ? g_lblNameObj.tileRowSwitchDown : g_lblNameObj.tileRowSwitchUp;
            applyBandMark();
        };

        const selectGroup = group => {
            currentGroupName = group.name;
            const groupIdx = visibleGroups.indexOf(group);
            const nextGroup = visibleGroups[(groupIdx + 1) % visibleGroups.length];
            const prevGroup = visibleGroups[(groupIdx + visibleGroups.length - 1) % visibleGroups.length];
            g_shortcutObj[PAGE].Tab = { id: `tileTab${nextGroup.name}` };
            g_shortcutObj[PAGE].ShiftLeft_Tab = { id: `tileTab${prevGroup.name}` };
            g_shortcutObj[PAGE].ShiftRight_Tab = { id: `tileTab${prevGroup.name}` };
            // グループ切り替え直後も、全体の設定が見えるよう閉じた状態にする
            bandOpen = false;
            cards?.remove();
            visibleGroups.forEach(g => {
                const tab = document.getElementById(`tileTab${g.name}`);
                tab.classList.replace(g === group ? g_cssObj.button_Default : g_cssObj.button_Setting,
                    g === group ? g_cssObj.button_Setting : g_cssObj.button_Default);
            });
            cards = createSettingCards(main, getSettingItems(group.page), {
                // 並びは行方向 (1段目に1,2,3…、2段目に続き) にし、見える範囲を超える分は右へスクロールする
                id: `tileCards`, x: 0, y: cardsY, w: areaW, h: cardsH, cardH, gap: 8, rows: 2, rowMajor: true,
                // カード幅は固定し、広い幅では見える列数が増える形にする (最小500px幅では従来どおり幅に合わせる)
                cardW: g_sWidth <= 500 ? undefined : 128,
                // ←→は設定によらず列の移動に統一し、値の調整は , / . キーに寄せる
                shortcutPage: PAGE, highlightNonDefault: true, toggleOnClick: true, valueKeys: true, sliderArrowValue: false,
                // 別のカードを選んだら選択肢帯を開く (閉じた状態からでも選択肢が見えるように)
                onSelect: (name, info) => { bandOpen = true; detail.show(name); showChips(name); placeChipBand(info); },
                // 選択中のカードをもう一度押したら開閉する。ON/OFF型は値の切り替えが主のため、
                // 開いているときは閉じず、閉じているときだけ開く (閉じるのは帯のボタンかOキー)
                onReselect: name => setBandOpen(isToggleName(name) ? true : !bandOpen),
                onRefresh: placeChipBand,
            });
            main.appendChild(chipBand);
            // カード一覧の生成時の初期選択でも onSelect が呼ばれるため、ここで閉じた状態に戻す
            bandOpen = false;
            applyBandMark();
            const first = cards.getSelected();
            if (first !== ``) {
                detail.show(first);
                showChips(first);
                placeChipBand(cards.getSelectedInfo());
            } else {
                detail.clear();
                showChips(``);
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
        // Setting Summary の開閉ボタンは「初期値と異なる設定」の件数の横 (同じ行の右端) に置く
        const btnSummary = document.getElementById(`btnSettingSummary`);
        Object.assign(btnSummary.style, {
            left: wUnit(marginX + areaW - 80), top: wUnit(66), width: wUnit(80), height: wUnit(18),
            fontSize: wUnit(12), paddingLeft: wUnit(20), boxSizing: `border-box`,
        });
        if (btnSummary.childNodes[0]?.nodeType === Node.TEXT_NODE) {
            btnSummary.childNodes[0].textContent = `Summary`;
        }
        btnSummary.title = g_lblNameObj.settingSummary;
        // Setting Summary 自体は、開いたときにカード2段の上にオーバーラップして表示する
        // (詳細領域は押し下げない。閉じればカードがそのまま見える。選択肢帯より上に置く)
        const summarySprite = document.getElementById(`settingSumSprite`);
        if (summarySprite !== null) {
            Object.assign(summarySprite.style, {
                left: wUnit(marginX), top: wUnit(cardsY), width: wUnit(areaW), height: wUnit(cardsH), zIndex: `6`,
            });
            // 中身の幅もカード一覧の幅に合わせる (狭い幅ではみ出して横スクロールになるのを避ける)
            const summaryEnv = document.getElementById(`lblSummaryEnvironment`);
            if (summaryEnv !== null) {
                summaryEnv.style.width = wUnit(Math.max(80, areaW - 160));
            }
            [`lblSummaryDifInfo`, `lblSummaryPlaystyleInfo`, `lblSummaryDisplayInfo`, `lblSummaryDisplay2Info`]
                .forEach(id => {
                    const label = document.getElementById(id);
                    if (label !== null) {
                        label.style.width = wUnit(Math.max(80, areaW - 80));
                    }
                });
        }
        // Data Save はタブの行の右端に置く
        const btnSave = document.getElementById(`btnSave`);
        Object.assign(btnSave.style, { left: wUnit(marginX + areaW - 90), top: wUnit(44), width: wUnit(90) });

        setShortcutEvent(g_currentPage, () => true, { dfEvtFlg: true });
        // ショートカット表示 (scSettingSummary) は setShortcutEvent で生成されるため、生成後に配置を合わせる
        const scSummary = document.getElementById(`scSettingSummary`);
        if (scSummary !== null) {
            Object.assign(scSummary.style, { left: wUnit(2), top: wUnit(0), width: wUnit(24), textAlign: C_ALIGN_LEFT });
        }
    };

    // 標準の設定画面 (option) を差し替える。Display, Ex-Settings はグループとして含めるため、設定画面間の移動からは外す
    registerSettingScreen(PAGE, tileOptionInit, { replace: `option` });
    [`settingsDisplay`, `exSetting`].forEach(name => {
        g_settings.settingWindows = g_settings.settingWindows.filter(func => func !== g_settingPages.get(name));
    });
})();
