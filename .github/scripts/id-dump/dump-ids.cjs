#!/usr/bin/env node
/**
 * danoniplus ID一覧用: 実行時DOMダンプ
 *
 * 使い方:
 *   node dump-ids.cjs --base-url http://127.0.0.1:8080 --page danoni/danoni1.html --out observed.json [--only name1,name2]
 *
 * 画面遷移しながら、DOMに追加された要素のIDを MutationObserver で全て記録する。
 * 記録単位: 画面名(g_currentPage) × ID。親ID・出現シナリオも併せて保存する。
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { scenarios } = require('./scenarios.cjs');

const argv = process.argv.slice(2);
const arg = (name, def) => {
	const i = argv.indexOf(`--${name}`);
	return i >= 0 ? argv[i + 1] : def;
};
const root = arg('root', '');            // 指定時: そのディレクトリを 127.0.0.1 で配信(localhostだとデバッグ判定になるため)
let baseUrl = arg('base-url', 'http://127.0.0.1:8080');
const pagePath = arg('page', 'danoni/danoni1.html');
const outFile = arg('out', 'observed.json');
const only = arg('only', '') ? arg('only').split(',') : null;

/** 簡易静的サーバー(依存パッケージなし) */
const startServer = dir => new Promise(resolve => {
	const http = require('http');
	const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.txt': 'text/plain; charset=utf-8', '.json': 'application/json' };
	const server = http.createServer((req, res) => {
		const rel = decodeURIComponent(req.url.split('?')[0]);
		const file = path.join(dir, path.normalize(rel));
		if (!file.startsWith(path.resolve(dir)) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
			res.writeHead(404); return res.end('not found');
		}
		res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream' });
		fs.createReadStream(file).pipe(res);
	});
	server.listen(0, '127.0.0.1', () => resolve(server));
});

/** ページ読み込み前に注入する記録スクリプト */
const observerScript = () => {
	const log = (window.__idLog = new Map());
	const cur = () => { try { return g_currentPage || '?'; } catch (e) { return '?'; } };
	// 実行ごとに変わる乱数ID(createSplitCanvases / ドラッグハンドル)は固定表記へ正規化する
	const norm = id => id.replace(/^[a-z0-9]{8}_(\d+)$/, '(random)_$1').replace(/^dragHandle_[a-z0-9]{7}$/, 'dragHandle_(random)');
	const parentId = el => {
		const p = el.parentElement && el.parentElement.closest('[id]');
		return p ? norm(p.id) : '';
	};
	const rec = el => {
		if (el.nodeType !== 1) return;
		const list = [...(el.id ? [el] : []), ...el.querySelectorAll('[id]')];
		if (list.length === 0) return;
		const scr = cur();
		for (const e of list) {
			if (e.id === 'danoniIdInspector') continue;
			const eid = norm(e.id);
			const k = scr + '\0' + eid;
			let r = log.get(k);
			if (!r) {
				r = { screen: scr, id: eid, parents: new Set(), out: false };
				log.set(k, r);
			}
			r.parents.add(parentId(e));
			if (e.isConnected && !e.closest('#divRoot')) r.out = true; // 既に外された短命な要素は判定しない
		}
	};
	new MutationObserver(records => {
		for (const m of records) {
			if (m.type === 'attributes') rec(m.target);
			else m.addedNodes.forEach(rec);
		}
	}).observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ['id'] });
};

