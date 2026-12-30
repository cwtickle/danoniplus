#!/usr/bin/env node
/**
 * .github/scripts/update-wiki-deprecated-bugs.mjs
 *
 * Wiki の「更新を終了したバージョンの不具合情報 (DeprecatedVersionBugs)」へ、不具合 1 件を追加する。
 *   対象: GitHub Wiki 日本語 / 英語 (danoniplus-docs) / GitLab Wiki Ja / En (4 ファイルは同じ構造)
 *
 * 追加先 (どの `## vNN` の節に入れるか) は自動で決める:
 *   - ページに節がある終了済みメジャー M のうち、
 *       原因バージョンのメジャー <= M   (原因より前のバージョンには起きない)
 *       M が「修正済みのメジャー」に含まれない  (最終パッチに修正が入っている節には載せない)
 *       M < 修正済みメジャーの最大値  (修正が後続のバージョンにある)
 *   - 修正済みのメジャー = --fix のバージョンのメジャーと、--also-fixed に挙げたメジャー
 *     (--also-fixed はメジャー指定で足りる。フルバージョン指定も受け付けてメジャーに丸める)
 *     (リリースノートの Related Releases に並べる修正済みバージョンと同じもの)
 *
 * 1 項目の書式 (既存と同じ):
 *   - 内容 ⇒ ( [vX.Y.Z](…/releases/tag/vX.Y.Z), [vA.B.C](…) / [Fix](…/pull/N) )
 *   並びは「修正バージョン (複数なら最小) の降順」。同じ修正バージョンの項目は既存の後ろに入れる。
 *   「(現状なし)」の節は、最初の項目で置き換える。同じ内容が既にあれば追加しない (再実行しても重複しない)。
 *
 * 使い方:
 *   node .github/scripts/update-wiki-deprecated-bugs.mjs --file wiki-gh-main/DeprecatedVersionBugs.md \
 *        --origin v38.0.0 --fix v51.2.2 --links 2256 --text "キーコンフィグ画面で…元に戻ってしまう" \
 *        [--also-fixed 50,49] [--note "※ …"] [--dry-run]
 *   --fix        ページに表示する修正バージョン (カンマ区切り。例: v49.3.2,v49.4.2)
 *   --links      Fix リンク (カンマ区切り)。PR 番号 (2256) または比較範囲 (v49.6.1...v49.6.2)。複数なら Fix1, Fix2 …
 *   --text       内容 (不具合が「起きる」側の文)。改行は \n と書く (行末に半角空白 2 つを付けて改行する)
 *   --note       補足 (※ で始まる行を項目の後ろに付ける。任意)
 *
 *   節だけを作る: --file … --add-section v51 [--none-text "(Nothing)"]
 *     (「(現状なし)」の節を、降順の位置へ追加する。--none-text が無ければ既存ページの「(…)」の書き方を使う)
 *
 * 想定と違う構成のときは何も書き換えずにエラー終了する。変更内容は標準出力に出す。
 */
import fs from 'node:fs';

const fail = (msg) => {
    console.error(`::error::${msg}`);
    process.exit(1);
};

// ---------------------------------------------------------------- 引数
const o = {};
const valued = {
    '--file': 'file', '--origin': 'origin', '--fix': 'fix', '--links': 'links', '--text': 'text',
    '--also-fixed': 'alsoFixed', '--note': 'note', '--add-section': 'addSection', '--none-text': 'noneText',
};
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
if (!o.file) fail('--file を指定してください');

const VER = /^v\d+\.\d+\.\d+$/;
const verNums = (v) => v.slice(1).split('.').map(Number);
const cmp = (a, b) => {
    const x = verNums(a);
    const y = verNums(b);
    return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
};
const majorOf = (v) => verNums(v)[0];
const list = (s) => (s ?? '').split(',').map((x) => x.trim()).filter(Boolean);

// ---------------------------------------------------------------- ページ
const raw = fs.readFileSync(o.file, 'utf8');
const crlf = raw.includes('\r\n');
const lines = raw.replace(/\r\n/g, '\n').split('\n');

const SEC = /^## v(\d+)\s*$/;
const sections = () => {
    const heads = lines.map((l, i) => (SEC.test(l) ? i : -1)).filter((i) => i >= 0);
    return heads.map((start, n) => {
        let end = n + 1 < heads.length ? heads[n + 1] : lines.length;
        // 末尾の案内表 (| [< …) より後ろは節に含めない
        const nav = lines.findIndex((l, i) => i > start && i < end && /^\|/.test(l));
        if (nav >= 0) end = nav;
        while (end > start + 1 && lines[end - 1].trim() === '') end--;
        return { major: Number(SEC.exec(lines[start])[1]), start, end };
    });
};
if (!sections().length) fail(`${o.file}: 「## vNN」の節が見つかりません`);

