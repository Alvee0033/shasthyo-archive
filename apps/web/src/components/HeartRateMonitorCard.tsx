'use client';

import React, { useEffect, useMemo, useState } from 'react';
import type { RegionBiomarker } from '@/data/mockHealthData';

export interface HeartRateMonitorCardProps {
  region: RegionBiomarker;
}

interface Point {
  x: number;
  y: number;
}

function buildSmoothCurve(points: Point[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i === 0 ? i : i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2 < points.length ? i + 2 : i + 1];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return d;
}

const SVG_WIDTH = 360;
const SVG_HEIGHT = 132;
const PAD_X = 20;
const PAD_TOP = 36;
const PAD_BOTTOM = 12;

export function HeartRateMonitorCard({ region }: HeartRateMonitorCardProps) {
  const monitor = region.weeklyMonitor;
  const [activeIndex, setActiveIndex] = useState<number>(monitor.defaultDayIndex);

  useEffect(() => {
    setActiveIndex(region.weeklyMonitor.defaultDayIndex);
  }, [region.id, region.weeklyMonitor.defaultDayIndex]);

  const points = useMemo<Point[]>(() => {
    const usableW = SVG_WIDTH - PAD_X * 2;
    const usableH = SVG_HEIGHT - PAD_TOP - PAD_BOTTOM;
    const stepX = usableW / Math.max(monitor.days.length - 1, 1);
    const range = monitor.max - monitor.min || 1;

    return monitor.days.map((entry, idx) => {
      const ratio = Math.min(1, Math.max(0, (entry.value - monitor.min) / range));
      const x = PAD_X + idx * stepX;
      const y = PAD_TOP + (1 - ratio) * usableH;
      return { x, y };
    });
  }, [monitor]);

  const linePath = useMemo(() => buildSmoothCurve(points), [points]);
  const areaPath = useMemo(() => {
    if (points.length === 0) return '';
    const last = points[points.length - 1];
    const first = points[0];
    return `${linePath} L ${last.x.toFixed(2)} ${SVG_HEIGHT} L ${first.x.toFixed(2)} ${SVG_HEIGHT} Z`;
  }, [linePath, points]);

  const activePoint = points[activeIndex] ?? points[0];
  const activeDay = monitor.days[activeIndex] ?? monitor.days[0];

  const activeLeftPct = (activePoint.x / SVG_WIDTH) * 100;
  const activeTopPct = (activePoint.y / SVG_HEIGHT) * 100;
  const clampedBadgeLeft = Math.min(Math.max(activeLeftPct, 12), 88);

  return (
    <section className="rounded-[28px] bg-white p-6 shadow-card transition-all duration-300">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[18px] font-semibold tracking-tight text-[#141519]">
          {monitor.title}
        </h2>
        <span className="text-[11px] font-medium text-[#9CA3AF]">
          {activeDay.label} · {monitor.unit}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-7 items-center gap-1.5">
        {monitor.days.map((entry, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={`${entry.day}-${entry.date}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`flex flex-col items-center justify-center rounded-full py-2.5 text-center transition-all duration-300 ${
                isActive
                  ? '-rotate-12 scale-105 bg-[#141519] text-white shadow-float'
                  : 'bg-[#F3F4F8] text-[#141519] hover:bg-[#E5E7EB]/80'
              }`}
            >
              <span
                className={`text-[11px] font-medium leading-none ${
                  isActive ? 'text-white/80' : 'text-[#6B7280]'
                }`}
              >
                {entry.day}
              </span>
              <span className="mt-1 text-[13px] font-semibold leading-none">
                {entry.date}
              </span>
            </button>
          );
        })}
      </div>

      <div className="relative mt-4">
        <div
          className="relative w-full overflow-visible"
          style={{ aspectRatio: `${SVG_WIDTH} / ${SVG_HEIGHT}` }}
        >
          <div
            className="striped-pillar pointer-events-none absolute bottom-0 w-4 -translate-x-1/2 rounded-t-md transition-all duration-300 ease-out"
            style={{
              left: `${activeLeftPct}%`,
              top: `${Math.max(activeTopPct + 2, 10)}%`,
            }}
            aria-hidden="true"
          />

          <div
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[calc(100%+10px)] transition-all duration-300 ease-out"
            style={{
              left: `${clampedBadgeLeft}%`,
              top: `${activeTopPct}%`,
            }}
          >
            <div className="rounded-2xl bg-[#9D7BFF] px-4 py-1.5 text-[14px] font-semibold text-white shadow-violetGlow">
              {activeDay.displayValue}
            </div>
          </div>

          <svg
            viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
            className="relative z-[1] h-full w-full overflow-visible"
            role="img"
            aria-label={`${monitor.title} chart`}
          >
            <defs>
              <linearGradient id="hrAreaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#ECEEF3" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.1" />
              </linearGradient>
            </defs>

            <path d={areaPath} fill="url(#hrAreaGrad)" />
            <path
              d={linePath}
              fill="none"
              stroke="#D1D5DB"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {points.map((pt, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <g
                  key={monitor.days[idx].date}
                  className="cursor-pointer"
                  onClick={() => setActiveIndex(idx)}
                >
                  <circle cx={pt.x} cy={pt.y} r={14} fill="transparent" />
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isSelected ? 4.5 : 2.5}
                    fill={isSelected ? '#FFFFFF' : '#D1D5DB'}
                    stroke={isSelected ? '#9D7BFF' : 'none'}
                    strokeWidth={isSelected ? 2 : 0}
                    className="transition-all duration-300"
                  />
                </g>
              );
            })}
          </svg>
        </div>

        <div className="mt-2 px-1">
          <input
            type="range"
            min={0}
            max={monitor.days.length - 1}
            step={1}
            value={activeIndex}
            onChange={(e) => setActiveIndex(Number(e.target.value))}
            aria-label={`Scrub ${monitor.title} day`}
            className="custom-range h-4 w-full"
          />
        </div>
      </div>
    </section>
  );
}
