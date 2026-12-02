#!/usr/bin/env node
/**
 * .github/scripts/update-wiki-security-policy.mjs
 *
 * Wiki の SecurityPolicy (サポートバージョン表) を、リリースしたタグに合わせて更新する。
 *   対象: GitHub Wiki 英語 (danoniplus-docs: SecurityPolicy) / GitLab Wiki Ja・En (Security-Policy)
 *   (日本語の GitHub は SECURITY.md であり、bump-version.mjs が更新する)
 *
 * 動作:
 *   A. 既存メジャーのリリース (パッチ・マイナー・サポート版)
 *        その行の Latest Version (と GitLab の Preview) だけを新しいタグへ差し替える。
 *        表の版より古い (または同じ) タグのときは何もしない。
 *   B. 新しいメジャーのリリース (表に行が無く、最大メジャーより大きい)
 *        1. 新メジャーの行を表の先頭へ追加 (5n+4 は :anchor: / 9 メジャー先まで延長サポート、他は 3 メジャー先)
 *        2. 直前メジャーの Logs を Changelog-latest -> Changelog-vN へ切り替え
 *        3. 終了時期が今回のメジャーの行を :x: にし、(final)・終了日・Launched を記入
 *        4. 終了時期が次のメジャーの行を :warning: にする
 *        5. 「現在サポート中の最古のメジャー」より古い行を <details> の表へ移す
 *        6. 「vN ～ vM は更新を終了」「vK の更新終了時期は vL リリース開始時」の文を作り直す
 *
 * 使い方:
 *   node .github/scripts/update-wiki-security-policy.mjs --file wiki-gh-docs/SecurityPolicy.md \
 *        --variant gh --lang en --tag v54.0.0 --date 2026-12-01
 *   --variant gh|gl   gh: Preview 列なし / gl: Preview 列あり (終了日と Launched の区切りが <br>)
 *   --lang ja|en      文言 (「更新を終了」の文) の言語
 *
 * 想定と違う構成のときは何も書き換えずにエラー終了する (Wiki を壊さないため)。
 * 変更内容は標準出力に 1 行ずつ出す。
 */
import fs from 'node:fs';

const fail = (msg) => {
    console.error(`::error::${msg}`);
    process.exit(1);
};

// ---------------------------------------------------------------- 引数
const o = {};
const valued = { '--file': 'file', '--variant': 'variant', '--lang': 'lang', '--tag': 'tag', '--date': 'date', '--logs-base': 'logsBase' };
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
    const key = valued[argv[i]];
    if (!key) fail(`未知の引数: ${argv[i]}`);
    o[key] = argv[++i];
}
for (const k of ['file', 'variant', 'lang', 'tag', 'date']) if (!o[k]) fail(`--${k} を指定してください`);
// Logs 列のリンク基点。Wiki 内は '.' (./Changelog-latest)、SECURITY.md は Wiki の絶対 URL を指定する
const LOGS_BASE = (o.logsBase ?? '.').replace(/\/$/, '');
if (!['gh', 'gl'].includes(o.variant)) fail('--variant は gh か gl を指定してください');
if (!['ja', 'en'].includes(o.lang)) fail('--lang は ja か en を指定してください');
if (!/^v\d+\.\d+\.\d+$/.test(o.tag)) fail('--tag は vX.Y.Z 形式で指定してください');
if (!/^\d{4}-\d{2}-\d{2}$/.test(o.date)) fail('--date は YYYY-MM-DD 形式で指定してください');

const GL = o.variant === 'gl';
const COL = GL ? { latest: 2, preview: 3, logs: 4, eos: 6, cells: 7 } : { latest: 2, logs: 3, eos: 5, cells: 6 };
const tagNums = (t) => t.slice(1).split('.').map(Number);
const cmp = (a, b) => {
    const x = tagNums(a);
    const y = tagNums(b);
    return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
};
const [tagMajor] = tagNums(o.tag);

