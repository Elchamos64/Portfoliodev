'use client';

import { useState, useEffect, useRef, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import type { ContributionCalendar } from '@/lib/github';

type ContributionWeek = ContributionCalendar['weeks'][number];

function getColorClass(count: number): string {
  if (count === 0) return 'contrib-0';
  if (count <= 3) return 'contrib-1';
  if (count <= 6) return 'contrib-2';
  if (count <= 9) return 'contrib-3';
  return 'contrib-4';
}

function getMonthLabels(
  weeks: ContributionWeek[]
): { label: string; index: number }[] {
  const labels: { label: string; index: number }[] = [];
  let lastMonth = -1;
  weeks.forEach((week, i) => {
    const firstDay = week.contributionDays[0];
    if (firstDay) {
      const month = new Date(firstDay.date).getUTCMonth();
      if (month !== lastMonth) {
        labels.push({
          label: new Date(firstDay.date).toLocaleDateString('en-US', {
            month: 'short',
            timeZone: 'UTC',
          }),
          index: i,
        });
        lastMonth = month;
      }
    }
  });
  // The first month can be a sliver of a column or two; drop its label rather than overlap the next.
  return labels.filter((label, i) => !labels[i + 1] || labels[i + 1].index - label.index > 2);
}

export default function GitHubContributionGraph({ calendar }: { calendar: ContributionCalendar }) {
  const [tooltip, setTooltip] = useState<{
    text: string;
    x: number;
    y: number;
  } | null>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  // Clamp tooltip horizontally so it never overflows the viewport
  useEffect(() => {
    if (!tooltip || !tooltipRef.current) return;
    const el = tooltipRef.current;
    const rect = el.getBoundingClientRect();
    const padding = 8;
    if (rect.left < padding) {
      el.style.left = `${tooltip.x + (padding - rect.left)}px`;
    } else if (rect.right > window.innerWidth - padding) {
      el.style.left = `${tooltip.x - (rect.right - (window.innerWidth - padding))}px`;
    }
  }, [tooltip]);

  // The fill-in animation starts with the page. If the graph is still below the fold by then,
  // hold it and play it when it scrolls into view.
  const gridRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || grid.getBoundingClientRect().top < window.innerHeight) return;
    grid.classList.add('heat-wait');
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        grid.classList.remove('heat-wait');
        observer.disconnect();
      },
      { threshold: 0.3 }
    );
    observer.observe(grid);
    return () => {
      observer.disconnect();
      grid.classList.remove('heat-wait');
    };
  }, []);

  const monthLabels = getMonthLabels(calendar.weeks);
  const DAY_LABELS = ['', 'Mon', '', 'Wed', '', 'Fri', ''];

  return (
    <div>
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <span className="text-sm text-muted">
          <span className="font-medium text-foreground">
            {calendar.totalContributions.toLocaleString('en-US')}
          </span>{' '}
          contributions in the last year
        </span>
        <div className="flex items-center gap-1 text-xs text-muted">
          <span className="mr-1">Less</span>
          {[0, 2, 5, 8, 11].map((n) => (
            <div key={n} className={`w-2.5 h-2.5 rounded-[2px] ${getColorClass(n)}`} />
          ))}
          <span className="ml-1">More</span>
        </div>
      </div>

      <div className="w-full">
          {/* Month labels */}
          <div className="flex mb-1 pl-7 gap-[3px]">
            {calendar.weeks.map((_, i) => {
              const label = monthLabels.find((m) => m.index === i);
              return (
                <div key={i} className="flex-1 min-w-0 overflow-visible">
                  {label && (
                    <span className="text-[10px] text-muted whitespace-nowrap">
                      {label.label}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Day labels + grid */}
          <div className="flex gap-[3px]">
            <div className="w-7 shrink-0 flex flex-col justify-around pb-[3px]">
              {DAY_LABELS.map((d, i) => (
                <span
                  key={i}
                  className="text-[10px] text-muted text-right pr-1 leading-none"
                >
                  {d}
                </span>
              ))}
            </div>

            <div ref={gridRef} className="flex flex-1 gap-[3px]">
            {calendar.weeks.map((week, wi) => (
              <div
                key={wi}
                className="flex flex-col flex-1 gap-[3px]"
                style={{ '--week': wi } as CSSProperties}
              >
                {Array.from({ length: 7 }).map((_, di) => {
                  const day = week.contributionDays[di];
                  if (!day) {
                    return <div key={di} className="w-full aspect-square" />;
                  }
                  return (
                    <div
                      key={di}
                      className={`heat-cell w-full aspect-square rounded-[2px] cursor-default hover:opacity-75 ${getColorClass(day.contributionCount)}`}
                      onMouseEnter={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        setTooltip({
                          text: `${day.contributionCount} contribution${day.contributionCount !== 1 ? 's' : ''} on ${new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })}`,
                          x: rect.left + rect.width / 2,
                          y: rect.top,
                        });
                      }}
                      onMouseLeave={() => setTooltip(null)}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tooltip — rendered in document.body via portal to escape stacking contexts */}
      {tooltip && createPortal(
        <div
          ref={tooltipRef}
          className="fixed z-[9999] rounded px-2 py-1 text-xs bg-foreground text-background pointer-events-none whitespace-nowrap"
          style={{
            left: tooltip.x,
            top: tooltip.y,
            transform: 'translate(-50%, calc(-100% - 8px))',
          }}
        >
          {tooltip.text}
        </div>,
        document.body
      )}
    </div>
  );
}
