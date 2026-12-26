#!/usr/bin/env node
/**
 * 実行時ダンプ(observed.json)と、Wikiの IdReferenceIndex.md を突き合わせる。
 *
 * 使い方:
 *   node compare-wiki.cjs --wiki IdReferenceIndex.md --observed observed.json --src js [--out report.md] [--json report.json]
 *
 * 出力:
 *   ・Wikiに無いが実行時に観測されたID (Wiki追記候補)
 *   ・Wikiにあるが観測されなかったID
 *       - 分類: コードに全く無い(誤記/削除漏れ候補) / 動的生成の可能性 / リテラルはあるが未観測(シナリオ不足)
 *   ・親IDの食い違い (参考)
 */
const fs = require('fs');
const path = require('path');

const argv = process.argv.slice(2);
const arg = (n, d) => { const i = argv.indexOf(`--${n}`); return i >= 0 ? argv[i + 1] : d; };
const wikiFile = arg('wiki', 'IdReferenceIndex.md');
const obsFile = arg('observed', 'observed.json');
const srcDir = arg('src', '');
const outFile = arg('out', '');
const jsonFile = arg('json', '');
const showHier = argv.includes('--hierarchy');
const title = arg('title', 'ID一覧 突き合わせレポート');   // レポートの見出し(Step Summaryでの重複見出しを避けるため、呼び出し側で言語名などを付けられる)
// レポート冒頭に貼るWikiページへのリンク。--wiki-url 指定が無ければ、
// ワークフローのclone先ディレクトリ名 (wiki-ja / wiki-en / wiki-gitlab) から推定する
const WIKI_URLS = {
	'wiki-ja': 'https://github.com/cwtickle/danoniplus/wiki/IdReferenceIndex',
	'wiki-en': 'https://github.com/cwtickle/danoniplus-docs/wiki/IdReferenceIndex',
	'wiki-gitlab/Ja': 'https://gitlab.com/cwtickle/danonicw/-/wikis/Ja/IdReferenceIndex',
	'wiki-gitlab/En': 'https://gitlab.com/cwtickle/danonicw/-/wikis/En/IdReferenceIndex',
};
const wikiSegments = path.resolve(wikiFile).split(path.sep);
const wikiDir = wikiSegments.includes('wiki-gitlab')
	? `wiki-gitlab/${wikiSegments[wikiSegments.indexOf('wiki-gitlab') + 1] ?? ''}`
	: wikiSegments.find(seg => seg === 'wiki-ja' || seg === 'wiki-en') ?? '';
const wikiUrl = arg('wiki-url', '') || WIKI_URLS[wikiDir] || '';

/** Wikiの見出し → 観測画面(g_currentPage)の対応 */
const SECTION_MAP = [
	{ re: /^(タイトル画面（通常モード）|Title screen \(Normal mode\))/, key: 'title-normal', screens: ['title'], scenarioFilter: n => !/^select/.test(n) },
	{ re: /^(タイトル画面（選曲モード）|Title screen \(Music selection mode\))/, key: 'title-select', screens: ['title'], scenarioFilter: n => /^select/.test(n) },
	{ re: /^(データ管理画面|Data Management screen)/, key: 'dataMgt', screens: ['dataMgt'] },
	{ re: /^(前提条件画面|Precondition screen)/, key: 'precondition', screens: ['precondition'] },
	{ re: /^(設定画面$|Setup screen)/, key: 'option', screens: ['option', 'scoreDetail', 'difSelector'] },
	{ re: /^(Display画面|Display screen)/, key: 'settingsDisplay', screens: ['settingsDisplay', 'displayPreview'] },
	{ re: /^(拡張設定画面|Expansion settings)/, key: 'exSetting', screens: ['exSetting'] },
	{ re: /^(詳細ヘルプ画面|Detailed Help Screen)/, key: 'helpOverlay', screens: ['helpOverlay'] },
	{ re: /^(ガイド画面|Guide screen)/, key: 'settingsGuide', screens: ['settingsGuide'] },
	{ re: /^(キーコンフィグ画面|Key configuration screen)/, key: 'keyConfig', screens: ['keyConfig'] },
	{ re: /^(ロード画面|loading screen)/i, key: 'loading', screens: ['loading', 'loadingIos'] },
	{ re: /^(メイン画面|Play screen)/, key: 'main', screens: ['main'] },
	{ re: /^(結果画面|Result screen)/, key: 'result', screens: ['result'] },
	{ re: /^(疑似フルスクリーン|Pseudo-Fullscreen)/i, key: 'pseudoFullscreen', screens: null }, // body直下(divRoot外)の要素
];

