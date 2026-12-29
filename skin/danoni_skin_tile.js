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
    const PAGE = `tileOption`;
    let currentGroupName = `settings`;

    const tileOptionInit = (divRoot, runHooks) => {
        const visibleGroups = getSettingGroups().filter(group => group.visible);
        const currentGroup = visibleGroups.find(group => group.name === currentGroupName) ?? visibleGroups[0];
        currentGroupName = currentGroup.name;
        inheritSettingShortcuts(PAGE, { visibleGroups, idPrefix: `tile`, extra: { KeyO: { id: `tileBandToggle` } } });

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
        // Δv表示は標準では右上 (画面右端) に置かれるが、タイル型では全体幅の上限の外に出て
        // scoreDetail入口と重なって見切れるため、左端の楽曲情報 (BPM) の下へ移す
        createSettingHeader(divRoot, PAGE, {
            parent: main, idPrefix: `tile`, x: areaW - 276, y: 6, w: 240,
            lockTargets: [main, detailArea], scoreDetailX: marginX + areaW - 30, scoreDetailY: 6,
            musicInfoPos: { x: marginX, y: 4, w: Math.max(120, areaW - 330), h: 16, align: C_ALIGN_LEFT },
            baseSpeedPos: { x: marginX, y: 23, w: 100, h: 16, align: C_ALIGN_LEFT },
        });

        const tabs = createSettingGroupTabs(main, visibleGroups, {
            page: PAGE, idPrefix: `tile`, y: 42, tabW: 110, onSelect: group => selectGroup(group),
        });
        // 初期値と異なる設定の件数 (全グループ分)。タブやData Saveと重ならないよう、タブの下の行に置く
        // 右端には Setting Summary の開閉ボタンを置くため、その分だけ幅を空ける
        createNonDefaultCountLabel(main, { id: `tileNonDefaultCount`, groups: visibleGroups, y: 70, w: areaW - 88 });
        // キー操作の案内 (件数表示と同じ行の左側。キーボードだけでも値を変更できることが分かるように)
        // 最小500px幅でも省略されず全文が見えるよう、文言は短くし、件数表示とSummaryボタンの分だけ幅を空ける
        const shortcutDesc = createDivCss2Label(`tileShortcutDesc`, g_lblNameObj.tileShortcutDesc,
            { x: 0, y: 70, w: Math.max(120, areaW - 218), h: 16, siz: 10.5, align: C_ALIGN_LEFT });
        shortcutDesc.style.opacity = `0.75`;
        Object.assign(shortcutDesc.style, { overflow: `visible`, whiteSpace: `nowrap` });
        main.appendChild(shortcutDesc);
        // 下部の詳細 (選択中の設定の詳細ヘルプ / Displayプレビュー。選択肢はカードの反対段のチップで出すため、pickerは表示しない)
        const detail = createSettingDetail(detailArea, { idPrefix: `tile`, host, page: PAGE, x: 0, y: 0, w: areaW, h: detailH, compact: true, toggleOnClick: true, toggleHint: true, showPicker: false, helpPreviewSide: true });

        // 選択肢帯 (選択中のカードと反対の段に重ねて表示する)
        // 右端に段切り替えボタンと閉じるボタンを常時置き、タッチだけでも反対段のカードへ選択を移したり、
        // 帯を閉じて2段ともカードを見たりできるようにする (帯が反対段を覆うため)
        // 閉じている間は段切り替えボタンも帯と一緒に隠れる (2段とも直接押せるため不要)
        // 初期表示とグループ切り替え直後は閉じた状態で、2段ともカードが見える
        // (別のカードの選択で開く。ON/OFF型は再押しで閉じられないため、閉じた状態から始める)
        let cards = null;
        let currentRow = 0;
        const band = createSettingChoiceBand(main, {
            idPrefix: `tile`, page: PAGE, x: 0, y: cardsY + cardH + 8, w: areaW, h: cardH,
            extraButtons: [{
                id: `tileRowSwitch`, label: g_lblNameObj.tileRowSwitchDown, w: 72,
                onClick: () => {
                    if (cards === null) {
                        return;
                    }
                    // 同じ列の反対段へ移る (端の列で反対段にカードが無い場合は、その段の最後のカードへ移る)
                    cards.moveRow(currentRow === 0 ? 1 : -1);
                },
            }],
            markElement: name => document.getElementById(`tileCardsCard${name}`),
            // フォーカス/ホバー中の子設定の説明を、詳細の左下に出す
            onChildActivate: child => detail.showChildDescription(child),
        });
        const rowSwitchBtn = band.extraButtons[0];
        // 選択肢帯は、選択中のカードと反対の段に置く (再配置で段が変わった場合も追従する)
        // 段切り替えボタンの表示も、移る先の段に合わせる
        const placeChipBand = info => {
            currentRow = info.row;
            band.setY(cardsY + (info.row === 0 ? cardH + 8 : 0));
            rowSwitchBtn.textContent = info.row === 0 ? g_lblNameObj.tileRowSwitchDown : g_lblNameObj.tileRowSwitchUp;
            band.refreshMark();
        };

        const selectGroup = group => {
            currentGroupName = group.name;
            tabs.select(group);
            // グループ切り替え直後も、全体の設定が見えるよう閉じた状態にする
            band.setOpen(false);
            cards?.remove();
            cards = createSettingCards(main, getSettingItems(group.page), {
                // 並びは行方向 (1段目に1,2,3…、2段目に続き) にし、見える範囲を超える分は右へスクロールする
                id: `tileCards`, x: 0, y: cardsY, w: areaW, h: cardsH, cardH, gap: 8, rows: 2, rowMajor: true,
                // カード幅は固定し、広い幅では見える列数が増える形にする (最小500px幅では従来どおり幅に合わせる)
                cardW: g_sWidth <= 500 ? undefined : 128,
                // ←→は設定によらず列の移動に統一し、値の調整は , / . キーに寄せる
                shortcutPage: PAGE, highlightNonDefault: true, toggleOnClick: true, valueKeys: true, sliderArrowValue: false,
                // 別のカードを選んだら選択肢帯を開く (閉じた状態からでも選択肢が見えるように)
                onSelect: (name, info) => { detail.show(name); band.show(name); band.setOpen(true); placeChipBand(info); },
                // 選択中のカードをもう一度押したら開閉する。ON/OFF型は値の切り替えが主のため、
                // 開いているときは閉じず、閉じているときだけ開く (閉じるのは帯のボタンかOキー)
                onReselect: name => band.setOpen(isToggleSetting(name) ? true : !band.isOpen()),
                onRefresh: placeChipBand, onEnterSubmenu: () => band.setOpen(true),
            });
            main.appendChild(band.element);
            // カード一覧の生成時の初期選択でも onSelect が呼ばれるため、ここで閉じた状態に戻す
            band.setOpen(false);
            const first = cards.getSelected();
            if (first !== ``) {
                detail.show(first);
                band.show(first);
                placeChipBand(cards.getSelectedInfo());
            } else {
                detail.clear();
                band.show(``);
            }
        };
        selectGroup(currentGroup);

        runHooks();

        // ボタン描画 (設定画面間の移動ボタンは、グループの切り替えがあるため使わない)
        commonSettingBtn({
            hideNextSetting: true,
            // 下部ボタン3種は、タイル型でのみ高さを半分にする (文字も合わせて小さくする)
            bottomBtn: { y: g_sHeight - 50, h: g_limitObj.btnHeight / 2, siz: g_limitObj.btnSiz * 2 / 3 },
            // Data Save はタブの行の右端に置く
            savePos: { x: marginX + areaW - 90, y: 44, w: 90 },
            // Setting Summary の開閉ボタンは「初期値と異なる設定」の件数の横 (同じ行の右端) に置く
            summaryBtn: {
                x: marginX + areaW - 80, y: 66, w: 80, h: 18, siz: 12, label: `Summary`,
                title: g_lblNameObj.settingSummary, paddingLeft: 20,
                shortcut: { x: 2, y: 0, w: 24, align: C_ALIGN_LEFT },
            },
            // Setting Summary 自体は、開いたときにカード2段の上にオーバーラップして表示する
            // (詳細領域は押し下げない。閉じればカードがそのまま見える。選択肢帯より上に置く)
            summary: {
                x: marginX, y: cardsY, w: areaW, h: cardsH, zIndex: 6,
                envW: Math.max(80, areaW - 160), labelW: Math.max(80, areaW - 80),
            },
            setShortcuts: true,
        });
    };

    registerGroupedSettingScreen(PAGE, tileOptionInit);
})();
