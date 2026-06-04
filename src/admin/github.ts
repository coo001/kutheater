// 클라이언트 — 비밀번호 세션 토큰으로 Netlify 함수(프록시) 호출.
// 실제 GitHub 커밋은 서버(함수)가 봇 토큰으로 수행한다.

let session = '';
export function setToken(t: string) { session = t; }
export function hasToken() { return !!session; }

async function call(op: string, args: Record<string, unknown>): Promise<any> {
  const res = await fetch('/.netlify/functions/github', {
    method: 'POST',
    headers: { Authorization: `Bearer ${session}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ op, args }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `오류 ${res.status}`);
    (err as any).status = res.status;
    throw err;
  }
  return data;
}

// 비밀번호 로그인 → 세션 토큰
export async function login(password: string): Promise<string> {
  const res = await fetch('/.netlify/functions/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || '로그인에 실패했어요.');
  return data.token;
}

export interface RepoFile { name: string; path: string; sha: string; }

export const listEntries = (folder: string): Promise<RepoFile[]> => call('list', { folder });
export const getFile = (path: string): Promise<{ content: string; sha: string; path: string }> => call('get', { path });
export const saveFile = (path: string, content: string, message: string, sha?: string) =>
  call('save', { path, content, message, sha });
export const deleteFile = (path: string, sha: string, message: string) =>
  call('delete', { path, sha, message });
export const getCommits = (path: string): Promise<any[]> => call('commits', { path });

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(',')[1] || '');
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}

// 이미지 업로드 → public/uploads, 사이트 경로(/uploads/...) 반환
export async function uploadImage(file: File): Promise<string> {
  const base64 = await fileToBase64(file);
  const safe = file.name.replace(/[^\w.\-]+/g, '-').toLowerCase();
  const stamp = `${new Date().getFullYear()}${Date.now() % 100000}`;
  const path = `public/uploads/${stamp}-${safe}`;
  await call('upload', { path, base64, message: `chore(admin): 이미지 업로드 ${safe}` });
  return '/' + path.replace(/^public\//, '');
}
