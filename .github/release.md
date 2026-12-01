# リリース手順 (最新版 / サポート版)

GitHub Actions の `R*` から始まる workflow が、リリース作業の一式です。
Actions 画面の左の一覧は名前順に並ぶため、**番号の順がそのままリリース作業の流れ**になります。

- **[manual]** … 人が「Run workflow」を押す
- **[auto]** … 条件を満たすと自動で動く (押す必要なし)
- **最新版** … `develop` → `master` のリリース (`vXX.Y.Z`、最新メジャー)
- **サポート版** … `support/vXX` ブランチへのリリース

## 0. まず全体像 (公開後の流れは 1 本)

公開後にやることは、**最新版・サポート版・新メジャーのどれでも同じ順序**です。

```
R07 → R08 (サポート版 → 最新版) → 英語版 Changelog を英語に直す → R09
```

- 新メジャーの最初に公開した Release のときだけ、R08 の **`end_of_support` を true** にします。R08 のあとに R11 が自動で続き、終了するメジャーの終了処理まで行います。
- 終了済みのバージョンに及ぶ不具合を見つけたときだけ、**R10** を別途実行します。
- R11 は単独でも実行できます (R08 の `end_of_support` を使えないとき用)。
- 最新メジャーが新メジャーに切り替わり、旧メジャーが `support/vXX` に移るときだけ、**R12 → R13** を実行します (3-6 参照)。

## 1. workflow 一覧

| 番号 | 名前 | 起動 | 最新版 | サポート版 | 何をするか |
| :-- | :-- | :-- | :--: | :--: | :-- |
| R01 | Prepare release<br>(`prepare-release.yml`) | **[manual]** | ○ | ○ | バージョンを更新する。最新版は develop へコミットしてリリース PR を作成。サポート版は support/vXX へコミットし、そのままタグを付ける |
| R02 | Check release version<br>(`check-release-version.yml`) | **[auto]** リリース PR の作成・更新時 | ○ | − | package.json / danoni_main.js / SECURITY.md のバージョン整合を検査する |
| R03 | Post release<br>(`post-release.yml`) | **[auto]** リリース PR のマージ時 | ○ | − | develop へ逆マージし、master にタグを付ける |
| R04 | Publish Package<br>(`publish-to-npm.yml`) | **[auto]** タグ作成時 | ○ | ○ | npm へ公開する (過去バージョンは `legacy` タグ) |
| R05 | Release assets (draft)<br>(`release-assets.yml`) | **[auto]** タグ作成時 / 再実行は **[manual]** | ○ | ○ | Assets を生成・検証し、**ドラフト**の Release を作る。最新版は Release Notes 本文も自動で書き込む |
| R06 | Release facts<br>(`release-facts.yml`) | **[manual]** | 再実行時のみ | ○ (必須) | Release Notes の下書きを作り直す。サポート版は取り込む PR を指定して本文を作る |
| R07 | Sync related releases<br>(`sync-related-releases.yml`) | **[manual]** | ○ | − | 最新版の公開後に、サポート版 Release 本文の 🎣 Related Releases を完成させる |
| R08 | Release changelog (wiki)<br>(`release-changelog.yml`) | **[manual]** | ○ | ○ | 公開済みの Release から Changelog を作り、4 つの Wiki へ反映する。あわせて SecurityPolicy の Latest Version を更新する。新メジャーのときは `end_of_support` で R11 を続けて実行する |
| R09 | Release UpdateInfo (wiki)<br>(`release-updateinfo.yml`) | **[manual]** | ○ | − | UpdateInfo を 4 つの Wiki へ反映する (マイナーが上がったときだけ変更される)。R08 の反映と、英語版 Changelog の手直しのあとに実行する |
| R10 | Add deprecated version bug (wiki)<br>(`release-deprecated-bugs.yml`) | **[manual]** | 随時 | 随時 | 終了済みバージョンに及ぶ不具合を DeprecatedVersionBugs (4 つの Wiki) へ追加する |
| R11 | End of support<br>(`release-end-of-support.yml`) | R08 から連動 / **[manual]** | 新メジャーのみ | − | 終了するメジャーの終了処理を一括で行う (3-4 参照) |
| R12 | Migrate release notes to support branch<br>(`mig-release-notes-to-support.yml`) | **[manual]** | 新メジャーのみ | − | 旧メジャーの全 Release 本文の `master` / `Changelog-latest` 参照を `support/vXX` / `Changelog-vXX` へ書き換える |
| R13 | Migrate wiki changelog links to support branch<br>(`mig-wiki-changelog-links.yml`) | **[manual]** | 新メジャーのみ | − | `Changelog-latest` を `Changelog-vXX` としてアーカイブし、Wiki 全ページ (3 リポジトリ) の `Changelog-latest` リンクを `Changelog-vXX` へ置換する |