// ---------------------------------------------------------------- 読み込み
const raw = fs.readFileSync(o.file, 'utf8');
const crlf = raw.includes('\r\n');
const lines = raw.replace(/\r\n/g, '\n').split('\n');

// ---------------------------------------------------------------- 表の検出
/** 先頭が `| Version` の表を 2 つ探す (1 つ目: サポート中+直近、2 つ目: <details> 内) */
function findTables() {
    const tables = [];
    for (let i = 0; i < lines.length; i++) {
        if (!/^\|\s*Version\s*\|/.test(lines[i])) continue;
        const sep = i + 1;
        if (!/^\|[\s:|-]+\|?\s*$/.test(lines[sep] ?? '')) fail(`${o.file}: ${i + 1} 行目の表の区切り行が見つかりません`);
        let end = sep + 1;
        while (end < lines.length && /^\|/.test(lines[end])) end++;
        tables.push({ header: i, sep, start: sep + 1, end });
        i = end;
    }
    if (tables.length < 2) fail(`${o.file}: サポートバージョン表が 2 つ (メイン / <details>) 見つかりません`);
    return tables;
}

const splitRow = (l) => l.split('|').slice(1, -1);
const joinRow = (cells) => `|${cells.join('|')}|`;
const majorOfRow = (l) => {
    const m = /^\s*v(\d+)\b/.exec(splitRow(l)[0] ?? '');
    if (!m) fail(`${o.file}: 行からメジャーを読めません: ${l}`);
    return Number(m[1]);
};
const checkCells = (cells, row) => {
    if (cells.length !== COL.cells) fail(`${o.file}: 列数が想定 (${COL.cells}) と異なります (--variant は合っていますか): ${row}`);
};

const tables = findTables();
const [main, details] = tables;
let mainRows = lines.slice(main.start, main.end);
let detailRows = lines.slice(details.start, details.end);
const allRows = () => [...mainRows, ...detailRows];
const log = [];

// ---------------------------------------------------------------- A. 既存メジャー
const existingIdx = (rows) => rows.findIndex((r) => majorOfRow(r) === tagMajor);
const inMain = existingIdx(mainRows);
const inDetails = existingIdx(detailRows);

