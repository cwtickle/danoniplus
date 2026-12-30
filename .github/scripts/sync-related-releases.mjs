#!/usr/bin/env node
/**
 * .github/scripts/sync-related-releases.mjs
 *
 * 最新版の公開後に、同じ不具合修正を含む他のバージョン(サポート版)の Release 本文へ
 * 「🎣 Related Releases」を反映して完成させる。
 *
 * 背景: サポート版は最新版より先にタグ・公開するため、公開時点では Related Releases を
 * 完成できない (最新版・他のサポート版がまだ無い)。最新版の Release 本文の Related Releases が
 * 関連バージョンの一覧(= 正)になるので、そこに挙がった各バージョンの本文を揃える。
 *
 * --support-majors に今回修正を入れたメジャー (例: 53,52,49) を指定すると、最新版の各行の
 * 原因バージョンから該当メジャーを判定し、各メジャーの最新 Release タグをメンバーに組み立てて、
 * 最新版自身を含む全メンバーの本文を揃える (最新版の手修正が不要になる)。
 *   - 判定: そのメジャーの最新タグが原因バージョン以上なら該当 (原因が initial なら全メジャー該当)
 *   - 既にメンバーに入っているバージョンは残す。ただし指定メジャーと同じメジャーのものは最新タグに置き換える
 *   - 指定が無い場合は従来どおり、最新版の行をそのまま他バージョンへ反映する
 *
 * 使い方:
 *   node .github/scripts/sync-related-releases.mjs --tag v53.4.0            # 差分の表示のみ (本文は変更しない)
 *   node .github/scripts/sync-related-releases.mjs --tag v53.4.0 --apply    # Release 本文を更新する
 *   node .github/scripts/sync-related-releases.mjs --tag v54.5.1 --support-majors 53,52,49 --apply
 *
 * 更新するのは Related Releases の節だけ。Assets・タグ・他の節には触れない。
 *   - 節が有効 : 最新版の行を反映し、同じ原因バージョンと確認できる暫定行を置き換える。
 *               別の不具合の行や、照合が曖昧な行は残す
 *   - 節がコメントアウト(<!-- ## 🎣 Related Releases -->) : 有効な節に置き換える
 *   - 節が無い : 「💡 Recent Changes」の直前に挿入する
 *   - 挿入位置が分からない場合は更新せず、警告に出す (手作業)
 *
 * テスト用オプション:
 *   --releases-dir <dir>  <dir>/<タグ>.json ({tag_name, id, draft, body}) を Release として読む
 *   --out-dir <dir>       --apply 時、Release を更新する代わりに <dir>/<タグ>.md へ本文を書き出す
 *   --repo <owner/name>   既定: $GITHUB_REPOSITORY または cwtickle/danoniplus
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const TAG_RE = /^v\d+\.\d+\.\d+$/;
const warnings = [];

function stripHtmlCommentMarkers(input) {
    let out = input;
    let prev;
    do {
        prev = out;
        out = out.replace(/<!--|--!?>/g, '');
    } while (out !== prev);
    return out;
}

function fail(msg) {
    console.error(`::error::${msg}`);
    process.exit(1);
}

function gh(args, input) {
    return execFileSync('gh', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'], input });
}

// ---------------------------------------------------------------- 引数
function parseArgs(argv) {
    const o = { repo: process.env.GITHUB_REPOSITORY || 'cwtickle/danoniplus', apply: false };
    const valued = { '--tag': 'tag', '--repo': 'repo', '--releases-dir': 'releasesDir', '--out-dir': 'outDir', '--support-majors': 'supportMajors' };
    for (let i = 0; i < argv.length; i++) {
        if (argv[i] === '--apply') o.apply = true;
        else if (Object.hasOwn(valued, argv[i])) {
            const value = argv[i + 1];
            if (!value?.trim() || value.startsWith('--')) fail(`${argv[i]} に値を指定してください`);
            o[valued[argv[i]]] = value;
            i++;
        }
        else fail(`未知の引数: ${argv[i]}`);
    }
    if (!TAG_RE.test(o.tag ?? '')) fail(`--tag は vX.Y.Z 形式で指定してください (指定値: ${o.tag})`);
    o.majors = [...new Set((o.supportMajors ?? '').split(',').map((x) => x.trim()).filter(Boolean)
        .map((x) => (/^v?\d+$/.test(x) ? Number(x.replace(/^v/, '')) : fail(`--support-majors はメジャーのカンマ区切りで指定してください (指定値: ${x})`))))];
    const latestMajor = Number(o.tag.slice(1).split('.')[0]);
    for (const m of o.majors) if (m >= latestMajor) fail(`--support-majors に最新版のメジャー以上 (v${m}) は指定できません`);
    if (!/^[\w.-]+\/[\w.-]+$/.test(o.repo)) fail(`--repo の形式が不正です: ${o.repo}`);
    if (o.apply && o.releasesDir && !o.outDir) fail('--releases-dir を使う場合、--apply には --out-dir が必要です');
    return o;
}

// ---------------------------------------------------------------- Release の取得・更新
function getRelease(o, tag) {
    if (o.releasesDir) {
        const f = path.join(o.releasesDir, `${tag}.json`);
        return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null;
    }
    try {
        return JSON.parse(gh(['api', `repos/${o.repo}/releases/tags/${tag}`]));
    } catch {
        // ドラフトはタグ指定では取得できないため、一覧から探す
        for (let page = 1; page <= 3; page++) {
            let list;
            try {
                list = JSON.parse(gh(['api', `repos/${o.repo}/releases?per_page=100&page=${page}`]));
            } catch {
                return null;
            }
            const hit = list.find((r) => r.tag_name === tag);
            if (hit) return hit;
            if (list.length < 100) break;
        }
        return null;
    }
}

const verNums = (v) => v.slice(1).split('.').map(Number);
const cmpVer = (a, b) => { const x = verNums(a); const y = verNums(b); return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]; };
const majorOf = (v) => verNums(v)[0];

/** 指定メジャーごとに、最新 Release (最大バージョン) を探す */
function latestReleaseByMajor(o, majors) {
    const found = new Map();
    const consider = (r) => {
        if (!TAG_RE.test(r?.tag_name ?? '')) return;
        const m = majorOf(r.tag_name);
        if (!majors.includes(m)) return;
        if (!found.has(m) || cmpVer(r.tag_name, found.get(m).tag_name) > 0) found.set(m, r);
    };
    if (o.releasesDir) {
        for (const f of fs.readdirSync(o.releasesDir).filter((x) => x.endsWith('.json'))) {
            consider(JSON.parse(fs.readFileSync(path.join(o.releasesDir, f), 'utf8')));
        }
    } else {
        for (let page = 1; page <= 10; page++) { // 一覧の並び順は保証されないため、最後まで読んで最大バージョンを取る
            let list;
            try {
                list = JSON.parse(gh(['api', `repos/${o.repo}/releases?per_page=100&page=${page}`]));
            } catch {
                break;
            }
            list.forEach(consider);
            if (list.length < 100) break;
        }
    }
    return found;
}

