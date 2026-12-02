#!/usr/bin/env node
/**
 * .github/scripts/update-wiki-updateinfo.mjs
 *
 * Wiki の UpdateInfo (更新情報概要) を、マイナーバージョンが上がったときに更新する。
 *   対象: GitHub Wiki 日本語 (danoniplus) / 英語 (danoniplus-docs) / GitLab Wiki Ja・En
 *
 * 更新するもの (メジャーごとの `## ⭐ vNN` 節):
 *   1. 冒頭の箇条書き   … 今回の「⭐ New Features」を末尾に追加 (取得元は下記)
 *   2. 💡 Feature Updates … 今回のタグを先頭へ追加 (太字にはしない)
 *   3. 📔 Documentation   … Release 本文の「📔 Documentation」のリンクを統合する。絶対パスは相対パス (./Page) へ変換
 *   4. 節の見出し       … GitHub は最新メジャーだけ Changelog-latest、他は Changelog-vNN (新メジャー時に前メジャーを切り替え)
 *   5. 新メジャーのとき … 先頭に新しい `## ⭐ vNN` 節を作る
 *
 * 更新しない場合:
 *   - 同じメジャーに、同じマイナー (X.Y) のバージョンが既に Feature Updates にある (= パッチ)
 *
 * 再実行しても重複しない (箇条書き・リンクは既にあれば追加しない)。
 *
 * 箇条書きの取得元:
 *   - 推奨: --changelog-dir <Changelog Wiki のあるディレクトリ> … 手直し後の Changelog エントリの「⭐」行を、同じ言語のまま使う
 *     (英語版は、Changelog の英語を直してから実行する)
 *   - 代替: --bullets-ja に手作業で用意した JSON 配列を指定 (例: [{"section":"new","key":"feature-1","ja":"新機能の説明"}])。
 *     section が "new" の項目を使う。--bullets-en は同じ key を使う翻訳の JSON 配列 (例: [{"key":"feature-1","en":"New feature"}])。
 *     英訳が無ければ日本語のまま入れ、要確認に出す。render-changelog.mjs はこれらの JSON を出力しない。
 *
 * 英語版 (--lang en):
 *   - Documentation のリンク名・見出しは、既存の英語版/日本語版のページから対応を学習して訳す
 *     (--counterpart に日本語版ページを渡す)。学習できない日本語の名前は日本語のまま入れ、要確認に出す
 *
 * 使い方:
 *   node .github/scripts/update-wiki-updateinfo.mjs --file wiki-gh-main/UpdateInfo.md --platform gh --lang ja \
 *        --tag v53.4.0 --changelog-dir wiki-gh-main --body release-body.md
 *   英語版: --lang en --counterpart <日本語版 UpdateInfo.md>
 *
 * 目印 (`## ⭐ vNN (`) が見つからない節は変更せずエラー終了する。要確認の事項は標準エラーに ::warning:: で出す。
 */
import fs from 'node:fs';
import { markdownLines } from './release-markdown.mjs';

const fail = (msg) => {
    console.error(`::error::${msg}`);
    process.exit(1);
};
const warn = (msg) => console.error(`::warning::${msg}`);

// ---------------------------------------------------------------- 引数
const o = {};
const valued = {
    '--file': 'file', '--platform': 'platform', '--lang': 'lang', '--tag': 'tag', '--bullets-ja': 'bulletsJa',
    '--bullets-en': 'bulletsEn', '--body': 'body', '--meta': 'meta', '--counterpart': 'counterpart',
    '--changelog-dir': 'changelogDir',
};
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
    const key = valued[argv[i]];
    if (!key) fail(`未知の引数: ${argv[i]}`);
    o[key] = argv[++i];
}
for (const k of ['file', 'platform', 'lang', 'tag']) if (!o[k]) fail(`--${k} を指定してください`);
if (!['gh', 'gl'].includes(o.platform)) fail('--platform は gh か gl を指定してください');
if (!['ja', 'en'].includes(o.lang)) fail('--lang は ja か en を指定してください');
if (!/^v\d+\.\d+\.\d+$/.test(o.tag)) fail('--tag は vX.Y.Z 形式で指定してください');
const [tagMajor, tagMinor] = o.tag.slice(1).split('.').map(Number);

const readJson = (p, what) => {
    try {
        return JSON.parse(fs.readFileSync(p, 'utf8'));
    } catch (e) {
        return fail(`${what} (${p}) を読めません: ${e.message}`);
    }
};
const meta = o.meta ? readJson(o.meta, '--meta') : {};
const body = o.body ? fs.readFileSync(o.body, 'utf8') : '';
const review = [];

