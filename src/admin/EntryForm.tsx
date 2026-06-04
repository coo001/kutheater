import { useState, useEffect } from 'preact/hooks';
import FieldInput from './Field';
import Preview from './Preview';
import { getFile, saveFile, deleteFile, getCommits } from './github';
import { parseMarkdown, serializeMarkdown, parseJson, serializeJson, pruneEmpty } from './yaml';
import type { Collection } from './schema';

interface Props {
  collection: Collection;
  path?: string;
  onDone: () => void;
  onCancel: () => void;
}

export default function EntryForm({ collection, path, onDone, onCancel }: Props) {
  const isFolder = collection.type === 'folder';
  const isNew = !path;

  const [data, setData] = useState<Record<string, any>>({});
  const [body, setBody] = useState('');
  const [sha, setSha] = useState<string | undefined>(undefined);
  const [slug, setSlug] = useState('');
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [commits, setCommits] = useState<any[]>([]);

  useEffect(() => { init(); }, [path, collection.name]);

  async function init() {
    setError(''); setStatus(''); setCommits([]);
    if (isNew) {
      const def: Record<string, any> = {};
      collection.fields.forEach((f) => { if (f.default !== undefined) def[f.name] = f.default; });
      setData(def); setBody(''); setSha(undefined); setSlug(''); setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const file = await getFile(path!);
      setSha(file.sha);
      if (isFolder) {
        const { data: d, body: b } = parseMarkdown(file.content);
        setData(d); setBody(b);
      } else {
        setData(parseJson(file.content));
      }
      getCommits(path!).then(setCommits).catch(() => {});
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }

  const setField = (name: string, v: any) => setData((d) => ({ ...d, [name]: v }));

  async function save() {
    setError(''); setStatus('');
    // 필수 필드 검증
    const missing = collection.fields.filter((f) => f.required && !data[f.name]);
    if (missing.length) { setError(`필수 항목을 채워주세요: ${missing.map((f) => f.label).join(', ')}`); return; }

    setSaving(true);
    try {
      let targetPath = path;
      let content: string;
      if (isFolder) {
        if (isNew) {
          const s = slug.trim().toLowerCase().replace(/[^\w\-]+/g, '-').replace(/^-+|-+$/g, '');
          if (!s) { setError('파일 이름(영문 slug)을 입력해 주세요. 예: winter-2027'); setSaving(false); return; }
          targetPath = `${collection.folder}/${s}.md`;
        }
        content = serializeMarkdown(pruneEmpty(data), body);
      } else {
        content = serializeJson(data);
      }
      const title = data[collection.titleField || 'title'] || targetPath!.split('/').pop();
      const msg = `${isNew ? 'feat' : 'chore'}(admin): ${collection.label} ${title} ${isNew ? '추가' : '수정'}`;
      await saveFile(targetPath!, content, msg, sha);
      setStatus('저장됐어요! 1~2분 후 사이트에 반영돼요.');
      setTimeout(onDone, 1000);
    } catch (e) {
      setError(String(e));
    } finally {
      setSaving(false);
    }
  }

  async function del() {
    if (!path || !sha) return;
    if (!confirm('정말 삭제할까요? 되돌릴 수 없어요.')) return;
    setSaving(true); setError('');
    try {
      await deleteFile(path, sha, `chore(admin): ${collection.label} 삭제`);
      onDone();
    } catch (e) {
      setError(String(e)); setSaving(false);
    }
  }

  if (loading) return <p class="text-meta text-ink-soft">불러오는 중…</p>;

  return (
    <div>
      <div class="mb-5 flex items-center justify-between">
        <h1 class="font-display text-h2 text-ink">
          {collection.icon} {collection.label} {isNew ? '추가' : '편집'}
        </h1>
        <button onClick={onCancel} class="rounded-pill border-2 border-peach px-4 py-1.5 text-meta text-ink-soft hover:border-coral">
          ← 목록
        </button>
      </div>

      <div class="grid gap-6 lg:grid-cols-[1fr_320px]">
        {/* 폼 */}
        <div class="space-y-4">
          {isNew && isFolder && (
            <label class="block">
              <span class="mb-1 block text-meta font-medium text-coral-text">파일 이름 (영문 slug) *</span>
              <input
                class="w-full rounded-card border-2 border-peach bg-card px-3 py-2 outline-none focus:border-coral"
                value={slug}
                onInput={(e) => setSlug((e.currentTarget as HTMLInputElement).value)}
                placeholder="예: winter-2027"
              />
            </label>
          )}

          {collection.fields.map((f) => (
            <label key={f.name} class="block">
              <span class="mb-1 block text-meta font-medium text-ink-soft">
                {f.label}{f.required && <span class="text-coral-text"> *</span>}
              </span>
              <FieldInput field={f} value={data[f.name]} onChange={(v) => setField(f.name, v)} />
              {f.hint && <span class="mt-1 block text-meta text-ink-faint">{f.hint}</span>}
            </label>
          ))}

          {isFolder && collection.body && (
            <label class="block">
              <span class="mb-1 block text-meta font-medium text-ink-soft">본문 (연출의 말 등 · 마크다운)</span>
              <textarea
                class="min-h-[160px] w-full resize-y rounded-card border-2 border-peach bg-card px-3 py-2 font-mono text-sm outline-none focus:border-coral"
                value={body}
                onInput={(e) => setBody((e.currentTarget as HTMLTextAreaElement).value)}
              />
            </label>
          )}

          {error && <p class="rounded-card bg-peach px-4 py-3 text-meta text-coral-text">{error}</p>}
          {status && <p class="rounded-card bg-mint px-4 py-3 text-meta text-ink-strong">{status}</p>}

          <div class="flex flex-wrap gap-3 pt-2">
            <button
              onClick={save}
              disabled={saving}
              class="inline-flex min-h-[44px] items-center rounded-pill bg-action px-6 font-display text-white shadow-pop transition-transform hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none disabled:opacity-60"
            >
              {saving ? '저장 중…' : '저장'}
            </button>
            {!isNew && isFolder && (
              <button onClick={del} disabled={saving} class="inline-flex min-h-[44px] items-center rounded-pill border-2 border-coral px-5 font-display text-coral-text hover:bg-coral hover:text-white disabled:opacity-60">
                삭제
              </button>
            )}
          </div>

          {commits.length > 0 && (
            <div class="pt-4">
              <p class="mb-2 text-meta font-medium text-ink-soft">최근 변경</p>
              <ul class="space-y-1 text-meta text-ink-faint">
                {commits.slice(0, 5).map((c) => (
                  <li key={c.sha}>· {c.commit.message.split('\n')[0]} <span class="opacity-70">({c.commit.author?.name})</span></li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* 미리보기 */}
        <div class="lg:sticky lg:top-20 lg:self-start">
          <p class="mb-2 text-meta font-medium text-ink-soft">미리보기</p>
          <Preview collection={collection} data={data} body={body} />
        </div>
      </div>
    </div>
  );
}
