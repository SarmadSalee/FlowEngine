import { motion } from 'framer-motion';
import { Shell } from '@/components/ui/shell';
import { Badge } from '@/components/ui/badge';

const plans = [
  {
    name: 'Community',
    price: '$0',
    cadence: 'forever',
    description: 'For individuals and side projects.',
    features: ['All open-source templates', 'Visual workflow builder', 'Self-hosted (Docker)', 'Community support'],
    highlight: false,
  },
  {
    name: 'Pro',
    price: '$49',
    cadence: '/month',
    description: 'For freelancers and small agencies.',
    features: [
      'Managed hosting',
      'Priority support',
      'Custom node plugins',
      'AI workflow generation',
      'Usage analytics',
    ],
    highlight: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    cadence: '',
    description: 'For companies automating at scale.',
    features: [
      'SSO / SAML',
      'SLA-backed uptime',
      'Dedicated AI gateway',
      'Custom automation development',
      'Training & onboarding',
    ],
    highlight: false,
  },
];

export function Pricing() {
  return (
    <section id="pricing" className="py-24">
      <Shell>
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight md:text-4xl">Simple pricing</h2>
          <p className="mt-4 text-muted-foreground">
            The software is free and open source. Pay only for hosting and hands-on help.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {plans.map((plan, i) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className={
                plan.highlight
                  ? 'relative flex flex-col rounded-2xl border border-primary/50 bg-gradient-to-b from-primary/10 to-card p-8'
                  : 'relative flex flex-col rounded-2xl border bg-card p-8'
              }
            >
              {plan.highlight && (
                <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">Most popular</Badge>
              )}
              <h3 className="text-lg font-semibold">{plan.name}</h3>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-4xl font-bold">{plan.price}</span>
                <span className="text-sm text-muted-foreground">{plan.cadence}</span>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{plan.description}</p>
              <ul className="mt-6 flex-1 space-y-2.5">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm">
                    <span className="mt-0.5 text-primary">✓</span>
                    {f}
                  </li>
                ))}
              </ul>
              <button
                className={
                  plan.highlight
                    ? 'mt-8 rounded-md bg-primary py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90'
                    : 'mt-8 rounded-md border py-2 text-sm font-medium hover:bg-accent'
                }
              >
                {plan.name === 'Community' ? 'Self-host free' : 'Contact us'}
              </button>
            </motion.div>
          ))}
        </div>
      </Shell>
    </section>
  );
}
