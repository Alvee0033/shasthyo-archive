'use client';

import React, { useEffect, useState } from 'react';
import { ArrowUpRight, FileText, Plus, X } from 'lucide-react';
import type { RegionBiomarker } from '@/data/mockHealthData';

export interface ConditionsBentoProps {
  region: RegionBiomarker;
  customConditions?: string[];
  onAddCondition?: (regionId: RegionBiomarker['id'], conditionName: string) => void;
  onSelectCondition?: (name: string) => void;
}

export function ConditionsBento({
  region,
  customConditions = [],
  onAddCondition,
  onSelectCondition,
}: ConditionsBentoProps) {
  const cluster = region.conditions;
  const [selected, setSelected] = useState<string>(cluster.featuredFullName);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [newConditionText, setNewConditionText] = useState('');

  useEffect(() => {
    setSelected(region.conditions.featuredFullName);
    setAddModalOpen(false);
    setReportModalOpen(false);
  }, [region.id, region.conditions.featuredFullName]);

  const handleSelect = (name: string) => {
    setSelected(name);
    onSelectCondition?.(name);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newConditionText.trim()) return;
    onAddCondition?.(region.id, newConditionText.trim());
    handleSelect(newConditionText.trim());
    setNewConditionText('');
    setAddModalOpen(false);
  };

  return (
    <section className="relative flex flex-col gap-2.5">
      <div className="relative grid grid-cols-[1fr_auto] items-stretch gap-3">
        {/* Left & center cluster */}
        <div className="relative flex min-w-0 flex-col gap-3">
          <div className="relative flex items-start gap-3">
            <div className="flex w-[46%] min-w-0 flex-col gap-3">
              {/* Top pill tag */}
              <button
                type="button"
                onClick={() => handleSelect(cluster.topChip)}
                className={`inline-flex w-full items-center justify-center truncate rounded-2xl px-3.5 py-2.5 text-[12px] font-medium transition-all duration-200 ${
                  selected === cluster.topChip
                    ? 'bg-[#141519] text-white shadow-float'
                    : 'bg-[#E5E7EB]/70 text-[#141519] hover:bg-[#E5E7EB]'
                }`}
              >
                {cluster.topChip}
              </button>

              {/* System summary white card */}
              <div
                onClick={() => handleSelect(cluster.systemCardTitleLines.join(' '))}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSelect(cluster.systemCardTitleLines.join(' '));
                  }
                }}
                className={`flex cursor-pointer flex-col justify-between rounded-[24px] bg-white p-4 shadow-card transition-all duration-200 ${
                  selected === cluster.systemCardTitleLines.join(' ')
                    ? 'ring-2 ring-[#9D7BFF]/45'
                    : 'hover:shadow-float'
                }`}
              >
                <div>
                  <p className="text-[11px] font-medium text-[#9CA3AF]">
                    {customConditions.length > 0
                      ? `${cluster.systemCardLabel} + ${customConditions.length}`
                      : cluster.systemCardLabel}
                  </p>
                  <h3 className="mt-1 text-[17px] font-medium leading-[1.18] tracking-tight text-[#141519]">
                    {cluster.systemCardTitleLines[0]}
                    <br />
                    {cluster.systemCardTitleLines[1]}
                  </h3>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Add clinical condition or finding"
                    title="Log clinical finding"
                    onClick={(e) => {
                      e.stopPropagation();
                      setAddModalOpen((prev) => !prev);
                      setReportModalOpen(false);
                    }}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-[#9D7BFF] text-white shadow-violetGlow transition-transform duration-200 hover:scale-105"
                  >
                    <Plus className="h-4 w-4 stroke-[2.2]" />
                  </button>
                  <button
                    type="button"
                    aria-label="View full verified clinical report"
                    title="Open verified lab sheet"
                    onClick={(e) => {
                      e.stopPropagation();
                      setReportModalOpen((prev) => !prev);
                      setAddModalOpen(false);
                    }}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-[#9D7BFF] text-white shadow-violetGlow transition-transform duration-200 hover:scale-105"
                  >
                    <FileText className="h-3.5 w-3.5 stroke-[2]" />
                  </button>
                </div>
              </div>
            </div>

            {/* Overlapping featured purple gradient card */}
            <div
              onClick={() => handleSelect(cluster.featuredFullName)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleSelect(cluster.featuredFullName);
                }
              }}
              style={{
                background: 'linear-gradient(135deg, #A78BFA 0%, #8B5CF6 100%)',
              }}
              className={`relative -ml-2 z-10 flex min-h-[168px] flex-1 cursor-pointer flex-col justify-between rounded-[24px] p-4 text-white shadow-violetGlow transition-all duration-200 ${
                selected === cluster.featuredFullName
                  ? 'scale-[1.01] ring-2 ring-white/70'
                  : 'hover:scale-[1.01]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-[11px] font-medium text-white/85">{cluster.featuredStatus}</span>
                <button
                  type="button"
                  aria-label="Open clinical report"
                  onClick={(e) => {
                    e.stopPropagation();
                    setReportModalOpen(true);
                  }}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/25 text-white backdrop-blur-sm transition-transform duration-200 hover:scale-105 hover:bg-white/35"
                >
                  <ArrowUpRight className="h-3.5 w-3.5 stroke-[2.2]" />
                </button>
              </div>

              <div className="mt-2 flex items-end justify-between gap-2">
                <h3 className="text-[16px] font-semibold leading-[1.2] tracking-tight text-white">
                  {cluster.featuredTitleLines.map((line, i) => (
                    <React.Fragment key={line}>
                      {line}
                      {i < cluster.featuredTitleLines.length - 1 && <br />}
                    </React.Fragment>
                  ))}
                </h3>

                <button
                  type="button"
                  aria-label="Add clinical note"
                  onClick={(e) => {
                    e.stopPropagation();
                    setAddModalOpen(true);
                  }}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#8B5CF6] shadow-sm transition-transform duration-200 hover:scale-105"
                >
                  <Plus className="h-4 w-4 stroke-[2.4]" />
                </button>
              </div>
            </div>
          </div>

          {/* Bottom row of horizontal chips */}
          <div className="grid grid-cols-2 gap-2.5">
            {cluster.bottomChips.map((chip) => {
              const isSelected = selected === chip;
              return (
                <button
                  key={chip}
                  type="button"
                  onClick={() => handleSelect(chip)}
                  className={`truncate rounded-2xl px-3.5 py-2.5 text-center text-[12px] font-medium transition-all duration-200 ${
                    isSelected
                      ? 'bg-[#141519] text-white shadow-float'
                      : 'bg-[#E5E7EB]/70 text-[#141519] hover:bg-[#E5E7EB]'
                  }`}
                >
                  {chip}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right side: two vertical rotated pill chips */}
        <div className="flex items-stretch gap-2">
          {cluster.verticalChips.map((chip) => {
            const isSelected = selected === chip;
            return (
              <button
                key={chip}
                type="button"
                onClick={() => handleSelect(chip)}
                className={`vertical-text-chip flex items-center justify-center rounded-[20px] px-2.5 py-3 text-[11px] font-medium leading-tight tracking-tight transition-all duration-200 ${
                  isSelected
                    ? 'bg-[#141519] text-white shadow-float'
                    : 'bg-[#E5E7EB]/70 text-[#141519] hover:bg-[#E5E7EB]'
                }`}
              >
                <span className="whitespace-nowrap">{chip}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* User-added custom condition chips */}
      {customConditions.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {customConditions.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => handleSelect(item)}
              className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${
                selected === item
                  ? 'bg-[#141519] text-white'
                  : 'bg-white text-[#6D28D9] shadow-sm'
              }`}
            >
              + {item}
            </button>
          ))}
        </div>
      )}

      {/* Add Finding Inline Drawer */}
      {addModalOpen && (
        <form
          onSubmit={handleAddSubmit}
          className="flex items-center gap-2 rounded-2xl bg-white p-3 shadow-card"
        >
          <input
            type="text"
            autoFocus
            required
            value={newConditionText}
            onChange={(e) => setNewConditionText(e.target.value)}
            placeholder={`Add ${region.label} diagnosis or clinical tag…`}
            className="flex-1 rounded-xl bg-[#F3F4F8] px-3 py-1.5 text-xs text-[#141519] outline-none focus:ring-1 focus:ring-[#9D7BFF]"
          />
          <button
            type="submit"
            className="rounded-xl bg-[#9D7BFF] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#8B5CF6]"
          >
            Add
          </button>
          <button
            type="button"
            onClick={() => setAddModalOpen(false)}
            className="rounded-full p-1 text-[#6B7280] hover:bg-[#F3F4F8]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </form>
      )}

      {/* Verified Lab Report Sheet Drawer */}
      {reportModalOpen && (
        <div className="rounded-[24px] bg-white p-4 shadow-float ring-1 ring-[#ECEEF3]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#9D7BFF]">
                Verified Clinical Panel · {region.date}
              </p>
              <h4 className="text-sm font-semibold text-[#141519]">
                {region.label} ({region.verifiedLab})
              </h4>
            </div>
            <button
              type="button"
              onClick={() => setReportModalOpen(false)}
              className="rounded-full p-1 text-[#6B7280] hover:bg-[#F3F4F8]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-2.5 divide-y divide-[#F3F4F8] text-xs">
            {region.labPanel.map((m) => (
              <div key={m.code} className="flex items-center justify-between py-1.5">
                <span className="font-medium text-[#141519]">{m.name}</span>
                <span className="font-semibold text-[#141519]">
                  {m.value} <span className="font-normal text-[#6B7280]">{m.unit}</span>{' '}
                  <span className="text-[10.5px] font-normal text-[#9CA3AF]">({m.refRange})</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
