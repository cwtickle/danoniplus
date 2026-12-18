/**
 * ID一覧 (Wiki IdReferenceIndex) に影響する変更かどうかを判定する
 * - PRのdiffで追加された行からIDらしい文字列を取り出し、
 *   WikiのID一覧に無いものがあれば「Layout Changes」対象とみなす
 * - 対象と判定したら標準出力にラベル名を出す
 *
 * 環境変数:
 *   GH_API_TOKEN, GITHUB_REPOSITORY, PR_NUMBER
 */
const { GITHUB_REPOSITORY, PR_NUMBER } = process.env;
// 旧ワークフロー (環境変数名 GITHUB_TOKEN) のブランチから実行されても動くよう両対応
const GH_API_TOKEN = process.env.GH_API_TOKEN || process.env.GITHUB_TOKEN;

const api = async (path, accept = 'application/vnd.github+json') => {
	const res = await fetch(`https://api.github.com${path}`, {
		headers: { Authorization: `Bearer ${GH_API_TOKEN}`, Accept: accept },
	});
	if (!res.ok) throw new Error(`${path}: ${res.status}`);
	return res;
};

// WikiのID一覧 (日本語版) に載っているIDを集める
const wiki = await (await fetch(
	'https://raw.githubusercontent.com/wiki/cwtickle/danoniplus/IdReferenceIndex.md',
)).text();
const wikiIds = new Set([...wiki.matchAll(/`([A-Za-z][\w*]*)`/g)].map(m => m[1]));

// PRのdiffで追加された行からID候補を取り出す
// (btn*/lbl*/lnk* などの接頭辞を持つ文字列リテラル)
const files = await (await api(`/repos/${GITHUB_REPOSITORY}/pulls/${PR_NUMBER}/files?per_page=100`)).json();
const idPattern = /['"`](btn|lbl|lnk|div|img|canvas|input|select|table|tr|td)[A-Z][\w]*['"`]/g;
const candidates = new Set();
for (const file of files) {
	if (!file.filename.startsWith('js/') || file.patch === undefined) continue;
	for (const line of file.patch.split('\n')) {
		if (!line.startsWith('+') || line.startsWith('+++')) continue;
		for (const m of line.matchAll(idPattern)) {
			candidates.add(m[0].slice(1, -1));
		}
	}
}

const newIds = [...candidates].filter(id => !wikiIds.has(id));
if (newIds.length > 0) {
	console.error(`ID一覧に無いID候補: ${newIds.join(', ')}`);
	console.log('Layout Changes');
}
