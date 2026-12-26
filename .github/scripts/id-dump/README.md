# ID一覧の自動突き合わせ

ゲームを実際に動かして、DOMに作られたIDを全て記録し、Wikiの `IdReferenceIndex.md` と突き合わせます。
ワークフローでは GitHub版(`danoniplus.wiki` / `danoniplus-docs.wiki`)に加え、GitLab版(`danonicw.wiki`、日本語は `Ja/`、英語は `En/`)も対象です。
GitLab版は約500ページあるため、部分clone+sparse-checkoutで `IdReferenceIndex.md` の2ファイルだけを取得します。取得に失敗した場合はGitLab版のみスキップします。

## 使い方 (ローカル)
```
npm install --no-save playwright && npx playwright install chromium
node .github/scripts/id-dump/dump-ids.cjs --root . --out observed.json          # 全シナリオ(約3分)
node .github/scripts/id-dump/dump-ids.cjs --root . --only rich --out o.json     # 一部のみ
node .github/scripts/id-dump/compare-wiki.cjs --wiki <wiki>/IdReferenceIndex.md --observed observed.json --src js --out report.md
```
`--root` が検査対象のゲーム(サンプルHTMLとjs)、スクリプト自体は別の場所に置いてよい(Actionsでは `tools/` と `target/` に分けて取得)。
`--hierarchy` を付けると、親IDの食い違い(参考)も出力します。

## 構成
- `dump-ids.cjs`   : 静的サーバー起動 → Playwright で各シナリオを実行 → `MutationObserver` で追加された全IDを(画面名×ID×親ID×シナリオ)で保存
- `scenarios.cjs`  : シナリオ定義。ヘッダーはHTML応答の書き換えで追記するのでサンプルファイルは増えない
- `compare-wiki.cjs`: Wiki(日本語/英語)をパースして比較。`*N*` 等の表記は正規表現化して照合。日本語版 (`wiki-ja/IdReferenceIndex.md`) を対象にすると、同じ作業ディレクトリにある他のWiki (`wiki-en` / `wiki-gitlab/Ja` / `wiki-gitlab/En`) も突き合わせて、画面別サマリ表とWiki別の詳細を1つのレポートにまとめる

## シナリオ
|name|内容|
|---|---|
|default|danoni1.html 標準。タイトル〜結果まで一周、キー連打、ハイスコア再表示、DisplayプレビューでドラッグしてpreviewToastを出す|
|rich|difSelector・コメント・歌詞・フリーズ・影・scArea・疑似フルスクリーン・Hid&Sud+/Halfway/FrzReturn 等|
|ring|ringtest.html (リングノート)|
|select|packageName による選曲モード|
|keygroup|danoni5.html (複数キー/keyGroup 系のキーコンフィグ)|
|flat|11key で Scroll=Flat|
|autoplay|AutoPlay (No Record)|
|dense17|17key化 + 高密度譜面。キーコンフィグのColorGroup・ImgType等、判定数20超で出る結果画面のlblAdj等、Excessive ONでプレイしてハイスコア詳細のlblHAdj・lblHExcessive|
|keyself|7iでキー割り当てを変更して保存し、7keyのkeyPattern:3でbtnPtnSelfを出す|
|debug|?debug=true (g_isDebug) でキーコンフィグのarrowChara*N*等を出す|
|ios|iPhoneのUAでロード画面のPlayボタン (btnPlay) を出す|
|skin|skinTypeの$区切り候補でタイトルのスキン切替ボタン (btnSkinType) を出す|

## 出力の読み方
- 冒頭の画面別サマリ表: 画面×Wikiの横並び。`+親ID > ID` はWiki追記候補、`-ID` はどのパターンでも検出できなかったもの、`?ID` は条件付き生成の可能性があるもの。差分なしの画面は省略
- Wikiごとの見出しの下に件数が出て、詳細レポートは折りたたみになっている
- 「Wikiに無いが観測されたID」: Wiki追記候補
- 「Wikiにあるが観測されなかったID」: 分類つき
  - コードに見つからない = 誤記/削除漏れ候補 (近い名前の観測IDがあれば `→ 観測:` で提示)
  - 動的生成の可能性 / リテラルあり・未観測 = シナリオ不足の可能性
- 「シナリオ実行状況」の「押せなかったボタン」: ボタンIDの改名や、条件未達の目安
