'use client';

import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  HeartPulse,
  KeyRound,
  Lock,
  Mail,
  Pill,
  ShieldCheck,
  Stethoscope,
  User,
  UserCheck,
  X,
} from 'lucide-react';
import {
  ApiError,
  loginWithApi,
  registerWithApi,
  type AuthUser,
  type RoleType,
} from '@/lib/api';

export interface AuthPanelProps {
  onAuthenticated: (user: AuthUser) => void;
  onClose?: () => void;
  isModal?: boolean;
  currentUser?: AuthUser | null;
}

interface RoleConfig {
  id: RoleType;
  label: string;
  shortLabel: string;
  mobileLabel: string;
  demoEmail: string;
  badge: string;
  icon: React.ComponentType<{ className?: string }>;
}

const DEMO_PASSWORD = 'Password123!';

const ROLE_CONFIGS: RoleConfig[] = [
  {
    id: 'PATIENT',
    label: 'Patient',
    shortLabel: 'Patient',
    mobileLabel: 'Patient',
    demoEmail: 'patient@shasthyo.com',
    badge: 'SA-8842-1904',
    icon: User,
  },
  {
    id: 'DOCTOR',
    label: 'Doctor',
    shortLabel: 'Doctor',
    mobileLabel: 'Doctor',
    demoEmail: 'doctor@shasthyo.com',
    badge: 'BMDC-A41920',
    icon: Stethoscope,
  },
  {
    id: 'PHARMACY',
    label: 'Pharmacy / Lab',
    shortLabel: 'Pharmacy',
    mobileLabel: 'Lab / Rx',
    demoEmail: 'pharmacy@shasthyo.com',
    badge: 'DGDA-8821',
    icon: Pill,
  },
  {
    id: 'ADMIN',
    label: 'Admin',
    shortLabel: 'Admin',
    mobileLabel: 'Admin',
    demoEmail: 'admin@shasthyo.com',
    badge: 'ROOT-AUDIT',
    icon: ShieldCheck,
  },
];