R02・R03 はリリース PR を経由する最新版だけで動きます。サポート版は R01 がコミットとタグ付けまで直接行うため、R02・R03 は動きません。

## 2. 全体の流れ

サポート版を先に出し、最新版を最後に出します。
最新版は機能追加を含み片付くのが遅いことと、Release の表示順が「最新 → サポート」だと利用者が最新版を取り違えるためです。

| 段階 | サポート版 (support/vXX) | 最新版 (develop → master) |
| :-- | :-- | :-- |
| 1. バージョン更新 | R01 を **support/vXX** を選んで実行 (コミット+タグまで自動) | R01 を **develop** を選んで実行 (リリース PR を作成) |
| 2. 検査・タグ付け | − | R02 が PR を検査。PR をマージすると R03 がタグを付ける |
| 3. 自動で動くもの | タグ作成で R04 (npm) と R05 (ドラフト Release) | タグ作成で R04 (npm) と R05 (ドラフト Release + Release Notes 本文) |
| 4. Release Notes | R06 を実行 (`prs` 必須、`update_draft` を true) → 本文を確認・修正 | 本文を確認・修正 (やり直したいときだけ R06) |
| 5. 公開 | ドラフトを **Publish** (最新版より先) | ドラフトを **Publish** (最後。「Set as latest」はここだけ) |
| 6. 関連リリースの完成 | − | R07 を最新版のタグで実行 |
| 7. Changelog | R08 を実行 (`prs` 必須) | R08 を実行 (サポート版の 🎣 行を後追いで補う)。**新メジャーのときは `end_of_support` を true** |
| 8. 英語の手直し | − | 英語版 (GitHub EN / GitLab En) の Changelog を英語に直す |
| 9. UpdateInfo | − | R09 を最新版のタグで実行 |

実行の順序は 1. サポート版 → 1. 最新版 → 5. サポート版 → 5. 最新版 → 6 → 7. サポート版 → 7. 最新版 → 8 → 9 です。
サポート版が無い回は、最新版の列だけを上から順に行います。

## 3. 手順

### 3-1. サポート版 (support/vXX) — 先に行う

1. **R01** を「Use workflow from: `support/vXX`」で実行する。
   - `version`: 例 `52.7.2` / `summary`: 更新内容。
   - コミットとタグ (`v52.7.2`) の作成まで自動で行われる。
2. **自動**: R04 が npm へ公開し、R05 が Assets を検証してドラフト Release を作る。
   - サポート版は取り込む PR を自動判定できないため、Release Notes 本文はまだ空 (`[DRAFT]` の文言のまま)。
3. **R06** を実行して Release Notes の下書きを作る。
   - `tag`: `v52.7.2` / `prs`: `PR番号:項目番号+項目番号` をカンマ区切り (例: `2333:2`、複数なら `2333:2,2340`) / `update_draft`: true。
   - サポート版の PR 番号は develop 側と同じ番号を指定する。
4. ドラフト Release の本文と Assets を確認し、必要なら本文を手で直す。
5. 最新版より**先に** Release を **Publish** する (「Set as latest」は付けない)。

### 3-2. 最新版 (develop → master)

1. **R01** を「Use workflow from: `develop`」で実行する。
   - `version`: 例 `53.4.0` / `summary`: 更新内容。
   - develop へコミットし、master 宛てのリリース PR を作る。
2. **自動**: R02 が PR のバージョン整合を検査する。失敗したら指摘どおりに直して PR を更新する。
3. リリース PR をマージする。
4. **自動**: R03 が develop へ逆マージし、master にタグを付ける。続けて R04 (npm) と R05 (ドラフト Release + Release Notes 本文) が動く。
5. ドラフト Release の本文と Assets を確認する。
   - 重要度・原因バージョン・Backport は、リリース PR の承認時に記入した内容が本文に反映される。
   - 本文を作り直したいときは **R06** を実行する (`update_draft` を true)。
6. 最後に Release を **Publish** する。「Set as latest」はこの最新版だけに付ける。

