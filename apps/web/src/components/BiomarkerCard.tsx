"use client";

import { useState } from "react";
import { CalendarPlus, Check, FileUp, Maximize2, Minimize2, Printer } from "lucide-react";
import type { RegionBiomarker } from "@/data/mockHealthData";

export interface BiomarkerCardProps {
  region: RegionBiomarker;
  onAddToPlan?: (region: RegionBiomarker) => void;
  onLogResult?: (regionId: RegionBiomarker["id"], newValue: string, newNote?: string) => void;
  addedToPlan?: boolean;
}

const STATUS_BADGE_STYLES: Record<RegionBiomarker["status"], string> = {
  critical: "bg-[#F43F5E]/10 text-[#F43F5E]",
  warning: "bg-[#FBBF24]/15 text-[#B45309]",
  normal: "bg-[#10B981]/10 text-[#059669]",
};

const DELTA_COLOR_STYLES: Record<RegionBiomarker["status"], string> = {
  critical: "text-[#F43F5E]",
  warning: "text-[#D97706]",
  normal: "text-[#059669]",
};

export function BiomarkerCard({
  region,
  onAddToPlan,
  onLogResult,
  addedToPlan = false,
}: BiomarkerCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [logOpen, setLogOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [inputNote, setInputNote] = useState("");

  const deltaArrow = region.trend === "up" ? "▲" : "▼";

  const handleSaveLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    onLogResult?.(region.id, inputValue.trim(), inputNote.trim() || undefined);
    setInputValue("");
    setInputNote("");
    setLogOpen(false);
  };

  return (
    <section
      aria-label="Biomarker and clinical details"
      className="relative rounded-[24px] bg-white p-4 shadow-card transition-all duration-300 sm:rounded-[28px] sm:p-6"
    >
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-label={expanded ? "Collapse clinical details" : "Expand full lab panel"}
        title={expanded ? "Collapse panel" : "View full organ lab panel & actions"}
        className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-[#9D7BFF] text-white shadow-violetGlow transition-all duration-200 hover:scale-105 hover:bg-[#8B5CF6]"
      >
        {expanded ? (
          <Minimize2 className="h-4 w-4" strokeWidth={2.2} />
        ) : (
          <Maximize2 className="h-4 w-4" strokeWidth={2.2} />
        )}
      </button>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
        <div className="relative z-10 w-full shrink-0 rounded-[24px] border border-white/80 bg-white/88 p-4 shadow-float backdrop-blur-xl transition-all duration-300 lg:-ml-14 lg:w-[172px]">
          <p className="text-[13px] font-medium leading-snug text-[#141519]">
            {region.biomarker}
          </p>

          <div className="mt-3 flex items-end justify-between gap-2">
            <span className="text-[30px] font-semibold leading-none tracking-tight text-[#141519]">
              {region.value}
            </span>

            <div className="flex flex-col items-end leading-tight">
              <span
                className={`text-[12px] font-semibold ${DELTA_COLOR_STYLES[region.status]}`}
              >
                {region.delta} {deltaArrow}
              </span>
              <span className="mt-0.5 text-[11px] font-medium text-[#6B7280]">
                {region.unit}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-1 items-baseline justify-between gap-3 pr-10 lg:pb-1 lg:pr-0">
          <div>
            <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[#9D7BFF]">
              {region.label}
            </span>
            <h3 className="text-[15px] font-semibold text-[#141519]">
              Clinical Details
            </h3>
          </div>
          <span className="text-[28px] font-medium leading-none tracking-tight text-[#C7CAD4]">
            {region.date}
          </span>
        </div>
      </div>

      <p className="mt-3.5 text-[12.5px] leading-relaxed text-[#6B7280]">
        {region.note}
      </p>

      {/* Compact Real Clinical Action Strip */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#F3F4F8] pt-3">
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className="rounded-full bg-[#F3F4F8] px-2.5 py-1 text-[#6B7280]">
            Ref: <strong className="text-[#141519]">{region.referenceRange}</strong>
          </span>
          <span
            className={`rounded-full px-2.5 py-1 font-semibold capitalize ${STATUS_BADGE_STYLES[region.status]}`}
          >
            {region.status}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setLogOpen((prev) => !prev)}
            className="inline-flex items-center gap-1 rounded-full bg-[#F3F4F8] px-2.5 py-1 text-[11px] font-semibold text-[#141519] transition-colors hover:bg-[#E5E7EB]"
          >
            <FileUp className="h-3 w-3 text-[#9D7BFF]" />
            <span>Log Result</span>
          </button>
          <button
            type="button"
            onClick={() => onAddToPlan?.(region)}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all ${
              addedToPlan
                ? "bg-[#10B981]/15 text-[#059669]"
                : "bg-[#141519] text-white hover:bg-[#2B2D35]"
            }`}
          >
            {addedToPlan ? (
              <>
                <Check className="h-3 w-3" />
                <span>In Plan</span>
              </>
            ) : (
              <>
                <CalendarPlus className="h-3 w-3 text-[#C4B5FD]" />
                <span>Plan Test</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Inline Log New Lab Reading Form */}
      {logOpen && (
        <form
          onSubmit={handleSaveLog}
          className="mt-3 rounded-2xl bg-[#F3F4F8] p-3 text-xs"
        >
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <input
              type="text"
              required
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={`New ${region.biomarker} (${region.unit})`}
              className="w-full rounded-xl bg-white px-3 py-2 text-xs font-medium text-[#141519] outline-none ring-1 ring-[#E5E7EB] focus:ring-[#9D7BFF] sm:w-40 sm:py-1.5"
            />
            <input
              type="text"
              value={inputNote}
              onChange={(e) => setInputNote(e.target.value)}
              placeholder="Lab / clinical note (optional)"
              className="flex-1 rounded-xl bg-white px-3 py-2 text-xs text-[#141519] outline-none ring-1 ring-[#E5E7EB] focus:ring-[#9D7BFF] sm:py-1.5"
            />
            <button
              type="submit"
              className="rounded-xl bg-[#9D7BFF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#8B5CF6] sm:px-3 sm:py-1.5"
            >
              Save
            </button>
          </div>
        </form>
      )}

      {/* Expanded Full Organ Lab Panel & Follow-up Recommendation */}
      {expanded && (
        <div className="mt-4 space-y-3 border-t border-[#ECEEF3] pt-4 text-[12px]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
              {region.verifiedLab} · {region.orderingDoctor}
            </span>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1 rounded-full bg-[#F3F4F8] px-2.5 py-1 text-[11px] font-semibold text-[#141519] hover:bg-[#E5E7EB]"
            >
              <Printer className="h-3 w-3" />
              <span>Print PDF</span>
            </button>
          </div>

          <div className="divide-y divide-[#ECEEF3] rounded-2xl bg-[#F8F9FC] px-3.5 py-2">
            {region.labPanel.map((row) => (
              <div key={row.code} className="flex items-center justify-between py-1.5">
                <div>
                  <span className="font-semibold text-[#141519]">{row.name}</span>
                  <span className="ml-1.5 text-[10.5px] text-[#9CA3AF]">({row.code})</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-[#9CA3AF]">Ref {row.refRange}</span>
                  <span className="font-semibold text-[#141519]">
                    {row.value} <span className="font-normal text-[#6B7280]">{row.unit}</span>
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${STATUS_BADGE_STYLES[row.status]}`}
                  >
                    {row.status}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-[#F3F0FF] p-3 text-[11.5px] text-[#141519]">
            <p className="font-semibold text-[#6D28D9]">
              Recommended Follow-up: {region.recommendedTest.testName}
            </p>
            <p className="mt-0.5 text-[#6B7280]">
              {region.recommendedTest.scheduleHint} · {region.recommendedTest.suggestedLab} ·{" "}
              {region.recommendedTest.prepNote}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
