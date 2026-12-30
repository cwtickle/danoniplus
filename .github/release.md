# リリース手順 (最新版 / サポート版)

GitHub Actions の `R*` から始まる workflow が、リリース作業の一式です。
Actions 画面の左の一覧は名前順に並ぶため、**番号の順がそのまま各系統の作業の流れ**になります。
番号は役割ごとに帯を分けています (帯の中は実行順)。

| 番号帯 | 役割 |
| :-- | :-- |
| **R01～** | リリース準備〜公開 (バージョン更新・検査・タグ付け・npm・ドラフト Release・Release Notes) |
| **R11～** | 公開後の Release 整備・Wiki 反映 (関連リリース・Changelog・UpdateInfo) |
| **R21～** | 新メジャーへの切り替え・サポート終了 (旧メジャーの付け替え・終了処理) |
| **R31～** | 随時実行 (終了済みバージョンの不具合情報・ID一覧の突き合わせ) |


- **[manual]** … 人が「Run workflow」を押す
- **[auto]** … 条件を満たすと自動で動く (押す必要なし)
- **最新版** … `develop` → `master` のリリース (`vXX.Y.Z`、最新メジャー)
- **サポート版** … `support/vXX` ブランチへのリリース

Actions 画面の実行一覧には、workflow 名のあとに「対象タグ (またはバージョン) と `[dry-run]` / `[push]` の別」が表示されます (`run-name`)。
同じ workflow を何度も実行しても、どの対象に対して確認のみ (`[dry-run]`) で動いたのか、実際に更新したのかを一覧で見分けられます。

## 0. 全体像 (公開後の流れは 1 本)

公開後にやることは、**最新版・サポート版・新メジャーのどれでも同じ順序**です。  
新メジャーのみ、`[]`の部分が増えます。  
R11はサポート版と最新版をセットにリリースする場合のみ必要で、最新版のみの場合は実行不要です。
```
R11 [→ R21 → R22] → R12 (サポート版 → 最新版) → 英語版 Changelog を英語に直す → R13
```

- 新メジャーの最初に公開した Release のときだけ、R12 の **`end_of_support` を true** にします。R12 のあとに R23 が自動で続き、終了するメジャーの終了処理まで行います。
- 終了済みのバージョンに及ぶ不具合を見つけたときだけ、**R31** を別途実行します。
- R23 は単独でも実行できます (R12 の `end_of_support` を使えないとき用)。
- 最新メジャーが新メジャーに切り替わり、旧メジャーが `support/vXX` に移るときだけ、**R21 → R22 → R12 (`end_of_support` を true)** の順で実行します (3-4 参照。通常の公開後の流れとは異なります)。

## 1. workflow 一覧

