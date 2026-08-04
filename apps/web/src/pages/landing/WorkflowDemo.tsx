import { motion } from 'framer-motion';
import { Shell } from '@/components/ui/shell';
import { Badge } from '@/components/ui/badge';

const steps = [
  { id: 'n1', label: 'Webhook', color: 'bg-sky-500', config: 'POST /webhook/lead' },
  { id: 'n2', label: 'AI', color: 'bg-violet-500', config: 'gpt-4o-mini · compose email' },
  { id: 'n3', label: 'Condition', color: 'bg-emerald-500', config: 'score ≥ 70' },
  { id: 'n4', label: 'Email', color: 'bg-amber-500', config: 'send follow-up' },
  { id: 'n5', label: 'CRM', color: 'bg-cyan-500', config: 'log to HubSpot' },
];

const edges = [
  ['n1', 'n2'],
  ['n2', 'n3'],
  ['n3', 'n4'],
  ['n4', 'n5'],
];

export function WorkflowDemo() {
  return (
    <section className="py-24">
      <Shell>
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight md:text-4xl">A lead follow-up automation, in 30 seconds</h2>
          <p className="mt-4 text-muted-foreground">
            Each template is a real, executable graph — the same one your workflow will run.
          </p>
        </div>

        <div className="rounded-2xl border bg-card p-8">
          <div className="mb-6 flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            <Badge variant="secondary" className="ml-2 font-mono text-xs">
              lead-follow-up.flow
            </Badge>
          </div>

          <div className="flex flex-col items-center justify-between gap-6 lg:flex-row">
            {steps.map((step, i) => {
              const isLast = i === steps.length - 1;
              return (
                <div key={step.id} className="flex flex-1 items-center gap-6">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.15 }}
                    className="w-full"
                  >
                    <div className="rounded-lg border bg-background p-4 transition-colors hover:border-primary/40">
                      <div className="flex items-center gap-2">
                        <span className={`h-2.5 w-2.5 rounded-full ${step.color}`} />
                        <span className="text-sm font-medium">{step.label}</span>
                      </div>
                      <p className="mt-2 font-mono text-xs text-muted-foreground">{step.config}</p>
                    </div>
                  </motion.div>
                  {!isLast && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      whileInView={{ opacity: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.15 + 0.1 }}
                      className="hidden h-px w-6 shrink-0 bg-border lg:block"
                    />
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-8 flex flex-wrap gap-2 border-t pt-6">
            {['OpenAI', 'HubSpot', 'Gmail', 'Webhook', 'Conditional logic'].map((tag) => (
              <Badge key={tag} variant="outline" className="text-xs">
                {tag}
              </Badge>
            ))}
          </div>
        </div>
      </Shell>
    </section>
  );
}