### 3-3. 公開後 (どの場合も同じ)

1. **R07** を**最新版のタグ**で実行する。
   - まず `apply` を false のまま実行して差分を確認し、問題なければ true で再実行する。
   - サポート版 Release 本文の 🎣 Related Releases が完成する。
2. **R08** を**サポート版 → 最新版**の順に実行する。
   - `tag`: 対象タグ / `prs`: サポート版のみ必須 (R06 と同じ指定) / `dry_run`: 最初は true。
   - **新メジャーの最初に公開した Release のときだけ `end_of_support` を true にする** (3-4 参照)。それ以外は false のまま。
   - 差分の要約を確認してから `dry_run` を false にして再実行すると、4 つの Wiki (GitHub 日本語・英語、GitLab Ja・En) へ反映される。
   - Changelog のほかに、SecurityPolicy の Latest Version (GitHub 英語・GitLab Ja・En) も更新される。
   - 最新版の実行時に、先に反映したサポート版エントリへ 🎣 行が補われる。
3. 英語版 (GitHub EN / GitLab En) の Changelog を**英語に直す**。
   - R08 は本文を日本語のまま反映する。UpdateInfo の英語はここで直した内容を使う。
4. **R09** を**最新版のタグ**で実行する。
   - `dry_run` を true のまま実行して差分を確認し、問題なければ false で再実行する。
   - マイナーバージョンが上がったときだけ UpdateInfo が変更される (パッチは「変更なし」で終わる)。
   - 冒頭の箇条書きは各言語の Changelog の ⭐ 行、Documentation は Release 本文から作る。
   - 実行ログの `::warning::` (英訳が分からないリンク名など) を確認し、必要なら Wiki を直接直す。

### 3-4. 新メジャーのとき (終了処理: R11)

新メジャーの初回リリース (`vNN.0.0`など) では、サポートを終了するメジャーが出ます。
3-3 の手順 2 で R08 の **`end_of_support` を true** にすると、R08 の Changelog 反映のあとに R11 が続けて実行されます。

R11 が行うこと (どれも反映済みなら何もしないので、再実行しても重複しない):

1. SecurityPolicy を更新する。
   - 終了するメジャー: 最終バージョンに `(final)`、❌、End of Support を「日付 / Launched vNN」(GitLab は `<br>`) にする。
   - 次に終了するメジャー: ✔️ を ⚠️ にする。
   - 新メジャーの行を追加し、「更新を終了した範囲」「終了予定」の説明文を更新する。
2. DeprecatedVersionBugs (4 つの Wiki) へ、終了するメジャーの節 (`(現状なし)` / `(Nothing)`) を追加する。既に節があるメジャーは変更しない。
3. 終了するメジャーの最終バージョンの Changelog (4 つの Wiki) の先頭に Warning ブロックを追加する (エントリの他の部分は変更しない)。
4. 終了するメジャーの最終バージョンの Release 本文に `## ⚠️ Warning` を追加する。

注意:

- 終了するメジャーの最終バージョンの Changelog が、R08 で反映済みであること (3 で必要)。
- 終了するメジャーと最終タグは、更新後の SecurityPolicy の「Launched vNN」と「(final)」から自動で読む。
- `dry_run` は R08 と同じ値が R11 に引き継がれる。Release 本文の変更は、dry_run が false のときだけ反映される。
- **R08 はメジャーバージョンを上げるリリースに未対応** (下の「4. 注意」)。対応するまでは、新メジャーの Changelog を手で作り、`end_of_support` の代わりに **R11 を単独で実行**する (`tag`: 新メジャーのタグ。例 `v54.0.0`)。

### 3-5. 終了済みバージョンに及ぶ不具合 (R10)

不具合の原因バージョンが、サポートを終了したバージョンに及ぶときは、**R10** で DeprecatedVersionBugs (4 つの Wiki) へ追加する。
追加先の節 (`## vNN`) は、原因・修正のバージョンから自動で決まる。

| 入力 | 内容 | 例 |
| :-- | :-- | :-- |
| `origin` | 原因バージョン。この版以降の、節のある版に載る | `v38.0.0` |
| `fix` | ページに表示する修正バージョン (カンマ区切り) | `v51.2.2` / `v49.3.2,v49.4.2` |
| `links` | Fix リンク。PR 番号か比較範囲 (カンマ区切り) | `2256` / `2178,2189` / `v49.6.1...v49.6.2` |
| `also_fixed` | 表示以外で修正が入っているバージョン (Related Releases の残り) | `v50.5.5,v44.5.20` |
| `text_ja` / `text_en` | 内容 (不具合が「起きる」側の文)。改行は `\n`。入れた言語だけ反映する | |
| `note_ja` / `note_en` | 補足 (※ の行。任意) | |

