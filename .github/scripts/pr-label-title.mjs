/**
 * title.js の変更箇所からラベルを判定する
 * - title.js には Title / MusicSelector / DataManagement / Precondition の
 *   4画面が含まれているため、ファイル名だけではラベルを決められない
 * - PRのdiffの行番号と、title.js 内の Scene コメントの位置から
 *   どの画面の変更かを判定し、該当ラベルを出力する (1行1ラベル)
 *
 * 環境変数:
 *   GH_API_TOKEN, GITHUB_REPOSITORY, PR_NUMBER
 */
import { readFileSync } from 'node:fs';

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

// Sceneコメントの開始行から画面の範囲を求める
// title.js は checkout 済みのベースブランチ側を読む (Contents APIは使わない)
const titleJs = readFileSync('js/lib/title.js', 'utf8');
const lines = titleJs.split('\n');
const sceneStart = marker => lines.findIndex(l => l.includes(marker)) + 1;
const ranges = [
	{ label: 'func01:Title', from: 1, to: sceneStart('const changeMSelect') - 1 },
	{ label: 'func02:MusicSelector', from: sceneStart('const changeMSelect'), to: sceneStart('Scene : DATA MANAGEMENT') - 1 },
	{ label: 'func03:DataManagement', from: sceneStart('Scene : DATA MANAGEMENT'), to: sceneStart('Scene : PRECONDITION') - 1 },
	{ label: 'func04:Precondition', from: sceneStart('Scene : PRECONDITION'), to: lines.length },
];

// PRのdiffから title.js の変更行 (新ファイル側) を集める
const files = await (await api(`/repos/${GITHUB_REPOSITORY}/pulls/${PR_NUMBER}/files?per_page=100`)).json();
const target = files.find(f => f.filename === 'js/lib/title.js');
if (target?.patch === undefined) process.exit(0);

const changedLines = new Set();
let newLine = 0;
for (const line of target.patch.split('\n')) {
	const hunk = line.match(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,\d+)? @@/);
	if (hunk) {
		newLine = Number(hunk[1]);
	} else if (line.startsWith('+') && !line.startsWith('+++')) {
		changedLines.add(newLine++);
	} else if (!line.startsWith('-')) {
		newLine++;
	}
}

const labels = ranges
	.filter(r => [...changedLines].some(n => n >= r.from && n <= r.to))
	.map(r => r.label);
console.log(labels.join('\n'));
