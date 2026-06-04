import { useState } from 'preact/hooks';
import { login } from './github';

interface Props {
  onToken: (token: string) => void;
}

export default function Login({ onToken }: Props) {
  const [pw, setPw] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e: Event) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const t = await login(pw);
      onToken(t);
    } catch (err: any) {
      setError(String(err?.message || err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div class="grid min-h-screen place-items-center px-5">
      <form onSubmit={submit} class="w-full max-w-md rounded-card border-2 border-peach bg-card p-8 text-center shadow-card">
        <div class="mx-auto grid h-20 w-20 place-items-center rounded-pill bg-peach text-4xl">🎭</div>
        <h1 class="mt-5 font-display text-h2 text-ink">콘텐츠 관리실</h1>
        <p class="mt-2 text-meta text-ink-soft">동아리 비밀번호로 로그인해요.</p>
        <input
          type="password"
          value={pw}
          onInput={(e) => setPw((e.currentTarget as HTMLInputElement).value)}
          placeholder="비밀번호"
          autocomplete="current-password"
          class="mt-6 w-full rounded-pill border-2 border-peach bg-card px-4 py-3 text-center outline-none focus:border-coral"
        />
        <button
          type="submit"
          disabled={loading || !pw}
          class="mt-4 inline-flex min-h-[44px] w-full items-center justify-center rounded-pill bg-action px-6 font-display text-white shadow-pop transition-transform hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none disabled:opacity-60"
        >
          {loading ? '확인 중…' : '로그인'}
        </button>
        {error && <p class="mt-4 rounded-card bg-peach px-4 py-2 text-meta text-coral-text">{error}</p>}
        <p class="mt-5 text-meta text-ink-faint">비밀번호는 운영진에게 문의하세요.</p>
      </form>
    </div>
  );
}
