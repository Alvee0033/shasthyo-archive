'use client';

import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  Building2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Crosshair,
  ExternalLink,
  FlaskConical,
  MapPin,
  Navigation,
  Phone,
  Pill,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  Stethoscope,
  X,
} from 'lucide-react';
import {
  DOCTORS,
  NEARBY_FACILITIES,
  type DoctorProfile,
  type NearbyFacility,
} from '@/data/mockHealthData';

interface LocationPreset {
  id: string;
  label: string;
  lat: number;
  lng: number;
}

const LOCATION_PRESETS: readonly LocationPreset[] = [
  { id: 'dhanmondi', label: 'Dhanmondi, Dhaka', lat: 23.7461, lng: 90.3742 },
  { id: 'panthapath', label: 'Panthapath, Dhaka', lat: 23.7525, lng: 90.3865 },
  { id: 'gulshan', label: 'Gulshan 2, Dhaka', lat: 23.7925, lng: 90.4078 },
  { id: 'banani', label: 'Banani, Dhaka', lat: 23.7937, lng: 90.4066 },
  { id: 'uttara', label: 'Uttara Sec 7, Dhaka', lat: 23.8689, lng: 90.3997 },
];

type DirectoryEntry =
  | {
      kind: 'doctor';
      id: string;
      name: string;
      subtitle: string;
      meta: string;
      hospital: string;
      address: string;
      hours: string;
      phone: string;
      distanceKm: number;
      rating: number;
      reviews: number;
      availableNow: boolean;
      initials: string;
      accentBg: string;
      lat: number;
      lng: number;
      rawDoctor: EnrichedDoctor;
    }
  | {
      kind: 'facility';
      id: string;
      name: string;
      subtitle: NearbyFacility['type'];
      meta: string;
      hospital: string;
      address: string;
      hours: string;
      phone: string;
      distanceKm: number;
      rating: number;
      reviews: number;
      availableNow: boolean;
      initials: string;
      accentBg: string;
      lat: number;
      lng: number;
    };

interface EnrichedDoctor extends DoctorProfile {
  qualification: string;
  experience: string;
  chamberAddress: string;
  hours: string;
  phone: string;
  lat: number;
  lng: number;
}

const ENRICHED_DOCTORS: readonly EnrichedDoctor[] = [
  {
    ...DOCTORS[0],
    qualification: 'MBBS, MD, FACC',
    experience: '14 yrs',
    chamberAddress: '18/F Panthapath, Dhaka',
    hours: '4:00 PM – 9:00 PM',
    phone: '+880 1711-220190',
    lat: 23.7528,
    lng: 90.3816,
  },
  {
    ...DOCTORS[1],
    qualification: 'MBBS, FCPS, FACP',
    experience: '11 yrs',
    chamberAddress: 'Road 27, Dhanmondi',
    hours: '10:00 AM – 2:00 PM',
    phone: '+880 1711-334912',
    lat: 23.7506,
    lng: 90.3728,
  },
  {
    ...DOCTORS[2],
    qualification: 'MBBS, MS (Ortho)',
    experience: '9 yrs',
    chamberAddress: 'Satmasjid Rd, Dhanmondi',
    hours: '5:30 PM – 9:30 PM',
    phone: '+880 1711-558210',
    lat: 23.7418,
    lng: 90.3712,
  },
  {
    ...DOCTORS[3],
    qualification: 'MBBS, MD (Neuro)',
    experience: '16 yrs',
    chamberAddress: 'Green Rd, Panthapath',
    hours: '11:00 AM – 4:00 PM',
    phone: '+880 1711-889043',
    lat: 23.7495,
    lng: 90.3862,
  },
  {
    id: 'doc-5',
    name: 'Dr. Farhana Yasmin',
    specialty: 'Gastroenterology',
    hospital: 'Labaid Specialized',
    distanceKm: 1.8,
    rating: 4.8,
    reviews: 156,
    nextSlot: 'Today, 5:00 PM',
    availableToday: true,
    initials: 'FY',
    accentBg: 'bg-[#0EA5E9]',
    qualification: 'MBBS, MD (Gastro)',
    experience: '10 yrs',
    chamberAddress: 'Road 4, Dhanmondi',
    hours: '5:00 PM – 9:00 PM',
    phone: '+880 1711-662011',
    lat: 23.7438,
    lng: 90.3812,
  },
  {
    id: 'doc-6',
    name: 'Dr. Mahmudul Hasan',
    specialty: 'Pulmonology',
    hospital: 'Ibn Sina Medical',
    distanceKm: 2.3,
    rating: 4.7,
    reviews: 112,
    nextSlot: 'Tomorrow, 11:00 AM',
    availableToday: false,
    initials: 'MH',
    accentBg: 'bg-[#10B981]',
    qualification: 'MBBS, DTCD, MD',
    experience: '13 yrs',
    chamberAddress: 'Road 9/A, Dhanmondi',
    hours: '11:00 AM – 3:00 PM',
    phone: '+880 1711-773309',
    lat: 23.7475,
    lng: 90.3711,
  },
];

