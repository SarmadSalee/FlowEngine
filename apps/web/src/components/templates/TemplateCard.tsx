import * as React from 'react';
import { Link } from 'react-router-dom';
import { Star, Download, Clock, ArrowRight, BadgeCheck } from 'lucide-react';
import type { AutomationTemplate } from '@flowengine/core';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { formatNumber } from '@/lib/utils';
import { getCategoryIcon } from '@/lib/categories';

export function TemplateCard({ template }: { template: AutomationTemplate }) {
  const Icon = getCategoryIcon(template.category);
  return (
    <Link to={`/templates/${template.slug}`} className="group block h-full">
      <Card className="flex h-full flex-col transition-all duration-200 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/10">
        <CardContent className="flex flex-1 flex-col p-5">
          <div className="mb-3 flex items-start justify-between">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Icon className="h-5 w-5" />
            </span>
            {template.verified && (
              <Badge variant="violet" className="gap-1">
                <BadgeCheck className="h-3 w-3" /> Verified
              </Badge>
            )}
          </div>
          <h3 className="mb-1 font-semibold group-hover:text-primary">{template.name}</h3>
          <p className="mb-4 line-clamp-2 text-sm text-muted-foreground">{template.description}</p>
          <div className="mt-auto flex flex-wrap items-center gap-1.5">
            <Badge variant="secondary">{template.difficulty}</Badge>
            <Badge variant="outline">{template.industry}</Badge>
          </div>
        </CardContent>
        <CardFooter className="flex items-center justify-between border-t px-5 py-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" /> {template.timeSaved}
          </span>
          <span className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <Star className="h-3.5 w-3.5 text-amber-400" /> {formatNumber(template.stars)}
            </span>
            <span className="flex items-center gap-1">
              <Download className="h-3.5 w-3.5" /> {formatNumber(template.downloads)}
            </span>
          </span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </CardFooter>
      </Card>
    </Link>
  );
}