if (inMain >= 0 || inDetails >= 0) {
    const rows = inMain >= 0 ? mainRows : detailRows;
    const idx = inMain >= 0 ? inMain : inDetails;
    const cells = splitRow(rows[idx]);
    checkCells(cells, rows[idx]);
    const current = /v\d+\.\d+\.\d+/.exec(cells[COL.latest])?.[0];
    if (!current) fail(`${o.file}: v${tagMajor} 行の Latest Version からバージョンを読めません`);
    if (cmp(o.tag, current) <= 0) {
        console.log(`変更なし: v${tagMajor} の表記は ${current} で、${o.tag} 以上です`);
        process.exit(0);
    }
    cells[COL.latest] = cells[COL.latest].replace(/v\d+\.\d+\.\d+/g, o.tag);
    if (GL) cells[COL.preview] = cells[COL.preview].replace(/v\d+\.\d+\.\d+/g, o.tag);
    rows[idx] = joinRow(cells);
    log.push(`v${tagMajor}: Latest Version ${current} -> ${o.tag}`);
} else {
    // ------------------------------------------------------------ B. 新メジャー
    const maxMajor = Math.max(...allRows().map(majorOfRow));
    if (tagMajor < maxMajor) fail(`${o.file}: v${tagMajor} の行がありません (最大は v${maxMajor})。表を手で確認してください`);
    if (tagMajor > maxMajor + 1) fail(`${o.file}: v${maxMajor} の次が v${tagMajor} です。メジャーが飛んでいます`);

    const m = tagMajor;
    const extended = m % 5 === 4;
    const eos = m + (extended ? 9 : 3);
    const link = `[${o.tag}](https://github.com/cwtickle/danoniplus/releases${GL ? `?q=tag%3Av${m}` : `/tag/${o.tag}`})`;
    const eosText = GL && extended ? `(At Release **v${eos}**)` : `(At Release v${eos})`;
    const newCells = GL
        ? [`v${m}${extended ? ' :anchor:' : ''}`, ':heavy_check_mark:', link, `[▶](https://danonicw.skr.jp/?v=${o.tag})`, `[:memo:](${LOGS_BASE}/Changelog-latest)`, o.date, eosText]
        : [`v${m}${extended ? ' :anchor:' : ''}`, ':heavy_check_mark:', link, `[:memo:](${LOGS_BASE}/Changelog-latest)`, o.date, eosText];
    const pad = (cells) => cells.map((c) => ` ${c} `);

    // 1. 先頭に追加 (メイン表は降順で並べる)
    mainRows.unshift(joinRow(pad(newCells)));
    log.push(`v${m}: 行を追加 (${extended ? '延長サポート' : '通常サポート'}, 終了 At Release v${eos})`);

    // 2. 直前メジャーの Logs を切り替え
    for (const rows of [mainRows, detailRows]) {
        const i = rows.findIndex((r) => majorOfRow(r) === m - 1);
        if (i < 0) continue;
        const cells = splitRow(rows[i]);
        checkCells(cells, rows[i]);
        if (cells[COL.logs].includes('Changelog-latest')) {
            cells[COL.logs] = cells[COL.logs].replace('Changelog-latest', `Changelog-v${m - 1}`);
            rows[i] = joinRow(cells);
            log.push(`v${m - 1}: Logs を Changelog-v${m - 1} へ切り替え`);
        }
    }

    // 3. 終了 / 4. 警告
    const eosOf = (row) => {
        const hit = /\(At Release \**v(\d+)\**\)/.exec(splitRow(row)[COL.eos] ?? '');
        return hit ? Number(hit[1]) : null;
    };
    const retire = (row) => {
        const cells = splitRow(row);
        checkCells(cells, row);
        const major = majorOfRow(row);
        const ext = /:anchor:/.test(cells[0]);
        cells[1] = cells[1].replace(/:heavy_check_mark:|:warning:/, ':x:');
        if (!/\(final\)/.test(cells[COL.latest])) cells[COL.latest] = cells[COL.latest].replace(/\[(v\d+\.\d+\.\d+)\]/, '[$1 (final)]');
        const launched = ext ? `**v${m}**` : `v${m}`;
        cells[COL.eos] = ` ${o.date}${GL ? '<br>' : ' / '}Launched ${launched} `;
        log.push(`v${major}: 更新終了 (${o.date} / Launched v${m})`);
        return joinRow(cells);
    };
    const warn = (row) => {
        const cells = splitRow(row);
        if (!/:heavy_check_mark:/.test(cells[1])) return row;
        cells[1] = cells[1].replace(':heavy_check_mark:', ':warning:');
        log.push(`v${majorOfRow(row)}: :warning: (近日中に更新終了予定)`);
        return joinRow(cells);
    };
    const update = (rows) => rows.map((r) => (eosOf(r) === m ? retire(r) : eosOf(r) === m + 1 ? warn(r) : r));
    mainRows = update(mainRows);
    detailRows = update(detailRows);

    // 5. 現在サポート中の最古より古い行を <details> へ
    const supported = allRows().filter((r) => !/:x:/.test(splitRow(r)[1])).map(majorOfRow);
    const oldest = Math.min(...supported);
    const rows = allRows().sort((a, b) => majorOfRow(b) - majorOfRow(a));
    const moved = mainRows.filter((r) => majorOfRow(r) < oldest).map((r) => `v${majorOfRow(r)}`);
    mainRows = rows.filter((r) => majorOfRow(r) >= oldest);
    detailRows = rows.filter((r) => majorOfRow(r) < oldest);
    if (moved.length) log.push(`<details> の表へ移動: ${moved.join(', ')}`);
}

// ---------------------------------------------------------------- 反映 (表)
if (detailRows.length) {
    lines.splice(details.start, details.end - details.start, ...detailRows);
}
lines.splice(main.start, main.end - main.start, ...mainRows);
let text = lines.join('\n');

