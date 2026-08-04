import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Send, Sparkles, Bot, User, AlertCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Shell } from '@/components/ui/shell';
import { useAssistant } from '@/lib/queries';
import { cn } from '@/lib/utils';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const suggestions = [
  'Find a template to follow up with leads',
  'How do I automate invoice generation?',
  'What AI providers does flowengine support?',
  'Generate a workflow for customer email replies',
];

export function AssistantPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const assistant = useAssistant();
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, assistant.isPending]);

  const send = (text: string) => {
    if (!text.trim()) return;
    setMessages((prev) => [...prev, { role: 'user', content: text }]);
    setInput('');
    assistant.mutate(text, {
      onSuccess: (data) => {
        setMessages((prev) => [...prev, { role: 'assistant', content: data.answer }]);
      },
      onError: (err) => {
        setMessages((prev) => [
          ...prev,
          { role: 'assistant', content: `Error: ${(err as Error).message}` },
        ]);
      },
    });
  };

  return (
    <Shell className="py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">AI Assistant</h1>
        <p className="mt-2 text-muted-foreground">
          Search everything — templates, docs, workflows — and get help building automations.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Card className="flex h-[calc(100vh-260px)] flex-col">
          <CardContent className="flex flex-1 flex-col p-0">
            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              {messages.length === 0 && (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-fuchsia-500">
                    <Bot className="h-7 w-7 text-white" />
                  </span>
                  <p className="font-medium">Ask me anything about flowengine</p>
                  <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                    I can find the right template, explain how to build a workflow, or design an automation for you.
                  </p>
                  <div className="mt-6 grid gap-2 sm:grid-cols-2">
                    {suggestions.map((s) => (
                      <button
                        key={s}
                        onClick={() => send(s)}
                        className="rounded-lg border px-4 py-2.5 text-left text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((m, i) => (
                <div key={i} className={cn('flex', m.role === 'user' ? 'justify-end' : 'justify-start')}>
                  <div
                    className={cn(
                      'flex max-w-[85%] items-start gap-2.5',
                      m.role === 'user' && 'flex-row-reverse',
                    )}
                  >
                    <span
                      className={cn(
                        'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg',
                        m.role === 'user' ? 'bg-primary/15 text-primary' : 'bg-secondary text-foreground',
                      )}
                    >
                      {m.role === 'user' ? <User className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
                    </span>
                    <div
                      className={cn(
                        'rounded-2xl px-4 py-2.5 text-sm leading-relaxed',
                        m.role === 'user'
                          ? 'rounded-br-sm bg-primary text-primary-foreground'
                          : 'rounded-bl-sm bg-secondary',
                      )}
                    >
                      {m.content}
                    </div>
                  </div>
                </div>
              ))}

              {assistant.isPending && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-secondary">
                    <Bot className="h-3.5 w-3.5" />
                  </span>
                  <span className="flex gap-1">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:120ms]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:240ms]" />
                  </span>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            <div className="border-t p-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  send(input);
                }}
                className="flex items-center gap-2"
              >
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about templates, automations, or how to build…"
                  className="flex-1 rounded-lg border border-input bg-transparent px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || assistant.isPending}
                  className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-40"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardContent className="p-5">
              <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
                <Sparkles className="h-4 w-4 text-primary" /> Capabilities
              </h3>
              <ul className="space-y-2.5 text-sm text-muted-foreground">
                <li>• Find the right template for any task</li>
                <li>• Explain node types and configurations</li>
                <li>• Recommend AI providers and models</li>
                <li>• Suggest best-practice automation patterns</li>
                <li>• Generate full workflows on demand</li>
              </ul>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5">
              <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
                <AlertCircle className="h-4 w-4 text-amber-400" /> Try asking
              </h3>
              <div className="space-y-2">
                {['Which template automates expense reports?', 'How do I add a webhook node?', 'Compare Claude vs GPT-4o for code review.'].map((q) => (
                  <button
                    key={q}
                    onClick={() => send(q)}
                    className="w-full rounded-md border px-3 py-2 text-left text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Shell>
  );
}