const ID_TOKEN = /^[a-z*][A-Za-z0-9_*\-]*$/; // IDは小文字始まり(英語版の説明文 Title/While 等を除外)
/** 比較対象から除外するID: ページ側HTML・計測用の一時要素・実行ごとに変わる乱数ID */
const IGNORE_IDS = new Set(['canvas-frame', 'dos', 'dummyLabel', 'lblTmpWarning', 'divRoot', 'lblWarning']);
/** Wikiには載っているが、出現が環境・データ依存で収集できないもの(未観測でも指摘しない) */
const IGNORE_MISSING = new Set(['lblWarning']);
const isIgnored = id => IGNORE_IDS.has(id) || id.includes('(random)');
const NUMERIC_WILDCARDS = new Set(['N', 'C', 'K', 'P', 'Cnt']);

/** Wikiのid表記(*N* など)を正規表現へ。非数値ワイルドカードを含むかも返す */
const toPattern = id => {
	if (!id.includes('*')) return null;
	let loose = false;
	const body = id.split(/(\*[A-Za-z]+\*)/).map(part => {
		const m = part.match(/^\*([A-Za-z]+)\*$/);
		if (!m) return part.replace(/[.+?^${}()|[\]\\]/g, '\\$&');
		if (NUMERIC_WILDCARDS.has(m[1])) return '\\d+';
		loose = true;
		return '[A-Za-z0-9]+';
	}).join('');
	return { re: new RegExp(`^${body}$`), loose };
};

