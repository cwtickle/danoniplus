#!/usr/bin/env node
/**
 * .github/scripts/new-changelog-latest.mjs
 *
 * R13 が Changelog-latest を Changelog-vXX へ複製したあと、Changelog-latest を
 * 新メジャー (vNN) 用の「エントリが 0 件のページ」に作り直す。
 *   - バージョンエントリ (## vX.Y.Z (… 〜) をすべて取り除く
 *   - Files changed 節は見出しだけにする (中身は R08 が最初のエントリを反映するときに生成する)
 *   - メジャー表示を vXX -> vNN に変更する
 *       `| **vNN** | [**vXX ->**](./Changelog-vXX)` (ヘッダーと末尾の 2 か所)
 *       `🔖 [0 Releases](…tag%3AvNN)` / Update Info へのリンクのアンカー (-vNN-changelog)
 * ヘッダー・凡例・末尾の案内は元のページのまま残す。
 * 目印が見つからないときは何も書き換えずエラー終了する。
 *
 * 使い方: node new-changelog-latest.mjs --file Changelog-latest.md --major v53 --next v54
 */
import fs from 'node:fs';

const fail = (msg) => {
    console.error(`::error::${msg}`);
    process.exit(1);
};
const warn = (msg) => console.error(`::warning::${msg}`);

const o = {};
const valued = { '--file': 'file', '--major': 'major', '--next': 'next' };
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
    const key = valued[argv[i]];
    if (!key) fail(`未知の引数: ${argv[i]}`);
    o[key] = argv[++i];
}
const oldMatch = /^v(\d+)$/.exec(o.major ?? '');
const newMatch = /^v(\d+)$/.exec(o.next ?? '');
if (!o.file || !oldMatch || !newMatch) fail('--file, --major (vXX), --next (vNN) を指定してください');
const OLD = Number(oldMatch[1]);
const NEW = Number(newMatch[1]);
if (NEW !== OLD + 1) fail(`--next (${o.next}) は --major (${o.major}) の次のメジャーを指定してください`);

const raw = fs.readFileSync(o.file, 'utf8');
const crlf = raw.includes('\r\n');
const lines = raw.replace(/\r\n/g, '\n').split('\n');

const ENTRY_HEAD = /^## v\d+\.\d+\.\d+ \(/;
const NAV = /^\|\s*\*\*v(\d+)\*\*\s*\|/;

// ---- 範囲の特定 (ヘッダー / エントリ / 末尾の案内)
const first = lines.findIndex((l) => ENTRY_HEAD.test(l));
if (first < 0) fail(`${o.file}: バージョン見出し (## vX.Y.Z (…) が見つかりません (作り直し済みのページではありませんか)`);
const footer = lines.findLastIndex((l) => NAV.test(l));
if (footer <= first) fail(`${o.file}: 末尾の「| **vNN** |」行が見つかりません`);
const entries = lines.slice(first, footer).filter((l) => ENTRY_HEAD.test(l)).length;
const dropped = lines.slice(first, footer).filter((l) => /^## /.test(l) && !ENTRY_HEAD.test(l));
if (dropped.length) console.log(`::notice::${o.file}: エントリ以外の節も除去しました: ${dropped.join(' / ')}`);

const head = lines.slice(0, first);
const files = head.findIndex((l) => /^## 🔃 Files changed/.test(l));
if (files < 0) fail(`${o.file}: 「## 🔃 Files changed」の節が見つかりません`);
const legend = head.findIndex((l, i) => i > files && /^⭐ New Features/.test(l));
if (legend < 0) fail(`${o.file}: Files changed 節の終端 (「⭐ New Features」の凡例行) が見つかりません`);

// ---- 置換
let navCount = 0;
let releasesDone = false;
let anchorDone = false;

const nav = (line) => {
    if (Number(NAV.exec(line)[1]) !== OLD) fail(`${o.file}: 案内行のメジャーが v${OLD} ではありません: ${line}`);
    navCount++;
    return line
        .replace(`**v${OLD}**`, `**v${NEW}**`)
        .replace(/\[\*\*v\d+ ->\*\*\]\(([^)]*?)Changelog-v\d+\)/, (_, dir) => `[**v${OLD} ->**](${dir}Changelog-v${OLD})`);
};

const fixHeader = (l) => {
    if (NAV.test(l)) return nav(l);
    const s = l.replace(/(🔖 \[)\d+( Releases\]\([^)]*?tag%3A)v\d+\)/, (_, a, b) => `${a}0${b}v${NEW})`);
    if (s !== l) releasesDone = true;
    const t = s.replace(`-v${OLD}-changelog`, `-v${NEW}-changelog`);
    if (t !== s) anchorDone = true;
    return t;
};

const newHead = [
    ...head.slice(0, files),
    `## 🔃 Files changed (v${NEW})`,
    '',
    ...head.slice(legend),
].map(fixHeader);
while (newHead.length && newHead[newHead.length - 1].trim() === '') newHead.pop();

const result = [...newHead, '', ...lines.slice(footer).map((l) => (NAV.test(l) ? nav(l) : l))];

if (!releasesDone) fail(`${o.file}: 「🔖 [N Releases](…tag%3AvXX)」の行が見つかりません (R08 が件数を更新できなくなるため中止)`);
if (!anchorDone) warn(`${o.file}: Update Info へのリンク (-v${OLD}-changelog) が見つかりませんでした。手で確認してください`);
if (navCount !== 2) warn(`${o.file}: 「| **vNN** |」の案内行が ${navCount} 件でした (通常は 2 件)`);

const text = result.join('\n');
fs.writeFileSync(o.file, crlf ? text.replace(/\n/g, '\r\n') : text);
console.log(`${o.file}: v${NEW} 用に作り直し (エントリ ${entries} 件を除去 / Files changed は見出しのみ)`);