| 番号 | 名前 | 起動 | 最新版 | サポート版 | 何をするか |
| :-- | :-- | :-- | :--: | :--: | :-- |
| R01 | Prepare release<br>(`prepare-release.yml`) | **[manual]** | ○ | ○ | バージョンを更新する。最新版は develop へコミットしてリリース PR を作成 (SECURITY.md は自メジャー行に加え、他メジャー行 (サポート版) の Latest Version も実在する最新タグへ同期する)。サポート版は support/vXX へコミットし、そのままタグを付ける (SECURITY.md は更新しない。`prs` を指定すると、Release Notes に取り込む PR をコミットメッセージに残す)。`dry_run` が true (既定) の間は、コミット・タグ・push・リリース PR の作成はせず、変更内容を要約に出すだけ) |
| R02 | Check release version<br>(`check-release-version.yml`) | **[auto]** リリース PR の作成・更新時 | ○ | − | package.json / danoni_main.js / SECURITY.md のバージョン整合を検査する (SECURITY.md は、他メジャー行の Latest Version がサポート版の最新タグと一致しているかも検査) |
| R03 | Post release<br>(`post-release.yml`) | **[auto]** リリース PR のマージ時 | ○ | − | develop へ逆マージし、master にタグを付ける。旧メジャーの `support/vXX` ブランチが無ければ、タグ付けの前に旧メジャーの最新タグから作成する |
| R04 | Publish Package<br>(`publish-to-npm.yml`) | **[auto]** タグ作成時 | ○ | ○ | npm へ公開する (過去バージョンは `legacy` タグ) |
| R05 | Release assets (draft)<br>(`release-assets.yml`) | **[auto]** タグ作成時 / 再実行は **[manual]** | ○ | ○ | Assets を生成・検証し、**ドラフト**の Release を作る。最新版は Release Notes 本文も自動で書き込む (サポート版は R01 の `prs` を指定した場合のみ) |
| R06 | Release facts<br>(`release-facts.yml`) | **[manual]** | 再実行時のみ | ○ (R01 で `prs` 省略時・指定の修正時) | Release Notes の下書きを作り直す。サポート版は取り込む PR を指定して本文を作る |
| R11 | Sync related releases<br>(`sync-related-releases.yml`) | **[manual]** | ○ | − | 最新版の公開後に、最新版・サポート版 Release 本文の 🎣 Related Releases を完成させる |
| R12 | Release changelog (wiki)<br>(`release-changelog.yml`) | **[manual]** | ○ | ○ | 公開済みの Release から Changelog を作り、4 つの Wiki へ反映する。あわせて SecurityPolicy の Latest Version を更新する。新メジャーのときは `end_of_support` で R23 を続けて実行する |
| R13 | Release UpdateInfo (wiki)<br>(`release-updateinfo.yml`) | **[manual]** | ○ | − | UpdateInfo を 4 つの Wiki へ反映する (マイナーが上がったときだけ変更される)。R12 の反映と、英語版 Changelog の手直しのあとに実行する |
| R21 | Migrate release notes to support branch<br>(`mig-release-notes-to-support.yml`) | **[manual]** | 新メジャーのみ | − | 旧メジャーの全 Release 本文の `master` / `Changelog-latest` 参照を `support/vXX` / `Changelog-vXX` へ書き換える (3-4 参照) |
| R22 | Migrate wiki changelog links to support branch<br>(`mig-wiki-changelog-links.yml`) | **[manual]** | 新メジャーのみ | − | `Changelog-latest` を `Changelog-vXX` としてアーカイブし、Wiki 全ページ (3 リポジトリ) の `Changelog-latest` リンクを `Changelog-vXX` へ置換する。続けて、新メジャー用の空の `Changelog-latest` を作り直し、MigrationGuide (4 つの Wiki) へ「`## ⭐ vXX -> vNN`」の節を追加する (3-4 参照。R12 の前に実行) |
| R23 | End of support<br>(`release-end-of-support.yml`) | R12 から連動 / **[manual]** | 新メジャーのみ | − | 終了するメジャーの終了処理を一括で行う (3-4 参照) |
| R31 | Add deprecated version bug (wiki)<br>(`release-deprecated-bugs.yml`) | **[manual]** | 随時 | 随時 | 終了済みバージョンに及ぶ不具合を DeprecatedVersionBugs (4 つの Wiki) へ追加する |
| R32 | Check ID reference (wiki)<br>(`check-id-reference.yml`) | **[auto]** `develop` 向け PR 時 / **[manual]** | ○ | 随時 (`ref` 指定時) | ゲームを実行して収集した DOM の ID を、Wiki の ID 一覧 (`IdReferenceIndex`) と突き合わせ、追記候補・未観測 ID をレポートする (Wiki は更新しない) |

R02・R03 はリリース PR を経由する最新版だけで動きます。サポート版は R01 がコミットとタグ付けまで直接行うため、R02・R03 は動きません。

## 2. 全体の流れ

サポート版を先に出し、最新版を最後に出します。
最新版は機能追加を含み片付くのが遅いことと、Release の表示順が「最新 → サポート」だと利用者が最新版を取り違えるためです。

![リリース全体フロー](release-flow.svg)

