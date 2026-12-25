'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  Camera,
  Check,
  CheckCircle2,
  Download,
  Droplets,
  Edit3,
  FileText,
  HeartPulse,
  History,
  KeyRound,
  Lock,
  Mail,
  MapPin,
  Phone,
  Printer,
  QrCode,
  Ruler,
  Share2,
  ShieldCheck,
  Smartphone,
  UserCheck,
  X,
} from 'lucide-react';
import { PATIENT_SUMMARY, type BiologicalSex } from '@/data/mockHealthData';
import { apiFetch, updateStoredUser } from '@/lib/api';

function resizeImageToDataUrl(file: File, maxSize = 256): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image format'));
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.86));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

interface ProfileState {
  name: string;
  dob: string;
  bloodType: string;
  heightCm: string;
  weightKg: string;
  email: string;
  phone: string;
  location: string;
  allergies: string;
  chronicConditions: string;
  medicalHistory: string;
  emergencyContact: string;
  avatarUrl: string | null;
}

const INITIAL_PROFILE: ProfileState = {
  name: PATIENT_SUMMARY.name,
  dob: '1998-04-14',
  bloodType: PATIENT_SUMMARY.bloodType,
  heightCm: String(PATIENT_SUMMARY.heightCm),
  weightKg: String(PATIENT_SUMMARY.weightKg),
  email: PATIENT_SUMMARY.email,
  phone: PATIENT_SUMMARY.phone,
  location: PATIENT_SUMMARY.location,
  allergies: 'Penicillin (Severe), Dust Mites, Seasonal Pollen',
  chronicConditions: 'Mild Systemic Inflammation (hs-CRP), Patellofemoral Strain',
  medicalHistory: 'Appendectomy (2019) · COVID-19 Vaccinated (3 doses) · Venous Panel (03.01)',
  emergencyContact: PATIENT_SUMMARY.emergencyContact,
  avatarUrl: null,
};