const placeholderRe = /^- \(.+\)\s*$/;
const entrySeparator = /(?:⇒|->|-&gt;)(?=\s*\(\s*\[v\d+\.\d+\.\d+\])/;
const noneText = o.noneText ? o.noneText : (() => {
    const hit = lines.find((l) => placeholderRe.test(l) && !entrySeparator.test(l));
    return hit ? hit.trim().replace(/^- /, '') : '(現状なし)';
})();

const finish = (msgs) => {
    if (!o.dryRun) fs.writeFileSync(o.file, crlf ? lines.join('\n').replace(/\n/g, '\r\n') : lines.join('\n'));
    for (const m of msgs) console.log(m);
};

// ---------------------------------------------------------------- 節だけを作る
if (o.addSection) {
    const m = /^v(\d+)$/.exec(o.addSection);
    if (!m) fail('--add-section は vNN 形式で指定してください');
    if (sections().some((s) => s.major === Number(m[1]))) {
        console.log(`変更なし: v${m[1]} の節は既にあります`);
        process.exit(0);
    }
    // 降順を保つ: 自分より小さい最初の節の前へ。無ければ最後の節の後ろへ
    const secs = sections();
    const next = secs.find((s) => s.major < Number(m[1]));
    const block = [`## v${m[1]}`, `- ${noneText}`, ''];
    if (next) lines.splice(next.start, 0, ...block);
    else lines.splice(secs[secs.length - 1].end, 0, '', ...block.slice(0, 2));
    finish([`v${m[1]}: 節を追加 (${noneText})`]);
    process.exit(0);
}

// ---------------------------------------------------------------- 項目の入力
const fixes = list(o.fix);
const alsoFixed = list(o.alsoFixed);
const links = list(o.links);
if (!VER.test(o.origin ?? '')) fail('--origin は vX.Y.Z 形式で指定してください');
if (!fixes.length || !fixes.every((v) => VER.test(v))) fail('--fix は vX.Y.Z 形式 (カンマ区切り) で指定してください');
const alsoFixedMajors = alsoFixed.map((v) => {
    if (/^v?\d+$/.test(v)) return Number(v.replace(/^v/, ''));
    if (VER.test(v)) return majorOf(v);
    return fail('--also-fixed はメジャー (例: 50,49) か vX.Y.Z 形式 (カンマ区切り) で指定してください');
});
if (!links.length || !links.every((l) => /^\d+$/.test(l) || /^v\d+\.\d+\.\d+\.\.\.v\d+\.\d+\.\d+$/.test(l))) {
    fail('--links は PR 番号 (2256) か比較範囲 (v49.6.1...v49.6.2) をカンマ区切りで指定してください');
}
if (!o.text?.trim()) fail('--text を指定してください');
if (/[\r\x00]/.test(o.text) || (o.note ?? '').includes('\n')) fail('--text / --note に使えない文字があります');

const REPO = 'https://github.com/cwtickle/danoniplus';
const fixLink = (l, i, n) => {
    const label = n === 1 ? 'Fix' : `Fix${i + 1}`;
    return /^\d+$/.test(l) ? `[${label}](${REPO}/pull/${l})` : `[${label}](${REPO}/compare/${l})`;
};
const textLines = o.text.split('\\n').map((t) => t.trim());
const entryLines = (() => {
    const head = textLines.map((t, i) => (i === 0 ? `- ${t}` : t));
    const tail = ` ⇒ ( ${fixes.map((v) => `[${v}](${REPO}/releases/tag/${v})`).join(', ')} / ${links.map((l, i) => fixLink(l, i, links.length)).join(', ')} )`;
    const out = head.map((l, i) => (i < head.length - 1 ? `${l}  ` : `${l}${tail}`));
    if (o.note?.trim()) {
        out[out.length - 1] += '  ';
        out.push(o.note.trim());
    }
    return out;
})();
const normalizedText = textLines.join('').replace(/\s+/g, '');

// ---------------------------------------------------------------- 追加先の節
const fixedMajors = new Set([...fixes.map(majorOf), ...alsoFixedMajors]);
const maxFixed = Math.max(...fixedMajors);
const targets = sections()
    .filter((s) => s.major >= majorOf(o.origin) && !fixedMajors.has(s.major) && s.major < maxFixed)
    .map((s) => s.major);
if (!targets.length) {
    console.log('変更なし: 追加先の節がありません (原因・修正のバージョンを確認してください)');
    process.exit(0);
}

/** 節の中の項目ブロック [{ start, end, key, text }] (end は含まない) */
function entriesOf(sec) {
    const out = [];
    let cur = null;
    for (let i = sec.start + 1; i < sec.end; i++) {
        const l = lines[i];
        if (/^- /.test(l)) {
            cur = { start: i, end: i + 1 };
            out.push(cur);
        } else if (cur && l.trim() !== '' && cur.end === i) cur.end = i + 1;
        else cur = null;
    }
    for (const e of out) {
        const block = lines.slice(e.start, e.end).join('\n');
        const [before, after = ''] = block.split(entrySeparator, 2);
        const vs = [...after.matchAll(/releases\/tag\/(v\d+\.\d+\.\d+)/g)].map((m) => m[1]).sort(cmp);
        e.key = vs[0] ?? null;
        e.text = before.replace(/^- /, '').replace(/\s+/g, '');
        e.placeholder = !entrySeparator.test(block) && placeholderRe.test(block);
    }
    return out;
}

const newKey = [...fixes].sort(cmp)[0];
const log = [];
// 後ろの節から書き換える (行番号がずれないように)
for (const major of [...targets].sort((a, b) => a - b)) {
    const sec = sections().find((s) => s.major === major);
    const entries = entriesOf(sec);
    if (entries.some((e) => e.text === normalizedText)) {
        log.push(`v${major}: 既にあります (スキップ)`);
        continue;
    }
    const placeholder = entries.find((e) => e.placeholder);
    if (placeholder) {
        lines.splice(placeholder.start, placeholder.end - placeholder.start, ...entryLines);
        log.push(`v${major}: 「${noneText}」を置き換えて追加`);
        continue;
    }
    // 修正バージョンの降順: 自分より小さい最初の項目の前へ。無ければ最後へ
    const before = entries.find((e) => e.key && cmp(e.key, newKey) < 0);
    const at = before ? before.start : entries.length ? entries[entries.length - 1].end : sec.end;
    // 直前の項目が補足 (※) 付きなら、その行の後ろに入るためそのまま挿入できる
    lines.splice(at, 0, ...entryLines);
    log.push(`v${major}: 追加 (${before ? `${before.key} の項目の前` : '末尾'})`);
}
finish(log.reverse());
