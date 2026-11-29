import { parseHtml, RAW_TEXT_ELEMENTS } from './parse.js';

function inlineText(node) {
  const parts = [];
  function walk(n) {
    if (n.type === 'text') {
      parts.push(n.value);
      return;
    }
    if (n.type !== 'element' || RAW_TEXT_ELEMENTS.has(n.name)) return;
    if (n.name === 'strong' || n.name === 'b') {
      parts.push(`**${n.children.map((c) => inlineText(c)).join('')}**`);
    } else if (n.name === 'em' || n.name === 'i') {
      parts.push(`*${n.children.map((c) => inlineText(c)).join('')}*`);
    } else if (n.name === 'code') {
      parts.push(`\`${n.children.map((c) => inlineText(c)).join('')}\``);
    } else if (n.name === 'a' && n.attributes.href !== undefined) {
      const label = n.children.map((c) => inlineText(c)).join('') || n.attributes.href;
      parts.push(`[${label}](${n.attributes.href})`);
    } else if (n.name === 'img' && n.attributes.src !== undefined) {
      parts.push(`![${n.attributes.alt || ''}](${n.attributes.src})`);
    } else if (n.name === 'br') {
      parts.push('  \n');
    } else {
      parts.push(n.children.map((c) => inlineText(c)).join(''));
    }
  }
  walk(node);
  return parts.join('');
}

function blockToMarkdown(node, listDepth, out) {
  if (node.type === 'text') {
    const trimmed = node.value.trim();
    if (trimmed !== '') out.push(trimmed);
    return;
  }
  if (node.type !== 'element' || RAW_TEXT_ELEMENTS.has(node.name)) return;

  const headingMatch = /^h([1-6])$/.exec(node.name);
  if (headingMatch) {
    out.push(`${'#'.repeat(Number(headingMatch[1]))} ${inlineText(node).trim()}`);
    return;
  }
  if (node.name === 'p') {
    const text = inlineText(node).trim();
    if (text !== '') out.push(text);
    return;
  }
  if (node.name === 'hr') {
    out.push('---');
    return;
  }
  if (node.name === 'blockquote') {
    const inner = [];
    node.children.forEach((c) => blockToMarkdown(c, listDepth, inner));
    out.push(inner.join('\n').split('\n').map((l) => `> ${l}`).join('\n'));
    return;
  }
  if (node.name === 'pre') {
    const codeChild = node.children.find((c) => c.type === 'element' && c.name === 'code');
    const content = codeChild ? codeChild.children.map((c) => c.value || '').join('') : node.children.map((c) => c.value || '').join('');
    out.push(`\`\`\`\n${content}\n\`\`\``);
    return;
  }
  if (node.name === 'ul' || node.name === 'ol') {
    const items = node.children.filter((c) => c.type === 'element' && c.name === 'li');
    const lines = [];
    items.forEach((li, i) => {
      const prefix = node.name === 'ol' ? `${i + 1}. ` : '- ';
      const indent = '  '.repeat(listDepth);
      const nested = [];
      const inlineParts = [];
      li.children.forEach((c) => {
        if (c.type === 'element' && (c.name === 'ul' || c.name === 'ol')) {
          blockToMarkdown(c, listDepth + 1, nested);
        } else {
          inlineParts.push(inlineText(c));
        }
      });
      lines.push(`${indent}${prefix}${inlineParts.join('').trim()}`);
      nested.forEach((n) => lines.push(n));
    });
    out.push(lines.join('\n'));
    return;
  }
  if (node.name === 'table') {
    // Minimal table support: render rows as pipe-delimited text.
    const rows = [];
    function collectRows(n) {
      if (n.type === 'element' && n.name === 'tr') {
        const cells = n.children.filter((c) => c.type === 'element' && (c.name === 'td' || c.name === 'th'));
        rows.push(cells.map((c) => inlineText(c).trim()));
      } else if (n.type === 'element') {
        n.children.forEach(collectRows);
      }
    }
    collectRows(node);
    if (rows.length > 0) {
      out.push(rows[0].map((c) => c).join(' | '));
      out.push(rows[0].map(() => '---').join(' | '));
      rows.slice(1).forEach((r) => out.push(r.join(' | ')));
    }
    return;
  }
  // Fallback: recurse into children for any other container element.
  node.children.forEach((c) => blockToMarkdown(c, listDepth, out));
}

// Converts a practical subset of HTML to Markdown: headings, paragraphs,
// bold/italic/code/links/images, lists (including simple nesting), blockquotes,
// fenced code blocks, horizontal rules, and a minimal pipe-table rendering.
// Not a full HTML semantics-to-Markdown mapping (documented limitation).
export function htmlToMarkdown(text) {
  if (typeof text !== 'string' || text.trim() === '') {
    throw new Error('Provide HTML text to convert.');
  }
  const { fragment } = parseHtml(text);
  const out = [];
  fragment.children.forEach((c) => blockToMarkdown(c, 0, out));
  return out.filter((s) => s !== '').join('\n\n');
}
