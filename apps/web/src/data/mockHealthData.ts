export type BodyRegionId =
  | "heart"
  | "lungs"
  | "brain"
  | "liver"
  | "stomach"
  | "kidneys"
  | "spine"
  | "arm"
  | "thigh"
  | "knee";

export type BiologicalSex = "male" | "female";

export type NavTab =
  | "Dashboard"
  | "Test result"
  | "Health plan"
  | "Messages"
  | "Doctors"
  | "My profile"
  | "Settings";

export type BiomarkerStatus = "normal" | "warning" | "critical";
export type BiomarkerTrend = "up" | "down";

export interface ChartDataPoint {
  time: string;
  value: number;
  displayValue: string;
}

export interface SystemMetricTab {
  id: string;
  label: string;
  unit: string;
  min: number;
  max: number;
  defaultIndex: number;
  points: ChartDataPoint[];
}

export interface WeeklyMonitorDay {
  day: string;
  date: string;
  value: number;
  displayValue: string;
  label: string;
}

export interface OrganWeeklyMonitor {
  title: string;
  unit: string;
  min: number;
  max: number;
  defaultDayIndex: number;
  days: WeeklyMonitorDay[];
}

export interface OrganConditionsCluster {
  topChip: string;
  systemCardLabel: string;
  systemCardTitleLines: [string, string];
  featuredStatus: string;
  featuredTitleLines: string[];
  featuredFullName: string;
  bottomChips: [string, string];
  verticalChips: [string, string];
}

export interface OrganWaveformConfig {
  title: string;
  waveType: "ecg" | "respiration" | "eeg" | "doppler" | "motility" | "emg";
  metricTop: string;
  metricTopStatus: "warning" | "normal";
  metricBottom: string;
  metricBottomStatus: "critical" | "warning" | "normal";
}

export interface LabPanelMarker {
  code: string;
  name: string;
  value: string;
  unit: string;
  refRange: string;
  status: BiomarkerStatus;
}

export interface RecommendedDiagnosticTest {
  id: string;
  testName: string;
  scheduleHint: string;
  prepNote: string;
  suggestedLab: string;
}

export interface RegionBiomarker {
  id: BodyRegionId;
  label: string;
  shortLabel: string;
  system: string;
  systemTitle: string;
  issueBadgeText: string;
  issueBadgeTone: "critical" | "warning" | "normal";
  biomarker: string;
  value: string;
  delta: string;
  trend: BiomarkerTrend;
  unit: string;
  date: string;
  referenceRange: string;
  status: BiomarkerStatus;
  note: string;
  verifiedLab: string;
  orderingDoctor: string;
  tabs: SystemMetricTab[];
  weeklyMonitor: OrganWeeklyMonitor;
  conditions: OrganConditionsCluster;
  waveform: OrganWaveformConfig;
  labPanel: LabPanelMarker[];
  recommendedTest: RecommendedDiagnosticTest;
}

export interface PatientSummary {
  name: string;
  age: number;
  sex: BiologicalSex;
  bloodType: string;
  weightKg: number;
  heightCm: number;
  bmi: number;
  healthId: string;
  location: string;
  email: string;
  phone: string;
  emergencyContact: string;
}

export interface DoctorProfile {
  id: string;
  name: string;
  specialty: string;
  hospital: string;
  distanceKm: number;
  rating: number;
  reviews: number;
  nextSlot: string;
  availableToday: boolean;
  initials: string;
  accentBg: string;
}

export interface HealthPlanItem {
  id: string;
  title: string;
  category: "Medication" | "Lifestyle" | "Lab" | "Follow-up";
  schedule: string;
  progress: number;
  status: "On track" | "Due soon" | "Completed";
  note: string;
  organId?: BodyRegionId;
}

export interface MessageThread {
  id: string;
  sender: string;
  role: string;
  preview: string;
  timestamp: string;
  unread: boolean;
  initials: string;
}

export interface NearbyFacility {
  id: string;
  name: string;
  type: "Hospital" | "Diagnostic" | "Pharmacy" | "Clinic";
  distanceKm: number;
  openNow: boolean;
  waitMinutes: number;
  address: string;
}

export const NAV_TABS: readonly NavTab[] = [
  "Dashboard",
  "Test result",
  "Health plan",
  "Messages",
  "Doctors",
  "My profile",
  "Settings",
] as const;

export const ORGAN_ORDER: readonly BodyRegionId[] = [
  "heart",
  "lungs",
  "brain",
  "liver",
  "stomach",
  "kidneys",
  "spine",
  "arm",
  "thigh",
  "knee",
] as const;

export const PATIENT_SUMMARY: PatientSummary = {
  name: "Sabbir Siam",
  age: 28,
  sex: "male",
  bloodType: "AB+",
  weightKg: 78,
  heightCm: 184,
  bmi: 23,
  healthId: "SA-8842-1904",
  location: "Dhanmondi, Dhaka",
  email: "howard.uumaki@shasthyo.example",
  phone: "+880 1711-002948",
  emergencyContact: "Clara Uumaki (Spouse) · +880 1711-004812",
};

