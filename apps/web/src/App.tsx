import { Routes, Route } from 'react-router-dom';
import { LandingPage } from '@/pages/landing/LandingPage';
import { DashboardPage } from '@/pages/dashboard/DashboardPage';
import { TemplatesPage } from '@/pages/templates/TemplatesPage';
import { TemplateDetailPage } from '@/pages/templates/TemplateDetailPage';
import { BuilderPage } from '@/pages/builder/BuilderPage';
import { MarketplacePage } from '@/pages/marketplace/MarketplacePage';
import { AssistantPage } from '@/pages/assistant/AssistantPage';
import { DocsPage } from '@/pages/docs/DocsPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { AppLayout } from '@/components/layout/AppLayout';

export function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route element={<AppLayout />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/templates" element={<TemplatesPage />} />
        <Route path="/templates/:slug" element={<TemplateDetailPage />} />
        <Route path="/builder" element={<BuilderPage />} />
        <Route path="/builder/:id" element={<BuilderPage />} />
        <Route path="/marketplace" element={<MarketplacePage />} />
        <Route path="/assistant" element={<AssistantPage />} />
        <Route path="/docs" element={<DocsPage />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
