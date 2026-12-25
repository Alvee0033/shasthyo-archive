'use client';

import React, { useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Building2,
  Calendar,
  CalendarClock,
  CalendarDays,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  Columns3,
  Eye,
  FilePlus2,
  FileText,
  FlaskConical,
  HeartPulse,
  LayoutDashboard,
  Lock,
  LogOut,
  MapPin,
  MessageSquare,
  PackageCheck,
  PackageX,
  Pencil,
  Pill,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Trash2,
  UserCheck,
  Users,
  XCircle,
} from 'lucide-react';
import {
  BODY_REGIONS,
  ORGAN_ORDER,
  type BodyRegionId,
} from '@/data/mockHealthData';
import type { RealLayerId } from '@/components/AnatomyViewer3D';
import { ApiError, apiFetch, clearAuthSession, type AuthUser } from '@/lib/api';

const AnatomyViewer3D = dynamic(
  () => import('@/components/AnatomyViewer3D').then((m) => m.AnatomyViewer3D),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full min-h-[300px] items-center justify-center rounded-[24px] bg-white/50 text-[12px] font-medium text-[#6B7280]">
        Loading 3D Clinical Organ Model…
      </div>
    ),
  }
);

export interface PortalProps {
  user: AuthUser;
  onLogout?: () => void;
}

interface PortalTopBarProps {
  user: AuthUser;
  brandLabel: string;
  tabs: readonly { id: string; label: string; icon: React.ComponentType<{ className?: string }> }[];
  activeTab: string;
  onTabChange: (id: string) => void;
  onLogout?: () => void;
}

