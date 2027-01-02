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
import { detailItems, markdownLines } from './release-markdown.mjs';

const { GH_API_TOKEN, GITHUB_REPOSITORY, PR_BODY } = process.env;

// 変更内容の各項目から原因バージョンのメジャーを集める
// 「initial」は最初から存在する不具合で、全サポート版が対象になる
const originMajors = new Set();
let originInitial = false;
for (const { content } of detailItems(PR_BODY ?? '')) {
	// markdownLinesは字下げ3文字までのフェンスしか認識しないため、
	// リスト内に字下げされたコードブロックはここで除外する
	let listFence = null;
	let prevLine = '';
	for (const { line, outsideFence } of markdownLines(content)) {
		if (!outsideFence) continue;
		const prev = prevLine;
		prevLine = line;
		const fenceMarker = line.match(/^\s*(`{3,}|~{3,})(.*)$/);
		if (listFence) {
			if (fenceMarker && fenceMarker[1][0] === listFence[0]
				&& fenceMarker[1].length >= listFence.length && !fenceMarker[2].trim()) {
				listFence = null;
			}
			continue;
		}
		if (fenceMarker && (fenceMarker[1][0] === '~' || !fenceMarker[2].includes('`'))) {
			listFence = fenceMarker[1];
			continue;
		}
		const m = line.match(/^\s*[-*]\s*(?:原因バージョン\s*\/\s*Origin|原因バージョン|Origin)\s*[:：]\s*(.*)$/i);
		if (!m) continue;
		// 4文字以上字下げされたコードブロック内の例示は除外する
		// (直前が箇条書きの場合はネストしたメタ情報として扱う)
		if (/^(?: {4}|\t)/.test(line) && !/^\s*[-*]\s/.test(prev)) continue;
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
