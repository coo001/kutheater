import type { Field } from './schema';
import ImageField from './ImageField';
import ListField from './ListField';

interface Props {
  field: Field;
  value: any;
  onChange: (v: any) => void;
}

const inputCls =
  'w-full rounded-card border-2 border-peach bg-card px-3 py-2 text-ink outline-none focus:border-coral';

export default function FieldInput({ field, value, onChange }: Props) {
  switch (field.widget) {
    case 'text':
    case 'markdown':
      return (
        <input class={inputCls} value={value ?? ''} onInput={(e) => onChange((e.currentTarget as HTMLInputElement).value)} />
      );

    case 'textarea':
      return (
        <textarea
          class={`${inputCls} min-h-[90px] resize-y`}
          value={value ?? ''}
          onInput={(e) => onChange((e.currentTarget as HTMLTextAreaElement).value)}
        />
      );

    case 'number':
      return (
        <input
          type="number"
          class={inputCls}
          value={value ?? ''}
          onInput={(e) => {
            const v = (e.currentTarget as HTMLInputElement).value;
            onChange(v === '' ? undefined : Number(v));
          }}
        />
      );

    case 'boolean':
      return (
        <button
          type="button"
          onClick={() => onChange(!value)}
          class:list={[
            'inline-flex h-7 w-12 items-center rounded-pill px-0.5 transition-colors',
            value ? 'bg-mint' : 'bg-peach',
          ]}
          aria-pressed={value ? 'true' : 'false'}
        >
          <span class:list={['h-6 w-6 rounded-pill bg-white transition-transform', value && 'translate-x-5']}></span>
        </button>
      );

    case 'select':
      return (
        <select class={inputCls} value={value ?? ''} onChange={(e) => onChange((e.currentTarget as HTMLSelectElement).value)}>
          {(field.options || []).map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
      );

    case 'datetime':
      return (
        <input
          type="date"
          class={inputCls}
          value={value ?? ''}
          onInput={(e) => onChange((e.currentTarget as HTMLInputElement).value)}
        />
      );

    case 'image':
      return <ImageField value={value ?? ''} onChange={onChange} />;

    case 'list':
      return <ListField field={field} value={value} onChange={onChange} />;

    case 'object':
      return (
        <div class="space-y-3 rounded-card border-2 border-peach bg-card p-3">
          {(field.fields || []).map((sub) => (
            <label key={sub.name} class="block">
              <span class="mb-1 block text-meta font-medium text-ink-soft">{sub.label}</span>
              <FieldInput
                field={sub}
                value={value?.[sub.name]}
                onChange={(v) => onChange({ ...(value || {}), [sub.name]: v })}
              />
            </label>
          ))}
        </div>
      );

    default:
      return <input class={inputCls} value={value ?? ''} onInput={(e) => onChange((e.currentTarget as HTMLInputElement).value)} />;
  }
}
