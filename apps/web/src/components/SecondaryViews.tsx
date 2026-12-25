"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Check,
  CheckCircle2,
  Download,
  FileText,
  FlaskConical,
  HeartPulse,
  MapPin,
  Pill,
  Plus,
  Printer,
  Share2,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import type { RealLayerId } from "@/components/AnatomyViewer3D";
import { DoctorsView } from "@/components/DoctorsView";
import { MessagesView } from "@/components/MessagesView";
import { MyProfileView, SettingsView } from "@/components/ProfileSettingsViews";
import {
  BODY_REGIONS,
  HEALTH_PLAN,
  NEARBY_FACILITIES,
  ORGAN_ORDER,
  PATIENT_SUMMARY,
  type BiologicalSex,
  type BodyRegionId,
  type HealthPlanItem,
  type NavTab,
  type RegionBiomarker,
} from "@/data/mockHealthData";

const AnatomyViewer3D = dynamic(
  () => import("@/components/AnatomyViewer3D").then((m) => m.AnatomyViewer3D),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[420px] w-full items-center justify-center rounded-[28px] lg:h-[640px]">
        <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#9D7BFF] border-t-transparent" />
      </div>
    ),
  }
);

export interface SecondaryViewsProps {
  activeTab: Exclude<NavTab, "Test result">;
  sex: BiologicalSex;
  onSexChange?: (sex: BiologicalSex) => void;
  regionsMap?: Record<BodyRegionId, RegionBiomarker>;
  planItems?: readonly HealthPlanItem[];
  onInspectOrgan?: (organId: BodyRegionId) => void;
  onJumpToTestResult: () => void;
  mobileChatOpen?: boolean;
  onMobileChatOpenChange?: (open: boolean) => void;
  avatarUrl?: string | null;
  onAvatarChange?: (url: string | null) => void;
}