| 段階 | サポート版 (support/vXX) | 最新版 (develop → master) |
| :-- | :-- | :-- |
| 1. バージョン更新 | R01 を **support/vXX** を選んで実行 (まず `dry_run` で確認 → false で再実行すると、コミット+タグまで自動)。`support/vXX` が未作成の場合は、R01 の前に旧メジャーの最新タグから作成しておく | R01 を **develop** を選んで実行 (まず `dry_run` で確認 → false で再実行すると、リリース PR を作成) |
| 2. 検査・タグ付け | − | R02 が PR を検査。PR をマージすると R03 がタグを付ける (旧メジャーの `support/vXX` が無ければ、このとき作成される) |
| 3. 自動で動くもの | タグ作成で R04 (npm) と R05 (ドラフト Release) | タグ作成で R04 (npm) と R05 (ドラフト Release + Release Notes 本文) |
| 4. Release Notes | R01 の `prs` 指定で R05 が自動作成 → 本文を確認・修正 (`prs` 省略時・やり直し時は R06 を `update_draft` を true で実行) | 本文を確認・修正 (やり直したいときだけ R06) |
| 5. 公開 | ドラフトを **Publish** (最新版より先) | ドラフトを **Publish** (最後。「Set as latest」はここだけ) |
| 6. 関連リリースの完成 | − | R11 を最新版のタグで実行 |
| 7. Changelog | R12 を実行 (`prs` は省略可。空欄なら Release 本文から復元) | R12 を実行 (サポート版の 🎣 行を後追いで補う)。**新メジャーのときは `end_of_support` を true** |
| 8. 英語の手直し | − | 英語版 (GitHub EN / GitLab En) の Changelog を英語に直す |
| 9. UpdateInfo | − | R13 を最新版のタグで実行 |

実行の順序は 1. サポート版 → 1. 最新版 → 5. サポート版 → 5. 最新版 → 6 → 7. サポート版 → 7. 最新版 → 8 → 9 です。
サポート版が無い回は、最新版の列だけを上から順に行います。

### 新メジャー (vNN.0.0) の場合

新メジャーの最初に公開した Release のときは、上の表の 6 と 7 の間に、旧メジャー vXX を `support/vXX` へ移す作業が入ります。
段階 1〜5 は最新版と同じです。

| 段階 | 内容 |
| :-- | :-- |
| 6. 関連リリースの完成 | 最新版と同じ (R11) |
| **6'. 旧メジャーの付け替え** | **R21 → R22** を、`major_version` に旧メジャー (例 `v53`) を指定して実行する。R22 は `Changelog-latest` を `Changelog-vXX` にアーカイブし、新メジャー用の空の `Changelog-latest` を作り直す |
| 7. Changelog | R12 を実行する。`end_of_support` を true にすると、続けて R23 (終了処理) が動く |
| 8. 英語の手直し / 9. UpdateInfo | 最新版と同じ (R13) |

実行の順序は 1 → 5 → 6 → 6' → 7 → 8 → 9 です。
同じ回にサポート版 vXX も出す場合は、6' の後に vXX の R12 を実行してから、vNN.0.0 の R12 を実行します (3-4 参照)。

## 3. 手順

### 3-1. サポート版 (support/vXX) — 先に行う

1. **R01** を「Use workflow from: `support/vXX`」で実行する。
   - `version`: 例 `52.7.2` / `summary`: 更新内容 / `prs`: 取り込む PR と項目 (`PR番号:項目番号+項目番号` をカンマ区切り。例: `2333:2`、複数なら `2333:2,2340`)。
   - サポート版の PR 番号は develop 側と同じ番号を指定する。
   - `関連項目 / Related` で他の項目に統合する PR は、**統合する側 (修正) と統合される側 (機能) の両方**を指定する (例: `2333:1,2340:1`)。統合される側が `prs` に無いと、リリース範囲外として扱われ、修正は統合されず通常の項目になる。修正だけをサポート版に入れる場合は、これが正しい動作。
   - 動作確認用: 「Use workflow from」に develop / support/vXX 以外のブランチ (作業ブランチなど) を選ぶと、**強制 dry_run** (サポート版相当) で実行される。`prs` は必須で、`dry_run` を false にしてもコミット・タグ・push・PR 作成は行われない。
   - `dry_run` は既定で true。最初は true のまま実行し、要約の「Prepare release プレビュー」で差分・コミットメッセージ・`prs` の確認結果 (PR の実在・マージ済みか・項目の有無・関連項目の統合) を確認する。プレビューは `dry_run` false の本実行でも表示される。
   - 問題なければ `dry_run` を false にして同じ入力で再実行する。
   - false のときは、コミットとタグ (`v52.7.2`) の作成まで自動で行われる。`prs` はリリースコミットのメッセージに `Release-PRs:` として残り、R05 が読み取る。