export function AuthPanel({
  onAuthenticated,
  onClose,
  isModal = false,
  currentUser,
}: AuthPanelProps) {
  const [mode, setMode] = useState<'signin' | 'register'>('signin');
  const [selectedRole, setSelectedRole] = useState<RoleType>(
    currentUser?.role ?? 'PATIENT'
  );
  const [name, setName] = useState('');
  const [email, setEmail] = useState('patient@shasthyo.com');
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [specialty, setSpecialty] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [facilityName, setFacilityName] = useState('');
  const [bloodType, setBloodType] = useState('O+');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [demoLoadingRole, setDemoLoadingRole] = useState<RoleType | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleRoleSelect = (role: RoleType) => {
    setSelectedRole(role);
    setErrorMsg(null);
    if (mode === 'signin') {
      const cfg = ROLE_CONFIGS.find((item) => item.id === role);
      if (cfg) {
        setEmail(cfg.demoEmail);
        setPassword(DEMO_PASSWORD);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      if (mode === 'signin') {
        const res = await loginWithApi(email, password);
        setSuccessMsg(`Signed in as ${res.user.name}`);
        onAuthenticated(res.user);
      } else {
        const res = await registerWithApi({
          name,
          email,
          password,
          role: selectedRole,
          specialty: selectedRole === 'DOCTOR' ? specialty || 'General Medicine' : undefined,
          licenseNumber:
            selectedRole === 'DOCTOR' || selectedRole === 'PHARMACY'
              ? licenseNumber || undefined
              : undefined,
          facilityName:
            selectedRole === 'PHARMACY' ? facilityName || name : undefined,
          bloodType: selectedRole === 'PATIENT' ? bloodType : undefined,
        });
        setSuccessMsg(`Health ID created for ${res.user.name}`);
        onAuthenticated(res.user);
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMsg(err.message);
      } else if (err instanceof Error) {
        setErrorMsg(
          err.message.includes('fetch')
            ? 'Unable to reach ShasthyoArchive API.'
            : err.message
        );
      } else {
        setErrorMsg('Authentication failed. Please verify your credentials.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDemoQuickSignIn = async (cfg: RoleConfig) => {
    setSelectedRole(cfg.id);
    setMode('signin');
    setEmail(cfg.demoEmail);
    setPassword(DEMO_PASSWORD);
    setErrorMsg(null);
    setSuccessMsg(null);
    setDemoLoadingRole(cfg.id);

    try {
      const res = await loginWithApi(cfg.demoEmail, DEMO_PASSWORD);
      setSuccessMsg(`Signed in as ${res.user.name}`);
      onAuthenticated(res.user);
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMsg(err.message);
      } else {
        setErrorMsg('Unable to connect to ShasthyoArchive API.');
      }
    } finally {
      setDemoLoadingRole(null);
    }
  };

  const activeRoleCfg =
    ROLE_CONFIGS.find((item) => item.id === selectedRole) ?? ROLE_CONFIGS[0];

  const cardBody = (
    <div className="relative w-full max-w-[440px] overflow-hidden rounded-[28px] border border-white/85 bg-white/50 p-4 shadow-[0_24px_64px_rgba(20,21,25,0.12),inset_0_1px_1px_rgba(255,255,255,0.95)] backdrop-blur-3xl sm:max-w-[920px] sm:rounded-[34px] sm:p-7">
      {/* Compact Header */}
      <div className="relative flex items-center justify-between gap-2 pb-3 sm:border-b sm:border-white/70 sm:pb-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/85 bg-white/80 text-[#7C3AED] shadow-card sm:h-10 sm:w-10">
            <HeartPulse className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h1 className="truncate text-[16px] font-bold tracking-tight text-[#141519] sm:text-[19px]">
                ShasthyoArchive
              </h1>
              <span className="rounded-full border border-white/80 bg-white/70 px-2 py-0.5 text-[9.5px] font-semibold text-[#6D28D9]">
                Health ID
              </span>
            </div>
            <p className="hidden truncate text-[11.5px] text-[#4B5563] sm:block">
              3D clinical telemetry &amp; multi-role healthcare workspace
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Desktop Segmented Toggle */}
          <div className="hidden items-center rounded-full border border-white/80 bg-white/60 p-1 backdrop-blur-xl sm:flex">
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                setErrorMsg(null);
              }}
              className={`rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-all ${
                mode === 'signin'
                  ? 'bg-[#141519] text-white shadow-float'
                  : 'text-[#4B5563] hover:text-[#141519]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setErrorMsg(null);
                setEmail('');
                setPassword('');
              }}
              className={`rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-all ${
                mode === 'register'
                  ? 'bg-gradient-to-r from-[#A78BFA] to-[#7C3AED] text-white shadow-violetGlow'
                  : 'text-[#4B5563] hover:text-[#141519]'
              }`}
            >
              Create Health ID
            </button>
          </div>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close authentication modal"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/80 bg-white/70 text-[#4B5563] backdrop-blur-xl transition hover:bg-white hover:text-[#141519] sm:h-9 sm:w-9"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Mobile Segmented Toggle */}
      <div className="mb-3.5 flex items-center rounded-full border border-white/85 bg-white/60 p-1 backdrop-blur-xl sm:hidden">
        <button
          type="button"
          onClick={() => {
            setMode('signin');
            setErrorMsg(null);
          }}
          className={`flex-1 rounded-full py-2 text-[12px] font-semibold transition-all ${
            mode === 'signin' ? 'bg-[#141519] text-white shadow-float' : 'text-[#4B5563]'
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('register');
            setErrorMsg(null);
            setEmail('');
            setPassword('');
          }}
          className={`flex-1 rounded-full py-2 text-[12px] font-semibold transition-all ${
            mode === 'register'
              ? 'bg-gradient-to-r from-[#A78BFA] to-[#7C3AED] text-white shadow-violetGlow'
              : 'text-[#4B5563]'
          }`}
        >
          Create Health ID
        </button>
      </div>

      {/* Main Responsive Grid */}
      <div className="relative grid grid-cols-1 gap-4 sm:mt-5 sm:gap-6 lg:grid-cols-[1.12fr_0.88fr]">
        {/* Left: Role Switcher + Form */}
        <div className="flex flex-col gap-3.5">
          {/* 4-across compact role pills on mobile & desktop */}
          <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
            {ROLE_CONFIGS.map((role) => {
              const Icon = role.icon;
              const active = selectedRole === role.id;
              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => handleRoleSelect(role.id)}
                  className={`flex flex-col items-center justify-center gap-1 rounded-2xl border px-1.5 py-2 text-[11px] font-semibold transition-all sm:flex-row sm:gap-1.5 sm:px-2.5 sm:text-[12px] ${
                    active
                      ? 'border-transparent bg-[#141519] text-white shadow-float'
                      : 'border-white/85 bg-white/55 text-[#374151] backdrop-blur-xl hover:bg-white/85'
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 shrink-0 ${active ? 'text-[#C4B5FD]' : 'text-[#7C3AED]'}`}
                  />
                  <span className="truncate sm:hidden">{role.mobileLabel}</span>
                  <span className="hidden truncate sm:inline">{role.shortLabel}</span>
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            {mode === 'register' && (
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#374151]">
                  {selectedRole === 'PHARMACY' ? 'Facility / Pharmacy Name' : 'Full Name'}
                </label>
                <div className="relative">
                  <UserCheck className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7C3AED]" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={
                      selectedRole === 'DOCTOR'
                        ? 'Dr. Nusrat Jahan'
                        : selectedRole === 'PHARMACY'
                          ? 'Popular Diagnostic & Rx'
                          : 'Sabbir Siam'
                    }
                    className="h-11 w-full rounded-2xl border border-white/85 bg-white/65 pl-10 pr-4 text-[14px] text-[#141519] backdrop-blur-xl outline-none transition focus:border-[#9D7BFF] focus:bg-white/95 sm:text-[13px]"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#374151]">
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7C3AED]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={activeRoleCfg.demoEmail}
                  className="h-11 w-full rounded-2xl border border-white/85 bg-white/65 pl-10 pr-4 text-[14px] text-[#141519] backdrop-blur-xl outline-none transition focus:border-[#9D7BFF] focus:bg-white/95 sm:text-[13px]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#374151]">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7C3AED]" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="h-11 w-full rounded-2xl border border-white/85 bg-white/65 pl-10 pr-10 text-[14px] text-[#141519] backdrop-blur-xl outline-none transition focus:border-[#9D7BFF] focus:bg-white/95 sm:text-[13px]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#6B7280] hover:text-[#141519]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {mode === 'register' && selectedRole === 'DOCTOR' && (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <input
                  type="text"
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                  placeholder="Specialty (e.g. Cardiology)"
                  className="h-11 w-full rounded-2xl border border-white/85 bg-white/65 px-3.5 text-[14px] text-[#141519] backdrop-blur-xl outline-none focus:border-[#9D7BFF] sm:text-[13px]"
                />
                <input
                  type="text"
                  value={licenseNumber}
                  onChange={(e) => setLicenseNumber(e.target.value)}
                  placeholder="BMDC Registration"
                  className="h-11 w-full rounded-2xl border border-white/85 bg-white/65 px-3.5 text-[14px] text-[#141519] backdrop-blur-xl outline-none focus:border-[#9D7BFF] sm:text-[13px]"
                />
              </div>
            )}

            {mode === 'register' && selectedRole === 'PHARMACY' && (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <input
                  type="text"
                  value={facilityName}
                  onChange={(e) => setFacilityName(e.target.value)}
                  placeholder="Registered Facility"
                  className="h-11 w-full rounded-2xl border border-white/85 bg-white/65 px-3.5 text-[14px] text-[#141519] backdrop-blur-xl outline-none focus:border-[#9D7BFF] sm:text-[13px]"
                />
                <input
                  type="text"
                  value={licenseNumber}
                  onChange={(e) => setLicenseNumber(e.target.value)}
                  placeholder="DGDA License ID"
                  className="h-11 w-full rounded-2xl border border-white/85 bg-white/65 px-3.5 text-[14px] text-[#141519] backdrop-blur-xl outline-none focus:border-[#9D7BFF] sm:text-[13px]"
                />
              </div>
            )}

            {mode === 'register' && selectedRole === 'PATIENT' && (
              <select
                value={bloodType}
                onChange={(e) => setBloodType(e.target.value)}
                className="h-11 w-full rounded-2xl border border-white/85 bg-white/65 px-3.5 text-[14px] text-[#141519] backdrop-blur-xl outline-none focus:border-[#9D7BFF] sm:text-[13px]"
              >
                {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((bg) => (
                  <option key={bg} value={bg}>
                    Blood Group: {bg}
                  </option>
                ))}
              </select>
            )}

            {errorMsg && (
              <div className="rounded-2xl border border-[#F43F5E]/30 bg-[#FFF1F2]/90 px-3.5 py-2 text-[12px] font-medium text-[#BE123C]">
                {errorMsg}
              </div>
            )}

            {successMsg && (
              <div className="flex items-center gap-2 rounded-2xl border border-[#10B981]/30 bg-[#ECFDF5]/90 px-3.5 py-2 text-[12px] font-medium text-[#047857]">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || demoLoadingRole !== null}
              className="mt-1 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#141519] px-5 text-[13.5px] font-semibold text-white shadow-float transition active:scale-[0.99] hover:bg-[#23252C] disabled:opacity-60"
            >
              {loading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  <span>Authenticating…</span>
                </>
              ) : (
                <>
                  <span>
                    {mode === 'signin'
                      ? `Sign In as ${activeRoleCfg.shortLabel}`
                      : `Create ${activeRoleCfg.shortLabel} Health ID`}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Mobile Compact 1-Tap Role Access Grid */}
        <div className="rounded-[22px] border border-white/80 bg-white/40 p-3 backdrop-blur-2xl sm:hidden">
          <div className="mb-2 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-[#141519]">
              <KeyRound className="h-3.5 w-3.5 text-[#7C3AED]" />
              1-Tap Demo Access
            </span>
            <span className="text-[10px] font-semibold text-[#059669]">Live DB</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {ROLE_CONFIGS.map((cfg) => {
              const Icon = cfg.icon;
              const isThisLoading = demoLoadingRole === cfg.id;
              return (
                <button
                  key={cfg.id}
                  type="button"
                  disabled={loading || demoLoadingRole !== null}
                  onClick={() => handleDemoQuickSignIn(cfg)}
                  className="flex items-center justify-between gap-1.5 rounded-xl border border-white/85 bg-white/70 px-2.5 py-2 text-left active:scale-[0.98] disabled:opacity-60"
                >
                  <span className="flex min-w-0 items-center gap-1.5">
                    <Icon className="h-3.5 w-3.5 shrink-0 text-[#7C3AED]" />
                    <span className="truncate text-[11.5px] font-semibold text-[#141519]">
                      {cfg.mobileLabel}
                    </span>
                  </span>
                  <span className="rounded-full bg-[#141519] px-2 py-0.5 text-[9.5px] font-semibold text-white">
                    {isThisLoading ? '…' : 'Go'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Desktop Quick Role Access Panel */}
        <div className="hidden flex-col justify-between gap-3 rounded-[24px] border border-white/85 bg-white/40 p-4 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9)] backdrop-blur-2xl sm:flex">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <KeyRound className="h-4 w-4 text-[#7C3AED]" />
                <h2 className="text-[13px] font-bold text-[#141519]">Quick Role Access</h2>
              </div>
              <span className="rounded-full border border-white/80 bg-white/70 px-2.5 py-0.5 text-[10px] font-semibold text-[#059669]">
                Postgres Live
              </span>
            </div>
            <p className="mt-1 text-[11px] text-[#4B5563]">
              1-click sign in with seeded role accounts.
            </p>

            <div className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-1">
              {ROLE_CONFIGS.map((cfg) => {
                const Icon = cfg.icon;
                const isThisLoading = demoLoadingRole === cfg.id;
                const isSelected = selectedRole === cfg.id;
                return (
                  <button
                    key={cfg.id}
                    type="button"
                    disabled={loading || demoLoadingRole !== null}
                    onClick={() => handleDemoQuickSignIn(cfg)}
                    className={`group flex items-center justify-between gap-2.5 rounded-2xl border p-2.5 text-left transition-all ${
                      isSelected
                        ? 'border-[#9D7BFF]/50 bg-white/80 shadow-card'
                        : 'border-white/75 bg-white/45 hover:bg-white/75'
                    } disabled:opacity-60`}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition ${
                          isSelected
                            ? 'bg-[#141519] text-white'
                            : 'bg-white/80 text-[#7C3AED] group-hover:bg-[#141519] group-hover:text-white'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate text-[12px] font-bold text-[#141519]">
                            {cfg.label}
                          </span>
                          <span className="rounded-full bg-white/80 px-1.5 py-0.5 text-[9px] font-semibold text-[#6B7280]">
                            {cfg.badge}
                          </span>
                        </div>
                        <p className="truncate text-[10.5px] text-[#6B7280]">{cfg.demoEmail}</p>
                      </div>
                    </div>

                    <span className="shrink-0 rounded-full bg-[#141519] px-2.5 py-1 text-[10px] font-semibold text-white transition group-hover:bg-[#7C3AED]">
                      {isThisLoading ? '…' : 'Enter'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-white/75 bg-white/50 px-3 py-2 text-[10.5px] text-[#4B5563]">
            <span className="inline-flex items-center gap-1.5">
              <Building2 className="h-3.5 w-3.5 text-[#7C3AED]" />
              Zero-Trust Consent &amp; JWT RBAC
            </span>
            <span className="font-semibold text-[#6D28D9]">v2.4</span>
          </div>
        </div>
      </div>
    </div>
  );

  if (isModal) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="ShasthyoArchive Authentication"
        className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#141519]/30 p-3 backdrop-blur-md sm:p-4"
      >
        {cardBody}
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-x-hidden bg-[#ECEEF3] p-3 sm:p-6">
      {/* 3D Liquid Glass Ambient Depth Orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-gradient-to-br from-[#A78BFA]/45 via-[#C4B5FD]/30 to-transparent blur-3xl sm:h-80 sm:w-80"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-20 h-80 w-80 rounded-full bg-gradient-to-tl from-[#7C3AED]/30 via-[#93C5FD]/30 to-transparent blur-3xl sm:h-96 sm:w-96"
      />
      {cardBody}
    </div>
  );
}
