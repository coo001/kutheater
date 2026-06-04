# 고려대학교 극예술연구회(고대극회) — 합의 디자인 스펙 v1

> 본 문서는 5개 전문가 페르소나(UX 아키텍트 / 비주얼·브랜드 디자이너 / 프론트엔드 엔지니어 / 콘텐츠·브랜드 전략가 / 접근성·품질 전문가)의 제안과 교차 리뷰를 디자인 디렉터가 단일 스펙으로 수렴한 결과다. 이견은 "채택/기각" 결론으로 명시했다.
> 대상: Astro 5 정적 사이트 + Tailwind CSS 4(@theme) + Sveltia CMS + Netlify. 한국어·모바일 우선. 런타임 백엔드 없음.
> 빌드 기준일: 2026-06-04.

---

## 0. 핵심 합의 한 줄

**"귀여움과 진중함을 한 요소에 섞지 않고, 레이어로 분리한다."**
UI 껍데기(헤더·버튼·태그·빈 상태·모집 면)는 파스텔·둥근·손글씨로 친근하게, 콘텐츠(포스터·공연사진·크레딧·1928 연표)는 사진 주도·Pretendard·절제된 그림자로 진중하게. 이 레이어 분리를 **토큰·그림자 종류·타이포 역할·모션 위치**로 강제한다.

---

## 1. 디자인 원칙 (4개)

1. **레이어 분리(Layer, not Blend).** 친근 레이어 = 인터랙티브 UI·모집 면 / 진중 레이어 = 콘텐츠·아카이브. 같은 화면에서도 그림자 종류(솔리드 vs 소프트), 폰트(Jua/Gaegu vs Pretendard), 모션 유무로 두 톤을 가른다.
2. **현재성 우선(Present first).** 정체성 설명문보다 "지금 무엇을·언제·어떻게 들어가나"에 0스크롤에서 답한다. 홈 히어로 = 다가오는 정기공연(또는 모집/회고) 단일 임박 카드. 모든 핵심 페이지는 다음 행동 버튼으로 끝맺는다.
3. **단일 데이터, 자동 분기(Single source).** 공연·모집은 날짜 기반으로 예정/진행중/지난, 모집중/마감을 자동 분기하는 한 벌 데이터에서 홈·목록·아카이브·뱃지를 모두 먹인다. 중복 관리 제거.
4. **접근성은 토큰으로 구조 보장(A11y by token).** surface(장식)/text(글자) 색 분리, focus-visible·skip link·reduced-motion을 전역 규칙으로 고정. 파스텔 감성과 WCAG AA는 트레이드오프가 아니라 토큰 분리로 양립한다.

**귀여움↔진중함 균형 방향:** 귀여움을 *줄이지 않고* "전환 지점(히어로 1곳 + 주 CTA + /recruit 모집 면)"으로 *몰아준다*. 정보·콘텐츠 영역의 반복 모션·이모지 위계·저대비 흰 글자만 걷어낸다. 사용자의 "귀엽게" 요구는 모집 면과 인터랙션에서 충족, 진중함은 공연 상세·1928 연표에서 확보.

---

## 2. 디자인 시스템 (Tailwind 4 `@theme` 이식형)

### 2.1 컬러 토큰 — surface/text 분리가 핵심

> **규칙(절대):** 파스텔 원색(coral/rose/grape/mint/sky/peach)은 **배경·테두리·장식 전용**. 글자·아이콘이 얹히면 반드시 `-ink` 변형 또는 `--color-action`을 쓴다. **"흰 글자 on 파스텔"(white on coral 2.18:1 등)은 전면 폐기.**

