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
| 인증 | **동아리 비밀번호** 로그인 (서버리스 함수가 봇 토큰으로 대신 커밋) |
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

**`사이트주소/admin`** 접속 → **동아리 비밀번호로 로그인** (GitHub 계정 불필요) → 공연·소식·모집·동아리 정보를 직접 추가/수정/삭제.
저장하면 서버가 봇 토큰으로 GitHub에 커밋하고 1~2분 후 사이트가 자동 재배포됩니다. 포스터·사진 업로드, 리스트 순서 변경(↑↓), 저장 전 미리보기 지원.

> 비밀번호를 아는 운영진은 누구나 편집할 수 있습니다. 비밀번호는 안전하게 관리하고, 인수인계 때 바꾸세요.

## 배포 (Netlify)

1. 이 저장소를 Netlify에 GitHub 연동으로 import (빌드 설정은 `netlify.toml` 자동 적용).
2. **봇 토큰 발급**: GitHub → Settings → Developer settings → **Fine-grained personal access token**
   - Repository access: `coo001/kutheater`만 / Permissions: **Contents = Read and write**
3. **Netlify 환경변수** 추가 (Site configuration → Environment variables):
   - `ADMIN_PASSWORD` = 운영진이 함께 쓸 관리자 비밀번호
   - `GITHUB_TOKEN` = 위에서 발급한 봇 PAT
   - `SESSION_SECRET` = (선택) 세션 서명용 임의 문자열(길수록 좋음)
4. 재배포 후 `/admin`에서 비밀번호 로그인 동작 확인.

> 비밀번호는 서버리스 함수에서만 검증되고, 봇 토큰도 함수 환경변수에만 있습니다(브라우저에 노출 안 됨). 로그인하면 12시간짜리 서명 세션 토큰이 sessionStorage에 보관됩니다.

## 교체가 필요한 플레이스홀더

- `public/uploads/sample-poster-*.svg`, `gallery-*.svg` — 실제 포스터/사진으로 교체
- 공연·부원 정보(`src/content/performances/*`) — 예시 더미. 인스타 실제 정보로 교체
- `src/data/settings.json` — 카카오·이메일 등 빈 값 채우기, `recruit.json`의 `formUrl`(지원 폼 링크)