export const BODY_REGIONS: Record<BodyRegionId, RegionBiomarker> = {
  heart: {
    id: "heart",
    label: "Heart",
    shortLabel: "Heart",
    system: "Cardiovascular",
    systemTitle: "Cardiovascular system",
    issueBadgeText: "2 Critical issues",
    issueBadgeTone: "critical",
    biomarker: "C-reactive protein (CRP)",
    value: "15",
    delta: "25%",
    trend: "up",
    unit: "mg/L",
    date: "03.01",
    referenceRange: "< 3.0 mg/L",
    status: "critical",
    note: "Elevated CRP suggests mild systemic inflammation. Follow-up blood panel and cardiovascular review recommended.",
    verifiedLab: "Square Heart Centre Lab",
    orderingDoctor: "Dr. Nafisa Rahman (Cardiology)",
    tabs: [
      {
        id: "heart-rate",
        label: "Heart rate",
        unit: "avg bpm",
        min: 55,
        max: 110,
        defaultIndex: 3,
        points: [
          { time: "9:00", value: 74, displayValue: "74" },
          { time: "10:00", value: 80, displayValue: "80" },
          { time: "11:00", value: 71, displayValue: "71" },
          { time: "12:00", value: 85, displayValue: "85" },
          { time: "13:00", value: 93, displayValue: "93" },
          { time: "14:00", value: 82, displayValue: "82" },
          { time: "15:00", value: 88, displayValue: "88" },
        ],
      },
      {
        id: "blood-pressure",
        label: "Blood pressure",
        unit: "mmHg",
        min: 95,
        max: 150,
        defaultIndex: 3,
        points: [
          { time: "9:00", value: 118, displayValue: "118/76" },
          { time: "10:00", value: 124, displayValue: "124/80" },
          { time: "11:00", value: 119, displayValue: "119/78" },
          { time: "12:00", value: 128, displayValue: "128/84" },
          { time: "13:00", value: 136, displayValue: "136/88" },
          { time: "14:00", value: 126, displayValue: "126/82" },
          { time: "15:00", value: 122, displayValue: "122/79" },
        ],
      },
      {
        id: "ecg",
        label: "ECG",
        unit: "mV peak",
        min: 0.4,
        max: 1.6,
        defaultIndex: 3,
        points: [
          { time: "9:00", value: 0.92, displayValue: "0.92" },
          { time: "10:00", value: 1.08, displayValue: "1.08" },
          { time: "11:00", value: 0.86, displayValue: "0.86" },
          { time: "12:00", value: 1.14, displayValue: "1.14" },
          { time: "13:00", value: 1.28, displayValue: "1.28" },
          { time: "14:00", value: 1.02, displayValue: "1.02" },
          { time: "15:00", value: 1.1, displayValue: "1.10" },
        ],
      },
      {
        id: "crp",
        label: "CRP",
        unit: "mg/L",
        min: 5,
        max: 24,
        defaultIndex: 3,
        points: [
          { time: "9:00", value: 12.2, displayValue: "12.2" },
          { time: "10:00", value: 13.8, displayValue: "13.8" },
          { time: "11:00", value: 13.1, displayValue: "13.1" },
          { time: "12:00", value: 15.0, displayValue: "15.0" },
          { time: "13:00", value: 16.4, displayValue: "16.4" },
          { time: "14:00", value: 14.7, displayValue: "14.7" },
          { time: "15:00", value: 13.9, displayValue: "13.9" },
        ],
      },
    ],
    weeklyMonitor: {
      title: "Heart Rate Monitoring",
      unit: "bpm",
      min: 62,
      max: 128,
      defaultDayIndex: 2,
      days: [
        { day: "Sun", date: "26", value: 78, displayValue: "78", label: "Resting" },
        { day: "Mon", date: "27", value: 92, displayValue: "92", label: "Moderate" },
        { day: "Tue", date: "28", value: 120, displayValue: "120", label: "Peak" },
        { day: "Wed", date: "29", value: 84, displayValue: "84", label: "Steady" },
        { day: "Thu", date: "30", value: 104, displayValue: "104", label: "Active" },
        { day: "Fri", date: "31", value: 96, displayValue: "96", label: "Balanced" },
        { day: "Sat", date: "01", value: 112, displayValue: "112", label: "Cardio" },
      ],
    },
    conditions: {
      topChip: "Hypertension",
      systemCardLabel: "2 instances",
      systemCardTitleLines: ["Blood", "Circulatory"],
      featuredStatus: "Recession",
      featuredTitleLines: ["Coronary", "Artery", "Disease"],
      featuredFullName: "Coronary Artery Disease",
      bottomChips: ["Nodal Tachycardia", "Transient Amnesia"],
      verticalChips: ["Vascular Aneurysm", "Peripheral Artery Disease"],
    },
    waveform: {
      title: "Heartbeat",
      waveType: "ecg",
      metricTop: "24 Sec",
      metricTopStatus: "warning",
      metricBottom: "68 bpm, 2 m",
      metricBottomStatus: "critical",
    },
    labPanel: [
      { code: "hs-CRP", name: "High-Sensitivity CRP", value: "15.0", unit: "mg/L", refRange: "< 3.0", status: "critical" },
      { code: "LDL-C", name: "LDL Cholesterol", value: "138", unit: "mg/dL", refRange: "< 100", status: "warning" },
      { code: "TROP-I", name: "Troponin-I (High Sens)", value: "0.012", unit: "ng/mL", refRange: "< 0.040", status: "normal" },
      { code: "NT-BNP", name: "NT-proBNP", value: "64", unit: "pg/mL", refRange: "< 125", status: "normal" },
    ],
    recommendedTest: {
      id: "rec-heart",
      testName: "Repeat hs-CRP + Fasting Lipid & 12-Lead ECG",
      scheduleHint: "Due within 7 days",
      prepNote: "Fast 10–12 hours prior to venous blood draw; avoid strenuous exercise 24h before.",
      suggestedLab: "Square Heart Centre · 1.4 km",
    },
  },

  lungs: {
    id: "lungs",
    label: "Lungs",
    shortLabel: "Lungs",
    system: "Respiratory",
    systemTitle: "Respiratory system",
    issueBadgeText: "1 Mild alert",
    issueBadgeTone: "warning",
    biomarker: "SpO2 / FEV1 Ratio",
    value: "97",
    delta: "2%",
    trend: "down",
    unit: "% SpO2",
    date: "03.01",
    referenceRange: "95 – 100 %",
    status: "warning",
    note: "Arterial oxygen saturation is stable at 97%, with mild evening airway resistance (FEV1/FVC 78%) linked to seasonal pollen.",
    verifiedLab: "Shasthyo Pulmonary Lab",
    orderingDoctor: "Dr. Tariqul Islam (Internal Medicine)",
    tabs: [
      {
        id: "spo2",
        label: "SpO2",
        unit: "% O2",
        min: 92,
        max: 100,
        defaultIndex: 3,
        points: [
          { time: "9:00", value: 98, displayValue: "98%" },
          { time: "10:00", value: 98, displayValue: "98%" },
          { time: "11:00", value: 97, displayValue: "97%" },
          { time: "12:00", value: 97, displayValue: "97%" },
          { time: "13:00", value: 96, displayValue: "96%" },
          { time: "14:00", value: 98, displayValue: "98%" },
          { time: "15:00", value: 99, displayValue: "99%" },
        ],
      },
      {
        id: "fev1",
        label: "FEV1",
        unit: "L/sec",
        min: 3.1,
        max: 4.5,
        defaultIndex: 3,
        points: [
          { time: "9:00", value: 3.85, displayValue: "3.85" },
          { time: "10:00", value: 3.92, displayValue: "3.92" },
          { time: "11:00", value: 3.88, displayValue: "3.88" },
          { time: "12:00", value: 3.76, displayValue: "3.76" },
          { time: "13:00", value: 3.71, displayValue: "3.71" },
          { time: "14:00", value: 3.84, displayValue: "3.84" },
          { time: "15:00", value: 3.95, displayValue: "3.95" },
        ],
      },
      {
        id: "resp-rate",
        label: "Resp. rate",
        unit: "br/min",
        min: 11,
        max: 22,
        defaultIndex: 3,
        points: [
          { time: "9:00", value: 14, displayValue: "14" },
          { time: "10:00", value: 15, displayValue: "15" },
          { time: "11:00", value: 15, displayValue: "15" },
          { time: "12:00", value: 16, displayValue: "16" },
          { time: "13:00", value: 18, displayValue: "18" },
          { time: "14:00", value: 16, displayValue: "16" },
          { time: "15:00", value: 15, displayValue: "15" },
        ],
      },
      {
        id: "feno",
        label: "FeNO",
        unit: "ppb",
        min: 10,
        max: 42,
        defaultIndex: 3,
        points: [
          { time: "9:00", value: 24, displayValue: "24" },
          { time: "10:00", value: 26, displayValue: "26" },
          { time: "11:00", value: 25, displayValue: "25" },
          { time: "12:00", value: 28, displayValue: "28" },
          { time: "13:00", value: 29, displayValue: "29" },
          { time: "14:00", value: 26, displayValue: "26" },
          { time: "15:00", value: 25, displayValue: "25" },
        ],
      },
    ],
    weeklyMonitor: {
      title: "Peak Flow Monitoring",
      unit: "L/min",
      min: 440,
      max: 560,
      defaultDayIndex: 2,
      days: [
        { day: "Sun", date: "26", value: 510, displayValue: "510", label: "Clear" },
        { day: "Mon", date: "27", value: 502, displayValue: "502", label: "Clear" },
        { day: "Tue", date: "28", value: 478, displayValue: "478", label: "Pollen" },
        { day: "Wed", date: "29", value: 495, displayValue: "495", label: "Steady" },
        { day: "Thu", date: "30", value: 518, displayValue: "518", label: "Optimal" },
        { day: "Fri", date: "31", value: 522, displayValue: "522", label: "Optimal" },
        { day: "Sat", date: "01", value: 515, displayValue: "515", label: "Clear" },
      ],
    },
    conditions: {
      topChip: "Allergic Rhinitis",
      systemCardLabel: "1 instance",
      systemCardTitleLines: ["Pulmonary", "Airways"],
      featuredStatus: "Seasonal",
      featuredTitleLines: ["Bronchial", "Airway", "Reactivity"],
      featuredFullName: "Bronchial Airway Reactivity",
      bottomChips: ["Dust Sensitivity", "Clear Chest X-Ray"],
      verticalChips: ["Pleural Effusion (Neg)", "Sleep Apnea Screen"],
    },
    waveform: {
      title: "Respiration Wave",
      waveType: "respiration",
      metricTop: "18 Sec",
      metricTopStatus: "normal",
      metricBottom: "16 br/m, 97%",
      metricBottomStatus: "normal",
    },
    labPanel: [
      { code: "SpO2", name: "Pulse Oximetry", value: "97", unit: "%", refRange: "95 – 100", status: "normal" },
      { code: "FEV1/FVC", name: "Spirometry Ratio", value: "78", unit: "%", refRange: "> 80", status: "warning" },
      { code: "FeNO", name: "Exhaled Nitric Oxide", value: "28", unit: "ppb", refRange: "< 25", status: "warning" },
      { code: "EOS", name: "Blood Eosinophils", value: "210", unit: "cells/µL", refRange: "30 – 350", status: "normal" },
    ],
    recommendedTest: {
      id: "rec-lungs",
      testName: "Spirometry + Post-Bronchodilator PFT",
      scheduleHint: "Follow-up in 14 days",
      prepNote: "Withhold short-acting inhaler for 6 hours before spirometry if tolerated.",
      suggestedLab: "Shasthyo Lab Express · 0.9 km",
    },
  },

  brain: {
    id: "brain",
    label: "Brain & Neuro",
    shortLabel: "Brain",
    system: "Neurological",
    systemTitle: "Neurological system",
    issueBadgeText: "1 Mild alert",
    issueBadgeTone: "warning",
    biomarker: "Serum Cortisol (AM)",
    value: "19.4",
    delta: "12%",
    trend: "up",
    unit: "µg/dL",
    date: "03.01",
    referenceRange: "6.2 – 18.0 µg/dL",
    status: "warning",
    note: "Morning cortisol is mildly elevated alongside healthy serum BDNF (24.8 ng/mL). Prioritise 7.5h sleep and evening blue-light reduction.",
    verifiedLab: "Metro Neuro Institute Lab",
    orderingDoctor: "Dr. Rafiqul Karim (Neurology)",
    tabs: [
      {
        id: "cortisol",
        label: "Cortisol",
        unit: "µg/dL",
        min: 6,
        max: 24,
        defaultIndex: 1,
        points: [
          { time: "9:00", value: 19.4, displayValue: "19.4" },
          { time: "10:00", value: 17.2, displayValue: "17.2" },
          { time: "11:00", value: 14.8, displayValue: "14.8" },
          { time: "12:00", value: 13.1, displayValue: "13.1" },
          { time: "13:00", value: 11.9, displayValue: "11.9" },
          { time: "14:00", value: 10.4, displayValue: "10.4" },
          { time: "15:00", value: 9.2, displayValue: "9.2" },
        ],
      },
      {
        id: "eeg-alpha",
        label: "EEG Alpha",
        unit: "Hz",
        min: 7.5,
        max: 13.0,
        defaultIndex: 3,
        points: [
          { time: "9:00", value: 9.8, displayValue: "9.8" },
          { time: "10:00", value: 10.2, displayValue: "10.2" },
          { time: "11:00", value: 10.6, displayValue: "10.6" },
          { time: "12:00", value: 10.4, displayValue: "10.4" },
          { time: "13:00", value: 9.6, displayValue: "9.6" },
          { time: "14:00", value: 10.1, displayValue: "10.1" },
          { time: "15:00", value: 10.5, displayValue: "10.5" },
        ],
      },
      {
        id: "bdnf",
        label: "BDNF",
        unit: "ng/mL",
        min: 16,
        max: 32,
        defaultIndex: 3,
        points: [
          { time: "9:00", value: 23.4, displayValue: "23.4" },
          { time: "10:00", value: 24.1, displayValue: "24.1" },
          { time: "11:00", value: 24.5, displayValue: "24.5" },
          { time: "12:00", value: 24.8, displayValue: "24.8" },
          { time: "13:00", value: 24.3, displayValue: "24.3" },
          { time: "14:00", value: 25.0, displayValue: "25.0" },
          { time: "15:00", value: 25.2, displayValue: "25.2" },
        ],
      },
      {
        id: "hrv",
        label: "HRV RMSSD",
        unit: "ms",
        min: 32,
        max: 78,
        defaultIndex: 3,
        points: [
          { time: "9:00", value: 58, displayValue: "58" },
          { time: "10:00", value: 54, displayValue: "54" },
          { time: "11:00", value: 49, displayValue: "49" },
          { time: "12:00", value: 52, displayValue: "52" },
          { time: "13:00", value: 46, displayValue: "46" },
          { time: "14:00", value: 55, displayValue: "55" },
          { time: "15:00", value: 60, displayValue: "60" },
        ],
      },
    ],
    weeklyMonitor: {
      title: "Sleep & Recovery Score",
      unit: "pts",
      min: 62,
      max: 96,
      defaultDayIndex: 2,
      days: [
        { day: "Sun", date: "26", value: 84, displayValue: "84", label: "Deep" },
        { day: "Mon", date: "27", value: 79, displayValue: "79", label: "Fair" },
        { day: "Tue", date: "28", value: 71, displayValue: "71", label: "Late" },
        { day: "Wed", date: "29", value: 82, displayValue: "82", label: "Good" },
        { day: "Thu", date: "30", value: 88, displayValue: "88", label: "Rested" },
        { day: "Fri", date: "31", value: 86, displayValue: "86", label: "Rested" },
        { day: "Sat", date: "01", value: 91, displayValue: "91", label: "Optimal" },
      ],
    },
    conditions: {
      topChip: "Tension Cephalgia",
      systemCardLabel: "1 instance",
      systemCardTitleLines: ["Cerebral", "& Neural"],
      featuredStatus: "Monitored",
      featuredTitleLines: ["Circadian", "Cortisol", "Elevation"],
      featuredFullName: "Circadian Cortisol Elevation",
      bottomChips: ["REM Latency Shift", "Screen Eye Strain"],
      verticalChips: ["Migraine Aura (Neg)", "Autonomic Balance"],
    },
    waveform: {
      title: "EEG Alpha Rhythm",
      waveType: "eeg",
      metricTop: "30 Sec",
      metricTopStatus: "normal",
      metricBottom: "10.4 Hz, Calm",
      metricBottomStatus: "normal",
    },
    labPanel: [
      { code: "CORT-AM", name: "Morning Serum Cortisol", value: "19.4", unit: "µg/dL", refRange: "6.2 – 18.0", status: "warning" },
      { code: "BDNF", name: "Brain-Derived Neurotrophic", value: "24.8", unit: "ng/mL", refRange: "18.0 – 32.0", status: "normal" },
      { code: "TSH", name: "Thyroid Stimulating Horm.", value: "2.14", unit: "mIU/L", refRange: "0.45 – 4.50", status: "normal" },
      { code: "MG-SER", name: "Serum Magnesium", value: "2.05", unit: "mg/dL", refRange: "1.70 – 2.20", status: "normal" },
    ],
    recommendedTest: {
      id: "rec-brain",
      testName: "8:00 AM Fasting Cortisol + Diurnal Salivary Curve",
      scheduleHint: "Recheck in 3 weeks",
      prepNote: "Collect sample between 7:30–8:30 AM before caffeine intake.",
      suggestedLab: "Metro Neuro Institute · 3.6 km",
    },
  },

  liver: {
    id: "liver",
    label: "Liver",
    shortLabel: "Liver",
    system: "Hepatic",
    systemTitle: "Hepatic & Biliary system",
    issueBadgeText: "1 Mild alert",
    issueBadgeTone: "warning",
    biomarker: "ALT (SGPT) Enzyme",
    value: "48",
    delta: "14%",
    trend: "up",
    unit: "U/L",
    date: "02.28",
    referenceRange: "7 – 45 U/L",
    status: "warning",
    note: "Mildly borderline ALT (48 U/L) with normal bilirubin (0.8 mg/dL) and synthetic albumin. Reduce refined fructose and recheck LFT in 6 weeks.",
    verifiedLab: "Shasthyo Lab Express",
    orderingDoctor: "Dr. Tariqul Islam (Internal Medicine)",
    tabs: [
      {
        id: "alt",
        label: "ALT (SGPT)",
        unit: "U/L",
        min: 20,
        max: 65,
        defaultIndex: 3,
        points: [
          { time: "9:00", value: 44, displayValue: "44" },
          { time: "10:00", value: 46, displayValue: "46" },
          { time: "11:00", value: 47, displayValue: "47" },
          { time: "12:00", value: 48, displayValue: "48" },
          { time: "13:00", value: 49, displayValue: "49" },
          { time: "14:00", value: 47, displayValue: "47" },
          { time: "15:00", value: 46, displayValue: "46" },
        ],
      },
      {
        id: "ast",
        label: "AST (SGOT)",
        unit: "U/L",
        min: 15,
        max: 55,
        defaultIndex: 3,
        points: [
          { time: "9:00", value: 31, displayValue: "31" },
          { time: "10:00", value: 33, displayValue: "33" },
          { time: "11:00", value: 32, displayValue: "32" },
          { time: "12:00", value: 34, displayValue: "34" },
          { time: "13:00", value: 35, displayValue: "35" },
          { time: "14:00", value: 33, displayValue: "33" },
          { time: "15:00", value: 32, displayValue: "32" },
        ],
      },
      {
        id: "bilirubin",
        label: "Bilirubin",
        unit: "mg/dL",
        min: 0.3,
        max: 1.4,
        defaultIndex: 3,
        points: [
          { time: "9:00", value: 0.78, displayValue: "0.78" },
          { time: "10:00", value: 0.8, displayValue: "0.80" },
          { time: "11:00", value: 0.81, displayValue: "0.81" },
          { time: "12:00", value: 0.82, displayValue: "0.82" },
          { time: "13:00", value: 0.79, displayValue: "0.79" },
          { time: "14:00", value: 0.77, displayValue: "0.77" },
          { time: "15:00", value: 0.76, displayValue: "0.76" },
        ],
      },
      {
        id: "albumin",
        label: "Albumin",
        unit: "g/dL",
        min: 3.4,
        max: 5.2,
        defaultIndex: 3,
        points: [
          { time: "9:00", value: 4.4, displayValue: "4.4" },
          { time: "10:00", value: 4.5, displayValue: "4.5" },
          { time: "11:00", value: 4.5, displayValue: "4.5" },
          { time: "12:00", value: 4.5, displayValue: "4.5" },
          { time: "13:00", value: 4.4, displayValue: "4.4" },
          { time: "14:00", value: 4.5, displayValue: "4.5" },
          { time: "15:00", value: 4.6, displayValue: "4.6" },
        ],
      },
    ],
    weeklyMonitor: {
      title: "Metabolic Triglyceride Trend",
      unit: "mg/dL",
      min: 110,
      max: 175,
      defaultDayIndex: 2,
      days: [
        { day: "Sun", date: "26", value: 148, displayValue: "148", label: "Baseline" },
        { day: "Mon", date: "27", value: 152, displayValue: "152", label: "Borderline" },
        { day: "Tue", date: "28", value: 158, displayValue: "158", label: "Peak" },
        { day: "Wed", date: "29", value: 144, displayValue: "144", label: "Improving" },
        { day: "Thu", date: "30", value: 139, displayValue: "139", label: "Normal" },
        { day: "Fri", date: "31", value: 136, displayValue: "136", label: "Normal" },
        { day: "Sat", date: "01", value: 132, displayValue: "132", label: "Optimal" },
      ],
    },
    conditions: {
      topChip: "Mild Dyslipidemia",
      systemCardLabel: "1 instance",
      systemCardTitleLines: ["Hepatic &", "Biliary"],
      featuredStatus: "Reversible",
      featuredTitleLines: ["Grade 1", "Hepatic", "Steatosis"],
      featuredFullName: "Grade 1 Hepatic Steatosis",
      bottomChips: ["Normal Bilirubin", "Biliary Ducts Clear"],
      verticalChips: ["Viral Hepatitis (Neg)", "Portal Flow Normal"],
    },
    waveform: {
      title: "Portal Doppler Flow",
      waveType: "doppler",
      metricTop: "20 Sec",
      metricTopStatus: "normal",
      metricBottom: "18 cm/s, Hepatopetal",
      metricBottomStatus: "normal",
    },
    labPanel: [
      { code: "ALT", name: "Alanine Aminotransferase", value: "48", unit: "U/L", refRange: "7 – 45", status: "warning" },
      { code: "AST", name: "Aspartate Aminotransferase", value: "34", unit: "U/L", refRange: "8 – 40", status: "normal" },
      { code: "GGT", name: "Gamma-Glutamyl Transf.", value: "39", unit: "U/L", refRange: "9 – 48", status: "normal" },
      { code: "ALB", name: "Serum Albumin", value: "4.5", unit: "g/dL", refRange: "3.5 – 5.2", status: "normal" },
    ],
    recommendedTest: {
      id: "rec-liver",
      testName: "Liver Function Panel (LFT) + FibroScan Ultrasound",
      scheduleHint: "Recheck in 6 weeks",
      prepNote: "Fast 8 hours prior to ultrasound; avoid alcohol & hepatotoxic supplements 48h before.",
      suggestedLab: "Shasthyo Lab Express · 0.9 km",
    },
  },

  stomach: {
    id: "stomach",
    label: "Stomach & GI",
    shortLabel: "Stomach",
    system: "Digestive",
    systemTitle: "Digestive & Metabolic",
    issueBadgeText: "Optimal",
    issueBadgeTone: "normal",
    biomarker: "Fasting Gastrin / HbA1c",
    value: "5.3",
    delta: "4%",
    trend: "down",
    unit: "% HbA1c",
    date: "02.28",
    referenceRange: "4.0 – 5.6 %",
    status: "normal",
    note: "Glycemic control is optimal (HbA1c 5.3%) and fasting gastrin (112 pg/mL) sits within physiological range. Continue balanced fiber intake.",
    verifiedLab: "Shasthyo Lab Express",
    orderingDoctor: "Dr. Tariqul Islam (Internal Medicine)",
    tabs: [
      {
        id: "glucose",
        label: "Glucose",
        unit: "mg/dL",
        min: 72,
        max: 138,
        defaultIndex: 3,
        points: [
          { time: "9:00", value: 88, displayValue: "88" },
          { time: "10:00", value: 114, displayValue: "114" },
          { time: "11:00", value: 102, displayValue: "102" },
          { time: "12:00", value: 94, displayValue: "94" },
          { time: "13:00", value: 122, displayValue: "122" },
          { time: "14:00", value: 106, displayValue: "106" },
          { time: "15:00", value: 92, displayValue: "92" },
        ],
      },
      {
        id: "gastrin",
        label: "Gastrin",
        unit: "pg/mL",
        min: 60,
        max: 130,
        defaultIndex: 3,
        points: [
          { time: "9:00", value: 98, displayValue: "98" },
          { time: "10:00", value: 108, displayValue: "108" },
          { time: "11:00", value: 110, displayValue: "110" },
          { time: "12:00", value: 112, displayValue: "112" },
          { time: "13:00", value: 116, displayValue: "116" },
          { time: "14:00", value: 109, displayValue: "109" },
          { time: "15:00", value: 104, displayValue: "104" },
        ],
      },
      {
        id: "lipase",
        label: "Lipase",
        unit: "U/L",
        min: 18,
        max: 65,
        defaultIndex: 3,
        points: [
          { time: "9:00", value: 34, displayValue: "34" },
          { time: "10:00", value: 36, displayValue: "36" },
          { time: "11:00", value: 35, displayValue: "35" },
          { time: "12:00", value: 38, displayValue: "38" },
          { time: "13:00", value: 41, displayValue: "41" },
          { time: "14:00", value: 37, displayValue: "37" },
          { time: "15:00", value: 35, displayValue: "35" },
        ],
      },
      {
        id: "hba1c",
        label: "HbA1c",
        unit: "%",
        min: 4.5,
        max: 6.2,
        defaultIndex: 3,
        points: [
          { time: "9:00", value: 5.4, displayValue: "5.4" },
          { time: "10:00", value: 5.4, displayValue: "5.4" },
          { time: "11:00", value: 5.3, displayValue: "5.3" },
          { time: "12:00", value: 5.3, displayValue: "5.3" },
          { time: "13:00", value: 5.3, displayValue: "5.3" },
          { time: "14:00", value: 5.2, displayValue: "5.2" },
          { time: "15:00", value: 5.2, displayValue: "5.2" },
        ],
      },
    ],
    weeklyMonitor: {
      title: "Fasting Glucose Monitoring",
      unit: "mg/dL",
      min: 76,
      max: 112,
      defaultDayIndex: 2,
      days: [
        { day: "Sun", date: "26", value: 91, displayValue: "91", label: "Fasting" },
        { day: "Mon", date: "27", value: 89, displayValue: "89", label: "Fasting" },
        { day: "Tue", date: "28", value: 94, displayValue: "94", label: "Normal" },
        { day: "Wed", date: "29", value: 87, displayValue: "87", label: "Optimal" },
        { day: "Thu", date: "30", value: 90, displayValue: "90", label: "Normal" },
        { day: "Fri", date: "31", value: 88, displayValue: "88", label: "Optimal" },
        { day: "Sat", date: "01", value: 86, displayValue: "86", label: "Optimal" },
      ],
    },
    conditions: {
      topChip: "Mild Acid Reflux",
      systemCardLabel: "0 active alerts",
      systemCardTitleLines: ["Digestive", "& Gastric"],
      featuredStatus: "Resolved",
      featuredTitleLines: ["Non-Erosive", "Antral", "Gastritis"],
      featuredFullName: "Non-Erosive Antral Gastritis",
      bottomChips: ["H. Pylori Negative", "Normal Amylase"],
      verticalChips: ["Peptic Ulcer (Neg)", "Microbiome Balanced"],
    },
    waveform: {
      title: "Gastric Motility (EGG)",
      waveType: "motility",
      metricTop: "45 Sec",
      metricTopStatus: "normal",
      metricBottom: "3.1 cpm, Normal",
      metricBottomStatus: "normal",
    },
    labPanel: [
      { code: "HbA1c", name: "Glycated Hemoglobin", value: "5.3", unit: "%", refRange: "4.0 – 5.6", status: "normal" },
      { code: "FBG", name: "Fasting Blood Glucose", value: "88", unit: "mg/dL", refRange: "70 – 99", status: "normal" },
      { code: "GAST", name: "Fasting Serum Gastrin", value: "112", unit: "pg/mL", refRange: "13 – 115", status: "normal" },
      { code: "HP-AG", name: "H. Pylori Stool Antigen", value: "Neg", unit: "index", refRange: "Negative", status: "normal" },
    ],
    recommendedTest: {
      id: "rec-stomach",
      testName: "Annual Metabolic Panel (FBG, HbA1c, Fasting Insulin)",
      scheduleHint: "Routine · 6 months",
      prepNote: "Overnight water-only fast for 8–10 hours.",
      suggestedLab: "Shasthyo Lab Express · 0.9 km",
    },
  },

  kidneys: {
    id: "kidneys",
    label: "Kidneys & Renal",
    shortLabel: "Kidneys",
    system: "Renal",
    systemTitle: "Renal & Urinary system",
    issueBadgeText: "Optimal",
    issueBadgeTone: "normal",
    biomarker: "eGFR Filtration Rate",
    value: "98",
    delta: "4%",
    trend: "up",
    unit: "mL/min",
    date: "02.27",
    referenceRange: "> 90 mL/min",
    status: "normal",
    note: "Glomerular filtration rate (98 mL/min/1.73m²) and serum creatinine (0.94 mg/dL) reflect strong renal clearance. Maintain 2.5L daily hydration.",
    verifiedLab: "Shasthyo Lab Express",
    orderingDoctor: "Dr. Tariqul Islam (Internal Medicine)",
    tabs: [
      {
        id: "egfr",
        label: "eGFR",
        unit: "mL/min",
        min: 80,
        max: 115,
        defaultIndex: 3,
        points: [
          { time: "9:00", value: 96, displayValue: "96" },
          { time: "10:00", value: 97, displayValue: "97" },
          { time: "11:00", value: 97, displayValue: "97" },
          { time: "12:00", value: 98, displayValue: "98" },
          { time: "13:00", value: 99, displayValue: "99" },
          { time: "14:00", value: 98, displayValue: "98" },
          { time: "15:00", value: 99, displayValue: "99" },
        ],
      },
      {
        id: "creatinine",
        label: "Creatinine",
        unit: "mg/dL",
        min: 0.65,
        max: 1.25,
        defaultIndex: 3,
        points: [
          { time: "9:00", value: 0.96, displayValue: "0.96" },
          { time: "10:00", value: 0.95, displayValue: "0.95" },
          { time: "11:00", value: 0.95, displayValue: "0.95" },
          { time: "12:00", value: 0.94, displayValue: "0.94" },
          { time: "13:00", value: 0.93, displayValue: "0.93" },
          { time: "14:00", value: 0.94, displayValue: "0.94" },
          { time: "15:00", value: 0.93, displayValue: "0.93" },
        ],
      },
      {
        id: "uric-acid",
        label: "Uric Acid",
        unit: "mg/dL",
        min: 3.8,
        max: 7.4,
        defaultIndex: 3,
        points: [
          { time: "9:00", value: 5.8, displayValue: "5.8" },
          { time: "10:00", value: 5.7, displayValue: "5.7" },
          { time: "11:00", value: 5.7, displayValue: "5.7" },
          { time: "12:00", value: 5.6, displayValue: "5.6" },
          { time: "13:00", value: 5.6, displayValue: "5.6" },
          { time: "14:00", value: 5.5, displayValue: "5.5" },
          { time: "15:00", value: 5.5, displayValue: "5.5" },
        ],
      },
      {
        id: "bun",
        label: "BUN",
        unit: "mg/dL",
        min: 8,
        max: 22,
        defaultIndex: 3,
        points: [
          { time: "9:00", value: 14, displayValue: "14" },
          { time: "10:00", value: 14, displayValue: "14" },
          { time: "11:00", value: 13, displayValue: "13" },
          { time: "12:00", value: 13, displayValue: "13" },
          { time: "13:00", value: 14, displayValue: "14" },
          { time: "14:00", value: 13, displayValue: "13" },
          { time: "15:00", value: 13, displayValue: "13" },
        ],
      },
    ],
    weeklyMonitor: {
      title: "Hydration & Urine Osmolality",
      unit: "mOsm",
      min: 380,
      max: 680,
      defaultDayIndex: 2,
      days: [
        { day: "Sun", date: "26", value: 510, displayValue: "510", label: "Balanced" },
        { day: "Mon", date: "27", value: 540, displayValue: "540", label: "Balanced" },
        { day: "Tue", date: "28", value: 590, displayValue: "590", label: "Post-Gym" },
        { day: "Wed", date: "29", value: 490, displayValue: "490", label: "Hydrated" },
        { day: "Thu", date: "30", value: 475, displayValue: "475", label: "Hydrated" },
        { day: "Fri", date: "31", value: 500, displayValue: "500", label: "Balanced" },
        { day: "Sat", date: "01", value: 485, displayValue: "485", label: "Optimal" },
      ],
    },
    conditions: {
      topChip: "Electrolytes Normal",
      systemCardLabel: "Optimal clearance",
      systemCardTitleLines: ["Renal &", "Filtration"],
      featuredStatus: "Stage G1 Normal",
      featuredTitleLines: ["Healthy", "Glomerular", "Filtration"],
      featuredFullName: "Healthy Glomerular Filtration",
      bottomChips: ["ACR < 10 mg/g", "No Calculi"],
      verticalChips: ["Microalbumin (Neg)", "Renal Cortex Clear"],
    },
    waveform: {
      title: "Renal Arterial Perfusion",
      waveType: "doppler",
      metricTop: "22 Sec",
      metricTopStatus: "normal",
      metricBottom: "RI 0.61, Normal",
      metricBottomStatus: "normal",
    },
    labPanel: [
      { code: "eGFR", name: "Est. Glomerular Filtration", value: "98", unit: "mL/min", refRange: "> 90", status: "normal" },
      { code: "CREAT", name: "Serum Creatinine", value: "0.94", unit: "mg/dL", refRange: "0.74 – 1.35", status: "normal" },
      { code: "UACR", name: "Urine Albumin/Creatinine", value: "6.2", unit: "mg/g", refRange: "< 30.0", status: "normal" },
      { code: "URIC", name: "Serum Uric Acid", value: "5.6", unit: "mg/dL", refRange: "3.5 – 7.2", status: "normal" },
    ],
    recommendedTest: {
      id: "rec-kidneys",
      testName: "Renal Function Panel + Spot Urine ACR",
      scheduleHint: "Annual routine",
      prepNote: "Morning mid-stream urine sample; normal water intake.",
      suggestedLab: "Shasthyo Lab Express · 0.9 km",
    },
  },

  spine: {
    id: "spine",
    label: "Spine & Nerves",
    shortLabel: "Spine",
    system: "Spinal & Neural",
    systemTitle: "Central Spine & Nerves",
    issueBadgeText: "1 Posture note",
    issueBadgeTone: "warning",
    biomarker: "Serum Vitamin B12",
    value: "312",
    delta: "11%",
    trend: "down",
    unit: "pg/mL",
    date: "02.26",
    referenceRange: "300 – 900 pg/mL",
    status: "warning",
    note: "Vitamin B12 is low-normal (312 pg/mL) with intact nerve conduction (54 m/s) and mild lumbar paraspinal tension from desk posture.",
    verifiedLab: "Metro Neuro Institute Lab",
    orderingDoctor: "Dr. Rafiqul Karim (Neurology)",
    tabs: [
      {
        id: "ncv",
        label: "Nerve Velocity",
        unit: "m/s",
        min: 44,
        max: 64,
        defaultIndex: 3,
        points: [
          { time: "9:00", value: 53.5, displayValue: "53.5" },
          { time: "10:00", value: 54.0, displayValue: "54.0" },
          { time: "11:00", value: 54.2, displayValue: "54.2" },
          { time: "12:00", value: 54.4, displayValue: "54.4" },
          { time: "13:00", value: 53.9, displayValue: "53.9" },
          { time: "14:00", value: 54.1, displayValue: "54.1" },
          { time: "15:00", value: 54.5, displayValue: "54.5" },
        ],
      },
      {
        id: "b12",
        label: "Vitamin B12",
        unit: "pg/mL",
        min: 240,
        max: 520,
        defaultIndex: 3,
        points: [
          { time: "9:00", value: 320, displayValue: "320" },
          { time: "10:00", value: 316, displayValue: "316" },
          { time: "11:00", value: 315, displayValue: "315" },
          { time: "12:00", value: 312, displayValue: "312" },
          { time: "13:00", value: 314, displayValue: "314" },
          { time: "14:00", value: 318, displayValue: "318" },
          { time: "15:00", value: 322, displayValue: "322" },
        ],
      },
      {
        id: "homocysteine",
        label: "Homocysteine",
        unit: "µmol/L",
        min: 6,
        max: 16,
        defaultIndex: 3,
        points: [
          { time: "9:00", value: 10.4, displayValue: "10.4" },
          { time: "10:00", value: 10.6, displayValue: "10.6" },
          { time: "11:00", value: 10.5, displayValue: "10.5" },
          { time: "12:00", value: 10.8, displayValue: "10.8" },
          { time: "13:00", value: 10.7, displayValue: "10.7" },
          { time: "14:00", value: 10.5, displayValue: "10.5" },
          { time: "15:00", value: 10.3, displayValue: "10.3" },
        ],
      },
      {
        id: "emg-tone",
        label: "Paraspinal EMG",
        unit: "µV",
        min: 8,
        max: 36,
        defaultIndex: 3,
        points: [
          { time: "9:00", value: 14, displayValue: "14" },
          { time: "10:00", value: 18, displayValue: "18" },
          { time: "11:00", value: 21, displayValue: "21" },
          { time: "12:00", value: 24, displayValue: "24" },
          { time: "13:00", value: 22, displayValue: "22" },
          { time: "14:00", value: 17, displayValue: "17" },
          { time: "15:00", value: 15, displayValue: "15" },
        ],
      },
    ],
    weeklyMonitor: {
      title: "Postural Alignment Score",
      unit: "pts",
      min: 65,
      max: 98,
      defaultDayIndex: 2,
      days: [
        { day: "Sun", date: "26", value: 88, displayValue: "88", label: "Aligned" },
        { day: "Mon", date: "27", value: 81, displayValue: "81", label: "Desk" },
        { day: "Tue", date: "28", value: 74, displayValue: "74", label: "Strain" },
        { day: "Wed", date: "29", value: 83, displayValue: "83", label: "Mobility" },
        { day: "Thu", date: "30", value: 86, displayValue: "86", label: "Aligned" },
        { day: "Fri", date: "31", value: 89, displayValue: "89", label: "Strong" },
        { day: "Sat", date: "01", value: 92, displayValue: "92", label: "Optimal" },
      ],
    },
    conditions: {
      topChip: "Desk Posture Strain",
      systemCardLabel: "1 instance",
      systemCardTitleLines: ["Spinal &", "Peripheral"],
      featuredStatus: "Ergonomic",
      featuredTitleLines: ["Lumbar", "Paraspinal", "Myofascial"],
      featuredFullName: "Lumbar Paraspinal Myofascial Strain",
      bottomChips: ["B12 Low-Normal", "Reflexes 2+ Sym"],
      verticalChips: ["Radiculopathy (Neg)", "Disc Height Intact"],
    },
    waveform: {
      title: "Spinal Nerve Conduction",
      waveType: "emg",
      metricTop: "16 Sec",
      metricTopStatus: "normal",
      metricBottom: "54.4 m/s, Intact",
      metricBottomStatus: "normal",
    },
    labPanel: [
      { code: "VIT-B12", name: "Active Vitamin B12", value: "312", unit: "pg/mL", refRange: "300 – 900", status: "warning" },
      { code: "FOLATE", name: "Serum Folate", value: "11.8", unit: "ng/mL", refRange: "> 5.4", status: "normal" },
      { code: "HCY", name: "Plasma Homocysteine", value: "10.8", unit: "µmol/L", refRange: "5.0 – 15.0", status: "normal" },
      { code: "VIT-D", name: "25-OH Vitamin D", value: "36.4", unit: "ng/mL", refRange: "30 – 80", status: "normal" },
    ],
    recommendedTest: {
      id: "rec-spine",
      testName: "Methylmalonic Acid + Active B12 Re-evaluation",
      scheduleHint: "After 8-week B12 course",
      prepNote: "Morning blood draw before taking daily B-complex supplement.",
      suggestedLab: "Metro Neuro Institute · 3.6 km",
    },
  },

  arm: {
    id: "arm",
    label: "Arm Muscle",
    shortLabel: "Arm",
    system: "Upper Muscular",
    systemTitle: "Upper Musculoskeletal",
    issueBadgeText: "Optimal",
    issueBadgeTone: "normal",
    biomarker: "Creatine Kinase (CK)",
    value: "186",
    delta: "6%",
    trend: "down",
    unit: "U/L",
    date: "02.27",
    referenceRange: "39 – 308 U/L",
    status: "normal",
    note: "Total CK is trending downward cleanly post-training with strong bilateral grip force (48.5 kg) and zero myofascial strain markers.",
    verifiedLab: "Greenview Sports Lab",
    orderingDoctor: "Dr. Samira Chowdhury (Orthopedics)",
    tabs: [
      {
        id: "ck",
        label: "Creatine Kinase",
        unit: "U/L",
        min: 110,
        max: 280,
        defaultIndex: 3,
        points: [
          { time: "9:00", value: 210, displayValue: "210" },
          { time: "10:00", value: 198, displayValue: "198" },
          { time: "11:00", value: 192, displayValue: "192" },
          { time: "12:00", value: 186, displayValue: "186" },
          { time: "13:00", value: 182, displayValue: "182" },
          { time: "14:00", value: 179, displayValue: "179" },
          { time: "15:00", value: 175, displayValue: "175" },
        ],
      },
      {
        id: "grip",
        label: "Grip Force",
        unit: "kgf",
        min: 38,
        max: 56,
        defaultIndex: 3,
        points: [
          { time: "9:00", value: 46.2, displayValue: "46.2" },
          { time: "10:00", value: 47.8, displayValue: "47.8" },
          { time: "11:00", value: 48.1, displayValue: "48.1" },
          { time: "12:00", value: 48.5, displayValue: "48.5" },
          { time: "13:00", value: 49.0, displayValue: "49.0" },
          { time: "14:00", value: 48.4, displayValue: "48.4" },
          { time: "15:00", value: 48.7, displayValue: "48.7" },
        ],
      },
      {
        id: "myoglobin",
        label: "Myoglobin",
        unit: "ng/mL",
        min: 20,
        max: 75,
        defaultIndex: 3,
        points: [
          { time: "9:00", value: 44, displayValue: "44" },
          { time: "10:00", value: 42, displayValue: "42" },
          { time: "11:00", value: 41, displayValue: "41" },
          { time: "12:00", value: 39, displayValue: "39" },
          { time: "13:00", value: 38, displayValue: "38" },
          { time: "14:00", value: 38, displayValue: "38" },
          { time: "15:00", value: 37, displayValue: "37" },
        ],
      },
      {
        id: "vit-d",
        label: "Vitamin D",
        unit: "ng/mL",
        min: 24,
        max: 54,
        defaultIndex: 3,
        points: [
          { time: "9:00", value: 36, displayValue: "36" },
          { time: "10:00", value: 36, displayValue: "36" },
          { time: "11:00", value: 36.4, displayValue: "36.4" },
          { time: "12:00", value: 36.4, displayValue: "36.4" },
          { time: "13:00", value: 36.5, displayValue: "36.5" },
          { time: "14:00", value: 36.5, displayValue: "36.5" },
          { time: "15:00", value: 36.6, displayValue: "36.6" },
        ],
      },
    ],
    weeklyMonitor: {
      title: "Muscular Recovery Index",
      unit: "%",
      min: 68,
      max: 100,
      defaultDayIndex: 2,
      days: [
        { day: "Sun", date: "26", value: 92, displayValue: "92%", label: "Fresh" },
        { day: "Mon", date: "27", value: 84, displayValue: "84%", label: "Push Day" },
        { day: "Tue", date: "28", value: 78, displayValue: "78%", label: "DOMS" },
        { day: "Wed", date: "29", value: 88, displayValue: "88%", label: "Recovering" },
        { day: "Thu", date: "30", value: 94, displayValue: "94%", label: "Strong" },
        { day: "Fri", date: "31", value: 91, displayValue: "91%", label: "Pull Day" },
        { day: "Sat", date: "01", value: 95, displayValue: "95%", label: "Peak" },
      ],
    },
    conditions: {
      topChip: "Post-Load DOMS",
      systemCardLabel: "Optimal recovery",
      systemCardTitleLines: ["Upper", "Myofascial"],
      featuredStatus: "Conditioned",
      featuredTitleLines: ["Biceps &", "Brachial", "Recovery"],
      featuredFullName: "Biceps & Brachial Recovery",
      bottomChips: ["Grip Symmetry 98%", "LDH Normal"],
      verticalChips: ["Tendinopathy (Neg)", "Rotator Cuff Intact"],
    },
    waveform: {
      title: "Brachial Motor EMG",
      waveType: "emg",
      metricTop: "15 Sec",
      metricTopStatus: "normal",
      metricBottom: "48.5 kgf, Peak",
      metricBottomStatus: "normal",
    },
    labPanel: [
      { code: "CK-TOT", name: "Total Creatine Kinase", value: "186", unit: "U/L", refRange: "39 – 308", status: "normal" },
      { code: "LDH", name: "Lactate Dehydrogenase", value: "164", unit: "U/L", refRange: "120 – 246", status: "normal" },
      { code: "MYO", name: "Serum Myoglobin", value: "39", unit: "ng/mL", refRange: "25 – 72", status: "normal" },
      { code: "CA-SER", name: "Total Serum Calcium", value: "9.6", unit: "mg/dL", refRange: "8.6 – 10.2", status: "normal" },
    ],
    recommendedTest: {
      id: "rec-arm",
      testName: "Sports Recovery Panel (CK, Magnesium, 25-OH Vit D)",
      scheduleHint: "Quarterly check",
      prepNote: "Rest from heavy resistance training for 36 hours prior to blood test.",
      suggestedLab: "Greenview Ortho Clinic · 2.8 km",
    },
  },

  thigh: {
    id: "thigh",
    label: "Thigh & Femur",
    shortLabel: "Thigh",
    system: "Lower Muscular",
    systemTitle: "Lower Musculoskeletal",
    issueBadgeText: "Optimal",
    issueBadgeTone: "normal",
    biomarker: "Resting Blood Lactate",
    value: "2.1",
    delta: "9%",
    trend: "down",
    unit: "mmol/L",
    date: "02.26",
    referenceRange: "0.5 – 2.2 mmol/L",
    status: "normal",
    note: "Resting lactate clearance improved by 9% over two weeks, indicating strong mitochondrial aerobic conditioning in quadriceps and hamstrings.",
    verifiedLab: "Greenview Sports Lab",
    orderingDoctor: "Dr. Samira Chowdhury (Orthopedics)",
    tabs: [
      {
        id: "lactate",
        label: "Lactate",
        unit: "mmol/L",
        min: 0.8,
        max: 4.2,
        defaultIndex: 3,
        points: [
          { time: "9:00", value: 1.4, displayValue: "1.4" },
          { time: "10:00", value: 2.8, displayValue: "2.8" },
          { time: "11:00", value: 2.4, displayValue: "2.4" },
          { time: "12:00", value: 2.1, displayValue: "2.1" },
          { time: "13:00", value: 1.8, displayValue: "1.8" },
          { time: "14:00", value: 1.6, displayValue: "1.6" },
          { time: "15:00", value: 1.5, displayValue: "1.5" },
        ],
      },
      {
        id: "dexa",
        label: "Bone T-Score",
        unit: "SD",
        min: -1.0,
        max: 1.5,
        defaultIndex: 3,
        points: [
          { time: "9:00", value: 0.4, displayValue: "+0.4" },
          { time: "10:00", value: 0.4, displayValue: "+0.4" },
          { time: "11:00", value: 0.4, displayValue: "+0.4" },
          { time: "12:00", value: 0.4, displayValue: "+0.4" },
          { time: "13:00", value: 0.4, displayValue: "+0.4" },
          { time: "14:00", value: 0.4, displayValue: "+0.4" },
          { time: "15:00", value: 0.4, displayValue: "+0.4" },
        ],
      },
      {
        id: "vo2",
        label: "VO2 Peak",
        unit: "mL/kg/m",
        min: 36,
        max: 54,
        defaultIndex: 3,
        points: [
          { time: "9:00", value: 44.5, displayValue: "44.5" },
          { time: "10:00", value: 45.2, displayValue: "45.2" },
          { time: "11:00", value: 45.8, displayValue: "45.8" },
          { time: "12:00", value: 46.2, displayValue: "46.2" },
          { time: "13:00", value: 45.9, displayValue: "45.9" },
          { time: "14:00", value: 46.4, displayValue: "46.4" },
          { time: "15:00", value: 46.8, displayValue: "46.8" },
        ],
      },
      {
        id: "potassium",
        label: "Potassium",
        unit: "mmol/L",
        min: 3.4,
        max: 5.2,
        defaultIndex: 3,
        points: [
          { time: "9:00", value: 4.2, displayValue: "4.2" },
          { time: "10:00", value: 4.3, displayValue: "4.3" },
          { time: "11:00", value: 4.3, displayValue: "4.3" },
          { time: "12:00", value: 4.2, displayValue: "4.2" },
          { time: "13:00", value: 4.1, displayValue: "4.1" },
          { time: "14:00", value: 4.2, displayValue: "4.2" },
          { time: "15:00", value: 4.2, displayValue: "4.2" },
        ],
      },
    ],
    weeklyMonitor: {
      title: "Zone-2 Aerobic Output",
      unit: "watts",
      min: 165,
      max: 245,
      defaultDayIndex: 2,
      days: [
        { day: "Sun", date: "26", value: 195, displayValue: "195", label: "Endurance" },
        { day: "Mon", date: "27", value: 204, displayValue: "204", label: "Steady" },
        { day: "Tue", date: "28", value: 228, displayValue: "228", label: "Peak" },
        { day: "Wed", date: "29", value: 185, displayValue: "185", label: "Recovery" },
        { day: "Thu", date: "30", value: 212, displayValue: "212", label: "Tempo" },
        { day: "Fri", date: "31", value: 208, displayValue: "208", label: "Steady" },
        { day: "Sat", date: "01", value: 222, displayValue: "222", label: "Strong" },
      ],
    },
    conditions: {
      topChip: "Mild IT Band Tightness",
      systemCardLabel: "Optimal density",
      systemCardTitleLines: ["Femoral &", "Quadriceps"],
      featuredStatus: "Strong",
      featuredTitleLines: ["Aerobic", "Lactate", "Clearance"],
      featuredFullName: "Aerobic Lactate Clearance",
      bottomChips: ["DEXA T-Score +0.4", "K+ 4.2 mmol/L"],
      verticalChips: ["Venous Duplex Clear", "Hamstring Ratio 0.64"],
    },
    waveform: {
      title: "Quadriceps EMG Burst",
      waveType: "emg",
      metricTop: "18 Sec",
      metricTopStatus: "normal",
      metricBottom: "2.1 mmol/L, Clear",
      metricBottomStatus: "normal",
    },
    labPanel: [
      { code: "LACT", name: "Venous Blood Lactate", value: "2.1", unit: "mmol/L", refRange: "0.5 – 2.2", status: "normal" },
      { code: "K-SER", name: "Serum Potassium", value: "4.2", unit: "mmol/L", refRange: "3.5 – 5.1", status: "normal" },
      { code: "NA-SER", name: "Serum Sodium", value: "139", unit: "mmol/L", refRange: "136 – 145", status: "normal" },
      { code: "FERR", name: "Serum Ferritin", value: "88", unit: "ng/mL", refRange: "30 – 300", status: "normal" },
    ],
    recommendedTest: {
      id: "rec-thigh",
      testName: "Electrolyte & Iron Stores Panel (Ferritin, TIBC)",
      scheduleHint: "Routine · 6 months",
      prepNote: "Morning hydration permitted; no fasting required.",
      suggestedLab: "Shasthyo Lab Express · 0.9 km",
    },
  },

  knee: {
    id: "knee",
    label: "Knee Joint",
    shortLabel: "Knee",
    system: "Articular & Joint",
    systemTitle: "Articular & Joint Health",
    issueBadgeText: "1 Mild alert",
    issueBadgeTone: "warning",
    biomarker: "Synovial MMP-3",
    value: "64",
    delta: "14%",
    trend: "up",
    unit: "ng/mL",
    date: "02.25",
    referenceRange: "18 – 60 ng/mL",
    status: "warning",
    note: "Borderline matrix metalloproteinase-3 (64 ng/mL) indicates mild cartilage turnover after road running. Switch to cycling/swimming for 10 days.",
    verifiedLab: "Greenview Ortho Lab",
    orderingDoctor: "Dr. Samira Chowdhury (Orthopedics)",
    tabs: [
      {
        id: "mmp3",
        label: "Synovial MMP-3",
        unit: "ng/mL",
        min: 30,
        max: 85,
        defaultIndex: 3,
        points: [
          { time: "9:00", value: 58, displayValue: "58" },
          { time: "10:00", value: 60, displayValue: "60" },
          { time: "11:00", value: 62, displayValue: "62" },
          { time: "12:00", value: 64, displayValue: "64" },
          { time: "13:00", value: 65, displayValue: "65" },
          { time: "14:00", value: 63, displayValue: "63" },
          { time: "15:00", value: 61, displayValue: "61" },
        ],
      },
      {
        id: "esr",
        label: "ESR",
        unit: "mm/hr",
        min: 4,
        max: 28,
        defaultIndex: 3,
        points: [
          { time: "9:00", value: 14, displayValue: "14" },
          { time: "10:00", value: 15, displayValue: "15" },
          { time: "11:00", value: 15, displayValue: "15" },
          { time: "12:00", value: 16, displayValue: "16" },
          { time: "13:00", value: 16, displayValue: "16" },
          { time: "14:00", value: 15, displayValue: "15" },
          { time: "15:00", value: 14, displayValue: "14" },
        ],
      },
      {
        id: "rf",
        label: "RF Factor",
        unit: "IU/mL",
        min: 2,
        max: 20,
        defaultIndex: 3,
        points: [
          { time: "9:00", value: 7.2, displayValue: "7.2" },
          { time: "10:00", value: 7.4, displayValue: "7.4" },
          { time: "11:00", value: 7.4, displayValue: "7.4" },
          { time: "12:00", value: 7.5, displayValue: "7.5" },
          { time: "13:00", value: 7.4, displayValue: "7.4" },
          { time: "14:00", value: 7.3, displayValue: "7.3" },
          { time: "15:00", value: 7.2, displayValue: "7.2" },
        ],
      },
      {
        id: "rom",
        label: "Flexion ROM",
        unit: "deg",
        min: 115,
        max: 142,
        defaultIndex: 3,
        points: [
          { time: "9:00", value: 129, displayValue: "129°" },
          { time: "10:00", value: 131, displayValue: "131°" },
          { time: "11:00", value: 132, displayValue: "132°" },
          { time: "12:00", value: 132, displayValue: "132°" },
          { time: "13:00", value: 134, displayValue: "134°" },
          { time: "14:00", value: 135, displayValue: "135°" },
          { time: "15:00", value: 135, displayValue: "135°" },
        ],
      },
    ],
    weeklyMonitor: {
      title: "Joint Comfort & Mobility",
      unit: "deg",
      min: 118,
      max: 140,
      defaultDayIndex: 2,
      days: [
        { day: "Sun", date: "26", value: 135, displayValue: "135°", label: "Full" },
        { day: "Mon", date: "27", value: 130, displayValue: "130°", label: "10k Run" },
        { day: "Tue", date: "28", value: 126, displayValue: "126°", label: "Stiff" },
        { day: "Wed", date: "29", value: 131, displayValue: "131°", label: "Cycling" },
        { day: "Thu", date: "30", value: 133, displayValue: "133°", label: "Suppleness" },
        { day: "Fri", date: "31", value: 135, displayValue: "135°", label: "Good" },
        { day: "Sat", date: "01", value: 136, displayValue: "136°", label: "Optimal" },
      ],
    },
    conditions: {
      topChip: "Patellar Tracking",
      systemCardLabel: "1 instance",
      systemCardTitleLines: ["Synovial &", "Cartilage"],
      featuredStatus: "Low-Impact Rehab",
      featuredTitleLines: ["Patellofemoral", "Cartilage", "Strain"],
      featuredFullName: "Patellofemoral Cartilage Strain",
      bottomChips: ["Anti-CCP Negative", "RF < 14 IU/mL"],
      verticalChips: ["Meniscal Tear (Neg)", "ACL / PCL Intact"],
    },
    waveform: {
      title: "Articular Motion Trace",
      waveType: "motility",
      metricTop: "12 Sec",
      metricTopStatus: "warning",
      metricBottom: "132° ROM, Mild",
      metricBottomStatus: "warning",
    },
    labPanel: [
      { code: "MMP-3", name: "Matrix Metalloproteinase-3", value: "64", unit: "ng/mL", refRange: "18 – 60", status: "warning" },
      { code: "ESR", name: "Erythrocyte Sedimentation", value: "16", unit: "mm/hr", refRange: "0 – 15", status: "warning" },
      { code: "RF", name: "Rheumatoid Factor", value: "7.5", unit: "IU/mL", refRange: "< 14.0", status: "normal" },
      { code: "ACCP", name: "Anti-CCP Antibodies", value: "4.1", unit: "U/mL", refRange: "< 20.0", status: "normal" },
    ],
    recommendedTest: {
      id: "rec-knee",
      testName: "Musculoskeletal Ultrasound + Repeat MMP-3 & ESR",
      scheduleHint: "Recheck in 14 days",
      prepNote: "Avoid high-impact running 48 hours before synovial evaluation.",
      suggestedLab: "Greenview Ortho Clinic · 2.8 km",
    },
  },
};

