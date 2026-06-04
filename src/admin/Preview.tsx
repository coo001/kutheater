import type { Collection } from './schema';

interface Props {
  collection: Collection;
  data: Record<string, any>;
  body: string;
}

export default function Preview({ collection, data, body }: Props) {
  if (collection.name === 'performances') {
    return (
      <div>
        <div class="overflow-hidden rounded-card border-2 border-peach bg-card">
          {data.poster ? (
            <img src={data.poster} alt="" class="aspect-[3/4] w-full object-cover" />
          ) : (
            <div class="grid aspect-[3/4] place-items-center bg-cream-deep text-4xl">🎭</div>
          )}
          <div class="p-4">
            <span class="inline-block rounded-pill bg-rose px-2 py-0.5 text-meta font-bold text-ink-strong">
              {data.category || '정기공연'}{data.round ? ` 제${data.round}회` : ''}
            </span>
            <h3 class="mt-2 font-display text-h3 text-ink">{data.title || '(제목 없음)'}</h3>
            {data.logline && <p class="mt-1 text-meta text-ink-soft">{data.logline}</p>}
            {data.date && (
              <p class="mt-1 text-meta text-ink-soft">🗓 {data.date}{data.dateEnd ? ` ~ ${data.dateEnd}` : ''}</p>
            )}
            {data.venue && <p class="text-meta text-ink-soft">📍 {data.venue}</p>}
            <p class="mt-1 text-meta text-coral-text">{data.admission || '무료 관람'}</p>
          </div>
        </div>
        {body && (
          <div class="mt-3 whitespace-pre-wrap rounded-card border-2 border-peach bg-card p-3 text-meta text-ink-soft">
            {body.slice(0, 400)}{body.length > 400 ? '…' : ''}
          </div>
        )}
      </div>
    );
  }

  if (collection.name === 'news') {
    return (
      <div class="rounded-card border-2 border-peach bg-card p-4">
        <p class="font-display text-h3 text-ink">{data.pinned ? '📌 ' : ''}{data.title || '(제목 없음)'}</p>
        {data.date && <p class="mt-1 text-meta text-ink-soft">🗓 {data.date}</p>}
        {body && <p class="mt-2 whitespace-pre-wrap text-meta text-ink-soft">{body.slice(0, 300)}{body.length > 300 ? '…' : ''}</p>}
      </div>
    );
  }

  // recruit / settings — 주요 필드 요약
  const summary = collection.fields.slice(0, 8);
  return (
    <div class="space-y-1.5 rounded-card border-2 border-peach bg-card p-4 text-meta">
      {summary.map((f) => {
        const v = data[f.name];
        const text = Array.isArray(v) ? `${v.length}개 항목` : typeof v === 'boolean' ? (v ? '예' : '아니오') : v;
        return (
          <div key={f.name} class="flex gap-2">
            <span class="shrink-0 text-ink-faint">{f.label}</span>
            <span class="text-ink-soft">{text || '—'}</span>
          </div>
        );
      })}
    </div>
  );
}