function updateRelease(o, release, body) {
    if (o.outDir) {
        fs.mkdirSync(o.outDir, { recursive: true });
        fs.writeFileSync(path.join(o.outDir, `${release.tag_name}.md`), body);
        return;
    }
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sync-related-'));
    try {
        const file = path.join(tmp, 'body.json');
        fs.writeFileSync(file, JSON.stringify({ body }));
        gh(['api', '-X', 'PATCH', `repos/${o.repo}/releases/${release.id}`, '--input', file]);
    } finally {
        fs.rmSync(tmp, { recursive: true, force: true });
    }
}

// ---------------------------------------------------------------- Markdown の行分類 (コードブロック・HTML コメントを区別)
/** 各行を 'text' | 'fence' | 'comment' に分類し、コメントのブロック番号も返す */
function classify(lines) {
    const kind = [];
    const block = [];
    const visible = [];
    let fence = null;
    let inComment = false;
    let blockId = 0;
    for (const line of lines) {
        visible.push('');
        if (inComment) {
            kind.push('comment');
            block.push(blockId);
            if (/--!?>/.test(line)) inComment = false;
            continue;
        }
        if (fence) {
            kind.push('fence');
            block.push(-1);
            const m = line.match(/^ {0,3}(`{3,}|~{3,})\s*$/);
            if (m && m[1][0] === fence[0] && m[1].length >= fence.length) fence = null;
            continue;
        }
        const f = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
        if (f && (f[1][0] === '~' || !f[2].includes('`'))) {
            fence = f[1];
            kind.push('fence');
            block.push(-1);
            continue;
        }
        let text = '';
        let rest = line;
        for (;;) {
            const open = rest.indexOf('<!--');
            if (open < 0) {
                text += rest;
                break;
            }
            text += rest.slice(0, open);
            const tail = rest.slice(open + 4);
            const close = /--!?>/.exec(tail);
            if (!close) {
                inComment = true;
                break;
            }
            rest = tail.slice(close.index + close[0].length);
        }
        if (line.includes('<!--') && !text.trim()) {
            kind.push('comment');
            block.push(++blockId);
        } else {
            kind.push('text');
            block.push(-1);
            visible[visible.length - 1] = text;
            if (inComment) blockId++;
        }
    }
    return { kind, block, visible };
}

const isHeading = (kind, line) => kind === 'text' && /^ {0,3}##[ \t]+\S/.test(line);
const isStandaloneComment = (kind, line) => kind === 'comment' && /^\s*<!--[\s\S]*-->\s*$/.test(line);
const RELATED_HEADING = /^ {0,3}##[ \t]+🎣[ \t]*Related Releases[ \t]*$/;
const RECENT_HEADING = /^ {0,3}##[ \t]+💡[ \t]*Recent Changes[ \t]*$/;
const listedVersions = (text) => [...new Set([...text.matchAll(/\[(v\d+\.\d+\.\d+)\]/g)].map((x) => x[1]))];

/** 有効な箇条書きから関連バージョンと原因バージョンを取得する */
function parseRelatedLines(lines, kind, start, end, rawLines = lines) {
    const out = [];
    for (let index = start; index < end; index++) {
        if (kind[index] !== 'text') continue;
        const m = lines[index].match(/^ {0,3}[-*][ \t]+(.*\S)\s*$/);
        if (!m) continue;
        const [body, origin = ''] = m[1].split(' <- ');
        const members = listedVersions(body);
        if (members.length) {
            const origins = listedVersions(origin).sort().join('/');
            const fixItem = rawLines[index].match(/<!--\s*fix-item:\s*([\w-]+)\s*-->/)?.[1] ?? '';
            out.push({ raw: `- ${m[1].trim()}`, members, origin: origins, originKey: origins || (/initial/i.test(m[1]) ? 'initial' : ''), fixItem, index });
        }
    }
    return out;
}

/** 本文から有効な Related Releases の行を取り出す (無ければ null) */
function readRelatedSection(body) {
    const lines = body.replace(/\r\n/g, '\n').split('\n');
    const { kind, visible } = classify(lines);
    const i = lines.findIndex((l, n) => kind[n] === 'text' && RELATED_HEADING.test(l));
    if (i < 0) return null;
    return parseRelatedLines(visible, kind, i + 1, sectionEnd(lines, kind, i), lines);
}

function sectionEnd(lines, kind, headingIndex) {
    for (let j = headingIndex + 1; j < lines.length; j++) {
        if (isHeading(kind[j], lines[j]) ||
            (kind[j] === 'text' && lines[j].trim() === '</details>')) return j;
    }
    return lines.length;
}

// ---------------------------------------------------------------- 本文の更新
/**
 * 1つのバージョンの本文に、反映する行を取り込んだ新しい本文を作る。
 * @returns {{ body: string, action: string } | { skip: string }}
 */
function applyLines(body, tag, selected, allGroups = selected) {
    const eol = body.includes('\r\n') ? '\r\n' : '\n';
    const lines = body.replace(/\r\n/g, '\n').split('\n');
    const { kind, block, visible } = classify(lines);
    const heading = '## 🎣 Related Releases';
    const bullets = (list) => list.map((l) => l.raw);

    const active = lines.findIndex((l, n) => kind[n] === 'text' && RELATED_HEADING.test(l));
    if (active >= 0) {
        const end = sectionEnd(lines, kind, active);
        const existing = parseRelatedLines(visible, kind, active + 1, end, lines);
        // support_majors 指定時: 行の識別は項目ID (<!-- fix-item: N-M -->) で行う。
        // 原因とメンバーだけでは、暫定行と同じ原因・同じメンバーの別不具合の行を区別できないため、
        // IDの無い既存行は、最新版本文の元行そのものか、組み立て結果と完全一致する行だけを置き換え、
        // それ以外 (IDなしの暫定行かもしれない行) は消さずに警告へ出す。
        const byOrigin = allGroups.some((g) => g.replaceByOrigin);
        const assembled = (e) => allGroups.some((g) =>
            (e.fixItem && g.fixItem === e.fixItem) ||
            e.raw === g.sourceRaw ||
            e.raw === g.raw.replace(/\s*<!--[^>]*-->$/, ''));
        const ambiguous = (e) => !e.fixItem && allGroups.some((g) => g.originKey === e.originKey &&
            (e.members.every((v) => g.members.includes(v)) ||
                (e.members.length === 1 && (e.members[0] === tag || e.members[0] === g.members[0])) ||
                (e.members.includes(g.members[0]) &&
                    e.members.every((v) => g.members.includes(v) || g.members.some((m) => majorOf(m) === majorOf(v))))));
        const matches = (e, s) => e.origin && e.origin === s.origin && e.members.every((v) => s.members.includes(v));
        const replaced = new Set(existing.filter((e) => {
            if (byOrigin) return assembled(e);
            if (selected.some((s) => s.raw === e.raw)) return true;
            const candidates = selected.filter((s) => matches(e, s));
            return candidates.length === 1 && existing.filter((row) => matches(row, candidates[0])).length === 1;
        }).map((e) => e.index));
        if (byOrigin) {
            for (const e of existing) {
                if (!replaced.has(e.index) && ambiguous(e)) {
                    warnings.push(`${tag}: 項目IDの無い行が残っています (暫定行なら手動で削除してください): ${e.raw}`);
                }
            }
        }
        const before = lines.slice(active + 1, end);
        const next = [
            ...selected.map((s) => {
                const row = existing.find((e) => s.raw === e.raw);
                return row ? lines[row.index] : s.raw;
            }),
            ...before.filter((_, i) => !replaced.has(active + 1 + i)),
        ];
        if (JSON.stringify(before) === JSON.stringify(next)) return { skip: '変更なし' };
        lines.splice(active + 1, before.length, ...next);
        return { body: lines.join(eol), action: '更新 (有効な節を置き換え)' };
    }

    // コメントアウトされた節: <!--\n## 🎣 Related Releases\n-->
    const hiddenAt = lines.findIndex((l, n) => kind[n] === 'comment' && RELATED_HEADING.test(stripHtmlCommentMarkers(l).trim()));
    if (hiddenAt >= 0) {
        const id = block[hiddenAt];
        const idx = lines.map((_, n) => n).filter((n) => kind[n] === 'comment' && block[n] === id);
        if (!lines[idx[0]].trimStart().startsWith('<!--') || !/--!?>\s*$/.test(lines[idx.at(-1)])) {
            return { skip: 'コメントアウトされた節の範囲を特定できません' };
        }
        const inner = idx.map((n) => stripHtmlCommentMarkers(lines[n]).trim()).filter(Boolean);
        if (inner.length !== 1) return { skip: 'コメントアウトされた節に他の内容があり、置き換え位置を特定できません' };
        lines.splice(idx[0], idx.length, heading, ...bullets(selected));
        return { body: lines.join(eol), action: '更新 (コメントアウトされた節を有効化)' };
    }

    // 節が無い: Recent Changes の直前 (直前に独立したコメント行があればその前) に挿入
    const recent = lines.findIndex((l, n) => kind[n] === 'text' && RECENT_HEADING.test(l));
    if (recent < 0) return { skip: '「💡 Recent Changes」が見つからず、挿入位置を特定できません' };
    let at = recent;
    let p = recent - 1;
    while (p >= 0 && lines[p].trim() === '') p--;
    if (p >= 0 && isStandaloneComment(kind[p], lines[p]) && p === recent - 1) at = p;
    lines.splice(at, 0, '<!-- 関連更新情報 -->', heading, ...bullets(selected), '');
    return { body: lines.join(eol), action: '追加 (節が無かったため挿入)' };
}

// ---------------------------------------------------------------- 表示
function diffText(before, after) {
    const a = before.replace(/\r\n/g, '\n').split('\n');
    const b = after.replace(/\r\n/g, '\n').split('\n');
    const sa = new Set(a);
    const sb = new Set(b);
    return [...a.filter((l) => !sb.has(l)).map((l) => `- ${l}`), ...b.filter((l) => !sa.has(l)).map((l) => `+ ${l}`)].join('\n');
}

// ---------------------------------------------------------------- main
const o = parseArgs(process.argv.slice(2));
const latest = getRelease(o, o.tag);
if (!latest) fail(`Release ${o.tag} が見つかりません`);

const groups = readRelatedSection(latest.body ?? '');
if (!groups || groups.length === 0) {
    const msg = `${o.tag} の Release 本文に有効な Related Releases がありません。同期するものがありません`;
    console.log(`::notice::${msg}`);
    if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${msg}\n`);
    process.exit(0);
}
const decisions = [];
if (o.majors.length) {
    const byMajor = latestReleaseByMajor(o, o.majors);
    for (const m of o.majors) {
        const r = byMajor.get(m);
        if (!r) fail(`v${m} の Release が見つかりません (--support-majors の指定を確認してください)`);
        if (r.draft) warnings.push(`v${m} の最新 Release ${r.tag_name} はドラフトです`);
    }
    const link = (v) => `[${v}](https://github.com/${o.repo}/releases/tag/${v})`;
    for (const g of groups) {
        const origins = g.origin ? g.origin.split('/') : [];
        const initial = !origins.length;
        const adopted = [];
        for (const m of o.majors) {
            const tag = byMajor.get(m).tag_name;
            const hit = initial || origins.some((origin) => cmpVer(tag, origin) >= 0);
            decisions.push({ origin: initial ? 'initial' : origins.join(' / '), major: m, tag, hit });
            if (hit) adopted.push(tag);
        }
        const kept = g.members.filter((v) => v !== o.tag && !o.majors.includes(majorOf(v)));
        g.members = [o.tag, ...[...new Set([...kept, ...adopted])].sort(cmpVer).reverse()];
        const originPart = g.raw.includes(' <- ') ? ` <- ${g.raw.split(' <- ').slice(1).join(' <- ')}` : '';
        g.sourceRaw = g.raw;
        g.raw = `- ${g.members.map(link).join(' / ')}${originPart}${g.fixItem ? ` <!-- fix-item: ${g.fixItem} -->` : ''}`;
        g.replaceByOrigin = true;
    }
    // 同じ原因の複数行が組み立て後に同一行になった場合は1行にまとめる
    const seen = new Set();
    for (let i = groups.length - 1; i >= 0; i--) {
        if (seen.has(groups[i].raw)) groups.splice(i, 1);
        else seen.add(groups[i].raw);
    }
} else {
    for (const g of groups) if (!g.members.includes(o.tag)) warnings.push(`行に ${o.tag} 自身が含まれていません: ${g.raw}`);
}

const targets = [...new Set(groups.flatMap((g) => g.members))].filter((v) => o.majors.length || v !== o.tag);
const results = [];
for (const tag of targets) {
    const release = getRelease(o, tag);
    if (!release) {
        results.push({ tag, status: 'skip', detail: 'Release が見つかりません (タグのみ、または未作成)' });
        continue;
    }
    const selected = groups.filter((g) => g.members.includes(tag));
    const r = applyLines(release.body ?? '', tag, selected, groups);
    if (r.skip) {
        results.push({ tag, status: r.skip === '変更なし' ? 'unchanged' : 'skip', detail: r.skip });
        continue;
    }
    results.push({ tag, status: o.apply ? 'updated' : 'would-update', detail: r.action, diff: diffText(release.body ?? '', r.body) });
    if (o.apply) updateRelease(o, release, r.body);
}

// ---------------------------------------------------------------- レポート
const label = { updated: '更新済み', 'would-update': '更新予定', unchanged: '変更なし', skip: 'スキップ' };
const lines = [
    `## Related Releases の同期: ${o.tag} ${o.apply ? '(適用)' : '(確認のみ。--apply で本文を更新)'}`,
    '',
    o.majors.length ? '組み立てた Related Releases (最新版を含む全メンバーへ反映):' : '反映元(最新版の Related Releases):',
    ...groups.map((g) => `- ${g.raw.slice(2)}`),
    ...(decisions.length ? ['', 'メジャーの判定:', ...decisions.map((d) => `- 原因 ${d.origin} / v${d.major} (最新 ${d.tag}): ${d.hit ? '該当' : '除外 (最新タグが原因バージョンより前)'}`)] : []),
    '',
    '| バージョン | 結果 | 内容 |',
    '|---|---|---|',
    ...results.map((r) => `| ${r.tag} | ${label[r.status]} | ${r.detail} |`),
];
for (const r of results.filter((x) => x.diff)) lines.push('', `### ${r.tag}`, '```diff', r.diff, '```');
if (warnings.length) lines.push('', '### 警告', ...warnings.map((w) => `- ${w}`));
if (results.some((r) => r.status === 'skip')) lines.push('', '### 要手作業', ...results.filter((r) => r.status === 'skip').map((r) => `- ${r.tag}: ${r.detail}`));
const md = lines.join('\n');
console.log(md);
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${md}\n`);