export const DOCTORS: readonly DoctorProfile[] = [
  {
    id: "doc-1",
    name: "Dr. Nafisa Rahman",
    specialty: "Interventional Cardiology",
    hospital: "Square Heart Centre",
    distanceKm: 1.4,
    rating: 4.9,
    reviews: 214,
    nextSlot: "Today, 4:30 PM",
    availableToday: true,
    initials: "NR",
    accentBg: "bg-[#9D7BFF]",
  },
  {
    id: "doc-2",
    name: "Dr. Tariqul Islam",
    specialty: "Internal Medicine & Hepatology",
    hospital: "Shasthyo Medical Hub",
    distanceKm: 2.1,
    rating: 4.8,
    reviews: 168,
    nextSlot: "Tomorrow, 10:00 AM",
    availableToday: false,
    initials: "TI",
    accentBg: "bg-[#141519]",
  },
  {
    id: "doc-3",
    name: "Dr. Samira Chowdhury",
    specialty: "Orthopedics & Sports Med",
    hospital: "Greenview Clinic",
    distanceKm: 2.8,
    rating: 4.7,
    reviews: 139,
    nextSlot: "Today, 6:15 PM",
    availableToday: true,
    initials: "SC",
    accentBg: "bg-[#8B5CF6]",
  },
  {
    id: "doc-4",
    name: "Dr. Rafiqul Karim",
    specialty: "Neurology & Spine",
    hospital: "Metro Neuro Institute",
    distanceKm: 3.6,
    rating: 4.9,
    reviews: 182,
    nextSlot: "Thu, 11:30 AM",
    availableToday: false,
    initials: "RK",
    accentBg: "bg-[#6366F1]",
  },
];

