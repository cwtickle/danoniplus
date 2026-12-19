/**
 * 関連項目の辺 (標準入力、各行「統合する側ID -> 統合先ID」) を選択範囲と循環で判定する。
 * 環境変数 PRS: 選択範囲 (例: 2333:2,2340:1。develop では PR 番号のカンマ区切り)
 * 出力: 「統合: A -> B」/「関連項目 B は範囲外のため統合しません (A)」/「関連項目が循環しているため統合しません (A)」
 */
import fs from 'node:fs';

const selected = new Map();
for (const spec of (process.env.PRS ?? '').split(',').filter(Boolean)) {
    const [pr, items] = spec.split(':');
    selected.set(Number(pr), items ? new Set(items.split('+').map(Number)) : null);
}
const inScope = (id) => {
    const [pr, num] = id.split('-').map(Number);
    return selected.has(pr) && (selected.get(pr) === null || selected.get(pr).has(num));
};
const categories = new Map((process.env.ITEM_CATEGORIES_FILE ? fs.readFileSync(process.env.ITEM_CATEGORIES_FILE, 'utf8') : process.env.ITEM_CATEGORIES ?? '').split('\n').filter(Boolean).map((l) => l.split(' ')));
const edges = new Map();
const lines = [];
for (const line of fs.readFileSync(0, 'utf8').split('\n').filter(Boolean)) {
    const m = line.match(/^(\d+-\d+) -> (\d+-\d+)$/);
    if (!m) continue;
    lines.push([m[1], m[2]]);
    edges.set(m[1], m[2]);
}
for (const [src, tgt] of lines) {
    if (!inScope(src)) continue;
    if (!inScope(tgt) || !categories.has(tgt)) {
        console.log(`関連項目 ${tgt} は範囲外のため統合しません (${src})`);
        continue;
    }
    if (categories.get(tgt) === 'unknown') {
        // 分類不明でも循環していれば循環として表示する
        const seen = new Set([src]);
        let c = tgt;
        let cyc = false;
        while (edges.has(c) && inScope(edges.get(c))) {
            c = edges.get(c);
            if (seen.has(c)) { cyc = true; break; }
            seen.add(c);
        }
        console.log(cyc ? `関連項目が循環しているため統合しません (${src})` : `関連項目 ${tgt} は分類不明のため統合しません (${src})`);
        continue;
    }
    const path = new Set([src]);
    let cur = tgt;
    let root = tgt;
    let stopped = false;
    let cycle = false;
    while (edges.has(cur) && inScope(edges.get(cur))) {
        cur = edges.get(cur);
        if (path.has(cur)) { cycle = true; break; }
        path.add(cur);
        if (!stopped && categories.has(cur) && categories.get(cur) !== 'unknown') root = cur;
        else stopped = true;
    }
    console.log(cycle ? `関連項目が循環しているため統合しません (${src})` : `統合: ${src} -> ${root}`);
}
