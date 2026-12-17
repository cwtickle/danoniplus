#!/usr/bin/env node
/**
 * ステージ済みの変更を GitHub API (GraphQL createCommitOnBranch) でコミットする。
 *
 * GitHub App のトークンで `git commit` して push したコミットは unsigned になるが、
 * API 経由で作成したコミットは GitHub が署名して Verified になる。
 * そのため、リリース用 bot のコミットはこのスクリプト経由で作成する。
 *
 * 使い方:
 *   GH_TOKEN=<app token> node .github/scripts/api-commit.mjs \
 *     --branch <branch> --message <headline> [--body <body>] [--tag <tag>] [--dry-run]
 *
 * 前提: 変更が `git add` 済みで、HEAD が対象ブランチの先端と一致していること。
 * --tag を付けると、作成したコミットを指す軽量タグも API で作成する。
 */
import { execFileSync } from 'node:child_process';

const args = process.argv.slice(2);
const opt = name => {
	const i = args.indexOf(`--${name}`);
	if (i < 0) return undefined;
	if (i + 1 >= args.length) {
		console.error(`--${name} には値が必要です`);
		process.exit(1);
	}
	return args[i + 1];
};
const branch = opt('branch');
const message = opt('message');
const body = opt('body');
const tag = opt('tag');
const dryRun = args.includes('--dry-run');
if (!branch || !message) {
	console.error('usage: api-commit.mjs --branch <branch> --message <headline> [--body <body>] [--tag <tag>] [--dry-run]');
	process.exit(1);
}

const git = (...a) => execFileSync('git', a, { encoding: 'utf8' });

// ステージ済み変更を additions / deletions に分ける (rename は削除+追加として扱う)
const status = git('diff', '--cached', '--name-status', '-z', '--no-renames').split('\0').filter(Boolean);
const additions = [];
const deletions = [];
for (let i = 0; i < status.length; i += 2) {
	const [code, path] = [status[i], status[i + 1]];
	if (code === 'D') deletions.push({ path });
	else additions.push({ path, contents: execFileSync('git', ['show', `:${path}`]).toString('base64') }); // 作業ツリーではなくindexの内容を使う
}
if (additions.length === 0 && deletions.length === 0) {
	console.error('コミット対象の変更がありません');
	process.exit(1);
}

const repo = process.env.GITHUB_REPOSITORY;
const headOid = git('rev-parse', 'HEAD').trim();
const input = {
	branch: { repositoryNameWithOwner: repo, branchName: branch },
	message: { headline: message, ...(body ? { body } : {}) },
	fileChanges: { additions, deletions },
	expectedHeadOid: headOid,
};

if (dryRun) {
	console.log(JSON.stringify({
		branch, message, body, tag, expectedHeadOid: headOid,
		additions: additions.map(a => a.path), deletions: deletions.map(d => d.path),
	}, null, 2));
	process.exit(0);
}

const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN;
if (!token || !repo) {
	console.error('GH_TOKEN と GITHUB_REPOSITORY が必要です');
	process.exit(1);
}
const api = async (url, payload) => {
	const res = await fetch(url, {
		method: 'POST',
		headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
		body: JSON.stringify(payload),
	});
	const json = await res.json().catch(() => ({}));
	if (!res.ok || json.errors) {
		throw new Error(`${url} failed: ${res.status} ${JSON.stringify(json.errors ?? json)}`);
	}
	return json;
};

const result = await api('https://api.github.com/graphql', {
	query: `mutation($input: CreateCommitOnBranchInput!) {
		createCommitOnBranch(input: $input) { commit { oid url } }
	}`,
	variables: { input },
});
const commit = result.data.createCommitOnBranch.commit;
console.log(`created commit ${commit.oid} ${commit.url}`);

if (tag) {
	await api(`https://api.github.com/repos/${repo}/git/refs`, {
		ref: `refs/tags/${tag}`,
		sha: commit.oid,
	});
	console.log(`created tag ${tag}`);
}
