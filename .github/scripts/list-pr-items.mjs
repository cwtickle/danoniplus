#!/usr/bin/env node
/**
 * .github/scripts/list-pr-items.mjs
 *
 * PR 本文 (標準入力) の「変更内容」節にある項目番号を、1 行に 1 つ出力する。
 * R01 の dry_run で、prs に指定した項目が Release Notes の収集 (collect-release-facts.mjs) で
 * 選択できるかを確認するために使う。収集側と同じ規則 (detailItems) を使う。
 *   - コードフェンス・HTML コメント内の見出し、「変更内容」以外の節の見出しは対象外
 *   - 項目番号は Number() で数値化する (01 は 1)
 *
 * 使い方: gh api repos/OWNER/REPO/pulls/N --jq '.body // ""' | node .github/scripts/list-pr-items.mjs
 */
import fs from 'node:fs';
import { detailItems } from './release-markdown.mjs';

const body = fs.readFileSync(0, 'utf8');
for (const { num } of detailItems(body)) console.log(num);
