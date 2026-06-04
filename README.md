# 고려대학교 극예술연구회 (고대극회) 홈페이지

1928년 창립된 고려대학교 중앙 연극동아리 **극예술연구회**의 공식 홈페이지.
정적 사이트 + Git 기반 CMS로, **서버·DB 없이 무료로** 운영합니다.

- 인스타그램: [@ku_theatre](https://www.instagram.com/ku_theatre/)

## 기술 스택

| 영역 | 사용 |
|---|---|
| 프레임워크 | [Astro](https://astro.build) 5 (정적 빌드) |
| 스타일 | Tailwind CSS 4 (CSS-first 테마, `src/styles/global.css`) |
| 콘텐츠 | Markdown + Astro Content Collections |
| CMS | [Sveltia CMS](https://github.com/sveltia/sveltia-cms) (`/admin`) — Decap CMS 후계자 |
| 호스팅 | Netlify (또는 Cloudflare Pages) |

## 로컬 개발

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # dist/ 생성
npm run preview  # 빌드 결과 미리보기
```

## 콘텐츠 구조

```
src/
├─ content/
│  ├─ performances/   # 공연 (정기공연·워크샵) — .md
│  └─ news/           # 소식·공지 — .md
├─ data/
│  ├─ settings.json   # 동아리 기본 정보 (슬로건·SNS·연락처)
│  └─ recruit.json    # 부원 모집 정보 (모집 상태·FAQ)
public/
├─ admin/             # Sveltia CMS (config.yml)
├─ uploads/           # CMS 업로드 이미지 → /uploads/ 로 참조
└─ images/            # 정적 이미지 (hero 등)
```

공연/소식 스키마는 `src/content.config.ts`에서 타입 검증됩니다.

## 콘텐츠 편집 (운영진용)

코드를 몰라도 **`사이트주소/admin`** 에서 GitHub 로그인 후 공연·소식·모집 정보를
직접 추가/수정할 수 있습니다. 저장하면 GitHub에 커밋되고 사이트가 자동 재빌드됩니다.

## 배포 (Netlify 기준)

1. 이 폴더를 GitHub 저장소로 push.
2. `public/admin/config.yml` 의 `repo: OWNER/REPO` 를 **실제 저장소**로 교체.
   (예: `repo: ku-theatre/website`)
3. `astro.config.mjs` 의 `SITE` 상수를 실제 배포 도메인으로 교체.
4. [Netlify](https://netlify.com)에서 해당 저장소 연결 → 빌드 설정은 `netlify.toml`이 자동 적용
   (`build: npm run build`, `publish: dist`).
5. **CMS 로그인용 GitHub OAuth 연결**:
   Netlify 사이트 → *Site configuration → Access control → OAuth* 에서
   GitHub provider를 등록(또는 GitHub App 연결). 이후 `/admin`에서 GitHub 로그인 가능.

> Cloudflare Pages로 배포할 경우 빌드 커맨드 `npm run build`, 출력 디렉터리 `dist`.
> 이때 Sveltia 로그인은 GitHub Personal Access Token(PAT) 방식 또는 별도 OAuth 브로커가 필요합니다.

## 교체가 필요한 플레이스홀더

- `public/uploads/sample-poster-*.svg`, `public/images/hero.svg` — 실제 포스터/사진으로 교체
- `src/data/settings.json` — 카카오 채널·이메일 등 빈 값 채우기
- `src/data/recruit.json` 의 `formUrl` — 실제 지원 폼(구글폼 등) 링크
