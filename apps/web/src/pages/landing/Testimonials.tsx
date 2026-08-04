import { motion } from 'framer-motion';
import { Shell } from '@/components/ui/shell';

const testimonials = [
  {
    quote:
      'We replaced a 40-hour-per-week manual lead follow-up process with one flowengine template. Reply rates tripled.',
    name: 'Maya Chen',
    role: 'Head of Growth · SaaScelerate',
    initials: 'MC',
  },
  {
    quote:
      'The resume screening template cut our engineering hiring funnel from days to hours. The community is gold.',
    name: 'Derek Osei',
    role: 'Engineering Manager · Nimbus Labs',
    initials: 'DO',
  },
  {
    quote:
      'I run an automation agency and every client project starts from a flowengine template. It is my entire onboarding.',
    name: 'Sofia Reyes',
    role: 'Founder · AutoPilot Studio',
    initials: 'SR',
  },
];

export function Testimonials() {
  return (
    <section className="py-24">
      <Shell>
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight md:text-4xl">Loved by teams automating their work</h2>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {testimonials.map((t, i) => (
            <motion.figure
              key={t.name}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className="flex h-full flex-col rounded-xl border bg-card p-6"
            >
              <div className="mb-4 flex gap-1 text-amber-400">★★★★★</div>
              <blockquote className="flex-1 text-sm leading-relaxed text-muted-foreground">"{t.quote}"</blockquote>
              <figcaption className="mt-6 flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
                  {t.initials}
                </span>
                <div>
                  <div className="text-sm font-medium">{t.name}</div>
                  <div className="text-xs text-muted-foreground">{t.role}</div>
                </div>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </Shell>
    </section>
  );
}
