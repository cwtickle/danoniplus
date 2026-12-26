'use strict';
/**
 * Dancing☆Onigiri スキンjsファイル
 */

/**
 * レイアウト調整 (可変ウィンドウサイズ更新後、各画面の生成前に実行)
 * g_lblPosObj, g_windowObj, g_settingPos の値を上書きできる
 */
g_skinJsObj.layout.push(() => {

    // 設定項目の位置・幅・表示を変更する例 (x: 横位置, w: 幅, hidden: 非表示)
    // g_settingPos.option.speed.x = 50;
    // g_settingPos.option.fadein.hidden = true;

});

/**
 * タイトル画面 [Scene: Title / Melon]
 */
g_skinJsObj.title.push(() => {

    // 背景矢印
    // $id(`lblArrow`).left = `0px`;

});

/**
 * データ管理画面 [Scene: Data Management / Pear]
 */
g_skinJsObj.dataMgt.push(() => {

});

/**
 * デバッグ確認画面 [Scene: Precondition / Mango]
 */
g_skinJsObj.precondition.push(() => {

});

/**
 * オプション画面(初期表示) [Scene: Option / Lime]
 */
g_skinJsObj.option.push(() => {

    // $id(`difficultySprite`).left = `25px`;
    // $id(`speedSprite`).left = `25px`;
    // $id(`motionSprite`).left = `25px`;
    // $id(`reverseSprite`).left = `25px`;
    // $id(`shuffleSprite`).left = `25px`;
    // $id(`autoPlaySprite`).left = `25px`;
    // $id(`gaugeSprite`).left = `25px`;
    // $id(`adjustmentSprite`).left = `25px`;
    // $id(`fadeinSprite`).left = `25px`;
    // $id(`volumeSprite`).left = `25px`;

});

/**
 * 表示変更(初期表示) [Scene: Settings-Display / Lemon]
 */
g_skinJsObj.settingsDisplay.push(() => {

    // $id(`displaySprite`).left = `25px`;
    // $id(`appearanceSprite`).left = `25px`;

});

/**
 * 表示変更(初期表示) [Scene: Ex-Settings / apple]
 */
g_skinJsObj.exSetting.push(() => {

});

/**
 * キーコンフィグ画面(初期表示) [Scene: KeyConfig / Orange]
 */
g_skinJsObj.keyconfig.push(() => {

});

/**
 * ロード開始時
 */
g_skinJsObj.preloading.push(() => {

});

/**
 * メイン画面(初期表示) [Scene: Main / Banana]
 */
g_skinJsObj.main.push(() => {

});

/**
 * 結果画面(初期表示) [Scene: Result / Grape]
 */
g_skinJsObj.result.push(() => {

});