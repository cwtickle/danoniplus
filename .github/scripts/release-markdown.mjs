// Find a closing run of the same length, allowing line breaks within a paragraph.
function codeSpanEnd(lines, row, rest, length) {
    for (let i = row; i < lines.length; i++) {
        if (i !== row) {
            rest = lines[i];
            if (!rest.trim() || /^ {0,3}(?:#{1,6}(?:[ \t]|$)|>|(?:[-+*]|\d+[.)])[ \t]|`{3,}|~{3,})/.test(rest)) break;
        }
        for (const run of rest.matchAll(/`+/g)) {
            if (run[0].length === length) return { row: i, end: lines[i].length - rest.length + run.index + length };
        }
    }
    return null;
}

export function* markdownLines(body, { hideComments = false } = {}) {
    let fence;
    let inComment = false;
    let codeEnd;
    const lines = body.replace(/\r\n/g, '\n').split('\n');
    for (const [row, raw] of lines.entries()) {
        const marker = raw.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
        if (fence) {
            if (marker && marker[1][0] === fence[0] && marker[1].length >= fence.length && !marker[2].trim()) fence = null;
            yield { line: raw, outsideFence: false };
            continue;
        }
        if (!inComment && marker && (marker[1][0] === '~' || !marker[2].includes('`'))) {
            fence = marker[1];
            yield { line: raw, outsideFence: false };
            continue;
        }
        let line = raw;
        let fixIds;
        let memberIds;
        const continuesComment = inComment;
        if (hideComments) {
            line = '';
            let rest = raw;
            for (;;) {
                if (inComment) {
                    const close = /--!?>/.exec(rest);
                    if (!close) break;
                    rest = rest.slice(close.index + close[0].length);
                    inComment = false;
                }
                if (codeEnd) {
                    if (row < codeEnd.row) {
                        line += rest;
                        break;
                    }
                    const end = codeEnd.end - (raw.length - rest.length);
                    line += rest.slice(0, end);
                    rest = rest.slice(end);
                    codeEnd = null;
                }
                const token = /\\[\\`]|`+|<!--/.exec(rest);
                if (!token) {
                    line += rest;
                    break;
                }
                const value = token[0];
                line += rest.slice(0, token.index);
                rest = rest.slice(token.index + value.length);
                if (value !== '<!--') {
                    line += value;
                    if (value[0] === '`') codeEnd = codeSpanEnd(lines, row, rest, value.length);
                    continue;
                }
                const credit = /^\s*fix-items:\s*(.*?)\s*-->/.exec(rest);
                if (credit) fixIds = credit[1].split(/\s*,\s*/);
                const member = /^\s*member-items:\s*(.*?)\s*-->/.exec(rest);
                if (member) memberIds = member[1].split(/\s*,\s*/);
                inComment = true;
            }
        }
        yield { line, fixIds, memberIds, outsideFence: true, continuesComment };
    }
}

/**
 * HTML コメントを除去する。コードフェンス内の `<!--` は文字として残し、
 * 複数行コメントは前後の行を連結する (従来の正規表現の形と揃える)。
 */
export function stripComments(s) {
    const out = [];
    for (const { line, outsideFence, continuesComment } of markdownLines(s, { hideComments: true })) {
        if (outsideFence && continuesComment && out.length) out[out.length - 1] += line;
        else out.push(line);
    }
    return out.join('\n');
}

export function splitSections(body, level = 2) {
    const heading = new RegExp(`^ {0,3}#{${level}}[ \t]+(.*)$`);
    const sections = [];
    let current;
    for (const { line, outsideFence } of markdownLines(body)) {
        const match = outsideFence && line.match(heading);
        if (match) {
            current = { title: match[1].trim(), lines: [] };
            sections.push(current);
        } else current?.lines.push(line);
    }
    return sections.map(({ title, lines }) => ({ title, content: lines.join('\n') }));
}

/**
 * PR 本文の「変更内容」節にある「### N.」見出しを項目として取り出す。
 * コードフェンス・HTML コメント内の見出しや、他の節の見出しは対象外。未記入の見出しは飛ばす。
 * 項目番号 (num) は見出しの番号を Number() で数値化したもの (番号が無ければ出現順)。
 * collect-release-facts.mjs の項目の選択と、R01 の dry_run の確認で共通に使う。
 */
export function detailItems(body) {
    const details = splitSections(stripComments(body ?? ''))
        .find(({ title }) => /変更内容|Details of Changes/i.test(title))?.content.trim() ?? '';
    const items = [];
    let ordinal = 0;
    for (const { title: rawHeading, content } of splitSections(details, 3)) {
        const headingText = rawHeading.replace(/^\d+\.[ \t]*/, '').trim();
        if (!headingText) continue; // 未記入のテンプレート項目
        ordinal++;
        const num = Number(rawHeading.match(/^(\d+)\./)?.[1] ?? ordinal);
        items.push({ num, rawHeading, headingText, content });
    }
    return items;
}

/**
 * Revert PR の取り消し先 PR 番号。対象でなければ null。
 * GitHub のデフォルトタイトルは `Revert "..."` (コロンなし)、本文は `Reverts owner/repo#N`。
 * 他の接頭辞に合わせて `Revert: "..."` と付け直した場合も同じに扱う。
 */
export function revertOf(title, body) {
    if (!/^Revert(?::|\s)/i.test(title ?? '')) return null;
    const m = (body ?? '').match(/^Reverts\s+(?:[\w.-]+\/[\w.-]+)?#(\d+)\s*$/m);
    return m ? Number(m[1]) : null;
}
