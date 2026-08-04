import { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { Shell } from '@/components/ui/shell';

const faqs = [
  {
    q: 'Is FlowEngine AI really free?',
    a: 'Yes. The entire project is MIT-licensed and self-hostable with Docker. Revenue comes from optional managed hosting, consulting, custom automation development, and enterprise support.',
  },
  {
    q: 'What AI providers can I use?',
    a: 'OpenAI, Anthropic Claude, Google Gemini, DeepSeek, and OpenRouter are supported out of the box. Bring your own API keys — nothing is locked in.',
  },
  {
    q: 'Do I need to write code?',
    a: 'No. The visual builder is drag-and-drop, and the AI assistant can generate complete workflows from a sentence. Developers can still use the SDK, CLI, REST API, and custom node plugins.',
  },
  {
    q: 'Can my team contribute templates?',
    a: 'Absolutely. Templates are plain JSON/TypeScript definitions. Fork the repo, add a template, and open a PR. Verified creators get a badge in the marketplace.',
  },
  {
    q: 'Where does my data go?',
    a: 'Self-hosted means your data stays with you. In managed hosting, execution data is stored in your isolated Supabase project. We never train models on your data.',
  },
];

export function FAQ() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="py-24">
      <Shell size="md">
        <div className="mb-14 text-center">
          <h2 className="text-3xl font-bold tracking-tight md:text-4xl">Frequently asked questions</h2>
        </div>
        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <motion.div
              key={faq.q}
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="overflow-hidden rounded-xl border bg-card"
            >
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="flex w-full items-center justify-between px-6 py-4 text-left"
              >
                <span className="font-medium">{faq.q}</span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${open === i ? 'rotate-180' : ''}`}
                />
              </button>
              {open === i && (
                <div className="border-t px-6 py-4 text-sm text-muted-foreground">{faq.a}</div>
              )}
            </motion.div>
          ))}
        </div>
      </Shell>
    </section>
  );
}
