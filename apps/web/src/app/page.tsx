'use client';

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { TopNav } from '@/components/TopNav';
import { AnatomyViewer, type LayerId, type Sex } from '@/components/AnatomyViewer';
import type { RealLayerId } from '@/components/AnatomyViewer3D';
import { PatientSummaryCard } from '@/components/PatientSummaryCard';
import { BiomarkerCard } from '@/components/BiomarkerCard';
import { HeartRateMonitorCard } from '@/components/HeartRateMonitorCard';
import { CardiovascularCard } from '@/components/CardiovascularCard';
import { ConditionsBento } from '@/components/ConditionsBento';
import { HeartbeatStrip } from '@/components/HeartbeatStrip';
import { SecondaryViews } from '@/components/SecondaryViews';
import { AuthPanel } from '@/components/AuthPanel';
import { AdminPortal, DoctorPortal, PharmacyPortal } from '@/components/RoleDashboards';
import {
  apiFetch,
  clearAuthSession,
  getStoredUser,
  type AuthUser,
} from '@/lib/api';
import {
  BODY_REGIONS,
  HEALTH_PLAN,
  ORGAN_ORDER,
  PATIENT_SUMMARY,
  type BodyRegionId,
  type HealthPlanItem,
  type NavTab,
  type RegionBiomarker,
} from '@/data/mockHealthData';
import { Box, LogOut, X } from 'lucide-react';

const AnatomyViewer3D = dynamic(
  () => import('@/components/AnatomyViewer3D').then((m) => m.AnatomyViewer3D),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[580px] w-full items-center justify-center rounded-[28px] lg:h-[710px]">
        <div className="flex flex-col items-center gap-2.5">
          <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#9D7BFF] border-t-transparent" />
          <p className="text-[11px] font-medium text-[#6B7280]">Loading 7-layer 3D anatomy…</p>
        </div>
      </div>
    ),
  }
);

const STATUS_DOT: Record<RegionBiomarker['status'], string> = {
  critical: 'bg-[#F43F5E]',
  warning: 'bg-[#F59E0B]',
  normal: 'bg-[#10B981]',
};

interface PatientOverviewApiResponse {
  user?: {
    avatarUrl?: string | null;
    name?: string;
  };
  metrics?: Array<{
    organId: string;
    biomarker: string;
    value: string;
    unit: string;
    delta: string;
    trend: 'up' | 'down';
    status: 'normal' | 'warning' | 'critical';
    note: string;
  }>;
  testPlans?: Array<{
    id: string;
    title: string;
    category: 'Medication' | 'Lifestyle' | 'Lab' | 'Follow-up';
    schedule: string;
    progress: number;
    status: 'On track' | 'Due soon' | 'Completed';
    note: string;
    organId?: string | null;
  }>;
}

