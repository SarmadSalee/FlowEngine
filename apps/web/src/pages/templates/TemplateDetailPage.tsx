import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Star,
  Download,
  Clock,
  ArrowLeft,
  Sparkles,
  Play,
  Check,
  RefreshCw,
  Timer,
  Gauge,
  Monitor,
  Webhook,
  Boxes,
  Terminal,
  BadgeCheck,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Shell } from '@/components/ui/shell';
import { Separator } from '@/components/ui/separator';
import { useTemplate, useRunTemplate } from '@/lib/queries';
import { formatNumber } from '@/lib/utils';
import { getCategoryIcon } from '@/lib/categories';
import type { AutomationTemplate } from '@flowengine/core';

function StatRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between rounded-lg border px-4 py-3">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-medium">{value}</span>
    </div>
  );
}

function Section({ icon: Icon, title, children }: { icon: typeof Star; title: string; children: React.ReactNode }) {
  return (
    <Card>
      <CardHeader className="flex-row items-center gap-2 space-y-0">
        <Icon className="h-4 w-4 text-primary" />
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">{children}</CardContent>
    </Card>
  );
}

function JsonBlock({ data }: { data: unknown }) {
  return (
    <pre className="overflow-x-auto rounded-lg bg-secondary p-4 font-mono text-xs leading-relaxed text-foreground/80">
      {JSON.stringify(data, null, 2)}
    </pre>
  );
}