// ---------------------------------------------------------------- ページ
const raw = fs.readFileSync(o.file, 'utf8');
const crlf = raw.includes('\r\n');
const lines = raw.replace(/\r\n/g, '\n').split('\n');

const SEC_RE = /^## ⭐ v(\d+) \(/;
const sectionStarts = () => lines.map((l, i) => (SEC_RE.test(l) ? i : -1)).filter((i) => i >= 0);
const majorsOnPage = sectionStarts().map((i) => Number(SEC_RE.exec(lines[i])[1]));
if (!majorsOnPage.length) fail(`${o.file}: 「## ⭐ vNN (」の節が 1 つもありません`);
const latestMajor = Math.max(...majorsOnPage, meta.latestMajor ?? 0, tagMajor);

const sectionRange = (major) => {
    const start = lines.findIndex((l) => new RegExp(`^## ⭐ v${major} \\(`).test(l));
    if (start < 0) return null;
    let end = lines.findIndex((l, i) => i > start && /^## /.test(l));
    if (end < 0) end = lines.length;
    return [start, end];
};
const trimEnd = (start, end) => {
    while (end > start && lines[end - 1].trim() === '') end--;
    return end;
};

// ---------------------------------------------------------------- リンクの部品
const tagLink = (t) => `[${t}](https://github.com/cwtickle/danoniplus/releases/tag/${t})`;
const headingFor = (major) => `## ⭐ v${major} ([Changelog](./Changelog-${o.platform === 'gh' && major === latestMajor ? 'latest' : `v${major}`}))`;

// ---------------------------------------------------------------- Release 本文の Documentation
function docLinesFromBody() {
    if (!body) return [];
    // コメントの除去・コードフェンスの判定は render-changelog.mjs と同じ markdownLines に任せる
    const out = [];
    let inDoc = false;
    for (const { line, outsideFence } of markdownLines(body, { hideComments: true })) {
        if (!outsideFence) continue;
        if (/^ {0,3}#{1,2}[ \t]/.test(line)) {
            inDoc = /^ {0,3}##[ \t]+📔/.test(line);
            continue;
        }
        if (inDoc && /^\s*[-*]\s+\S/.test(line)) out.push(line.trim());
    }
    return out;
}

const WIKI_URL = /^https?:\/\/(?:github\.com\/cwtickle\/(?:danoniplus|danoniplus-docs)\/wiki|gitlab\.com\/cwtickle\/danonicw\/-\/wikis\/(?:Ja|En))\/(.+)$/;
const toRelative = (url) => {
    const m = WIKI_URL.exec(url);
    return m ? `./${m[1]}` : url;
};
const targetKey = (url) => toRelative(url).replace(/^\.\//, '');
const DOC_GROUP_START = /^(.*?)\s*\(\s*(?=\[)/;
const DOC_GROUP_END = /\s*\)\s*$/;

/** `- 接頭辞 ( [a](u) / [b](u) )` または `- [a](u)` を読む */
function parseDocLine(line) {
    const s = line.trim().replace(/^[-*]\s+/, '');
    const links = [...s.matchAll(/\[([^\]]+)\]\(([^)\s]+)\)/g)].map((m) => ({ label: m[1], url: toRelative(m[2]) }));
    if (!links.length) return null;
    const grouped = DOC_GROUP_START.exec(s);
    const prefix = grouped && grouped[1] ? grouped[1].trim() : null;
    return { prefix, links };
}

function hasDocGroupEnd(line) {
    const s = line.trimEnd().replace(/^[-*]\s+/, '');
    const start = DOC_GROUP_START.exec(s);
    if (!start || !s.endsWith(')')) return false;

    // Skip escapes and link labels, but count parentheses inside link destinations.
    const group = s.slice(start[0].length);
    let depth = 1;
    for (const { 0: token, index } of group.matchAll(/\\.|\[(?:\\.|[^\]\\])*\](?=\()|<!--|`|[()]/g)) {
        if (token === '<!--' || token === '`') return false;
        if (token === '(') depth++;
        if (token === ')' && --depth === 0) return index === group.length - 1;
    }
    return false;
}

const renderDocLine = ({ prefix, links }) => {
    const list = links.map((l) => `[${l.label}](${l.url})`);
    return prefix ? `- ${prefix} ( ${list.join(' / ')} )` : `- ${list.join(' / ')}`;
};

const cmpKey = (a, b) => a.localeCompare(b, 'en', { numeric: true });
const pageKey = (url) => targetKey(url).split('#')[0];
const minKey = (links) => links.map((l) => pageKey(l.url)).sort(cmpKey)[0] ?? null;
const byPage = (a, b) => cmpKey(pageKey(a.url), pageKey(b.url));
const rowLabel = ({ prefix, links }) => prefix ?? links[0]?.label ?? '';

/**
 * 既存・追加済みのページは飛ばし (skipped に記録)、同じ見出しのグループにリンクを追加する。
 * 新しい行は、含まれるページ名の最小値の昇順で返す。
 */
function mergeDocs(incoming, existing = [], skipped = []) {
    const seen = new Set(existing.flatMap((d) => d.links.map((l) => pageKey(l.url))));
    const groups = new Map();
    for (const d of existing) if (d.prefix && !groups.has(d.prefix)) groups.set(d.prefix, d);
    const additions = [];
    for (const { prefix, links } of incoming) {
        const extra = [];
        // スラッシュ複数指定は 1 リンクずつ扱い、ページ昇順にそろえる
        for (const link of [...links].sort(byPage)) {
            const key = pageKey(link.url);
            if (seen.has(key)) {
                skipped.push(key);
                continue;
            }
            seen.add(key);
            extra.push(link);
        }
        if (!extra.length) continue;
        const group = groups.get(prefix);
        if (group) group.links.push(...extra);
        else {
            const added = { prefix, links: extra };
            additions.push(added);
            if (prefix) groups.set(prefix, added);
        }
    }
    for (const a of additions) a.links.sort(byPage);
    return additions.sort((a, b) => cmpKey(minKey(a.links), minKey(b.links)));
}

function docSectionLines(src) {
    const all = [];
    let inDoc = false;
    for (const l of src) {
        if (/^### 📔 Documentation/.test(l)) inDoc = true;
        else if (/^#{2,3} /.test(l)) inDoc = false;
        else if (inDoc && /^[-*]\s/.test(l)) all.push(l);
    }
    return all.map(parseDocLine).filter(Boolean);
}

// ---------------------------------------------------------------- 英訳の学習 (Documentation のリンク名・見出し)
const learned = { label: new Map(), prefix: new Map() };
if (o.lang === 'en') {
    const enDocs = docSectionLines(lines);
    for (const d of enDocs) for (const l of d.links) if (!learned.label.has(targetKey(l.url))) learned.label.set(targetKey(l.url), l.label);
    if (o.counterpart) {
        const jaLines = fs.readFileSync(o.counterpart, 'utf8').replace(/\r\n/g, '\n').split('\n');
        const jaDocs = docSectionLines(jaLines);
        for (const en of enDocs) {
            if (!en.prefix) continue;
            const hit = jaDocs.find((ja) => ja.prefix && ja.links.some((jl) => en.links.some((el) => targetKey(el.url) === targetKey(jl.url))));
            if (hit && !learned.prefix.has(hit.prefix)) learned.prefix.set(hit.prefix, en.prefix);
        }
    } else warn('--counterpart が無いため、Documentation の英訳を学習できません (日本語のまま入れます)');
}
const asciiOnly = (s) => /^[\x20-\x7e]+$/.test(s);
function translateDoc(d) {
    if (o.lang !== 'en') return d;
    let prefix = d.prefix;
    if (prefix) {
        if (learned.prefix.has(prefix)) prefix = learned.prefix.get(prefix);
        else if (!asciiOnly(prefix)) review.push(`Documentation の見出し「${prefix}」の英訳が分かりません (日本語のまま出力)`);
    }
    const links = d.links.map((l) => {
        const hit = learned.label.get(targetKey(l.url));
        if (hit) return { ...l, label: hit };
        if (!asciiOnly(l.label)) review.push(`Documentation のリンク名「${l.label}」の英訳が分かりません (日本語のまま出力)`);
        return l;
    });
    return { prefix, links };
}

// ---------------------------------------------------------------- 新機能の箇条書き
/**
 * --changelog-dir: 同じ言語の Changelog Wiki (手直し後) から、今回のタグのエントリの「⭐」行を読む。
 *   `- ⭐ 本文 ( PR [#1](…), … )` の本文だけを取り出す。エントリが無ければ、先に Changelog を反映するよう促して終了する。
 */
function bulletsFromChangelog(dir) {
    const pages = [`Changelog-v${tagMajor}`, 'Changelog-latest'];
    for (const page of pages) {
        const f = `${dir}/${page}.md`;
        if (!fs.existsSync(f)) continue;
        const src = fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n').split('\n');
        const start = src.findIndex((l) => l.startsWith(`## ${o.tag} (`));
        if (start < 0) continue;
        let end = src.findIndex((l, i) => i > start && /^## /.test(l));
        if (end < 0) end = src.length;
        return src.slice(start + 1, end)
            .map((l) => /^- ⭐ (.+)$/.exec(l.trimEnd())?.[1])
            .filter(Boolean)
            .map((t) => t.replace(/\s*\(\s*PR\s.*\)\s*$/, '').trim());
    }
    return fail(`${dir} に ${o.tag} の Changelog エントリがありません。先に Changelog (R08) を反映してください`);
}

function newFeatureBullets() {
    if (o.changelogDir) return bulletsFromChangelog(o.changelogDir);
    const bulletsJa = o.bulletsJa ? readJson(o.bulletsJa, '--bullets-ja') : [];
    const bulletsEn = o.bulletsEn ? readJson(o.bulletsEn, '--bullets-en') : null;
    const items = bulletsJa.filter((b) => b.section === 'new');
    return items.map((b) => {
        if (o.lang === 'ja') return b.ja;
        const hit = bulletsEn?.find((x) => x.key === b.key);
        if (hit?.en?.trim()) return hit.en.trim();
        review.push(`New Features「${b.ja}」の英訳がありません (日本語のまま出力)`);
        return b.ja;
    });
}

// ---------------------------------------------------------------- 本体
const log = [];
const newBullets = newFeatureBullets();
const docs = docLinesFromBody().map(parseDocLine).filter(Boolean).map(translateDoc);
let range = sectionRange(tagMajor);

if (!range) {
    // ---- 新メジャー: 先頭に節を作る
    if (tagMajor < Math.max(...majorsOnPage)) fail(`${o.file}: v${tagMajor} の節がありません (ページ上の最大は v${Math.max(...majorsOnPage)})。手で確認してください`);
    const first = lines.findIndex((l) => SEC_RE.test(l));
    const block = [headingFor(tagMajor), '', ...newBullets.map((b) => `- ${b}`), '', '### 💡 Feature Updates', '', `- ${tagLink(o.tag)}`, ''];
    const additions = mergeDocs(docs);
    if (additions.length) block.push('### 📔 Documentation', '', ...additions.map(renderDocLine), '');
    lines.splice(first, 0, ...block);
    log.push(`v${tagMajor}: 新しい節を作成 (箇条書き ${newBullets.length} 件 / Documentation ${additions.length} 行)`);
    if (!newBullets.length) review.push('New Features が空のため、冒頭の箇条書きがありません');
} else {
    const [start] = range;
    let end = range[1];
    // ---- パッチかどうか
    const fuIdx = lines.findIndex((l, i) => i > start && i < end && /^### 💡 Feature Updates/.test(l));
    if (fuIdx < 0) fail(`${o.file}: v${tagMajor} の「### 💡 Feature Updates」が見つかりません`);
    let listIdx = fuIdx + 1;
    while (listIdx < end && lines[listIdx].trim() === '') listIdx++;
    if (!/^- /.test(lines[listIdx] ?? '')) fail(`${o.file}: v${tagMajor} の Feature Updates の一覧行が見つかりません`);
    const listed = [...lines[listIdx].matchAll(/\[\**(v\d+\.\d+\.\d+)\**\]/g)].map((m) => m[1]);
    const sameMinor = listed.filter((t) => t.startsWith(`v${tagMajor}.${tagMinor}.`));
    if (sameMinor.length && !listed.includes(o.tag)) {
        console.log(`変更なし: v${tagMajor}.${tagMinor} は ${sameMinor[0]} で記載済みのため ${o.tag} (パッチ) は対象外です`);
        process.exit(0);
    }
    // ---- 3. Documentation (後ろの行から変更して、前の行番号を保つ)
    const docIdx = lines.findIndex((l, i) => i > start && i < end && /^### 📔 Documentation/.test(l));
    if (docs.length) {
        if (docIdx < 0) {
            const at = trimEnd(start, end);
            const additions = mergeDocs(docs);
            lines.splice(at, 0, '', '### 📔 Documentation', '', ...additions.map(renderDocLine));
            end = range[1] + 0;
            log.push(`v${tagMajor}: Documentation の節を追加 (${additions.length} 行)`);
        } else {
            let dEnd = docIdx + 1;
            while (dEnd < lines.length && (lines[dEnd].trim() === '' || /^[-*]\s/.test(lines[dEnd]))) dEnd++;
            const lastItem = trimEnd(docIdx + 1, dEnd);
            const existing = [];
            for (let i = docIdx + 1; i < lastItem; i++) {
                const d = /^[-*]\s/.test(lines[i]) ? parseDocLine(lines[i]) : null;
                if (d) existing.push({ idx: i, d, count: d.links.length });
            }
            // Keep links from lines that cannot be extended for deduplication.
            const skipped = [];
            const additions = mergeDocs(docs, existing.map(({ idx, d }) => (
                d.prefix && hasDocGroupEnd(lines[idx]) ? d : { ...d, prefix: null }
            )), skipped);
            for (const { idx, d, count } of existing) {
                const extra = d.links.slice(count);
                if (!extra.length) continue;
                const add = extra.map((l) => `[${l.label}](${l.url})`).join(' / ');
                lines[idx] = lines[idx].replace(DOC_GROUP_END, () => ` / ${add} )`);
                log.push(`v${tagMajor}: Documentation「${rowLabel(d)}」の行へ追加: ${extra.map((l) => pageKey(l.url)).join(', ')}`);
            }
            if (additions.length) {
                // 既存の行 (拡張済み) をキー付きで取り出し、ページ昇順の位置へ挿入する。既存行は動かさない
                const block = lines.slice(docIdx + 1, lastItem).map((text) => {
                    const item = /^[-*]\s/.test(text);
                    const d = item ? parseDocLine(text) : null;
                    return { text, d, item, key: d ? minKey(d.links) : null };
                });
                for (const add of additions) {
                    const key = minKey(add.links);
                    const prev = block.findLastIndex((b) => b.key !== null && cmpKey(b.key, key) < 0);
                    let at = prev + 1;
                    if (prev < 0) {
                        at = block.findIndex((b) => b.item);
                        if (at < 0) at = block.length;
                    }
                    const where = prev >= 0 ? `「${rowLabel(block[prev].d)}」の行の後ろ` : '先頭';
                    block.splice(at, 0, { text: renderDocLine(add), d: add, item: true, key });
                    log.push(`v${tagMajor}: Documentation「${rowLabel(add)}」の行を追加 (${key}): ${where}`);
                }
                lines.splice(docIdx + 1, lastItem - (docIdx + 1), ...block.map((b) => b.text));
            }
            if (skipped.length) log.push(`v${tagMajor}: Documentation 記載済みのためスキップ: ${[...new Set(skipped)].join(', ')}`);
        }
    }
    // ---- 2. Feature Updates (今回のタグを先頭へ)
    if (!listed.includes(o.tag)) {
        lines[listIdx] = lines[listIdx].replace(/^- /, `- ${tagLink(o.tag)} / `);
        log.push(`v${tagMajor}: Feature Updates に ${o.tag} を追加`);
    }
    // ---- 1. 箇条書き (Feature Updates の見出しの前の、最後の箇条書きの後ろ)
    const fuNow = lines.findIndex((l, i) => i > start && /^### 💡 Feature Updates/.test(l));
    const lastBullet = trimEnd(start + 1, fuNow);
    const existingBullets = new Set(lines.slice(start + 1, lastBullet).map((l) => l.replace(/^- /, '').trim()));
    const fresh = newBullets.filter((b) => !existingBullets.has(b.trim()));
    if (fresh.length) {
        lines.splice(lastBullet, 0, ...fresh.map((b) => `- ${b}`));
        log.push(`v${tagMajor}: 箇条書きを ${fresh.length} 件追加`);
    }
    if (!newBullets.length) review.push('New Features が空のため、箇条書きは追加していません');
}

// ---------------------------------------------------------------- 4. 見出しのリンク (GitHub は最新メジャーだけ Changelog-latest)
for (const i of sectionStarts()) {
    const major = Number(SEC_RE.exec(lines[i])[1]);
    const want = headingFor(major);
    if (lines[i] !== want && /^## ⭐ v\d+ \(\[Changelog\]\(\.?\/?Changelog-(?:latest|v\d+)\)\)$/.test(lines[i])) {
        if (o.platform === 'gh' && lines[i].includes('Changelog-latest') !== (major === latestMajor)) {
            lines[i] = want;
            log.push(`v${major}: 見出しのリンクを ${major === latestMajor ? 'Changelog-latest' : `Changelog-v${major}`} へ修正`);
        }
    }
}

fs.writeFileSync(o.file, crlf ? lines.join('\n').replace(/\n/g, '\r\n') : lines.join('\n'));
for (const l of log) console.log(l);
if (!log.length) console.log('変更なし');
for (const r of new Set(review)) warn(`${o.file}: ${r}`);