export default function HomePage() {
  const [authReady, setAuthReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const [activeTab, setActiveTab] = useState<NavTab>('Test result');
  const [sex, setSex] = useState<Sex>('male');
  const [activeRegion, setActiveRegion] = useState<BodyRegionId>('heart');
  const [viewerMode, setViewerMode] = useState<'3d' | 'studio'>('3d');
  const [selectedCondition, setSelectedCondition] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [settingsPanelOpen, setSettingsPanelOpen] = useState(false);
  const [unreadNotifs, setUnreadNotifs] = useState(true);
  const [quickConsent, setQuickConsent] = useState({
    twoFactor: true,
    doctorAccess: true,
    emergencyQr: true,
  });
  const [mobileChatOpen, setMobileChatOpen] = useState(false);

  const [regionsMap, setRegionsMap] = useState<Record<BodyRegionId, RegionBiomarker>>(BODY_REGIONS);
  const [planItems, setPlanItems] = useState<HealthPlanItem[]>([...HEALTH_PLAN]);
  const [customConditions, setCustomConditions] = useState<Partial<Record<BodyRegionId, string[]>>>({});

  const [layers3D, setLayers3D] = useState<Record<RealLayerId, boolean>>({
    muscles: true,
    organs: true,
    vessels: true,
    skeleton: true,
    nerves: true,
    skin: true,
    hotspots: true,
  });

  // Restore stored JWT session on mount
  useEffect(() => {
    const stored = getStoredUser();
    setCurrentUser(stored);
    setAvatarUrl(stored?.avatarUrl ?? null);
    setAuthReady(true);
  }, []);

  // Sync real patient data from NestJS + PostgreSQL when signed in as PATIENT
  useEffect(() => {
    if (!currentUser || currentUser.role !== 'PATIENT') return;

    let cancelled = false;
    apiFetch<PatientOverviewApiResponse>('/patient/overview')
      .then((data) => {
        if (cancelled) return;
        if (data.user?.avatarUrl !== undefined) {
          setAvatarUrl(data.user.avatarUrl ?? null);
        }
        if (data.metrics && data.metrics.length > 0) {
          setRegionsMap((prev) => {
            const next = { ...prev };
            for (const m of data.metrics!) {
              const key = m.organId as BodyRegionId;
              if (next[key]) {
                next[key] = {
                  ...next[key],
                  biomarker: m.biomarker || next[key].biomarker,
                  value: m.value,
                  unit: m.unit || next[key].unit,
                  delta: m.delta || next[key].delta,
                  trend: m.trend || next[key].trend,
                  status: m.status || next[key].status,
                  note: m.note || next[key].note,
                };
              }
            }
            return next;
          });
        }
        if (data.testPlans && data.testPlans.length > 0) {
          setPlanItems(
            data.testPlans.map((tp) => ({
              id: tp.id,
              title: tp.title,
              category: tp.category,
              schedule: tp.schedule,
              progress: tp.progress,
              status: tp.status,
              note: tp.note,
              organId: (tp.organId as BodyRegionId | undefined) ?? undefined,
            }))
          );
        }
      })
      .catch(() => {
        // Keep local data if API is temporarily unreachable
      });

    return () => {
      cancelled = true;
    };
  }, [currentUser]);

  const handleToggleLayer3D = (layer: RealLayerId) => {
    setLayers3D((prev) => ({ ...prev, [layer]: !prev[layer] }));
  };

  const studioLayers: Record<LayerId, boolean> = {
    muscular: layers3D.muscles,
    cardiovascular: layers3D.vessels,
    nervous: layers3D.nerves,
    skeletal: layers3D.skeleton,
    digestive: layers3D.organs,
    hotspots: layers3D.hotspots,
  };

  const handleToggleStudioLayer = (layer: LayerId) => {
    const map: Record<LayerId, RealLayerId> = {
      muscular: 'muscles',
      cardiovascular: 'vessels',
      nervous: 'nerves',
      skeletal: 'skeleton',
      digestive: 'organs',
      hotspots: 'hotspots',
    };
    handleToggleLayer3D(map[layer]);
  };

  const handleLogResult = async (regionId: BodyRegionId, newValue: string, newNote?: string) => {
    const current = regionsMap[regionId];
    setRegionsMap((prev) => ({
      ...prev,
      [regionId]: {
        ...current,
        value: newValue,
        date: 'Today',
        note: newNote ? `${newNote} (Logged via ShasthyoArchive)` : current.note,
      },
    }));

    if (currentUser?.role === 'PATIENT') {
      try {
        await apiFetch('/patient/metrics', {
          method: 'POST',
          body: JSON.stringify({
            organId: regionId,
            biomarker: current.biomarker,
            value: newValue,
            unit: current.unit,
            delta: current.delta,
            trend: current.trend,
            status: current.status,
            note: newNote || current.note,
          }),
        });
      } catch {
        // Optimistic UI preserved
      }
    }
  };

  const handleAddToPlan = async (region: RegionBiomarker) => {
    const recId = region.recommendedTest.id;
    if (planItems.some((p) => p.id === recId || p.title === region.recommendedTest.testName)) {
      setActiveTab('Health plan');
      return;
    }
    const newItem: HealthPlanItem = {
      id: recId,
      title: region.recommendedTest.testName,
      category: 'Lab',
      schedule: `${region.recommendedTest.scheduleHint} · ${region.recommendedTest.suggestedLab}`,
      progress: 15,
      status: 'Due soon',
      note: region.recommendedTest.prepNote,
      organId: region.id,
    };
    setPlanItems((prev) => [newItem, ...prev]);

    if (currentUser?.role === 'PATIENT') {
      try {
        await apiFetch('/patient/test-plans', {
          method: 'POST',
          body: JSON.stringify({
            title: newItem.title,
            category: newItem.category,
            schedule: newItem.schedule,
            note: newItem.note,
            organId: newItem.organId,
          }),
        });
      } catch {
        // Optimistic UI preserved
      }
    }
  };

  const handleAddCondition = (regionId: BodyRegionId, conditionName: string) => {
    setCustomConditions((prev) => ({
      ...prev,
      [regionId]: [...(prev[regionId] ?? []), conditionName],
    }));
  };

  const handleLogout = () => {
    clearAuthSession();
    setCurrentUser(null);
    setAuthModalOpen(false);
    setSettingsPanelOpen(false);
    setActiveTab('Test result');
  };

  if (!authReady) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#ECEEF3]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#9D7BFF] border-t-transparent" />
      </main>
    );
  }

  // Dedicated Login / Role Portal screen when not signed in
  if (!currentUser) {
    return (
      <AuthPanel
        onAuthenticated={(user) => {
          setCurrentUser(user);
          setAvatarUrl(user.avatarUrl ?? null);
          setActiveTab('Test result');
        }}
      />
    );
  }

  // Dedicated Role Dashboards for DOCTOR, PHARMACY, and ADMIN
  if (currentUser.role === 'DOCTOR') {
    return (
      <main className="min-h-screen bg-[#ECEEF3] px-3 pb-24 pt-3 sm:px-5 sm:py-4 md:pb-6 lg:p-6">
        <div className="mx-auto max-w-[1600px]">
          <DoctorPortal user={currentUser} onLogout={handleLogout} />
        </div>
      </main>
    );
  }

  if (currentUser.role === 'PHARMACY') {
    return (
      <main className="min-h-screen bg-[#ECEEF3] px-3 pb-24 pt-3 sm:px-5 sm:py-4 md:pb-6 lg:p-6">
        <div className="mx-auto max-w-[1600px]">
          <PharmacyPortal user={currentUser} onLogout={handleLogout} />
        </div>
      </main>
    );
  }

  if (currentUser.role === 'ADMIN') {
    return (
      <main className="min-h-screen bg-[#ECEEF3] px-3 pb-24 pt-3 sm:px-5 sm:py-4 md:pb-6 lg:p-6">
        <div className="mx-auto max-w-[1600px]">
          <AdminPortal user={currentUser} onLogout={handleLogout} />
        </div>
      </main>
    );
  }

  // PATIENT EXPERIENCE (Full 3D Test Result + Dashboard + Health Plan + Messenger + Doctors + Profile + Settings)
  const regionData = regionsMap[activeRegion];
  const isCurrentInPlan = planItems.some(
    (p) => p.id === regionData.recommendedTest.id || p.title === regionData.recommendedTest.testName
  );

  const searchMatches = searchQuery.trim()
    ? ORGAN_ORDER.map((id) => regionsMap[id]).filter((r) =>
        `${r.label} ${r.systemTitle} ${r.biomarker} ${r.conditions.featuredFullName}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase())
      )
    : [];

  const isInsideMobileChat = activeTab === 'Messages' && mobileChatOpen;

  return (
    <main
      className={`min-h-screen bg-[#ECEEF3] px-3 pt-3 sm:px-5 sm:py-4 ${
        isInsideMobileChat ? 'pb-3 md:pb-4' : 'pb-24 md:pb-6'
      }`}
    >
      <div className="mx-auto max-w-[1600px]">
        <TopNav
          activeTab={activeTab}
          onTabChange={(tab) => {
            setActiveTab(tab);
            if (tab !== 'Messages') setMobileChatOpen(false);
          }}
          onSearchClick={() => {
            setSearchOpen((prev) => !prev);
            setNotifOpen(false);
            setSettingsPanelOpen(false);
          }}
          onNotificationsClick={() => {
            setNotifOpen((prev) => !prev);
            setSearchOpen(false);
            setSettingsPanelOpen(false);
          }}
          onSettingsClick={() => {
            setSettingsPanelOpen((prev) => !prev);
            setSearchOpen(false);
            setNotifOpen(false);
          }}
          onLogout={handleLogout}
          searchOpen={searchOpen}
          notificationsOpen={notifOpen}
          settingsOpen={settingsPanelOpen}
          hasUnreadNotifications={unreadNotifs}
          hideMobileDock={isInsideMobileChat}
          avatarUrl={avatarUrl}
        />

        {searchOpen && (
          <div className="mt-3 rounded-[24px] bg-white px-5 py-3 shadow-card">
            <div className="flex items-center justify-between gap-3">
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search any organ, biomarker (CRP, SpO2, Cortisol, ALT, eGFR), or condition…"
                className="w-full bg-transparent text-sm text-[#141519] outline-none placeholder:text-[#9CA3AF]"
              />
              <button
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  setSearchQuery('');
                }}
                className="rounded-full p-1 text-[#6B7280] hover:bg-[#F3F4F8]"
                aria-label="Close search"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {searchMatches.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-2 border-t border-[#F3F4F8] pt-2.5">
                {searchMatches.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setActiveTab('Test result');
                      setActiveRegion(m.id);
                      setSearchOpen(false);
                      setSearchQuery('');
                    }}
                    className="flex items-center gap-1.5 rounded-full bg-[#F3F4F8] px-3 py-1 text-xs font-semibold text-[#141519] hover:bg-[#9D7BFF] hover:text-white"
                  >
                    <span className={`h-2 w-2 rounded-full ${STATUS_DOT[m.status]}`} />
                    <span>{m.label}</span>
                    <span className="font-normal opacity-75">· {m.biomarker}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {notifOpen && (
          <div className="liquid-glass mt-3 rounded-[24px] p-4 shadow-float">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-[12px] font-bold uppercase tracking-wider text-[#7C3AED]">
                Clinical Notifications
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setUnreadNotifs(false)}
                  className="rounded-full bg-white/80 px-3 py-1 text-[11px] font-semibold text-[#141519] hover:bg-white"
                >
                  Mark all read
                </button>
                <button
                  type="button"
                  onClick={() => setNotifOpen(false)}
                  className="rounded-full p-1 text-[#6B7280] hover:bg-white"
                  aria-label="Dismiss notifications"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {[
                {
                  title: 'Heart hs-CRP Elevated',
                  detail: '15 mg/L (+25% ▲) on 03.01 panel',
                  dot: 'bg-[#F43F5E]',
                  action: () => {
                    setActiveRegion('heart');
                    setActiveTab('Test result');
                    setNotifOpen(false);
                  },
                },
                {
                  title: 'Liver ALT Borderline',
                  detail: '48 U/L · Recheck LFT in 6 weeks',
                  dot: 'bg-[#F59E0B]',
                  action: () => {
                    setActiveRegion('liver');
                    setActiveTab('Test result');
                    setNotifOpen(false);
                  },
                },
                {
                  title: 'Dr. Nafisa Rahman',
                  detail: 'Sent a note on your 03.01 ECG strip',
                  dot: 'bg-[#9D7BFF]',
                  action: () => {
                    setActiveTab('Messages');
                    setNotifOpen(false);
                  },
                },
              ].map((n) => (
                <button
                  key={n.title}
                  type="button"
                  onClick={n.action}
                  className="liquid-glass-chip flex items-start gap-2.5 rounded-2xl p-3 text-left transition-colors hover:bg-white"
                >
                  <span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${n.dot}`} />
                  <div className="min-w-0">
                    <p className="truncate text-[12px] font-semibold text-[#141519]">{n.title}</p>
                    <p className="truncate text-[11px] text-[#6B7280]">{n.detail}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {settingsPanelOpen && (
          <div className="liquid-glass mt-3 rounded-[24px] p-4 shadow-float">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[12px] font-bold uppercase tracking-wider text-[#7C3AED]">
                {currentUser.name} · {currentUser.healthId ?? PATIENT_SUMMARY.healthId}
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('My profile');
                    setSettingsPanelOpen(false);
                  }}
                  className="rounded-full bg-white/85 px-3 py-1 text-[11px] font-semibold text-[#141519] hover:bg-white"
                >
                  My Profile →
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('Settings');
                    setSettingsPanelOpen(false);
                  }}
                  className="rounded-full bg-[#141519] px-3 py-1 text-[11px] font-semibold text-white"
                >
                  All Settings →
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1 rounded-full bg-[#F43F5E]/15 px-3 py-1 text-[11px] font-semibold text-[#F43F5E] hover:bg-[#F43F5E] hover:text-white"
                >
                  <LogOut className="h-3 w-3" />
                  <span>Sign Out</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSettingsPanelOpen(false)}
                  className="rounded-full p-1 text-[#6B7280] hover:bg-white"
                  aria-label="Close quick settings"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {[
                { key: 'twoFactor' as const, label: 'Two-Factor Auth (2FA)' },
                { key: 'doctorAccess' as const, label: 'Doctor Consent Access' },
                { key: 'emergencyQr' as const, label: 'Emergency Health ID QR' },
              ].map((item) => {
                const on = quickConsent[item.key];
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() =>
                      setQuickConsent((prev) => ({ ...prev, [item.key]: !prev[item.key] }))
                    }
                    className="liquid-glass-chip flex items-center justify-between rounded-2xl px-3.5 py-2.5 text-left"
                  >
                    <span className="text-[12px] font-semibold text-[#141519]">{item.label}</span>
                    <span
                      className={`relative h-5 w-9 rounded-full transition-colors ${
                        on ? 'bg-[#9D7BFF]' : 'bg-[#D1D5DB]'
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-transform ${
                          on ? 'translate-x-4' : 'translate-x-0.5'
                        }`}
                      />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'Test result' ? (
          <div className="mt-4 grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
            <section className="relative lg:col-span-4">
              {viewerMode === '3d' ? (
                <AnatomyViewer3D
                  sex={sex}
                  onSexChange={setSex}
                  activeRegion={activeRegion}
                  onSelectRegion={(region) => {
                    setActiveRegion(region);
                    setSelectedCondition(null);
                  }}
                  layers={layers3D}
                  onToggleLayer={handleToggleLayer3D}
                  onSwitchToStudio2D={() => setViewerMode('studio')}
                />
              ) : (
                <div className="relative">
                  <AnatomyViewer
                    sex={sex}
                    onSexChange={setSex}
                    activeRegion={activeRegion}
                    onSelectRegion={setActiveRegion}
                    layers={studioLayers}
                    onToggleLayer={handleToggleStudioLayer}
                  />
                  <button
                    type="button"
                    onClick={() => setViewerMode('3d')}
                    className="absolute bottom-3 right-3 z-30 flex items-center gap-1.5 rounded-full bg-[#141519] px-3.5 py-2 text-[11px] font-semibold text-white shadow-float transition-transform hover:scale-105"
                  >
                    <Box className="h-3.5 w-3.5 text-[#C4B5FD]" />
                    <span>3D Model</span>
                  </button>
                </div>
              )}
            </section>

            <section className="flex flex-col gap-4 lg:col-span-4">
              <PatientSummaryCard
                patient={{ ...PATIENT_SUMMARY, name: currentUser.name }}
                sex={sex}
                avatarUrl={avatarUrl}
              />
              <BiomarkerCard
                region={regionData}
                onLogResult={handleLogResult}
                onAddToPlan={handleAddToPlan}
                addedToPlan={isCurrentInPlan}
              />
              <HeartRateMonitorCard region={regionData} />
            </section>

            <section className="flex flex-col gap-4 lg:col-span-4">
              <CardiovascularCard
                region={regionData}
                allRegions={regionsMap}
                organOrder={ORGAN_ORDER}
                onSelectOrgan={(organId) => {
                  setActiveRegion(organId);
                  setSelectedCondition(null);
                }}
              />
              <ConditionsBento
                region={regionData}
                customConditions={customConditions[activeRegion] ?? []}
                onAddCondition={handleAddCondition}
                onSelectCondition={(name) => setSelectedCondition(name)}
              />
              {selectedCondition && (
                <div className="-mt-1.5 flex items-center justify-between rounded-2xl bg-white/85 px-4 py-1.5 text-[11px] text-[#6B7280] shadow-sm">
                  <span>
                    Focused finding:{' '}
                    <strong className="text-[#141519]">{selectedCondition}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedCondition(null)}
                    className="font-semibold text-[#9D7BFF] hover:underline"
                  >
                    Clear
                  </button>
                </div>
              )}
              <HeartbeatStrip region={regionData} />
            </section>
          </div>
        ) : (
          <div className="mt-4">
            <SecondaryViews
              activeTab={activeTab}
              sex={sex}
              onSexChange={setSex}
              regionsMap={regionsMap}
              planItems={planItems}
              mobileChatOpen={mobileChatOpen}
              onMobileChatOpenChange={setMobileChatOpen}
              avatarUrl={avatarUrl}
              onAvatarChange={(url) => {
                setAvatarUrl(url);
                setCurrentUser((prev) => (prev ? { ...prev, avatarUrl: url } : prev));
              }}
              onInspectOrgan={(organId) => {
                setActiveRegion(organId);
                setActiveTab('Test result');
              }}
              onJumpToTestResult={() => setActiveTab('Test result')}
            />
          </div>
        )}
      </div>

      {authModalOpen && (
        <AuthPanel
          isModal
          currentUser={currentUser}
          onClose={() => setAuthModalOpen(false)}
          onAuthenticated={(user) => {
            setCurrentUser(user);
            setAuthModalOpen(false);
            setActiveTab('Test result');
          }}
        />
      )}
    </main>
  );
}
