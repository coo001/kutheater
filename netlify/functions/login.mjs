// 비밀번호 로그인 — 동아리 공유 비번 확인 후 세션 토큰 발급
// 환경변수: ADMIN_PASSWORD (필수), SESSION_SECRET (선택)
import { sign, safeEqual, json } from './_session.mjs';

export const handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'POST만 허용됩니다.' });
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return json(500, { error: '서버에 ADMIN_PASSWORD가 설정되지 않았어요.' });

  let body = {};
  try { body = JSON.parse(event.body || '{}'); } catch {}
  if (!body.password || !safeEqual(body.password, expected)) {
    return json(401, { error: '비밀번호가 올바르지 않아요.' });
  }

  const token = sign({ exp: Date.now() + 12 * 60 * 60 * 1000 }); // 12시간
  return json(200, { token });
};
