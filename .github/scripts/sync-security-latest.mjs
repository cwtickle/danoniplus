#!/usr/bin/env node
/**
 * .github/scripts/sync-security-latest.mjs
 *
 * SECURITY.md (サポートバージョン表) の「Latest Version」を、実在する最新タグに揃える。
 *
 * 背景: サポート版 (support/vXX) の R01 は --no-security で SECURITY.md を更新しない。
 * 最新版の R01 (bump-version.mjs) も自メジャーの行しか更新しないため、
 * サポート版を出しても、表の該当メジャー行の Latest Version が古いままになっていた。
 * サポート版は最新版より先にタグを付けるため、最新版の R01 の時点で、サポート版のタグは既に存在する。
 * そこで、最新版の R01 で他メジャーの行をまとめて同期し、R02 で同期漏れを検査する。
 *
 * 対象: Supported が :x: ではない行 (更新を終了した行は (final) 固定のため触れない)
 * 除外: --skip-major で指定したメジャー (自メジャーはタグ作成前のため別処理)
 * 同期: 行の Latest Version より新しいタグがあるときだけ差し替える (古いタグへは戻さない)
 *
 * 使い方:
 *   node .github/scripts/sync-security-latest.mjs --skip-major 54            # SECURITY.md を更新する
 *   node .github/scripts/sync-security-latest.mjs --skip-major 54 --check    # 更新せず、不一致があれば exit 1
 *
 * 想定と違う構成 (Latest Version のリンクを読めない行など) は、何も書き換えずにエラー終了する。
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

const TAG_RE = /^v\d+\.\d+\.\d+$/;
const LATEST_LINK_RE = /\[(v\d+\.\d+\.\d+)\]\(https:\/\/github\.com\/cwtickle\/danoniplus\/releases\/tag\/(v\d+\.\d+\.\d+)\)/;

const nums = (v) => v.slice(1).split('.').map(Number);
const cmpVer = (a, b) => {
    const x = nums(a);
    const y = nums(b);
    return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
};

/** git のタグ一覧 (vX.Y.Z 形式のみ)。fetch-depth: 0 の checkout が前提 */
export function listTags() {
    return execFileSync('git', ['tag', '--list'], { encoding: 'utf8' })
        .split('\n').map((s) => s.trim()).filter((t) => TAG_RE.test(t));
}

/**
 * SECURITY.md の本文を受け取り、他メジャー行の Latest Version を tags の最大値へ揃える。
 * @param {string} text   SECURITY.md の内容
 * @param {string[]} tags 実在するタグ (vX.Y.Z)
 * @param {{ skipMajor?: number|string }} [opts]
 * @returns {{ text: string, changes: {major:number, from:string, to:string}[], warnings: string[] }}
 */
export function syncLatestVersions(text, tags, { skipMajor } = {}) {
    const skip = skipMajor === undefined ? null : Number(skipMajor);
    const crlf = text.includes('\r\n');
    const lines = text.replace(/\r\n/g, '\n').split('\n');
    const changes = [];
    const warnings = [];

    const maxOf = new Map(); // major -> 最大タグ
    for (const tag of tags) {
        const major = nums(tag)[0];
        if (!maxOf.has(major) || cmpVer(tag, maxOf.get(major)) > 0) maxOf.set(major, tag);
    }

    for (let i = 0; i < lines.length; i++) {
        const row = /^\|[ \t]*v(\d+)\b/.exec(lines[i]);
        if (!row) continue;
        const major = Number(row[1]);
        const cells = lines[i].split('|').slice(1, -1);
        if (major === skip) continue;
        if (cells.length < 3 || /:x:/.test(cells[1])) continue; // 更新終了 ((final) 固定)

        const hit = LATEST_LINK_RE.exec(lines[i]);
        if (!hit || hit[1] !== hit[2]) {
            throw new Error(`SECURITY.md の v${major} 行で Latest Version のリンクを読めません: ${lines[i]}`);
        }
        const current = hit[1];
        const max = maxOf.get(major);
        if (!max) {
            warnings.push(`v${major}: タグが見つからないため同期できません (表: ${current})`);
            continue;
        }
        const order = cmpVer(max, current);
        if (order < 0) {
            warnings.push(`v${major}: 表の ${current} が実在する最新タグ ${max} より新しくなっています`);
            continue;
        }
        if (order === 0) continue;
        const link = `[${max}](https://github.com/cwtickle/danoniplus/releases/tag/${max})`;
        lines[i] = lines[i].replace(LATEST_LINK_RE, () => link);
        changes.push({ major, from: current, to: max });
    }

    const out = lines.join('\n');
    return { text: crlf ? out.replace(/\n/g, '\r\n') : out, changes, warnings };
}

// ---------------------------------------------------------------- CLI
function main(argv) {
    const o = { file: 'SECURITY.md', check: false };
    const valued = { '--file': 'file', '--skip-major': 'skipMajor' };
    for (let i = 0; i < argv.length; i++) {
        if (argv[i] === '--check') o.check = true;
        else if (Object.hasOwn(valued, argv[i])) {
            if (!argv[i + 1] || argv[i + 1].startsWith('--')) throw new Error(`${argv[i]} に値を指定してください`);
            o[valued[argv[i]]] = argv[++i];
        } else throw new Error(`未知の引数: ${argv[i]}`);
    }
    if (o.skipMajor !== undefined && !/^\d+$/.test(o.skipMajor)) throw new Error('--skip-major は数字で指定してください (例: 54)');

    const tags = listTags();
    if (!tags.length) throw new Error('vX.Y.Z 形式のタグがありません (checkout は fetch-depth: 0 が必要です)');
    const raw = fs.readFileSync(o.file, 'utf8');
    const { text, changes, warnings } = syncLatestVersions(raw, tags, { skipMajor: o.skipMajor });

    for (const w of warnings) console.log(`::warning file=${o.file}::${w}`);
    if (o.check) {
        for (const c of changes) {
            console.log(`::error file=${o.file}::v${c.major} 行の Latest Version が ${c.from} のままです。実在する最新タグは ${c.to} です`);
        }
        if (changes.length) {
            console.log('::error::サポート版の最新タグが SECURITY.md に反映されていません。R01 を同じバージョンで再実行して SECURITY.md を同期してください');
            process.exit(1);
        }
        console.log('SECURITY.md の他メジャー行の Latest Version は最新です');
        return;
    }
    if (changes.length) fs.writeFileSync(o.file, text);
    for (const c of changes) console.log(`${o.file}: v${c.major} Latest Version ${c.from} -> ${c.to}`);
    if (!changes.length) console.log('変更なし');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    try {
        main(process.argv.slice(2));
    } catch (e) {
        console.error(`::error::${e.message}`);
        process.exit(1);
    }
}
