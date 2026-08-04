import { Link } from 'react-router-dom';
import { Github, Blocks, Bot } from 'lucide-react';
import { Hero } from './Hero';
import { Features } from './Features';
import { Categories } from './Categories';
import { WorkflowDemo } from './WorkflowDemo';
import { PopularTemplates } from './PopularTemplates';
import { OpenSourceStats } from './OpenSourceStats';
import { Testimonials } from './Testimonials';
import { Pricing } from './Pricing';
import { FAQ } from './FAQ';
import { Footer } from './Footer';
import { useMeta } from '@/lib/queries';

export function LandingPage() {
  useMeta();

  return (
    <div className="min-h-screen bg-background">
      <header className="absolute inset-x-0 top-0 z-50">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <Link to="/" className="flex items-center gap-2 font-semibold">
            <img src="/logo.png" alt="FlowEngine AI" className="h-7 w-7 rounded-md object-contain" />
            FlowEngine AI
          </Link>
          <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
            <Link to="/templates" className="hover:text-foreground">Templates</Link>
            <Link to="/builder" className="hover:text-foreground">Builder</Link>
            <Link to="/marketplace" className="hover:text-foreground">Marketplace</Link>
            <Link to="/docs" className="hover:text-foreground">Docs</Link>
          </nav>
          <div className="flex items-center gap-3">
            <a
              href="https://github.com/flowengine-ai/flowengine"
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-2 rounded-md px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground sm:flex"
            >
              <Github className="h-4 w-4" /> GitHub
            </a>
            <Link
              to="/dashboard"
              className="rounded-md bg-primary px-4 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Open app
            </Link>
          </div>
        </div>
      </header>

      <Hero />
      <Features />
      <WorkflowDemo />
      <Categories />
      <PopularTemplates />
      <OpenSourceStats />
      <Testimonials />
      <Pricing />
      <FAQ />

      {/* CTA band */}
      <section className="py-20">
        <div className="mx-auto max-w-4xl px-6 text-center">
          <div className="rounded-2xl border bg-gradient-to-br from-indigo-600/20 via-card to-fuchsia-600/20 p-14">
            <h2 className="text-3xl font-bold tracking-tight md:text-5xl">
              Ship your first automation today
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
              Browse 50+ production-ready templates, or describe what you want to automate and let AI build it.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link
                to="/templates"
                className="inline-flex items-center gap-2 rounded-md bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90"
              >
                <Blocks className="h-4 w-4" /> Browse templates
              </Link>
              <Link
                to="/builder"
                className="inline-flex items-center gap-2 rounded-md border px-6 py-3 text-sm font-medium hover:bg-accent"
              >
                <Bot className="h-4 w-4" /> Open the builder
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
