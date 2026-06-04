// GitHub OAuth 시작 — authorize 페이지로 리다이렉트
// 환경변수 필요: GITHUB_CLIENT_ID
export const handler = async (event) => {
  const clientId = process.env.GITHUB_CLIENT_ID;
  if (!clientId) {
    return { statusCode: 500, body: 'GITHUB_CLIENT_ID 환경변수가 설정되지 않았습니다.' };
  }
  const host = event.headers.host;
  const redirectUri = `https://${host}/.netlify/functions/callback`;
  const state = Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);

  const url =
    'https://github.com/login/oauth/authorize' +
    `?client_id=${encodeURIComponent(clientId)}` +
    `&redirect_uri=${encodeURIComponent(redirectUri)}` +
    '&scope=public_repo' +
    `&state=${state}`;

  return {
    statusCode: 302,
    headers: {
      Location: url,
      'Set-Cookie': `oauth_state=${state}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=600`,
      'Cache-Control': 'no-store',
    },
  };
};