```css
@theme {
  /* ---- 배경/표면 (파스텔 유지) ---- */
  --color-cream:       #fff8f3;  /* 페이지 배경 */
  --color-cream-deep:  #ffeede;  /* 빈 포스터·약한 면 */
  --color-peach:       #ffe2d4;  /* 카드 테두리·태그 면·솔리드 그림자 */
  --color-coral:       #ff9180;  /* 장식·보조 면 전용(글자 얹기 금지) */
  --color-coral-deep:  #f96f5a;  /* 장식 강조 면 전용 */
  --color-rose:        #ff7fa6;  /* 태그 면 전용 */
  --color-grape:       #c3aef0;  /* 태그 면 / 포커스 링 */
  --color-mint:        #9fe0c5;  /* 상태:모집중·무료 태그 면 */
  --color-sky:         #aed8f2;  /* 보조 태그 면 */
  --color-card:        #ffffff;  /* 카드 바탕 */

  /* ---- 액션 (흰 글자 허용 = AA 통과) ---- */
  --color-action:       #e2533c; /* 주 CTA 배경. white 글자 ≈ 4.5:1 통과 */
  --color-action-press: #c2402c; /* 눌림/솔리드 그림자 */

  /* ---- 텍스트 (cream 위 AA 4.5:1 기준) ---- */
  --color-ink:        #3f3236;   /* 본문 기본. on cream ≈ 9.8:1 */
  --color-ink-soft:   #766569;   /* 보조/메타(일자·장소). on cream ≈ 5.2:1 (구 #a08f95 폐기) */
  --color-ink-strong: #4a3b40;   /* 파스텔 면 위 글자. on coral 4.83 / mint 7.0 / grape 5.34 통과 */
  --color-ink-faint:  #a08f95;   /* 비-텍스트 전용: 구분선·아이콘 라인(글자 사용 금지) */

  /* ---- 파스텔 위 강조 텍스트 (연한 배경 위 제목/링크/strong) ---- */
  --color-coral-text: #b83a26;   /* on cream 5.44 / peach 4.65 */
  --color-rose-text:  #c42f5c;   /* prose 링크. on cream 5.11 */

  /* ---- 포커스 ---- */
  --color-focus:      #1f6feb;   /* :focus-visible outline */
}
```

**상태색 매핑(색+카피 단일 enum 바인딩):**
| status | 면 색 | 글자 | 라벨 카피 |
|---|---|---|---|
| `open`(모집중) | `mint` | `ink-strong` | 지금 모집 중 |
| `closing`(마감임박 D-7↓) | `action` | white | 모집 마감 D-{n} |
| `closed`(마감) | `cream-deep` | `ink-soft` | 이번 모집은 마감됐어요 |
| 공연 `upcoming` | `grape` | `ink-strong` | 예정 / D-{n} |
| 공연 `ongoing` | `mint` | `ink-strong` | 공연 중 |
| 공연 `past` | `cream-deep` | `ink-soft` | 지난 공연 |

