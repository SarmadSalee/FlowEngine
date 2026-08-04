import { useState } from 'react';
import { Star, Download, TrendingUp, Clock, BadgeCheck, Plus } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Shell } from '@/components/ui/shell';
import { TemplateCard } from '@/components/templates/TemplateCard';
import { useTemplates } from '@/lib/queries';
import { CATEGORIES } from '@flowengine/core';
import { formatNumber } from '@/lib/utils';

const filters = [
  { id: 'trending', label: 'Trending', icon: TrendingUp },
  { id: 'newest', label: 'Newest', icon: Clock },
  { id: 'downloads', label: 'Most downloaded', icon: Download },
];

export function MarketplacePage() {
  const [activeFilter, setActiveFilter] = useState('trending');
  const [category, setCategory] = useState('');
  const { data: templates } = useTemplates({
    category: category || undefined,
    sort: activeFilter === 'trending' ? 'trending' : activeFilter === 'newest' ? 'newest' : 'popular',
  });

  return (
    <Shell className="py-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Community Marketplace</h1>
          <p className="mt-2 text-muted-foreground">
            Templates published and rated by the flowengine community. Star your favorites, download what works.
          </p>
        </div>
        <button className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
          <Plus className="h-4 w-4" /> Publish a template
        </button>
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        {filters.map((f) => (
          <button
            key={f.id}
            onClick={() => setActiveFilter(f.id)}
            className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm transition-colors ${
              activeFilter === f.id ? 'border-primary bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-accent'
            }`}
          >
            <f.icon className="h-3.5 w-3.5" /> {f.label}
          </button>
        ))}
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="ml-auto rounded-md border border-input bg-transparent px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
        >
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {templates && templates.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {templates.map((t) => (
            <div key={t.id} className="relative">
              <TemplateCard template={t} />
              <div className="pointer-events-none absolute right-3 top-3 flex items-center gap-1.5">
                {t.verified && (
                  <span className="flex items-center gap-0.5 rounded-full bg-violet-500/20 px-1.5 py-0.5 text-[10px] text-violet-300">
                    <BadgeCheck className="h-3 w-3" /> Verified
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed py-20 text-center">
          <Star className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />
          <p className="text-muted-foreground">No community items in this view yet.</p>
        </div>
      )}

      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        {[
          { icon: Star, title: 'Ratings', text: 'Community-rated templates with verified creators.' },
          { icon: Download, title: 'Downloads', text: 'Install production-ready workflows in one click.' },
          { icon: BadgeCheck, title: 'Verified creators', text: 'Trusted authors with a verification badge.' },
        ].map((f) => (
          <Card key={f.title}>
            <CardContent className="flex items-start gap-3 p-5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <f.icon className="h-4 w-4" />
              </span>
              <div>
                <h3 className="text-sm font-semibold">{f.title}</h3>
                <p className="mt-1 text-xs text-muted-foreground">{f.text}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </Shell>
  );
}
