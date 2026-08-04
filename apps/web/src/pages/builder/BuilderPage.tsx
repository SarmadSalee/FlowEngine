import { useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Plus,
  Trash2,
  Save,
  Play,
  Sparkles,
  X,
  ChevronRight,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Shell } from '@/components/ui/shell';
import {
  NODE_DEFINITIONS,
  NODE_CATEGORIES,
  type WorkflowNode,
  type WorkflowEdge,
  type NodeType,
} from '@flowengine/core';
import { cn } from '@/lib/utils';

type UiNode = WorkflowNode & { configEditable: Record<string, string> };

let uid = 1000;
const nextId = (prefix: string) => `${prefix}${uid++}`;

export function BuilderPage() {
  const { id } = useParams<{ id: string }>();
  const [nodes, setNodes] = useState<UiNode[]>([]);
  const [edges, setEdges] = useState<WorkflowEdge[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [connected, setConnected] = useState<string | null>(null);
  const [name, setName] = useState('My Automation');
  const [generating, setGenerating] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');

  const selectedNode = nodes.find((n) => n.id === selected);

  const categoryGroups = useMemo(
    () =>
      NODE_CATEGORIES.map((cat) => ({
        ...cat,
        nodes: NODE_DEFINITIONS.filter((d) => d.category === cat.id),
      })),
    [],
  );

  const addNode = (type: NodeType, x: number, y: number) => {
    const definition = NODE_DEFINITIONS.find((d) => d.type === type);
    const id = nextId('n');
    const defaults: Record<string, string> = {};
    for (const field of definition?.fields ?? []) {
      if (field.default !== undefined) defaults[field.key] = String(field.default);
    }
    const node: UiNode = {
      id,
      type,
      name: definition?.label ?? type,
      position: { x, y },
      config: {},
      configEditable: defaults,
      inputs: [],
      outputs: [],
    };
    setNodes((prev) => [...prev, node]);
    setSelected(id);
  };

  const updateNodeConfig = (nodeId: string, key: string, value: string) => {
    setNodes((prev) =>
      prev.map((n) => {
        if (n.id !== nodeId) return n;
        const configEditable = { ...n.configEditable, [key]: value };
        const config = { ...n.config, [key]: parseConfigValue(value) };
        return { ...n, configEditable, config };
      }),
    );
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).dataset.canvas === 'true') {
      setSelected(null);
      setConnected(null);
    }
  };

  const tryConnect = (nodeId: string) => {
    if (!connected) {
      setConnected(nodeId);
    } else if (connected !== nodeId) {
      setEdges((prev) => [
        ...prev,
        { id: nextId('e'), source: connected, sourcePort: 'out', target: nodeId, targetPort: 'in' },
      ]);
      setConnected(null);
    } else {
      setConnected(null);
    }
  };

  const handleGenerate = () => {
    if (!aiPrompt.trim()) return;
    setGenerating(true);
    // Simulated AI generation — in production this calls /api/v1/ai/generate-workflow
    setTimeout(() => {
      const newNodes: UiNode[] = [
        {
          id: nextId('n'), type: 'trigger', name: 'Trigger', position: { x: 60, y: 160 }, config: {}, configEditable: {}, inputs: [], outputs: [],
        },
        {
          id: nextId('n'), type: 'ai', name: 'AI Reply', position: { x: 340, y: 160 },
          config: { provider: 'openai', model: 'gpt-4o-mini', prompt: aiPrompt },
          configEditable: { provider: 'openai', model: 'gpt-4o-mini', prompt: aiPrompt },
          inputs: [], outputs: [],
        },
        {
          id: nextId('n'), type: 'email', name: 'Send Email', position: { x: 620, y: 160 },
          config: { to: '{{ input.email }}', subject: 'Reply', body: '{{ node.n2.text }}' },
          configEditable: { to: '{{ input.email }}', subject: 'Reply' },
          inputs: [], outputs: [],
        },
      ];
      const newEdges: WorkflowEdge[] = [
        { id: nextId('e'), source: newNodes[0].id, sourcePort: 'out', target: newNodes[1].id, targetPort: 'in' },
        { id: nextId('e'), source: newNodes[1].id, sourcePort: 'out', target: newNodes[2].id, targetPort: 'in' },
      ];
      setNodes(newNodes);
      setEdges(newEdges);
      setGenerating(false);
    }, 900);
  };

  return (
    <Shell size="full" className="py-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Link to="/dashboard" className="hover:text-foreground">Dashboard</Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-foreground">{id ? 'Editing workflow' : 'New workflow'}</span>
          </div>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 bg-transparent text-2xl font-bold outline-none focus:border-b focus:border-primary"
          />
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Save className="h-4 w-4" /> Save
          </Button>
          <Button size="sm" variant="gradient">
            <Play className="h-4 w-4" /> Run
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-[220px_1fr_300px] gap-4 lg:grid-cols-[240px_1fr_320px]">
        {/* Node palette */}
        <Card className="hidden max-h-[calc(100vh-160px)] overflow-y-auto md:block">
          <CardContent className="p-3">
            <div className="mb-3 flex items-center gap-2 rounded-lg border bg-primary/10 px-3 py-2 text-sm font-medium text-primary">
              <Sparkles className="h-4 w-4" />
              AI builder
            </div>
            <textarea
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder="Describe your automation…"
              className="mb-2 w-full rounded-md border border-input bg-transparent px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-ring"
              rows={3}
            />
            <Button size="sm" className="w-full" onClick={handleGenerate} disabled={generating}>
              {generating ? 'Generating…' : 'Generate workflow'}
            </Button>
            <div className="my-3 h-px bg-border" />
            {categoryGroups.map((group) => (
              <div key={group.id} className="mb-4">
                <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {group.label}
                </h4>
                <div className="space-y-1.5">
                  {group.nodes.map((def) => (
                    <button
                      key={def.type}
                      onDoubleClick={() => addNode(def.type, 200 + Math.random() * 300, 150 + Math.random() * 200)}
                      className="flex w-full items-center gap-2 rounded-md border px-3 py-2 text-left text-sm transition-colors hover:border-primary/50 hover:bg-accent"
                      title={def.description}
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: NODE_CATEGORIES.find((c) => c.id === def.category)?.color }}
                      />
                      {def.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <p className="mt-2 text-center text-[11px] text-muted-foreground">
              Double-click a node to add it to the canvas.
            </p>
          </CardContent>
        </Card>

        {/* Canvas */}
        <Card className="overflow-hidden">
          <CardContent className="grid-bg relative h-[calc(100vh-160px)] p-0">
            <div
              data-canvas="true"
              onClick={handleCanvasClick}
              className="absolute inset-0"
            >
              {/* Edges */}
              <svg className="pointer-events-none absolute inset-0 h-full w-full">
                {edges.map((edge) => {
                  const source = nodes.find((n) => n.id === edge.source);
                  const target = nodes.find((n) => n.id === edge.target);
                  if (!source || !target) return null;
                  const x1 = source.position.x + 140;
                  const y1 = source.position.y + 24;
                  const x2 = target.position.x;
                  const y2 = target.position.y + 24;
                  const midX = (x1 + x2) / 2;
                  return (
                    <path
                      key={edge.id}
                      d={`M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`}
                      fill="none"
                      stroke="#6d5dfc"
                      strokeWidth="2"
                      strokeDasharray="6 4"
                    />
                  );
                })}
              </svg>

              {nodes.map((node) => {
                const def = NODE_DEFINITIONS.find((d) => d.type === node.type);
                const cat = NODE_CATEGORIES.find((c) => c.id === def?.category);
                const color = cat?.color ?? '#6d5dfc';
                const isSelected = selected === node.id;
                const isConnecting = connected === node.id;
                return (
                  <div
                    key={node.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelected(node.id);
                    }}
                    className={cn(
                      'absolute w-[140px] cursor-grab rounded-lg border bg-card p-3 shadow-sm transition-shadow',
                      isSelected && 'ring-2 ring-primary',
                      isConnecting && 'ring-2 ring-dashed ring-emerald-400',
                    )}
                    style={{ left: node.position.x, top: node.position.y }}
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
                      <span className="truncate text-xs font-medium">{def?.label ?? node.type}</span>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          tryConnect(node.id);
                        }}
                        title={connected ? 'Connect to this node' : 'Start connection'}
                        className={cn(
                          'rounded border px-1.5 py-0.5 text-[10px] transition-colors',
                          isConnecting ? 'border-emerald-400 text-emerald-400' : 'border-border text-muted-foreground hover:border-primary',
                        )}
                      >
                        {isConnecting ? 'Target' : 'Connect'}
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setNodes((prev) => prev.filter((n) => n.id !== node.id));
                          setEdges((prev) =>
                            prev.filter((ed) => ed.source !== node.id && ed.target !== node.id),
                          );
                          if (selected === node.id) setSelected(null);
                        }}
                        className="rounded p-0.5 text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                );
              })}

              {nodes.length === 0 && (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <Sparkles className="mb-3 h-10 w-10 text-primary/40" />
                  <p className="font-medium">Your canvas is empty</p>
                  <p className="mt-1 max-w-xs text-sm text-muted-foreground">
                    Double-click a node on the left to add it, then connect nodes to build your flow.
                  </p>
                  <Badge variant="outline" className="mt-4">
                    Tip: press the AI builder to generate a full workflow from text
                  </Badge>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Property panel */}
        <Card className="hidden max-h-[calc(100vh-160px)] overflow-y-auto md:block">
          <CardContent className="p-4">
            {selectedNode ? (
              <>
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-semibold">{selectedNode.name}</h3>
                  <button
                    onClick={() => setSelected(null)}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="mb-4">
                  <Badge variant="secondary">{selectedNode.type}</Badge>
                </div>

                {NODE_DEFINITIONS.find((d) => d.type === selectedNode.type)?.fields.map((field) => (
                  <div key={field.key} className="mb-4">
                    <label className="mb-1 block text-xs font-medium text-muted-foreground">
                      {field.label}
                      {field.required && <span className="text-rose-400"> *</span>}
                    </label>
                    {field.type === 'textarea' || field.type === 'code' ? (
                      <textarea
                        value={selectedNode.configEditable[field.key] ?? ''}
                        onChange={(e) => updateNodeConfig(selectedNode.id, field.key, e.target.value)}
                        className="min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 font-mono text-xs focus:outline-none focus:ring-1 focus:ring-ring"
                        placeholder={field.placeholder}
                      />
                    ) : field.type === 'select' ? (
                      <select
                        value={selectedNode.configEditable[field.key] ?? ''}
                        onChange={(e) => updateNodeConfig(selectedNode.id, field.key, e.target.value)}
                        className="w-full rounded-md border border-input bg-transparent px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
                      >
                        <option value="">Select…</option>
                        {field.options?.map((o) => (
                          <option key={o} value={o}>{o}</option>
                        ))}
                      </select>
                    ) : (
                      <input
                        value={selectedNode.configEditable[field.key] ?? ''}
                        onChange={(e) => updateNodeConfig(selectedNode.id, field.key, e.target.value)}
                        className="w-full rounded-md border border-input bg-transparent px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
                        placeholder={field.placeholder}
                      />
                    )}
                    {field.help && (
                      <p className="mt-1 text-[11px] text-muted-foreground">{field.help}</p>
                    )}
                  </div>
                ))}
              </>
            ) : (
              <div className="text-center text-sm text-muted-foreground">
                <Plus className="mx-auto mb-2 h-6 w-6" />
                Select a node to edit its configuration.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Shell>
  );
}

function parseConfigValue(value: string): unknown {
  if (value === 'true') return true;
  if (value === 'false') return false;
  const num = Number(value);
  if (value.trim() !== '' && !Number.isNaN(num)) return num;
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}
