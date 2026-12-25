import { PrismaClient, Role, UserStatus, InquiryStatus } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('Password123!', 10);

  // 1. Seed Demo Users (idempotent upserts)
  const patient = await prisma.user.upsert({
    where: { email: 'patient@shasthyo.com' },
    update: {
      name: 'Sabbir Siam',
      role: Role.PATIENT,
      healthId: 'SA-8842-1904',
      status: UserStatus.ACTIVE,
      bloodType: 'O+',
      heightCm: 176,
      weightKg: 72,
      allergies: 'Penicillin, Dust Mites',
      chronicConditions: 'Mild Borderline Hypertension',
      medicalHistory: 'Appendectomy (2018), Annual Lipid Monitoring',
      emergencyContact: 'Minato Uumaki (+880 1711-000111)',
      location: 'Dhanmondi, Dhaka',
      phone: '+880 1712-345678',
    },
    create: {
      email: 'patient@shasthyo.com',
      passwordHash,
      name: 'Sabbir Siam',
      role: Role.PATIENT,
      healthId: 'SA-8842-1904',
      status: UserStatus.ACTIVE,
      bloodType: 'O+',
      heightCm: 176,
      weightKg: 72,
      allergies: 'Penicillin, Dust Mites',
      chronicConditions: 'Mild Borderline Hypertension',
      medicalHistory: 'Appendectomy (2018), Annual Lipid Monitoring',
      emergencyContact: 'Minato Uumaki (+880 1711-000111)',
      location: 'Dhanmondi, Dhaka',
      phone: '+880 1712-345678',
    },
  });

  const doctorUser = await prisma.user.upsert({
    where: { email: 'doctor@shasthyo.com' },
    update: {
      name: 'Dr. Nafisa Rahman',
      role: Role.DOCTOR,
      healthId: 'SA-DOC-1001',
      status: UserStatus.ACTIVE,
      location: 'Gulshan, Dhaka',
      phone: '+880 1819-223344',
    },
    create: {
      email: 'doctor@shasthyo.com',
      passwordHash,
      name: 'Dr. Nafisa Rahman',
      role: Role.DOCTOR,
      healthId: 'SA-DOC-1001',
      status: UserStatus.ACTIVE,
      location: 'Gulshan, Dhaka',
      phone: '+880 1819-223344',
    },
  });

  await prisma.user.upsert({
    where: { email: 'pharmacy@shasthyo.com' },
    update: {
      name: 'Shasthyo Lab & Pulse Care',
      role: Role.PHARMACY,
      healthId: 'SA-PHM-2001',
      status: UserStatus.ACTIVE,
      location: 'Banani, Dhaka',
      phone: '+880 1911-556677',
    },
    create: {
      email: 'pharmacy@shasthyo.com',
      passwordHash,
      name: 'Shasthyo Lab & Pulse Care',
      role: Role.PHARMACY,
      healthId: 'SA-PHM-2001',
      status: UserStatus.ACTIVE,
      location: 'Banani, Dhaka',
      phone: '+880 1911-556677',
    },
  });

  await prisma.user.upsert({
    where: { email: 'admin@shasthyo.com' },
    update: {
      name: 'System Administrator',
      role: Role.ADMIN,
      healthId: 'SA-ADM-0001',
      status: UserStatus.ACTIVE,
      location: 'Dhaka HQ',
      phone: '+880 1700-000000',
    },
    create: {
      email: 'admin@shasthyo.com',
      passwordHash,
      name: 'System Administrator',
      role: Role.ADMIN,
      healthId: 'SA-ADM-0001',
      status: UserStatus.ACTIVE,
      location: 'Dhaka HQ',
      phone: '+880 1700-000000',
    },
  });

  // 2. Seed Doctors
  const doctors = [
    {
      id: 'doc-nafisa-rahman',
      userId: doctorUser.id,
      name: 'Dr. Nafisa Rahman',
      specialty: 'Cardiology & Preventive Medicine',
      qualification: 'MBBS, FCPS (Cardiology), FACC',
      experience: '12 years',
      hospital: 'United Hospital Dhaka',
      chamberAddress: 'Plot 15, Road 71, Gulshan-2, Dhaka 1212',
      hours: 'Sat–Thu: 5:00 PM – 9:30 PM',
      phone: '+880 1819-223344',
      lat: 23.8042,
      lng: 90.4158,
      verified: true,
      suspended: false,
      rating: 4.9,
      reviews: 184,
    },
    {
      id: 'doc-tariq-mahmud',
      userId: null,
      name: 'Dr. Tariq Mahmud',
      specialty: 'Endocrinology & Metabolism',
      qualification: 'MBBS, MD (Endocrinology)',
      experience: '9 years',
      hospital: 'Square Hospital',
      chamberAddress: '18/F Bir Uttam Qazi Nuruzzaman Sarak, Panthapath, Dhaka',
      hours: 'Sun–Thu: 4:00 PM – 8:30 PM',
      phone: '+880 1711-889900',
      lat: 23.7529,
      lng: 90.3816,
      verified: true,
      suspended: false,
      rating: 4.8,
      reviews: 132,
    },
    {
      id: 'doc-farhana-kabir',
      userId: null,
      name: 'Dr. Farhana Kabir',
      specialty: 'Nephrology & Internal Medicine',
      qualification: 'MBBS, FCPS (Medicine), MD (Nephrology)',
      experience: '11 years',
      hospital: 'Evercare Hospital Dhaka',
      chamberAddress: 'Plot 81, Block E, Bashundhara R/A, Dhaka 1229',
      hours: 'Sat–Wed: 3:30 PM – 7:30 PM',
      phone: '+880 1612-445566',
      lat: 23.8103,
      lng: 90.4314,
      verified: false,
      suspended: false,
      rating: 4.7,
      reviews: 96,
    },
  ];

  for (const doc of doctors) {
    await prisma.doctorProfile.upsert({
      where: { id: doc.id },
      update: doc,
      create: doc,
    });
  }

  // 3. Seed Facilities
  const facilities = [
    {
      id: 'fac-united-hospital',
      name: 'United Hospital Dhaka',
      type: 'Hospital',
      address: 'Plot 15, Road 71, Gulshan-2, Dhaka 1212',
      hours: '24/7 Emergency & OPD',
      phone: '+880 2-8836000',
      lat: 23.8042,
      lng: 90.4158,
      openNow: true,
      waitMinutes: 18,
      verified: true,
      suspended: false,
    },
    {
      id: 'fac-shasthyo-lab',
      name: 'Shasthyo Lab & Pulse Care',
      type: 'Pharmacy',
      address: 'House 24, Road 11, Banani, Dhaka 1213',
      hours: '7:00 AM – 11:30 PM',
      phone: '+880 1911-556677',
      lat: 23.7937,
      lng: 90.4066,
      openNow: true,
      waitMinutes: 8,
      verified: true,
      suspended: false,
    },
    {
      id: 'fac-popular-diagnostic',
      name: 'Popular Diagnostic Centre (Dhanmondi)',
      type: 'Diagnostic',
      address: 'House 16, Road 2, Dhanmondi, Dhaka 1205',
      hours: '6:30 AM – 11:00 PM',
      phone: '+880 9613-787801',
      lat: 23.7396,
      lng: 90.3822,
      openNow: true,
      waitMinutes: 25,
      verified: true,
      suspended: false,
    },
    {
      id: 'fac-dhaka-pulse-clinic',
      name: 'Dhaka Pulse Community Clinic',
      type: 'Clinic',
      address: 'Road 9/A, Dhanmondi, Dhaka 1209',
      hours: '9:00 AM – 9:00 PM',
      phone: '+880 1755-224466',
      lat: 23.7461,
      lng: 90.3742,
      openNow: true,
      waitMinutes: 12,
      verified: false,
      suspended: false,
    },
  ];

  for (const fac of facilities) {
    await prisma.facility.upsert({
      where: { id: fac.id },
      update: fac,
      create: fac,
    });
  }

  // 4. Seed Organ Metrics for Sabbir Siam
  const organMetrics = [
    {
      id: 'metric-heart-hr',
      userId: patient.id,
      organId: 'heart',
      biomarker: 'Resting Heart Rate',
      value: '68',
      unit: 'bpm',
      delta: '-3 bpm',
      trend: 'down',
      status: 'optimal',
      note: 'Steady aerobic recovery over 14 days',
    },
    {
      id: 'metric-heart-bp',
      userId: patient.id,
      organId: 'heart',
      biomarker: 'Blood Pressure (Sys/Dia)',
      value: '126/82',
      unit: 'mmHg',
      delta: '+4 mmHg',
      trend: 'up',
      status: 'watch',
      note: 'Slightly elevated evening reading; monitor sodium intake',
    },
    {
      id: 'metric-liver-alt',
      userId: patient.id,
      organId: 'liver',
      biomarker: 'ALT (SGPT)',
      value: '26',
      unit: 'U/L',
      delta: '-2 U/L',
      trend: 'down',
      status: 'optimal',
      note: 'Within normal hepatic range',
    },
    {
      id: 'metric-kidney-egfr',
      userId: patient.id,
      organId: 'kidneys',
      biomarker: 'eGFR',
      value: '104',
      unit: 'mL/min/1.73m²',
      delta: '0',
      trend: 'stable',
      status: 'optimal',
      note: 'Healthy renal filtration rate',
    },
    {
      id: 'metric-lungs-spo2',
      userId: patient.id,
      organId: 'lungs',
      biomarker: 'SpO2 Saturation',
      value: '98',
      unit: '%',
      delta: '+1%',
      trend: 'up',
      status: 'optimal',
      note: 'Clear nocturnal oxygenation',
    },
    {
      id: 'metric-brain-sleep',
      userId: patient.id,
      organId: 'brain',
      biomarker: 'Deep Sleep Recovery',
      value: '7.4',
      unit: 'hrs',
      delta: '+0.4 hrs',
      trend: 'up',
      status: 'optimal',
      note: 'Improved circadian consistency',
    },
  ];

  for (const m of organMetrics) {
    await prisma.organMetric.upsert({
      where: { id: m.id },
      update: m,
      create: m,
    });
  }

  // 5. Seed Test Plan Items for Sabbir Siam
  const testPlans = [
    {
      id: 'plan-lipid-panel',
      userId: patient.id,
      title: 'Fasting Lipid Profile & ApoB',
      category: 'Cardiovascular',
      schedule: 'Every 6 months',
      progress: 100,
      status: 'completed',
      note: 'Completed at Shasthyo Lab & Pulse Care',
      organId: 'heart',
    },
    {
      id: 'plan-hba1c',
      userId: patient.id,
      title: 'HbA1c & Fasting Glucose',
      category: 'Metabolic',
      schedule: 'Quarterly',
      progress: 65,
      status: 'in_progress',
      note: 'Sample collection booked for Friday 8:00 AM',
      organId: 'liver',
    },
    {
      id: 'plan-renal-panel',
      userId: patient.id,
      title: 'Comprehensive Renal & Electrolyte Panel',
      category: 'Renal',
      schedule: 'Annual',
      progress: 20,
      status: 'scheduled',
      note: 'Ordered by Dr. Nafisa Rahman',
      organId: 'kidneys',
    },
  ];

  for (const plan of testPlans) {
    await prisma.testPlanItem.upsert({
      where: { id: plan.id },
      update: plan,
      create: plan,
    });
  }

  // 6. Seed Medicine Inquiries
  const inquiries = [
    {
      id: 'inq-1',
      patientName: 'Sabbir Siam',
      medicineName: 'Atorvastatin 20mg (30 tabs)',
      pharmacyName: 'Shasthyo Lab & Pulse Care',
      status: InquiryStatus.IN_STOCK,
    },
    {
      id: 'inq-2',
      patientName: 'Sabbir Siam',
      medicineName: 'Losartan Potassium 50mg',
      pharmacyName: 'Shasthyo Lab & Pulse Care',
      status: InquiryStatus.PENDING,
    },
    {
      id: 'inq-3',
      patientName: 'Ayesha Siddiqua',
      medicineName: 'Metformin XR 500mg',
      pharmacyName: 'Shasthyo Lab & Pulse Care',
      status: InquiryStatus.OUT_OF_STOCK,
    },
  ];

  for (const inq of inquiries) {
    await prisma.medicineInquiry.upsert({
      where: { id: inq.id },
      update: inq,
      create: inq,
    });
  }

  // 7. Seed Initial Audit Logs
  const auditLogs = [
    {
      id: 'audit-seed-1',
      actorEmail: 'admin@shasthyo.com',
      actorRole: 'ADMIN',
      action: 'VERIFY_DOCTOR',
      target: 'Dr. Nafisa Rahman (United Hospital Dhaka)',
    },
    {
      id: 'audit-seed-2',
      actorEmail: 'pharmacy@shasthyo.com',
      actorRole: 'PHARMACY',
      action: 'UPLOAD_BIOMARKER_REPORT',
      target: 'SA-8842-1904 (ALT SGPT: 26 U/L)',
    },
    {
      id: 'audit-seed-3',
      actorEmail: 'doctor@shasthyo.com',
      actorRole: 'DOCTOR',
      action: 'ORDER_TEST_PLAN',
      target: 'SA-8842-1904 (Comprehensive Renal & Electrolyte Panel)',
    },
  ];

  for (const log of auditLogs) {
    await prisma.auditLog.upsert({
      where: { id: log.id },
      update: log,
      create: log,
    });
  }

  // 8. Seed Doctor Appointments (Kanban & Calendar)
  const appointments = [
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
      healthId: 'SA-8842-1904',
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
      healthId: 'SA-8842-1904',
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

  for (const apt of appointments) {
    await prisma.appointment.upsert({
      where: { id: apt.id },
      update: apt,
      create: apt,
    });
  }

  // 9. Seed Pharmacy Medicine Stock
  const medicines = [
    {
      id: 'med-1',
      name: 'Atorvastatin 20mg',
      category: 'Cardiovascular',
      stock: 140,
      priceBdt: 180,
      status: 'In Stock',
    },
    {
      id: 'med-2',
      name: 'Omega-3 EPA/DHA 1000mg',
      category: 'Supplement',
      stock: 85,
      priceBdt: 420,
      status: 'In Stock',
    },
    {
      id: 'med-3',
      name: 'Vitamin D3 2000 IU',
      category: 'Vitamin',
      stock: 210,
      priceBdt: 150,
      status: 'In Stock',
    },
    {
      id: 'med-4',
      name: 'Methylcobalamin (B12) 500mcg',
      category: 'Neurology',
      stock: 18,
      priceBdt: 240,
      status: 'Low Stock',
    },
  ];

  for (const med of medicines) {
    await prisma.medicineItem.upsert({
      where: { id: med.id },
      update: med,
      create: med,
    });
  }

  // 10. Seed Specialist Categories
  const specialties = [
    {
      id: 'spec-1',
      name: 'Interventional Cardiology',
      description: 'Coronary angiography, stenting, and acute cardiac care',
    },
    {
      id: 'spec-2',
      name: 'Internal Medicine',
      description: 'Comprehensive adult diagnostics and chronic disease management',
    },
    {
      id: 'spec-3',
      name: 'Orthopedics & Sports Med',
      description: 'Joint, spine, ligament, and musculoskeletal rehabilitation',
    },
    {
      id: 'spec-4',
      name: 'Neurology & Spine',
      description: 'Stroke, migraine, neuropathy, and central nervous system care',
    },
    {
      id: 'spec-5',
      name: 'Gastroenterology',
      description: 'Hepatology, endoscopy, and digestive biomarker management',
    },
  ];

  for (const spec of specialties) {
    await prisma.specialtyCategory.upsert({
      where: { id: spec.id },
      update: spec,
      create: spec,
    });
  }

  // 11. Seed Location Areas
  const locations = [
    {
      id: 'loc-1',
      city: 'Dhaka',
      district: 'Dhaka Metro',
      area: 'Dhanmondi',
      lat: 23.7461,
      lng: 90.3742,
    },
    {
      id: 'loc-2',
      city: 'Dhaka',
      district: 'Dhaka Metro',
      area: 'Panthapath',
      lat: 23.7525,
      lng: 90.3865,
    },
    {
      id: 'loc-3',
      city: 'Dhaka',
      district: 'Dhaka North',
      area: 'Gulshan 2',
      lat: 23.7925,
      lng: 90.4078,
    },
    {
      id: 'loc-4',
      city: 'Dhaka',
      district: 'Dhaka North',
      area: 'Uttara Sector 7',
      lat: 23.8689,
      lng: 90.3997,
    },
  ];

  for (const loc of locations) {
    await prisma.locationArea.upsert({
      where: { id: loc.id },
      update: loc,
      create: loc,
    });
  }

  console.log('Seed completed successfully.');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