2. **自動**: R04 が npm へ公開し、R05 が Assets を検証してドラフト Release を作る。
   - `prs` を指定していれば、Release Notes 本文も自動で書き込まれる。
   - `prs` を省略した場合は、本文は空 (`[DRAFT]` の文言のまま) になる。
3. `prs` を省略した場合、または指定を直したい場合のみ **R06** を実行して Release Notes の下書きを作る。
   - `tag`: `v52.7.2` / `prs`: 手順 1 と同じ書式 / `update_draft`: true。
4. ドラフト Release の本文と Assets を確認し、必要なら本文を手で直す。
5. 最新版より**先に** Release を **Publish** する (「Set as latest」は付けない)。

### 3-2. 最新版 (develop → master)

1. **R01** を「Use workflow from: `develop`」で実行する。
   - `version`: 例 `53.4.0` / `summary`: 更新内容。
   - `dry_run` は既定で true。最初は true のまま実行し、要約の「Prepare release プレビュー」で差分とリリース PR に載る PR 番号 (関連項目の統合を含む) を確認する。プレビューは `dry_run` false の本実行でも表示される。
   - 問題なければ `dry_run` を false にして再実行する。develop へコミットし、master 宛てのリリース PR を作る。
2. **自動**: R02 が PR のバージョン整合を検査する。失敗したら指摘どおりに直して PR を更新する。
   - SECURITY.md の他メジャー行 (サポート版) の Latest Version が最新タグと一致しないと指摘されたときは、R01 を同じバージョンで再実行する (最新版のサポート版タグを後から作った場合など)。
3. リリース PR をマージする。
4. **自動**: R03 が develop へ逆マージし、master にタグを付ける。続けて R04 (npm) と R05 (ドラフト Release + Release Notes 本文) が動く。
5. ドラフト Release の本文と Assets を確認する。
   - 重要度・原因バージョンは、各 PR 本文に記入した内容が本文に反映される (3-7 参照)。Backport は、サポート版の Release 本文から自動検出される。
   - 本文を作り直したいときは **R06** を実行する (`update_draft` を true)。
6. 最後に Release を **Publish** する。「Set as latest」はこの最新版だけに付ける。

### 3-3. 公開後 (どの場合も同じ)

新メジャーの最初に公開した Release のときは、3-4 の順序に従う (R11 の後に R21 → R22 が入り、R12 の `end_of_support` を使う)。

1. 対応するサポート版が存在するときは、**R11** を**最新版のタグ**で実行する。（最新版のみの場合は不要）
   - `support_majors` に今回修正を入れたメジャー (例: `53,52,49`) を指定する。各行の原因バージョンから該当メジャーが判定され (そのメジャーの最新タグが原因バージョンより前なら除外)、各メジャーの最新タグをメンバーに組み立てて、最新版自身を含む全メンバーの本文が揃う。最新版本文の手修正は不要。
   - まず `dry_run` を true のまま実行して、メジャーの判定と差分を確認し、問題なければ false で再実行する。
   - 最新版・サポート版 Release 本文の 🎣 Related Releases が完成する。
2. **R12** を**サポート版 → 最新版**の順に実行する。
   - `tag`: 対象タグ / `prs`: サポート版のみ (R06 と同じ指定)。指定が無ければ公開済み Release 本文から復元。/ `dry_run`: 最初は true。
   - `end_of_support` は false のまま (新メジャーのときだけ 3-4 に従って true にする)。
   - 差分の要約を確認してから `dry_run` を false にして再実行すると、4 つの Wiki (GitHub 日本語・英語、GitLab Ja・En) へ反映される。
   - Changelog のほかに、SecurityPolicy の Latest Version (GitHub 英語・GitLab Ja・En) も更新される。
   - 最新版の実行時に、先に反映したサポート版エントリへ 🎣 行が補われる。
