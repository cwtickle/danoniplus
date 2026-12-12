// .github/scripts/bump-version.mjs
// usage: node .github/scripts/bump-version.mjs 54.0.0 [--base origin/master] [--date 2026/11/25] [--no-security]
//   --no-security: SECURITY.md を更新しない (サポートバージョン用)
//   (最新版では、自メジャー行のほか、他メジャー行の Latest Version も実在する最新タグへ同期する)
import { execSync, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { listTags, syncLatestVersions } from './sync-security-latest.mjs';

const [, , version, ...rest] = process.argv;
if (!/^\d+\.\d+\.\d+$/.test(version ?? '')) {
    console.error('version を X.Y.Z 形式で指定してください');
    process.exit(1);
}
const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const opt = (name, def) => {
    const i = rest.indexOf(name);
    return i >= 0 ? rest[i + 1] : def;
};
const base = opt('--base', 'origin/master');
const skipSecurity = rest.includes('--no-security');
const d = new Date(Date.now() + 9 * 3600 * 1000); // JST
const date = opt(
    '--date',
    `${d.getUTCFullYear()}/${String(d.getUTCMonth() + 1).padStart(2, '0')}/${String(d.getUTCDate()).padStart(2, '0')}`
);
// SECURITY.md の First Release 用（YYYY-MM-DD）
const isoDate = date.replace(/\//g, '-');

const [majorStr] = version.split('.');
const safeMajor = escapeRegExp(majorStr);

// 書き込み予定をまとめて保持: { path, content, log }
const pendingWrites = [];

// 1. master との差分ファイル（js / css）
const changed = execSync(`git diff --name-only ${base}...HEAD -- js css`, { encoding: 'utf8' })
    .split('\n')
    .filter((f) => /\.(js|css)$/.test(f) && fs.existsSync(f));

const revisedRe = /^(\s*(?:\*\s*)?Revised\s*:\s*)\d{4}\/\d{2}\/\d{2}(\s*\(v[^)]*\))?/m;
const targets = new Set(changed);
targets.add('js/danoni_main.js');

for (const f of targets) {
    if (!fs.existsSync(f)) continue;
    let src = fs.readFileSync(f, 'utf8');
    const isMain = f.endsWith('danoni_main.js');

    if (!revisedRe.test(src) && !isMain) {
        console.warn(`skip (Revised なし): ${f}`);
        continue;
    }

    if (revisedRe.test(src)) {
        src = src.replace(revisedRe, `$1${date}${isMain ? '' : ` (v${version})`}`);
    }
    // danoni_main.js は日付のみ（バージョンは g_version 側に持つ）
    if (isMain) {
        src = src
            .replace(/^(const g_version\s*=\s*`Ver )[^`]+(`;)/m, `$1${version}$2`)
            .replace(/^(const g_revisedDate\s*=\s*`)[^`]+(`;)/m, `$1${date}$2`);
    }

    pendingWrites.push({ path: f, content: src, log: `updated: ${f}` });
}

// 2. package.json
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
pkg.version = version;
pendingWrites.push({
    path: 'package.json',
    content: JSON.stringify(pkg, null, 2) + '\n',
    log: 'updated: package.json',
});

// 3. SECURITY.md（既存行の更新 or 新メジャー行追加＋直前メジャーの Logs 切替）
//    サポートバージョン (--no-security) では更新しない
let securityDelegate = false;
if (!skipSecurity) {
    let sec = fs.readFileSync('SECURITY.md', 'utf8');
    const rowRe = new RegExp(`^(\\|[ \\t]*v${safeMajor}(?:[ :].*))$`, 'm');
    const targetRe = /\[v\d+\.\d+\.\d+\]\(https:\/\/github\.com\/cwtickle\/danoniplus\/releases\/tag\/v\d+\.\d+\.\d+\)/;
    const link = `[v${version}](https://github.com/cwtickle/danoniplus/releases/tag/v${version})`;

    let delegateNewMajor = false;
    if (rowRe.test(sec)) {
        let matched = false;
        sec = sec.replace(rowRe, (row) => {
            if (!targetRe.test(row)) {
                throw new Error(`SECURITY.md の v${majorStr} 行で Latest Version リンクが一致しません: ${row}`);
            }
            matched = true;
            return row.replace(targetRe, link);
        });
        if (!matched) {
            throw new Error(`SECURITY.md の v${majorStr} 行を更新できませんでした。`);
        }
    } else {
        // 新メジャー: 行の追加・終了/警告ステータス・説明文は Wiki と同じスクリプトで更新する (書き出し後に実行)
        delegateNewMajor = true;
    }

    // 他メジャー (サポート版) の Latest Version を、実在する最新タグへ揃える。
    // サポート版は最新版より先にタグを付けるため、この時点でタグが存在する (checkout は fetch-depth: 0 が前提)。
    // 新メジャーの場合も、委譲先が終了メジャーの行に (final) を付ける前に同期しておく必要がある。
    const synced = syncLatestVersions(sec, listTags(), { skipMajor: majorStr });
    for (const w of synced.warnings) console.warn(`warning (SECURITY.md): ${w}`);
    for (const c of synced.changes) console.log(`SECURITY.md: v${c.major} Latest Version ${c.from} -> ${c.to}`);
    const secChanged = synced.text !== sec || !delegateNewMajor;
    sec = synced.text;

    if (secChanged) pendingWrites.push({ path: 'SECURITY.md', content: sec, log: 'updated: SECURITY.md' });
    securityDelegate = delegateNewMajor;
}

// 4. すべて問題なく生成できたあとに一括書き出し
for (const item of pendingWrites) {
    fs.writeFileSync(item.path, item.content, 'utf8');
    console.log(item.log);
}

if (securityDelegate) {
    execFileSync('node', [
        '.github/scripts/update-wiki-security-policy.mjs',
        '--file', 'SECURITY.md',
        '--variant', 'gh',
        '--lang', 'ja',
        '--tag', `v${version}`,
        '--date', isoDate,
        '--logs-base', 'https://github.com/cwtickle/danoniplus/wiki',
    ], { stdio: 'inherit' });
    console.log('updated: SECURITY.md (support policy)');
}