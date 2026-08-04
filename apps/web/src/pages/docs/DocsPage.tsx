import { useState } from 'react';
import { BookOpen, Terminal, Rocket, Puzzle, GitBranch, Gauge } from 'lucide-react';
import { Shell } from '@/components/ui/shell';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

const docs = [
  {
    id: 'installation',
    icon: Rocket,
    title: 'Installation',
    content: [
      ['Prerequisites', 'Node.js 20+, pnpm 9+, PostgreSQL 16, Docker (optional).'],
      ['1. Clone', 'git clone https://github.com/flowengine-ai/flowengine.git && cd flowengine'],
      ['2. Install', 'pnpm install'],
      ['3. Configure', 'cp .env.example .env  # add your DATABASE_URL and AI API keys'],
      ['4. Database', 'pnpm db:push && pnpm db:seed'],
      ['5. Run', 'pnpm dev  # web on :5173, API on :4000'],
    ],
  },
  {
    id: 'docker',
    icon: Rocket,
    title: 'Docker Setup',
    content: [
      ['One command', 'docker compose up -d'],
      ['Services', 'web (5173), api (4000), postgres (5432)'],
      ['Env', 'Set DATABASE_URL and AI keys in docker-compose.yml or .env'],
      ['Prod build', 'docker compose -f docker-compose.prod.yml up -d --build'],
    ],
  },
  {
    id: 'api',
    icon: Terminal,
    title: 'API Reference',
    content: [
      ['Base URL', 'http://localhost:4000/api/v1'],
      ['GET /templates', 'List templates (filters: category, industry, query, sort)'],
      ['GET /templates/:slug', 'Fetch one template with the full contract'],
      ['POST /templates/:slug/run', 'Execute a template with a JSON payload'],
      ['POST /templates/:slug/webhook', 'Trigger a webhook-based template'],
      ['GET/POST /workflows', 'CRUD for custom workflows'],
      ['POST /workflows/:id/run', 'Run a custom workflow'],
      ['GET /executions', 'Execution history'],
      ['POST /ai/generate-workflow', 'Generate a workflow from natural language'],
      ['POST /assistant', 'Search-and-answer assistant'],
      ['GET /usage', 'Aggregated usage stats'],
    ],
  },
  {
    id: 'plugins',
    icon: Puzzle,
    title: 'Plugin Development',
    content: [
      ['Concept', 'Plugins register custom node types and executors with the engine.'],
      ['Register', 'createPluginManager({ registerNode, registerExecutor, env })'],
      ['Node def', 'A NodeDefinition declares fields shown in the builder palette.'],
      ['Executor', 'A NodeExecutor implements execute(ctx) returning node output.'],
      ['Example', 'See packages/core/src/engine/plugins.ts and the docs in /docs/plugins.md'],
    ],
  },
  {
    id: 'nodes',
    icon: GitBranch,
    title: 'Custom Node Guide',
    content: [
      ['Node types', 'trigger, scheduler, webhook, ai, apiRequest, database, email, whatsapp, delay, condition, loop, transformData, function, variables'],
      ['Config', 'Each node stores JSON config resolved against {{ input.x }} and {{ node.n.y }} refs.'],
      ['Validation', 'validateWorkflow() catches missing URLs, unknown edges, and empty graphs.'],
      ['Engine', 'createEngine() runs nodes in topological order with retries and structured logs.'],
    ],
  },
  {
    id: 'roadmap',
    icon: Gauge,
    title: 'Roadmap',
    content: [
      ['Q1 2026', 'Core engine, template catalog, marketplace, visual builder.'],
      ['Q2 2026', 'AI agents, MCP integrations, voice agents, multi-agent workflows.'],
      ['Q3 2026', 'Browser automation, RPA, computer vision, document AI.'],
      ['Q4 2026', 'Enterprise edition: SSO, managed hosting, dedicated AI gateway.'],
      ['Community', 'Slack/Telegram/Discord agents, WhatsApp bots, and 100+ templates.'],
    ],
  },
];

export function DocsPage() {
  const [active, setActive] = useState('installation');
  const doc = docs.find((d) => d.id === active)!;

  return (
    <Shell className="py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Documentation</h1>
        <p className="mt-2 text-muted-foreground">
          Everything you need to install, extend, and deploy FlowEngine AI.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        <nav className="space-y-1">
          {docs.map((d) => (
            <button
              key={d.id}
              onClick={() => setActive(d.id)}
              className={cn(
                'flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm transition-colors',
                active === d.id
                  ? 'bg-accent text-foreground'
                  : 'text-muted-foreground hover:bg-accent/50',
              )}
            >
              <d.icon className="h-4 w-4" />
              {d.title}
            </button>
          ))}
        </nav>

        <Card>
          <CardContent className="p-6">
            <div className="mb-6 flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <doc.icon className="h-5 w-5" />
              </span>
              <h2 className="text-2xl font-bold">{doc.title}</h2>
            </div>
            <div className="space-y-4">
              {doc.content.map(([k, v], i) => (
                <div key={k} className="rounded-lg border bg-secondary/40 px-4 py-3">
                  <div className="text-sm font-semibold text-primary">{k}</div>
                  <div className="mt-1 break-words font-mono text-xs leading-relaxed text-muted-foreground">{v}</div>
                </div>
              ))}
            </div>
            <div className="mt-8 flex items-center gap-2 rounded-lg border border-primary/30 bg-primary/5 px-4 py-3 text-sm">
              <BookOpen className="h-4 w-4 shrink-0 text-primary" />
              Full docs live in <code className="font-mono">/docs</code> — see README for the contributing guide.
            </div>
          </CardContent>
        </Card>
      </div>
    </Shell>
  );
}
