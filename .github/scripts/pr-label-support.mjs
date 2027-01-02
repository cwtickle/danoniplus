/**
 * サポート版への修正が必要なPRかどうかを判定する
 * - PR本文の変更内容にある各項目の「原因バージョン / Origin」を取り出し、
 *   そのメジャーが存在するサポートブランチ (support/vXX) のどれか以下であれば
 *   「need-to-fix-supportVer.」対象とみなす
 * - 対象と判定したら標準出力にラベル名を出す
 *
 * 環境変数:
 *   GH_API_TOKEN, GITHUB_REPOSITORY, PR_BODY
 */
import { detailItems } from './release-markdown.mjs';

const { GH_API_TOKEN, GITHUB_REPOSITORY, PR_BODY } = process.env;

// 変更内容の各項目から原因バージョンのメジャーを集める
// 「initial」は最初から存在する不具合で、全サポート版が対象になる
const originMajors = new Set();
let originInitial = false;
for (const { content } of detailItems(PR_BODY ?? '')) {
	// detailItemsでHTMLコメントは除去済み。コードフェンスは字下げの深さに
	// かかわらずここで追跡し、フェンス内の例示を除外する
	// (共通のmarkdownLinesは字下げ3文字までしか認識せず、開始と終了で
	// 字下げが違うと後続行の判定がずれるため)
	let fence = null;
	let prevLine = '';
	let inList = false;
	for (const line of content.split('\n')) {
		const fenceMarker = line.match(/^\s*(`{3,}|~{3,})(.*)$/);
		if (fence) {
			if (fenceMarker && fenceMarker[1][0] === fence[0]
				&& fenceMarker[1].length >= fence.length && !fenceMarker[2].trim()) {
				fence = null;
			}
			prevLine = line;
			continue;
		}
		const prev = prevLine;
		prevLine = line;
		if (fenceMarker && (fenceMarker[1][0] === '~' || !fenceMarker[2].includes('`'))) {
			fence = fenceMarker[1];
			continue;
		}
		const wasInList = inList;
		if (/^\s*[-*]\s/.test(line)) inList = true;
		const m = line.match(/^\s*[-*]\s*(?:原因バージョン\s*\/\s*Origin|原因バージョン|Origin)\s*[:：]\s*(.*)$/i);
		if (!m) continue;
		// 字下げコードブロック内の例示は除外する。直前も字下げされた通常行の
		// 場合と、箇条書きの外で空行の後に字下げされた場合が該当し、
		// 箇条書きやフェンスの後に続く字下げOriginはネストしたメタ情報として扱う
		const indent = line.match(/^( *|\t)/)[1].replace('\t', '    ').length;
		if (indent >= 4 && ((/^(?: {4}|\t)/.test(prev) && !/^\s*(?:[-*]\s|`{3,}|~{3,})/.test(prev))
			|| (!prev.trim() && !wasInList))) continue;
		if (/\binitial\b/i.test(m[1])) originInitial = true;
		for (const v of m[1].matchAll(/v?(\d+)\.\d+\.\d+/g)) {
			originMajors.add(Number(v[1]));
		}
	}
}
if (originMajors.size === 0 && !originInitial) {
	process.exit(0);
}

// 存在するサポートブランチのメジャーを集める
const res = await fetch(
	`https://api.github.com/repos/${GITHUB_REPOSITORY}/git/matching-refs/heads/support/`,
	{
		headers: {
			...(GH_API_TOKEN ? { Authorization: `Bearer ${GH_API_TOKEN}` } : {}),
			Accept: 'application/vnd.github+json',
		},
	},
);
if (!res.ok) throw new Error(`matching-refs: ${res.status}`);
const supportMajors = (await res.json())
	.map(ref => ref.ref.match(/^refs\/heads\/support\/v(\d+)$/)?.[1])
	.filter(major => major !== undefined)
	.map(Number);
if (supportMajors.length === 0) {
	process.exit(0);
}

const maxSupportMajor = Math.max(...supportMajors);
const targetMajors = [...originMajors].filter(major => major <= maxSupportMajor);
if (originInitial || targetMajors.length > 0) {
	console.error(
		`原因バージョン: ${[...originMajors, ...(originInitial ? ['initial'] : [])].join(', ')} / `
		+ `最新のサポートブランチ: support/v${maxSupportMajor}`,
	);
	console.log('need-to-fix-supportVer.');
}
