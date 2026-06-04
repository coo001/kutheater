import { REPO } from './schema';

let token = '';
export function setToken(t: string) { token = t; }
export function hasToken() { return !!token; }

const API = 'https://api.github.com';
const base = `/repos/${REPO.owner}/${REPO.name}`;

async function gh(path: string, opts: RequestInit = {}): Promise<any> {
  const res = await fetch(`${API}${path}`, {
    ...opts,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      ...(opts.headers || {}),
    },
  });
  if (!res.ok) {
    let detail = '';
    try { detail = (await res.json()).message; } catch { detail = await res.text(); }
    throw new Error(`GitHub ${res.status}: ${detail}`.slice(0, 300));
  }
  return res.status === 204 ? null : res.json();
}

// UTF-8 안전 base64
function b64encode(str: string): string {
  return btoa(unescape(encodeURIComponent(str)));
}
function b64decode(b64: string): string {
  return decodeURIComponent(escape(atob(b64.replace(/\n/g, ''))));
}
function bufToBase64(buf: ArrayBuffer): string {
  let binary = '';
  const bytes = new Uint8Array(buf);
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode.apply(null, Array.from(bytes.subarray(i, i + chunk)));
  }
  return btoa(binary);
}

export interface RepoFile { name: string; path: string; sha: string; }

export async function getUser(): Promise<{ login: string; avatar_url: string }> {
  return gh('/user');
}

export async function listEntries(folder: string): Promise<RepoFile[]> {
  const items = await gh(`${base}/contents/${folder}?ref=${REPO.branch}`);
  return (items as any[])
    .filter((i) => i.type === 'file')
    .map((i) => ({ name: i.name, path: i.path, sha: i.sha }));
}

export async function getFile(path: string): Promise<{ content: string; sha: string; path: string }> {
  const data = await gh(`${base}/contents/${path}?ref=${REPO.branch}`);
  return { content: b64decode(data.content), sha: data.sha, path: data.path };
}

export async function saveFile(path: string, content: string, message: string, sha?: string) {
  const body: Record<string, unknown> = { message, content: b64encode(content), branch: REPO.branch };
  if (sha) body.sha = sha;
  return gh(`${base}/contents/${path}`, { method: 'PUT', body: JSON.stringify(body) });
}

export async function deleteFile(path: string, sha: string, message: string) {
  return gh(`${base}/contents/${path}`, {
    method: 'DELETE',
    body: JSON.stringify({ message, sha, branch: REPO.branch }),
  });
}

export async function getCommits(path: string, perPage = 5): Promise<any[]> {
  return gh(`${base}/commits?path=${encodeURIComponent(path)}&per_page=${perPage}&sha=${REPO.branch}`);
}

// 이미지 업로드 → public/uploads, 사이트 경로(/uploads/...) 반환
export async function uploadImage(file: File): Promise<string> {
  const base64 = bufToBase64(await file.arrayBuffer());
  const safe = file.name.replace(/[^\w.\-]+/g, '-').toLowerCase();
  const stamp = `${new Date().getFullYear()}${Date.now() % 100000}`;
  const path = `public/uploads/${stamp}-${safe}`;
  await gh(`${base}/contents/${path}`, {
    method: 'PUT',
    body: JSON.stringify({ message: `chore(admin): 이미지 업로드 ${safe}`, content: base64, branch: REPO.branch }),
  });
  return '/' + path.replace(/^public\//, '');
}
