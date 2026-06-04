# 고려대학교 극예술연구회 (고대극회) 홈페이지

1928년 창립된 고려대학교 중앙 연극동아리 **극예술연구회**의 공식 홈페이지.
Astro 정적 사이트 + **자체 제작 관리자(`/admin`)**로, 서버·DB 없이 무료로 운영합니다.

- 라이브: https://ku-theater.netlify.app
- 인스타그램: [@ku_theatre](https://www.instagram.com/ku_theatre/)

## 기술 스택

| 영역 | 사용 |
|---|---|
| 프레임워크 | [Astro](https://astro.build) 5 (정적 빌드) |
| 스타일 | Tailwind CSS 4 (`src/styles/global.css`의 `@theme` 토큰) |
| 콘텐츠 | Markdown + Astro Content Collections + 싱글톤 JSON |
| 관리자(CMS) | **자체 제작 SPA** (Preact) — 사이트와 동일한 파스텔 디자인 |
| 인증 | GitHub OAuth (Netlify Functions가 토큰 교환) |
| 호스팅 | Netlify (GitHub push 시 자동 재배포) |

## 로컬 개발

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # dist/ 생성
npm run preview   # 빌드 결과 미리보기
# OAuth/Functions까지 로컬 확인: npx netlify dev
```

## 구조

```
src/
├─ content/{performances,news}/   # 공연·소식 (.md)
├─ data/{settings,recruit}.json   # 동아리 정보·모집 (싱글톤)
├─ pages/                         # 사이트 라우트 + /admin
├─ admin/                         # 자체 관리자 SPA (Preact)
│  ├─ App·Login·CollectionView·EntryForm·Field·ListField·ImageField·Preview
│  ├─ github.ts (Contents API) · yaml.ts (frontmatter) · schema.ts (필드 정의)
├─ components/ · layouts/ · lib/ · styles/
netlify/functions/{auth,callback}.mjs  # GitHub OAuth 토큰 교환
```

## 콘텐츠 편집 (운영진용)

**`사이트주소/admin`** 접속 → **GitHub로 로그인** → 공연·소식·모집·동아리 정보를 직접 추가/수정/삭제.
저장하면 GitHub에 커밋되고 1~2분 후 사이트가 자동 재배포됩니다. 포스터·사진 업로드, 리스트 순서 변경(↑↓), 저장 전 미리보기 지원.

> 저장소 편집 권한이 있는 GitHub 계정만 저장됩니다(접근제어는 GitHub가 담당).

## 배포 (Netlify)

1. 이 저장소를 Netlify에 GitHub 연동으로 import (빌드 설정은 `netlify.toml` 자동 적용).
2. **GitHub OAuth App** 생성/설정 ([GitHub → Settings → Developer settings → OAuth Apps]):
   - Authorization callback URL: `https://<사이트>/.netlify/functions/callback`
3. **Netlify 환경변수** 추가 (Site configuration → Environment variables):
   - `GITHUB_CLIENT_ID` = OAuth App의 Client ID
   - `GITHUB_CLIENT_SECRET` = OAuth App의 Client Secret
4. 재배포 후 `/admin`에서 GitHub 로그인 동작 확인.

> 저장소가 public이라 OAuth scope는 `public_repo`. 토큰은 브라우저 sessionStorage에만 보관되고 client_secret은 서버리스 함수에서만 사용됩니다.

## 교체가 필요한 플레이스홀더

- `public/uploads/sample-poster-*.svg`, `gallery-*.svg` — 실제 포스터/사진으로 교체
- 공연·부원 정보(`src/content/performances/*`) — 예시 더미. 인스타 실제 정보로 교체
- `src/data/settings.json` — 카카오·이메일 등 빈 값 채우기, `recruit.json`의 `formUrl`(지원 폼 링크)
