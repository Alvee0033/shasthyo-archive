'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  Activity,
  Bone,
  Brain,
  Dumbbell,
  HeartPulse,
  Layers,
  Minus,
  Plus,
  Zap,
} from 'lucide-react';

import type { BodyRegionId } from '@/data/mockHealthData';
export type Sex = 'male' | 'female';
export type { BodyRegionId };
export type LayerId =
  | 'muscular'
  | 'cardiovascular'
  | 'nervous'
  | 'skeletal'
  | 'digestive'
  | 'hotspots';

export interface AnatomyViewerProps {
  sex: Sex;
  onSexChange: (sex: Sex) => void;
  activeRegion: BodyRegionId;
  onSelectRegion: (region: BodyRegionId) => void;
  layers: Record<LayerId, boolean>;
  onToggleLayer: (layer: LayerId) => void;
}

interface HotspotConfig {
  id: BodyRegionId;
  label: string;
  x: string;
  y: string;
  icon: React.ComponentType<{ className?: string }>;
  tooltipSide: 'left' | 'right';
}

const HOTSPOTS: HotspotConfig[] = [
  { id: 'brain', label: 'Brain', x: '54%', y: '6.5%', icon: Brain, tooltipSide: 'right' },
  { id: 'heart', label: 'Heart', x: '43%', y: '24%', icon: HeartPulse, tooltipSide: 'left' },
  { id: 'stomach', label: 'Stomach', x: '40%', y: '41%', icon: Activity, tooltipSide: 'left' },
  { id: 'arm', label: 'Arm', x: '80%', y: '43%', icon: Dumbbell, tooltipSide: 'left' },
  { id: 'thigh', label: 'Thigh', x: '37%', y: '60%', icon: Zap, tooltipSide: 'left' },
  { id: 'knee', label: 'Knee', x: '61%', y: '70.5%', icon: Bone, tooltipSide: 'right' },
];

interface LayerMeta {
  id: LayerId;
  label: string;
  color: string;
  ring: string;
}

const LAYER_ITEMS: LayerMeta[] = [
  { id: 'muscular', label: 'Muscular', color: '#E07A5F', ring: 'rgba(224,122,95,0.22)' },
  { id: 'cardiovascular', label: 'Cardiovascular', color: '#F43F5E', ring: 'rgba(244,63,94,0.22)' },
  { id: 'nervous', label: 'Nervous', color: '#7C3AED', ring: 'rgba(124,58,237,0.22)' },
  { id: 'skeletal', label: 'Skeletal', color: '#CBD5E1', ring: 'rgba(148,163,184,0.28)' },
  { id: 'digestive', label: 'Digestive', color: '#F59E0B', ring: 'rgba(245,158,11,0.22)' },
  { id: 'hotspots', label: 'Hotspots', color: '#9D7BFF', ring: 'rgba(157,123,255,0.22)' },
];

const MIN_ZOOM = 0.85;
const MAX_ZOOM = 1.45;
const ZOOM_STEP = 0.12;

function MaleGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <circle cx="12" cy="4.8" r="2.3" />
      <path d="M9.5 8.2h5a1.8 1.8 0 0 1 1.8 1.8v4.5a1 1 0 0 1-1 1h-.6v5.2a1.1 1.1 0 0 1-2.2 0v-4.7h-1v4.7a1.1 1.1 0 0 1-2.2 0v-5.2h-.6a1 1 0 0 1-1-1V10a1.8 1.8 0 0 1 1.8-1.8Z" />
    </svg>
  );
}

function FemaleGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <circle cx="12" cy="4.8" r="2.3" />
      <path d="M10.1 8.2h3.8a1.6 1.6 0 0 1 1.5 1.1l1.5 4.8a.9.9 0 0 1-.86 1.18h-.74l.55 1.9a.9.9 0 0 1-.86 1.14h-.69v2.38a1 1 0 1 1-2 0v-2.38h-.8v2.38a1 1 0 1 1-2 0v-2.38h-.69a.9.9 0 0 1-.86-1.14l.55-1.9h-.74a.9.9 0 0 1-.86-1.18l1.5-4.8a1.6 1.6 0 0 1 1.5-1.1Z" />
    </svg>
  );
}

