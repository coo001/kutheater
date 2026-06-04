import { useState, useEffect } from 'preact/hooks';
import { listEntries, getFile } from './github';
import { parseMarkdown } from './yaml';
import type { Collection } from './schema';

interface Props {
  collection: Collection;
  onNew: () => void;
  onEdit: (path: string) => void;
}

interface Item { path: string; title: string; }

export default function CollectionView({ collection, onNew, onEdit }: Props) {
  const [items, setItems] = useState<Item[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => { load(); }, [collection.name]);

  async function load() {
    setItems(null);
    setError('');
    try {
      const files = await listEntries(collection.folder!);
      const mds = files.filter((f) => f.name.endsWith('.md'));
      const withTitle = await Promise.all(
        mds.map(async (f) => {
          try {
            const { content } = await getFile(f.path);
            const { data } = parseMarkdown(content);
            return { path: f.path, title: String(data[collection.titleField || 'title'] || f.name) };
          } catch {
            return { path: f.path, title: f.name };
          }
        })
      );
      setItems(withTitle);
    } catch (e) {
      setError(String(e));
    }
  }

  return (
    <div>
      <div class="mb-5 flex items-center justify-between">
        <h1 class="font-display text-h2 text-ink">{collection.icon} {collection.label}</h1>
        <button
          onClick={onNew}
          class="inline-flex min-h-[44px] items-center rounded-pill bg-action px-5 font-display text-white shadow-pop transition-transform hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none"
        >
          + 새 {collection.label}
        </button>
      </div>

      {error && <p class="rounded-card bg-peach px-4 py-3 text-meta text-coral-text">{error}</p>}
      {!items && !error && <p class="text-meta text-ink-soft">불러오는 중…</p>}
      {items && items.length === 0 && <p class="text-meta text-ink-soft">아직 항목이 없어요. 새로 만들어 보세요.</p>}

      <ul class="space-y-2">
        {items?.map((it) => (
          <li key={it.path}>
            <button
              onClick={() => onEdit(it.path)}
              class="flex min-h-[44px] w-full items-center justify-between rounded-card border-2 border-peach bg-card px-4 py-3 text-left transition-colors hover:border-coral"
            >
              <span class="font-medium text-ink">{it.title}</span>
              <span class="text-meta text-ink-soft">{it.path.split('/').pop()} ›</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
