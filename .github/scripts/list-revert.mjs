/**
 * PR のタイトル (第1引数) と本文 (標準入力) が Revert PR なら、取り消し先 PR 番号を出力する。
 * 判定は collect と同じ release-markdown.mjs の revertOf を使う (R01 プレビュー用)。
 */
import fs from 'node:fs';
import { revertOf } from './release-markdown.mjs';

const target = revertOf(process.argv[2] ?? '', fs.readFileSync(0, 'utf8'), process.env.REPO);
if (target !== null) console.log(target);