export function AnatomyViewer({
  sex,
  onSexChange,
  activeRegion,
  onSelectRegion,
  layers,
  onToggleLayer,
}: AnatomyViewerProps) {
  const [zoom, setZoom] = useState<number>(1);
  const [layersOpen, setLayersOpen] = useState<boolean>(false);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  const activeLayerCount = LAYER_ITEMS.filter((item) => layers[item.id]).length;

  useEffect(() => {
    function handleOutside(event: MouseEvent) {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        setLayersOpen(false);
      }
    }
    if (layersOpen) {
      document.addEventListener('mousedown', handleOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutside);
    };
  }, [layersOpen]);

  const handleZoomIn = () => {
    setZoom((prev) => Math.min(MAX_ZOOM, Number((prev + ZOOM_STEP).toFixed(2))));
  };

  const handleZoomOut = () => {
    setZoom((prev) => Math.max(MIN_ZOOM, Number((prev - ZOOM_STEP).toFixed(2))));
  };

  return (
    <div className="relative flex h-full min-h-[540px] w-full select-none flex-col items-center justify-center overflow-visible rounded-[28px] bg-[#ECEEF3] lg:min-h-[620px]">
      {/* Subtle radial glow backdrop behind figure */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[28px]"
        style={{
          background:
            'radial-gradient(ellipse 55% 60% at 50% 48%, rgba(255,255,255,0.55) 0%, rgba(236,238,243,0) 72%)',
        }}
      />

      {/* Top-Left: Sex Toggle Vertical Pill */}
      <div
        className="absolute left-3 top-3 z-30 flex flex-col items-center gap-1.5 rounded-full bg-white/85 p-1.5 shadow-[0_8px_24px_-8px_rgba(20,21,25,0.12)] backdrop-blur-md"
        role="group"
        aria-label="Biological sex selector"
      >
        <button
          type="button"
          onClick={() => onSexChange('male')}
          aria-pressed={sex === 'male'}
          aria-label="Male anatomy"
          title="Male"
          className={`flex h-9 w-9 items-center justify-center rounded-full transition-all duration-300 ${
            sex === 'male'
              ? 'bg-[#9D7BFF] text-white shadow-[0_6px_14px_-4px_rgba(157,123,255,0.7)]'
              : 'bg-white text-[#9CA3AF] hover:bg-[#F3F4F8] hover:text-[#141519]'
          }`}
        >
          <MaleGlyph className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => onSexChange('female')}
          aria-pressed={sex === 'female'}
          aria-label="Female anatomy"
          title="Female"
          className={`flex h-9 w-9 items-center justify-center rounded-full transition-all duration-300 ${
            sex === 'female'
              ? 'bg-[#9D7BFF] text-white shadow-[0_6px_14px_-4px_rgba(157,123,255,0.7)]'
              : 'bg-white text-[#9CA3AF] hover:bg-[#F3F4F8] hover:text-[#141519]'
          }`}
        >
          <FemaleGlyph className="h-5 w-5" />
        </button>
      </div>

      {/* Top-Right: Layers Button & Frosted Popover */}
      <div ref={popoverRef} className="absolute right-3 top-3 z-30">
        <button
          type="button"
          onClick={() => setLayersOpen((open) => !open)}
          aria-expanded={layersOpen}
          aria-label="Toggle anatomy layers"
          className={`flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold shadow-[0_8px_24px_-8px_rgba(20,21,25,0.12)] backdrop-blur-md transition-all duration-300 ${
            layersOpen
              ? 'bg-[#141519] text-white'
              : 'bg-white/90 text-[#141519] hover:bg-white'
          }`}
        >
          <Layers className="h-3.5 w-3.5" />
          <span>Layers</span>
          <span
            className={`inline-flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-bold transition-colors ${
              layersOpen
                ? 'bg-[#9D7BFF] text-white'
                : 'bg-[#F3F4F8] text-[#6B7280]'
            }`}
          >
            {activeLayerCount}
          </span>
        </button>

        {layersOpen && (
          <div className="absolute right-0 mt-2 w-56 origin-top-right rounded-[22px] border border-white/80 bg-white/85 p-3 shadow-[0_18px_40px_-14px_rgba(20,21,25,0.16)] backdrop-blur-xl transition-all duration-300">
            <div className="mb-2 flex items-center justify-between px-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                Anatomy Layers
              </span>
              <span className="text-[11px] font-medium text-[#9CA3AF]">
                {activeLayerCount}/{LAYER_ITEMS.length}
              </span>
            </div>
            <div className="flex flex-col gap-1">
              {LAYER_ITEMS.map((item) => {
                const enabled = layers[item.id];
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="switch"
                    aria-checked={enabled}
                    onClick={() => onToggleLayer(item.id)}
                    className="flex w-full items-center justify-between rounded-xl px-2 py-1.5 text-left transition-colors duration-200 hover:bg-[#F3F4F8]/80"
                  >
                    <span className="flex items-center gap-2.5">
                      <span
                        className="h-2.5 w-2.5 rounded-full transition-transform duration-300"
                        style={{
                          backgroundColor: item.color,
                          boxShadow: enabled ? `0 0 0 4px ${item.ring}` : 'none',
                          transform: enabled ? 'scale(1.05)' : 'scale(0.9)',
                        }}
                      />
                      <span
                        className={`text-xs font-medium transition-colors ${
                          enabled ? 'text-[#141519]' : 'text-[#9CA3AF]'
                        }`}
                      >
                        {item.label}
                      </span>
                    </span>
                    <span
                      className={`relative inline-flex h-4.5 w-8 shrink-0 items-center rounded-full p-0.5 transition-colors duration-300 ${
                        enabled ? 'bg-[#9D7BFF]' : 'bg-[#E5E7EB]'
                      }`}
                      style={{ height: '18px', width: '32px' }}
                    >
                      <span
                        className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform duration-300 ${
                          enabled ? 'translate-x-3.5' : 'translate-x-0'
                        }`}
                      />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Bottom-Left: Zoom Controls */}
      <div className="absolute bottom-3 left-3 z-30 flex flex-col gap-2">
        <button
          type="button"
          onClick={handleZoomOut}
          disabled={zoom <= MIN_ZOOM}
          aria-label="Zoom out"
          title="Zoom out"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#141519] shadow-[0_8px_22px_-8px_rgba(20,21,25,0.16)] transition-all duration-200 hover:bg-[#F3F4F8] active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Minus className="h-4 w-4 stroke-[2.25]" />
        </button>
        <button
          type="button"
          onClick={handleZoomIn}
          disabled={zoom >= MAX_ZOOM}
          aria-label="Zoom in"
          title="Zoom in"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#141519] shadow-[0_8px_22px_-8px_rgba(20,21,25,0.16)] transition-all duration-200 hover:bg-[#F3F4F8] active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Plus className="h-4 w-4 stroke-[2.25]" />
        </button>
      </div>

      {/* Scalable Anatomy Figure Container */}
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[28px] py-2">
        <div
          className="relative aspect-[511/1054] h-[540px] max-h-[82vh] transition-transform duration-300 ease-out lg:h-[600px]"
          style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
        >
          {/* Base Muscular Écorché Image */}
          <img
            src={sex === 'male' ? '/anatomy-male.png' : '/anatomy-female.png'}
            alt={`${sex === 'male' ? 'Male' : 'Female'} human anatomy model`}
            draggable={false}
            className="pointer-events-none h-full w-full select-none object-contain transition-all duration-500"
            style={{
              opacity: layers.muscular ? 1 : 0.14,
              filter: layers.muscular
                ? 'drop-shadow(0 16px 24px rgba(20,21,25,0.08))'
                : 'grayscale(85%) contrast(0.9)',
            }}
          />

          {/* Overlay 1: Skeletal Layer */}
          <svg
            viewBox="0 0 200 412"
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-500 ${
              layers.skeletal ? 'opacity-90' : 'opacity-0'
            }`}
          >
            <g
              fill="none"
              stroke="#F8FAFC"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ filter: 'drop-shadow(0 0 4px rgba(226,232,240,0.9))' }}
            >
              {/* Skull contour */}
              <ellipse cx="100" cy="30" rx="14" ry="18" strokeWidth="1.4" strokeOpacity="0.6" />
              {/* Clavicles */}
              <path d="M68 78 Q86 73 100 79 Q114 73 132 78" strokeWidth="2.4" strokeOpacity="0.85" />
              {/* Sternum */}
              <line x1="100" y1="80" x2="100" y2="122" strokeWidth="3.2" strokeOpacity="0.85" />
              {/* Ribcage */}
              <path d="M100 88 Q79 86 75 96 Q79 102 99 98" strokeWidth="1.6" strokeOpacity="0.7" />
              <path d="M100 88 Q121 86 125 96 Q121 102 101 98" strokeWidth="1.6" strokeOpacity="0.7" />
              <path d="M100 98 Q75 97 73 109 Q79 114 99 110" strokeWidth="1.6" strokeOpacity="0.65" />
              <path d="M100 98 Q125 97 127 109 Q121 114 101 110" strokeWidth="1.6" strokeOpacity="0.65" />
              <path d="M100 109 Q76 109 76 121 Q82 126 99 121" strokeWidth="1.5" strokeOpacity="0.6" />
              <path d="M100 109 Q124 109 124 121 Q118 126 101 121" strokeWidth="1.5" strokeOpacity="0.6" />
              <path d="M98 121 Q81 122 80 132" strokeWidth="1.4" strokeOpacity="0.5" />
              <path d="M102 121 Q119 122 120 132" strokeWidth="1.4" strokeOpacity="0.5" />
              {/* Pelvis */}
              <path
                d="M72 178 C66 168 82 164 100 170 C118 164 134 168 128 178 C124 190 112 198 100 198 C88 198 76 190 72 178 Z"
                strokeWidth="2.2"
                strokeOpacity="0.78"
              />
              {/* Left & Right Femurs */}
              <line x1="82" y1="196" x2="77" y2="286" strokeWidth="3.2" strokeOpacity="0.75" />
              <line x1="118" y1="196" x2="123" y2="286" strokeWidth="3.2" strokeOpacity="0.75" />
              {/* Kneecaps (Patellae) */}
              <circle cx="77" cy="292" r="5.5" fill="rgba(248,250,252,0.4)" strokeWidth="1.8" />
              <circle cx="123" cy="292" r="5.5" fill="rgba(248,250,252,0.4)" strokeWidth="1.8" />
              {/* Tibiae */}
              <line x1="77" y1="298" x2="76" y2="375" strokeWidth="2.2" strokeOpacity="0.62" />
              <line x1="123" y1="298" x2="124" y2="375" strokeWidth="2.2" strokeOpacity="0.62" />
            </g>
          </svg>

          {/* Overlay 2: Digestive Layer */}
          <svg
            viewBox="0 0 200 412"
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-500 ${
              layers.digestive ? 'opacity-95' : 'opacity-0'
            }`}
          >
            <defs>
              <radialGradient id="digestiveGlow" cx="46%" cy="44%" r="36%">
                <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.55" />
                <stop offset="65%" stopColor="#FBBF24" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
              </radialGradient>
            </defs>
            <g className={layers.digestive ? 'animate-pulse' : ''}>
              <ellipse cx="96" cy="158" rx="34" ry="38" fill="url(#digestiveGlow)" />
              {/* Esophagus */}
              <path
                d="M100 72 L100 120 Q100 129 92 134"
                fill="none"
                stroke="#F59E0B"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeOpacity="0.7"
              />
              {/* Stomach J-shape */}
              <path
                d="M92 134 C76 135 72 156 84 166 C94 174 109 167 109 156 C109 149 102 145 96 144"
                fill="rgba(251,191,36,0.28)"
                stroke="#D97706"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* GI tract loops */}
              <path
                d="M80 174 C76 178 78 190 88 188 L112 184 C122 182 124 196 112 198 L86 202 C78 203 78 212 90 212 L114 210 C122 210 122 219 112 221"
                fill="none"
                stroke="#F59E0B"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeOpacity="0.65"
                className={layers.digestive ? 'animate-dash-flow' : ''}
              />
            </g>
          </svg>

          {/* Overlay 3: Cardiovascular Layer */}
          <svg
            viewBox="0 0 200 412"
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-500 ${
              layers.cardiovascular ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <defs>
              <radialGradient id="heartAura" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#F43F5E" stopOpacity="0.65" />
                <stop offset="50%" stopColor="#9D7BFF" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#F43F5E" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Pulsing Heart Aura */}
            <circle
              cx="92"
              cy="104"
              r="22"
              fill="url(#heartAura)"
              className={layers.cardiovascular ? 'animate-heartbeat' : ''}
              style={{ transformOrigin: '92px 104px' }}
            />
            <circle
              cx="92"
              cy="104"
              r="11"
              fill="none"
              stroke="#F43F5E"
              strokeWidth="1.4"
              strokeOpacity="0.7"
              className={layers.cardiovascular ? 'animate-pulse-ring' : ''}
              style={{ transformOrigin: '92px 104px' }}
            />

            {/* Subtle Base Arteries */}
            <g fill="none" stroke="#F43F5E" strokeOpacity="0.25" strokeWidth="1.8" strokeLinecap="round">
              <path d="M92 104 C98 92 101 82 100 54" />
              <path d="M92 104 L98 182" />
              <path d="M98 182 L82 260 L77 338" />
              <path d="M98 182 L118 260 L123 338" />
              <path d="M96 86 Q70 88 54 114 L38 176" />
              <path d="M100 86 Q130 88 146 114 L162 176" />
            </g>

            {/* Animated Flow Lines */}
            <g
              fill="none"
              strokeWidth="1.6"
              strokeLinecap="round"
              className={layers.cardiovascular ? 'animate-dash-flow' : ''}
            >
              <path d="M92 104 C98 92 101 82 100 54" stroke="#FB7185" />
              <path d="M92 104 L98 182" stroke="#F43F5E" />
              <path d="M98 182 L82 260 L77 338" stroke="#9D7BFF" strokeOpacity="0.85" />
              <path d="M98 182 L118 260 L123 338" stroke="#9D7BFF" strokeOpacity="0.85" />
              <path d="M96 86 Q70 88 54 114 L38 176" stroke="#FB7185" strokeOpacity="0.85" />
              <path d="M100 86 Q130 88 146 114 L162 176" stroke="#FB7185" strokeOpacity="0.85" />
            </g>
          </svg>

          {/* Overlay 4: Nervous Layer */}
          <svg
            viewBox="0 0 200 412"
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-500 ${
              layers.nervous ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <g
              fill="none"
              strokeLinecap="round"
              style={{ filter: 'drop-shadow(0 0 3px rgba(124,58,237,0.65))' }}
            >
              {/* Brain glow */}
              <circle
                cx="100"
                cy="24"
                r="10"
                fill="rgba(34,211,238,0.2)"
                stroke="#22D3EE"
                strokeWidth="1.2"
              />
              {/* Central Spinal Cord */}
              <path
                d="M100 34 L100 185"
                stroke="#7C3AED"
                strokeWidth="2.4"
                strokeOpacity="0.85"
              />
              {/* Branching Neural Pathways */}
              <g className={layers.nervous ? 'animate-dash-flow' : ''} strokeWidth="1.35">
                <path d="M100 72 Q72 80 56 108 L40 168 L28 212" stroke="#22D3EE" />
                <path d="M100 72 Q128 80 144 108 L160 168 L172 212" stroke="#22D3EE" />
                <path d="M100 100 Q80 106 72 120" stroke="#A78BFA" />
                <path d="M100 100 Q120 106 128 120" stroke="#A78BFA" />
                <path d="M100 128 Q82 135 76 148" stroke="#22D3EE" />
                <path d="M100 128 Q118 135 124 148" stroke="#22D3EE" />
                <path d="M100 185 Q82 204 79 258 L75 344" stroke="#A78BFA" />
                <path d="M100 185 Q118 204 121 258 L125 344" stroke="#A78BFA" />
              </g>
            </g>
          </svg>

          {/* Overlay 5: Clean Clickable Organ Hit Areas (No Visible Icons) */}
          <div
            className={`absolute inset-0 transition-opacity duration-300 ${
              layers.hotspots ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
            }`}
          >
            {HOTSPOTS.map((spot) => {
              const isActive = activeRegion === spot.id;

              return (
                <div
                  key={spot.id}
                  style={{ left: spot.x, top: spot.y }}
                  className="group absolute -translate-x-1/2 -translate-y-1/2"
                >
                  <button
                    type="button"
                    onClick={() => onSelectRegion(spot.id)}
                    aria-label={`Inspect ${spot.label}`}
                    aria-pressed={isActive}
                    className="relative flex h-10 w-10 items-center justify-center rounded-full bg-transparent focus:outline-none"
                  />

                  {/* Hover Tooltip */}
                  <span
                    className={`pointer-events-none absolute top-1/2 z-40 -translate-y-1/2 whitespace-nowrap rounded-full bg-[#141519]/90 px-2.5 py-1 text-[11px] font-medium text-white opacity-0 shadow-md transition-all duration-200 group-hover:opacity-100 ${
                      spot.tooltipSide === 'right'
                        ? 'left-full ml-2 -translate-x-1 group-hover:translate-x-0'
                        : 'right-full mr-2 translate-x-1 group-hover:translate-x-0'
                    }`}
                  >
                    {spot.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AnatomyViewer;
