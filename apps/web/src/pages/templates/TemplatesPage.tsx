import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import { Shell } from '@/components/ui/shell';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { TemplateCard } from '@/components/templates/TemplateCard';
import { CATEGORIES } from '@flowengine/core';
import { useTemplates } from '@/lib/queries';

const sortOptions = [
  { id: 'popular', label: 'Most downloaded' },
  { id: 'trending', label: 'Trending' },
  { id: 'newest', label: 'Newest' },
];

export function TemplatesPage() {
  const [params, setParams] = useSearchParams();
  const category = params.get('category') ?? '';
  const query = params.get('query') ?? '';
  const sort = (params.get('sort') as string) ?? 'popular';

  const [searchInput, setSearchInput] = useState(query);

  const { data: templates, isLoading } = useTemplates({
    category: category || undefined,
    query: query || undefined,
    sort: sort as 'popular' | 'trending' | 'newest',
  });

  const counts = useMemo(() => {
    const map: Record<string, number> = {};
    return map;
  }, []);

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  return (
    <Shell className="py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Automation Templates</h1>
        <p className="mt-2 text-muted-foreground">
          {templates?.length ?? 0} production-ready AI automations across {CATEGORIES.length} categories.
        </p>
      </div>

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') setParam('query', searchInput);
            }}
            placeholder="Search templates… (e.g. invoice, chatbot, resume)"
            className="pl-9"
          />
        </div>
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-muted-foreground" />
          {sortOptions.map((o) => (
            <button
              key={o.id}
              onClick={() => setParam('sort', o.id)}
              className={`rounded-md border px-3 py-1.5 text-xs transition-colors ${
                sort === o.id ? 'border-primary bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-accent'
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[200px_1fr]">
        <aside className="space-y-1">
          <button
            onClick={() => setParam('category', '')}
            className={`flex w-full items-center justify-between rounded-md px-3 py-1.5 text-sm ${
              !category ? 'bg-accent text-foreground' : 'text-muted-foreground hover:bg-accent/50'
            }`}
          >
            All templates
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setParam('category', c)}
              className={`flex w-full items-center justify-between rounded-md px-3 py-1.5 text-sm ${
                category === c ? 'bg-accent text-foreground' : 'text-muted-foreground hover:bg-accent/50'
              }`}
            >
              <span>{c}</span>
              {counts[c] != null && (
                <span className="text-xs text-muted-foreground">{counts[c]}</span>
              )}
            </button>
          ))}
        </aside>

        <div>
          {isLoading ? (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-52 animate-pulse rounded-xl border bg-card" />
              ))}
            </div>
          ) : templates && templates.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {templates.map((t) => (
                <TemplateCard key={t.id} template={t} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center rounded-xl border border-dashed py-16 text-center">
              <p className="text-muted-foreground">No templates match your filters.</p>
              <Badge
                variant="outline"
                className="mt-4 cursor-pointer"
                onClick={() => {
                  setParam('category', '');
                  setParam('query', '');
                  setSearchInput('');
                }}
              >
                Clear filters
              </Badge>
            </div>
          )}
        </div>
      </div>
    </Shell>
  );
}
