// 공연·모집 상태 계산 — 빌드타임 enum + 클라이언트 D-day(perf-dday.ts)
// 단일 데이터에서 예정/진행중/지난, 모집중/마감을 자동 분기 (합의 스펙 §1-3)

export type PerfStatus = 'upcoming' | 'ongoing' | 'past';
export type RecruitStatus = 'open' | 'closing' | 'closed';

const DAY = 1000 * 60 * 60 * 24;

function startOfDay(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

/** 로컬(빌드 타임존) 기준 YYYY-MM-DD. toISOString()의 UTC 변환으로 인한 D-day 어긋남 방지 */
export function toLocalDate(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** 오늘(빌드 기준)과 공연 일자를 비교해 상태 반환 */
export function getStatus(date: Date, dateEnd?: Date, now: Date = new Date()): PerfStatus {
  const today = startOfDay(now);
  const start = startOfDay(date);
  const end = dateEnd ? startOfDay(dateEnd) : start;
  if (today < start) return 'upcoming';
  if (today > end) return 'past';
  return 'ongoing';
}

/** 남은 일수 (음수면 지남). 클라이언트에서 재계산하므로 빌드값은 폴백용 */
export function daysUntil(date: Date, now: Date = new Date()): number {
  return Math.round((startOfDay(date) - startOfDay(now)) / DAY);
}

interface PerfLike {
  data: { date: Date; dateEnd?: Date; featured?: boolean };
}

/**
 * 홈 히어로용 임박 슬롯 선택:
 * 1) featured 미래공연 → 2) 가장 가까운 미래/진행중 공연 → 3) 가장 최근 지난 공연 → null
 */
export function getFeatured<T extends PerfLike>(list: T[], now: Date = new Date()): T | null {
  if (list.length === 0) return null;
  const withStatus = list.map((p) => ({ p, status: getStatus(p.data.date, p.data.dateEnd, now) }));

  const featuredFuture = withStatus
    .filter((x) => x.p.data.featured && x.status !== 'past')
    .sort((a, b) => a.p.data.date.getTime() - b.p.data.date.getTime())[0];
  if (featuredFuture) return featuredFuture.p;

  const nearestFuture = withStatus
    .filter((x) => x.status !== 'past')
    .sort((a, b) => a.p.data.date.getTime() - b.p.data.date.getTime())[0];
  if (nearestFuture) return nearestFuture.p;

  const latestPast = withStatus
    .filter((x) => x.status === 'past')
    .sort((a, b) => b.p.data.date.getTime() - a.p.data.date.getTime())[0];
  return latestPast ? latestPast.p : null;
}

interface RecruitLike {
  isOpen?: boolean;
  openFrom?: string;
  openUntil?: string;
}

/** 모집 상태: openUntil까지 D-7 이하면 closing, 지나면 closed. isOpen은 강제 override */
export function getRecruitStatus(r: RecruitLike, now: Date = new Date()): RecruitStatus {
  const today = startOfDay(now);
  // 잘못된 날짜 문자열(Invalid Date)은 무시하고 isOpen 플래그로 폴백
  const parse = (s?: string): number | null => {
    if (!s) return null;
    const d = new Date(s);
    return isNaN(d.getTime()) ? null : startOfDay(d);
  };
  const until = parse(r.openUntil);
  const from = parse(r.openFrom);

  if (until !== null) {
    if (today > until) return 'closed';
    if (from !== null && today < from) return 'closed';
    const left = Math.round((until - today) / DAY);
    return left <= 7 ? 'closing' : 'open';
  }
  // 날짜 미설정 시 isOpen 플래그로 판단
  return r.isOpen ? 'open' : 'closed';
}
