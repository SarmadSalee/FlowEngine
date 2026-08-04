import { Link } from 'react-router-dom';
import { Shell } from '@/components/ui/shell';
import { TemplateCard } from '@/components/templates/TemplateCard';
import { usePopularTemplates } from '@/lib/queries';

export function PopularTemplates() {
  const { data: templates, isLoading } = usePopularTemplates();

  return (
    <section className="py-24">
      <Shell>
        <div className="mb-10 flex items-end justify-between">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Popular templates</h2>
            <p className="mt-3 text-muted-foreground">The workflows teams are installing the most.</p>
          </div>
          <Link to="/templates" className="hidden text-sm text-primary hover:underline sm:block">
            Browse all →
          </Link>
        </div>

        {isLoading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-48 animate-pulse rounded-xl border bg-card" />
            ))}
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {templates?.slice(0, 8).map((t) => (
              <TemplateCard key={t.id} template={t} />
            ))}
          </div>
        )}
      </Shell>
    </section>
  );
}
