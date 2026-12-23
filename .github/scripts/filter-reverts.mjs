/**
 * Revert の辺 (標準入力、各行「Revert PR番号 -> 取り消し先PR番号」) を選択範囲で判定する。
 * 環境変数 PRS: 選択範囲 (例: 2333:2,2340。develop では PR 番号のカンマ区切り)
 * 環境変数 EXCLUDED_FILE: 指定時は、除外する PR 番号を1行ずつ書き出す (関連項目判定の対象から外すため)
 * 出力は collect の summary と同じ「#N が #M を取り消し、...」の形 (最終的な除外集合に基づく)。
 */
import fs from 'node:fs';
import { resolveReverts } from './release-markdown.mjs';

const selected = new Set((process.env.PRS ?? '').split(',').filter(Boolean).map((spec) => Number(spec.split(':')[0])));
const edges = new Map();
for (const line of fs.readFileSync(0, 'utf8').split('\n').filter(Boolean)) {
    const m = line.match(/^(\d+) -> (\d+)$/);
    if (m) edges.set(Number(m[1]), Number(m[2]));
}
const { excluded, rows } = resolveReverts(selected, edges);
if (process.env.EXCLUDED_FILE) fs.writeFileSync(process.env.EXCLUDED_FILE, [...excluded].sort((a, b) => a - b).join('\n'));
for (const r of rows) {
    if (r.kind === 'cycle') console.log(`#${r.pr} の Revert の参照が循環しているため、除外しません`);
    else if (r.kind === 'outside') console.log(`#${r.pr} が #${r.target} を取り消し、取り消し先は今回のリリース範囲にありません`);
    else if (r.kind === 'excluded') console.log(`#${r.pr} が #${r.target} を取り消し、${r.root === r.pr ? `#${r.pr}` : `#${r.root} と #${r.pr}`} をリリースノートから除外`);
    else console.log(`#${r.pr} が #${r.target} を取り消し、#${r.root} は有効に戻るため除外しない`);
}