function PortalTopBar({
  user,
  brandLabel,
  tabs,
  activeTab,
  onTabChange,
  onLogout,
}: PortalTopBarProps) {
  const handleSignOut = () => {
    clearAuthSession();
    onLogout?.();
  };

  return (
    <>
      <header className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex h-11 items-center gap-2 rounded-full border border-white/80 bg-white/75 pl-2 pr-4 shadow-card backdrop-blur-xl">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#A78BFA] to-[#8B5CF6] text-white shadow-violetGlow">
              <HeartPulse className="h-4 w-4" />
            </span>
            <span className="text-[13px] font-bold tracking-tight text-[#141519]">
              {brandLabel}
            </span>
          </div>

          <nav className="hidden flex-wrap items-center gap-1 rounded-full border border-white/80 bg-white/70 p-1.5 shadow-card backdrop-blur-xl md:flex">
            {tabs.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onTabChange(id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[12.5px] font-medium transition-all ${
                    active
                      ? 'bg-[#141519] text-white shadow-float'
                      : 'text-[#4B5563] hover:bg-white/90 hover:text-[#141519]'
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 ${active ? 'text-[#C4B5FD]' : 'text-[#9D7BFF]'}`} />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center justify-between gap-2 lg:justify-end">
          <div className="liquid-glass-chip flex items-center gap-2.5 rounded-full px-3.5 py-1.5">
            <span className="h-2 w-2 rounded-full bg-[#10B981]" />
            <div className="text-left">
              <p className="text-[12px] font-semibold leading-tight text-[#141519]">{user.name}</p>
              <p className="text-[10px] font-medium text-[#6B7280]">{user.email}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#141519] px-4 py-2.5 text-[12px] font-semibold text-white shadow-card transition-transform hover:scale-105"
          >
            <LogOut className="h-3.5 w-3.5 text-[#F43F5E]" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      {/* Mobile Liquid Glass Expanding-Pill Bottom Dock */}
      <nav
        aria-label="Portal Mobile Navigation"
        className="fixed bottom-3 left-3 right-3 z-40 mx-auto flex max-w-[460px] items-center justify-between gap-1.5 rounded-full border border-white/85 bg-white/80 p-1.5 shadow-[0_14px_34px_rgba(20,21,25,0.16)] backdrop-blur-2xl md:hidden"
      >
        {tabs.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onTabChange(id)}
              aria-label={label}
              className={`flex h-10 items-center justify-center gap-1.5 rounded-full transition-all duration-300 ${
                active
                  ? 'flex-1 bg-[#141519] px-3.5 text-white shadow-float'
                  : 'w-10 shrink-0 text-[#4B5563] hover:bg-white/90 hover:text-[#141519]'
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 ${active ? 'text-[#C4B5FD]' : 'text-[#9D7BFF]'}`}
              />
              {active && (
                <span className="whitespace-nowrap text-[11.5px] font-semibold tracking-tight">
                  {label}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </>
  );
}

/* ============================================================================
 * 1. DOCTOR PORTAL (NO 3D — Clean Clinical Workspace with All Pages)
 * ========================================================================== */
interface DoctorPatientRecord {
  id: string;
  name: string;
  email: string;
  healthId: string | null;
  bloodType: string | null;
  heightCm: number | null;
  weightKg: number | null;
  allergies: string | null;
  chronicConditions: string | null;
  location: string | null;
  metrics: Array<{
    id: string;
    organId: string;
    biomarker: string;
    value: string;
    unit: string;
    status: string;
    note: string;
    recordedAt: string;
  }>;
  testPlans: Array<{
    id: string;
    title: string;
    category: string;
    schedule: string;
    status: string;
    progress: number;
    note: string;
  }>;
}

type AppointmentStage = 'waiting' | 'in_progress' | 'completed';

interface DoctorAppointmentItem {
  id: string;
  patient: string;
  healthId: string;
  time: string;
  hourSlot: string;
  dayOffset: number;
  type: string;
  vitals: string;
  stage: AppointmentStage;
  status: 'Confirmed' | 'Waiting' | 'Completed';
}

const INITIAL_DOCTOR_APPOINTMENTS: DoctorAppointmentItem[] = [
  {
    id: 'apt-1',
    patient: 'Sabbir Siam',
    healthId: 'SA-8842-1904',
    time: '04:30 PM',
    hourSlot: '04:00 PM',
    dayOffset: 0,
    type: 'Follow-up · hs-CRP & ECG',
    vitals: 'BP 128/84 · HR 68 bpm',
    stage: 'in_progress',
    status: 'Confirmed',
  },
  {
    id: 'apt-2',
    patient: 'Nadia Islam',
    healthId: 'SA-5102-3318',
    time: '05:15 PM',
    hourSlot: '05:00 PM',
    dayOffset: 0,
    type: 'New Consultation · Hypertension',
    vitals: 'BP 142/92 · HR 78 bpm',
    stage: 'waiting',
    status: 'Waiting',
  },
  {
    id: 'apt-3',
    patient: 'Tanvir Ahmed',
    healthId: 'SA-7721-9045',
    time: '06:00 PM',
    hourSlot: '06:00 PM',
    dayOffset: 0,
    type: 'Lipid Panel & Echo Review',
    vitals: 'BP 118/76 · HR 64 bpm',
    stage: 'waiting',
    status: 'Confirmed',
  },
  {
    id: 'apt-4',
    patient: 'Sabbir Siam',
    healthId: 'SA-8842-1904',
    time: '11:00 AM',
    hourSlot: '11:00 AM',
    dayOffset: 1,
    type: 'Echo & Renal Clearance Review',
    vitals: 'BP 124/80 · HR 66 bpm',
    stage: 'completed',
    status: 'Completed',
  },
];

const CALENDAR_DAYS = [
  { offset: 0, day: 'Today', date: '25 Dec' },
  { offset: 1, day: 'Sat', date: '26 Dec' },
  { offset: 2, day: 'Sun', date: '27 Dec' },
  { offset: 3, day: 'Mon', date: '28 Dec' },
  { offset: 4, day: 'Tue', date: '29 Dec' },
  { offset: 5, day: 'Wed', date: '30 Dec' },
];

const CALENDAR_SLOTS = ['10:00 AM', '11:00 AM', '02:00 PM', '04:00 PM', '05:00 PM', '06:00 PM'];

export function DoctorPortal({ user, onLogout }: PortalProps) {
  const [tab, setTab] = useState('overview');
  const [patients, setPatients] = useState<DoctorPatientRecord[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState<string>('');
  const [healthIdSearch, setHealthIdSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [appointments, setAppointments] = useState<DoctorAppointmentItem[]>(
    INITIAL_DOCTOR_APPOINTMENTS
  );
  const [aptView, setAptView] = useState<'kanban' | 'calendar'>('kanban');
  const [selectedCalDay, setSelectedCalDay] = useState(0);
  const [showNewApt, setShowNewApt] = useState(false);
  const [newAptPatient, setNewAptPatient] = useState('Sabbir Siam');
  const [newAptHealthId, setNewAptHealthId] = useState('SA-8842-1904');
  const [newAptTime, setNewAptTime] = useState('04:30 PM');
  const [newAptSlot, setNewAptSlot] = useState('04:00 PM');
  const [newAptDay, setNewAptDay] = useState(0);
  const [newAptType, setNewAptType] = useState('Follow-up · Cardiovascular Review');
  const [newAptVitals, setNewAptVitals] = useState('BP 126/82 · HR 70 bpm');

  const [showAddBio, setShowAddBio] = useState(false);
  const [bioOrgan, setBioOrgan] = useState<BodyRegionId>('heart');
  const [bioName, setBioName] = useState('');
  const [bioValue, setBioValue] = useState('');
  const [bioUnit, setBioUnit] = useState('mg/L');
  const [bioStatus, setBioStatus] = useState<'normal' | 'warning' | 'critical'>('normal');
  const [bioNote, setBioNote] = useState('');

  const [inspect3DOpen, setInspect3DOpen] = useState(true);
  const [inspectSex, setInspectSex] = useState<'male' | 'female'>('male');
  const [inspectRegion, setInspectRegion] = useState<BodyRegionId>('heart');
  const [inspectLayers, setInspectLayers] = useState<Record<RealLayerId, boolean>>({
    muscles: true,
    organs: true,
    vessels: true,
    skeleton: true,
    nerves: true,
    skin: true,
    hotspots: true,
  });

  const [orderTitle, setOrderTitle] = useState('');
  const [orderCategory, setOrderCategory] = useState<'Lab' | 'Follow-up' | 'Medication'>('Lab');
  const [orderOrgan, setOrderOrgan] = useState<BodyRegionId>('heart');
  const [orderSchedule, setOrderSchedule] = useState('Within 7 days · Square Heart Centre');
  const [orderNote, setOrderNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const loadPatients = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<{ patients: DoctorPatientRecord[] }>('/doctor/patients');
      setPatients(res.patients);
      if (res.patients.length > 0 && !selectedPatientId) {
        setSelectedPatientId(res.patients[0].id);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to load patient records.');
    } finally {
      setLoading(false);
    }
  }, [selectedPatientId]);

  const loadAppointments = useCallback(async () => {
    try {
      const res = await apiFetch<{ appointments: DoctorAppointmentItem[] }>('/doctor/appointments');
      if (res.appointments && res.appointments.length > 0) {
        setAppointments(res.appointments);
      }
    } catch {
      // fallback to initial state if offline
    }
  }, []);

  useEffect(() => {
    loadPatients();
    loadAppointments();
  }, [loadPatients, loadAppointments]);

  const filteredPatients = patients.filter((p) =>
    `${p.name} ${p.healthId ?? ''} ${p.email}`
      .toLowerCase()
      .includes(healthIdSearch.toLowerCase())
  );
  const activePatient =
    filteredPatients.find((p) => p.id === selectedPatientId) ?? filteredPatients[0] ?? null;

  const handleInspectFile = (healthId?: string, patientName?: string) => {
    const match = patients.find(
      (p) =>
        (healthId && p.healthId === healthId) ||
        (patientName && p.name.toLowerCase() === patientName.toLowerCase())
    );
    if (match) {
      setSelectedPatientId(match.id);
    }
    setInspect3DOpen(true);
    setTab('patients');
  };

  const moveAppointmentStage = async (aptId: string, nextStage: AppointmentStage) => {
    setAppointments((prev) =>
      prev.map((a) =>
        a.id === aptId
          ? {
              ...a,
              stage: nextStage,
              status:
                nextStage === 'completed'
                  ? 'Completed'
                  : nextStage === 'in_progress'
                    ? 'Confirmed'
                    : 'Waiting',
            }
          : a
      )
    );
    try {
      await apiFetch(`/doctor/appointments/${aptId}`, {
        method: 'PATCH',
        body: JSON.stringify({ stage: nextStage }),
      });
    } catch {
      // keep optimistic state
    }
  };

  const handleAddAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAptPatient.trim() || !newAptType.trim()) return;
    try {
      const res = await apiFetch<{ appointment: DoctorAppointmentItem }>('/doctor/appointments', {
        method: 'POST',
        body: JSON.stringify({
          patient: newAptPatient.trim(),
          healthId: newAptHealthId.trim() || 'SA-8842-1904',
          time: newAptTime.trim(),
          hourSlot: newAptSlot,
          dayOffset: newAptDay,
          type: newAptType.trim(),
          vitals: newAptVitals.trim(),
        }),
      });
      setAppointments((prev) => [...prev, res.appointment]);
      setShowNewApt(false);
      setToast(`Appointment scheduled for ${res.appointment.patient} at ${res.appointment.time}.`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to create appointment.');
    }
  };

  const handleDeleteAppointment = async (aptId: string) => {
    try {
      await apiFetch(`/doctor/appointments/${aptId}`, { method: 'DELETE' });
      setAppointments((prev) => prev.filter((a) => a.id !== aptId));
      setToast('Appointment removed from schedule.');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to remove appointment.');
    }
  };

  const handleAddBiomarker = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePatient?.healthId || !bioName.trim() || !bioValue.trim()) return;
    try {
      await apiFetch(`/doctor/patients/${encodeURIComponent(activePatient.healthId)}/metrics`, {
        method: 'POST',
        body: JSON.stringify({
          organId: bioOrgan,
          biomarker: bioName.trim(),
          value: bioValue.trim(),
          unit: bioUnit.trim(),
          status: bioStatus,
          note: bioNote.trim() || undefined,
        }),
      });
      setBioName('');
      setBioValue('');
      setBioNote('');
      setShowAddBio(false);
      setToast(`Added biomarker to ${activePatient.name}'s clinical file.`);
      await loadPatients();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to add biomarker.');
    }
  };

  const handleDeleteBiomarker = async (metricId: string) => {
    try {
      await apiFetch(`/doctor/metrics/${metricId}`, { method: 'DELETE' });
      setToast('Biomarker entry removed.');
      await loadPatients();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to remove biomarker.');
    }
  };

  const handleUpdateTestPlanStatus = async (planId: string, nextStatus: string) => {
    try {
      await apiFetch(`/doctor/test-plans/${planId}`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: nextStatus,
          progress: nextStatus === 'Completed' ? 100 : 25,
        }),
      });
      setToast(`Lab order marked as ${nextStatus}.`);
      await loadPatients();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to update lab order.');
    }
  };

  const handleDeleteTestPlan = async (planId: string) => {
    try {
      await apiFetch(`/doctor/test-plans/${planId}`, { method: 'DELETE' });
      setToast('Lab order / consultation note removed.');
      await loadPatients();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to remove lab order.');
    }
  };

  const handleOrderTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePatient || !orderTitle.trim()) return;
    setSubmitting(true);
    setToast(null);
    setError(null);
    try {
      await apiFetch('/doctor/order-test', {
        method: 'POST',
        body: JSON.stringify({
          healthId: activePatient.healthId || 'SA-8842-1904',
          title: orderTitle.trim(),
          category: orderCategory,
          organId: orderOrgan,
          schedule: orderSchedule.trim(),
          note: orderNote.trim() || 'Ordered by specialist during consultation.',
        }),
      });
      setOrderTitle('');
      setOrderNote('');
      setToast(`Order sent to ${activePatient.name} (${activePatient.healthId ?? 'Patient'})`);
      await loadPatients();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to order test.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <PortalTopBar
        user={user}
        brandLabel="Doctor Portal"
        activeTab={tab}
        onTabChange={setTab}
        onLogout={onLogout}
        tabs={[
          { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
          { id: 'patients', label: 'Patients (Health ID)', icon: Users },
          { id: 'appointments', label: 'Appointments', icon: CalendarClock },
          { id: 'orders', label: 'Lab Orders & Notes', icon: FilePlus2 },
        ]}
      />

      {error && (
        <div className="liquid-glass flex items-center justify-between rounded-2xl border-[#F43F5E]/30 bg-[#F43F5E]/10 px-4 py-3 text-xs font-semibold text-[#F43F5E]">
          <span>{error}</span>
          <button type="button" onClick={loadPatients} className="underline">
            Retry
          </button>
        </div>
      )}

      {toast && (
        <div className="liquid-glass flex items-center justify-between rounded-2xl bg-[#10B981]/15 px-4 py-3 text-xs font-semibold text-[#059669]">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" />
            {toast}
          </span>
          <button type="button" onClick={() => setToast(null)} className="underline">
            Dismiss
          </button>
        </div>
      )}

      {tab === 'overview' && (
        <div className="space-y-4">
          {/* KPIs */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div
              style={{
                background:
                  'linear-gradient(135deg, rgba(167,139,250,0.96) 0%, rgba(124,58,237,0.95) 100%)',
              }}
              className="rounded-[26px] border border-white/60 p-5 text-white shadow-violetGlow"
            >
              <p className="text-[11px] font-semibold text-white/85">Today&apos;s Consultations</p>
              <p className="mt-2 text-[30px] font-semibold leading-none">{appointments.length}</p>
              <p className="mt-1.5 text-[11px] text-white/85">Next: 04:30 PM · Sabbir</p>
            </div>
            <div className="liquid-glass rounded-[26px] p-5">
              <p className="text-[11px] font-medium text-[#6B7280]">Consent-Granted Patients</p>
              <p className="mt-2 text-[30px] font-semibold leading-none text-[#141519]">
                {patients.length}
              </p>
              <p className="mt-1.5 text-[11px] text-[#059669]">Verified Health ID access</p>
            </div>
            <div className="liquid-glass rounded-[26px] p-5">
              <p className="text-[11px] font-medium text-[#6B7280]">Critical Lab Alerts</p>
              <p className="mt-2 text-[30px] font-semibold leading-none text-[#F43F5E]">
                {patients.reduce(
                  (acc, p) => acc + (p.metrics ?? []).filter((m) => m.status === 'critical').length,
                  0
                )}
              </p>
              <p className="mt-1.5 text-[11px] text-[#6B7280]">Requires review</p>
            </div>
            <div className="liquid-glass rounded-[26px] p-5">
              <p className="text-[11px] font-medium text-[#6B7280]">Active Test Orders</p>
              <p className="mt-2 text-[30px] font-semibold leading-none text-[#141519]">
                {patients.reduce((acc, p) => acc + (p.testPlans ?? []).length, 0)}
              </p>
              <p className="mt-1.5 text-[11px] text-[#7C3AED]">Synced to Patient Plans</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Appointment Queue */}
            <div className="liquid-glass rounded-[28px] p-5 lg:col-span-7">
              <div className="mb-3.5 flex items-center justify-between">
                <div>
                  <h2 className="text-[16px] font-semibold text-[#141519]">
                    Today&apos;s Appointment Queue
                  </h2>
                  <p className="text-[11.5px] text-[#6B7280]">
                    Square Heart Centre · Chamber Hours 4:00 PM – 9:00 PM
                  </p>
                </div>
                <CalendarClock className="h-4 w-4 text-[#9D7BFF]" />
              </div>

              <div className="space-y-2.5">
                {appointments.slice(0, 3).map((apt) => (
                  <div
                    key={apt.id}
                    className="liquid-glass-chip flex flex-wrap items-center justify-between gap-3 rounded-[20px] p-3.5"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[13.5px] font-semibold text-[#141519]">
                          {apt.patient}
                        </span>
                        <span className="rounded-full bg-[#9D7BFF]/15 px-2.5 py-0.5 text-[10px] font-semibold text-[#6D28D9]">
                          {apt.healthId}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11.5px] text-[#6B7280]">
                        {apt.type} · {apt.vitals}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[12px] font-semibold text-[#141519]">{apt.time}</span>
                      <button
                        type="button"
                        onClick={() => handleInspectFile(apt.healthId, apt.patient)}
                        className="inline-flex items-center gap-1 rounded-full bg-[#141519] px-3 py-1.5 text-[11px] font-semibold text-white hover:scale-105"
                      >
                        <Eye className="h-3 w-3 text-[#C4B5FD]" />
                        <span>Inspect File</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Patient Consent Summary */}
            <div className="liquid-glass rounded-[28px] p-5 lg:col-span-5">
              <div className="mb-3.5 flex items-center justify-between">
                <h2 className="text-[16px] font-semibold text-[#141519]">
                  Patient Biomarker Alerts
                </h2>
                <AlertTriangle className="h-4 w-4 text-[#F43F5E]" />
              </div>

              <div className="space-y-2.5">
                {(activePatient?.metrics ?? []).slice(0, 4).map((m) => (
                  <div
                    key={m.id}
                    className="liquid-glass-chip flex items-center justify-between gap-2 rounded-[20px] p-3.5"
                  >
                    <div>
                      <p className="text-[13px] font-semibold text-[#141519]">{m.biomarker}</p>
                      <p className="text-[11px] capitalize text-[#6B7280]">
                        {m.organId} · {activePatient?.name}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[14px] font-semibold text-[#141519]">
                        {m.value} <span className="text-[11px] font-normal">{m.unit}</span>
                      </p>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${
                          m.status === 'critical'
                            ? 'bg-[#F43F5E]/15 text-[#F43F5E]'
                            : m.status === 'warning'
                              ? 'bg-[#F59E0B]/15 text-[#D97706]'
                              : 'bg-[#10B981]/15 text-[#059669]'
                        }`}
                      >
                        {m.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {(tab === 'patients' || tab === 'orders') && (
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
          {/* Patient Selector & Consent Lookup */}
          <div className="liquid-glass rounded-[28px] p-4 sm:p-5 lg:col-span-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-[#141519]">
                Consent-Granted Patients
              </h2>
              <button
                type="button"
                onClick={loadPatients}
                className="liquid-glass-chip flex h-8 w-8 items-center justify-center rounded-full"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>

            <div className="liquid-glass-chip mt-3 flex items-center gap-2 rounded-full px-3.5 py-2">
              <Search className="h-3.5 w-3.5 text-[#9D7BFF]" />
              <input
                type="text"
                value={healthIdSearch}
                onChange={(e) => setHealthIdSearch(e.target.value)}
                placeholder="Search Health ID or name…"
                className="w-full bg-transparent text-[12px] text-[#141519] outline-none"
              />
            </div>

            <div className="mt-3 space-y-2">
              {filteredPatients.map((p) => {
                const selected = activePatient?.id === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedPatientId(p.id)}
                    className={`w-full rounded-[20px] p-3.5 text-left transition-all ${
                      selected
                        ? 'bg-[#141519] text-white shadow-float'
                        : 'liquid-glass-chip text-[#141519] hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[13.5px] font-semibold">{p.name}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          selected ? 'bg-[#9D7BFF] text-white' : 'bg-[#ECEEF3] text-[#4B5563]'
                        }`}
                      >
                        {p.bloodType ?? 'AB+'}
                      </span>
                    </div>
                    <p className={`mt-0.5 text-[11px] ${selected ? 'text-white/75' : 'text-[#6B7280]'}`}>
                      Health ID: {p.healthId ?? 'Unassigned'} · {(p.metrics ?? []).length} lab markers
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Patient Clinical Dossier + 3D Inspect File OR Lab Orders & Notes */}
          <div className="space-y-4 lg:col-span-8">
            {activePatient && tab === 'patients' && (
              <div className="liquid-glass rounded-[28px] p-5">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/70 pb-4">
                  <div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#10B981]/15 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#059669]">
                      <ShieldCheck className="h-3 w-3" /> Consent Active
                    </span>
                    <h2 className="mt-1.5 text-[19px] font-semibold text-[#141519]">
                      {activePatient.name}
                    </h2>
                    <p className="text-[12px] text-[#6B7280]">
                      Health ID: {activePatient.healthId} · {activePatient.location ?? 'Dhaka'} ·{' '}
                      {activePatient.heightCm ?? 184} cm / {activePatient.weightKg ?? 78} kg
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="liquid-glass-chip rounded-full px-3 py-1.5 text-[11px] font-semibold text-[#F43F5E]">
                      Allergies: {activePatient.allergies ?? 'Penicillin'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setInspect3DOpen((v) => !v)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11.5px] font-semibold transition-all ${
                        inspect3DOpen
                          ? 'bg-[#141519] text-white shadow-float'
                          : 'liquid-glass-chip text-[#141519]'
                      }`}
                    >
                      <Sparkles className="h-3.5 w-3.5 text-[#C4B5FD]" />
                      <span>{inspect3DOpen ? 'Hide 3D Model' : 'Open 3D Model'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOrderOrgan(inspectRegion);
                        setTab('orders');
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#A78BFA] to-[#8B5CF6] px-3.5 py-1.5 text-[11.5px] font-semibold text-white shadow-violetGlow"
                    >
                      <FilePlus2 className="h-3.5 w-3.5" />
                      <span>Order Lab / Note</span>
                    </button>
                  </div>
                </div>

                {/* Interactive 3D Organ Model inside Inspect File */}
                {inspect3DOpen && (
                  <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-12">
                    <div className="relative h-[340px] overflow-hidden rounded-[24px] border border-white/80 bg-gradient-to-b from-white/70 to-[#E5E8F0]/70 sm:h-[390px] lg:col-span-7">
                      <AnatomyViewer3D
                        sex={inspectSex}
                        onSexChange={setInspectSex}
                        activeRegion={inspectRegion}
                        onSelectRegion={(region) => setInspectRegion(region)}
                        layers={inspectLayers}
                        onToggleLayer={(layer) =>
                          setInspectLayers((prev) => ({ ...prev, [layer]: !prev[layer] }))
                        }
                      />
                    </div>

                    <div className="flex flex-col justify-between gap-3 rounded-[24px] border border-white/80 bg-white/60 p-4 lg:col-span-5">
                      {(() => {
                        const regionMeta = BODY_REGIONS[inspectRegion];
                        const dbMetric = (activePatient.metrics ?? []).find(
                          (m) => m.organId === inspectRegion
                        );
                        return (
                          <>
                            <div>
                              <div className="flex items-center justify-between">
                                <span className="rounded-full bg-[#9D7BFF]/15 px-2.5 py-1 text-[10.5px] font-semibold text-[#7C3AED]">
                                  3D Organ Focus
                                </span>
                                <span className="text-[11px] font-medium text-[#6B7280]">
                                  {regionMeta.systemTitle}
                                </span>
                              </div>
                              <h3 className="mt-2 text-[17px] font-semibold text-[#141519]">
                                {regionMeta.label} —{' '}
                                {dbMetric?.biomarker ?? regionMeta.biomarker}
                              </h3>
                              <div className="mt-2 flex items-baseline gap-2">
                                <span className="text-[28px] font-bold tracking-tight text-[#141519]">
                                  {dbMetric?.value ?? regionMeta.value}
                                </span>
                                <span className="text-[12px] font-medium text-[#6B7280]">
                                  {dbMetric?.unit ?? regionMeta.unit}
                                </span>
                                <span
                                  className={`ml-auto rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold capitalize ${
                                    (dbMetric?.status ?? regionMeta.status) === 'critical'
                                      ? 'bg-[#F43F5E]/15 text-[#F43F5E]'
                                      : (dbMetric?.status ?? regionMeta.status) === 'warning'
                                        ? 'bg-[#F59E0B]/15 text-[#D97706]'
                                        : 'bg-[#10B981]/15 text-[#059669]'
                                  }`}
                                >
                                  {dbMetric?.status ?? regionMeta.status}
                                </span>
                              </div>
                              <p className="mt-2.5 rounded-2xl bg-white/80 p-3 text-[12px] leading-relaxed text-[#4B5563]">
                                {dbMetric?.note ?? regionMeta.note}
                              </p>
                            </div>

                            <div>
                              <p className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-[#6B7280]">
                                Quick Organ Switch
                              </p>
                              <div className="flex flex-wrap gap-1.5">
                                {ORGAN_ORDER.slice(0, 6).map((id) => (
                                  <button
                                    key={id}
                                    type="button"
                                    onClick={() => setInspectRegion(id)}
                                    className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-all ${
                                      inspectRegion === id
                                        ? 'bg-[#141519] text-white'
                                        : 'bg-white/80 text-[#4B5563] hover:bg-white'
                                    }`}
                                  >
                                    {BODY_REGIONS[id].label}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </>
                        );
                      })()}
                    </div>
                  </div>
                )}

                {/* Biomarkers Table + Add / Remove */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-[13.5px] font-semibold text-[#141519]">
                    Archived Lab Biomarkers ({(activePatient.metrics ?? []).length})
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowAddBio((v) => !v)}
                    className="inline-flex items-center gap-1 rounded-full bg-[#141519] px-3 py-1 text-[11px] font-semibold text-white"
                  >
                    <Plus className="h-3 w-3 text-[#C4B5FD]" />
                    <span>{showAddBio ? 'Cancel' : 'Add Biomarker'}</span>
                  </button>
                </div>

                {showAddBio && (
                  <form
                    onSubmit={handleAddBiomarker}
                    className="mt-2.5 grid grid-cols-1 gap-2 rounded-2xl border border-white/80 bg-white/75 p-3 sm:grid-cols-3"
                  >
                    <select
                      value={bioOrgan}
                      onChange={(e) => setBioOrgan(e.target.value as BodyRegionId)}
                      className="rounded-xl bg-white px-3 py-2 text-[12px] font-medium text-[#141519] outline-none"
                    >
                      {ORGAN_ORDER.map((id) => (
                        <option key={id} value={id}>
                          {BODY_REGIONS[id].label}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      required
                      value={bioName}
                      onChange={(e) => setBioName(e.target.value)}
                      placeholder="Biomarker (e.g. HbA1c)"
                      className="rounded-xl bg-white px-3 py-2 text-[12px] text-[#141519] outline-none"
                    />
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        required
                        value={bioValue}
                        onChange={(e) => setBioValue(e.target.value)}
                        placeholder="Value"
                        className="w-1/2 rounded-xl bg-white px-3 py-2 text-[12px] font-semibold text-[#141519] outline-none"
                      />
                      <input
                        type="text"
                        value={bioUnit}
                        onChange={(e) => setBioUnit(e.target.value)}
                        placeholder="Unit"
                        className="w-1/2 rounded-xl bg-white px-3 py-2 text-[12px] text-[#141519] outline-none"
                      />
                    </div>
                    <select
                      value={bioStatus}
                      onChange={(e) =>
                        setBioStatus(e.target.value as 'normal' | 'warning' | 'critical')
                      }
                      className="rounded-xl bg-white px-3 py-2 text-[12px] font-medium text-[#141519] outline-none"
                    >
                      <option value="normal">Normal</option>
                      <option value="warning">Warning</option>
                      <option value="critical">Critical</option>
                    </select>
                    <input
                      type="text"
                      value={bioNote}
                      onChange={(e) => setBioNote(e.target.value)}
                      placeholder="Clinical observation note"
                      className="rounded-xl bg-white px-3 py-2 text-[12px] text-[#141519] outline-none sm:col-span-2"
                    />
                    <button
                      type="submit"
                      className="rounded-full bg-gradient-to-r from-[#A78BFA] to-[#8B5CF6] px-4 py-2 text-[11.5px] font-semibold text-white sm:col-span-3"
                    >
                      Save Biomarker to Patient File
                    </button>
                  </form>
                )}

                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {(activePatient.metrics ?? []).map((m) => (
                    <div
                      key={m.id}
                      className={`liquid-glass-chip flex items-center justify-between rounded-2xl p-3 transition-all hover:bg-white ${
                        inspectRegion === m.organId ? 'ring-2 ring-[#9D7BFF]' : ''
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          if (ORGAN_ORDER.includes(m.organId as BodyRegionId)) {
                            setInspectRegion(m.organId as BodyRegionId);
                            setInspect3DOpen(true);
                          }
                        }}
                        className="flex-1 text-left"
                      >
                        <p className="text-[12.5px] font-semibold text-[#141519]">{m.biomarker}</p>
                        <p className="text-[11px] capitalize text-[#6B7280]">{m.organId}</p>
                      </button>
                      <div className="flex items-center gap-2.5">
                        <div className="text-right">
                          <p className="text-[14px] font-semibold text-[#141519]">
                            {m.value} <span className="text-[11px] font-normal">{m.unit}</span>
                          </p>
                          <span
                            className={`text-[10px] font-semibold uppercase ${
                              m.status === 'critical'
                                ? 'text-[#F43F5E]'
                                : m.status === 'warning'
                                  ? 'text-[#D97706]'
                                  : 'text-[#059669]'
                            }`}
                          >
                            {m.status}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteBiomarker(m.id)}
                          title="Remove biomarker"
                          className="rounded-full p-1.5 text-[#9CA3AF] hover:bg-[#F43F5E]/10 hover:text-[#F43F5E]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Order Lab Test / Consultation Note + Sent History (Persists to Postgres) */}
            {tab === 'orders' && (
              <>
                <form onSubmit={handleOrderTest} className="liquid-glass rounded-[28px] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <FilePlus2 className="h-4 w-4 text-[#9D7BFF]" />
                      <h3 className="text-[15.5px] font-semibold text-[#141519]">
                        Order Lab Test / Write Consultation Note
                      </h3>
                    </div>
                    {activePatient && (
                      <span className="rounded-full bg-[#9D7BFF]/15 px-3 py-1 text-[11px] font-semibold text-[#7C3AED]">
                        Patient: {activePatient.name} ({activePatient.healthId})
                      </span>
                    )}
                  </div>

                  <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      required
                      value={orderTitle}
                      onChange={(e) => setOrderTitle(e.target.value)}
                      placeholder="Test or prescription (e.g. Repeat hs-CRP & Lipid Panel)"
                      className="rounded-2xl bg-white/85 px-3.5 py-2.5 text-[12.5px] text-[#141519] outline-none ring-1 ring-white focus:ring-[#9D7BFF] sm:col-span-2"
                    />
                    <select
                      value={orderCategory}
                      onChange={(e) =>
                        setOrderCategory(e.target.value as 'Lab' | 'Follow-up' | 'Medication')
                      }
                      className="rounded-2xl bg-white/85 px-3.5 py-2.5 text-[12.5px] font-medium text-[#141519] outline-none"
                    >
                      <option value="Lab">Diagnostic Lab Order</option>
                      <option value="Follow-up">Specialist Follow-up</option>
                      <option value="Medication">Medication Protocol</option>
                    </select>
                    <select
                      value={orderOrgan}
                      onChange={(e) => setOrderOrgan(e.target.value as BodyRegionId)}
                      className="rounded-2xl bg-white/85 px-3.5 py-2.5 text-[12.5px] font-medium text-[#141519] outline-none"
                    >
                      {ORGAN_ORDER.map((id) => (
                        <option key={id} value={id}>
                          Organ: {BODY_REGIONS[id].label}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={orderSchedule}
                      onChange={(e) => setOrderSchedule(e.target.value)}
                      placeholder="Schedule & facility"
                      className="rounded-2xl bg-white/85 px-3.5 py-2.5 text-[12.5px] text-[#141519] outline-none sm:col-span-2"
                    />
                    <textarea
                      rows={3}
                      value={orderNote}
                      onChange={(e) => setOrderNote(e.target.value)}
                      placeholder="Clinical consultation note & prep instructions…"
                      className="rounded-2xl bg-white/85 px-3.5 py-2.5 text-[12.5px] text-[#141519] outline-none sm:col-span-2"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || !activePatient}
                    className="mt-3.5 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#A78BFA] to-[#8B5CF6] px-5 py-2.5 text-[12.5px] font-semibold text-white shadow-violetGlow disabled:opacity-60"
                  >
                    <Stethoscope className="h-4 w-4" />
                    <span>{submitting ? 'Saving to PostgreSQL…' : 'Send to Patient Test Plan'}</span>
                  </button>
                </form>

                {/* Sent Lab Orders & Consultation Notes History */}
                <div className="liquid-glass rounded-[28px] p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-[15.5px] font-semibold text-[#141519]">
                      Sent Lab Orders & Consultation Notes ({(activePatient?.testPlans ?? []).length})
                    </h3>
                    <span className="text-[11px] font-medium text-[#6B7280]">
                      Synced with PostgreSQL
                    </span>
                  </div>

                  <div className="mt-3 space-y-2.5">
                    {(activePatient?.testPlans ?? []).length === 0 ? (
                      <p className="rounded-2xl bg-white/60 p-4 text-[12.5px] text-[#6B7280]">
                        No lab orders or consultation notes recorded for this patient yet.
                      </p>
                    ) : (
                      (activePatient?.testPlans ?? []).map((tp) => (
                        <div key={tp.id} className="liquid-glass-chip rounded-[20px] p-3.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="rounded-full bg-[#141519] px-2.5 py-0.5 text-[10px] font-semibold text-white">
                                {tp.category}
                              </span>
                              <p className="text-[13.5px] font-semibold text-[#141519]">
                                {tp.title}
                              </p>
                            </div>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${
                                tp.status === 'Completed'
                                  ? 'bg-[#10B981]/15 text-[#059669]'
                                  : 'bg-[#F59E0B]/15 text-[#D97706]'
                              }`}
                            >
                              {tp.status}
                            </span>
                          </div>
                          <p className="mt-1 text-[11.5px] font-medium text-[#7C3AED]">
                            {tp.schedule}
                          </p>
                          {tp.note && (
                            <p className="mt-1.5 text-[12px] leading-relaxed text-[#4B5563]">
                              {tp.note}
                            </p>
                          )}
                          <div className="mt-2.5 flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateTestPlanStatus(
                                  tp.id,
                                  tp.status === 'Completed' ? 'Due soon' : 'Completed'
                                )
                              }
                              className="inline-flex items-center gap-1 rounded-full bg-[#10B981]/15 px-2.5 py-1 text-[10.5px] font-semibold text-[#059669]"
                            >
                              <Check className="h-3 w-3" />
                              <span>
                                {tp.status === 'Completed' ? 'Reopen Order' : 'Mark Completed'}
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteTestPlan(tp.id)}
                              className="inline-flex items-center gap-1 rounded-full bg-[#F43F5E]/10 px-2.5 py-1 text-[10.5px] font-semibold text-[#F43F5E]"
                            >
                              <Trash2 className="h-3 w-3" />
                              <span>Remove</span>
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {tab === 'appointments' && (
        <div className="liquid-glass rounded-[28px] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-[17px] font-semibold text-[#141519]">
                Doctor Consultation Flow
              </h2>
              <p className="text-[12px] text-[#6B7280]">
                Manage patient queue stages in Kanban or inspect daily chamber slots in Calendar.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowNewApt((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#A78BFA] to-[#8B5CF6] px-3.5 py-1.5 text-[12px] font-semibold text-white shadow-violetGlow"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{showNewApt ? 'Cancel' : 'New Appointment'}</span>
              </button>

              <div className="inline-flex items-center gap-1 rounded-full border border-white/80 bg-white/75 p-1 shadow-card">
                <button
                  type="button"
                  onClick={() => setAptView('kanban')}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-all ${
                    aptView === 'kanban'
                      ? 'bg-[#141519] text-white shadow-float'
                      : 'text-[#4B5563] hover:text-[#141519]'
                  }`}
                >
                  <Columns3 className="h-3.5 w-3.5" />
                  <span>Kanban</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAptView('calendar')}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-all ${
                    aptView === 'calendar'
                      ? 'bg-[#141519] text-white shadow-float'
                      : 'text-[#4B5563] hover:text-[#141519]'
                  }`}
                >
                  <CalendarDays className="h-3.5 w-3.5" />
                  <span>Calendar</span>
                </button>
              </div>
            </div>
          </div>

          {showNewApt && (
            <form
              onSubmit={handleAddAppointment}
              className="mt-4 grid grid-cols-1 gap-2.5 rounded-[22px] border border-white/80 bg-white/70 p-4 sm:grid-cols-3"
            >
              <input
                type="text"
                required
                value={newAptPatient}
                onChange={(e) => setNewAptPatient(e.target.value)}
                placeholder="Patient name"
                className="rounded-xl bg-white px-3 py-2 text-[12px] text-[#141519] outline-none"
              />
              <input
                type="text"
                required
                value={newAptHealthId}
                onChange={(e) => setNewAptHealthId(e.target.value)}
                placeholder="Health ID (e.g. SA-8842-1904)"
                className="rounded-xl bg-white px-3 py-2 text-[12px] text-[#141519] outline-none"
              />
              <select
                value={newAptDay}
                onChange={(e) => setNewAptDay(Number(e.target.value))}
                className="rounded-xl bg-white px-3 py-2 text-[12px] text-[#141519] outline-none"
              >
                {CALENDAR_DAYS.map((d) => (
                  <option key={d.offset} value={d.offset}>
                    {d.day} ({d.date})
                  </option>
                ))}
              </select>
              <select
                value={newAptSlot}
                onChange={(e) => {
                  setNewAptSlot(e.target.value);
                  setNewAptTime(e.target.value);
                }}
                className="rounded-xl bg-white px-3 py-2 text-[12px] text-[#141519] outline-none"
              >
                {CALENDAR_SLOTS.map((s) => (
                  <option key={s} value={s}>
                    Slot: {s}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                value={newAptType}
                onChange={(e) => setNewAptType(e.target.value)}
                placeholder="Consultation type"
                className="rounded-xl bg-white px-3 py-2 text-[12px] text-[#141519] outline-none"
              />
              <input
                type="text"
                value={newAptVitals}
                onChange={(e) => setNewAptVitals(e.target.value)}
                placeholder="Initial vitals"
                className="rounded-xl bg-white px-3 py-2 text-[12px] text-[#141519] outline-none"
              />
              <button
                type="submit"
                className="rounded-full bg-[#141519] px-4 py-2 text-[12px] font-semibold text-white sm:col-span-3"
              >
                Schedule Appointment in PostgreSQL
              </button>
            </form>
          )}

          {aptView === 'kanban' ? (
            <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
              {(
                [
                  { id: 'waiting', title: 'Waiting Room', badgeBg: 'bg-[#F59E0B]/15 text-[#D97706]' },
                  {
                    id: 'in_progress',
                    title: 'In Consultation',
                    badgeBg: 'bg-[#9D7BFF]/15 text-[#7C3AED]',
                  },
                  { id: 'completed', title: 'Completed', badgeBg: 'bg-[#10B981]/15 text-[#059669]' },
                ] as const
              ).map((col) => {
                const colItems = appointments.filter((a) => a.stage === col.id);
                return (
                  <div
                    key={col.id}
                    className="rounded-[24px] border border-white/80 bg-white/45 p-3.5 backdrop-blur-xl"
                  >
                    <div className="mb-3 flex items-center justify-between px-1">
                      <h3 className="text-[13.5px] font-semibold text-[#141519]">{col.title}</h3>
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${col.badgeBg}`}>
                        {colItems.length}
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      {colItems.map((apt) => (
                        <div key={apt.id} className="liquid-glass-chip rounded-[20px] p-3.5">
                          <div className="flex items-center justify-between">
                            <span className="rounded-full bg-[#141519] px-2.5 py-0.5 text-[10.5px] font-semibold text-white">
                              {apt.time}
                            </span>
                            <span className="text-[11px] font-semibold text-[#7C3AED]">
                              {apt.healthId}
                            </span>
                          </div>
                          <h4 className="mt-2.5 text-[14.5px] font-semibold text-[#141519]">
                            {apt.patient}
                          </h4>
                          <p className="mt-0.5 text-[11.5px] text-[#6B7280]">{apt.type}</p>
                          <p className="mt-1 text-[11px] font-medium text-[#141519]">
                            {apt.vitals}
                          </p>

                          <div className="mt-3 flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleInspectFile(apt.healthId, apt.patient)}
                              className="inline-flex items-center gap-1 rounded-full bg-[#141519] px-3 py-1 text-[10.5px] font-semibold text-white"
                            >
                              <Eye className="h-3 w-3 text-[#C4B5FD]" />
                              <span>Inspect File</span>
                            </button>

                            {col.id === 'waiting' && (
                              <button
                                type="button"
                                onClick={() => moveAppointmentStage(apt.id, 'in_progress')}
                                className="inline-flex items-center gap-1 rounded-full bg-[#9D7BFF]/15 px-2.5 py-1 text-[10.5px] font-semibold text-[#7C3AED]"
                              >
                                <span>Start Consult</span>
                                <ArrowRight className="h-3 w-3" />
                              </button>
                            )}
                            {col.id === 'in_progress' && (
                              <button
                                type="button"
                                onClick={() => moveAppointmentStage(apt.id, 'completed')}
                                className="inline-flex items-center gap-1 rounded-full bg-[#10B981]/15 px-2.5 py-1 text-[10.5px] font-semibold text-[#059669]"
                              >
                                <Check className="h-3 w-3" />
                                <span>Complete</span>
                              </button>
                            )}
                            {col.id === 'completed' && (
                              <button
                                type="button"
                                onClick={() => moveAppointmentStage(apt.id, 'waiting')}
                                className="rounded-full bg-white/80 px-2.5 py-1 text-[10.5px] font-semibold text-[#4B5563]"
                              >
                                Reopen
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleDeleteAppointment(apt.id)}
                              title="Cancel appointment"
                              className="ml-auto rounded-full p-1 text-[#9CA3AF] hover:bg-[#F43F5E]/10 hover:text-[#F43F5E]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              {/* 6-Day Strip */}
              <div className="flex gap-2 overflow-x-auto pb-1">
                {CALENDAR_DAYS.map((d) => {
                  const active = selectedCalDay === d.offset;
                  const count = appointments.filter((a) => a.dayOffset === d.offset).length;
                  return (
                    <button
                      key={d.offset}
                      type="button"
                      onClick={() => setSelectedCalDay(d.offset)}
                      className={`flex min-w-[84px] flex-col items-center rounded-2xl px-3.5 py-2.5 transition-all ${
                        active
                          ? 'bg-[#141519] text-white shadow-float'
                          : 'liquid-glass-chip text-[#141519]'
                      }`}
                    >
                      <span className={`text-[10.5px] ${active ? 'text-white/70' : 'text-[#6B7280]'}`}>
                        {d.day}
                      </span>
                      <span className="mt-0.5 text-[13px] font-semibold">{d.date}</span>
                      <span
                        className={`mt-1 rounded-full px-2 py-0.5 text-[9.5px] font-semibold ${
                          active ? 'bg-[#9D7BFF] text-white' : 'bg-[#ECEEF3] text-[#4B5563]'
                        }`}
                      >
                        {count} appts
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Hourly Timeline */}
              <div className="space-y-2">
                {CALENDAR_SLOTS.map((slot) => {
                  const slotApt = appointments.find(
                    (a) => a.dayOffset === selectedCalDay && a.hourSlot === slot
                  );
                  return (
                    <div
                      key={slot}
                      className="flex flex-col gap-2 rounded-[22px] border border-white/80 bg-white/55 p-3 sm:flex-row sm:items-center"
                    >
                      <span className="w-20 shrink-0 text-[12px] font-semibold text-[#6B7280]">
                        {slot}
                      </span>
                      {slotApt ? (
                        <div className="liquid-glass-chip flex flex-1 flex-wrap items-center justify-between gap-2 rounded-2xl p-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="text-[13.5px] font-semibold text-[#141519]">
                                {slotApt.patient}
                              </p>
                              <span className="rounded-full bg-[#9D7BFF]/15 px-2 py-0.5 text-[10px] font-semibold text-[#7C3AED]">
                                {slotApt.healthId}
                              </span>
                            </div>
                            <p className="text-[11.5px] text-[#6B7280]">
                              {slotApt.time} · {slotApt.type} · {slotApt.vitals}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleInspectFile(slotApt.healthId, slotApt.patient)}
                            className="inline-flex items-center gap-1 rounded-full bg-[#141519] px-3 py-1.5 text-[11px] font-semibold text-white"
                          >
                            <Eye className="h-3 w-3 text-[#C4B5FD]" />
                            <span>Inspect File</span>
                          </button>
                        </div>
                      ) : (
                        <div className="flex-1 rounded-2xl border border-dashed border-[#D1D5DB] px-3.5 py-2.5 text-[11.5px] text-[#9CA3AF]">
                          Available chamber slot · Square Heart Centre
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * 2. PHARMACY & DIAGNOSTIC LAB PORTAL (Full PostgreSQL CRUD)
 * ========================================================================== */
interface InquiryItem {
  id: string;
  patientName: string;
  medicineName: string;
  pharmacyName: string;
  status: 'PENDING' | 'IN_STOCK' | 'OUT_OF_STOCK';
  createdAt: string;
}

interface MedicineStockItem {
  id: string;
  name: string;
  category: string;
  stock: number;
  priceBdt: number;
  status: string;
}

interface LabReportItem {
  id: string;
  organId: string;
  biomarker: string;
  value: string;
  unit: string;
  status: string;
  note: string | null;
  recordedAt: string;
  user?: { name: string; healthId: string | null };
}

export function PharmacyPortal({ user, onLogout }: PortalProps) {
  const [tab, setTab] = useState('inquiries');
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [inventory, setInventory] = useState<MedicineStockItem[]>([]);
  const [reports, setReports] = useState<LabReportItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Add Inquiry form
  const [showAddInq, setShowAddInq] = useState(false);
  const [inqPatient, setInqPatient] = useState('');
  const [inqMedicine, setInqMedicine] = useState('');
  const [inqPharmacy, setInqPharmacy] = useState('Pulse Care Pharmacy');

  // Upload Lab Report form (includes required healthId!)
  const [reportHealthId, setReportHealthId] = useState('SA-8842-1904');
  const [organId, setOrganId] = useState<BodyRegionId>('heart');
  const [biomarker, setBiomarker] = useState('C-reactive protein (CRP)');
  const [value, setValue] = useState('11.4');
  const [unit, setUnit] = useState('mg/L');
  const [status, setStatus] = useState<'normal' | 'warning' | 'critical'>('warning');
  const [note, setNote] = useState('Follow-up hs-CRP decreasing positively.');

  // Add Medicine Stock form
  const [showAddMed, setShowAddMed] = useState(false);
  const [medName, setMedName] = useState('');
  const [medCategory, setMedCategory] = useState('Cardiovascular');
  const [medStock, setMedStock] = useState('100');
  const [medPrice, setMedPrice] = useState('180');

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [inqRes, invRes, repRes] = await Promise.all([
        apiFetch<{ inquiries: InquiryItem[] }>('/pharmacy/inquiries'),
        apiFetch<{ items: MedicineStockItem[] }>('/pharmacy/inventory'),
        apiFetch<{ reports: LabReportItem[] }>('/pharmacy/reports'),
      ]);
      setInquiries(inqRes.inquiries);
      setInventory(invRes.items);
      setReports(repRes.reports);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to load pharmacy data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleAddInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inqPatient.trim() || !inqMedicine.trim()) return;
    setError(null);
    try {
      await apiFetch('/pharmacy/inquiries', {
        method: 'POST',
        body: JSON.stringify({
          patientName: inqPatient.trim(),
          medicineName: inqMedicine.trim(),
          pharmacyName: inqPharmacy.trim() || 'Pulse Care Pharmacy',
        }),
      });
      setInqPatient('');
      setInqMedicine('');
      setShowAddInq(false);
      setToast('New prescription inquiry added to queue.');
      await loadAll();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to create inquiry.');
    }
  };

  const handleInquiryStatus = async (id: string, next: InquiryItem['status']) => {
    setError(null);
    try {
      await apiFetch(`/pharmacy/inquiries/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: next }),
      });
      setToast(`Inquiry marked as ${next.replace('_', ' ')}.`);
      await loadAll();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to update inquiry.');
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    setError(null);
    try {
      await apiFetch(`/pharmacy/inquiries/${id}`, { method: 'DELETE' });
      setToast('Inquiry removed.');
      await loadAll();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to delete inquiry.');
    }
  };

  const handleUploadReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setToast(null);
    try {
      await apiFetch('/pharmacy/upload-report', {
        method: 'POST',
        body: JSON.stringify({
          healthId: reportHealthId.trim(),
          organId,
          biomarker: biomarker.trim(),
          value: value.trim(),
          unit: unit.trim(),
          status,
          note: note.trim(),
        }),
      });
      setToast(`Verified ${biomarker} (${value} ${unit}) synced to ${reportHealthId}.`);
      await loadAll();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to publish lab report.');
    }
  };

  const handleDeleteReport = async (id: string) => {
    setError(null);
    try {
      await apiFetch(`/pharmacy/reports/${id}`, { method: 'DELETE' });
      setToast('Lab report deleted.');
      await loadAll();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to delete lab report.');
    }
  };

  const handleAddMedicine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!medName.trim()) return;
    setError(null);
    try {
      await apiFetch('/pharmacy/inventory', {
        method: 'POST',
        body: JSON.stringify({
          name: medName.trim(),
          category: medCategory.trim(),
          stock: Number(medStock) || 0,
          priceBdt: Number(medPrice) || 150,
        }),
      });
      setMedName('');
      setShowAddMed(false);
      setToast('Medicine added to pharmacy inventory.');
      await loadAll();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to add medicine.');
    }
  };

  const handleAdjustStock = async (item: MedicineStockItem, delta: number) => {
    setError(null);
    try {
      await apiFetch(`/pharmacy/inventory/${item.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ stock: Math.max(0, item.stock + delta) }),
      });
      await loadAll();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to adjust stock.');
    }
  };

  const handleDeleteMedicine = async (id: string) => {
    setError(null);
    try {
      await apiFetch(`/pharmacy/inventory/${id}`, { method: 'DELETE' });
      setToast('Medicine removed from stock.');
      await loadAll();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to remove medicine.');
    }
  };

  return (
    <div className="space-y-4">
      <PortalTopBar
        user={user}
        brandLabel="Pharmacy & Lab"
        activeTab={tab}
        onTabChange={setTab}
        onLogout={onLogout}
        tabs={[
          { id: 'inquiries', label: 'Rx & Inquiries', icon: Pill },
          { id: 'upload', label: 'Upload Lab Report', icon: FlaskConical },
          { id: 'inventory', label: 'Medicine Stock', icon: ClipboardList },
        ]}
      />

      {error && (
        <div className="liquid-glass flex items-center justify-between rounded-2xl bg-[#F43F5E]/15 px-4 py-3 text-xs font-semibold text-[#F43F5E]">
          <span>{error}</span>
          <button type="button" onClick={() => setError(null)} className="underline">
            Dismiss
          </button>
        </div>
      )}

      {toast && (
        <div className="liquid-glass flex items-center justify-between rounded-2xl bg-[#10B981]/15 px-4 py-3 text-xs font-semibold text-[#059669]">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" />
            {toast}
          </span>
          <button type="button" onClick={() => setToast(null)} className="underline">
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div
          style={{
            background:
              'linear-gradient(135deg, rgba(167,139,250,0.96) 0%, rgba(124,58,237,0.95) 100%)',
          }}
          className="rounded-[26px] border border-white/60 p-5 text-white shadow-violetGlow"
        >
          <p className="text-[11px] font-semibold text-white/85">Pending Rx Inquiries</p>
          <p className="mt-2 text-[30px] font-semibold leading-none">
            {inquiries.filter((i) => i.status === 'PENDING').length}
          </p>
          <p className="mt-1.5 text-[11px] text-white/85">Pulse Care Pharmacy</p>
        </div>
        <div className="liquid-glass rounded-[26px] p-5">
          <p className="text-[11px] font-medium text-[#6B7280]">Stocked Medicines</p>
          <p className="mt-2 text-[30px] font-semibold leading-none text-[#141519]">
            {inventory.length}
          </p>
          <p className="mt-1.5 text-[11px] text-[#059669]">Real-time Postgres sync</p>
        </div>
        <div className="liquid-glass rounded-[26px] p-5">
          <p className="text-[11px] font-medium text-[#6B7280]">Published Lab Reports</p>
          <p className="mt-2 text-[30px] font-semibold leading-none text-[#141519]">
            {reports.length}
          </p>
          <p className="mt-1.5 text-[11px] text-[#7C3AED]">Shasthyo Lab Express</p>
        </div>
      </div>

      {tab === 'inquiries' && (
        <div className="liquid-glass rounded-[28px] p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[16px] font-semibold text-[#141519]">
              Medicine Availability & Prescription Inquiries
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowAddInq((v) => !v)}
                className="inline-flex items-center gap-1 rounded-full bg-[#141519] px-3.5 py-1.5 text-[11.5px] font-semibold text-white"
              >
                <Plus className="h-3.5 w-3.5 text-[#C4B5FD]" />
                <span>{showAddInq ? 'Cancel' : 'Add Rx Inquiry'}</span>
              </button>
              <button
                type="button"
                onClick={loadAll}
                className="liquid-glass-chip flex h-8 w-8 items-center justify-center rounded-full"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {showAddInq && (
            <form
              onSubmit={handleAddInquiry}
              className="mb-4 grid grid-cols-1 gap-2.5 rounded-2xl border border-white/80 bg-white/75 p-4 sm:grid-cols-3"
            >
              <input
                type="text"
                required
                value={inqPatient}
                onChange={(e) => setInqPatient(e.target.value)}
                placeholder="Patient name"
                className="rounded-xl bg-white px-3 py-2 text-[12px] text-[#141519] outline-none"
              />
              <input
                type="text"
                required
                value={inqMedicine}
                onChange={(e) => setInqMedicine(e.target.value)}
                placeholder="Medicine & dosage"
                className="rounded-xl bg-white px-3 py-2 text-[12px] text-[#141519] outline-none"
              />
              <input
                type="text"
                value={inqPharmacy}
                onChange={(e) => setInqPharmacy(e.target.value)}
                placeholder="Pharmacy branch"
                className="rounded-xl bg-white px-3 py-2 text-[12px] text-[#141519] outline-none"
              />
              <button
                type="submit"
                className="rounded-full bg-gradient-to-r from-[#A78BFA] to-[#8B5CF6] px-4 py-2 text-[12px] font-semibold text-white sm:col-span-3"
              >
                Create Rx Inquiry
              </button>
            </form>
          )}

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {inquiries.map((inq) => (
              <div
                key={inq.id}
                className="liquid-glass-chip flex flex-wrap items-center justify-between gap-3 rounded-[22px] p-4"
              >
                <div>
                  <p className="text-[14px] font-semibold text-[#141519]">{inq.medicineName}</p>
                  <p className="text-[11.5px] text-[#6B7280]">
                    Patient: {inq.patientName} · {inq.pharmacyName}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleInquiryStatus(inq.id, 'IN_STOCK')}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold ${
                      inq.status === 'IN_STOCK'
                        ? 'bg-[#10B981] text-white'
                        : 'bg-white text-[#141519]'
                    }`}
                  >
                    <PackageCheck className="h-3.5 w-3.5" /> In Stock
                  </button>
                  <button
                    type="button"
                    onClick={() => handleInquiryStatus(inq.id, 'OUT_OF_STOCK')}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold ${
                      inq.status === 'OUT_OF_STOCK'
                        ? 'bg-[#F43F5E] text-white'
                        : 'bg-white text-[#6B7280]'
                    }`}
                  >
                    <PackageX className="h-3.5 w-3.5" /> Out
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteInquiry(inq.id)}
                    title="Remove inquiry"
                    className="rounded-full p-1.5 text-[#9CA3AF] hover:bg-[#F43F5E]/10 hover:text-[#F43F5E]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'upload' && (
        <div className="space-y-4">
          <form onSubmit={handleUploadReport} className="liquid-glass rounded-[28px] p-5 sm:p-6">
            <h2 className="text-[16px] font-semibold text-[#141519]">
              Upload Verified Biomarker Report to Patient Health ID
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <input
                type="text"
                required
                value={reportHealthId}
                onChange={(e) => setReportHealthId(e.target.value)}
                placeholder="Patient Health ID (e.g. SA-8842-1904)"
                className="rounded-2xl bg-white/85 px-3.5 py-2.5 text-[12.5px] font-semibold text-[#7C3AED] outline-none"
              />
              <select
                value={organId}
                onChange={(e) => setOrganId(e.target.value as BodyRegionId)}
                className="rounded-2xl bg-white/85 px-3.5 py-2.5 text-[12.5px] font-medium text-[#141519] outline-none"
              >
                {ORGAN_ORDER.map((id) => (
                  <option key={id} value={id}>
                    {BODY_REGIONS[id].label}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                value={biomarker}
                onChange={(e) => setBiomarker(e.target.value)}
                placeholder="Biomarker name"
                className="rounded-2xl bg-white/85 px-3.5 py-2.5 text-[12.5px] text-[#141519] outline-none"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  placeholder="Value"
                  className="w-1/2 rounded-2xl bg-white/85 px-3.5 py-2.5 text-[12.5px] font-semibold text-[#141519] outline-none"
                />
                <input
                  type="text"
                  required
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  placeholder="Unit"
                  className="w-1/2 rounded-2xl bg-white/85 px-3.5 py-2.5 text-[12.5px] text-[#141519] outline-none"
                />
              </div>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as 'normal' | 'warning' | 'critical')}
                className="rounded-2xl bg-white/85 px-3.5 py-2.5 text-[12.5px] font-medium text-[#141519] outline-none"
              >
                <option value="normal">Normal</option>
                <option value="warning">Warning / Mild</option>
                <option value="critical">Critical</option>
              </select>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Lab clinical note"
                className="rounded-2xl bg-white/85 px-3.5 py-2.5 text-[12.5px] text-[#141519] outline-none"
              />
            </div>
            <button
              type="submit"
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#A78BFA] to-[#8B5CF6] px-5 py-2.5 text-[12.5px] font-semibold text-white shadow-violetGlow"
            >
              <FlaskConical className="h-4 w-4" />
              <span>Publish Verified Report to Patient</span>
            </button>
          </form>

          <div className="liquid-glass rounded-[28px] p-5">
            <h3 className="mb-3 text-[15.5px] font-semibold text-[#141519]">
              Recently Published Diagnostic Reports ({reports.length})
            </h3>
            <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
              {reports.map((rep) => (
                <div
                  key={rep.id}
                  className="liquid-glass-chip flex items-center justify-between gap-2 rounded-2xl p-3.5"
                >
                  <div>
                    <p className="text-[13px] font-semibold text-[#141519]">
                      {rep.biomarker} — {rep.value} {rep.unit}
                    </p>
                    <p className="text-[11px] text-[#6B7280]">
                      {rep.user?.name ?? 'Patient'} ({rep.user?.healthId ?? 'SA-8842-1904'}) ·{' '}
                      <span className="capitalize">{rep.organId}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteReport(rep.id)}
                    title="Delete report"
                    className="rounded-full p-1.5 text-[#9CA3AF] hover:bg-[#F43F5E]/10 hover:text-[#F43F5E]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'inventory' && (
        <div className="liquid-glass rounded-[28px] p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[16px] font-semibold text-[#141519]">
              Pharmacy Medicine Stock ({inventory.length})
            </h2>
            <button
              type="button"
              onClick={() => setShowAddMed((v) => !v)}
              className="inline-flex items-center gap-1 rounded-full bg-[#141519] px-3.5 py-1.5 text-[11.5px] font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5 text-[#C4B5FD]" />
              <span>{showAddMed ? 'Cancel' : 'Add Medicine'}</span>
            </button>
          </div>

          {showAddMed && (
            <form
              onSubmit={handleAddMedicine}
              className="mb-4 grid grid-cols-1 gap-2.5 rounded-2xl border border-white/80 bg-white/75 p-4 sm:grid-cols-4"
            >
              <input
                type="text"
                required
                value={medName}
                onChange={(e) => setMedName(e.target.value)}
                placeholder="Medicine name & mg"
                className="rounded-xl bg-white px-3 py-2 text-[12px] text-[#141519] outline-none sm:col-span-2"
              />
              <input
                type="text"
                required
                value={medCategory}
                onChange={(e) => setMedCategory(e.target.value)}
                placeholder="Category"
                className="rounded-xl bg-white px-3 py-2 text-[12px] text-[#141519] outline-none"
              />
              <div className="flex gap-1.5">
                <input
                  type="number"
                  required
                  value={medStock}
                  onChange={(e) => setMedStock(e.target.value)}
                  placeholder="Qty"
                  className="w-1/2 rounded-xl bg-white px-3 py-2 text-[12px] text-[#141519] outline-none"
                />
                <input
                  type="number"
                  required
                  value={medPrice}
                  onChange={(e) => setMedPrice(e.target.value)}
                  placeholder="BDT"
                  className="w-1/2 rounded-xl bg-white px-3 py-2 text-[12px] text-[#141519] outline-none"
                />
              </div>
              <button
                type="submit"
                className="rounded-full bg-gradient-to-r from-[#A78BFA] to-[#8B5CF6] px-4 py-2 text-[12px] font-semibold text-white sm:col-span-4"
              >
                Save Medicine to Stock
              </button>
            </form>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {inventory.map((item) => (
              <div
                key={item.id}
                className="liquid-glass-chip flex flex-wrap items-center justify-between gap-2 rounded-[20px] p-4"
              >
                <div>
                  <p className="text-[13.5px] font-semibold text-[#141519]">{item.name}</p>
                  <p className="text-[11px] text-[#6B7280]">
                    {item.category} · ৳{item.priceBdt}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="text-right">
                    <p className="text-[13px] font-semibold text-[#141519]">{item.stock} units</p>
                    <span
                      className={`text-[10.5px] font-semibold ${
                        item.status === 'Out of Stock'
                          ? 'text-[#F43F5E]'
                          : item.status === 'Low Stock'
                            ? 'text-[#D97706]'
                            : 'text-[#059669]'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleAdjustStock(item, -10)}
                      className="rounded-full bg-white px-2 py-1 text-[11px] font-bold text-[#141519]"
                    >
                      -10
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAdjustStock(item, 10)}
                      className="rounded-full bg-[#141519] px-2 py-1 text-[11px] font-bold text-white"
                    >
                      +10
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteMedicine(item.id)}
                      title="Remove medicine"
                      className="rounded-full p-1.5 text-[#9CA3AF] hover:bg-[#F43F5E]/10 hover:text-[#F43F5E]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * 3. ADMIN PANEL (Full 01-admin-panel-flow.png Architecture & CRUD)
 * ========================================================================== */
interface AdminDoctor {
  id: string;
  name: string;
  specialty: string;
  qualification: string;
  experience: string;
  hospital: string;
  chamberAddress: string;
  hours: string;
  phone: string;
  lat: number;
  lng: number;
  verified: boolean;
  suspended: boolean;
}

interface AdminFacility {
  id: string;
  name: string;
  type: string;
  address: string;
  hours: string;
  phone: string;
  lat: number;
  lng: number;
  verified: boolean;
  suspended: boolean;
}

interface AdminOverviewResponse {
  stats: {
    usersCount: number;
    doctorsCount: number;
    facilitiesCount: number;
    pendingVerifications: number;
  };
  users: Array<{
    id: string;
    name: string;
    email: string;
    role: string;
    healthId: string | null;
    status: 'ACTIVE' | 'SUSPENDED';
  }>;
  doctors: AdminDoctor[];
  facilities: AdminFacility[];
  specialties: Array<{
    id: string;
    name: string;
    description: string;
  }>;
  locations: Array<{
    id: string;
    city: string;
    district: string;
    area: string;
    lat: number;
    lng: number;
  }>;
  auditLogs: Array<{
    id: string;
    actorEmail: string;
    actorRole: string;
    action: string;
    target: string;
    createdAt: string;
  }>;
}

export function AdminPortal({ user, onLogout }: PortalProps) {
  const [tab, setTab] = useState('dashboard');
  const [data, setData] = useState<AdminOverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Doctor Add / Edit state
  const [showDocForm, setShowDocForm] = useState(false);
  const [editingDocId, setEditingDocId] = useState<string | null>(null);
  const [docName, setDocName] = useState('');
  const [docSpecialty, setDocSpecialty] = useState('Interventional Cardiology');
  const [docQual, setDocQual] = useState('MBBS, FCPS');
  const [docHospital, setDocHospital] = useState('');
  const [docAddress, setDocAddress] = useState('Dhanmondi, Dhaka');
  const [docPhone, setDocPhone] = useState('+880 1711-000000');
  const [docHours, setDocHours] = useState('4:00 PM – 9:00 PM');

  // Facility Add / Edit state
  const [showFacForm, setShowFacForm] = useState(false);
  const [editingFacId, setEditingFacId] = useState<string | null>(null);
  const [facName, setFacName] = useState('');
  const [facType, setFacType] = useState('Pharmacy');
  const [facAddress, setFacAddress] = useState('Panthapath, Dhaka');
  const [facPhone, setFacPhone] = useState('+880 1911-000000');
  const [facHours, setFacHours] = useState('24 Hours');

  // Specialty Add state
  const [specName, setSpecName] = useState('');
  const [specDesc, setSpecDesc] = useState('');

  // Location Add state
  const [locCity, setLocCity] = useState('Dhaka');
  const [locDistrict, setLocDistrict] = useState('Dhaka Metro');
  const [locArea, setLocArea] = useState('');
  const [locLat, setLocLat] = useState('23.7461');
  const [locLng, setLocLng] = useState('90.3742');

  // User Add state
  const [showUserForm, setShowUserForm] = useState(false);
  const [usrName, setUsrName] = useState('');
  const [usrEmail, setUsrEmail] = useState('');
  const [usrRole, setUsrRole] = useState<'PATIENT' | 'DOCTOR' | 'PHARMACY' | 'ADMIN'>('PATIENT');
  const [usrLocation, setUsrLocation] = useState('Dhaka');

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<AdminOverviewResponse>('/admin/overview');
      setData(res);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to load admin overview.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const mutate = async (
    path: string,
    method: 'POST' | 'PATCH' | 'DELETE' = 'PATCH',
    body?: Record<string, unknown>,
    successMsg?: string
  ) => {
    setError(null);
    try {
      await apiFetch(path, {
        method,
        body: body ? JSON.stringify(body) : undefined,
      });
      if (successMsg) setToast(successMsg);
      await loadOverview();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Action failed.');
    }
  };

  const openEditDoctor = (doc: AdminDoctor) => {
    setEditingDocId(doc.id);
    setDocName(doc.name);
    setDocSpecialty(doc.specialty);
    setDocQual(doc.qualification);
    setDocHospital(doc.hospital);
    setDocAddress(doc.chamberAddress);
    setDocPhone(doc.phone);
    setDocHours(doc.hours);
    setShowDocForm(true);
  };

  const handleSaveDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: docName,
      specialty: docSpecialty,
      qualification: docQual,
      hospital: docHospital,
      chamberAddress: docAddress,
      phone: docPhone,
      hours: docHours,
    };
    if (editingDocId) {
      await mutate(`/admin/doctors/${editingDocId}`, 'PATCH', payload, `Updated ${docName}.`);
    } else {
      await mutate('/admin/doctors', 'POST', payload, `Added ${docName} to directory.`);
    }
    setShowDocForm(false);
    setEditingDocId(null);
    setDocName('');
    setDocHospital('');
  };

  const openEditFacility = (fac: AdminFacility) => {
    setEditingFacId(fac.id);
    setFacName(fac.name);
    setFacType(fac.type);
    setFacAddress(fac.address);
    setFacPhone(fac.phone);
    setFacHours(fac.hours);
    setShowFacForm(true);
  };

  const handleSaveFacility = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: facName,
      type: facType,
      address: facAddress,
      phone: facPhone,
      hours: facHours,
    };
    if (editingFacId) {
      await mutate(`/admin/facilities/${editingFacId}`, 'PATCH', payload, `Updated ${facName}.`);
    } else {
      await mutate('/admin/facilities', 'POST', payload, `Added ${facName} to directory.`);
    }
    setShowFacForm(false);
    setEditingFacId(null);
    setFacName('');
  };

  const handleAddSpecialty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!specName.trim()) return;
    await mutate(
      '/admin/specialties',
      'POST',
      { name: specName.trim(), description: specDesc.trim() || 'Verified medical specialty' },
      `Added specialty "${specName.trim()}".`
    );
    setSpecName('');
    setSpecDesc('');
  };

  const handleAddLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!locArea.trim()) return;
    await mutate(
      '/admin/locations',
      'POST',
      {
        city: locCity.trim(),
        district: locDistrict.trim(),
        area: locArea.trim(),
        lat: Number(locLat) || 23.7461,
        lng: Number(locLng) || 90.3742,
      },
      `Added area "${locArea.trim()}, ${locCity.trim()}".`
    );
    setLocArea('');
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!usrName.trim() || !usrEmail.trim()) return;
    await mutate(
      '/admin/users',
      'POST',
      {
        name: usrName.trim(),
        email: usrEmail.trim(),
        role: usrRole,
        location: usrLocation.trim(),
      },
      `Created ${usrRole} account for ${usrName.trim()}.`
    );
    setShowUserForm(false);
    setUsrName('');
    setUsrEmail('');
  };

  return (
    <div className="space-y-4">
      <PortalTopBar
        user={user}
        brandLabel="Admin Panel"
        activeTab={tab}
        onTabChange={setTab}
        onLogout={onLogout}
        tabs={[
          { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { id: 'doctors', label: 'Doctors', icon: Stethoscope },
          { id: 'facilities', label: 'Pharmacies & Labs', icon: Building2 },
          { id: 'locations', label: 'Specialties & Areas', icon: MapPin },
          { id: 'users', label: 'Users & Health IDs', icon: Users },
          { id: 'audit', label: 'Security & Audit', icon: Lock },
        ]}
      />

      {error && (
        <div className="liquid-glass flex items-center justify-between rounded-2xl bg-[#F43F5E]/15 px-4 py-3 text-xs font-semibold text-[#F43F5E]">
          <span>{error}</span>
          <button type="button" onClick={() => setError(null)} className="underline">
            Dismiss
          </button>
        </div>
      )}

      {toast && (
        <div className="liquid-glass flex items-center justify-between rounded-2xl bg-[#10B981]/15 px-4 py-3 text-xs font-semibold text-[#059669]">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" />
            {toast}
          </span>
          <button type="button" onClick={() => setToast(null)} className="underline">
            Dismiss
          </button>
        </div>
      )}

      {data && (
        <>
          {tab === 'dashboard' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div
                  style={{
                    background:
                      'linear-gradient(135deg, rgba(167,139,250,0.96) 0%, rgba(124,58,237,0.95) 100%)',
                  }}
                  className="rounded-[26px] border border-white/60 p-5 text-white shadow-violetGlow"
                >
                  <p className="text-[11px] font-semibold text-white/85">Registered Users</p>
                  <p className="mt-2 text-[32px] font-semibold leading-none">
                    {data.stats.usersCount}
                  </p>
                  <p className="mt-1.5 text-[11px] text-white/85">Active Health IDs</p>
                </div>
                <div className="liquid-glass rounded-[26px] p-5">
                  <p className="text-[11px] font-medium text-[#6B7280]">Doctor Directory</p>
                  <p className="mt-2 text-[32px] font-semibold leading-none text-[#141519]">
                    {data.stats.doctorsCount}
                  </p>
                  <p className="mt-1.5 text-[11px] text-[#059669]">Verified specialists</p>
                </div>
                <div className="liquid-glass rounded-[26px] p-5">
                  <p className="text-[11px] font-medium text-[#6B7280]">Pharmacies & Labs</p>
                  <p className="mt-2 text-[32px] font-semibold leading-none text-[#141519]">
                    {data.stats.facilitiesCount}
                  </p>
                  <p className="mt-1.5 text-[11px] text-[#7C3AED]">Partner directory</p>
                </div>
                <div className="liquid-glass rounded-[26px] p-5">
                  <p className="text-[11px] font-medium text-[#6B7280]">Pending Verifications</p>
                  <p className="mt-2 text-[32px] font-semibold leading-none text-[#F43F5E]">
                    {data.stats.pendingVerifications}
                  </p>
                  <p className="mt-1.5 text-[11px] text-[#6B7280]">Awaiting approval</p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div className="liquid-glass rounded-[28px] p-5">
                  <h2 className="mb-3 text-[15.5px] font-semibold text-[#141519]">
                    Recent System Audit Activity
                  </h2>
                  <div className="space-y-2">
                    {data.auditLogs.slice(0, 5).map((log) => (
                      <div
                        key={log.id}
                        className="liquid-glass-chip flex items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[#141519]">
                            {log.action} · {log.target}
                          </p>
                          <p className="truncate text-[11px] text-[#6B7280]">
                            {log.actorEmail} ({log.actorRole})
                          </p>
                        </div>
                        <span className="shrink-0 text-[10.5px] text-[#9CA3AF]">
                          {new Date(log.createdAt).toLocaleTimeString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="liquid-glass rounded-[28px] p-5">
                  <h2 className="mb-3 text-[15.5px] font-semibold text-[#141519]">
                    Quick Verification Queue
                  </h2>
                  <div className="space-y-2">
                    {data.doctors.map((doc) => (
                      <div
                        key={doc.id}
                        className="liquid-glass-chip flex items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-semibold text-[#141519]">
                            {doc.name}
                          </p>
                          <p className="truncate text-[11px] text-[#6B7280]">
                            {doc.specialty} · {doc.hospital}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            mutate(`/admin/doctors/${doc.id}/verify`, 'PATCH', undefined, 'Updated doctor verification.')
                          }
                          className={`rounded-full px-3 py-1 text-[10.5px] font-semibold ${
                            doc.verified
                              ? 'bg-[#10B981]/15 text-[#059669]'
                              : 'bg-[#9D7BFF] text-white'
                          }`}
                        >
                          {doc.verified ? 'Verified ✓' : 'Verify'}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'doctors' && (
            <div className="liquid-glass rounded-[28px] p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-[16px] font-semibold text-[#141519]">
                  Doctor Management ({data.doctors.length})
                </h2>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingDocId(null);
                      setDocName('');
                      setDocHospital('');
                      setShowDocForm((v) => !v);
                    }}
                    className="inline-flex items-center gap-1 rounded-full bg-[#141519] px-3.5 py-1.5 text-[11.5px] font-semibold text-white"
                  >
                    <Plus className="h-3.5 w-3.5 text-[#C4B5FD]" />
                    <span>{showDocForm ? 'Close Form' : 'Add Doctor'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={loadOverview}
                    className="liquid-glass-chip flex h-8 w-8 items-center justify-center rounded-full"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                  </button>
                </div>
              </div>

              {showDocForm && (
                <form
                  onSubmit={handleSaveDoctor}
                  className="mb-4 grid grid-cols-1 gap-2.5 rounded-2xl border border-white/80 bg-white/75 p-4 sm:grid-cols-3"
                >
                  <input
                    type="text"
                    required
                    value={docName}
                    onChange={(e) => setDocName(e.target.value)}
                    placeholder="Doctor Full Name (e.g. Dr. Tariq Hasan)"
                    className="rounded-xl bg-white px-3 py-2 text-[12px] text-[#141519] outline-none"
                  />
                  <input
                    type="text"
                    required
                    value={docSpecialty}
                    onChange={(e) => setDocSpecialty(e.target.value)}
                    placeholder="Specialty"
                    className="rounded-xl bg-white px-3 py-2 text-[12px] text-[#141519] outline-none"
                  />
                  <input
                    type="text"
                    value={docQual}
                    onChange={(e) => setDocQual(e.target.value)}
                    placeholder="Qualification (MBBS, FCPS)"
                    className="rounded-xl bg-white px-3 py-2 text-[12px] text-[#141519] outline-none"
                  />
                  <input
                    type="text"
                    required
                    value={docHospital}
                    onChange={(e) => setDocHospital(e.target.value)}
                    placeholder="Hospital / Clinic"
                    className="rounded-xl bg-white px-3 py-2 text-[12px] text-[#141519] outline-none"
                  />
                  <input
                    type="text"
                    value={docAddress}
                    onChange={(e) => setDocAddress(e.target.value)}
                    placeholder="Chamber Address"
                    className="rounded-xl bg-white px-3 py-2 text-[12px] text-[#141519] outline-none"
                  />
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={docPhone}
                      onChange={(e) => setDocPhone(e.target.value)}
                      placeholder="Contact Number"
                      className="w-1/2 rounded-xl bg-white px-3 py-2 text-[12px] text-[#141519] outline-none"
                    />
                    <input
                      type="text"
                      value={docHours}
                      onChange={(e) => setDocHours(e.target.value)}
                      placeholder="Hours"
                      className="w-1/2 rounded-xl bg-white px-3 py-2 text-[12px] text-[#141519] outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-full bg-gradient-to-r from-[#A78BFA] to-[#8B5CF6] px-4 py-2 text-[12px] font-semibold text-white sm:col-span-3"
                  >
                    {editingDocId ? 'Save Doctor Changes' : 'Add Doctor to Directory'}
                  </button>
                </form>
              )}

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {data.doctors.map((doc) => (
                  <div
                    key={doc.id}
                    className="liquid-glass-chip flex flex-wrap items-center justify-between gap-3 rounded-[20px] p-4"
                  >
                    <div>
                      <p className="text-[14px] font-semibold text-[#141519]">{doc.name}</p>
                      <p className="text-[11.5px] text-[#6B7280]">
                        {doc.specialty} · {doc.hospital}
                      </p>
                      <p className="text-[10.5px] text-[#9CA3AF]">
                        {doc.chamberAddress} · {doc.phone}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditDoctor(doc)}
                        title="Edit doctor"
                        className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-[#141519]"
                      >
                        <Pencil className="h-3 w-3" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          mutate(`/admin/doctors/${doc.id}/verify`, 'PATCH', undefined, 'Updated verification.')
                        }
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold ${
                          doc.verified
                            ? 'bg-[#10B981]/15 text-[#059669]'
                            : 'bg-[#9D7BFF] text-white'
                        }`}
                      >
                        <Check className="h-3 w-3" /> {doc.verified ? 'Verified' : 'Verify'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          mutate(`/admin/doctors/${doc.id}/suspend`, 'PATCH', undefined, 'Updated suspension.')
                        }
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold ${
                          doc.suspended
                            ? 'bg-[#F43F5E] text-white'
                            : 'bg-white text-[#6B7280]'
                        }`}
                      >
                        <XCircle className="h-3 w-3" /> {doc.suspended ? 'Suspended' : 'Suspend'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          mutate(`/admin/doctors/${doc.id}`, 'DELETE', undefined, `Removed ${doc.name}.`)
                        }
                        title="Remove doctor"
                        className="rounded-full p-1.5 text-[#9CA3AF] hover:bg-[#F43F5E]/10 hover:text-[#F43F5E]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'facilities' && (
            <div className="liquid-glass rounded-[28px] p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-[16px] font-semibold text-[#141519]">
                  Pharmacy, Hospital & Diagnostic Management ({data.facilities.length})
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setEditingFacId(null);
                    setFacName('');
                    setShowFacForm((v) => !v);
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-[#141519] px-3.5 py-1.5 text-[11.5px] font-semibold text-white"
                >
                  <Plus className="h-3.5 w-3.5 text-[#C4B5FD]" />
                  <span>{showFacForm ? 'Close Form' : 'Add Pharmacy / Lab'}</span>
                </button>
              </div>

              {showFacForm && (
                <form
                  onSubmit={handleSaveFacility}
                  className="mb-4 grid grid-cols-1 gap-2.5 rounded-2xl border border-white/80 bg-white/75 p-4 sm:grid-cols-3"
                >
                  <input
                    type="text"
                    required
                    value={facName}
                    onChange={(e) => setFacName(e.target.value)}
                    placeholder="Pharmacy / Diagnostic / Hospital Name"
                    className="rounded-xl bg-white px-3 py-2 text-[12px] text-[#141519] outline-none"
                  />
                  <select
                    value={facType}
                    onChange={(e) => setFacType(e.target.value)}
                    className="rounded-xl bg-white px-3 py-2 text-[12px] text-[#141519] outline-none"
                  >
                    <option value="Pharmacy">Pharmacy</option>
                    <option value="Diagnostic Center">Diagnostic Center</option>
                    <option value="Hospital">Hospital</option>
                    <option value="Clinic">Clinic</option>
                  </select>
                  <input
                    type="text"
                    required
                    value={facAddress}
                    onChange={(e) => setFacAddress(e.target.value)}
                    placeholder="Full Address"
                    className="rounded-xl bg-white px-3 py-2 text-[12px] text-[#141519] outline-none"
                  />
                  <input
                    type="text"
                    value={facPhone}
                    onChange={(e) => setFacPhone(e.target.value)}
                    placeholder="Phone Number"
                    className="rounded-xl bg-white px-3 py-2 text-[12px] text-[#141519] outline-none"
                  />
                  <input
                    type="text"
                    value={facHours}
                    onChange={(e) => setFacHours(e.target.value)}
                    placeholder="Opening Hours"
                    className="rounded-xl bg-white px-3 py-2 text-[12px] text-[#141519] outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-full bg-gradient-to-r from-[#A78BFA] to-[#8B5CF6] px-4 py-2 text-[12px] font-semibold text-white"
                  >
                    {editingFacId ? 'Save Facility Changes' : 'Add Facility'}
                  </button>
                </form>
              )}

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {data.facilities.map((fac) => (
                  <div
                    key={fac.id}
                    className="liquid-glass-chip flex flex-wrap items-center justify-between gap-3 rounded-[20px] p-4"
                  >
                    <div>
                      <p className="text-[14px] font-semibold text-[#141519]">{fac.name}</p>
                      <p className="text-[11.5px] text-[#6B7280]">
                        {fac.type} · {fac.address}
                      </p>
                      <p className="text-[10.5px] text-[#9CA3AF]">
                        {fac.hours} · {fac.phone}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditFacility(fac)}
                        className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-[#141519]"
                      >
                        <Pencil className="h-3 w-3" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          mutate(`/admin/facilities/${fac.id}/verify`, 'PATCH', undefined, 'Updated facility verification.')
                        }
                        className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                          fac.verified
                            ? 'bg-[#10B981]/15 text-[#059669]'
                            : 'bg-[#9D7BFF] text-white'
                        }`}
                      >
                        {fac.verified ? 'Verified ✓' : 'Verify'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          mutate(`/admin/facilities/${fac.id}/suspend`, 'PATCH', undefined, 'Updated facility status.')
                        }
                        className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                          fac.suspended ? 'bg-[#F43F5E] text-white' : 'bg-white text-[#6B7280]'
                        }`}
                      >
                        {fac.suspended ? 'Suspended' : 'Suspend'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          mutate(`/admin/facilities/${fac.id}`, 'DELETE', undefined, `Removed ${fac.name}.`)
                        }
                        title="Remove facility"
                        className="rounded-full p-1.5 text-[#9CA3AF] hover:bg-[#F43F5E]/10 hover:text-[#F43F5E]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'locations' && (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="liquid-glass rounded-[28px] p-5">
                <h2 className="mb-3 text-[16px] font-semibold text-[#141519]">
                  Specialist Categories ({data.specialties.length})
                </h2>
                <form onSubmit={handleAddSpecialty} className="mb-3 flex flex-wrap gap-2">
                  <input
                    type="text"
                    required
                    value={specName}
                    onChange={(e) => setSpecName(e.target.value)}
                    placeholder="New specialty name"
                    className="flex-1 rounded-full bg-white/85 px-3.5 py-2 text-[12px] text-[#141519] outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 rounded-full bg-[#141519] px-3.5 py-2 text-[11.5px] font-semibold text-white"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add
                  </button>
                </form>
                <div className="flex flex-wrap gap-2">
                  {data.specialties.map((cat) => (
                    <span
                      key={cat.id}
                      className="liquid-glass-chip inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[12px] font-semibold text-[#141519]"
                    >
                      {cat.name}
                      <button
                        type="button"
                        onClick={() =>
                          mutate(`/admin/specialties/${cat.id}`, 'DELETE', undefined, `Removed ${cat.name}.`)
                        }
                        className="text-[#9CA3AF] hover:text-[#F43F5E]"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="liquid-glass rounded-[28px] p-5">
                <h2 className="mb-3 text-[16px] font-semibold text-[#141519]">
                  Location Directory ({data.locations.length})
                </h2>
                <form
                  onSubmit={handleAddLocation}
                  className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-4"
                >
                  <input
                    type="text"
                    required
                    value={locCity}
                    onChange={(e) => setLocCity(e.target.value)}
                    placeholder="City"
                    className="rounded-xl bg-white/85 px-3 py-2 text-[12px] text-[#141519] outline-none"
                  />
                  <input
                    type="text"
                    required
                    value={locArea}
                    onChange={(e) => setLocArea(e.target.value)}
                    placeholder="Area (e.g. Banani)"
                    className="rounded-xl bg-white/85 px-3 py-2 text-[12px] text-[#141519] outline-none"
                  />
                  <input
                    type="text"
                    value={locLat}
                    onChange={(e) => setLocLat(e.target.value)}
                    placeholder="Lat"
                    className="rounded-xl bg-white/85 px-3 py-2 text-[12px] text-[#141519] outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#141519] px-3 py-2 text-[11.5px] font-semibold text-white"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add
                  </button>
                </form>
                <div className="space-y-2">
                  {data.locations.map((loc) => (
                    <div
                      key={loc.id}
                      className="liquid-glass-chip flex items-center justify-between rounded-2xl px-3.5 py-2.5 text-[12px] font-medium text-[#141519]"
                    >
                      <span>
                        {loc.area}, {loc.city} ({loc.district}) · {loc.lat}, {loc.lng}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          mutate(`/admin/locations/${loc.id}`, 'DELETE', undefined, `Removed ${loc.area}.`)
                        }
                        className="text-[#9CA3AF] hover:text-[#F43F5E]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'users' && (
            <div className="liquid-glass rounded-[28px] p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-[16px] font-semibold text-[#141519]">
                  User Management & Health IDs ({data.users.length})
                </h2>
                <button
                  type="button"
                  onClick={() => setShowUserForm((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-full bg-[#141519] px-3.5 py-1.5 text-[11.5px] font-semibold text-white"
                >
                  <Plus className="h-3.5 w-3.5 text-[#C4B5FD]" />
                  <span>{showUserForm ? 'Close Form' : 'Create User'}</span>
                </button>
              </div>

              {showUserForm && (
                <form
                  onSubmit={handleCreateUser}
                  className="mb-4 grid grid-cols-1 gap-2.5 rounded-2xl border border-white/80 bg-white/75 p-4 sm:grid-cols-4"
                >
                  <input
                    type="text"
                    required
                    value={usrName}
                    onChange={(e) => setUsrName(e.target.value)}
                    placeholder="Full Name"
                    className="rounded-xl bg-white px-3 py-2 text-[12px] text-[#141519] outline-none"
                  />
                  <input
                    type="email"
                    required
                    value={usrEmail}
                    onChange={(e) => setUsrEmail(e.target.value)}
                    placeholder="Email address"
                    className="rounded-xl bg-white px-3 py-2 text-[12px] text-[#141519] outline-none"
                  />
                  <select
                    value={usrRole}
                    onChange={(e) =>
                      setUsrRole(e.target.value as 'PATIENT' | 'DOCTOR' | 'PHARMACY' | 'ADMIN')
                    }
                    className="rounded-xl bg-white px-3 py-2 text-[12px] text-[#141519] outline-none"
                  >
                    <option value="PATIENT">PATIENT</option>
                    <option value="DOCTOR">DOCTOR</option>
                    <option value="PHARMACY">PHARMACY</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                  <input
                    type="text"
                    value={usrLocation}
                    onChange={(e) => setUsrLocation(e.target.value)}
                    placeholder="Location"
                    className="rounded-xl bg-white px-3 py-2 text-[12px] text-[#141519] outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-full bg-gradient-to-r from-[#A78BFA] to-[#8B5CF6] px-4 py-2 text-[12px] font-semibold text-white sm:col-span-4"
                  >
                    Create User & Generate Health ID (Default Pass: Password123!)
                  </button>
                </form>
              )}

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {data.users.map((u) => (
                  <div
                    key={u.id}
                    className="liquid-glass-chip flex items-center justify-between gap-3 rounded-[20px] p-4"
                  >
                    <div>
                      <p className="text-[14px] font-semibold text-[#141519]">{u.name}</p>
                      <p className="text-[11.5px] text-[#6B7280]">
                        {u.email} · {u.role} {u.healthId ? `· ${u.healthId}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          mutate(
                            `/admin/users/${u.id}/status`,
                            'PATCH',
                            { status: u.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE' },
                            `Updated ${u.name} status.`
                          )
                        }
                        className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                          u.status === 'ACTIVE'
                            ? 'bg-[#10B981]/15 text-[#059669]'
                            : 'bg-[#F43F5E]/15 text-[#F43F5E]'
                        }`}
                      >
                        {u.status}
                      </button>
                      {u.email !== user.email && (
                        <button
                          type="button"
                          onClick={() =>
                            mutate(`/admin/users/${u.id}`, 'DELETE', undefined, `Removed ${u.email}.`)
                          }
                          title="Remove user"
                          className="rounded-full p-1.5 text-[#9CA3AF] hover:bg-[#F43F5E]/10 hover:text-[#F43F5E]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'audit' && (
            <div className="liquid-glass rounded-[28px] p-5">
              <h2 className="mb-3 text-[16px] font-semibold text-[#141519]">
                Security & Data Access Audit Logs ({data.auditLogs.length})
              </h2>
              <div className="space-y-2">
                {data.auditLogs.map((log) => (
                  <div
                    key={log.id}
                    className="liquid-glass-chip flex items-center justify-between gap-2 rounded-2xl px-4 py-3 text-xs"
                  >
                    <div>
                      <span className="font-semibold text-[#141519]">{log.action}</span>{' '}
                      <span className="text-[#6B7280]">→ {log.target}</span>
                      <p className="text-[11px] text-[#6B7280]">
                        Actor: {log.actorEmail} ({log.actorRole})
                      </p>
                    </div>
                    <span className="text-[11px] text-[#9CA3AF]">
                      {new Date(log.createdAt).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
