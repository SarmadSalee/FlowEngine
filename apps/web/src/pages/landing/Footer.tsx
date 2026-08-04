import { Link } from 'react-router-dom';
import { Github, Twitter, MessageCircle, ArrowRight } from 'lucide-react';
import { Shell } from '@/components/ui/shell';

const columns = [
  {
    title: 'Product',
    links: [
      { label: 'Templates', to: '/templates' },
      { label: 'Builder', to: '/builder' },
      { label: 'Marketplace', to: '/marketplace' },
      { label: 'AI Assistant', to: '/assistant' },
      { label: 'Docs', to: '/docs' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Installation', to: '/docs#installation' },
      { label: 'Contributing', to: '/docs#contributing' },
      { label: 'API Reference', to: '/docs#api' },
      { label: 'Plugin Development', to: '/docs#plugins' },
      { label: 'Roadmap', to: '/docs#roadmap' },
    ],
  },
  {
    title: 'Community',
    links: [
      { label: 'GitHub', to: 'https://github.com/flowengine-ai/flowengine' },
      { label: 'Discord', to: 'https://discord.gg/flowengine' },
      { label: 'X / Twitter', to: 'https://twitter.com/flowengine_ai' },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t bg-card/40">
      <Shell className="py-16">
        <div className="grid gap-10 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <Link to="/" className="flex items-center gap-2 font-semibold">
              <img src="/logo.png" alt="FlowEngine AI" className="h-7 w-7 rounded-md object-contain" />
              FlowEngine AI
            </Link>
            <p className="mt-4 max-w-xs text-sm text-muted-foreground">
              The largest open-source collection of AI automation templates for businesses.
            </p>
            <a
              href="https://github.com/flowengine-ai/flowengine"
              target="_blank"
              rel="noreferrer"
              className="mt-6 inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm hover:bg-accent"
            >
              <Github className="h-4 w-4" /> Star us on GitHub
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </div>
          {columns.map((col) => (
            <div key={col.title}>
              <h4 className="mb-4 text-sm font-semibold">{col.title}</h4>
              <ul className="space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      {...(link.to.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t pt-6 text-sm text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} FlowEngine AI · MIT License</p>
          <div className="flex items-center gap-4">
            <Github className="h-4 w-4" />
            <Twitter className="h-4 w-4" />
            <MessageCircle className="h-4 w-4" />
          </div>
        </div>
      </Shell>
    </footer>
  );
}