3. 英語版 (GitHub EN / GitLab En) の Changelog を**英語に直す**。
   - R12 は本文を日本語のまま反映する。UpdateInfo の英語はここで直した内容を使う。
4. **R13** を**最新版のタグ**で実行する。
   - `dry_run` を true のまま実行して差分を確認し、問題なければ false で再実行する。
   - マイナーバージョンが上がったときだけ UpdateInfo が変更される (パッチは「変更なし」で終わる)。
   - 冒頭の箇条書きは各言語の Changelog の ⭐ 行、Documentation は Release 本文から作る。
   - 実行ログの `::warning::` (英訳が分からないリンク名など) を確認し、必要なら Wiki を直接直す。

### 3-4. 新メジャーのとき (R21 / R22 / R23)

新メジャーの最初に公開した Release (`vNN.0.0`。欠番なら `vNN.0.1` など) では、公開後に次の 3 つが必要になります。

| 作業 | workflow | 内容 |
| :-- | :-- | :-- |
| 旧メジャーの Release 本文 | R21 | `vXX` の全 Release 本文 (ドラフトを除く) の件数バッジ `/{tag}/master` → `/{tag}/support/vXX`、比較リンク `{tag}...master` → `{tag}...support/vXX`、`Changelog-latest` → `Changelog-vXX` |
| 旧メジャーのアーカイブ | R22 | `Changelog-latest.md` を `Changelog-vXX.md` として複製し (複製先は `master` → `support/vXX`、新メジャーへの案内リンクも付与)、他の全ページの `Changelog-latest` → `Changelog-vXX` に置換する (SecurityPolicy・HowToUpdate など一部ページは除外)。続けて、新メジャー用のエントリが 0 件の `Changelog-latest.md` に作り直す (メジャー表示・🔖 の件数とリンク・Update Info へのリンク・Files changed の見出しを新メジャーへ変更。GitHub 英語の Documentation 節は日本語版に合わせて除去される) |
| 終了するメジャーの終了処理 | R23 (R12 から連動) | 下の「R23 が行うこと」を参照 |

`vXX` は新メジャーの 1 つ前のメジャー (例: `v54.0.0` なら `v53`) です。R21・R22 の `major_version` にはこれを指定します。

`support/vXX` ブランチは、最新版 R01 の本実行時 (未作成なら `dry_run` で警告) または R03 のタグ付け時に、旧メジャーの最新タグから自動で作成されます。同じ回にサポート版 vXX も出す場合は、サポート版 R01 より前に必要になるため、最新版 R01 の `dry_run` で警告が出たら、旧メジャーの最新タグから手動で作成してください (`dry_run` では作成されません。R21 の実行時にも、無ければ作成されます)。

手順:

1. 3-2 の手順 1〜6 で、新メジャーの Release を **Publish** する。
   - 同じ回にサポート版 vXX も出す場合は、先に 3-1 を行う。
2. **R11** を実行する (3-3 の手順 1 と同じ)。
3. **R21** を実行する。`major_version`: `vXX` / `dry_run` を true で確認してから false で再実行する。
   - 対象文字列が無い Release は「変更なし」となり、そのまま残る。
   - R22 とは独立しているため、順序は問わない。
4. **R22** を実行する。`major_version`: `vXX` / `dry_run` を true で確認してから false で再実行する。
   - 除外ページを追加したい場合は `exclude_files` に basename を指定する (例: `Home.md`)。
   - **この後すぐに手順 5 の R12 を行う。** R22 の後は `Changelog-latest` が空になるため、間を空けない。
5. **R12** を実行する (サポート版 vXX も出した場合は、先に vXX、次に新メジャーの順)。
   - 新メジャーの回: `tag`: 新メジャーのタグ (例 `v54.0.0`) / **`end_of_support` を true** / `dry_run` は最初 true。
   - 新メジャーの最初のエントリが、R22 が作り直した `Changelog-latest` に追加される。
   - R22 を `dry_run` のままにしていたり、未実行だったりすると、R12 は中止する。
   - 反映後に R23 が続けて実行される (`dry_run` は R12 と同じ値が引き継がれる)。
   - vXX のサポート版の回: `end_of_support` は false。