/** Wiki を節ごとに解析 */
const parseWiki = text => {
	const sections = [];
	let cur = null;
	let stack = [];
	text.split(/\r?\n/).forEach((line, idx) => {
		const h = line.match(/^##\s+(.+?)\s*$/);
		if (h) {
			const def = SECTION_MAP.find(d => d.re.test(h[1]));
			cur = def ? { def, title: h[1], entries: [] } : null;
			if (cur) sections.push(cur);
			stack = [];
			return;
		}
		if (!cur) return;
		const b = line.match(/^(\s*)- (.*)$/);
		if (!b) return;
		const indent = b[1].length;
		const token = b[2].trim().split(/\s+/)[0];
		while (stack.length && stack[stack.length - 1].indent >= indent) stack.pop();
		const parent = stack.length ? stack[stack.length - 1].entry : null;
		if (!ID_TOKEN.test(token)) { stack.push({ indent, entry: null }); return; }
		const note = (b[2].match(/\(\\\*([A-Z])\)/g) || []).join('');
		const entry = { id: token, pattern: toPattern(token), parent, line: idx + 1, cond: note };
		cur.entries.push(entry);
		stack.push({ indent, entry });
	});
	return sections;
};

const entryMatches = (entry, id) => entry.pattern ? entry.pattern.re.test(id) : entry.id === id;

/** 観測した親IDの集合が、Wiki上の親と整合するか (divRoot直下 = Wikiのトップレベル) */
const parentOk = (entry, obsParents) => {
	const wp = entry.parent;
	if (!wp) return obsParents.some(p => p === 'divRoot' || p === '');
	return obsParents.some(p => entryMatches(wp, p));
};

/** ソース全体のテキスト(リテラル検索用) */
const loadSources = dir => {
	if (!dir) return '';
	const files = [];
	const walk = d => fs.readdirSync(d, { withFileTypes: true }).forEach(e => {
		const p = path.join(d, e.name);
		if (e.isDirectory()) { if (!['sample', 'template', 'node_modules'].includes(e.name)) walk(p); }
		else if (e.name.endsWith('.js')) files.push(p);
	});
	walk(dir);
	return files.map(f => fs.readFileSync(f, 'utf8')).join('\n');
};
const hasWord = (src, w) => new RegExp(`(?<![A-Za-z0-9_])${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![A-Za-z0-9_])`).test(src);

/** 未観測IDの分類 */
const classifyMissing = (entry, src) => {
	if (!src) return 'unknown';
	if (entry.pattern) {
		const lits = entry.id.split(/\*[A-Za-z]+\*/).filter(s => s.length >= 3).sort((a, b) => b.length - a.length);
		return lits.length === 0 || src.includes(lits[0]) ? 'literal' : 'nocode';
	}
	if (hasWord(src, entry.id)) return 'literal';
	// 動的生成の判定(1): 接頭辞(btn/lnk/lbl/sc/data...)と接尾辞(R/L/RR...)を外した芯が、コード内に(大文字小文字無視で)ある
	// 例: lnkRingSpeedR は createGeneralSetting(`ringSpeed`) から `lnk${...}R` で作られる
	const core = entry.id.replace(/^(btn|lnk|lbl|sc|data|pv|handle_)/, '').replace(/(RRR|LLL|RR|LL|HR|HL|R|L|S|G|B)$/, '');
	if (core.length >= 4 && src.toLowerCase().includes(core.toLowerCase())) return 'dynamic';
	// 動的生成の判定(2): 4文字以上の接頭辞に続けて `${` がある (例: lblH${name} / previewDisableBox_${name})
	for (let n = 4; n < entry.id.length; n++) {
		const p = entry.id.slice(0, n);
		if (src.includes(p + '${')) return 'dynamic';
	}
	return 'nocode';
};

const CLASS_LABEL = {
	rename: '誤記・改名の可能性 (近い名前の実在IDが観測されている)',
	nocode: 'コードに見つからない (Wikiの誤記/削除漏れ候補)',
	dynamic: '動的生成の可能性 (リテラルは無いが、名前の芯はコードにある)',
	literal: 'コードにリテラルあり・未観測 (シナリオ不足の可能性)',
	unknown: '分類不可 (--src 未指定)',
};

const lev = (a, b) => {
	const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
	for (let j = 1; j <= b.length; j++) d[0][j] = j;
	for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
		d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
	return d[a.length][b.length];
};
const stripPrefix = id => id.replace(/^(btn|lnk|lbl|sc|data)/, '');
/** Wikiの未観測IDに近い名前の「Wikiに無い観測ID」を探す (誤記・改名の検出) */
const findRenameHint = (entry, unmatched) => {
	if (entry.pattern) return null;
	const c = unmatched.filter(u => {
		if (u.id.toLowerCase() === entry.id.toLowerCase()) return true;               // 大文字小文字違い (lblKey / lblkey)
		if (stripPrefix(u.id) === stripPrefix(entry.id) && u.id !== entry.id) return true; // 接頭辞違い (lnkSpeedChange / btnSpeedChange)
		return entry.id.length >= 6 && lev(entry.id, u.id) <= 2;                       // 1〜2文字違い (settingGuide / settingsGuide)
	});
	return c.length ? c.map(u => u.id) : null;
};

// ---- main ----
const wiki = parseWiki(fs.readFileSync(wikiFile, 'utf8'));
const obs = JSON.parse(fs.readFileSync(obsFile, 'utf8'));
const src = loadSources(srcDir);
const report = { wiki: wikiFile, observedAt: obs.generatedAt, scenarios: Object.fromEntries(Object.entries(obs.scenarios).map(([n, r]) => [n, { ids: r.ids, failure: r.failure, fails: r.fails }])), sections: [] };
const md = [];
const ranScenarios = Object.keys(obs.scenarios);

md.push(`## ${title}`, '');
md.push(wikiUrl ? `- Wiki: [${path.basename(wikiFile)}](${wikiUrl})` : `- Wiki: \`${path.basename(wikiFile)}\``);
md.push(`- ID一覧へのリンク: GitHub [日本語版](${WIKI_URLS['wiki-ja']}) / [英語版](${WIKI_URLS['wiki-en']})、GitLab [日本語版](${WIKI_URLS['wiki-gitlab/Ja']}) / [英語版](${WIKI_URLS['wiki-gitlab/En']})`);
const scenarioLines = [];
scenarioLines.push('#### シナリオ実行状況', '');
scenarioLines.push('|シナリオ|収集ID数|結果|シナリオ中に一度も現れず、押せなかったボタン(IDの改名・条件未達の可能性)|', '|---|---|---|---|');
for (const [name, r] of Object.entries(obs.scenarios)) {
	scenarioLines.push(`|${name}|${r.ids}|${r.skipped ? 'skipped: ' + r.skipped : r.failure ? '⚠️ ' + r.failure : 'ok (' + r.seconds + 's)'}|${r.missedClicks.length ? r.missedClicks.map(x => `\`${x}\``).join(' ') : '-'}|`);
}
scenarioLines.push('');

/** Wiki1件分の突き合わせ。セクション別データと詳細Markdown行を返す */
const compareSections = wikiParsed => {
	const sections = [];
	const lines = [];
	for (const sec of wikiParsed) {
	// 観測IDの収集
	const observed = new Map(); // id -> { parents:Set, scenarios:Set }
	if (sec.def.screens) {
		for (const scr of sec.def.screens) {
			for (const [id, e] of Object.entries(obs.screens[scr] || {})) {
				if (e.out || isIgnored(id)) continue;
				const scn = e.scenarios.filter(sec.def.scenarioFilter || (() => true));
				if (scn.length === 0) continue;
				const o = observed.get(id) || { parents: new Set(), scenarios: new Set() };
				e.parents.forEach(p => o.parents.add(p));
				scn.forEach(s => o.scenarios.add(s));
				observed.set(id, o);
			}
		}
	} else {
		for (const [scr, ids] of Object.entries(obs.screens)) {
			for (const [id, e] of Object.entries(ids)) {
				if (!e.out || isIgnored(id)) continue;
				const o = observed.get(id) || { parents: new Set(), scenarios: new Set() };
				e.parents.forEach(p => o.parents.add(p));
				e.scenarios.forEach(s => o.scenarios.add(s));
				observed.set(id, o);
			}
		}
	}

	// 実行状況は観測数(observed.size)とは別に判定する:
	//   not-run        : 対応するシナリオが1つも実行されていない
	//   no-observation : 実行されたが、IDを1件も収集できなかった (失敗、または画面に到達しなかった)
	//   ok             : 1件以上収集できた (関連シナリオに失敗があれば failedScenarios に残し、レポートで警告する)
	const inScope = sec.def.scenarioFilter || (() => true);
	// 関係するシナリオ = このセクションの画面を「訪れる意図がある」と宣言したシナリオ。
	// 観測できた画面では判定しない(到達前に失敗したシナリオも、関係シナリオとして残すため)。
	// 宣言の無い旧形式の observed.json は、従来どおり全シナリオを対象にする。
	const secScreens = sec.def.screens || ['pseudoFullscreen'];
	const covers = r => !r.screens || r.screens.some(x => secScreens.includes(x));
	const relevant = Object.entries(obs.scenarios).filter(([n, r]) => !r.skipped && inScope(n) && covers(r));
	const failedScenarios = relevant.filter(([, r]) => r.failure).map(([n, r]) => ({ name: n, failure: r.failure }));
	const status = relevant.length === 0 ? 'not-run' : observed.size === 0 ? 'no-observation' : 'ok';
	const secBase = { title: sec.title, wikiEntries: sec.entries.length, status, scenarios: relevant.map(([n]) => n), failedScenarios };
	if (status !== 'ok') {
		// 比較できないため、詳細(notInWiki/notObserved)はJSON・Markdownの両方で出さない (空配列ではなく null)
		sections.push({ ...secBase, observed: observed.size, notInWiki: null, notObserved: null, hierarchy: [] });
		lines.push(`### ${sec.title}`, '');
		if (status === 'not-run') {
			lines.push(`> 対応するシナリオが実行されていないため、比較できません。(Wiki ${sec.entries.length}件)`, '');
		} else {
			lines.push(`> ⚠️ 対応するシナリオは実行されましたが、IDを1件も収集できなかったため、比較できません。(Wiki ${sec.entries.length}件)`);
			if (failedScenarios.length) failedScenarios.forEach(f => lines.push(`> - \`${f.name}\`: ${f.failure}`));
			else lines.push('> - 失敗は記録されていません (シナリオがこの画面へ到達しなかった可能性があります)');
			lines.push('');
		}
		continue;
	}
	const matchedEntries = new Set();
	let unmatched = [];
	const hierarchy = [];
	for (const [id, o] of observed) {
		const parents = [...o.parents];
		// 完全一致を優先、次にパターン(非数値ワイルドカードは親の整合も要求)
		let hit = sec.entries.filter(e => !e.pattern && e.id === id);
		if (hit.length === 0) hit = sec.entries.filter(e => e.pattern && e.pattern.re.test(id) && (!e.pattern.loose || parentOk(e, parents)));
		if (hit.length === 0) { unmatched.push({ id, parents, scenarios: [...o.scenarios] }); continue; }
		hit.forEach(e => matchedEntries.add(e));
		if (showHier && !hit.some(e => parentOk(e, parents))) {
			hierarchy.push({ id, observedParents: parents, wikiParents: [...new Set(hit.map(e => e.parent ? e.parent.id : '(top)'))] });
		}
	}
	// 画面遷移の直後に、前の画面の要素の生成/削除が記録されることがある (例: 結果画面に ringFx*N*)。
	// 「別画面のセクションにWiki記載があり、その画面でも観測済み」のIDは、混入として除外する。
	const dropped = [];
	if (sec.def.screens) {
		const others = wikiParsed.filter(o => o !== sec && o.def.screens && !o.def.screens.some(x => sec.def.screens.includes(x)));
		unmatched = unmatched.filter(u => {
			const hit = others.some(o => o.entries.some(e => !(e.pattern && e.pattern.loose) && entryMatches(e, u.id) && // 広いワイルドカード(btn*KeyName*等)は根拠にしない
				o.def.screens.some(scr => Object.keys(obs.screens[scr] || {}).some(id => entryMatches(e, id)))));
			if (hit) dropped.push(u.id);
			return !hit;
		});
	}
	const missing = sec.entries.filter(e => !matchedEntries.has(e) && !IGNORE_MISSING.has(e.id));
	const missingUniq = [];
	const seen = new Set();
	for (const e of missing) { if (!seen.has(e.id)) { seen.add(e.id); missingUniq.push(e); } }
	for (const e of missingUniq) e.hint = findRenameHint(e, unmatched);
	const classified = {};
	for (const e of missingUniq) { e.cls = e.hint ? 'rename' : classifyMissing(e, src); (classified[e.cls] ??= []).push(e); }

	sections.push({
		...secBase, observed: observed.size,
		notInWiki: unmatched, notObserved: missingUniq.map(e => ({ id: e.id, line: e.line, cls: e.cls, hint: e.hint || undefined })), hierarchy,
	});

	lines.push(`### ${sec.title}`, '');
	if (failedScenarios.length) {
		lines.push(`> ⚠️ このセクションに関係するシナリオが失敗しています (${failedScenarios.map(f => `\`${f.name}\``).join(', ')})。「観測されなかったID」は収集漏れの可能性があります。`, '');
	}
	lines.push(`Wiki ${sec.entries.length}件 / 観測 ${observed.size}件`, '');
	lines.push(`#### Wikiに無いが観測されたID (${unmatched.length})`, '');
	if (unmatched.length === 0) lines.push('なし', '');
	else {
		// 親ごとにまとめて、Wikiへ貼りやすい形にする
		const byParent = {};
		for (const u of unmatched) (byParent[u.parents.filter(p => p !== 'divRoot').join(' / ') || '(トップレベル)'] ??= []).push(u);
		for (const [p, list] of Object.entries(byParent)) {
			lines.push(`- 親: \`${p}\``);
			for (const u of list.sort((a, b) => a.id.localeCompare(b.id))) lines.push(`  - \`${u.id}\`  _(${u.scenarios.join(', ')})_`);
		}
		lines.push('');
	}
	if (dropped.length) lines.push(`_遷移直後の混入として除外: ${dropped.map(d => `\`${d}\``).join(', ')}_`, '');
	lines.push(`#### Wikiにあるが観測されなかったID (${missingUniq.length})`, '');
	if (missingUniq.length === 0) lines.push('なし', '');
	for (const cls of ['rename', 'nocode', 'dynamic', 'literal', 'unknown']) {
		const list = classified[cls];
		if (!list) continue;
		lines.push(`**${CLASS_LABEL[cls]}** (${list.length})`, '');
		lines.push(list.map(e => `\`${e.id}\`${e.cond ? ' ' + e.cond.replace(/\\/g, '') : ''} (L${e.line})${e.hint ? ' → 観測: ' + e.hint.map(h => `\`${h}\``).join('/') : ''}`).join(', '), '');
	}
	if (showHier && hierarchy.length) {
		lines.push(`#### 親IDの食い違い (参考, ${hierarchy.length})`, '');
		for (const h of hierarchy) lines.push(`- \`${h.id}\`: 観測 \`${h.observedParents.join(', ')}\` / Wiki \`${h.wikiParents.join(', ')}\``);
		lines.push('');
	}
	}
	return { sections, lines };
};

