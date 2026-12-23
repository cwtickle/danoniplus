/**
 * Revert の辺 (標準入力、各行「Revert PR番号 -> 取り消し先PR番号」) を選択範囲で判定する。
 * 環境変数 PRS: 選択範囲 (例: 2333:2,2340。develop では PR 番号のカンマ区切り)
 * 出力は collect の summary と同じ「#N が #M を取り消し、...」の形。
 */
import fs from 'node:fs';

const selected = new Set((process.env.PRS ?? '').split(',').filter(Boolean).map((spec) => Number(spec.split(':')[0])));
const edges = new Map();
for (const line of fs.readFileSync(0, 'utf8').split('\n').filter(Boolean)) {
    const m = line.match(/^(\d+) -> (\d+)$/);
    if (m) edges.set(Number(m[1]), Number(m[2]));
}
for (const [num, target] of edges) {
    if (!selected.has(num)) continue;
    if (!selected.has(target)) {
        console.log(`#${num} が #${target} を取り消し、取り消し先は今回のリリース範囲にありません`);
        continue;
    }
    let root = target;
    let depth = 1;
    const seen = new Set([num]);
    while (edges.has(root) && selected.has(root) && !seen.has(root)) {
        seen.add(root);
        root = edges.get(root);
        depth++;
    }
    if (seen.has(root) && edges.has(root)) {
        console.log(`#${num} の Revert の参照が循環しているため、除外しません`);
        continue;
    }
    console.log(depth % 2 === 1
        ? `#${num} が #${target} を取り消し、#${root} と #${num} をリリースノートから除外`
        : `#${num} が #${target} を取り消し、#${root} は有効に戻るため除外しない`);
}