> **이견 결론:** filled pill 글자색 — 접근성("흰 글자→짙은 잉크 일괄 반전") vs 비주얼/엔지니어("주 버튼은 action 면+흰 글자 유지"). **혼용 채택:** 주 CTA 1종만 `action`(#e2533c)+흰 글자로 강조 위계 유지, 그 외 모든 태그·상태칩·활성 Nav는 파스텔 면+`ink-strong` 글자. **기각:** "모든 버튼 흰 글자 반전"(주 CTA 위계 소실), "배경 전체를 진하게"(파스텔 인상 손상).
> **이견 결론:** ink-soft 값 — 엔지니어 #857076(실측 4.1:1 미달)을 **기각**, 접근성 #766569 **채택**. rose 칩 흰 글자(4.44 미달)는 **글자만 `rose-text`/`ink-strong`로 전환**(면색 파스텔 유지)으로 해결.

### 2.2 타이포 스케일

폰트 3역할 고정: **Jua(display)** = 페이지 타이틀·섹션 제목·CTA 라벨(한글) / **Pretendard(sans)** = 본문·메타·버튼 숫자·영문·라벨 전부 / **Gaegu(hand)** = 인용·포용 카피 **페이지당 1~2곳, 16px↑ 한정**.

```css
@theme {
  --text-display-xl: 3.5rem;  /* line 1.1  홈 히어로 H1 */
  --text-display-l:  2.5rem;  /* line 1.15 페이지 타이틀 */
  --text-h2:         1.75rem; /* line 1.25 */
  --text-h3:         1.25rem; /* line 1.3 */
  --text-body:       1rem;    /* line 1.7 본문 */
  --text-meta:       0.8125rem;/* line 1.5, tracking 0.01em (14px 미만 하한) */
  --text-eyebrow:    0.75rem; /* tracking 0.14em, UPPERCASE, Pretendard(손글씨 아님) */
}
```
- **버튼·메타·숫자(D-7, 2026.05.28)는 Pretendard로 전환.** Jua는 한글 제목/CTA 라벨에 국한(숫자·영문 가독성 약함).
- 본문 최소 16px, 메타 최소 13px. **Gaegu는 14px 이하·긴 본문 금지**(한글 받침 가독성 급락).
- `global.css`의 `h1,h2,h3 { font-display }` 일괄 적용은 유지하되, 위계는 위 크기 토큰으로 잡는다.

### 2.3 스페이싱 / 라운딩 / 그림자 / 모션 토큰

```css
@theme {
  /* radius — 콘텐츠 이미지는 덜 둥글게(진중) */
  --radius-pill: 9999px;   /* 버튼·태그·뱃지 */
  --radius-card: 1.5rem;   /* 카드·패널 표준(현재 rounded-3xl 혼재 통일) */
  --radius-hero: 2rem;     /* 히어로 포스터 */
  --radius-img:  1rem;     /* 이미지 모서리(과한 둥글림 방지) */

  /* shadow — 솔리드=친근(UI), 소프트=진중(이미지) */
  --shadow-pop:  0 5px 0 0 var(--color-action-press); /* 주 버튼 통통 */
  --shadow-card: 0 8px 0 0 var(--color-peach);        /* 파스텔 카드 통통 */
  --shadow-soft: 0 12px 32px -12px rgb(63 50 54 / 0.18); /* 포스터·공연사진 차분 */

  /* spacing 리듬 */
  --space-section:    5rem;
  --space-section-sm: 3rem;
}
```
- **그림자 규칙(컴포넌트 가이드, 주석 고정):** 솔리드(`pop`/`card`) = 버튼·파스텔 카드만. 소프트(`soft`) = 포스터·공연사진 컨테이너만. **둘을 같은 요소에 중첩 금지.** "파스텔 카드 안의 포스터"는 카드=솔리드, 내부 img=그림자 없음.

**모션 토큰/정책 (3레벨 + 위치 규칙):**
- **L1 앰비언트(무한):** 히어로 메인 비주얼 **단 1곳만** float(미세, translateY 6~8px, 8s). **Nav 로고 `animate-wiggle` 제거**(진입 1회 또는 hover 한정으로 강등). 카드·페이지 헤더 반복 모션 제거.
- **L2 인터랙션:** 버튼·카드 hover의 translateY + 그림자 변화(150~200ms ease-out). 카드 hover rotate는 `-1deg → -0.5deg`로 축소.
- **L3 진입:** 섹션 fade-up 1회(opacity+translateY 12px, 400ms), 반복 금지.
- **전역 가드(타협 불가):**
```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration:.001ms!important; animation-iteration-count:1!important; transition-duration:.001ms!important; }
  .animate-float, .animate-wiggle { animation: none !important; }
  html { scroll-behavior: auto; }
}
```
> **이견 결론(모션):** "둥실 귀여움 유지"(사용자 히스토리) vs "진중함 위해 절제". **위치 규칙으로 합의:** 무한 모션은 히어로 1곳·hover로 *몰아주고* 정보 영역에서 제거. reduced-motion에서 전면 정지. **기각:** 정보 카드·헤더 로고의 상시 무한 모션.

---

## 3. 정보구조(IA) & 글로벌 내비게이션

**페이지(유지):** `/` `/about` `/performances`(+`/[id]`) `/recruit` `/news`(+`/[id]`) `/contact` `/admin`
**페이지 흐름:** 모든 페이지 1컬럼 선형(히어로/헤더 → 본문 → **contextual CTA 종착**).

**글로벌 내비(Nav.astro 개편):**
- 좌: 로고(+`고대극회` 별칭 칩). 로고 wiggle 제거.
- 우(데스크톱): 텍스트 링크 5개(소개/공연/모집/소식/문의, **데스크톱은 이모지 제거**) + 시각적으로 분리된 **상시 [모집 지원]** primary 버튼(`action` 면) 1개 + 인스타 아이콘.
- 모바일: 햄버거 드로어(드로어 내부만 손그림 아이콘 유지) + **화면 하단 고정 플로팅 바**: [인스타 DM] · [모집 지원].
- `formUrl` 빈 값 가드: `formUrl || '/recruit'`로 깨진 링크 차단.
- **터치 타깃 ≥ 44px:** 데스크톱 링크 `py-2`(≈32px)→`py-2.5`+, 모바일 메뉴 `min-h-[44px]`, 햄버거 `min-w/h-[44px]`.

---

## 4. 페이지별 섹션 구성

### 4.1 `/` 홈
1. **히어로 = 다가오는 단일 임박 카드** (md: 좌 포스터 / 우 메타 2컬럼, 모바일 1컬럼).
   - 우측: eyebrow `SINCE 1928 · 고려대학교 중앙동아리` → D-day 칩 → Jua 타이틀(작품명) → 메타 칩(일자·장소·무료) → CTA 2개 `[공연 자세히]`(action)·`[부원 모집]`(outline).
   - 포스터 위 grape→coral 반투명 그라데이션(하단 60%)으로 제목 가독성.
   - **분기:** `getFeatured()` = featured 미래공연 → 없으면 모집중이면 모집 카드 → 없으면 최근 지난 공연 회고. **빈 슬롯 금지**(EmptyStage 컴포넌트로 폴백).
   - LCP: 히어로 포스터 `loading=eager` `fetchpriority=high`. blob은 2개로 축소·opacity 0.35.
   - 슬로건은 히어로 하단 정체성 띠 1줄로 강등(문구는 §6 순화안).
2. **모집 배너(RecruitBanner)** — 상태 뱃지 + 한 줄 + [모집 안내].
3. **우리의 무대** — 다가오는 공연 우선 카드 + [전체 보기].
4. **소식** — 최신 3~4건 + [전체 보기].
5. **종착 CTA** — [부원 모집 안내] · [인스타 DM].

### 4.2 `/about` 소개
1. PageHeader(소개).
2. **1928 → 현재 세로 타임라인**(진중 레이어 정점): ink-faint 가는 선, 연도 마커만 Gaegu coral(친근 액센트), 항목 Pretendard + (있으면)흑백 아카이브 사진(peach 테두리 `radius-img`). 도입 1줄 Jua.
3. **활동 리듬**(매 학기·방학·매주 목요일) — 연혁과 분리.
4. **무대를 만드는 사람들** — parts(보직) 단일 데이터에서 **맛보기 3~4개** + [모집에서 전체 보기]. (전체는 /recruit)
5. 종착 CTA [부원 모집 안내].

### 4.3 `/performances` 목록
1. PageHeader + 가벼운 토글 태그 `[전체][정기공연][워크샵]`(클라이언트 CSS/JS 필터, 풀필터 미도입).
2. **다가오는 공연**(예정/진행중) — 와이드 카드 1~2개(포스터+메타+시놉시스 2줄+CTA).
3. 구분선(border-dashed peach).
4. **지난 공연 아카이브** — 연도 sticky 헤더(2026/2025…)로 그룹핑한 포스터 그리드. 포스터 없는 옛 공연은 진중한 텍스트 카드(`제○회·연도·제목`)로 연표 밀도 확보(이모지 플레이스홀더 폐기).

### 4.4 `/performances/[id]` 공연 상세 — 7슬롯 표준화
1. 대표 포스터(`aspect-[3/4]` 박스 + `shadow-soft`).
2. 카테고리/회차 칩 + 제목.
3. **MetaRow(pill)** — 일자·장소·러닝타임·관람료(무료면 mint `FREE 무료관람`). 평문 dl 폐기.
4. **로그라인(35자)** + 시놉시스 박스.
5. 본문 Content(연출의 말 — Gaegu 정당 사용처 1곳).
6. **출연/제작 크레딧** — staff 역할별 grid로 승격(부원 실명 가시화 → 모집 동선). 하단 인라인 CTA `나도 이 무대에 → /recruit`.
7. 갤러리(CSS grid, 라이트박스 없음) + **관람 안내**(오시는 길·관람료·문의 DM) + 종착 CTA `[관람 안내 보기]`/비시즌 `[오시는 길]`.
> 값 없는 슬롯은 **렌더링 자체를 생략**(빈 박스 금지) + 빈 상태 카피 폴백.

### 4.5 `/recruit` 모집 허브(귀여움 집중 면)
1. **상태 뱃지**(open/closing/closed enum → 색+카피 동시 결정).
2. **포용 헤드라인** `연기 경험 0, 전공 무관, 누구나 환영` + 안심 pill 3개(mint/peach): "경험 없어도 처음부터" · "배우 말고도 할 일이 많아요" · "무리한 의무 참여 없음".
3. **보직 파트 카드**(parts 단일 데이터, 6→8 확장 권장: 연출·배우·무대/세트·조명·음향·의상/분장·기획·홍보). 각 카드 `하는 일`(voice-clear 1줄)+`이런 사람에게`(voice-warm 1줄)+손그림 아이콘.
4. **정형 공고 항목표(dl)** — 대상/기간/지원방법/준비물/문의 (recruit.json target·howToApply 흡수).
5. **지원 CTA** — `formUrl` 있으면 `[OT 신청 폼 작성]`, 없으면 `[인스타에서 모집 일정 받기]`. action 면 + `shadow-pop`(가장 통통).
6. FAQ(details 유지) → 하단 문의 푸터(인스타 DM·동아리방 위치).

### 4.6 `/news` 소식
1. PageHeader. 2. pinned 우선 + 날짜 역순 리스트. 3. 종착 CTA [모집 안내]·[인스타].
상세 `/[id]`: 제목·날짜·본문(prose-stage) + 종착 CTA.

### 4.7 `/contact` 문의
구글폼 + 인스타 DM + 이메일(설정 시에만 노출) + 동아리방 위치(학생회관 6층). 종착 CTA `[인스타그램 DM 보내기]`. Netlify Forms 간단 문의폼 병행 가능.

---

## 5. 핵심 컴포넌트 목록 & 상태

| 컴포넌트 | 역할 | 상태 |
|---|---|---|
| `Badge` (신규) | category·status 통합(현 tagColor 복붙 통합) | category(정기공연/워크샵), status(open/closing/closed/upcoming/ongoing/past) |
| `MetaRow` (신규) | 일자·장소·러닝타임·관람료 pill 행(카드/상세 공유) | full / 일부 필드 누락(해당 칩만 생략) |
| `HeroFeatured` (신규) | 홈 히어로 임박 카드 | featured공연 / 모집 / 회고 / Empty |
| `EmptyStage` (신규) | 빈 상태 디자인 컴포넌트 | 포스터 없음 / 공연 없음 / 히어로 공백 (peach 패턴+손그림 마스크+voice-warm 카피) |
| `PerformanceCard` | 공연 카드 | poster 有/無(EmptyStage), category별 칩, hover |
| `PartCard` (신규) | 보직 카드 | 기본(하는 일/이런 사람에게) |
| `Nav` | 글로벌 내비 | 기본/active, 모바일 open/closed, 플로팅 바 |
| `RecruitBanner` | 모집 띠 | open/closing/closed |
| `NewsCard` | 소식 행 | 기본/pinned |
| `SocialLinks`/`Footer` | 상시 채널 | 인스타 상시, email 빈 값 시 미노출 |
| `PageHeader` | 페이지 타이틀 | wiggle 제거 |

---

## 6. 카피 / 마이크로카피

**보이스 3레이어:** voice-warm(Gaegu, 권유, 페이지당 ≤2) / voice-clear(Pretendard, 정보, 이모지 0) / voice-bold(Jua, 동사형 헤드라인 1문장).
**금지어 사전:** `펄떡이는·날것 → 살아 있는`, `친구들 → 부원/스태프`, 문장당 느낌표 ≤1, 본문 위계 이모지 금지.

- **슬로건(순화·사용자 확정 대상):** 현 "무대 위에서 펄떡이는, 날것 그대로의 젊음" → 후보 ① "무대 위에서, 살아 있는 젊음" ② "한 세기를 이어 온 무대, 다음 막은 당신입니다".
- **히어로 H1:** `한 세기를 이어 온 무대, 다음 막은 당신입니다` (비시즌 토글: `함께 무대를 만들 새 부원을 찾습니다`).
- **히어로 eyebrow:** `SINCE 1928 · 고려대학교 중앙동아리`.
- **모집 헤드라인:** `연기 경험 0, 전공 무관, 누구나 환영합니다`. 포용 인용(Gaegu 1곳): `연극이 처음이어도 괜찮아요`.
- **CTA:** `[다가오는 공연 보기]` `[부원 모집 안내]` `[관람 안내 보기]` `[오시는 길]` `[인스타그램 DM 보내기]` `[OT 신청 폼 작성하기]`.
- **섹션 헤드라인(이모지 제거):** `우리의 무대` · `소식` · `무대를 만드는 사람들` · `1928년부터, 막은 한 번도 내리지 않았습니다`.
- **빈 상태:** `아직 올라온 공연이 없어요. 다음 무대를 준비하고 있습니다.` / `곧 새 무대가 올라가요 — 그동안 인스타에서 만나요.`
- **상태 라벨:** §2.1 enum 표 그대로.

---

## 7. 접근성 체크리스트 (WCAG AA)

- [ ] **색 대비:** 본문/메타 텍스트 ≥4.5:1(ink #3f3236, ink-soft #766569), 파스텔 면 위 글자 = ink-strong/action. "흰 글자 on 파스텔" 0건.
- [ ] **surface/text 토큰 분리:** 파스텔 원색에 글자 직접 얹기 금지(ink-faint는 비-텍스트 전용).
- [ ] **skip link:** Base.astro 최상단 `본문 바로가기`(sr-only→focus 노출, action 배경) + `<main id="main">`.
- [ ] **focus-visible:** 전역 `:focus-visible { outline:3px solid var(--color-focus); outline-offset:2px; border-radius:inherit }`.
- [ ] **reduced-motion:** §2.3 전역 가드. float/wiggle 정지.
- [ ] **시맨틱:** 페이지당 단일 h1 + 계층적 heading.
- [ ] **이모지 위계 제거:** 정보용 이모지(🗓📍, list `🎀`)는 aria-hidden + visually-hidden 텍스트 레이블 병기, 목표선은 손그림 SVG 1세트 교체.
- [ ] **alt:** 포스터/사진 의미 있는 alt(≤125자). 빈 포스터 div는 `role="img" aria-label="작품명 포스터 준비중"`. 장식 blob/이모지 `aria-hidden`/`alt=""`.
- [ ] **터치 타깃:** 모든 인터랙티브 요소 ≥44×44px.
- [ ] **헤더 대비:** `bg-cream/85 → /92`(스크롤 시 대비 변동 방지).
- [ ] **폰트:** Gaegu 16px↑·강조 한정, 본문 16px·메타 13px 하한.
- [ ] (권장) 빌드 후 자동 색대비 lint로 회귀 차단.

---

## 8. 구현 단계 (우선순위)

### MUST (1차 PR — 코드만, 데이터 무관)
- **A11y 기반 3종:** skip link+`#main`, 전역 focus-visible, reduced-motion 가드. (Base.astro / global.css 몇 줄)
- **컬러 토큰 재편:** §2.1 전체 교체(ink-soft #766569, ink-strong/action/coral-text 신설, surface/text 분리). PerformanceCard·Nav·[id] 메타·RecruitBanner의 `text-white on 파스텔` 일괄 전환.
- **데이터 모델 유틸:** `lib/perf.ts` — `getStatus(date,dateEnd)`→예정/진행중/지난, `getFeatured(list)`, `getRecruitStatus()`. index.astro의 `slice(0,3)`(미래/과거 미구분) 교체.
- **스키마 확장 A묶음(전환 필수, optional/default):** performances에 `synopsis`(2줄), `ctaUrl`, `admission`(default '무료 관람'). recruit.json에 `parts[]`, `openFrom`/`openUntil`(isOpen은 override용 유지).
- **홈 히어로 교체:** HeroFeatured + EmptyStage. blob 2개·opacity 0.35. LCP eager/fetchpriority.
- **이미지 CLS 1차:** [id].astro 상세 포스터에 `aspect-[3/4]` 박스 + loading/decoding(카드는 이미 안전).
- **글로벌 내비:** 상시 [모집 지원] primary + 모바일 플로팅 바 + 터치 44px + formUrl 가드 + 로고 wiggle 제거.

### SHOULD (2차)
- **스키마 B묶음(상세 깊이, optional):** `logline` `directorNote` `running` `notice` `gallery[]`.
- **공연 상세 7슬롯 표준화** + MetaRow/Badge 컴포넌트 추출.
- **/recruit 허브 강화:** 보직 8파트 카드 + 안심 pill + 정형 공고표 + 상태 뱃지(enum 색+카피 바인딩).
- **/performances 3구간 분기**(다가오는/구분선/연도 아카이브) + 가벼운 태그 필터.
- **그림자 토큰화**(pop/card/soft) + 컴포넌트 주석 규칙.
- **타이포 스케일 토큰** + 버튼/메타 Pretendard 전환.
- **카피 전면 정리**(보이스 3레이어·금지어·섹션 헤드라인 이모지 제거 1단계).
- **이미지 최적화 2단계:** 히어로 LCP 대용량 업로드 시작 시 Netlify Image CDN(`lib/img.ts`, 카드480/상세720/히어로1200 srcset).

### NICE (3차)
- **/about 1928 세로 타임라인** + 흑백 아카이브 사진 + history 데이터(`src/data/history.json`).
- **손그림 라인 아이콘 1세트**(calendar·pin·mask·tools·mail·phone·ticket·users) — 이모지 정식 교체(2단계).
- Netlify Scheduled Build(일 1회) — 상태 enum 정확도 향상. (D-day 숫자는 client script 재계산이라 cron 없어도 거짓 안 됨)
- 빌드 후 색대비 lint(CI).

---

## 부록. 채택/기각 이견 요약

| 이슈 | 채택 | 기각 |
|---|---|---|
| 파스텔 위 글자색 | 주 CTA만 action+흰글자, 그 외 파스텔 면+ink-strong | 전 버튼 흰글자 반전 / 배경 전체 진하게 |
| ink-soft 값 | #766569(AA 통과) | #857076(4.1:1 미달) |
| rose 칩 | 면색 파스텔 유지+글자만 전환 | rose를 #d6336c로 톤다운(채도 손상) |
| 모션 | 히어로 1곳·hover로 집중, 정보영역 제거, reduced 전면 정지 | 정보 카드·로고 상시 무한 모션 |
| 보직 데이터 위치 | parts 단일 소스(recruit.json), about은 참조 렌더 | about·recruit 중복 정의 |
| 날짜 상태 자동화 | 빌드타임 enum + 클라이언트 D-day(cron 비의존) | Scheduled Build를 must 임계경로로 |
| 스키마 확장 | A묶음(synopsis/cta/admission) must, 나머지 should, 전부 optional | 전 필드 일괄 추가 / "필드 추가 0" |
| 이모지 제거 | 2단계(위계 이모지 즉시 제거→손그림 SVG 교체) | 아이콘 세트 전 일괄 전면 제거 |
| 슬로건 | 순화 후 보존(사용자 확정) | 무수정 강등 / 전면 폐기 |
| 이미지 최적화 | 2단계(즉시 aspect/lazy → 히어로 도입 시 CDN) | 초기부터 Image CDN 선투자 |