const primary = compareSections(wiki);
report.sections = primary.sections;

const counts = sections => ({
	notInWiki: sections.reduce((n, sec) => n + (sec.notInWiki?.length ?? 0), 0),
	notObserved: sections.reduce((n, sec) => n + (sec.notObserved?.length ?? 0), 0),
});

// 日本語版レポートでは、同じ作業ディレクトリにある他のWikiも突き合わせて、
// 画面別サマリ表とWikiごとの詳細を1つにまとめる (Step Summary の表示はこれ1つで完結する)
const WIKI_LABELS = { 'wiki-ja': 'GitHub日本語', 'wiki-en': 'GitHub英語', 'wiki-gitlab/Ja': 'GitLab日本語', 'wiki-gitlab/En': 'GitLab英語' };
let text;
if (wikiDir === 'wiki-ja') {
	const columns = [{ label: WIKI_LABELS[wikiDir], ...primary }];
	for (const [dir, label] of Object.entries(WIKI_LABELS)) {
		if (dir === wikiDir) continue;
		const file = path.join(dir, 'IdReferenceIndex.md');
		if (!fs.existsSync(file)) continue;
		columns.push({ label, ...compareSections(parseWiki(fs.readFileSync(file, 'utf8'))) });
	}
	const cell = sec => {
		if (!sec) return '-';
		if (sec.status !== 'ok') return sec.status;
		const parts = [
			// 追記候補は、Wikiのどこに入れるか分かるよう親IDを付ける
			...sec.notInWiki.map(u => `+\`${u.parents.filter(x => x !== 'divRoot').join(' > ') || '(トップレベル)'} > ${u.id}\``),
			// '-' はどのパターンでも検出できなかったものだけ。条件付き生成の可能性があるものは '?'
			...sec.notObserved.map(e => `${e.cls === 'dynamic' || e.cls === 'literal' ? '?' : '-'}\`${e.id}\``),
		];
		return parts.length ? parts.join('<br>') : '—';
	};
	const out = ['# ID一覧 突き合わせレポート', ''];
	out.push(`- ID一覧へのリンク: GitHub [日本語版](${WIKI_URLS['wiki-ja']}) / [英語版](${WIKI_URLS['wiki-en']})、GitLab [日本語版](${WIKI_URLS['wiki-gitlab/Ja']}) / [英語版](${WIKI_URLS['wiki-gitlab/En']})`, '');
	out.push('## 画面別サマリ', '', '_+親 > ID: Wiki追記候補 / -: どのパターンでも未検出 / ?: 条件付き生成の可能性_', '');
	out.push(`|画面|${columns.map(c => c.label).join('|')}|`, `|---|${columns.map(() => '---').join('|')}|`);
	let omitted = 0;
	primary.sections.forEach((sec, idx) => {
		const cells = columns.map(c => cell(c.sections[idx]));
		if (cells.every(c => c === '—')) { omitted++; return; }
		out.push(`|${sec.title}|${cells.join('|')}|`);
	});
	if (omitted) out.push('', `_差分なしの画面 ${omitted}件は省略_`);
	for (const col of columns) {
		const c = counts(col.sections);
		out.push('', `## ${col.label}版`, '', `Wikiに無いが観測されたID: ${c.notInWiki}件 / Wikiにあるが観測されなかったID: ${c.notObserved}件`, '');
		out.push('<details><summary>詳細レポート</summary>', '');
		if (col === columns[0]) out.push(...scenarioLines);
		out.push(...col.lines, '</details>');
	}
	out.push('');
	text = out.join('\n');
} else {
	const c = counts(report.sections);
	md.push(`- Wikiに無いが観測されたID: ${c.notInWiki}件 / Wikiにあるが観測されなかったID: ${c.notObserved}件`, '');
	md.push('<details><summary>詳細レポート (シナリオ実行状況・セクション別)</summary>', '');
	md.push(...scenarioLines, ...primary.lines);
	md.push('</details>', '');
	text = md.join('\n');
	// GitLab日本語版はワークフローが Step Summary へ cat するが、内容は日本語版レポートに
	// 統合済みのため、Summary上は重複させない (成果物のJSONは通常どおり出力する)
	if (process.env.GITHUB_STEP_SUMMARY && wikiDir === 'wiki-gitlab/Ja') {
		text = '<!-- ID一覧 突き合わせレポートは上記に統合 -->';
	}
}
if (outFile) fs.writeFileSync(outFile, text); else console.log(text);
if (jsonFile) fs.writeFileSync(jsonFile, JSON.stringify(report, null, 1));
const sum = report.sections.map(s => s.status === 'ok' ? `${s.title}: +${s.notInWiki.length}/-${s.notObserved.length}` : `${s.title}: ${s.status}`).join('  ');
console.error(sum);
