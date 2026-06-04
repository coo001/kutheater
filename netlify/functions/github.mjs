// GitHub 프록시 — 세션 토큰 검증 후 봇 토큰으로 Contents API 대행
// 환경변수: GITHUB_TOKEN (이 저장소 Contents 쓰기 권한 PAT)
import { verify, json } from './_session.mjs';

const REPO = 'coo001/kutheater';
const BRANCH = 'main';
const GH = 'https://api.github.com';

function encPath(p) {
  return p.split('/').map(encodeURIComponent).join('/');
}

async function gh(path, ght, opts = {}) {
  const res = await fetch(`${GH}${path}`, {
    ...opts,
    headers: {
      Authorization: `Bearer ${ght}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'ku-theater-admin',
      ...(opts.headers || {}),
    },
  });
  if (!res.ok) {
    let msg = '';
    try { msg = (await res.json()).message; } catch { msg = await res.text(); }
    const e = new Error(`GitHub ${res.status}: ${String(msg).slice(0, 200)}`);
    e.status = res.status;
    throw e;
  }
  return res.status === 204 ? null : res.json();
}

async function dispatch(op, args, ght) {
  const base = `/repos/${REPO}`;
  switch (op) {
    case 'list': {
      const items = await gh(`${base}/contents/${args.folder}?ref=${BRANCH}`, ght);
      return items.filter((i) => i.type === 'file').map((i) => ({ name: i.name, path: i.path, sha: i.sha }));
    }
    case 'get': {
      const d = await gh(`${base}/contents/${encPath(args.path)}?ref=${BRANCH}`, ght);
      return { content: Buffer.from(d.content, 'base64').toString('utf-8'), sha: d.sha, path: d.path };
    }
    case 'save': {
      const body = { message: args.message, content: Buffer.from(args.content, 'utf-8').toString('base64'), branch: BRANCH };
      if (args.sha) body.sha = args.sha;
      return gh(`${base}/contents/${encPath(args.path)}`, ght, { method: 'PUT', body: JSON.stringify(body) });
    }
    case 'upload': {
      const body = { message: args.message, content: args.base64, branch: BRANCH };
      return gh(`${base}/contents/${encPath(args.path)}`, ght, { method: 'PUT', body: JSON.stringify(body) });
    }
    case 'delete':
      return gh(`${base}/contents/${encPath(args.path)}`, ght, {
        method: 'DELETE',
        body: JSON.stringify({ message: args.message, sha: args.sha, branch: BRANCH }),
      });
    case 'commits':
      return gh(`${base}/commits?path=${encodeURIComponent(args.path)}&per_page=5&sha=${BRANCH}`, ght);
    default: {
      const e = new Error('알 수 없는 요청입니다.');
      e.status = 400;
      throw e;
    }
  }
};

export const handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'POST만 허용됩니다.' });
  const token = (event.headers.authorization || '').replace(/^Bearer /, '');
  if (!verify(token)) return json(401, { error: '세션이 만료됐어요. 다시 로그인해 주세요.' });

  const ght = process.env.GITHUB_TOKEN;
  if (!ght) return json(500, { error: '서버에 GITHUB_TOKEN이 설정되지 않았어요.' });

  let req = {};
  try { req = JSON.parse(event.body || '{}'); } catch {}
  try {
    const out = await dispatch(req.op, req.args || {}, ght);
    return json(200, out ?? {});
  } catch (e) {
    return json(e.status || 500, { error: String(e.message || e) });
  }
};
