import { useState } from 'preact/hooks';

interface Props {
  onToken: (token: string) => void;
}

export default function Login({ onToken }: Props) {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const login = () => {
    setError('');
    setLoading(true);
    const w = 640, h = 720;
    const left = window.screenX + (window.outerWidth - w) / 2;
    const top = window.screenY + (window.outerHeight - h) / 2;
    const popup = window.open(
      '/.netlify/functions/auth',
      'github-oauth',
      `width=${w},height=${h},left=${left},top=${top}`
    );

    const handler = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      const data = e.data;
      if (!data || data.source !== 'ku-admin-oauth') return;
      window.removeEventListener('message', handler);
      setLoading(false);
      if (data.error) { setError(data.error); return; }
      if (data.token) onToken(data.token);
    };
    window.addEventListener('message', handler);

    // 팝업이 그냥 닫힌 경우 로딩 해제
    const timer = setInterval(() => {
      if (popup && popup.closed) {
        clearInterval(timer);
        setLoading(false);
        window.removeEventListener('message', handler);
      }
    }, 700);
  };

  return (
    <div class="grid min-h-screen place-items-center px-5">
      <div class="w-full max-w-md rounded-card border-2 border-peach bg-card p-8 text-center shadow-card">
        <div class="mx-auto grid h-20 w-20 place-items-center rounded-pill bg-peach text-4xl">🎭</div>
        <h1 class="mt-5 font-display text-h2 text-ink">콘텐츠 관리실</h1>
        <p class="mt-2 text-meta text-ink-soft">극예술연구회 홈페이지를 직접 편집해요.</p>
        <button
          onClick={login}
          disabled={loading}
          class="mt-7 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-pill bg-action px-6 font-display text-white shadow-pop transition-transform hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none disabled:opacity-60"
        >
          {loading ? '로그인 중…' : 'GitHub로 로그인'}
        </button>
        {error && <p class="mt-4 rounded-card bg-peach px-4 py-2 text-meta text-coral-text">{error}</p>}
        <p class="mt-5 text-meta text-ink-faint">저장소 편집 권한이 있는 GitHub 계정만 로그인할 수 있어요.</p>
      </div>
    </div>
  );
}