export const HEALTH_PLAN: readonly HealthPlanItem[] = [
  {
    id: "plan-1",
    title: "Repeat hs-CRP & Lipid Panel",
    category: "Lab",
    schedule: "Scheduled · Mar 08",
    progress: 65,
    status: "Due soon",
    note: "Fast for 10 hours prior to blood draw to track inflammation trend.",
    organId: "heart",
  },
  {
    id: "plan-2",
    title: "Cardiology Follow-up Review",
    category: "Follow-up",
    schedule: "Dr. Nafisa Rahman · Mar 10",
    progress: 40,
    status: "On track",
    note: "Review resting ECG strip, ambulatory BP log, and CRP results.",
    organId: "heart",
  },
  {
    id: "plan-3",
    title: "Zone 2 Aerobic Recovery Walk",
    category: "Lifestyle",
    schedule: "Daily · 35 min",
    progress: 82,
    status: "On track",
    note: "Maintain heart rate under 128 bpm to support vascular recovery.",
    organId: "lungs",
  },
  {
    id: "plan-4",
    title: "Omega-3, Active B12 & Vitamin D3 Protocol",
    category: "Medication",
    schedule: "Morning with meal",
    progress: 100,
    status: "Completed",
    note: "Logged 7 consecutive days via ShasthyoArchive daily check-in.",
    organId: "spine",
  },
];

