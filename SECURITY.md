**[English](https://github.com/cwtickle/danoniplus-docs/wiki/SecurityPolicy) | Japanese**

| [< 更新を終了したバージョンの不具合情報](https://github.com/cwtickle/danoniplus/wiki/DeprecatedVersionBugs) | **Security Policy** | [リリース情報の構造 >](https://github.com/cwtickle/danoniplus/wiki/AboutReleaseInfo) |

# Security Policy

## Supported Versions / サポートバージョン

- 修正対象のバージョンは下記の通りです。
- 基本的には、同一メジャーバージョンの最新版がサポート対象です。
- v1 ～ v48, v50 ～ v51 は**更新を終了しました。**  
  v52 の更新終了時期は v55 リリース開始時を予定しています。（変更可能性あり）  
  バージョン別の更新継続可否は現状、[ライフサイクルポリシー](https://github.com/cwtickle/danoniplus/wiki/LifecyclePolicy)に従います。
- 各バージョンの概要は[更新情報](https://github.com/cwtickle/danoniplus/wiki/UpdateInfo)に記載しています。

:heavy_check_mark: サポート中 /
:warning: 近日中に更新終了予定 /
:x: 更新終了 /  
:anchor: 通常より長いサポート期間があるバージョン

| Version      | Supported          | Latest Version                                                                 | Logs                                                                   | First Release | End of Support   |
| ------------ | ------------------ | ------------------------------------------------------------------------------ | ---------------------------------------------------------------------- | ------------- | ---------------- |
| v54 :anchor: | :heavy_check_mark: | [v54.5.3](https://github.com/cwtickle/danoniplus/releases/tag/v54.5.3) | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-latest) | 2026-12-08 | (At Release v63) |
| v53          | :heavy_check_mark: | [v53.6.4](https://github.com/cwtickle/danoniplus/releases/tag/v53.6.4)         | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v53) | 2026-11-16    | (At Release v56) |
| v52          | :warning: | [v52.7.6](https://github.com/cwtickle/danoniplus/releases/tag/v52.7.6)         | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v52) | 2026-11-01    | (At Release v55) |
| v51          | :x:          | [v51.4.5 (final)](https://github.com/cwtickle/danoniplus/releases/tag/v51.4.5)         | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v51) | 2026-09-23    | 2026-12-08 / Launched v54 |
| v50          | :x:                | [v50.5.8 (final)](https://github.com/cwtickle/danoniplus/releases/tag/v50.5.8)         | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v50) | 2026-08-25    | 2026-11-16 / Launched v53 |
| v49 :anchor: | :heavy_check_mark: | [v49.6.12](https://github.com/cwtickle/danoniplus/releases/tag/v49.6.12)         | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v49) | 2026-06-23    | (At Release **v58**) |

<details>
<summary>End of support version / 過去バージョン</summary>

| Version      | Supported | Latest Version                                                                   | Logs                                                                | First Release | End of Support |
| ------------ | --------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------- | ------------- | -------------- |
| v48          | :x:                | [v48.5.10 (final)](https://github.com/cwtickle/danoniplus/releases/tag/v48.5.10)         | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v48) | 2026-05-17    | 2026-09-23 / Launched v51 |
| v47          | :x:                | [v47.6.12 (final)](https://github.com/cwtickle/danoniplus/releases/tag/v47.6.12)         | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v47) | 2026-04-19    | 2026-08-25 / Launched v50 |
| v46          | :x:                | [v46.7.3 (final)](https://github.com/cwtickle/danoniplus/releases/tag/v46.7.3)         | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v46) | 2026-03-12    | 2026-06-23 / Launched v49 |
| v45          | :x:                | [v45.5.13 (final)](https://github.com/cwtickle/danoniplus/releases/tag/v45.5.13)         | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v45) | 2026-02-26    | 2026-05-17 / Launched v48 |
| v44 :anchor: | :x:                | [v44.5.28 (final)](https://github.com/cwtickle/danoniplus/releases/tag/v44.5.28)         | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v44) | 2026-02-07    | 2026-11-16 / Launched v53 |
| v43          | :x:                | [v43.6.12 (final)](https://github.com/cwtickle/danoniplus/releases/tag/v43.6.12)         | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v43) | 2025-09-15    | 2026-03-12 / Launched v46 |
| v42          | :x:                | [v42.5.13 (final)](https://github.com/cwtickle/danoniplus/releases/tag/v42.5.13)         | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v42) | 2025-05-24    | 2026-02-26 / Launched v45 |
| v41          | :x:                | [v41.4.16 (final)](https://github.com/cwtickle/danoniplus/releases/tag/v41.4.16)         | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v41) | 2025-04-12    | 2026-02-07 / Launched v44 |
| v40          | :x:                | [v40.7.7 (final)](https://github.com/cwtickle/danoniplus/releases/tag/v40.7.7)         | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v40) | 2025-03-01    | 2025-09-15 / Launched v43 |
| v39 :anchor: | :x:                | [v39.8.23 (final)](https://github.com/cwtickle/danoniplus/releases/tag/v39.8.23)         | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v39) | 2025-02-01    | 2026-05-17 / Launched **v48** |
| v38          | :x:                | [v38.3.4 (final)](https://github.com/cwtickle/danoniplus/releases/tag/v38.3.4)         | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v38) | 2024-11-04    | 2025-04-12 / Launched v41 |
| v37          | :x:                | [v37.8.9 (final)](https://github.com/cwtickle/danoniplus/releases/tag/v37.8.9)         | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v37)    | 2024-06-15    | 2025-03-01 / Launched v40 |
| v36          | :x:                | [v36.6.11 (final)](https://github.com/cwtickle/danoniplus/releases/tag/v36.6.11)         | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v36)    | 2024-04-15    | 2025-02-01 / Launched v39 |
| v35          | :x:                | [v35.5.7 (final)](https://github.com/cwtickle/danoniplus/releases/tag/v35.5.7) | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v35)    | 2024-01-28    | 2024-11-04 / Launched v38      |
| v34 :anchor: | :x:          | [v34.7.17 (final)](https://github.com/cwtickle/danoniplus/releases/tag/v34.7.17)       | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v34)    | 2023-09-24    | 2025-09-15 / Launched **v43** |
| v33          | :x:       | [v33.7.8 (final)](https://github.com/cwtickle/danoniplus/releases/tag/v33.7.8)   | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v33) | 2023-07-29    | 2024-04-15 / Launched v36     |
| v32          | :x:       | [v32.7.7 (final)](https://github.com/cwtickle/danoniplus/releases/tag/v32.7.7)   | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v32) | 2023-05-07    | 2024-01-28 / Launched v35     |
| v31          | :x:       | [v31.7.7 (final)](https://github.com/cwtickle/danoniplus/releases/tag/v31.7.7)   | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v31) | 2023-03-20    | 2023-09-24 / Launched v34     |
| v30          | :x:       | [v30.6.3 (final)](https://github.com/cwtickle/danoniplus/releases/tag/v30.6.3)   | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v30) | 2023-02-10    | 2023-07-29 / Launched v33     |
| v29 :anchor: | :x:       | [v29.4.15 (final)](https://github.com/cwtickle/danoniplus/releases/tag/v29.4.15) | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v29) | 2022-11-05    | 2024-11-04 / Launched **v38**     |
| v28          | :x:       | [v28.6.7 (final)](https://github.com/cwtickle/danoniplus/releases/tag/v28.6.7)   | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v28) | 2022-08-21    | 2023-03-20 / Launched v31     |
| v27          | :x:       | [v27.8.7 (final)](https://github.com/cwtickle/danoniplus/releases/tag/v27.8.7)   | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v27) | 2022-03-18    | 2023-02-10 / Launched v30     |
| v26          | :x:       | [v26.7.6 (final)](https://github.com/cwtickle/danoniplus/releases/tag/v26.7.6)   | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v26) | 2022-01-30    | 2022-11-05 / Launched v29     |
| v25          | :x:       | [v25.5.10 (final)](https://github.com/cwtickle/danoniplus/releases/tag/v25.5.10) | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v25) | 2022-01-04    | 2022-08-21 / Launched v28     |
| v24 :anchor: | :x:       | [v24.6.19 (final)](https://github.com/cwtickle/danoniplus/releases/tag/v24.6.19) | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v24) | 2021-10-24    | 2023-07-29 / Launched **v33**     |
| v23          | :x:       | [v23.5.6 (final)](https://github.com/cwtickle/danoniplus/releases/tag/v23.5.6)   | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v23) | 2021-09-04    | 2022-01-30 / Launched v26     |
| v22          | :x:       | [v22.5.6 (final)](https://github.com/cwtickle/danoniplus/releases/tag/v22.5.6)   | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v22) | 2021-04-28    | 2022-01-04 / Launched v25     |
| v21          | :x:       | [v21.5.6 (final)](https://github.com/cwtickle/danoniplus/releases/tag/v21.5.6)   | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v21) | 2021-03-12    | 2021-10-24 / Launched v24     |
| v20          | :x:       | [v20.5.4 (final)](https://github.com/cwtickle/danoniplus/releases/tag/v20.5.4)   | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v20) | 2021-02-12    | 2021-09-04 / Launched v23     |
| v19 :anchor: | :x:       | [v19.5.17 (final)](https://github.com/cwtickle/danoniplus/releases/tag/v19.5.17) | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v19) | 2021-01-17    | 2022-08-21 / Launched **v28**     |
| v18          | :x:       | [v18.9.6 (final)](https://github.com/cwtickle/danoniplus/releases/tag/v18.9.6)   | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v18) | 2020-10-25    | 2021-03-12 / Launched v21     |
| v17          | :x:       | [v17.5.9 (final)](https://github.com/cwtickle/danoniplus/releases/tag/v17.5.9)   | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v17) | 2020-09-27    | 2021-02-12 / Launched v20     |
| v16          | :x:       | [v16.4.10 (final)](https://github.com/cwtickle/danoniplus/releases/tag/v16.4.10) | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v16) | 2020-08-06    | 2021-01-17 / Launched v19     |
| v15          | :x:       | [v15.7.5 (final)](https://github.com/cwtickle/danoniplus/releases/tag/v15.7.5)   | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v15) | 2020-05-13    | 2020-10-25 / Launched v18     |
| v14 :anchor: | :x:       | [v14.5.21 (final)](https://github.com/cwtickle/danoniplus/releases/tag/v14.5.21) | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v14) | 2020-04-29    | 2021-09-04 / Launched **v23**     |
| v13          | :x:       | [v13.6.8 (final)](https://github.com/cwtickle/danoniplus/releases/tag/v13.6.8)   | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v13) | 2020-03-29    | 2020-08-06 / Launched v16     |
| v12          | :x:       | [v12.3.6 (final)](https://github.com/cwtickle/danoniplus/releases/tag/v12.3.6)   | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v12) | 2020-02-09    | 2020-05-13 / Launched v15     |
| v11          | :x:       | [v11.4.5 (final)](https://github.com/cwtickle/danoniplus/releases/tag/v11.4.5)   | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v11) | 2019-12-14    | 2020-04-18     |
| v10          | :x:       | [v10.5.5 (final)](https://github.com/cwtickle/danoniplus/releases/tag/v10.5.5)   | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v10) | 2019-11-04    | 2020-02-10     |
| v9 :anchor:  | :x:       | [v9.4.27 (final)](https://github.com/cwtickle/danoniplus/releases/tag/v9.4.27)   | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v9)  | 2019-10-08    | 2021-01-17 / Launched **v19**     |
| v8           | :x:       | [v8.7.10 (final)](https://github.com/cwtickle/danoniplus/releases/tag/v8.7.10)   | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v8)  | 2019-09-08    | 2019-12-14     |
| v7           | :x:       | [v7.9.13 (final)](https://github.com/cwtickle/danoniplus/releases/tag/v7.9.13)   | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v7)  | 2019-07-08    | 2019-11-04     |
| v6           | :x:       | [v6.6.13 (final)](https://github.com/cwtickle/danoniplus/releases/tag/v6.6.13)   | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v6)  | 2019-06-22    | 2019-11-04     |
| v5           | :x:       | [v5.12.17 (final)](https://github.com/cwtickle/danoniplus/releases/tag/v5.12.17) | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v5)  | 2019-05-16    | 2019-12-14     |
| v4           | :x:       | [v4.10.22 (final)](https://github.com/cwtickle/danoniplus/releases/tag/v4.10.22) | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v4)  | 2019-04-25    | 2019-10-08     |
| v3           | :x:       | [v3.13.9 (final)](https://github.com/cwtickle/danoniplus/releases/tag/v3.13.9)   | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v3)  | 2019-02-25    | 2019-06-18     |
| v2           | :x:       | [v2.9.11 (final)](https://github.com/cwtickle/danoniplus/releases/tag/v2.9.11)   | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v2)  | 2019-01-18    | 2019-06-18     |
| v1           | :x:       | [v1.15.17 (final)](https://github.com/cwtickle/danoniplus/releases/tag/v1.15.17) | [:memo:](https://github.com/cwtickle/danoniplus/wiki/Changelog-v1)  | 2018-11-25    | 2019-10-08     |

</details>

## Reporting a Vulnerability / 脆弱性・不具合情報

- 修正内容の詳細は [Release](https://github.com/cwtickle/danoniplus/releases) をご覧ください。
- 更新終了したバージョンについては、不具合が残っている可能性があります。  
  [アップグレードガイド](https://github.com/cwtickle/danoniplus/wiki/MigrationGuide)、[本体のバージョンアップ](https://github.com/cwtickle/danoniplus/wiki/HowToUpdate)を参照して、  
  本体の更新を検討してください。
- 更新を終了したバージョンの不具合情報は、[Wiki にてまとめています](https://github.com/cwtickle/danoniplus/wiki/DeprecatedVersionBugs)。

| [< 更新を終了したバージョンの不具合情報](https://github.com/cwtickle/danoniplus/wiki/DeprecatedVersionBugs) | **Security Policy** | [リリース情報の構造 >](https://github.com/cwtickle/danoniplus/wiki/AboutReleaseInfo) |