const ENRICHED_FACILITIES = [
  {
    ...NEARBY_FACILITIES[0],
    lat: 23.7528,
    lng: 90.3816,
    hours: 'Open 24 Hours',
    phone: '+880 2-8144400',
    rating: 4.8,
    reviews: 410,
  },
  {
    ...NEARBY_FACILITIES[1],
    lat: 23.7504,
    lng: 90.3735,
    hours: '7:00 AM – 11:00 PM',
    phone: '+880 1711-009911',
    rating: 4.9,
    reviews: 195,
  },
  {
    ...NEARBY_FACILITIES[2],
    lat: 23.7448,
    lng: 90.3762,
    hours: '8:00 AM – 12:00 AM',
    phone: '+880 1711-004422',
    rating: 4.7,
    reviews: 88,
  },
  {
    ...NEARBY_FACILITIES[3],
    lat: 23.7418,
    lng: 90.3712,
    hours: '9:00 AM – 8:00 PM',
    phone: '+880 1711-558210',
    rating: 4.6,
    reviews: 64,
  },
] as const;

type CategoryMode = 'All' | 'Doctors' | 'Hospital' | 'Diagnostic' | 'Pharmacy' | 'Clinic';

const CATEGORY_TABS: readonly {
  id: CategoryMode;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'All', label: 'All', icon: SlidersHorizontal },
  { id: 'Doctors', label: 'Doctors', icon: Stethoscope },
  { id: 'Hospital', label: 'Hospitals', icon: Building2 },
  { id: 'Diagnostic', label: 'Diagnostics', icon: FlaskConical },
  { id: 'Pharmacy', label: 'Pharmacies', icon: Pill },
];

const ITEMS_PER_PAGE = 4;