export function TemplateDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: template, isLoading } = useTemplate(slug);
  const runMutation = useRunTemplate(slug ?? '');
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [result, setResult] = useState<Awaited<ReturnType<typeof runMutation.mutateAsync>> | null>(null);

  if (isLoading) {
    return (
      <Shell className="py-12">
        <div className="h-96 animate-pulse rounded-xl border bg-card" />
      </Shell>
    );
  }

  if (!template) {
    return (
      <Shell className="py-24 text-center">
        <h1 className="text-2xl font-semibold">Template not found</h1>
        <Link to="/templates" className="mt-4 inline-block text-primary hover:underline">
          ← Back to templates
        </Link>
      </Shell>
    );
  }

  const Icon = getCategoryIcon(template.category);

  const handleRun = async () => {
    const payload: Record<string, unknown> = {};
    for (const input of template.inputs) {
      const value = inputs[input.key];
      if (value !== undefined && value !== '') {
        if (input.type === 'number') payload[input.key] = Number(value);
        else if (input.type === 'boolean') payload[input.key] = value === 'true';
        else if (input.type === 'array') {
          try {
            payload[input.key] = JSON.parse(value);
          } catch {
            payload[input.key] = value.split(',');
          }
        } else if (input.type === 'object') {
          try {
            payload[input.key] = JSON.parse(value);
          } catch {
            payload[input.key] = value;
          }
        } else payload[input.key] = value;
      }
    }
    try {
      const r = await runMutation.mutateAsync(payload);
      setResult(r);
    } catch {
      /* error shown via mutation */
    }
  };

  return (
    <Shell className="py-8">
      <Link to="/templates" className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> All templates
      </Link>

      <div className="grid gap-8 lg:grid-cols-[2fr_1fr]">
        {/* Main column */}
        <div className="space-y-6">
          <Card>
            <CardContent className="p-6">
              <div className="mb-4 flex flex-wrap items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="h-6 w-6" />
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-2xl font-bold">{template.name}</h1>
                    {template.verified && (
                      <Badge variant="violet" className="gap-1">
                        <BadgeCheck className="h-3 w-3" /> Verified
                      </Badge>
                    )}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                    <Badge variant="secondary">{template.difficulty}</Badge>
                    <Badge variant="outline">{template.category}</Badge>
                    {template.tags?.map((t) => (
                      <Badge key={t} variant="outline" className="text-xs">#{t}</Badge>
                    ))}
                  </div>
                </div>
              </div>
              <p className="text-muted-foreground">{template.longDescription ?? template.description}</p>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <StatRow label="Time saved" value={template.timeSaved} />
                <StatRow label="Estimated ROI" value={template.estimatedRoi} />
                <StatRow label="Recommended model" value={template.requiredModel} />
                <StatRow label="Webhook support" value={template.webhookSupport ? 'Yes' : 'No'} />
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {template.requiredApis.map((api) => (
                  <Badge key={api} variant="secondary">{api}</Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          <Section icon={Boxes} title="Workflow diagram">
            <div className="space-y-2">
              {template.diagram?.map((step, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                    {i + 1}
                  </span>
                  <span className="text-sm">{step}</span>
                  {i < (template.diagram?.length ?? 0) - 1 && (
                    <span className="h-3 w-px shrink-0 bg-border" />
                  )}
                </div>
              ))}
            </div>
          </Section>

          <Section icon={Sparkles} title="Example prompt">
            <p className="rounded-lg bg-secondary/60 p-4 font-mono text-sm leading-relaxed">{template.prompt}</p>
          </Section>

          <Section icon={Terminal} title="Inputs & outputs">
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Inputs</h4>
                <div className="space-y-2">
                  {template.inputs.map((input) => (
                    <div key={input.key} className="rounded-md border px-3 py-2 text-sm">
                      <span className="font-mono">{input.key}</span>{' '}
                      <span className="text-xs text-muted-foreground">({input.type})</span>
                      {input.required && <span className="ml-1 text-xs text-rose-400">required</span>}
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Outputs</h4>
                <div className="space-y-2">
                  {template.outputs.map((output) => (
                    <div key={output.key} className="rounded-md border px-3 py-2 text-sm">
                      <span className="font-mono">{output.key}</span>{' '}
                      <span className="text-xs text-muted-foreground">({output.type})</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Section>

          <Section icon={Terminal} title="JSON configuration">
            <JsonBlock data={template.jsonConfig} />
          </Section>

          <Section icon={Webhook} title="API endpoints">
            <div className="space-y-2">
              {template.apiEndpoints.map((ep) => (
                <code key={ep} className="block rounded-md bg-secondary px-3 py-2 font-mono text-xs">
                  {ep}
                </code>
              ))}
            </div>
          </Section>

          <Section icon={RefreshCw} title="Error handling & retry strategy">
            <div className="grid gap-3 sm:grid-cols-3">
              <StatRow label="Retries" value={String(template.errorHandling.retries)} />
              <StatRow label="Backoff" value={template.errorHandling.backoff} />
              <StatRow label="Max attempts" value={String(template.retryStrategy.maxAttempts)} />
              <StatRow label="Initial delay" value={`${template.retryStrategy.initialDelayMs}ms`} />
              <StatRow label="Max delay" value={`${template.retryStrategy.maxDelayMs}ms`} />
              <StatRow label="Fallback" value={template.errorHandling.fallback ?? 'none'} />
            </div>
          </Section>

          <Section icon={Gauge} title="Rate limiting">
            <div className="grid gap-3 sm:grid-cols-2">
              <StatRow label="Per minute" value={String(template.rateLimiting.perMinute)} />
              <StatRow label="Strategy" value={template.rateLimiting.strategy} />
            </div>
          </Section>

          <Section icon={Monitor} title="Monitoring">
            <div className="flex flex-wrap gap-2">
              <Badge variant={template.monitoring.alerts ? 'success' : 'secondary'}>
                Alerts: {template.monitoring.alerts ? 'enabled' : 'disabled'}
              </Badge>
              <Badge variant="secondary">Logs: {template.monitoring.logs ? 'enabled' : 'disabled'}</Badge>
              {template.monitoring.metrics.map((m) => (
                <Badge key={m} variant="outline">{m}</Badge>
              ))}
            </div>
          </Section>
        </div>

        {/* Sidebar */}
        <div className="space-y-6 lg:sticky lg:top-20 lg:self-start">
          <Card>
            <CardContent className="p-5">
              <div className="mb-4 flex items-center justify-between">
                <span className="flex items-center gap-1">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" /> {formatNumber(template.stars)}
                </span>
                <span className="flex items-center gap-1 text-muted-foreground">
                  <Download className="h-4 w-4" /> {formatNumber(template.downloads)}
                </span>
                <span className="flex items-center gap-1 text-muted-foreground">
                  <Clock className="h-4 w-4" /> {template.timeSaved}
                </span>
              </div>

              <Button
                onClick={handleRun}
                disabled={runMutation.isPending}
                className="w-full"
              >
                <Play className="h-4 w-4" />
                {runMutation.isPending ? 'Running…' : 'Run this automation'}
              </Button>

              <div className="mt-4 space-y-3">
                {template.inputs.map((input) => (
                  <div key={input.key}>
                    <label className="mb-1 block text-xs font-medium text-muted-foreground">
                      {input.label} {input.required && <span className="text-rose-400">*</span>}
                    </label>
                    {input.type === 'string' || input.type === 'number' ? (
                      <input
                        type={input.type === 'number' ? 'number' : 'text'}
                        value={inputs[input.key] ?? ''}
                        onChange={(e) => setInputs((p) => ({ ...p, [input.key]: e.target.value }))}
                        className="w-full rounded-md border border-input bg-transparent px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
                        placeholder={input.label}
                      />
                    ) : (
                      <textarea
                        value={inputs[input.key] ?? ''}
                        onChange={(e) => setInputs((p) => ({ ...p, [input.key]: e.target.value }))}
                        className="min-h-[60px] w-full rounded-md border border-input bg-transparent px-3 py-1.5 font-mono text-xs focus:outline-none focus:ring-1 focus:ring-ring"
                        placeholder={input.type === 'array' ? '["item1","item2"]' : '{}'}
                      />
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {runMutation.error && (
            <Card className="border-destructive/40">
              <CardContent className="p-4 text-sm text-destructive">
                <p className="font-medium">Execution failed</p>
                <p className="mt-1 text-xs">{(runMutation.error as Error).message}</p>
              </CardContent>
            </Card>
          )}

          {result && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm">
                  {result.status === 'completed' ? (
                    <Check className="h-4 w-4 text-success" />
                  ) : (
                    <RefreshCw className="h-4 w-4 text-destructive" />
                  )}
                  Execution {result.status}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Timer className="h-3.5 w-3.5" /> {result.durationMs}ms
                </div>
                <div className="max-h-64 space-y-2 overflow-y-auto">
                  {Object.entries(result.nodeResults).map(([id, nodeResult]) => (
                    <div key={id} className="rounded-md border px-3 py-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-mono">Node {id}</span>
                        <Badge variant={nodeResult.status === 'success' ? 'success' : 'destructive'}>
                          {nodeResult.status}
                        </Badge>
                      </div>
                      {nodeResult.output !== undefined && (
                        <pre className="mt-2 overflow-x-auto font-mono text-[10px] text-muted-foreground">
                          {typeof nodeResult.output === 'string'
                            ? nodeResult.output.slice(0, 300)
                            : JSON.stringify(nodeResult.output).slice(0, 300)}
                        </pre>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Configuration parameters</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {template.parameters.map((p) => (
                <div key={p.key} className="rounded-md border px-3 py-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs">{p.key}</span>
                    {p.required && <span className="text-[10px] text-rose-400">required</span>}
                  </div>
                  <div className="mt-0.5 text-xs text-muted-foreground">{p.label}</div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Separator />

          <div className="rounded-lg border bg-card/50 p-4 text-center text-xs text-muted-foreground">
            Own the implementation? {' '}
            <a href="https://github.com/flowengine-ai/flowengine" target="_blank" rel="noreferrer" className="text-primary hover:underline">
              View source
            </a>{' '}
            or{' '}
            <Link to="/marketplace" className="text-primary hover:underline">submit improvements</Link>.
          </div>
        </div>
      </div>
    </Shell>
  );
}
