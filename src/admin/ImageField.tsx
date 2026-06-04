import { useState } from 'preact/hooks';
import { uploadImage } from './github';

interface Props {
  value: string;
  onChange: (v: string) => void;
}

export default function ImageField({ value, onChange }: Props) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  async function pick(e: Event) {
    const f = (e.currentTarget as HTMLInputElement).files?.[0];
    if (!f) return;
    setBusy(true);
    setErr('');
    try {
      onChange(await uploadImage(f));
    } catch (e) {
      setErr(String(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      {value && (
        <img src={value} alt="" class="mb-2 h-32 w-auto rounded-img border-2 border-peach object-cover" />
      )}
      <div class="flex flex-wrap items-center gap-2">
        <label class="cursor-pointer rounded-pill bg-peach px-4 py-2 text-meta font-medium text-coral-text">
          {busy ? '업로드 중…' : value ? '이미지 변경' : '이미지 업로드'}
          <input type="file" accept="image/*" class="hidden" onChange={pick} disabled={busy} />
        </label>
        {value && (
          <button onClick={() => onChange('')} class="text-meta text-ink-soft hover:text-coral-text">제거</button>
        )}
        <input
          class="min-w-0 flex-1 rounded-card border-2 border-peach bg-card px-2 py-1 text-meta outline-none focus:border-coral"
          value={value ?? ''}
          onInput={(e) => onChange((e.currentTarget as HTMLInputElement).value)}
          placeholder="/uploads/…"
        />
      </div>
      {err && <p class="mt-1 text-meta text-coral-text">{err}</p>}
    </div>
  );
}