6. 英語版の Changelog を英語に直し、**R13** を実行する (3-3 の手順 3・4 と同じ)。

R23 が行うこと (どれも反映済みなら何もしないので、再実行しても重複しない):

1. SecurityPolicy を更新する。
   - 終了するメジャー: 最終バージョンに `(final)`、❌、End of Support を「日付 / Launched vNN」(GitLab は `<br>`) にする。
   - 次に終了するメジャー: ✔️ を ⚠️ にする。
   - 新メジャーの行を追加し、「更新を終了した範囲」「終了予定」の説明文を更新する。
2. DeprecatedVersionBugs (4 つの Wiki) へ、終了するメジャーの節 (`(現状なし)` / `(Nothing)`) を追加する。既に節があるメジャーは変更しない。
3. 終了するメジャーの最終バージョンの Changelog (4 つの Wiki) の先頭に Warning ブロックを追加する (エントリの他の部分は変更しない)。
4. 終了するメジャーの最終バージョンの Release 本文に `## ⚠️ Warning` を追加する。
5. 終了するメジャーの最終バージョンの Release タイトルに ` (final)` を付ける (例: `v50.5.8` → `v50.5.8 (final)`。付与済みなら何もしない)。

注意:

- 終了するメジャーの最終バージョンの Changelog が、R12 で反映済みであること (3 で必要)。
- 終了するメジャーと最終タグは、更新後の SecurityPolicy の「Launched vNN」と「(final)」から自動で読む。
- Release 本文の変更は、`dry_run` が false のときだけ反映される。
- R21・R22 は**メジャー単位の一括置換**で、パッチごとの実行は不要。再実行しても、置換後の文字列は対象にならないため重複しない。
- R22 は、`Changelog-latest` が既に新メジャー用に作り直し済みの場合は何もしない (`Changelog-vXX` を上書きしない)。アーカイブをやり直したいときは、Wiki 上で `Changelog-latest` を元に戻してから実行する。
- R23 (Release 本文の Warning 追加) は R21 の書き換えと干渉しない。
- R23 は単独でも実行できる (`tag`: 新メジャーのタグ)。R12 の `end_of_support` を使えなかったときの再実行用。

### 3-5. 終了済みバージョンに及ぶ不具合 (R31)

不具合の原因バージョンが、サポートを終了したバージョンに及ぶときは、**R31** で DeprecatedVersionBugs (4 つの Wiki) へ追加する。
追加先の節 (`## vNN`) は、原因・修正のバージョンから自動で決まる。

| 入力 | 内容 | 例 |
| :-- | :-- | :-- |
| `origin` | 原因バージョン。この版以降の、節のある版に載る | `v38.0.0` |
| `fix` | ページに表示する修正バージョン (カンマ区切り) | `v51.2.2` / `v49.3.2,v49.4.2` |
| `links` | Fix リンク。PR 番号か比較範囲 (カンマ区切り) | `2256` / `2178,2189` / `v49.6.1...v49.6.2` |
| `also_fixed` | 表示以外で修正が入っているメジャー (Related Releases の残り。フルバージョン指定も可) | `50,44` |
| `text_ja` / `text_en` | 内容 (不具合が「起きる」側の文)。改行は `\n`。入れた言語だけ反映する | |
| `note_ja` / `note_en` | 補足 (※ の行。任意) | |

- 統合した不具合修正で原因バージョンが複数ある場合は、**最も古い原因バージョン**を `origin` に指定する (初期からの不具合を含むなら、最初のバージョン)。要確認にも出る。
- 「修正済みのバージョン」(`fix` と `also_fixed` に挙げたもの) があるメジャーの節には載らない。最終パッチに修正が入っているため。
- 日本語を入れると GitHub 日本語と GitLab Ja、英語を入れると GitHub 英語と GitLab En に反映される。
- まず `dry_run` を true で実行し、差分で追加先の節を確認する。

### 3-6. ID 一覧の突き合わせ (R32)

