import { motion } from 'framer-motion';
import { Zap, Sparkles, Blocks, Store, ShieldCheck, Globe } from 'lucide-react';
import { Shell } from '@/components/ui/shell';

const features = [
  {
    icon: Blocks,
    title: 'Production-ready templates',
    description: 'Every template ships with workflows, prompts, API config, retry strategies, rate limiting, and monitoring.',
  },
  {
    icon: Zap,
    title: 'Visual workflow builder',
    description: 'Drag-and-drop nodes for AI, webhooks, APIs, databases, email, WhatsApp, conditions, and loops. No code required.',
  },
  {
    icon: Sparkles,
    title: 'Natural-language generation',
    description: 'Describe an automation in plain English and flowengine generates the nodes, prompts, and API calls for you.',
  },
  {
    icon: Store,
    title: 'Community marketplace',
    description: 'Publish, star, rate, and download templates from verified creators across every industry.',
  },
  {
    icon: ShieldCheck,
    title: 'Resilient by design',
    description: 'Exponential backoff, retry strategies, dead-letter fallbacks, and structured logs built into every workflow.',
  },
  {
    icon: Globe,
    title: 'Any AI provider',
    description: 'Swap between OpenAI, Anthropic Claude, Google Gemini, DeepSeek, and OpenRouter with a single config change.',
  },
];

export function Features() {
  return (
    <section id="features" className="py-24">
      <Shell>
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight md:text-4xl">Everything you need to ship AI automation</h2>
          <p className="mt-4 text-muted-foreground">
            Built for agencies, SaaS teams, and operations leads who want automation they can actually rely on.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
              className="rounded-xl border bg-card p-6 transition-colors hover:border-primary/40"
            >
              <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <f.icon className="h-5 w-5" />
              </span>
              <h3 className="mb-2 font-semibold">{f.title}</h3>
              <p className="text-sm text-muted-foreground">{f.description}</p>
            </motion.div>
          ))}
        </div>
      </Shell>
    </section>
  );
}
