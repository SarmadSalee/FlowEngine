import { motion } from 'framer-motion';
import { Shell } from '@/components/ui/shell';
import { useMeta } from '@/lib/queries';

export function OpenSourceStats() {
  const { data } = useMeta();

  const stats = [
    { label: 'Templates', value: data?.templates ?? 49 },
    { label: 'Community templates', value: '50+', target: false },
    { label: 'Contributors', value: '1', target: false },
    { label: 'AI providers', value: '5', target: false },
  ];

  return (
    <section className="py-16">
      <Shell>
        <div className="relative overflow-hidden rounded-2xl border bg-gradient-to-br from-indigo-950/60 via-card to-fuchsia-950/40 p-12 text-center">
          <div className="absolute inset-0 grid-bg opacity-60" />
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative"
          >
            <h2 className="text-3xl font-bold tracking-tight md:text-4xl">100% open source. Forever.</h2>
            <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
              MIT-licensed, self-hostable, and community-owned. FlowEngine AI will never be paywalled.
            </p>
          </motion.div>
          <div className="relative mt-10 grid grid-cols-2 gap-6 md:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="rounded-xl border bg-card/70 p-6 backdrop-blur">
                <div className="text-3xl font-bold text-gradient">{s.value}</div>
                <div className="mt-1 text-sm text-muted-foreground">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </Shell>
    </section>
  );
}
