"use client";

import type { BiologicalSex, PatientSummary } from "@/data/mockHealthData";

export interface PatientSummaryCardProps {
  patient: PatientSummary;
  sex: BiologicalSex;
  avatarUrl?: string | null;
}

interface StatChipProps {
  value: string;
  label: string;
}

function StatChip({ value, label }: StatChipProps) {
  return (
    <div className="rounded-full bg-[#F3F4F8] px-3 py-1.5 text-[11px] leading-none text-[#6B7280] whitespace-nowrap">
      <span className="font-semibold text-[#141519]">{value}</span>
      <span>{label}</span>
    </div>
  );
}

export function PatientSummaryCard({ patient, sex, avatarUrl }: PatientSummaryCardProps) {
  return (
    <section
      aria-label="Patient summary"
      className="rounded-[28px] bg-white p-5 shadow-card"
    >
      <div className="flex items-center gap-3.5">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#141519] ring-2 ring-[#F3F4F8]">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={patient.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <svg
              viewBox="0 0 48 48"
              className="h-full w-full"
              role="img"
              aria-label={patient.name}
            >
              <rect width="48" height="48" fill="#1E2028" />
              <circle cx="24" cy="19" r="8" fill="#F1C7A8" />
              <path
                d="M15 18.5c0-6 4.2-9.5 9-9.5s9 3.5 9 9.5c-1.8-2.6-4.8-3.8-9-3.8s-7.2 1.2-9 3.8z"
                fill="#141519"
              />
              <path
                d="M8.5 46c1.5-9 7.8-13.5 15.5-13.5S38 37 39.5 46"
                fill="#2B2E38"
              />
              <path
                d="M19 32.8L24 38l5-5.2"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </div>

        <div className="min-w-0">
          <h2 className="truncate text-[17px] font-semibold tracking-tight text-[#141519]">
            {patient.name}
          </h2>
          <p className="mt-0.5 text-[13px] font-normal text-[#6B7280]">
            {patient.age} year, {sex}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-1.5 xl:flex-nowrap">
        <StatChip value={patient.bloodType} label="(Blood type)" />
        <StatChip value={String(patient.weightKg)} label="(Weight kg)" />
        <StatChip value={String(patient.heightCm)} label=" (Height cm)" />
        <StatChip value={String(patient.bmi)} label="(BMI)" />
      </div>
    </section>
  );
}