// ---------------------------------------------------------------- 6. 説明文 (新メジャーのときだけ作り直す)
if (log.some((l) => l.includes('行を追加'))) {
    const rowsAfter = [...mainRows, ...detailRows];
    const ended = rowsAfter.filter((r) => /:x:/.test(splitRow(r)[1])).map(majorOfRow).sort((a, b) => a - b);
    const warned = rowsAfter.filter((r) => /:warning:/.test(splitRow(r)[1]));
    const spans = [];
    for (const n of ended) {
        const last = spans[spans.length - 1];
        if (last && last[1] === n - 1) last[1] = n;
        else spans.push([n, n]);
    }
    const jaList = spans.map(([a, b]) => (a === b ? `v${a}` : `v${a} ～ v${b}`)).join(', ');
    const enPieces = spans.map(([a, b]) => (a === b ? `v${a}` : `v${a} to v${b}`));
    const enRest = enPieces.slice(1);
    const enList = `from ${enPieces[0]}${enRest.length === 0 ? '' : enRest.length === 1 ? `, and ${enRest[0]}` : `, ${enRest.slice(0, -1).join(', ')}, and ${enRest[enRest.length - 1]}`}`;

    const replaceOnce = (re, fn, what) => {
        if (!re.test(text)) fail(`${o.file}: ${what} の文が見つかりません。Wiki の書式が想定と異なるため何も書き換えていません`);
        text = text.replace(re, fn);
    };
    const endedEn = /^(- )from .+?( are \*\*no longer updated\*\*\.)/m;
    const endedJa = /^(- ).+?( は\*\*更新を終了しました。\*\*)/m;
    if (o.lang === 'en') {
        replaceOnce(endedEn, (_, a, b) => `${a}${enList}${b}`, '「no longer updated」');
    } else {
        replaceOnce(endedJa, (_, a, b) => `${a}${jaList}${b}`, '「更新を終了しました」');
    }
    const en = o.lang === 'en';
    const notice = en
        ? /^([ \t]*(?:- )?)Support for v\d+ is scheduled to end at the start of v\d+ release(\.[^\n]*)(\n|$)/gm
        : /^([ \t]*(?:- )?)v\d+ の更新終了時期は v\d+ リリース開始時を予定([^\n]*)(\n|$)/gm;
    const notices = warned.map((row) => {
        const major = majorOfRow(row);
        const eos = /\(At Release \**v(\d+)\**\)/.exec(splitRow(row)[COL.eos] ?? '')?.[1];
        if (!eos) fail(`${o.file}: v${major} 行の更新終了予定を読めません`);
        return en
            ? `Support for v${major} is scheduled to end at the start of v${eos} release`
            : `v${major} の更新終了時期は v${eos} リリース開始時を予定`;
    });
    const renderNotices = (prefix, suffix) => notices.map((n) => `${prefix}${n}${suffix}`);
    let replaced = false;
    text = text.replace(notice, (_, prefix, suffix, newline) => {
        if (replaced) return '';
        replaced = true;
        return renderNotices(prefix, suffix)
            .map((line, i) => i < notices.length - 1 ? `${line.trimEnd()}  \n` : line + newline)
            .join('');
    });
    if (!replaced && notices.length) {
        const endedLine = en ? endedEn : endedJa;
        const at = text.indexOf('\n', endedLine.exec(text).index);
        const end = at < 0 ? text.length : at;
        const insert = renderNotices('  ', en ? '.' : 'しています。（変更可能性あり）');
        text = `${text.slice(0, end).trimEnd()}  \n${insert.join('  \n')}  ${text.slice(end)}`;
    }
    log.push(`説明文を更新: 終了済み ${en ? enList : jaList} / 終了予定 ${warned.length} 件`);
}

fs.writeFileSync(o.file, crlf ? text.replace(/\n/g, '\r\n') : text);
for (const l of log) console.log(l);
