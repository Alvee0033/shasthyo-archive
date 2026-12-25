'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Heart, Activity } from 'lucide-react';
import type { BodyRegionId, RegionBiomarker, SystemMetricTab } from '@/data/mockHealthData';

export interface CardiovascularCardProps {
  region: RegionBiomarker;
  allRegions: Record<BodyRegionId, RegionBiomarker>;
  organOrder: readonly BodyRegionId[];
  onSelectOrgan: (organId: BodyRegionId) => void;
}

interface Coords {
  x: number;
  y: number;
}

function buildSmoothPath(coords: Coords[]): string {
  if (coords.length === 0) return '';
  if (coords.length === 1) return `M ${coords[0].x} ${coords[0].y}`;

  let path = `M ${coords[0].x.toFixed(2)} ${coords[0].y.toFixed(2)}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const p0 = coords[i === 0 ? i : i - 1];
    const p1 = coords[i];
    const p2 = coords[i + 1];
    const p3 = coords[i + 2 < coords.length ? i + 2 : i + 1];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    path += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return path;
}

const CHART_WIDTH = 440;
const CHART_HEIGHT = 166;
const PADDING_X = 24;
const PADDING_TOP = 52;
const PADDING_BOTTOM = 14;

const BADGE_STYLES: Record<RegionBiomarker['issueBadgeTone'], string> = {
  critical: 'bg-[#F43F5E] text-white',
  warning: 'bg-[#F59E0B] text-white',
  normal: 'bg-[#10B981] text-white',
};

const DOT_TONE: Record<RegionBiomarker['status'], string> = {
  critical: 'bg-[#F43F5E]',
  warning: 'bg-[#F59E0B]',
  normal: 'bg-[#10B981]',
};

export function CardiovascularCard({
  region,
  allRegions,
  organOrder,
  onSelectOrgan,
}: CardiovascularCardProps) {
  const tabs = region.tabs;
  const [activeTabId, setActiveTabId] = useState<string>(tabs[0].id);
  const [selectedIndex, setSelectedIndex] = useState<number>(tabs[0].defaultIndex);

  // Sync smoothly whenever user clicks a different organ on the 3D body
  useEffect(() => {
    const first = region.tabs[0];
    setActiveTabId(first.id);
    setSelectedIndex(first.defaultIndex);
  }, [region.id, region.tabs]);

  const activeTab = useMemo<SystemMetricTab>(
    () => tabs.find((t) => t.id === activeTabId) ?? tabs[0],
    [tabs, activeTabId]
  );

  const coords = useMemo<Coords[]>(() => {
    const usableW = CHART_WIDTH - PADDING_X * 2;
    const usableH = CHART_HEIGHT - PADDING_TOP - PADDING_BOTTOM;
    const range = activeTab.max - activeTab.min || 1;
    const stepX = usableW / Math.max(activeTab.points.length - 1, 1);

    return activeTab.points.map((pt, idx) => {
      const normalized = Math.min(1, Math.max(0, (pt.value - activeTab.min) / range));
      const x = PADDING_X + idx * stepX;
      const y = PADDING_TOP + (1 - normalized) * usableH;
      return { x, y };
    });
  }, [activeTab]);

  const curvePath = useMemo(() => buildSmoothPath(coords), [coords]);

  const activePoint = activeTab.points[selectedIndex] ?? activeTab.points[0];
  const activeCoord = coords[selectedIndex] ?? coords[0];

  const handleTabChange = (tab: SystemMetricTab) => {
    setActiveTabId(tab.id);
    setSelectedIndex(tab.defaultIndex);
  };

  const tooltipLeftPercent = (activeCoord.x / CHART_WIDTH) * 100;
  const tooltipTopPercent = (activeCoord.y / CHART_HEIGHT) * 100;
  const clampedTooltipLeft = Math.min(Math.max(tooltipLeftPercent, 14), 86);

  return (
    <section className="rounded-[24px] bg-white p-4 shadow-card transition-all duration-300 sm:rounded-[28px] sm:p-5">
      {/* Integrated 10-Organ Chips inside the Side Card (scrollable row on phones, wrap on desktop) */}
      <div className="mb-3.5 flex items-center gap-1.5 overflow-x-auto rounded-2xl bg-[#F3F4F8]/90 p-1.5 sm:flex-wrap sm:overflow-visible">
        {organOrder.map((organId) => {
          const item = allRegions[organId];
          const isCurrent = item.id === region.id;
          return (
            <button
              key={organId}
              type="button"
              onClick={() => onSelectOrgan(organId)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium transition-all duration-200 ${
                isCurrent
                  ? 'bg-[#141519] text-white shadow-sm'
                  : 'bg-white/85 text-[#6B7280] hover:bg-white hover:text-[#141519]'
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${DOT_TONE[item.status]}`} />
              <span>{item.shortLabel}</span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[19px] font-semibold tracking-tight text-[#141519]">
          {region.systemTitle}
        </h2>
        <span
          className={`inline-flex shrink-0 items-center rounded-full px-3.5 py-1.5 text-[12px] font-semibold shadow-sm ${
            BADGE_STYLES[region.issueBadgeTone]
          }`}
        >
          {region.issueBadgeText}
        </span>
      </div>

      <div className="mt-4 flex items-center gap-5 overflow-x-auto border-b border-[#F3F4F8] pb-px">
        {tabs.map((tab, idx) => {
          const isActive = tab.id === activeTabId;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleTabChange(tab)}
              className={`relative flex shrink-0 items-center gap-1.5 pb-2.5 text-[13px] transition-all duration-200 ${
                isActive
                  ? 'font-semibold text-[#141519]'
                  : 'font-medium text-[#6B7280] hover:text-[#141519]'
              }`}
            >
              {idx === 0 &&
                (region.id === 'heart' ? (
                  <Heart
                    className={`h-3.5 w-3.5 ${
                      isActive ? 'fill-[#F43F5E] text-[#F43F5E]' : 'fill-[#F43F5E]/70 text-[#F43F5E]/70'
                    }`}
                  />
                ) : (
                  <Activity className="h-3.5 w-3.5 text-[#9D7BFF]" />
                ))}
              <span>{tab.label}</span>
              <span
                className={`absolute bottom-0 left-0 right-0 h-[2px] rounded-full bg-[#9D7BFF] transition-all duration-200 ${
                  isActive ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'
                }`}
              />
            </button>
          );
        })}
      </div>

      <div className="relative mt-4">
        <div className="relative w-full" style={{ aspectRatio: `${CHART_WIDTH} / ${CHART_HEIGHT}` }}>
          <div
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[calc(100%+14px)] transition-all duration-300 ease-out"
            style={{
              left: `${clampedTooltipLeft}%`,
              top: `${tooltipTopPercent}%`,
            }}
          >
            <div className="relative rounded-2xl bg-[#141519] px-4 py-2 text-center text-white shadow-float">
              <div className="text-[18px] font-semibold leading-tight tracking-tight">
                {activePoint.displayValue}
              </div>
              <div className="mt-0.5 whitespace-nowrap text-[11px] font-medium text-[#C4B5FD]/90">
                {activeTab.unit}
              </div>
              <span
                className="absolute left-1/2 top-full -translate-x-1/2 border-x-[6px] border-t-[7px] border-x-transparent border-t-[#141519]"
                aria-hidden="true"
              />
            </div>
          </div>

          <svg
            viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
            className="h-full w-full overflow-visible"
            role="img"
            aria-label={`${activeTab.label} chart from 9:00 to 15:00`}
          >
            <defs>
              <linearGradient id="cardioLineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#C4B5FD" />
                <stop offset="50%" stopColor="#9D7BFF" />
                <stop offset="100%" stopColor="#C4B5FD" />
              </linearGradient>
              <filter id="cardioDotGlow" x="-100%" y="-100%" width="300%" height="300%">
                <feDropShadow dx="0" dy="0" stdDeviation="4" floodColor="#9D7BFF" floodOpacity="0.65" />
              </filter>
            </defs>

            {[0.25, 0.5, 0.75].map((ratio) => {
              const y = PADDING_TOP + (CHART_HEIGHT - PADDING_TOP - PADDING_BOTTOM) * ratio;
              return (
                <line
                  key={ratio}
                  x1={PADDING_X}
                  x2={CHART_WIDTH - PADDING_X}
                  y1={y}
                  y2={y}
                  stroke="#F3F4F8"
                  strokeWidth={1}
                />
              );
            })}

            <line
              x1={activeCoord.x}
              x2={activeCoord.x}
              y1={activeCoord.y}
              y2={CHART_HEIGHT - 2}
              stroke="#C4B5FD"
              strokeWidth={1.5}
              strokeDasharray="4 4"
              className="transition-all duration-300"
            />

            <path
              d={curvePath}
              fill="none"
              stroke="url(#cardioLineGrad)"
              strokeWidth={2.75}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="transition-all duration-300"
            />

            <circle
              cx={activeCoord.x}
              cy={activeCoord.y}
              r={10}
              fill="#9D7BFF"
              fillOpacity={0.2}
              className="transition-all duration-300"
            />
            <circle
              cx={activeCoord.x}
              cy={activeCoord.y}
              r={4.75}
              fill="#9D7BFF"
              stroke="#FFFFFF"
              strokeWidth={2}
              filter="url(#cardioDotGlow)"
              className="transition-all duration-300"
            />

            {coords.map((coord, idx) => {
              const hitW = (CHART_WIDTH - PADDING_X * 2) / Math.max(coords.length - 1, 1);
              return (
                <rect
                  key={activeTab.points[idx].time}
                  x={coord.x - hitW / 2}
                  y={0}
                  width={hitW}
                  height={CHART_HEIGHT}
                  fill="transparent"
                  className="cursor-pointer"
                  onClick={() => setSelectedIndex(idx)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                />
              );
            })}
          </svg>
        </div>

        <div className="mt-2 grid grid-cols-7 items-center gap-1">
          {activeTab.points.map((pt, idx) => {
            const isSelected = idx === selectedIndex;
            return (
              <button
                key={pt.time}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                className={`mx-auto rounded-full px-2.5 py-1 text-[11px] font-medium transition-all duration-200 ${
                  isSelected
                    ? 'bg-[#9D7BFF] text-white shadow-violetGlow'
                    : 'text-[#6B7280] hover:bg-[#F3F4F8] hover:text-[#141519]'
                }`}
              >
                {pt.time}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