/** シナリオ操作用API */
const makeApi = page => {
	const api = {
		page,
		sleep: ms => page.waitForTimeout(ms),
		has: id => page.evaluate(i => document.getElementById(i) !== null, id),
		cur: () => page.evaluate(() => g_currentPage),
		/** 画面(g_currentPage)になるまで待つ。到達しなければ false */
		waitPage: async (name, timeout = 15000) => {
			try {
				await page.waitForFunction(n => g_currentPage === n, name, { timeout });
				return true;
			} catch (e) {
				return false;
			}
		},
		/**
		 * 必須の画面遷移。到達しなければ失敗として記録する(例外は投げない。レポート専用ジョブのため、以降の操作は続ける)。
		 * 途中の再試行用の待機は waitPage を使い、失敗扱いにしない。
		 */
		require: async (name, timeout = 15000) => {
			const ok = await api.waitPage(name, timeout);
			if (!ok) api.fails.push(`画面 ${name} に到達できませんでした (現在: ${await api.cur().catch(() => '?')})`);
			return ok;
		},
		/** IDを持つ要素が現れるまで待ち、click() する。無ければ false */
		click: async (id, timeout = 3000) => {
			try {
				await page.waitForFunction(i => document.getElementById(i) !== null, id, { timeout });
			} catch (e) {
				api.missed.push(id);
				return false;
			}
			await page.evaluate(i => document.getElementById(i).click(), id);
			await page.waitForTimeout(80);
			return true;
		},
		/** セレクタに合う要素を全てclick()。clickした数を返す */
		clickAll: async (selector, { gap = 60 } = {}) => {
			const ids = await page.evaluate(s => [...document.querySelectorAll(s)].map(e => e.id).filter(Boolean), selector);
			for (const id of ids) {
				await page.evaluate(i => document.getElementById(i)?.click(), id);
				await page.waitForTimeout(gap);
			}
			return ids.length;
		},
		/** 要素をドラッグする (Displayプレビューのドラッグ可能要素など) */
		drag: async (selector, dx = 30, dy = 20) => {
			const box = await page.evaluate(sel => {
				const el = document.querySelector(sel);
				if (!el) return null;
				const r = el.getBoundingClientRect();
				return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
			}, selector);
			if (!box) return false;
			await page.mouse.move(box.x, box.y);
			await page.mouse.down();
			await page.mouse.move(box.x + dx, box.y + dy, { steps: 10 });
			await page.mouse.up();
			await page.waitForTimeout(200);
			return true;
		},
		press: async (code, keyCode) => {
			await page.evaluate(([c, k]) => {
				const ev = new KeyboardEvent('keydown', { code: c, keyCode: k, which: k, bubbles: true });
				document.dispatchEvent(ev);
				document.dispatchEvent(new KeyboardEvent('keyup', { code: c, keyCode: k, which: k, bubbles: true }));
			}, [code, keyCode]);
			await page.waitForTimeout(100);
		},
		eval: (fn, a) => page.evaluate(fn, a),
		/** プレイ中、現在のキー配列のキーを連打する(判定表示・空押し・ライフ変化などを出すため) */
		mash: async ms => {
			const t0 = Date.now();
			while (Date.now() - t0 < ms && (await api.cur()) === 'main') {
				await page.evaluate(() => {
					const codes = [...new Set((g_workObj.keyCtrlN || []).flat())];
					const sub = codes.filter(() => Math.random() < 0.5);
					sub.forEach(c => document.dispatchEvent(new KeyboardEvent('keydown', { code: c, bubbles: true })));
					setTimeout(() => sub.forEach(c => document.dispatchEvent(new KeyboardEvent('keyup', { code: c, bubbles: true }))), 30);
				});
				await page.waitForTimeout(70);
			}
		},
		/**
		 * フレーム同期の自動ヒットを開始する。
		 * 矢印フレームに到達する直前に、そのレーンのキー入力イベントを送る。
		 * mash (ランダム連打) と違い判定数が安定するため、
		 * 「判定数が一定数を超えたときだけ出るID」の検出に使う。
		 * プレイ前に開始し、結果画面到達後に stopAutoHit で止めること。
		 */
		startAutoHit: () => page.evaluate(() => {
			const next = {};
			window.__idDumpAutoHit = setInterval(() => {
				if (typeof g_currentPage === 'undefined' || g_currentPage !== 'main'
					|| typeof g_scoreObj === 'undefined' || !g_scoreObj.arrowData) return;
				g_scoreObj.arrowData.forEach((frames, j) => {
					next[j] ??= 0;
					while (next[j] < frames.length && g_scoreObj.frameNum >= frames[next[j]] - 1) {
						const code = g_workObj.keyCtrlN[j]?.[0];
						if (code) {
							document.dispatchEvent(new KeyboardEvent('keydown', { code, bubbles: true }));
							setTimeout(() => document.dispatchEvent(new KeyboardEvent('keyup', { code, bubbles: true })), 20);
						}
						next[j]++;
					}
				});
			}, 5);
		}),
		stopAutoHit: () => page.evaluate(() => clearInterval(window.__idDumpAutoHit)),
		/** 初回ガイドの自動表示を止める(自動表示だと画面名の記録が settingsGuide に混ざるため、btnGuideから開く) */
		suppressGuides: () => page.evaluate(() => Object.keys(g_guideStepsByPage).forEach(p => markGuideSeen(p))),
		missed: [],
		fails: [],
		notes: [],
		skipped: null,
		/** 対象のバージョンが古く、このシナリオの前提が無い場合に呼ぶ。観測したIDは集計しない */
		skip: reason => { api.skipped = reason; },
	};
	return api;
};

