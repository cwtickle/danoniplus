/**
 * list-related-items.mjs の出力 (標準入力) を、prs 指定の選択範囲で絞る。
 * 環境変数: SRC_PR (統合する側の PR 番号), PRS (例: 2333:2,2340:1), ITEMS (統合する側の選択項目、空なら全項目)
 * 出力: 「統合: SRC-項目 -> 統合先」または「関連項目 統合先 は範囲外のため統合しません (SRC-項目)」
 */
import fs from 'node:fs';

const srcPr = Number(process.env.SRC_PR);
const selected = new Map();
for (const spec of (process.env.PRS ?? '').split(',').filter(Boolean)) {
    const [pr, items] = spec.split(':');
    selected.set(Number(pr), items ? new Set(items.split('+').map(Number)) : null);
}
const srcItems = process.env.ITEMS ? new Set(process.env.ITEMS.split('+').map(Number)) : null;
for (const line of fs.readFileSync(0, 'utf8').split('\n').filter(Boolean)) {
    const m = line.match(/^(\d+) -> (\d+)-(\d+)$/);
    if (!m) continue;
    const [, src, tgtPr, tgtNum] = m.map(Number);
    if (srcItems && !srcItems.has(src)) continue;
    const tgt = selected.get(tgtPr);
    if (selected.has(tgtPr) && (tgt === null || tgt.has(tgtNum))) {
        console.log(`統合: ${srcPr}-${src} -> ${tgtPr}-${tgtNum}`);
    } else {
        console.log(`関連項目 ${tgtPr}-${tgtNum} は範囲外のため統合しません (${srcPr}-${src})`);
    }
}