export function MyProfileView({
  sex,
  onJumpToTestResult,
  avatarUrl = null,
  onAvatarChange,
}: {
  sex: BiologicalSex;
  onJumpToTestResult: () => void;
  avatarUrl?: string | null;
  onAvatarChange?: (url: string | null) => void;
}) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [profile, setProfile] = useState<ProfileState>({
    ...INITIAL_PROFILE,
    avatarUrl,
  });
  const [draft, setDraft] = useState<ProfileState>({
    ...INITIAL_PROFILE,
    avatarUrl,
  });
  const [editing, setEditing] = useState(false);
  const [shared, setShared] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  useEffect(() => {
    setProfile((prev) => ({ ...prev, avatarUrl }));
    setDraft((prev) => ({ ...prev, avatarUrl }));
  }, [avatarUrl]);

  const activeData = editing ? draft : profile;
  const hMeters = Number(activeData.heightCm) / 100;
  const wKg = Number(activeData.weightKg);
  const computedBmi =
    hMeters > 0 && wKg > 0 ? Math.round((wKg / (hMeters * hMeters)) * 10) / 10 : PATIENT_SUMMARY.bmi;

  const filledFields = [
    activeData.name,
    activeData.dob,
    activeData.bloodType,
    activeData.heightCm,
    activeData.weightKg,
    activeData.email,
    activeData.phone,
    activeData.location,
    activeData.allergies,
    activeData.chronicConditions,
    activeData.medicalHistory,
    activeData.emergencyContact,
  ].filter((v) => v.trim().length > 0).length;
  const completenessPct = Math.min(100, Math.round((filledFields / 12) * 92 + (activeData.avatarUrl ? 8 : 0)));

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const dataUrl = await resizeImageToDataUrl(file, 256);
      setProfile((prev) => ({ ...prev, avatarUrl: dataUrl }));
      setDraft((prev) => ({ ...prev, avatarUrl: dataUrl }));
      onAvatarChange?.(dataUrl);
      updateStoredUser({ avatarUrl: dataUrl });
      try {
        await apiFetch('/patient/profile', {
          method: 'PATCH',
          body: JSON.stringify({ avatarUrl: dataUrl }),
        });
      } catch {
        // Optimistic localStorage + UI preserved if offline
      }
      setSavedToast(true);
      setTimeout(() => setSavedToast(false), 2600);
    } finally {
      setUploadingAvatar(false);
      e.target.value = '';
    }
  };

  const handleStartEdit = () => {
    setDraft(profile);
    setEditing(true);
    setSavedToast(false);
  };

  const handleSave = async () => {
    setProfile(draft);
    setEditing(false);
    onAvatarChange?.(draft.avatarUrl);
    updateStoredUser({ name: draft.name, avatarUrl: draft.avatarUrl });
    try {
      await apiFetch('/patient/profile', {
        method: 'PATCH',
        body: JSON.stringify({
          name: draft.name,
          bloodType: draft.bloodType,
          heightCm: Number(draft.heightCm) || undefined,
          weightKg: Number(draft.weightKg) || undefined,
          allergies: draft.allergies,
          chronicConditions: draft.chronicConditions,
          medicalHistory: draft.medicalHistory,
          emergencyContact: draft.emergencyContact,
          location: draft.location,
          phone: draft.phone,
          avatarUrl: draft.avatarUrl,
        }),
      });
    } catch {
      // Optimistic state preserved
    }
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2600);
  };

  const handleCancel = () => {
    setDraft(profile);
    setEditing(false);
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      {/* Left: Violet Liquid Glass Digital Health ID Card + Avatar Upload */}
      <div
        style={{
          background:
            'linear-gradient(135deg, rgba(167,139,250,0.96) 0%, rgba(124,58,237,0.95) 100%)',
        }}
        className="flex flex-col justify-between rounded-[28px] border border-white/65 p-5 text-white shadow-violetGlow backdrop-blur-2xl sm:p-6 lg:col-span-4"
      >
        <div>
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <div className="relative">
                <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-white/20 ring-2 ring-white/80 backdrop-blur-md">
                  {activeData.avatarUrl ? (
                    <img
                      src={activeData.avatarUrl}
                      alt={activeData.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <svg viewBox="0 0 48 48" className="h-full w-full" aria-label={activeData.name}>
                      <rect width="48" height="48" fill="#1E2028" />
                      <circle cx="24" cy="19" r="8" fill="#F1C7A8" />
                      <path
                        d="M15 18.5c0-6 4.2-9.5 9-9.5s9 3.5 9 9.5c-1.8-2.6-4.8-3.8-9-3.8s-7.2 1.2-9 3.8z"
                        fill="#141519"
                      />
                      <path d="M8.5 46c1.5-9 7.8-13.5 15.5-13.5S38 37 39.5 46" fill="#2B2E38" />
                    </svg>
                  )}
                </div>
                <button
                  type="button"
                  disabled={uploadingAvatar}
                  onClick={() => fileInputRef.current?.click()}
                  aria-label="Upload profile photo"
                  title="Change profile picture"
                  className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#6D28D9] shadow-md transition-transform hover:scale-110 disabled:opacity-60"
                >
                  <Camera className={`h-3.5 w-3.5 ${uploadingAvatar ? 'animate-pulse' : ''}`} />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
              </div>

              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-[10.5px] font-semibold backdrop-blur-md">
                  <ShieldCheck className="h-3 w-3" />
                  Health ID
                </span>
                <p className="mt-1 text-[18px] font-semibold tracking-tight">
                  {PATIENT_SUMMARY.healthId}
                </p>
              </div>
            </div>

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-md">
              <QrCode className="h-5 w-5 text-white" />
            </div>
          </div>

          <div className="mt-5 space-y-1 text-[13px] text-white/90">
            <p className="text-[19px] font-semibold text-white">{activeData.name}</p>
            <p>
              DOB {activeData.dob} ({PATIENT_SUMMARY.age} yrs) · {sex}
            </p>
            <p className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" />
              {activeData.location}
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-3.5">
          <div>
            <div className="mb-1.5 flex justify-between text-[11px] font-medium text-white/90">
              <span>Profile Completeness</span>
              <span>{completenessPct}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-white/25">
              <div
                className="h-full rounded-full bg-white transition-all duration-300"
                style={{ width: `${completenessPct}%` }}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-[11px] font-semibold text-[#6D28D9] shadow-sm transition-transform hover:scale-105"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export PDF</span>
            </button>
            <button
              type="button"
              onClick={() => setShared((p) => !p)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#141519]/85 px-3.5 py-2 text-[11px] font-semibold text-white backdrop-blur-md transition-transform hover:scale-105"
            >
              <Share2 className="h-3.5 w-3.5 text-[#C4B5FD]" />
              <span>{shared ? 'Copied ✓' : 'Share ID'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Right: All Personal Data Fields + Clean Edit / Save / Cancel State */}
      <div className="liquid-glass space-y-3.5 rounded-[28px] p-4 sm:p-6 lg:col-span-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#7C3AED]">
              Personal Health Record
            </p>
            <h2 className="text-[17px] font-semibold text-[#141519]">
              Complete Health Profile Data
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {savedToast && (
              <span className="rounded-full bg-[#10B981]/15 px-3 py-1 text-[11px] font-semibold text-[#059669]">
                Profile saved ✓
              </span>
            )}
            {editing ? (
              <>
                <button
                  type="button"
                  onClick={handleCancel}
                  className="liquid-glass-chip inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-[11.5px] font-semibold text-[#6B7280] hover:bg-white hover:text-[#141519]"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Cancel</span>
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  className="inline-flex items-center gap-1 rounded-full bg-[#10B981] px-4 py-1.5 text-[11.5px] font-semibold text-white shadow-sm hover:bg-[#059669]"
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>Save Changes</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={handleStartEdit}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#141519] px-4 py-1.5 text-[11.5px] font-semibold text-white shadow-xs transition-transform hover:scale-105"
              >
                <Edit3 className="h-3.5 w-3.5 text-[#C4B5FD]" />
                <span>Edit Profile</span>
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {/* Full Name & DOB */}
          <div className="liquid-glass-chip rounded-[20px] p-3.5">
            <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#7C3AED]">
              Full Name & DOB
            </p>
            {editing ? (
              <div className="mt-1.5 space-y-1.5">
                <input
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  className="w-full rounded-xl bg-white px-2.5 py-1 text-xs font-semibold text-[#141519] outline-none ring-1 ring-[#E5E7EB] focus:ring-[#9D7BFF]"
                />
                <input
                  type="date"
                  value={draft.dob}
                  onChange={(e) => setDraft({ ...draft, dob: e.target.value })}
                  className="w-full rounded-xl bg-white px-2.5 py-1 text-xs text-[#141519] outline-none ring-1 ring-[#E5E7EB] focus:ring-[#9D7BFF]"
                />
              </div>
            ) : (
              <>
                <p className="mt-1.5 text-[14px] font-semibold text-[#141519]">{profile.name}</p>
                <p className="mt-0.5 text-[11.5px] text-[#6B7280]">DOB {profile.dob}</p>
              </>
            )}
          </div>

          {/* Blood Group */}
          <div className="liquid-glass-chip rounded-[20px] p-3.5">
            <p className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[#F43F5E]">
              <Droplets className="h-3.5 w-3.5" /> Blood Group
            </p>
            {editing ? (
              <select
                value={draft.bloodType}
                onChange={(e) => setDraft({ ...draft, bloodType: e.target.value })}
                className="mt-1.5 w-full rounded-xl bg-white px-2.5 py-1.5 text-xs font-semibold text-[#141519] outline-none ring-1 ring-[#E5E7EB]"
              >
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            ) : (
              <p className="mt-1.5 text-[15px] font-semibold text-[#141519]">
                {profile.bloodType} <span className="text-[11px] font-normal text-[#6B7280]">(Verified)</span>
              </p>
            )}
          </div>

          {/* Body Metrics (Auto-calculates BMI) */}
          <div className="liquid-glass-chip rounded-[20px] p-3.5">
            <p className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[#7C3AED]">
              <Ruler className="h-3.5 w-3.5" /> Height, Weight & BMI
            </p>
            {editing ? (
              <div className="mt-1.5 flex items-center gap-1.5">
                <input
                  type="number"
                  value={draft.heightCm}
                  onChange={(e) => setDraft({ ...draft, heightCm: e.target.value })}
                  placeholder="cm"
                  className="w-1/2 rounded-xl bg-white px-2 py-1 text-xs font-semibold text-[#141519] outline-none ring-1 ring-[#E5E7EB]"
                />
                <input
                  type="number"
                  value={draft.weightKg}
                  onChange={(e) => setDraft({ ...draft, weightKg: e.target.value })}
                  placeholder="kg"
                  className="w-1/2 rounded-xl bg-white px-2 py-1 text-xs font-semibold text-[#141519] outline-none ring-1 ring-[#E5E7EB]"
                />
              </div>
            ) : (
              <p className="mt-1.5 text-[13.5px] font-semibold text-[#141519]">
                {profile.heightCm} cm · {profile.weightKg} kg · BMI {computedBmi}
              </p>
            )}
          </div>

          {/* Phone & Email */}
          <div className="liquid-glass-chip rounded-[20px] p-3.5">
            <p className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[#7C3AED]">
              <Phone className="h-3.5 w-3.5" /> Phone & Email
            </p>
            {editing ? (
              <div className="mt-1.5 space-y-1.5">
                <input
                  value={draft.phone}
                  onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                  className="w-full rounded-xl bg-white px-2.5 py-1 text-xs font-semibold text-[#141519] outline-none ring-1 ring-[#E5E7EB]"
                />
                <input
                  value={draft.email}
                  onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                  className="w-full rounded-xl bg-white px-2.5 py-1 text-xs text-[#141519] outline-none ring-1 ring-[#E5E7EB]"
                />
              </div>
            ) : (
              <>
                <p className="mt-1.5 truncate text-[12px] font-semibold text-[#141519]">
                  {profile.phone}
                </p>
                <p className="flex items-center gap-1 truncate text-[11px] text-[#6B7280]">
                  <Mail className="h-3 w-3 shrink-0" />
                  {profile.email}
                </p>
              </>
            )}
          </div>

          {/* Address */}
          <div className="liquid-glass-chip rounded-[20px] p-3.5">
            <p className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[#7C3AED]">
              <MapPin className="h-3.5 w-3.5" /> Address
            </p>
            {editing ? (
              <input
                value={draft.location}
                onChange={(e) => setDraft({ ...draft, location: e.target.value })}
                className="mt-1.5 w-full rounded-xl bg-white px-2.5 py-1 text-xs font-semibold text-[#141519] outline-none ring-1 ring-[#E5E7EB]"
              />
            ) : (
              <p className="mt-1.5 text-[13px] font-semibold text-[#141519]">{profile.location}</p>
            )}
          </div>

          {/* Emergency Contact */}
          <div className="liquid-glass-chip rounded-[20px] p-3.5">
            <p className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[#7C3AED]">
              <UserCheck className="h-3.5 w-3.5" /> Emergency Contact
            </p>
            {editing ? (
              <input
                value={draft.emergencyContact}
                onChange={(e) => setDraft({ ...draft, emergencyContact: e.target.value })}
                className="mt-1.5 w-full rounded-xl bg-white px-2.5 py-1 text-xs font-semibold text-[#141519] outline-none ring-1 ring-[#E5E7EB]"
              />
            ) : (
              <p className="mt-1.5 text-[12px] font-semibold text-[#141519]">
                {profile.emergencyContact}
              </p>
            )}
          </div>

          {/* Allergies */}
          <div className="liquid-glass-chip rounded-[20px] p-3.5 sm:col-span-2 lg:col-span-3">
            <p className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[#F43F5E]">
              <AlertTriangle className="h-3.5 w-3.5" /> Allergies
            </p>
            {editing ? (
              <input
                value={draft.allergies}
                onChange={(e) => setDraft({ ...draft, allergies: e.target.value })}
                className="mt-1.5 w-full rounded-xl bg-white px-2.5 py-1.5 text-xs text-[#141519] outline-none ring-1 ring-[#E5E7EB]"
              />
            ) : (
              <p className="mt-1 text-[13px] font-semibold text-[#141519]">{profile.allergies}</p>
            )}
          </div>

          {/* Chronic Conditions */}
          <div className="liquid-glass-chip rounded-[20px] p-3.5 sm:col-span-2 lg:col-span-3">
            <p className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[#D97706]">
              <HeartPulse className="h-3.5 w-3.5" /> Chronic Conditions
            </p>
            {editing ? (
              <input
                value={draft.chronicConditions}
                onChange={(e) => setDraft({ ...draft, chronicConditions: e.target.value })}
                className="mt-1.5 w-full rounded-xl bg-white px-2.5 py-1.5 text-xs text-[#141519] outline-none ring-1 ring-[#E5E7EB]"
              />
            ) : (
              <p className="mt-1 text-[12.5px] font-semibold text-[#141519]">
                {profile.chronicConditions}
              </p>
            )}
          </div>

          {/* Medical History */}
          <div className="liquid-glass-chip rounded-[20px] p-3.5 sm:col-span-2 lg:col-span-3">
            <p className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[#7C3AED]">
              <History className="h-3.5 w-3.5" /> Medical History & Immunizations
            </p>
            {editing ? (
              <input
                value={draft.medicalHistory}
                onChange={(e) => setDraft({ ...draft, medicalHistory: e.target.value })}
                className="mt-1.5 w-full rounded-xl bg-white px-2.5 py-1.5 text-xs text-[#141519] outline-none ring-1 ring-[#E5E7EB]"
              />
            ) : (
              <p className="mt-1 text-[12.5px] font-medium text-[#141519]">
                {profile.medicalHistory}
              </p>
            )}
          </div>
        </div>

        {/* Clinical Timeline Report Export Bar */}
        <div className="liquid-glass-chip flex flex-wrap items-center justify-between gap-2 rounded-[20px] p-3.5">
          <span className="flex items-center gap-2 text-[12.5px] font-semibold text-[#141519]">
            <FileText className="h-4 w-4 text-[#9D7BFF]" />
            Complete Medical History Report (03.01)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-[11px] font-semibold text-[#141519] shadow-xs"
            >
              <Printer className="h-3 w-3" /> Print
            </button>
            <button
              type="button"
              onClick={onJumpToTestResult}
              className="inline-flex items-center gap-1 rounded-full bg-[#141519] px-3 py-1.5 text-[11px] font-semibold text-white"
            >
              <span>3D Labs</span>
              <ArrowRight className="h-3 w-3 text-[#C4B5FD]" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

type SettingsGroup = 'Privacy & Consent' | 'Security & 2FA' | 'Notifications' | 'Location & Data';

interface SettingItem {
  id: string;
  group: SettingsGroup;
  title: string;
  description: string;
  defaultEnabled: boolean;
}

const ALL_SETTINGS: readonly SettingItem[] = [
  {
    id: 'consent-doctors',
    group: 'Privacy & Consent',
    title: 'Doctor Access Permission & Consent',
    description: 'Grant temporary read-only access to verified panels during consultations.',
    defaultEnabled: true,
  },
  {
    id: 'consent-emergency',
    group: 'Privacy & Consent',
    title: 'Emergency Health ID QR Access',
    description: 'Allow paramedics to view blood type, allergies, and emergency contact.',
    defaultEnabled: true,
  },
  {
    id: 'consent-research',
    group: 'Privacy & Consent',
    title: 'Anonymous Clinical Research',
    description: 'Contribute de-identified cardiovascular biomarkers to regional studies.',
    defaultEnabled: false,
  },
  {
    id: 'sec-2fa',
    group: 'Security & 2FA',
    title: 'Two-Factor Authentication (2FA)',
    description: 'Require OTP or authenticator confirmation for new device sign-ins.',
    defaultEnabled: true,
  },
  {
    id: 'sec-biometric',
    group: 'Security & 2FA',
    title: 'Biometric Passkey Unlock',
    description: 'Use device fingerprint or Face ID to unlock encrypted lab PDFs.',
    defaultEnabled: true,
  },
  {
    id: 'sec-login-alerts',
    group: 'Security & 2FA',
    title: 'Unrecognized Login Alerts',
    description: 'Send instant security alert when Health ID is accessed from a new IP.',
    defaultEnabled: true,
  },
  {
    id: 'notif-critical',
    group: 'Notifications',
    title: 'Critical Biomarker Alerts',
    description: 'Immediate push & SMS alert when hs-CRP or cardiac markers exceed bounds.',
    defaultEnabled: true,
  },
  {
    id: 'notif-fasting',
    group: 'Notifications',
    title: 'Lab Prep & Fasting Reminders',
    description: 'Remind 10 hours before scheduled blood draws and specialist visits.',
    defaultEnabled: true,
  },
  {
    id: 'notif-rx',
    group: 'Notifications',
    title: 'Daily Medication Check-in',
    description: 'Morning reminder for Omega-3, Vitamin D3, and Active B12.',
    defaultEnabled: true,
  },
  {
    id: 'loc-gps',
    group: 'Location & Data',
    title: 'Live GPS Nearby Healthcare',
    description: 'Use location to rank nearby doctors, diagnostic labs, and pharmacies.',
    defaultEnabled: true,
  },
  {
    id: 'loc-labsync',
    group: 'Location & Data',
    title: 'Auto-Sync Verified Lab Reports',
    description: 'Automatically import new PDFs from partnered diagnostic centers.',
    defaultEnabled: true,
  },
];

const SETTING_GROUPS: readonly { id: SettingsGroup; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'Privacy & Consent', icon: Lock },
  { id: 'Security & 2FA', icon: KeyRound },
  { id: 'Notifications', icon: Bell },
  { id: 'Location & Data', icon: MapPin },
];

export function SettingsView() {
  const [activeGroup, setActiveGroup] = useState<SettingsGroup>('Privacy & Consent');
  const [toggles, setToggles] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(ALL_SETTINGS.map((item) => [item.id, item.defaultEnabled]))
  );
  const [auditLogs, setAuditLogs] = useState<string[]>([
    'Viewed 03.01 Venous CRP Panel · Dr. Nafisa Rahman (10:24 AM)',
    'Encrypted blood panel archived · Shasthyo Diagnostics (03.01)',
  ]);
  const [sessions, setSessions] = useState([
    { id: 's1', device: 'Linux Desktop · Chrome', location: 'Dhaka, BD', current: true },
    { id: 's2', device: 'Mobile Safari · iOS', location: 'Dhanmondi, BD', current: false },
  ]);

  const handleToggle = (item: SettingItem) => {
    const nextVal = !toggles[item.id];
    setToggles((prev) => ({ ...prev, [item.id]: nextVal }));
    setAuditLogs((prev) => [
      `${item.title} ${nextVal ? 'enabled' : 'disabled'} (Just now)`,
      ...prev.slice(0, 4),
    ]);
  };

  const visibleSettings = ALL_SETTINGS.filter((s) => s.group === activeGroup);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      {/* Left: Categorized Settings Panel */}
      <div className="liquid-glass rounded-[28px] p-4 sm:p-6 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[15px] font-semibold text-[#141519]">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#9D7BFF]/15 text-[#7C3AED]">
              <Lock className="h-4 w-4" />
            </span>
            <span>Account, Security & Privacy Settings</span>
          </div>
          <span className="liquid-glass-chip rounded-full px-3 py-1 text-[11px] font-semibold text-[#6D28D9]">
            {PATIENT_SUMMARY.healthId}
          </span>
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-3.5 flex items-center gap-1.5 overflow-x-auto pb-1">
          {SETTING_GROUPS.map(({ id, icon: Icon }) => {
            const active = activeGroup === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveGroup(id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11.5px] font-semibold transition-all ${
                  active
                    ? 'bg-[#141519] text-white shadow-xs'
                    : 'liquid-glass-chip text-[#4B5563] hover:bg-white'
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${active ? 'text-[#C4B5FD]' : 'text-[#9D7BFF]'}`} />
                <span>{id}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-3 divide-y divide-white/70">
          {visibleSettings.map((setting) => {
            const enabled = Boolean(toggles[setting.id]);
            return (
              <div
                key={setting.id}
                className="flex items-center justify-between gap-4 py-3.5 first:pt-2 last:pb-1"
              >
                <div>
                  <p className="text-[13.5px] font-semibold text-[#141519]">{setting.title}</p>
                  <p className="mt-0.5 text-[11.5px] text-[#6B7280]">{setting.description}</p>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  aria-label={setting.title}
                  onClick={() => handleToggle(setting)}
                  className={`relative h-7 w-12 shrink-0 rounded-full transition-all duration-300 ${
                    enabled ? 'bg-[#9D7BFF]' : 'bg-[#D1D5DB]'
                  }`}
                >
                  <span
                    className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-all duration-300 ${
                      enabled ? 'left-6' : 'left-1'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>

        <div className="liquid-glass-chip mt-4 flex items-center gap-2 rounded-[20px] px-4 py-3 text-[11.5px] text-[#6B7280]">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#059669]" />
          All security & consent updates are logged to your Health ID audit trail.
        </div>
      </div>

      {/* Right: Active Sessions & Live Security History */}
      <div className="liquid-glass space-y-4 rounded-[28px] p-4 sm:p-6 lg:col-span-5">
        <div>
          <div className="mb-3 flex items-center gap-2 text-[14.5px] font-semibold text-[#141519]">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#9D7BFF]/15 text-[#7C3AED]">
              <Smartphone className="h-4 w-4" />
            </span>
            <span>Active Sessions ({sessions.length})</span>
          </div>

          <div className="space-y-2">
            {sessions.map((s) => (
              <div
                key={s.id}
                className="liquid-glass-chip flex items-center justify-between gap-2 rounded-[20px] p-3.5"
              >
                <div>
                  <p className="text-[12.5px] font-semibold text-[#141519]">{s.device}</p>
                  <p className="mt-0.5 text-[11px] text-[#6B7280]">{s.location}</p>
                </div>
                {s.current ? (
                  <span className="rounded-full bg-[#10B981]/15 px-2.5 py-0.5 text-[10px] font-semibold text-[#059669]">
                    Current
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSessions((prev) => prev.filter((x) => x.id !== s.id))}
                    className="rounded-full bg-[#F43F5E]/15 px-2.5 py-1 text-[10px] font-semibold text-[#F43F5E] hover:bg-[#F43F5E] hover:text-white"
                  >
                    Revoke
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-white/70 pt-4">
          <div className="mb-2.5 flex items-center gap-2 text-[14px] font-semibold text-[#141519]">
            <History className="h-4 w-4 text-[#9D7BFF]" />
            <span>Live Security & Access History</span>
          </div>
          <div className="space-y-2">
            {auditLogs.map((log, i) => (
              <div
                key={i}
                className="liquid-glass-chip rounded-2xl px-3.5 py-2.5 text-[11.5px] text-[#4B5563]"
              >
                {log}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
