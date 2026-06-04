import { useState, useEffect } from 'preact/hooks';
import Login from './Login';
import CollectionView from './CollectionView';
import EntryForm from './EntryForm';
import { setToken, getUser } from './github';
import { COLLECTIONS, getCollection, type Collection } from './schema';

type Nav =
  | { view: 'list'; collection: string }
  | { view: 'edit'; collection: string; path: string }
  | { view: 'new'; collection: string };

export default function App() {
  const [token, setTok] = useState<string | null>(null);
  const [user, setUser] = useState<{ login: string; avatar_url: string } | null>(null);
  const [nav, setNav] = useState<Nav>({ view: 'list', collection: COLLECTIONS[0].name });
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    const saved = sessionStorage.getItem('ku_token');
    if (saved) applyToken(saved);
  }, []);

  async function applyToken(t: string) {
    setToken(t);
    try {
      const u = await getUser();
      sessionStorage.setItem('ku_token', t);
      setTok(t);
      setUser(u);
      setAuthError('');
    } catch {
      setAuthError('인증에 실패했어요. 저장소 권한이 있는 계정인지 확인해 주세요.');
      sessionStorage.removeItem('ku_token');
      setToken('');
    }
  }

  function logout() {
    sessionStorage.removeItem('ku_token');
    setToken('');
    setTok(null);
    setUser(null);
  }

  function selectCollection(c: Collection) {
    if (c.type === 'file') setNav({ view: 'edit', collection: c.name, path: c.file! });
    else setNav({ view: 'list', collection: c.name });
  }

  if (!token || !user) {
    return (
      <div>
        {authError && (
          <p class="bg-action px-4 py-2 text-center text-sm text-white">{authError}</p>
        )}
        <Login onToken={applyToken} />
      </div>
    );
  }

  const col = getCollection(nav.collection)!;

  return (
    <div class="mx-auto min-h-screen max-w-6xl">
      {/* 헤더 */}
      <header class="sticky top-0 z-30 flex items-center justify-between border-b-2 border-peach bg-cream/92 px-5 py-3 backdrop-blur">
        <span class="flex items-center gap-2 font-display text-lg text-ink">
          <span class="text-2xl">🎭</span>콘텐츠 관리실
        </span>
        <div class="flex items-center gap-3 text-meta text-ink-soft">
          <a href="/" target="_blank" rel="noopener" class="rounded-pill bg-peach px-3 py-1.5 text-coral-text">사이트 보기 ↗</a>
          <span class="hidden sm:inline">@{user.login}</span>
          <button onClick={logout} class="rounded-pill border-2 border-peach px-3 py-1.5 hover:border-coral">로그아웃</button>
        </div>
      </header>

      <div class="flex flex-col gap-0 md:flex-row">
        {/* 사이드바 / 모바일 탭 */}
        <nav class="flex gap-2 overflow-x-auto border-b-2 border-peach p-3 md:w-52 md:shrink-0 md:flex-col md:overflow-visible md:border-b-0 md:border-r-2">
          {COLLECTIONS.map((c) => {
            const active = c.name === nav.collection;
            return (
              <button
                key={c.name}
                onClick={() => selectCollection(c)}
                class:list={[
                  'flex min-h-[44px] shrink-0 items-center gap-2 rounded-card px-4 text-sm font-medium transition-colors md:w-full',
                  active ? 'bg-peach text-coral-text' : 'text-ink-soft hover:bg-peach/60',
                ]}
              >
                <span class="text-lg">{c.icon}</span>{c.label}
              </button>
            );
          })}
        </nav>

        {/* 메인 */}
        <main class="flex-1 p-5">
          {nav.view === 'list' && (
            <CollectionView
              collection={col}
              onNew={() => setNav({ view: 'new', collection: col.name })}
              onEdit={(path) => setNav({ view: 'edit', collection: col.name, path })}
            />
          )}
          {(nav.view === 'edit' || nav.view === 'new') && (
            <EntryForm
              collection={col}
              path={nav.view === 'edit' ? nav.path : undefined}
              onDone={() => selectCollection(col)}
              onCancel={() => selectCollection(col)}
            />
          )}
        </main>
      </div>
    </div>
  );
}
