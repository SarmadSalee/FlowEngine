import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Activity,
  CheckCircle2,
  XCircle,
  Zap,
  Clock,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Shell } from '@/components/ui/shell';
import { TemplateCard } from '@/components/templates/TemplateCard';
import { usePopularTemplates, useUsage, useExecutions, useWorkflows, useGenerateWorkflow } from '@/lib/queries';
import { timeAgo } from '@/lib/utils';
import { useState } from 'react';

const statusStyles: Record<string, string> = {
  completed: 'bg-success/15 text-success',
  failed: 'bg-destructive/15 text-destructive',
  running: 'bg-sky-500/15 text-sky-300',
  queued: 'bg-warning/15 text-warning',
};

export function DashboardPage() {
  const { data: templates } = usePopularTemplates();
  const { data: usage } = useUsage();
  const { data: executions } = useExecutions();
  const { data: workflows } = useWorkflows();
  const generate = useGenerateWorkflow();
  const [prompt, setPrompt] = useState('');

  const stats = [
    { label: 'Total executions', value: usage?.executions ?? 0, icon: Activity, color: 'text-sky-400' },
    { label: 'Successful', value: usage?.successful ?? 0, icon: CheckCircle2, color: 'text-emerald-400' },
    { label: 'Failed', value: usage?.failed ?? 0, icon: XCircle, color: 'text-rose-400' },
    { label: 'Tokens used', value: usage?.tokensUsed ?? 0, icon: Zap, color: 'text-violet-400' },
  ];

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    generate.mutate(prompt, {
      onSuccess: () => setPrompt(''),
    });
  };

  return (
    <Shell className="py-8">
      {/* AI generate banner */}
      <Card className="mb-8 overflow-hidden border-primary/30 bg-gradient-to-r from-indigo-950/50 via-card to-fuchsia-950/50">
        <CardContent className="p-6">
          <div className="mb-3 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            <h2 className="font-semibold">Generate an automation with AI</h2>
          </div>
          <form onSubmit={handleGenerate} className="flex flex-col gap-3 sm:flex-row">
            <input
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder='e.g. "Automatically reply to customer emails and save leads into HubSpot"'
              className="flex-1 rounded-md border border-input bg-background/60 px-4 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
            />
            <button
              type="submit"
              disabled={generate.isPending}
              className="rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
            >
              {generate.isPending ? 'Generating…' : 'Generate'}
            </button>
          </form>
          {generate.data && (
            <div className="mt-4 rounded-md border bg-background/60 p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="font-medium text-emerald-400">✓ Generated "{generate.data.name}"</div>
                  <div className="mt-1 text-sm text-muted-foreground">
                    {generate.data.workflow.nodes.length} nodes · {generate.data.workflow.edges.length} connections
                  </div>
                </div>
                <Link
                  to={`/builder/${generate.data.workflow.id}`}
                  className="inline-flex shrink-0 items-center gap-1 rounded-md border px-3 py-1.5 text-sm hover:bg-accent"
                >
                  Open in builder <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <Card>
              <CardContent className="flex items-center gap-4 p-5">
                <span className={`flex h-10 w-10 items-center justify-center rounded-lg bg-secondary ${s.color}`}>
                  <s.icon className="h-5 w-5" />
                </span>
                <div>
                  <div className="text-2xl font-bold">{s.value.toLocaleString()}</div>
                  <div className="text-xs text-muted-foreground">{s.label}</div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Recent automations */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <CardTitle>Recent automations</CardTitle>
              <Link to="/templates" className="text-sm text-primary hover:underline">
                View all
              </Link>
            </CardHeader>
            <CardContent>
              {executions && executions.length > 0 ? (
                <div className="divide-y">
                  {executions.slice(0, 6).map((exec) => (
                    <div key={exec.id} className="flex items-center justify-between gap-4 py-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <Clock className="h-4 w-4 shrink-0 text-muted-foreground" />
                        <div className="min-w-0">
                          <div className="truncate text-sm font-medium">
                            {exec.workflowId === 'wf-blog-generator' ? 'Blog Generator' : `Workflow ${exec.workflowId.slice(0, 8)}`}
                          </div>
                          <div className="text-xs text-muted-foreground">{timeAgo(exec.startedAt)}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        {exec.durationMs != null && (
                          <span className="text-xs text-muted-foreground">{exec.durationMs}ms</span>
                        )}
                        <Badge className={statusStyles[exec.status]}>{exec.status}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  No executions yet. Run a template to see history here.
                </p>
              )}
            </CardContent>
          </Card>

          {/* Popular templates */}
          <div className="mt-8">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Popular templates</h2>
              <Link to="/templates" className="text-sm text-primary hover:underline">
                Browse all
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {templates?.slice(0, 4).map((t) => (
                <TemplateCard key={t.id} template={t} />
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">My workflows</CardTitle>
            </CardHeader>
            <CardContent>
              {workflows && workflows.length > 0 ? (
                <div className="space-y-2">
                  {workflows.slice(0, 5).map((wf) => (
                    <Link
                      key={wf.id}
                      to={`/builder/${wf.id}`}
                      className="flex items-center justify-between rounded-md border px-3 py-2 text-sm hover:border-primary/40"
                    >
                      <span className="truncate">{wf.name}</span>
                      <Badge variant="secondary">{wf.trigger?.active ? 'Active' : 'Paused'}</Badge>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="py-4 text-sm text-muted-foreground">
                  No workflows yet.{' '}
                  <Link to="/builder" className="text-primary hover:underline">
                    Create one →
                  </Link>
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Need help automating?</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Ask the AI assistant to find the right template or design a workflow for you.
              </p>
              <Link
                to="/assistant"
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-md bg-primary py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
              >
                <Sparkles className="h-4 w-4" /> Open AI Assistant
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </Shell>
  );
}
