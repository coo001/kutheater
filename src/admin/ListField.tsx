import FieldInput from './Field';
import type { Field } from './schema';

interface Props {
  field: Field;
  value: any;
  onChange: (v: any[]) => void;
}

// 리스트(스칼라/객체) — ↑↓ 정렬·추가·삭제
export default function ListField({ field, value, onChange }: Props) {
  const items: any[] = Array.isArray(value) ? value : [];

  const update = (i: number, v: any) => onChange(items.map((it, j) => (j === i ? v : it)));
  const remove = (i: number) => onChange(items.filter((_, j) => j !== i));
  const add = () => onChange([...items, field.fields ? {} : '']);
  const move = (from: number, to: number) => {
    if (to < 0 || to >= items.length) return;
    const next = [...items];
    const [m] = next.splice(from, 1);
    next.splice(to, 0, m);
    onChange(next);
  };

  return (
    <div class="space-y-2">
      {items.map((it, i) => (
        <div key={i} class="rounded-card border-2 border-peach bg-card p-3">
          <div class="mb-2 flex items-center gap-2 text-meta text-ink-soft">
            <button type="button" onClick={() => move(i, i - 1)} class="rounded bg-peach px-2 py-0.5 disabled:opacity-40" disabled={i === 0}>↑</button>
            <button type="button" onClick={() => move(i, i + 1)} class="rounded bg-peach px-2 py-0.5 disabled:opacity-40" disabled={i === items.length - 1}>↓</button>
            <span>#{i + 1}</span>
            <button type="button" onClick={() => remove(i)} class="ml-auto text-coral-text hover:underline">삭제</button>
          </div>
          {field.fields ? (
            <div class="space-y-2">
              {field.fields.map((sub) => (
                <label key={sub.name} class="block">
                  <span class="mb-1 block text-meta font-medium text-ink-soft">{sub.label}</span>
                  <FieldInput field={sub} value={it?.[sub.name]} onChange={(v) => update(i, { ...it, [sub.name]: v })} />
                </label>
              ))}
            </div>
          ) : (
            <FieldInput field={field.field!} value={it} onChange={(v) => update(i, v)} />
          )}
        </div>
      ))}
      <button type="button" onClick={add} class="rounded-pill bg-peach px-4 py-2 text-meta font-medium text-coral-text hover:bg-coral hover:text-white">
        + 추가
      </button>
    </div>
  );
}