/** dos用ヘッダー上書き: HTML応答を書き換えて、dosの末尾に追記する */
const applyDosOverride = (html, override) => {
	if (!override) return html;
	const re = /\n[ \t]*'>\s*<div id="canvas-frame"/;
	if (!re.test(html)) throw new Error('dos末尾の位置が見つかりません(HTML構造が想定と異なる)');
	return html.replace(re, m => `\n${override}${m}`);
};

(async () => {
	let server = null;
	if (root) {
		server = await startServer(path.resolve(root));
		baseUrl = `http://127.0.0.1:${server.address().port}`;
	}
	const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
	const result = { generatedAt: new Date().toISOString(), baseUrl, page: pagePath, scenarios: {}, screens: {} };
	const targets = scenarios.filter(s => !only || only.includes(s.name));

	for (const sc of targets) {
		const t0 = Date.now();
		const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, ...(sc.ua ? { userAgent: sc.ua } : {}) });
		await context.addInitScript(observerScript);
		const page = await context.newPage();
		const errors = [];
		page.on('pageerror', e => errors.push(String(e).slice(0, 200)));
		const scPage = sc.page || pagePath;
		let overrideError = null;
		await page.route('**/' + path.basename(scPage), async route => {
			try {
				const res = await route.fetch();
				await route.fulfill({ response: res, body: applyDosOverride(await res.text(), sc.dos) });
			} catch (e) {
				overrideError = String(e.message || e).split('\n')[0];
				await route.continue().catch(() => {});
			}
		});
		await page.goto(`${baseUrl}/${scPage}${sc.query || ''}`);
		const api = makeApi(page);
		let failure = null;
		try {
			await page.waitForFunction(() => document.getElementById('divRoot') !== null, null, { timeout: 20000 });
			await sc.run(api);
		} catch (e) {
			failure = String(e).split('\n')[0];
		}
		if (overrideError) failure = failure || `ヘッダー上書きに失敗: ${overrideError}`;
		// 必須の画面遷移に失敗していた場合も、失敗として記録する(ログ上は完走していても ok 扱いにしない)
		if (!failure && api.fails.length) failure = [...new Set(api.fails)].join(' / ');
		const skipped = api.skipped && !failure ? api.skipped : null;
		const rows = skipped ? [] : await page.evaluate(() =>
			[...window.__idLog.values()].map(r => ({ screen: r.screen, id: r.id, parents: [...r.parents], out: r.out })));
		for (const r of rows) {
			const scr = (result.screens[r.screen] ??= {});
			const e = (scr[r.id] ??= { parents: [], scenarios: [], out: false });
			for (const p of r.parents) if (!e.parents.includes(p)) e.parents.push(p);
			if (!e.scenarios.includes(sc.name)) e.scenarios.push(sc.name);
			e.out ||= r.out;
		}
		// 押せなかったボタンのうち、そのシナリオ中に一度でも現れたIDは除く
		// (例: 詳細ヘルプのSpeedだけにあるボタンを、他の設定のヘルプで押そうとした場合は、改名や条件未達ではない)
		const seenIds = new Set(rows.map(r => r.id));
		const missedClicks = [...new Set(api.missed)].filter(id => !seenIds.has(id));
		// 宣言(sc.screens)に無い画面を観測した場合は、宣言の更新漏れとして警告する(内部用の画面名は除く)
		const declared = new Set([...(sc.screens || []), '?', 'initial', 'loadingIos']);
		const undeclaredScreens = [...new Set(rows.map(r => r.screen))].filter(x => !declared.has(x));
		result.scenarios[sc.name] = {
			screens: sc.screens || null, undeclaredScreens, skipped,
			ids: rows.length, overrideError, fails: [...new Set(api.fails)], missedClicks, notes: api.notes, pageErrors: errors.slice(0, 5), failure,
			seconds: Math.round((Date.now() - t0) / 100) / 10,
		};
		if (undeclaredScreens.length) console.warn(`[${sc.name}] 宣言外の画面を観測: ${undeclaredScreens.join(', ')} (scenarios.cjs の screens を更新してください)`);
		console.log(`[${sc.name}] ids=${rows.length} missed=${missedClicks.length} ${skipped ? 'skipped: ' + skipped : failure ? 'FAILED: ' + failure : 'ok'} (${result.scenarios[sc.name].seconds}s)`);
		await context.close();
		fs.writeFileSync(outFile, JSON.stringify(result, null, 1)); // 途中で失敗しても、ここまでの結果は残す
	}
	await browser.close();
	if (server) server.close();
	fs.writeFileSync(outFile, JSON.stringify(result, null, 1));
	console.log(`-> ${outFile}  screens: ${Object.keys(result.screens).map(s => `${s}(${Object.keys(result.screens[s]).length})`).join(' ')}`);
})();
