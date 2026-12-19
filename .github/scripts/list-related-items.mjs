/**
 * PR本文 (標準入力) から「関連項目 / Related: N-M」行を取り出し、
 * 「項目番号 -> N-M」の形で1行ずつ出力する (R01 プレビューの統合表示用)。
 * 項目番号は、直前の「### N.」見出しの番号を使う。
 */
import fs from 'node:fs';

const body = fs.readFileSync(0, 'utf8').replace(/\r/g, '');
let current = null;
let fence = null;
for (const line of body.split('\n')) {
    const f = line.match(/^\s*(```+|~~~+)/);
    if (f) { fence = fence ? null : f[1][0]; continue; }
    if (fence) continue;
    const h = line.match(/^###\s*(\d+)\./);
    if (h) current = Number(h[1]);
    const m = line.match(/^\s*[-*]\s*(?:関連項目|Related)[^:：\n]*[:：]\s*#?(\d+)\s*-\s*(\d+)\s*$/i);
    if (m && current !== null) console.log(`${current} -> ${Number(m[1])}-${Number(m[2])}`);
}
