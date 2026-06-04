import yaml from 'js-yaml';

// 마크다운 frontmatter ↔ 객체
export function parseMarkdown(raw: string): { data: Record<string, any>; body: string } {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { data: {}, body: raw };
  const data = (yaml.load(m[1]) as Record<string, any>) || {};
  return { data, body: m[2].replace(/^\r?\n+/, '') };
}

export function serializeMarkdown(data: Record<string, any>, body: string): string {
  const fm = yaml.dump(data, { lineWidth: -1, noRefs: true, skipInvalid: true });
  return `---\n${fm}---\n\n${(body || '').trim()}\n`;
}

export function parseJson(raw: string): Record<string, any> {
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

export function serializeJson(data: Record<string, any>): string {
  return JSON.stringify(data, null, 2) + '\n';
}

// 빈 optional 값 제거(깔끔한 출력)
export function pruneEmpty(obj: Record<string, any>): Record<string, any> {
  const out: Record<string, any> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v === '' || v === undefined || v === null) continue;
    if (Array.isArray(v) && v.length === 0) continue;
    out[k] = v;
  }
  return out;
}
