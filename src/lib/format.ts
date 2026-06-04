// 날짜 포맷 유틸 (KST 기준 한국어 표기)
export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'Asia/Seoul',
  }).format(date);
}

export function formatRange(start: Date, end?: Date): string {
  if (!end) return formatDate(start);
  const s = formatDate(start);
  // 같은 연·월 판정도 KST 기준으로(빌드 머신이 UTC여도 표기와 일치)
  const ym = (d: Date) =>
    new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', timeZone: 'Asia/Seoul' }).format(d);
  const sameMonth = ym(start) === ym(end);
  const e = sameMonth
    ? new Intl.DateTimeFormat('ko-KR', { day: 'numeric', timeZone: 'Asia/Seoul' }).format(end)
    : formatDate(end);
  return `${s} ~ ${e}`;
}