- 「修正済みのバージョン」(`fix` と `also_fixed` に挙げたもの) があるメジャーの節には載らない。最終パッチに修正が入っているため。
- 日本語を入れると GitHub 日本語と GitLab Ja、英語を入れると GitHub 英語と GitLab En に反映される。
- まず `dry_run` を true で実行し、差分で追加先の節を確認する。

### 3-6. 旧メジャーがサポート版へ移るとき (R12 / R13)

新メジャーの初回リリース (`vNN.0.0` など) で、直前のメジャー (`vXX`) は `support/vXX` で管理されます。
このとき、`vXX` 側に残っている「最新版」前提のリンクを、サポート版向けに付け替えます。
どちらも **`major_version` に `vXX` (旧メジャー。例 `v53`) を指定**します。

| workflow | 書き換え対象 | 書き換え内容 |
| :-- | :-- | :-- |
| R12 | `vXX` の全 Release 本文 (ドラフトを除く) | 件数バッジ `/{tag}/master` → `/{tag}/support/vXX`<br>比較リンク `{tag}...master` → `{tag}...support/vXX`<br>`Changelog-latest` → `Changelog-vXX` |
| R13 | GitHub Wiki (日本語・英語)・GitLab Wiki (Ja/En) | `Changelog-latest.md` を `Changelog-vXX.md` として複製 (複製先は `master` → `support/vXX`、新メジャーへの案内リンクも付与)<br>他の全ページの `Changelog-latest` → `Changelog-vXX` (SecurityPolicy・HowToUpdate など一部ページは除外) |

手順:

1. `support/vXX` ブランチが作成済みであることを確認する (R12 が書き換えるバッジのリンク先)。
2. **R12 を実行する。** こちらも `dry_run` を true で差分を確認してから false で再実行する。
   - 対象文字列が無い Release は「変更なし」となり、そのまま残る。
3. **R13 を実行する。** `dry_run` を true のまま差分を確認し、問題なければ false で再実行する。
   - 複製元は `Changelog-latest` なので、**新メジャーの Changelog を作る前** (R08 の実行前) に行う。
   - 除外ページを追加したい場合は `exclude_files` に basename を指定する (例: `Home.md`)。
4. 新メジャーの `Changelog-latest` を手で作成し、R08 を実行する (3-4 参照)。

注意:

- R12・R13 は**メジャー単位の一括置換**で、パッチごとの実行は不要。再実行しても、置換後の文字列は対象にならないため重複しない。
- R13 の `Changelog-vXX` 複製は、既にファイルがある場合は上書きされる。実行後に手直しした場合は、再実行しないこと。
- R11 (終了処理) は Release 本文の Warning 追加のみで、R12 の書き換えとは干渉しない。実行順は問わない。

## 4. 注意

- Release は公開後に Assets を変更できない (immutable)。**R05 の検証結果を確認してから Publish する**。
- Release Notes の本文は公開後も修正できる。Changelog は本文を元に作るため、本文を直した後に R08 を実行する。
  - 英語の手直しをした Changelog に R08 を再実行すると、そのエントリは日本語に戻る。再実行するときは、英語の手直しをやり直すこと。
- R05 の再実行は、既に Release (ドラフトを含む) がある場合はエラーになる。ドラフトを作り直すときは、ドラフト Release を削除してから実行する。
- メジャーバージョンを上げるリリースは、R08 の Changelog 生成が未対応でエラーになる。旧メジャーの `Changelog-latest` のアーカイブは R13 (3-6) で行えるが、新メジャーの Changelog は手で作る。終了処理は R11 を単独で実行する。
- R05・R06・R07・R12 は同じ書き込み待ち行列 (`draft-release-writes`) を使うため、同時に実行しても順番に処理される。
- R08・R09・R10・R13 は同じ Wiki へ書き込むため、同じ待ち行列 (`release-changelog`) で順番に処理される。R11 は別の待ち行列 (R08 から呼び出されるときに固まらないため) なので、R08 と別々に起動したときは重ならないように順に実行すること。