レイアウト変更などで ID が増減したときは、**R32** で Wiki の ID 一覧 (`IdReferenceIndex`) とのずれを確認する。リリース手順の一部ではなく、随時実行の検査である。

- **起動**: `develop` 向け PR で `js/**`、`danoni/danoni1.html`、`danoni/danoni5.html`、`danoni/ringtest.html`、`.github/scripts/id-dump/**` のいずれかが変わると自動で動く。手動実行では `ref` で検査対象のブランチまたはタグを指定できる (空欄の場合は実行ブランチ)。
- **仕組み**: Playwright (Chromium) でゲームを自動操作する 11 種のシナリオ (default / rich / ring / select / keygroup / flat / autoplay / dense17 / keyself / debug / ios) を実行し、`MutationObserver` で DOM に追加された ID を画面ごとに収集して、GitHub 版・GitLab 版それぞれの日本語版・英語版 Wiki と突き合わせる。dense17 は判定数が 20 を超えたときだけ出る結果画面の `lblAdj` など、Excessive ON でプレイした記録がある場合のみ出るハイスコア詳細の `lblHAdj` / `lblHExcessive`、17key 譜面で表示できるキーコンフィグ画面の ColorGroup などを、keyself は別キーモードの Self 保存パターンがある場合のみ出る `btnPtnSelf` を、debug はデバッグモード (`?debug=true`) のときだけ出るキーコンフィグ画面の `arrowChara*N*` などを、ios は iOS/iPadOS のときだけ出るロード画面の Play ボタンを出すためのシナリオである。
- **結果**: Step Summary に ID 一覧へのリンク、画面×Wikiの横並びサマリ表、Wikiごとの件数と詳細レポート (折りたたみ) が統合表示され、成果物 `id-reference-report` に `observed.json` と GitHub 版・GitLab 版の日英レポート (Markdown / JSON) が保存される。GitLab 版 Wiki の取得に失敗した場合は、GitLab 版の突き合わせのみスキップされる。レポートには「Wiki に無いが観測された ID (追記候補)」と「Wiki にあるが観測されなかった ID (誤記・削除漏れ候補 / 動的生成の可能性 / シナリオ不足の可能性に分類)」が載る。
- Wiki は読み取りのみで更新されない。差分があってもジョブは失敗しないため、チェックが緑でもレポートの確認が必要である。Wiki への反映は、レポートを見て手動で行う。
- ローカルでの実行方法やシナリオの詳細は [`.github/scripts/id-dump/README.md`](scripts/id-dump/README.md) を参照。

### 3-7. PR 承認時にメンテナが行うこと

Release Notes・Changelog の自動生成は PR 本文を読み取ります。PR をマージする前に、次の点を確認・記入してください。

1. **見出しの種類**: `### 1. feat: ○○` のように、`feat` / `improve` / `refactor` / `fix` / `chore` が付いているか確認し、なければ直す。
   - 付いていない項目は「分類不明」として Improvements に仮置きされ、要確認に出る。
   - `fix:` は**公開済みバージョンに含まれる不具合**だけ。公開前の不具合の修正は `improve:` にする。
2. **`fix:` の項目**: 見出しの下に次の 2 行を追記する。
   - `- 重要度 / Severity: A` (A / B / C から選択)
   - `- 原因バージョン / Origin: v38.0.0` (複数ならカンマ区切り。初期からの不具合は `initial`)
   - テンプレート内の括弧書きの説明は**消して、値だけ**を書く。説明文の `initial` が残ると、原因バージョンが initial と判定される。
   - 未記入の場合は要確認に出て、Changelog の重要度は `?` になる。
   - Backport (他バージョンへの適用) は記入不要。最新版の作成時に、サポート版の Release 本文から自動検出される。自動検出が外れたときだけ、`- 他バージョン適用 / Backport: v50.5.5, v49.6.2` で上書きできる。
3. **Documentation**: Wiki を更新した場合は、PR 本文に `## Documentation` (レベル 2 の見出し。綴りに注意) を追加し、リンクを書く。
   - 書式は `- [ページ名](URL)` または `- 見出し ( [ページ名1](URL) / [ページ名2](URL) )`。
   - 内容は Release Notes の 📔 Documentation と、UpdateInfo (R13) に使われる。