export const MESSAGES: readonly MessageThread[] = [
  {
    id: "msg-1",
    sender: "Dr. Nafisa Rahman",
    role: "Cardiology",
    preview:
      "I reviewed your 03.01 CRP panel. Let's schedule a repeat hs-CRP next week alongside your ECG strip.",
    timestamp: "10:24 AM",
    unread: true,
    initials: "NR",
  },
  {
    id: "msg-2",
    sender: "Shasthyo Diagnostics",
    role: "Lab Portal",
    preview:
      "Your multi-system blood panel PDF is verified and securely archived under Health ID SA-8842-1904.",
    timestamp: "Yesterday",
    unread: true,
    initials: "SD",
  },
  {
    id: "msg-3",
    sender: "Dr. Samira Chowdhury",
    role: "Orthopedics",
    preview:
      "Synovial MMP-3 looks borderline. Switch to low-impact cycling for the next 10 days.",
    timestamp: "Mar 01",
    unread: false,
    initials: "SC",
  },
];

export const NEARBY_FACILITIES: readonly NearbyFacility[] = [
  {
    id: "fac-1",
    name: "Square Heart Centre",
    type: "Hospital",
    distanceKm: 1.4,
    openNow: true,
    waitMinutes: 15,
    address: "West Panthapath, Dhaka",
  },
  {
    id: "fac-2",
    name: "Shasthyo Lab Express",
    type: "Diagnostic",
    distanceKm: 0.9,
    openNow: true,
    waitMinutes: 8,
    address: "Road 27, Dhanmondi",
  },
  {
    id: "fac-3",
    name: "Pulse Care Pharmacy",
    type: "Pharmacy",
    distanceKm: 0.5,
    openNow: true,
    waitMinutes: 3,
    address: "Mirpur Road, Dhanmondi",
  },
  {
    id: "fac-4",
    name: "Greenview Ortho Clinic",
    type: "Clinic",
    distanceKm: 2.8,
    openNow: false,
    waitMinutes: 25,
    address: "Satmasjid Road, Dhaka",
  },
];
