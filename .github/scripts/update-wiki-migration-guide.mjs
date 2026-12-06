#!/usr/bin/env node
/**
 * .github/scripts/update-wiki-migration-guide.mjs
 *
 * 新メジャーの初回リリース時に、Wiki の MigrationGuide へ「## ⭐ vXX -> vNN」の節を追加する。
 *   対象: GitHub Wiki 日本語 / 英語 (danoniplus-docs) / GitLab Wiki Ja・En
 *
 * 追加する内容 (既存ページの書式に合わせる):
 *   ja: ## ⭐ v53 -> v54
 *       ReleasesのFiles Changedの項目を参照してください。
 *   en: ## ⭐ v53 -> v54
 *
 *       See the "Files Changed" section of the "Changelog".
 *
 * 追加位置は、既存の最初の「## ⭐ vA -> vB」の直前 (= 一番新しい節が先頭)。
 * 再実行しても重複しない (同じ節があれば何もしない)。
 * 想定と違う構成 (節が無い / 先頭の節が --from で終わっていない) のときは何も書き換えずエラー終了する。
 *
 * 使い方:
 *   node .github/scripts/update-wiki-migration-guide.mjs --file wiki-gh-main/MigrationGuide.md \
 *        --from v53 --to v54 --lang ja [--dry-run]
 */
import fs from 'node:fs';

const fail = (msg) => {
    console.error(`::error::${msg}`);
    process.exit(1);
};

const o = {};
const valued = { '--file': 'file', '--from': 'from', '--to': 'to', '--lang': 'lang' };
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--dry-run') {
        o.dryRun = true;
        continue;
    }
    const key = valued[argv[i]];
    if (!key) fail(`未知の引数: ${argv[i]}`);
    if (argv[i + 1] === undefined || argv[i + 1].startsWith('--')) fail(`${argv[i]} の値を指定してください`);
    o[key] = argv[++i];
}
for (const k of ['file', 'from', 'to', 'lang']) if (!o[k]) fail(`--${k} を指定してください`);
const from = /^v(\d+)$/.exec(o.from);
const to = /^v(\d+)$/.exec(o.to);
if (!from || !to) fail('--from / --to は vNN 形式で指定してください');
if (Number(to[1]) !== Number(from[1]) + 1) fail(`--to (${o.to}) は --from (${o.from}) の次のメジャーを指定してください`);
if (!['ja', 'en'].includes(o.lang)) fail('--lang は ja か en を指定してください');

const raw = fs.readFileSync(o.file, 'utf8');
const crlf = raw.includes('\r\n');
const lines = raw.replace(/\r\n/g, '\n').split('\n');

const HEAD = /^## ⭐ v(\d+) -> v(\d+)\s*$/;
const heads = lines.map((l, i) => (HEAD.test(l) ? i : -1)).filter((i) => i >= 0);
if (!heads.length) fail(`${o.file}: 「## ⭐ vXX -> vNN」の節が見つかりません`);

const wanted = `## ⭐ ${o.from} -> ${o.to}`;
if (lines.some((l) => l.trimEnd() === wanted)) {
    console.log(`変更なし: ${o.file} には「${wanted}」が既にあります`);
    process.exit(0);
}

// 先頭の節が「前メジャー -> --from」であることを確認 (飛びや順序違いを検知)
const [, , topTo] = HEAD.exec(lines[heads[0]]);
if (Number(topTo) !== Number(from[1])) {
    fail(`${o.file}: 先頭の節が v${topTo} で終わっています (期待: ${o.from})。ページを確認してください`);
}

const block = o.lang === 'en'
    ? [wanted, '', 'See the "Files Changed" section of the "Changelog".', '']
    : [wanted, 'ReleasesのFiles Changedの項目を参照してください。', ''];
lines.splice(heads[0], 0, ...block);

const text = lines.join('\n');
if (!o.dryRun) fs.writeFileSync(o.file, crlf ? text.replace(/\n/g, '\r\n') : text);
console.log(`${o.file}: 「${wanted}」を追加${o.dryRun ? ' (dry-run)' : ''}`);