4. **同じリリースの別 PR への修正**: 追加機能などの PR に対する修正・調整の PR が同じリリースに入る場合、修正側の項目の見出しの下に `- 関連項目 / Related: 2333-1` (`PR番号-項目番号`) を追記する。
   - その項目は `2333-1` の箇条書きに統合され、PR 番号が並記される。本文は Remarks に出ない (統合先 `2333-1` の本文だけが出る)。見出しと本文を Remarks に出したい場合は `- 関連項目 / Related: 2333-1 (remarks)` と書く。
   - 統合先が `feat:` / `improve:` / `refactor:` の場合、統合した項目が `fix:` でも、その機能全体の一部として扱う。重要度・原因バージョンは不要で、Backport 検出・Related Releases・Changelog の対象にならない。
   - 統合先が `fix:` の場合、統合した項目が `fix:` なら、重要度・原因バージョンを記入する。Changelog では統合先と合算され、重要度は最も高いもの、原因バージョンは全て並ぶ。Backport 検出・Related Releases の対象にもなる。
   - `2333-1` が今回のリリース範囲に無い (公開済み) 場合は統合せず、通常の項目として出力し、要確認に出る。
   - 統合先が分類不明の場合、循環している場合も統合しない。統合先が Chores で統合される側が fix の場合、その fix は重要度・原因バージョンの確認対象外になる。
   - `feat:` / `improve:` に統合した `fix:` は、不具合修正として扱われなくなるため、要確認に出る。公開済みバージョンの不具合の修正でないか確認すること (公開済みなら、統合先を `fix:` にするか、統合しない)。
   - 統合先の分類で出力される。`feat:` の項目を `improve:` / `fix:` に統合すると New Features に載らなくなるため、要確認に出る。
5. **Revert PR**: タイトルが `Revert "..."` (デフォルト。`Revert: "..."` とコロンを付けても可) で本文に `Reverts owner/repo#N` がある PR は、取り消し先 #N と同じリリース範囲にある場合、両方ともリリースノートから除外される (summary の「Revert により除外した PR」に表示)。Revert の Revert は元の PR が有効に戻る。取り消し先が公開済み (範囲外) の場合は除外せず要確認に出るため、取り消した内容を載せるか手で判断すること。
6. **項目の本文 (スクリーンショットを含む)**: `feat` / `improve` / `refactor` / `fix` の項目の本文は Release Notes の Remarks に転記される。`chore` は転記されない。

## 4. 注意

- サポート版の R01 は SECURITY.md を更新しない。サポート版の Latest Version は、**次に最新版の R01 を実行したとき**に SECURITY.md へ反映される (サポート版を先に出す運用のため、その時点でタグは存在する)。
  最新版を伴わずサポート版だけを出した場合は、次の最新版のリリースまで SECURITY.md の該当行は古いままになる。
- Release は公開後に Assets を変更できない (immutable)。**R05 の検証結果を確認してから Publish する**。
- Release Notes の本文は公開後も修正できる。Changelog は本文を元に作るため、本文を直した後に R12 を実行する。
  - 英語の手直しをした Changelog に R12 を再実行すると、そのエントリは日本語に戻る。再実行するときは、英語の手直しをやり直すこと。
- R05 の再実行は、既に Release (ドラフトを含む) がある場合はエラーになる。ドラフトを作り直すときは、ドラフト Release を削除してから実行する。
- メジャーバージョンを上げるリリースは、R12 の前に R22 (3-4) を実行しておく。R12 は R22 が作った空の `Changelog-latest` へ最初のエントリを追加する。
- R05・R06・R11・R21 は同じ書き込み待ち行列 (`draft-release-writes`) を使うため、同時に実行しても順番に処理される。
- R12・R13・R22・R31 は同じ Wiki へ書き込むため、同じ待ち行列 (`release-changelog`) で順番に処理される。R23 は別の待ち行列 (R12 から呼び出されるときに固まらないため) なので、R12 と別々に起動したときは重ならないように順に実行すること。