function DashboardOverview({
  sex,
  onSexChange,
  regionsMap = BODY_REGIONS,
  planItems = HEALTH_PLAN,
  onInspectOrgan,
  onJumpToTestResult,
}: {
  sex: BiologicalSex;
  onSexChange?: (sex: BiologicalSex) => void;
  regionsMap?: Record<BodyRegionId, RegionBiomarker>;
  planItems?: readonly HealthPlanItem[];
  onInspectOrgan?: (organId: BodyRegionId) => void;
  onJumpToTestResult: () => void;
}) {
  const [previewOrgan, setPreviewOrgan] = useState<BodyRegionId>("heart");
  const [radiusKm, setRadiusKm] = useState<number>(3);
  const [shareCopied, setShareCopied] = useState(false);
  const [dashLayers, setDashLayers] = useState<Record<RealLayerId, boolean>>({
    muscles: true,
    organs: true,
    vessels: true,
    skeleton: true,
    nerves: true,
    skin: true,
    hotspots: true,
  });

  const regions = ORGAN_ORDER.map((id) => regionsMap[id]);
  const criticalCount = regions.filter((r) => r.status === "critical").length;
  const warningCount = regions.filter((r) => r.status === "warning").length;
  const activePreview = regionsMap[previewOrgan];
  const nearbyFiltered = NEARBY_FACILITIES.filter((f) => f.distanceKm <= radiusKm);

  const statusDot: Record<RegionBiomarker["status"], string> = {
    critical: "bg-[#F43F5E]",
    warning: "bg-[#F59E0B]",
    normal: "bg-[#10B981]",
  };

  const timelineEvents = [
    {
      date: "03.01",
      title: "Cardiovascular Blood Panel",
      detail: "hs-CRP 15 mg/L · Square Heart Centre",
      tone: "critical" as const,
      organId: "heart" as BodyRegionId,
    },
    {
      date: "02.28",
      title: "Hepatic & Metabolic Screen",
      detail: "ALT 48 U/L, HbA1c 5.3% · Shasthyo Lab",
      tone: "warning" as const,
      organId: "liver" as BodyRegionId,
    },
    {
      date: "02.27",
      title: "Renal & Musculoskeletal Review",
      detail: "eGFR 98 mL/min, CK 186 U/L · Dr. Samira",
      tone: "normal" as const,
      organId: "kidneys" as BodyRegionId,
    },
  ];

  return (
    <div className="grid grid-cols-1 items-start gap-3.5 sm:gap-4 lg:grid-cols-12">
      <section className="relative order-2 lg:order-1 lg:col-span-4">
        <AnatomyViewer3D
          sex={sex}
          onSexChange={(s) => onSexChange?.(s)}
          activeRegion={previewOrgan}
          onSelectRegion={(organId) => setPreviewOrgan(organId)}
          layers={dashLayers}
          onToggleLayer={(layer) =>
            setDashLayers((prev) => ({ ...prev, [layer]: !prev[layer] }))
          }
        />

        <div className="liquid-glass mt-3 flex items-center justify-between gap-3 rounded-[22px] p-3.5 sm:rounded-[24px] sm:p-4">
          <div className="min-w-0">
            <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#7C3AED]">
              3D Focus · {activePreview.label}
            </p>
            <p className="truncate text-[13px] font-semibold text-[#141519] sm:text-[13.5px]">
              {activePreview.biomarker}: {activePreview.value} {activePreview.unit}
            </p>
            <p className="truncate text-[11px] text-[#6B7280]">{activePreview.verifiedLab}</p>
          </div>
          <button
            type="button"
            onClick={() =>
              onInspectOrgan ? onInspectOrgan(activePreview.id) : onJumpToTestResult()
            }
            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#141519] px-3.5 py-2 text-[11px] font-semibold text-white shadow-sm transition-transform hover:scale-105"
          >
            <span>Inspect</span>
            <ArrowRight className="h-3 w-3 text-[#C4B5FD]" />
          </button>
        </div>
      </section>

      <section className="order-1 flex flex-col gap-3.5 sm:gap-4 lg:order-2 lg:col-span-8">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          <div
            style={{
              background:
                "linear-gradient(135deg, rgba(167,139,250,0.95) 0%, rgba(124,58,237,0.94) 100%)",
            }}
            className="flex flex-col justify-between rounded-[28px] border border-white/60 p-5 text-white shadow-violetGlow backdrop-blur-2xl md:col-span-5"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-semibold backdrop-blur-md">
                  <Sparkles className="h-3 w-3" />
                  Wellness Index
                </span>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-[40px] font-semibold leading-none tracking-tight">84</span>
                  <span className="text-[13px] font-medium text-white/80">/ 100</span>
                </div>
                <p className="mt-1.5 text-[11.5px] text-white/85">
                  {criticalCount} critical · {warningCount} mild alerts · 10/10 organs active
                </p>
              </div>
              <button
                type="button"
                onClick={onJumpToTestResult}
                aria-label="Open full Test result view"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/25 text-white backdrop-blur-md transition-transform hover:scale-105"
              >
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4">
              <div className="mb-1 flex items-center justify-between text-[11px] font-medium text-white/90">
                <span>Health Profile Completeness</span>
                <span>92%</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/25">
                <div className="h-full w-[92%] rounded-full bg-white" />
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-2">
              <span className="rounded-full bg-white/18 px-3 py-1 text-[11px] font-medium backdrop-blur-sm">
                ID: {PATIENT_SUMMARY.healthId}
              </span>
              <button
                type="button"
                onClick={onJumpToTestResult}
                className="inline-flex items-center gap-1 rounded-full bg-white px-3.5 py-1.5 text-[11px] font-semibold text-[#6D28D9] shadow-sm transition-transform hover:scale-105"
              >
                <span>3D Results</span>
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          </div>

          <div className="liquid-glass flex flex-col justify-between rounded-[28px] p-5 md:col-span-7">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#7C3AED]">
                  Personal Health Profile
                </p>
                <h1 className="mt-0.5 text-[19px] font-semibold tracking-tight text-[#141519]">
                  {PATIENT_SUMMARY.name}
                </h1>
                <p className="text-[12px] text-[#6B7280]">
                  {PATIENT_SUMMARY.age} yrs · {sex} · {PATIENT_SUMMARY.location}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <span className="liquid-glass-chip rounded-full px-2.5 py-1 text-[11px] font-semibold text-[#141519]">
                  {PATIENT_SUMMARY.bloodType}
                </span>
                <span className="liquid-glass-chip rounded-full px-2.5 py-1 text-[11px] font-medium text-[#141519]">
                  {PATIENT_SUMMARY.weightKg} kg · {PATIENT_SUMMARY.heightCm} cm
                </span>
                <span className="liquid-glass-chip rounded-full px-2.5 py-1 text-[11px] font-medium text-[#141519]">
                  BMI {PATIENT_SUMMARY.bmi}
                </span>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div className="liquid-glass-chip rounded-2xl px-3 py-2">
                <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#F43F5E]">
                  <AlertTriangle className="h-3 w-3" /> Allergies & Conditions
                </p>
                <p className="mt-0.5 text-[11.5px] font-medium text-[#141519]">
                  Penicillin, Dust Mites · Mild hs-CRP
                </p>
              </div>
              <div className="liquid-glass-chip rounded-2xl px-3 py-2">
                <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#7C3AED]">
                  <ShieldCheck className="h-3 w-3" /> Emergency Contact
                </p>
                <p className="mt-0.5 truncate text-[11.5px] font-medium text-[#141519]">
                  {PATIENT_SUMMARY.emergencyContact}
                </p>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/70 pt-3">
              <span className="text-[11px] font-medium text-[#6B7280]">
                Medical History & Clinical Export
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="liquid-glass-chip inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold text-[#141519] transition-colors hover:bg-white"
                >
                  <Download className="h-3 w-3 text-[#7C3AED]" />
                  <span>PDF Export</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="liquid-glass-chip inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold text-[#141519] transition-colors hover:bg-white"
                >
                  <Printer className="h-3 w-3" />
                  <span>Print</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShareCopied((prev) => !prev)}
                  className="inline-flex items-center gap-1 rounded-full bg-[#141519] px-3 py-1.5 text-[11px] font-semibold text-white transition-transform hover:scale-105"
                >
                  <Share2 className="h-3 w-3 text-[#C4B5FD]" />
                  <span>{shareCopied ? "Consent Link Ready" : "Share ID"}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="liquid-glass rounded-[24px] p-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-[#6B7280]">Heart Rate</span>
              <HeartPulse className="h-3.5 w-3.5 text-[#9D7BFF]" />
            </div>
            <p className="mt-2 text-[24px] font-semibold leading-none text-[#141519]">
              68 <span className="text-[12px] font-normal text-[#6B7280]">bpm</span>
            </p>
            <p className="mt-1.5 text-[11px] font-medium text-[#059669]">Normal sinus</p>
          </div>

          <div className="liquid-glass rounded-[24px] p-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-[#6B7280]">Flagged CRP</span>
              <span className="rounded-full bg-[#F43F5E]/15 px-2 py-0.5 text-[9.5px] font-bold text-[#F43F5E]">
                Critical
              </span>
            </div>
            <p className="mt-2 text-[24px] font-semibold leading-none text-[#F43F5E]">
              {regionsMap.heart.value}{" "}
              <span className="text-[12px] font-normal text-[#6B7280]">
                {regionsMap.heart.unit}
              </span>
            </p>
            <p className="mt-1.5 text-[11px] text-[#6B7280]">+25% ▲ vs baseline</p>
          </div>

          <div className="liquid-glass rounded-[24px] p-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-[#6B7280]">Test Plan</span>
              <Calendar className="h-3.5 w-3.5 text-[#9D7BFF]" />
            </div>
            <p className="mt-2 text-[24px] font-semibold leading-none text-[#141519]">
              {planItems.length}{" "}
              <span className="text-[12px] font-normal text-[#6B7280]">tasks</span>
            </p>
            <p className="mt-1.5 truncate text-[11px] text-[#6B7280]">Next: Mar 08 · hs-CRP</p>
          </div>

          <div className="liquid-glass rounded-[24px] p-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-[#6B7280]">Medications</span>
              <Pill className="h-3.5 w-3.5 text-[#9D7BFF]" />
            </div>
            <p className="mt-2 text-[24px] font-semibold leading-none text-[#141519]">
              3 <span className="text-[12px] font-normal text-[#6B7280]">daily</span>
            </p>
            <p className="mt-1.5 truncate text-[11px] text-[#6B7280]">Omega-3 · D3 · B12</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="liquid-glass rounded-[28px] p-5">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="text-[15px] font-semibold text-[#141519]">
                  Clinical Timeline & Visits
                </h2>
                <p className="text-[11px] text-[#6B7280]">Recent labs, consultations & summaries</p>
              </div>
              <FileText className="h-4 w-4 text-[#9D7BFF]" />
            </div>

            <div className="space-y-2">
              {timelineEvents.map((ev) => (
                <button
                  key={ev.title}
                  type="button"
                  onClick={() => {
                    setPreviewOrgan(ev.organId);
                    onInspectOrgan?.(ev.organId);
                  }}
                  className="liquid-glass-chip flex w-full items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 text-left transition-all hover:bg-white"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className={`h-2 w-2 shrink-0 rounded-full ${statusDot[ev.tone]}`} />
                    <div className="min-w-0">
                      <p className="truncate text-[12.5px] font-semibold text-[#141519]">
                        {ev.title}
                      </p>
                      <p className="truncate text-[11px] text-[#6B7280]">{ev.detail}</p>
                    </div>
                  </div>
                  <span className="shrink-0 text-[11px] font-semibold text-[#9CA3AF]">
                    {ev.date}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="liquid-glass rounded-[28px] p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-[15px] font-semibold text-[#141519]">
                  Nearby Care & Pharmacy
                </h2>
                <p className="text-[11px] text-[#6B7280]">{PATIENT_SUMMARY.location}</p>
              </div>
              <div className="flex items-center gap-1 rounded-full bg-white/70 p-1">
                {[1, 3, 5, 10].map((km) => (
                  <button
                    key={km}
                    type="button"
                    onClick={() => setRadiusKm(km)}
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold transition-all ${
                      radiusKm === km
                        ? "bg-[#141519] text-white"
                        : "text-[#6B7280] hover:text-[#141519]"
                    }`}
                  >
                    {km}km
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              {nearbyFiltered.map((fac) => (
                <div
                  key={fac.id}
                  className="liquid-glass-chip flex items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-[12.5px] font-semibold text-[#141519]">
                        {fac.name}
                      </span>
                      <span className="rounded-full bg-[#F3F4F8] px-2 py-0.5 text-[9.5px] font-semibold text-[#6B7280]">
                        {fac.type}
                      </span>
                    </div>
                    <p className="mt-0.5 flex items-center gap-1 text-[11px] text-[#6B7280]">
                      <MapPin className="h-3 w-3 text-[#9D7BFF]" />
                      {fac.distanceKm} km · {fac.waitMinutes}m wait
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                      fac.openNow
                        ? "bg-[#10B981]/15 text-[#059669]"
                        : "bg-[#6B7280]/15 text-[#6B7280]"
                    }`}
                  >
                    {fac.openNow ? "Open" : "Closed"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="liquid-glass rounded-[24px] p-4 sm:rounded-[28px] sm:p-5">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-[15px] font-semibold text-[#141519] sm:text-[15.5px]">
                10-Organ Health Matrix
              </h2>
              <p className="text-[11px] text-[#6B7280]">
                Tap any organ to focus the 3D model or jump into its full clinical test panel.
              </p>
            </div>
            <Activity className="h-4 w-4 text-[#9D7BFF]" />
          </div>

          <div className="flex gap-2.5 overflow-x-auto pb-1 sm:grid sm:grid-cols-3 sm:overflow-visible sm:pb-0 md:grid-cols-5">
            {regions.map((region) => {
              const isSelected = previewOrgan === region.id;
              return (
                <button
                  key={region.id}
                  type="button"
                  onClick={() => {
                    setPreviewOrgan(region.id);
                    onInspectOrgan?.(region.id);
                  }}
                  className={`min-w-[132px] shrink-0 rounded-[20px] p-3 text-left transition-all duration-200 sm:min-w-0 sm:shrink ${
                    isSelected
                      ? "bg-[#141519] text-white shadow-float"
                      : "liquid-glass-chip text-[#141519] hover:bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] font-semibold">{region.shortLabel}</span>
                    <span className={`h-2 w-2 rounded-full ${statusDot[region.status]}`} />
                  </div>
                  <p
                    className={`mt-1 truncate text-[10px] ${
                      isSelected ? "text-white/70" : "text-[#6B7280]"
                    }`}
                  >
                    {region.biomarker}
                  </p>
                  <p className="mt-1.5 text-[14.5px] font-semibold leading-none">
                    {region.value}{" "}
                    <span
                      className={`text-[10px] font-normal ${
                        isSelected ? "text-white/75" : "text-[#6B7280]"
                      }`}
                    >
                      {region.unit}
                    </span>
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}

const PLAN_CATEGORY_META: Record<
  HealthPlanItem["category"],
  {
    icon: React.ComponentType<{ className?: string }>;
    gradient: string;
    pillText: string;
  }
> = {
  Lab: {
    icon: FlaskConical,
    gradient: "from-[#F43F5E] to-[#FB7185]",
    pillText: "text-[#F43F5E]",
  },
  "Follow-up": {
    icon: Stethoscope,
    gradient: "from-[#8B5CF6] to-[#A78BFA]",
    pillText: "text-[#7C3AED]",
  },
  Lifestyle: {
    icon: HeartPulse,
    gradient: "from-[#10B981] to-[#34D399]",
    pillText: "text-[#059669]",
  },
  Medication: {
    icon: Pill,
    gradient: "from-[#F59E0B] to-[#FBBF24]",
    pillText: "text-[#D97706]",
  },
};

function HealthPlanView({
  planItems = HEALTH_PLAN,
  onInspectOrgan,
  onJumpToTestResult,
}: {
  planItems?: readonly HealthPlanItem[];
  onInspectOrgan?: (organId: BodyRegionId) => void;
  onJumpToTestResult: () => void;
}) {
  const [filterCat, setFilterCat] = useState<"All" | HealthPlanItem["category"]>("All");
  const [localAdded, setLocalAdded] = useState<HealthPlanItem[]>([]);
  const [progressOverrides, setProgressOverrides] = useState<Record<string, number>>({});
  const [dailyChecks, setDailyChecks] = useState<Record<string, boolean>>({
    "chk-omega": true,
    "chk-walk": false,
    "chk-fast": false,
  });
  const [addOpen, setAddOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newSchedule, setNewSchedule] = useState("");
  const [newCat, setNewCat] = useState<HealthPlanItem["category"]>("Lab");

  const combined = [...localAdded, ...planItems].map((item) => {
    const pct = progressOverrides[item.id] ?? item.progress;
    const status: HealthPlanItem["status"] =
      pct >= 100 ? "Completed" : item.status === "Completed" ? "On track" : item.status;
    return { ...item, progress: pct, status };
  });

  const visible =
    filterCat === "All" ? combined : combined.filter((i) => i.category === filterCat);

  const avgAdherence = Math.round(
    combined.reduce((acc, i) => acc + i.progress, 0) / Math.max(combined.length, 1)
  );
  const dueCount = combined.filter((i) => i.status === "Due soon").length;
  const doneCount = combined.filter((i) => i.status === "Completed").length;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setLocalAdded((prev) => [
      {
        id: `custom-${Date.now()}`,
        title: newTitle.trim(),
        category: newCat,
        schedule: newSchedule.trim() || "Scheduled · Upcoming",
        progress: 15,
        status: "Due soon",
        note: "Added to your personal ShasthyoArchive Test & Health Plan.",
        organId: "heart",
      },
      ...prev,
    ]);
    setNewTitle("");
    setNewSchedule("");
    setAddOpen(false);
  };

  const handleAdvance = (id: string, current: number) => {
    const next = current >= 100 ? 100 : Math.min(100, current + 25);
    setProgressOverrides((prev) => ({ ...prev, [id]: next }));
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div
          style={{
            background:
              "linear-gradient(135deg, rgba(167,139,250,0.96) 0%, rgba(124,58,237,0.95) 100%)",
          }}
          className="flex flex-col justify-between rounded-[28px] border border-white/60 p-5 text-white shadow-violetGlow backdrop-blur-2xl sm:p-6 lg:col-span-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-[11px] font-semibold backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5" />
                Health & Test Plan
              </span>
              <h1 className="mt-3 text-[24px] font-semibold leading-tight tracking-tight">
                {avgAdherence}% Adherence
              </h1>
              <p className="mt-1 text-[12px] text-white/85">
                {combined.length} active items · {dueCount} due soon · {doneCount} completed
              </p>
            </div>

            <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
              <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64">
                <circle
                  cx="32"
                  cy="32"
                  r="26"
                  fill="none"
                  stroke="rgba(255,255,255,0.22)"
                  strokeWidth="6"
                />
                <circle
                  cx="32"
                  cy="32"
                  r="26"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={163.36}
                  strokeDashoffset={163.36 * (1 - avgAdherence / 100)}
                />
              </svg>
              <span className="absolute text-[13px] font-bold">{avgAdherence}%</span>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setAddOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-[12px] font-semibold text-[#6D28D9] shadow-sm transition-transform hover:scale-105"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Test / Task</span>
            </button>
            <button
              type="button"
              onClick={onJumpToTestResult}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#141519]/85 px-4 py-2 text-[12px] font-semibold text-white backdrop-blur-md transition-transform hover:scale-105"
            >
              <span>3D Test Results</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#C4B5FD]" />
            </button>
          </div>
        </div>

        <div className="liquid-glass flex flex-col justify-between rounded-[28px] p-5 sm:p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#7C3AED]">
                Daily Routine & Lab Prep
              </p>
              <h2 className="mt-0.5 text-[17px] font-semibold text-[#141519]">
                Today&apos;s Action Checklist
              </h2>
            </div>
            <span className="liquid-glass-chip rounded-full px-3 py-1 text-[11px] font-semibold text-[#141519]">
              {Object.values(dailyChecks).filter(Boolean).length}/3 Done
            </span>
          </div>

          <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {[
              {
                id: "chk-omega",
                title: "Omega-3 + Vit D3",
                sub: "Morning with meal",
                icon: Pill,
                tone: "text-[#D97706] bg-[#F59E0B]/15",
              },
              {
                id: "chk-walk",
                title: "Zone-2 Cardio Walk",
                sub: "35 min · < 128 bpm",
                icon: HeartPulse,
                tone: "text-[#059669] bg-[#10B981]/15",
              },
              {
                id: "chk-fast",
                title: "hs-CRP Fasting Prep",
                sub: "10h water-only fast",
                icon: FlaskConical,
                tone: "text-[#F43F5E] bg-[#F43F5E]/15",
              },
            ].map((task) => {
              const Icon = task.icon;
              const checked = Boolean(dailyChecks[task.id]);
              return (
                <button
                  key={task.id}
                  type="button"
                  onClick={() =>
                    setDailyChecks((prev) => ({ ...prev, [task.id]: !prev[task.id] }))
                  }
                  className={`flex items-start justify-between gap-2 rounded-[22px] p-3.5 text-left transition-all ${
                    checked
                      ? "bg-[#141519] text-white shadow-float"
                      : "liquid-glass-chip text-[#141519] hover:bg-white"
                  }`}
                >
                  <div className="min-w-0">
                    <span
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-xl ${
                        checked ? "bg-white/15 text-[#C4B5FD]" : task.tone
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <p className="mt-2.5 text-[12.5px] font-semibold leading-snug">
                      {task.title}
                    </p>
                    <p
                      className={`mt-0.5 text-[11px] ${
                        checked ? "text-white/70" : "text-[#6B7280]"
                      }`}
                    >
                      {task.sub}
                    </p>
                  </div>
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                      checked
                        ? "border-[#9D7BFF] bg-[#9D7BFF] text-white"
                        : "border-[#CBD5E1] bg-white"
                    }`}
                  >
                    {checked && <Check className="h-3 w-3 stroke-[3]" />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {addOpen && (
        <form
          onSubmit={handleAdd}
          className="liquid-glass flex flex-col gap-2.5 rounded-[24px] p-4 sm:flex-row sm:items-center"
        >
          <input
            type="text"
            required
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Test or milestone name (e.g. Fasting Lipid Panel)"
            className="flex-1 rounded-2xl bg-white/85 px-3.5 py-2 text-xs text-[#141519] outline-none ring-1 ring-white focus:ring-[#9D7BFF]"
          />
          <input
            type="text"
            value={newSchedule}
            onChange={(e) => setNewSchedule(e.target.value)}
            placeholder="Schedule / Lab (e.g. Mar 15 · Shasthyo Lab)"
            className="rounded-2xl bg-white/85 px-3.5 py-2 text-xs text-[#141519] outline-none ring-1 ring-white focus:ring-[#9D7BFF] sm:w-56"
          />
          <select
            value={newCat}
            onChange={(e) => setNewCat(e.target.value as HealthPlanItem["category"])}
            className="rounded-2xl bg-white/85 px-3 py-2 text-xs font-medium text-[#141519] outline-none ring-1 ring-white"
          >
            <option value="Lab">Lab</option>
            <option value="Follow-up">Follow-up</option>
            <option value="Lifestyle">Lifestyle</option>
            <option value="Medication">Medication</option>
          </select>
          <button
            type="submit"
            className="rounded-2xl bg-[#141519] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2B2D35]"
          >
            Save
          </button>
        </form>
      )}

      <div className="flex flex-wrap items-center gap-2">
        {(["All", "Lab", "Follow-up", "Lifestyle", "Medication"] as const).map((cat) => {
          const active = filterCat === cat;
          const CatIcon = cat === "All" ? Sparkles : (PLAN_CATEGORY_META[cat]?.icon ?? Sparkles);
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCat(cat)}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[12px] font-semibold transition-all ${
                active
                  ? "bg-[#141519] text-white shadow-float"
                  : "liquid-glass-chip text-[#4B5563] hover:bg-white hover:text-[#141519]"
              }`}
            >
              <CatIcon className={`h-3.5 w-3.5 ${active ? "text-[#C4B5FD]" : "text-[#9D7BFF]"}`} />
              <span>{cat}</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {visible.map((item) => {
          const meta = PLAN_CATEGORY_META[item.category] ?? PLAN_CATEGORY_META.Lab;
          const CatIcon = meta.icon;
          return (
            <div
              key={item.id}
              className="liquid-glass flex flex-col justify-between rounded-[28px] p-5 sm:p-6"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${meta.gradient} text-white shadow-sm`}
                    >
                      <CatIcon className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className={`text-[11px] font-bold uppercase tracking-wider ${meta.pillText}`}>
                          {item.category}
                        </span>
                        {item.organId && (
                          <button
                            type="button"
                            onClick={() => onInspectOrgan?.(item.organId!)}
                            className="rounded-full bg-[#9D7BFF]/15 px-2.5 py-0.5 text-[10.5px] font-semibold capitalize text-[#6D28D9] hover:bg-[#9D7BFF]/25"
                          >
                            {item.organId} 3D →
                          </button>
                        )}
                      </div>
                      <h3 className="mt-1 text-[16px] font-semibold text-[#141519]">
                        {item.title}
                      </h3>
                      <p className="mt-1 flex items-center gap-1.5 text-[12px] text-[#6B7280]">
                        <Calendar className="h-3.5 w-3.5 text-[#9D7BFF]" />
                        {item.schedule}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold ${
                      item.status === "Due soon"
                        ? "bg-[#F43F5E]/15 text-[#F43F5E]"
                        : item.status === "Completed"
                          ? "bg-[#10B981]/15 text-[#059669]"
                          : "bg-[#9D7BFF]/15 text-[#7C3AED]"
                    }`}
                  >
                    {item.status}
                  </span>
                </div>

                <p className="mt-3.5 text-[12.5px] leading-relaxed text-[#6B7280]">{item.note}</p>
              </div>

              <div className="mt-4 space-y-3">
                <div>
                  <div className="mb-1.5 flex justify-between text-[11px] font-medium text-[#6B7280]">
                    <span>Completion Progress</span>
                    <span className="font-semibold text-[#141519]">{item.progress}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-white/75">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#A78BFA] to-[#8B5CF6] transition-all duration-300"
                      style={{ width: `${item.progress}%` }}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/70 pt-3">
                  <button
                    type="button"
                    onClick={() => handleAdvance(item.id, item.progress)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#141519] px-3.5 py-1.5 text-[11px] font-semibold text-white transition-transform hover:scale-105"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#C4B5FD]" />
                    <span>{item.progress >= 100 ? "Completed ✓" : "Update +25%"}</span>
                  </button>

                  {item.organId && (
                    <button
                      type="button"
                      onClick={() => onInspectOrgan?.(item.organId!)}
                      className="liquid-glass-chip inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold text-[#141519] hover:bg-white"
                    >
                      <Activity className="h-3.5 w-3.5 text-[#9D7BFF]" />
                      <span>View Organ Biomarker</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function SecondaryViews({
  activeTab,
  sex,
  onSexChange,
  regionsMap,
  planItems,
  onInspectOrgan,
  onJumpToTestResult,
  mobileChatOpen,
  onMobileChatOpenChange,
  avatarUrl,
  onAvatarChange,
}: SecondaryViewsProps) {
  switch (activeTab) {
    case "Dashboard":
      return (
        <DashboardOverview
          sex={sex}
          onSexChange={onSexChange}
          regionsMap={regionsMap}
          planItems={planItems}
          onInspectOrgan={onInspectOrgan}
          onJumpToTestResult={onJumpToTestResult}
        />
      );
    case "Health plan":
      return (
        <HealthPlanView
          planItems={planItems}
          onInspectOrgan={onInspectOrgan}
          onJumpToTestResult={onJumpToTestResult}
        />
      );
    case "Messages":
      return (
        <MessagesView
          onInspectOrgan={onInspectOrgan}
          onJumpToTestResult={onJumpToTestResult}
          mobileChatOpen={mobileChatOpen}
          onMobileChatOpenChange={onMobileChatOpenChange}
        />
      );
    case "Doctors":
      return <DoctorsView />;
    case "My profile":
      return (
        <MyProfileView
          sex={sex}
          onJumpToTestResult={onJumpToTestResult}
          avatarUrl={avatarUrl}
          onAvatarChange={onAvatarChange}
        />
      );
    case "Settings":
      return <SettingsView />;
  }
}
