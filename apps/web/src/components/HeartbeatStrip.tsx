'use client';

import React from 'react';
import type { OrganWaveformConfig, RegionBiomarker } from '@/data/mockHealthData';

export interface HeartbeatStripProps {
  region: RegionBiomarker;
}

const WAVE_PATHS: Record<OrganWaveformConfig['waveType'], string> = {
  ecg: 'M 0 24 L 18 24 L 22 18 L 26 24 L 31 24 L 34 32 L 39 5 L 44 37 L 48 24 L 54 24 L 59 19 L 64 24 L 90 24 L 94 18 L 98 24 L 103 24 L 106 31 L 111 6 L 116 36 L 120 24 L 126 24 L 131 19 L 136 24 L 164 24 L 168 18 L 172 24 L 177 24 L 180 32 L 185 5 L 190 37 L 194 24 L 200 24 L 205 19 L 210 24 L 240 24 L 244 18 L 248 24 L 253 24 L 256 32 L 261 7 L 266 36 L 270 24 L 276 24 L 281 19 L 286 24 L 316 24 L 320 18 L 324 24 L 329 24 L 332 31 L 337 6 L 342 36 L 346 24 L 352 24 L 357 19 L 362 24 L 380 24',
  respiration:
    'M 0 28 C 22 28, 30 9, 48 9 C 66 9, 74 31, 95 31 C 116 31, 126 10, 144 10 C 162 10, 172 31, 192 31 C 212 31, 222 9, 240 9 C 258 9, 268 31, 288 31 C 308 31, 318 10, 336 10 C 354 10, 364 28, 380 28',
  eeg: 'M 0 22 Q 10 8, 20 22 T 40 22 Q 48 11, 56 22 T 74 22 Q 84 6, 94 22 T 114 22 Q 124 12, 134 22 T 154 22 Q 164 7, 174 22 T 194 22 Q 204 10, 214 22 T 234 22 Q 244 8, 254 22 T 274 22 Q 284 12, 294 22 T 314 22 Q 324 7, 334 22 T 354 22 Q 366 12, 380 22',
  doppler:
    'M 0 30 L 14 30 C 20 30, 24 8, 32 8 C 40 8, 46 21, 56 23 C 66 25, 74 30, 92 30 C 98 30, 104 9, 112 9 C 120 9, 126 21, 136 23 C 146 25, 154 30, 172 30 C 178 30, 184 8, 192 8 C 200 8, 206 21, 216 23 C 226 25, 234 30, 252 30 C 258 30, 264 9, 272 9 C 280 9, 286 21, 296 23 C 306 25, 314 30, 332 30 C 338 30, 344 9, 352 9 C 360 9, 368 25, 380 30',
  motility:
    'M 0 23 C 32 8, 62 36, 95 23 C 128 10, 158 35, 190 23 C 222 11, 252 36, 285 23 C 318 10, 348 35, 380 23',
  emg: 'M 0 23 L 24 23 L 27 12 L 30 33 L 33 8 L 36 35 L 39 15 L 42 28 L 46 23 L 96 23 L 99 13 L 102 32 L 105 7 L 108 36 L 111 14 L 114 27 L 118 23 L 172 23 L 175 11 L 178 33 L 181 9 L 184 35 L 187 15 L 190 23 L 246 23 L 249 12 L 252 34 L 255 8 L 258 34 L 261 16 L 265 23 L 320 23 L 323 13 L 326 33 L 329 8 L 332 35 L 335 16 L 339 23 L 380 23',
};

const DOT_STYLES = {
  critical: {
    ping: 'bg-[#F43F5E]',
    dot: 'bg-[#F43F5E] shadow-[0_0_8px_rgba(244,63,94,0.85)]',
  },
  warning: {
    ping: 'bg-[#FBBF24]',
    dot: 'bg-[#FBBF24] shadow-[0_0_8px_rgba(251,191,36,0.85)]',
  },
  normal: {
    ping: 'bg-[#10B981]',
    dot: 'bg-[#10B981] shadow-[0_0_8px_rgba(16,185,129,0.85)]',
  },
};

export function HeartbeatStrip({ region }: HeartbeatStripProps) {
  const wf = region.waveform;
  const path = WAVE_PATHS[wf.waveType];
  const topDot = DOT_STYLES[wf.metricTopStatus];
  const bottomDot = DOT_STYLES[wf.metricBottomStatus];

  return (
    <section className="flex items-center justify-between gap-4 rounded-[28px] bg-white px-6 py-4 shadow-card transition-all duration-300">
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <h3 className="text-[15px] font-semibold tracking-tight text-[#141519]">
          {wf.title}
        </h3>
        <div className="h-11 w-full overflow-hidden">
          <svg
            viewBox="0 0 380 42"
            preserveAspectRatio="none"
            className="h-full w-full"
            role="img"
            aria-label={`Live ${wf.title} waveform`}
          >
            <path
              d={path}
              fill="none"
              stroke="#C4B5FD"
              strokeOpacity={0.35}
              strokeWidth={1.6}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={path}
              fill="none"
              stroke="#9D7BFF"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="animate-ecg-trace"
            />
          </svg>
        </div>
      </div>

      <div className="flex shrink-0 flex-col items-end justify-center gap-2.5 pl-2">
        <div className="flex items-center gap-2.5">
          <span className="whitespace-nowrap text-[13px] font-medium text-[#141519]">
            {wf.metricTop}
          </span>
          <span className="relative flex h-2.5 w-2.5 items-center justify-center">
            <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-50 ${topDot.ping}`} />
            <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${topDot.dot}`} />
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="whitespace-nowrap text-[13px] font-medium text-[#141519]">
            {wf.metricBottom}
          </span>
          <span className="relative flex h-2.5 w-2.5 items-center justify-center">
            <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-50 ${bottomDot.ping}`} />
            <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${bottomDot.dot}`} />
          </span>
        </div>
      </div>
    </section>
  );
}