export function DoctorsView() {
  const [selectedLoc, setSelectedLoc] = useState<LocationPreset>(LOCATION_PRESETS[0]);
  const [liveCoords, setLiveCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locLoading, setLocLoading] = useState(false);
  const [radiusKm, setRadiusKm] = useState<number>(5);
  const [category, setCategory] = useState<CategoryMode>('All');
  const [specialtyFilter, setSpecialtyFilter] = useState<string>('All');
  const [openOnly, setOpenOnly] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({ 'doc-1': true });
  const [activePin, setActivePin] = useState<{
    id: string;
    name: string;
    subtitle: string;
    lat: number;
    lng: number;
  }>({
    id: ENRICHED_DOCTORS[0].id,
    name: ENRICHED_DOCTORS[0].name,
    subtitle: `${ENRICHED_DOCTORS[0].hospital} · ${ENRICHED_DOCTORS[0].distanceKm} km`,
    lat: ENRICHED_DOCTORS[0].lat,
    lng: ENRICHED_DOCTORS[0].lng,
  });
  const [selectedDoctor, setSelectedDoctor] = useState<EnrichedDoctor | null>(null);
  const [bookedDocIds, setBookedDocIds] = useState<Record<string, boolean>>({});
  const [medicineQuery, setMedicineQuery] = useState('');
  const [stockChecked, setStockChecked] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState<'list' | 'map'>('list');

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) return;
    setLocLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setLiveCoords(coords);
        setSelectedLoc({
          id: 'gps',
          label: `Live GPS (${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)})`,
          lat: coords.lat,
          lng: coords.lng,
        });
        setActivePin({
          id: 'gps',
          name: 'Your Live Location',
          subtitle: 'Current GPS Position',
          lat: coords.lat,
          lng: coords.lng,
        });
        setLocLoading(false);
      },
      () => setLocLoading(false),
      { enableHighAccuracy: true, timeout: 6000 }
    );
  };

  const entries = useMemo<DirectoryEntry[]>(() => {
    const docItems: DirectoryEntry[] =
      category === 'All' || category === 'Doctors'
        ? ENRICHED_DOCTORS.filter((d) => {
            if (d.distanceKm > radiusKm) return false;
            if (openOnly && !d.availableToday) return false;
            if (
              specialtyFilter !== 'All' &&
              !d.specialty.toLowerCase().includes(specialtyFilter.toLowerCase())
            ) {
              return false;
            }
            if (
              searchQuery.trim() &&
              !`${d.name} ${d.specialty} ${d.hospital} ${d.chamberAddress}`
                .toLowerCase()
                .includes(searchQuery.toLowerCase())
            ) {
              return false;
            }
            return true;
          }).map((d) => ({
            kind: 'doctor',
            id: d.id,
            name: d.name,
            subtitle: d.specialty,
            meta: `${d.qualification} · ${d.experience}`,
            hospital: d.hospital,
            address: d.chamberAddress,
            hours: d.hours,
            phone: d.phone,
            distanceKm: d.distanceKm,
            rating: d.rating,
            reviews: d.reviews,
            availableNow: d.availableToday,
            initials: d.initials,
            accentBg: d.accentBg,
            lat: d.lat,
            lng: d.lng,
            rawDoctor: d,
          }))
        : [];

    const facItems: DirectoryEntry[] =
      category !== 'Doctors'
        ? ENRICHED_FACILITIES.filter((f) => {
            if (category !== 'All' && f.type !== category) return false;
            if (f.distanceKm > radiusKm) return false;
            if (openOnly && !f.openNow) return false;
            if (
              searchQuery.trim() &&
              !`${f.name} ${f.type} ${f.address}`
                .toLowerCase()
                .includes(searchQuery.toLowerCase())
            ) {
              return false;
            }
            return true;
          }).map((f) => ({
            kind: 'facility',
            id: f.id,
            name: f.name,
            subtitle: f.type,
            meta: `${f.waitMinutes}m avg wait`,
            hospital: f.address,
            address: f.address,
            hours: f.hours,
            phone: f.phone,
            distanceKm: f.distanceKm,
            rating: f.rating,
            reviews: f.reviews,
            availableNow: f.openNow,
            initials: f.type.slice(0, 2).toUpperCase(),
            accentBg: f.type === 'Pharmacy' ? 'bg-[#10B981]' : 'bg-[#141519]',
            lat: f.lat,
            lng: f.lng,
          }))
        : [];

    return [...docItems, ...facItems];
  }, [category, radiusKm, openOnly, specialtyFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(entries.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const pagedEntries = entries.slice((safePage - 1) * ITEMS_PER_PAGE, safePage * ITEMS_PER_PAGE);

  const delta = radiusKm <= 1 ? 0.008 : radiusKm <= 3 ? 0.015 : radiusKm <= 5 ? 0.025 : 0.045;
  const osmEmbedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${(
    activePin.lng - delta
  ).toFixed(5)},${(activePin.lat - delta).toFixed(5)},${(activePin.lng + delta).toFixed(
    5
  )},${(activePin.lat + delta).toFixed(5)}&layer=mapnik&marker=${activePin.lat.toFixed(
    5
  )},${activePin.lng.toFixed(5)}`;

  const osmDirectionsUrl = `https://www.openstreetmap.org/directions?from=${
    liveCoords ? `${liveCoords.lat},${liveCoords.lng}` : `${selectedLoc.lat},${selectedLoc.lng}`
  }&to=${activePin.lat},${activePin.lng}`;

  return (
    <div className="space-y-3.5">
      {/* Compact Liquid Glass Filter & Location Toolbar */}
      <div className="liquid-glass rounded-[24px] p-2.5 sm:rounded-[28px] sm:p-4">
        {/* Mobile Compact Single-Row Bar (Search + Filters Toggle + Map/List Toggle) */}
        <div className="flex items-center gap-2 lg:hidden">
          <div className="liquid-glass-chip flex min-w-0 flex-1 items-center gap-2 rounded-full px-3 py-2">
            <Search className="h-3.5 w-3.5 shrink-0 text-[#9D7BFF]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search doctors, labs…"
              className="w-full bg-transparent text-[12px] text-[#141519] outline-none placeholder:text-[#9CA3AF]"
            />
          </div>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen((p) => !p)}
            aria-label="Toggle filters"
            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-2 text-[11px] font-semibold transition-all ${
              mobileFiltersOpen
                ? 'bg-[#141519] text-white'
                : 'liquid-glass-chip text-[#141519]'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#9D7BFF]" />
            <span>Filter</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileTab((m) => (m === 'list' ? 'map' : 'list'))}
            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-2 text-[11px] font-semibold transition-all ${
              mobileTab === 'map'
                ? 'bg-[#9D7BFF] text-white shadow-violetGlow'
                : 'bg-[#141519] text-white'
            }`}
          >
            <MapPin className="h-3.5 w-3.5" />
            <span>{mobileTab === 'map' ? 'List' : 'Map'}</span>
          </button>
        </div>

        {/* Full Filter Controls (Always visible on Desktop, collapsible on Mobile) */}
        <div className={`${mobileFiltersOpen ? 'mt-2.5 block border-t border-white/70 pt-2.5' : 'hidden'} lg:mt-0 lg:block lg:border-0 lg:pt-0`}>
          <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 flex-wrap items-center gap-2">
              <div className="liquid-glass-chip hidden min-w-[180px] flex-1 items-center gap-2 rounded-full px-3.5 py-2 lg:flex">
                <Search className="h-3.5 w-3.5 shrink-0 text-[#9D7BFF]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Search doctors, hospitals, pharmacies…"
                  className="w-full bg-transparent text-[12px] text-[#141519] outline-none placeholder:text-[#9CA3AF]"
                />
              </div>

              <div className="liquid-glass-chip flex items-center gap-1.5 rounded-full px-3 py-1.5">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#9D7BFF]" />
                <select
                  value={selectedLoc.id}
                  onChange={(e) => {
                    const found = LOCATION_PRESETS.find((p) => p.id === e.target.value);
                    if (found) {
                      setSelectedLoc(found);
                      setActivePin({
                        id: found.id,
                        name: found.label,
                        subtitle: 'Selected Area',
                        lat: found.lat,
                        lng: found.lng,
                      });
                    }
                  }}
                  aria-label="Select area"
                  className="bg-transparent text-[12px] font-semibold text-[#141519] outline-none"
                >
                  {liveCoords && <option value="gps">{selectedLoc.label}</option>}
                  {LOCATION_PRESETS.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.label}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={handleUseMyLocation}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#141519] px-3 py-2 text-[11px] font-semibold text-white shadow-xs transition-transform hover:scale-105"
              >
                <Crosshair className={`h-3.5 w-3.5 text-[#C4B5FD] ${locLoading ? 'animate-spin' : ''}`} />
                <span>{locLoading ? 'Locating…' : 'Live GPS'}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
              <div className="flex items-center gap-0.5 rounded-full bg-white/75 p-1">
                {[1, 3, 5, 10, 20].map((km) => (
                  <button
                    key={km}
                    type="button"
                    onClick={() => {
                      setRadiusKm(km);
                      setCurrentPage(1);
                    }}
                    className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold transition-all ${
                      radiusKm === km
                        ? 'bg-[#9D7BFF] text-white shadow-violetGlow'
                        : 'text-[#6B7280] hover:text-[#141519]'
                    }`}
                  >
                    {km}km
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  setOpenOnly((p) => !p);
                  setCurrentPage(1);
                }}
                className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition-all ${
                  openOnly ? 'bg-[#10B981] text-white' : 'liquid-glass-chip text-[#4B5563]'
                }`}
              >
                {openOnly ? 'Open ✓' : 'Open Now'}
              </button>
            </div>
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-white/70 pt-2">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {CATEGORY_TABS.map(({ id, label, icon: Icon }) => {
                const active = category === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setCategory(id);
                      setCurrentPage(1);
                    }}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold transition-all ${
                      active
                        ? 'bg-[#141519] text-white shadow-xs'
                        : 'liquid-glass-chip text-[#4B5563] hover:bg-white'
                    }`}
                  >
                    <Icon className={`h-3 w-3 ${active ? 'text-[#C4B5FD]' : 'text-[#9D7BFF]'}`} />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
              {(['All', 'Cardiology', 'Medicine', 'Ortho', 'Neurology', 'Gastro'] as const).map(
                (sp) => (
                  <button
                    key={sp}
                    type="button"
                    onClick={() => {
                      setSpecialtyFilter(sp);
                      setCurrentPage(1);
                    }}
                    className={`shrink-0 rounded-full px-2.5 py-1 text-[10.5px] font-medium transition-all ${
                      specialtyFilter === sp
                        ? 'bg-[#9D7BFF]/20 font-semibold text-[#6D28D9]'
                        : 'text-[#6B7280] hover:bg-white/70 hover:text-[#141519]'
                    }`}
                  >
                    {sp === 'All' ? 'All Specialties' : sp}
                  </button>
                )
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Split: Proper OpenStreetMap + Compact Paginated Directory Cards */}
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        {/* LIVE OPENSTREETMAP (Toggled on mobile via Map pill, always visible on Desktop) */}
        <section
          className={`liquid-glass overflow-hidden rounded-[26px] p-2.5 sm:p-3 lg:sticky lg:top-4 lg:col-span-5 lg:block ${
            mobileTab === 'map' ? 'block' : 'hidden'
          }`}
        >
          <div className="relative h-[380px] w-full overflow-hidden rounded-[20px] bg-[#E5E7EB] sm:h-[400px] lg:h-[430px]">
            <iframe
              title="OpenStreetMap Live Healthcare Map"
              src={osmEmbedUrl}
              className="h-full w-full border-0"
              loading="lazy"
            />

            <div className="liquid-glass absolute left-2.5 top-2.5 flex items-center gap-1.5 rounded-full px-3 py-1 text-[10.5px] font-semibold text-[#141519]">
              <span className="h-2 w-2 rounded-full bg-[#10B981]" />
              <span>{selectedLoc.label}</span>
              <span className="text-[#7C3AED]">· {radiusKm}km</span>
            </div>

            <div className="liquid-glass absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 rounded-[18px] p-2.5">
              <div className="min-w-0">
                <p className="truncate text-[12px] font-semibold text-[#141519]">
                  {activePin.name}
                </p>
                <p className="truncate text-[10.5px] text-[#6B7280]">{activePin.subtitle}</p>
              </div>
              <a
                href={osmDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#141519] px-3 py-1.5 text-[10.5px] font-semibold text-white transition-transform hover:scale-105"
              >
                <Navigation className="h-3 w-3 text-[#C4B5FD]" />
                <span>Directions</span>
                <ExternalLink className="h-2.5 w-2.5 opacity-70" />
              </a>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!medicineQuery.trim()) return;
              setStockChecked(true);
            }}
            className="liquid-glass-chip mt-2.5 flex items-center gap-2 rounded-full p-1"
          >
            <Pill className="ml-2 h-3.5 w-3.5 shrink-0 text-[#9D7BFF]" />
            <input
              type="text"
              value={medicineQuery}
              onChange={(e) => {
                setMedicineQuery(e.target.value);
                setStockChecked(false);
              }}
              placeholder="Pharmacy medicine stock / Rx inquiry…"
              className="flex-1 bg-transparent text-[11.5px] text-[#141519] outline-none placeholder:text-[#9CA3AF]"
            />
            <button
              type="submit"
              className="rounded-full bg-[#9D7BFF] px-3 py-1.5 text-[10.5px] font-semibold text-white shadow-violetGlow"
            >
              {stockChecked ? 'In Stock ✓' : 'Check Stock'}
            </button>
          </form>
        </section>

        {/* COMPACT ICON-RICH CARDS + PAGE NUMBERS */}
        <section
          className={`space-y-3 lg:col-span-7 lg:block ${
            mobileTab === 'list' ? 'block' : 'hidden'
          }`}
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {pagedEntries.map((item) => {
              const isSelectedPin = activePin.id === item.id;
              const isSaved = Boolean(savedIds[item.id]);
              const isBooked = item.kind === 'doctor' && Boolean(bookedDocIds[item.id]);

              return (
                <div
                  key={item.id}
                  onClick={() =>
                    setActivePin({
                      id: item.id,
                      name: item.name,
                      subtitle: `${item.hospital} · ${item.distanceKm} km`,
                      lat: item.lat,
                      lng: item.lng,
                    })
                  }
                  className={`flex cursor-pointer flex-col justify-between rounded-[24px] p-4 transition-all duration-200 ${
                    isSelectedPin
                      ? 'liquid-glass ring-2 ring-[#9D7BFF]/60'
                      : 'liquid-glass hover:bg-white/90'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold text-white shadow-xs ${item.accentBg}`}
                        >
                          {item.initials}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1">
                            <h2 className="truncate text-[13.5px] font-semibold text-[#141519]">
                              {item.name}
                            </h2>
                            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#9D7BFF]" />
                          </div>
                          <p className="truncate text-[11px] font-semibold text-[#7C3AED]">
                            {item.subtitle}
                          </p>
                          <p className="truncate text-[10.5px] text-[#6B7280]">{item.meta}</p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSavedIds((prev) => ({ ...prev, [item.id]: !prev[item.id] }));
                        }}
                        aria-label={`Save ${item.name}`}
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors ${
                          isSaved
                            ? 'bg-[#9D7BFF] text-white shadow-violetGlow'
                            : 'liquid-glass-chip text-[#6B7280]'
                        }`}
                      >
                        <Bookmark className="h-3 w-3" />
                      </button>
                    </div>

                    <div className="mt-2.5 space-y-1 text-[11px] text-[#6B7280]">
                      <p className="flex items-center gap-1.5 truncate font-medium text-[#141519]">
                        <Building2 className="h-3 w-3 shrink-0 text-[#9D7BFF]" />
                        {item.hospital} · {item.distanceKm} km
                      </p>
                      <p className="flex items-center gap-1.5 truncate">
                        <Clock className="h-3 w-3 shrink-0 text-[#9D7BFF]" />
                        {item.hours}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/70 pt-2.5">
                    <div className="flex items-center gap-2">
                      <span className="flex items-center gap-1 text-[11.5px] font-semibold text-[#141519]">
                        <Star className="h-3 w-3 fill-[#FBBF24] text-[#FBBF24]" />
                        {item.rating}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[9.5px] font-semibold ${
                          item.availableNow
                            ? 'bg-[#10B981]/15 text-[#059669]'
                            : 'bg-[#6B7280]/15 text-[#6B7280]'
                        }`}
                      >
                        {item.availableNow ? 'Available' : 'Closed'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <a
                        href={`tel:${item.phone}`}
                        onClick={(e) => e.stopPropagation()}
                        aria-label={`Call ${item.name}`}
                        className="liquid-glass-chip flex h-7 w-7 items-center justify-center rounded-full text-[#141519] hover:bg-white"
                      >
                        <Phone className="h-3 w-3" />
                      </a>
                      {item.kind === 'doctor' ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedDoctor(item.rawDoctor);
                          }}
                          className="rounded-full bg-[#141519] px-3 py-1 text-[10.5px] font-semibold text-white transition-transform hover:scale-105"
                        >
                          {isBooked ? 'Booked ✓' : 'Book'}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActivePin({
                              id: item.id,
                              name: item.name,
                              subtitle: `${item.subtitle} · ${item.address}`,
                              lat: item.lat,
                              lng: item.lng,
                            });
                          }}
                          className="rounded-full bg-[#141519] px-3 py-1 text-[10.5px] font-semibold text-white"
                        >
                          Map Pin
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Clean Liquid Glass Pagination Bar with Page Numbers */}
          <div className="liquid-glass flex flex-wrap items-center justify-between gap-2 rounded-full px-4 py-2">
            <span className="text-[11px] font-medium text-[#6B7280]">
              Showing <strong className="text-[#141519]">{pagedEntries.length}</strong> of{' '}
              <strong className="text-[#141519]">{entries.length}</strong> results
            </span>

            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                aria-label="Previous page"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-white/80 text-[#141519] disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => setCurrentPage(pageNum)}
                  className={`flex h-7 min-w-[28px] items-center justify-center rounded-full px-2 text-[11px] font-semibold transition-all ${
                    pageNum === safePage
                      ? 'bg-[#141519] text-white shadow-xs'
                      : 'text-[#4B5563] hover:bg-white/80'
                  }`}
                >
                  {pageNum}
                </button>
              ))}

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                aria-label="Next page"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-white/80 text-[#141519] disabled:opacity-40"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Doctor Profile & Appointment Modal */}
      {selectedDoctor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#141519]/30 p-4 backdrop-blur-sm">
          <div className="liquid-glass w-full max-w-md rounded-[28px] bg-white/95 p-6 shadow-float">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-full text-sm font-semibold text-white ${selectedDoctor.accentBg}`}
                >
                  {selectedDoctor.initials}
                </div>
                <div>
                  <h3 className="text-[17px] font-semibold text-[#141519]">
                    {selectedDoctor.name}
                  </h3>
                  <p className="text-[12px] font-medium text-[#7C3AED]">
                    {selectedDoctor.specialty}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDoctor(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F3F4F8] text-[#141519]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2 text-[12.5px] text-[#4B5563]">
              <p>
                <strong className="text-[#141519]">Qualification:</strong>{' '}
                {selectedDoctor.qualification} ({selectedDoctor.experience})
              </p>
              <p>
                <strong className="text-[#141519]">Chamber:</strong> {selectedDoctor.hospital},{' '}
                {selectedDoctor.chamberAddress}
              </p>
              <p>
                <strong className="text-[#141519]">Hours:</strong> {selectedDoctor.hours}
              </p>
              <p>
                <strong className="text-[#141519]">Next Slot:</strong> {selectedDoctor.nextSlot}
              </p>
            </div>

            <div className="mt-5 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setBookedDocIds((prev) => ({ ...prev, [selectedDoctor.id]: true }));
                  setSelectedDoctor(null);
                }}
                className="flex-1 rounded-full bg-gradient-to-r from-[#A78BFA] to-[#8B5CF6] py-2.5 text-[12.5px] font-semibold text-white shadow-violetGlow"
              >
                {bookedDocIds[selectedDoctor.id] ? 'Appointment Confirmed ✓' : 'Book Appointment'}
              </button>
              <a
                href={`tel:${selectedDoctor.phone}`}
                className="rounded-full bg-[#141519] px-4 py-2.5 text-[12.5px] font-semibold text-white"
              >
                Call
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
