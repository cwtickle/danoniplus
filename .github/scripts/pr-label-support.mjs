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
	// detailItemsでHTMLコメントは除去済み。フェンスと字下げコードの判定は
	// 箇条書きの入れ子を追跡し、本文位置に対する相対字下げで行う
	// (共通のmarkdownLinesは字下げ3文字までしか認識せず、開始と終了で
	// 字下げが違うと後続行の判定がずれるため)
	let fence = null;
	const listStack = []; // { markerIndent, contentIndent }
	let blankBefore = true;
	for (const rawLine of content.split('\n')) {
		const line = rawLine.replaceAll('\t', '    ');
		const indent = line.match(/^ */)[0].length;
		const fenceMarker = line.match(/^ *(`{3,}|~{3,})(.*)$/);
		if (fence) {
			if (fenceMarker && fenceMarker[1][0] === fence.marker[0]
				&& fenceMarker[1].length >= fence.marker.length && !fenceMarker[2].trim()
				&& indent - fence.baseIndent < 4) {
				fence = null;
			}
			blankBefore = false;
			continue;
		}
		if (!line.trim()) {
			blankBefore = true;
			continue;
		}
		const listItem = line.match(/^( *)([-*+]|\d{1,9}[.)])( +)/);
		// 空行の後に字下げが戻った通常行は、箇条書きの外に出たものとして扱う
		if (blankBefore || listItem) {
			while (listStack.length && indent < listStack.at(-1).contentIndent) listStack.pop();
		}
		const parent = listStack.at(-1);
		const baseIndent = parent && indent >= parent.contentIndent ? parent.contentIndent : 0;
		const relativeIndent = indent - baseIndent;
		// 相対字下げ4文字以上の区切りは字下げコード内の文字列であり、
		// フェンス開始にはしない
		if (fenceMarker && relativeIndent < 4
			&& (fenceMarker[1][0] === '~' || !fenceMarker[2].includes('`'))) {
			fence = { marker: fenceMarker[1], baseIndent };
			blankBefore = false;
			continue;
		}
		const m = line.match(/^ *[-*]\s*(?:原因バージョン\s*\/\s*Origin|原因バージョン|Origin)\s*[:：]\s*(.*)$/i);
		if (listItem && relativeIndent < 4) {
			const markerIndent = listItem[1].length;
			while (listStack.length && markerIndent < listStack.at(-1).markerIndent) listStack.pop();
			const spaces = listItem[3].length;
			const contentIndent = markerIndent + listItem[2].length + (spaces > 4 ? 1 : spaces);
			if (listStack.length && markerIndent < listStack.at(-1).contentIndent) {
				listStack[listStack.length - 1] = { markerIndent, contentIndent };
			} else {
				listStack.push({ markerIndent, contentIndent });
			}
		}
		blankBefore = false;
		if (!m) continue;
		// 相対字下げ4文字以上のOriginは字下げコード内の例示として除外する
		if (relativeIndent >= 4) continue;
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
