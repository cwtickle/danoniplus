#!/usr/bin/env node
/**
 * .github/scripts/end-of-support.mjs
 *
 * 新しいメジャーのリリースで更新を終了するメジャーについて、次の作業を助ける。
 *
 *   list  終了したメジャーと、その最終タグを SecurityPolicy から読んで JSON で出す
 *         (update-wiki-security-policy.mjs で「Launched vNN」を記入したあとのページを使う)
 *         node end-of-support.mjs list --file wiki-gh-docs/SecurityPolicy.md --new-major v53
 *         -> [{"major":50,"tag":"v50.5.8"},{"major":44,"tag":"v44.5.28"}]
 *
 *   warn  最終バージョンの Release 本文に「## ⚠️ Warning」の節を追加する (既にあれば何もしない)
 *         node end-of-support.mjs warn --body release-body.md --major 50 --out release-body-new.md
 *         追加位置は「<!-- 変更ファイル一覧 -->」の直前 (見つからなければ「## 🔃 Files changed」の直前)。
 *         標準出力に changed / unchanged を出す。
 *
 *   changelog-warning  Wiki の Changelog ページの、最終バージョンのエントリの直前に Warning ブロックを追加する
 *         (既にあれば何もしない。エントリの他の部分は変更しない)
 *         node end-of-support.mjs changelog-warning --dir wiki-gh-main --tag v50.5.8 --major 50 --lang ja
 *         ページは Changelog-v50.md を探し、無ければ Changelog-latest.md を探す (見出し「## v50.5.8 (」があるほう)。
 *         --lang ja|en: ブロックの言語 (GitLab も同じ文面)。標準出力に changed / unchanged を出す。
 */
import fs from 'node:fs';

const fail = (msg) => {
    console.error(`::error::${msg}`);
    process.exit(1);
};

const escapeRegExp = (s) => (RegExp.escape ? RegExp.escape(s) : s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

const [, , cmd, ...rest] = process.argv;
const o = {};
const valued = { '--file': 'file', '--new-major': 'newMajor', '--body': 'body', '--major': 'major', '--out': 'out', '--dir': 'dir', '--tag': 'tag', '--lang': 'lang' };
for (let i = 0; i < rest.length; i++) {
    const key = valued[rest[i]];
    if (!key) fail(`未知の引数: ${rest[i]}`);
    o[key] = rest[++i];
}

if (cmd === 'list') {
    if (!o.file || !/^v\d+$/.test(o.newMajor ?? '')) fail('list: --file と --new-major (vNN) を指定してください');
    const text = fs.readFileSync(o.file, 'utf8').replace(/\r\n/g, '\n');
    const safeNewMajor = escapeRegExp(o.newMajor);
    const launched = new RegExp(`Launched \\**${safeNewMajor}\\b`);
    const out = [];
    for (const line of text.split('\n')) {
        if (!/^\|\s*v\d+\b/.test(line) || !launched.test(line)) continue;
        const major = Number(/^\|\s*v(\d+)\b/.exec(line)[1]);
        const tag = /\[(v\d+\.\d+\.\d+) \(final\)\]/.exec(line)?.[1];
        if (!tag) fail(`${o.file}: v${major} の最終バージョン「(final)」が読めません: ${line}`);
        out.push({ major, tag });
    }
    console.log(JSON.stringify(out));
} else if (cmd === 'warn') {
    if (!o.body || !/^\d+$/.test(o.major ?? '') || !o.out) fail('warn: --body, --major (数字), --out を指定してください');
    const raw = fs.readFileSync(o.body, 'utf8');
    const crlf = raw.includes('\r\n');
    const lines = raw.replace(/\r\n/g, '\n').split('\n');
    if (lines.some((l) => /^ {0,3}##\s+⚠️?\s*Warning/.test(l))) {
        fs.writeFileSync(o.out, raw);
        console.log('unchanged');
        process.exit(0);
    }
    const at = (() => {
        const marker = lines.findIndex((l) => l.trim() === '<!-- 変更ファイル一覧 -->');
        return marker >= 0 ? marker : lines.findIndex((l) => /^## 🔃 Files changed/.test(l));
    })();
    if (at < 0) fail('Release 本文に「<!-- 変更ファイル一覧 -->」も「## 🔃 Files changed」も見つかりません');
    const M = o.major;
    const block = [
        '## ⚠️ Warning',
        `- ver${M}の最終バージョンです。以後、不具合が発生しても修正は行われません。`,
        '後継バージョンの利用を推奨します。',
        '⇒ [Security Policy (セキュリティポリシー)](https://github.com/cwtickle/danoniplus/security/policy)',
        `⇒ [サポートを終了したバージョンの不具合情報](https://github.com/cwtickle/danoniplus/wiki/DeprecatedVersionBugs#v${M})`,
        '',
    ];
    lines.splice(at, 0, ...block);
    const text = lines.join('\n');
    fs.writeFileSync(o.out, crlf ? text.replace(/\n/g, '\r\n') : text);
    console.log('changed');
} else if (cmd === 'changelog-warning') {
    if (!o.dir || !/^v\d+\.\d+\.\d+$/.test(o.tag ?? '') || !/^\d+$/.test(o.major ?? '') || !['ja', 'en'].includes(o.lang)) {
        fail('changelog-warning: --dir, --tag (vX.Y.Z), --major (数字), --lang (ja|en) を指定してください');
    }
    const headRe = new RegExp(`^## ${o.tag.replace(/\./g, '\\.')} \\(`);
    const file = [`Changelog-v${o.major}`, 'Changelog-latest']
        .map((page) => `${o.dir}/${page}.md`)
        .find((f) => fs.existsSync(f) && fs.readFileSync(f, 'utf8').split('\n').some((l) => headRe.test(l)));
    if (!file) fail(`${o.dir} に ${o.tag} の Changelog エントリがありません。先に Changelog (R08) を反映してください`);
    const raw = fs.readFileSync(file, 'utf8');
    const crlf = raw.includes('\r\n');
    const lines = raw.replace(/\r\n/g, '\n').split('\n');
    const head = lines.findIndex((l) => headRe.test(l));
    // 見出しの直前 (空行を除く) の塊が Warning ブロックなら、追加済み
    let i = head - 1;
    while (i >= 0 && lines[i].trim() === '') i--;
    let top = i;
    while (top - 1 >= 0 && lines[top - 1].trim() !== '') top--;
    if (i >= 0 && /^## \[Warning\]/.test(lines[top])) {
        console.log(`unchanged: ${file}`);
        process.exit(0);
    }
    const M = `v${o.major}`;
    const block = o.lang === 'en'
        ? ['## [Warning] Defect information for unsupported versions', `- See [Defect information for unsupported versions#${M}](./DeprecatedVersionBugs#${M}).`, '']
        : ['## [Warning] 更新終了後の不具合情報', `- [更新を終了したバージョンの不具合情報#${M}](./DeprecatedVersionBugs#${M}) を参照`, ''];
    lines.splice(head, 0, ...block);
    const text = lines.join('\n');
    fs.writeFileSync(file, crlf ? text.replace(/\n/g, '\r\n') : text);
    console.log(`changed: ${file}`);
} else {
    fail('サブコマンドは list / warn / changelog-warning のいずれかを指定してください');
}
