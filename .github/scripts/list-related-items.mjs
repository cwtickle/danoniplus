/**
 * PR本文 (標準入力) から「関連項目 / Related: N-M」行を取り出し、
 * 「項目番号 -> N-M」の形で1行ずつ出力する (R01 プレビューの統合表示用)。
 * 項目の境界とフェンス・コメントの扱いは collect と同じ release-markdown.mjs を使う。
 */
import fs from 'node:fs';
import { detailItems, markdownLines } from './release-markdown.mjs';

const body = fs.readFileSync(0, 'utf8');
for (const { num, content } of detailItems(body)) {
    let related = null;
    for (const { line, outsideFence } of markdownLines(content, { hideComments: true })) {
        if (!outsideFence) continue;
        const m = line.match(/^\s*[-*]\s*(?:関連項目|Related)[^:：\n]*[:：]\s*#?(\d+)\s*-\s*(\d+)(\s*\(remarks\))?\s*$/i);
        if (m) related = `${Number(m[1])}-${Number(m[2])}`;
    }
    if (related) console.log(`${num} -> ${related}`);
}
