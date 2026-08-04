import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shell } from '@/components/ui/shell';
import { getCategoryIcon, categoryColors } from '@/lib/categories';

const categories = [
  { name: 'Sales', count: 7, blurb: 'Outreach, qualification, CRM sync' },
  { name: 'Marketing', count: 7, blurb: 'Content, ads, campaigns' },
  { name: 'Customer Support', count: 6, blurb: 'Chatbots, ticketing, sentiment' },
  { name: 'HR', count: 6, blurb: 'Screening, onboarding, payroll' },
  { name: 'Finance', count: 5, blurb: 'Invoicing, expenses, cashflow' },
  { name: 'Legal', count: 4, blurb: 'Contracts, NDAs, policies' },
  { name: 'Development', count: 5, blurb: 'Reviews, PRs, docs' },
  { name: 'Operations', count: 5, blurb: 'Reports, meetings, status' },
  { name: 'E-commerce', count: 4, blurb: 'Descriptions, reviews, stock' },
  { name: 'Healthcare', count: 2, blurb: 'Reminders, reports' },
  { name: 'Education', count: 2, blurb: 'Lessons, quizzes' },
];

export function Categories() {
  return (
    <section id="categories" className="py-24">
      <Shell>
        <div className="mb-14 flex items-end justify-between">
          <div>
            <h2 className="text-3xl font-bold tracking-tight md:text-4xl">Templates for every department</h2>
            <p className="mt-4 max-w-xl text-muted-foreground">
              Browse by category and install a production-ready automation in minutes.
            </p>
          </div>
          <Link to="/templates" className="hidden text-sm text-primary hover:underline sm:block">
            View all →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {categories.map((c, i) => {
            const Icon = getCategoryIcon(c.name);
            return (
              <motion.div
                key={c.name}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: i * 0.03 }}
              >
                <Link
                  to={`/templates?category=${encodeURIComponent(c.name)}`}
                  className="group flex h-full flex-col rounded-xl border bg-card p-5 transition-colors hover:border-primary/40"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${categoryColors[c.name] ?? 'bg-primary/10 text-primary'}`}>
                      <Icon className="h-4.5 w-4.5" />
                    </span>
                    <span className="text-xs text-muted-foreground">{c.count} templates</span>
                  </div>
                  <h3 className="font-semibold group-hover:text-primary">{c.name}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{c.blurb}</p>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </Shell>
    </section>
  );
}
