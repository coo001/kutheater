// GitHub OAuth 콜백 — code를 access_token으로 교환하고 팝업 opener에 전달
// 환경변수 필요: GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET
function page(message) {
  return {
    statusCode: 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
    body: `<!doctype html><meta charset="utf-8"><body style="font-family:system-ui;background:#fff8f3;color:#5b4a4f;display:grid;place-items:center;height:100vh;margin:0"><p>${message}</p></body>`,
  };
}

function resultPage(payload) {
  // 팝업에서 opener로 토큰 전달 후 자동 종료
  return {
    statusCode: 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
    body: `<!doctype html><meta charset="utf-8"><script>
(function(){
  var data = ${JSON.stringify(payload)};
  if (window.opener) { window.opener.postMessage({ source: 'ku-admin-oauth', ...data }, location.origin); }
  document.body.innerHTML = '<p style="font-family:system-ui">로그인 완료. 창을 닫습니다…</p>';
  setTimeout(function(){ window.close(); }, 400);
})();
</script><body style="font-family:system-ui;background:#fff8f3"></body>`,
  };
}

function parseCookies(header = '') {
  return Object.fromEntries(
    header.split(';').map((c) => {
      const i = c.indexOf('=');
      return [c.slice(0, i).trim(), decodeURIComponent(c.slice(i + 1))];
    }).filter((p) => p[0])
  );
}

export const handler = async (event) => {
  const { code, state, error } = event.queryStringParameters || {};
  const cookies = parseCookies(event.headers.cookie || '');

  if (error) return resultPage({ error: `GitHub 인증 거부: ${error}` });
  if (!code) return page('인증 코드가 없습니다.');
  if (!state || state !== cookies.oauth_state) {
    return resultPage({ error: '인증 상태(state) 검증 실패. 다시 시도해 주세요.' });
  }

  const clientId = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return page('서버에 GitHub OAuth 환경변수가 설정되지 않았습니다.');
  }

  try {
    const res = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ client_id: clientId, client_secret: clientSecret, code }),
    });
    const data = await res.json();
    if (!data.access_token) {
      return resultPage({ error: `토큰 교환 실패: ${data.error_description || data.error || '알 수 없음'}` });
    }
    return resultPage({ token: data.access_token });
  } catch (e) {
    return resultPage({ error: `토큰 교환 중 오류: ${String(e)}` });
  }
};
