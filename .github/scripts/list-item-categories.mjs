/** PR本文 (標準入力) の項目を「番号 分類」で出力する。分類は collect と同じ対応。 */
import fs from 'node:fs';
import { detailItems } from './release-markdown.mjs';
const CATEGORY = { feat: 'new', improve: 'improvements', refactor: 'improvements', fix: 'bugfix', chore: 'chores', doc: 'chores', docs: 'chores' };
for (const { num, headingText } of detailItems(fs.readFileSync(0, 'utf8'))) {
    const type = headingText.match(/^(feat|improve|refactor|fix|chore|docs?)(?:\([^)]*\))?[ \t]*[:：][ \t]*(.+)$/i)?.[1].toLowerCase();
    console.log(`${num} ${type ? CATEGORY[type] : 'unknown'}`);
}
