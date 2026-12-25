"use client";

import { useState } from "react";
import {
  Activity,
  Bell,
  CalendarCheck,
  HeartPulse,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Search,
  Settings,
  Stethoscope,
  User,
  X,
} from "lucide-react";
import { NAV_TABS, PATIENT_SUMMARY, type NavTab } from "@/data/mockHealthData";

export interface TopNavProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  onSearchClick: () => void;
  onNotificationsClick: () => void;
  onSettingsClick?: () => void;
  onLogout?: () => void;
  searchOpen?: boolean;
  notificationsOpen?: boolean;
  settingsOpen?: boolean;
  hasUnreadNotifications?: boolean;
  hideMobileDock?: boolean;
  avatarUrl?: string | null;
}

const TAB_ICONS: Record<NavTab, React.ComponentType<{ className?: string }>> = {
  Dashboard: LayoutDashboard,
  "Test result": Activity,
  "Health plan": CalendarCheck,
  Messages: MessageSquare,
  Doctors: Stethoscope,
  "My profile": User,
  Settings: Settings,
};

const MOBILE_DOCK_TABS: readonly { tab: NavTab; shortLabel: string }[] = [
  { tab: "Dashboard", shortLabel: "Dashboard" },
  { tab: "Test result", shortLabel: "Test result" },
  { tab: "Health plan", shortLabel: "Health plan" },
  { tab: "Messages", shortLabel: "Messages" },
  { tab: "Doctors", shortLabel: "Doctors" },
  { tab: "My profile", shortLabel: "My profile" },
];

export function TopNav({
  activeTab,
  onTabChange,
  onSearchClick,
  onNotificationsClick,
  onSettingsClick,
  onLogout,
  searchOpen = false,
  notificationsOpen = false,
  settingsOpen = false,
  hasUnreadNotifications = true,
  hideMobileDock = false,
  avatarUrl = null,
}: TopNavProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSelectTab = (tab: NavTab) => {
    onTabChange(tab);
    setMobileMenuOpen(false);
  };

  return (
    <>
      <header className="relative z-40 flex items-center justify-between gap-3">
        {/* Mobile Header Left: Glass Hamburger + Brand & Active Pill */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
            className={`flex h-10 w-10 items-center justify-center rounded-full border transition-all duration-200 backdrop-blur-xl ${
              mobileMenuOpen
                ? "border-[#141519] bg-[#141519] text-white shadow-float"
                : "border-white/80 bg-white/75 text-[#141519] shadow-card hover:bg-white"
            }`}
          >
            {mobileMenuOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="flex items-center gap-2 rounded-full border border-white/80 bg-white/75 px-3 py-1.5 shadow-card backdrop-blur-xl transition-all hover:bg-white"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#A78BFA] to-[#8B5CF6] text-white shadow-violetGlow">
              <HeartPulse className="h-3.5 w-3.5" />
            </span>
            <span className="text-[12.5px] font-semibold tracking-tight text-[#141519]">
              {activeTab}
            </span>
          </button>
        </div>

        {/* Desktop Glass Pill Navbar */}
        <div className="hidden items-center gap-2 lg:flex">
          <button
            type="button"
            onClick={() => handleSelectTab("Dashboard")}
            aria-label="ShasthyoArchive Home"
            className="flex h-11 items-center gap-2 rounded-full border border-white/80 bg-white/75 pl-2 pr-4 shadow-card backdrop-blur-xl transition-all hover:bg-white"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#A78BFA] to-[#8B5CF6] text-white shadow-violetGlow">
              <HeartPulse className="h-4 w-4" />
            </span>
            <span className="text-[13px] font-bold tracking-tight text-[#141519]">
              Shasthyo
            </span>
          </button>

          <nav
            aria-label="Primary navigation"
            className="flex items-center gap-1 rounded-full border border-white/80 bg-white/70 p-1.5 shadow-card backdrop-blur-xl"
          >
            {NAV_TABS.map((tab) => {
              const isActive = tab === activeTab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => onTabChange(tab)}
                  aria-current={isActive ? "page" : undefined}
                  className={`rounded-full px-4 py-2 text-[13px] font-medium transition-all duration-300 ${
                    isActive
                      ? "bg-[#141519] text-white shadow-float"
                      : "text-[#4B5563] hover:bg-white/90 hover:text-[#141519]"
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Right Glass Action Buttons (Search, Notifications, Settings, Avatar) */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onSearchClick}
            aria-label="Search records"
            aria-expanded={searchOpen}
            className={`flex h-10 w-10 items-center justify-center rounded-full border shadow-card backdrop-blur-xl transition-all duration-200 hover:scale-105 ${
              searchOpen
                ? "border-[#141519] bg-[#141519] text-white"
                : "border-white/80 bg-white/75 text-[#141519] hover:bg-white"
            }`}
          >
            <Search className="h-[17px] w-[17px]" strokeWidth={1.9} />
          </button>

          <button
            type="button"
            onClick={onNotificationsClick}
            aria-label="Notifications"
            aria-expanded={notificationsOpen}
            className={`relative flex h-10 w-10 items-center justify-center rounded-full border shadow-card backdrop-blur-xl transition-all duration-200 hover:scale-105 ${
              notificationsOpen
                ? "border-[#141519] bg-[#141519] text-white"
                : "border-white/80 bg-white/75 text-[#141519] hover:bg-white"
            }`}
          >
            <Bell className="h-[17px] w-[17px]" strokeWidth={1.9} />
            {hasUnreadNotifications && (
              <span
                aria-hidden="true"
                className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-[#F43F5E] ring-2 ring-white"
              />
            )}
          </button>

          <button
            type="button"
            onClick={() => (onSettingsClick ? onSettingsClick() : handleSelectTab("Settings"))}
            aria-label="Quick settings"
            aria-expanded={settingsOpen}
            className={`flex h-10 w-10 items-center justify-center rounded-full border shadow-card backdrop-blur-xl transition-all duration-200 hover:scale-105 ${
              settingsOpen || activeTab === "Settings"
                ? "border-[#141519] bg-[#141519] text-white"
                : "border-white/80 bg-white/75 text-[#141519] hover:bg-white"
            }`}
          >
            <Settings className="h-[17px] w-[17px]" strokeWidth={1.9} />
          </button>

          <button
            type="button"
            onClick={() => handleSelectTab("My profile")}
            aria-label="Open profile"
            className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#EDE9FE] to-[#DDD6FE] shadow-card ring-2 ring-white/90 transition-all duration-200 hover:scale-105"
          >
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt="Profile avatar"
                className="h-full w-full object-cover"
              />
            ) : (
              <svg
                viewBox="0 0 40 40"
                className="h-full w-full"
                role="img"
                aria-label="Sabbir Siam avatar"
              >
                <rect width="40" height="40" fill="#E9ECF3" />
                <circle cx="20" cy="15.5" r="6.5" fill="#1E2028" />
                <path d="M9 36c0-6.2 4.9-10.5 11-10.5S31 29.8 31 36" fill="#FFFFFF" />
                <path
                  d="M15.5 25.5L20 31l4.5-5.5"
                  fill="none"
                  stroke="#9D7BFF"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </button>

          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              aria-label="Sign out"
              title="Sign Out"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/80 bg-white/75 text-[#F43F5E] shadow-card backdrop-blur-xl transition-all duration-200 hover:scale-105 hover:bg-[#F43F5E] hover:text-white"
            >
              <LogOut className="h-[16px] w-[16px]" strokeWidth={2} />
            </button>
          )}
        </div>
      </header>

      {/* Mobile Slide-Down Frosted Glass Menu Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-[#141519]/25 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="relative mx-3 mt-3 rounded-[28px] border border-white/85 bg-white/88 p-4 shadow-[0_24px_48px_-12px_rgba(20,21,25,0.24)] backdrop-blur-2xl">
            <div className="mb-3 flex items-center justify-between border-b border-[#ECEEF3] pb-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#A78BFA] to-[#8B5CF6] text-white shadow-violetGlow">
                  <HeartPulse className="h-4.5 w-4.5" />
                </span>
                <div>
                  <p className="text-[12px] font-bold tracking-tight text-[#141519]">
                    ShasthyoArchive
                  </p>
                  <p className="text-[11px] font-medium text-[#6B7280]">
                    Health ID · {PATIENT_SUMMARY.healthId}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#ECEEF3] bg-white/80 text-[#141519]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <nav aria-label="Mobile menu" className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {NAV_TABS.map((tab) => {
                const Icon = TAB_ICONS[tab];
                const isActive = tab === activeTab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => handleSelectTab(tab)}
                    className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-left text-[13.5px] font-medium transition-all ${
                      isActive
                        ? "border-[#141519] bg-[#141519] text-white shadow-float"
                        : "border-white/70 bg-white/65 text-[#141519] hover:bg-white"
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 ${isActive ? "text-[#C4B5FD]" : "text-[#9D7BFF]"}`}
                    />
                    <span>{tab}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {/* Mobile Floating Liquid-Glass Bottom Dock (hidden in full-screen Messages chat) */}
      {!hideMobileDock && (
        <nav
          aria-label="Quick mobile navigation"
          className="fixed bottom-3 left-3 right-3 z-40 flex items-center justify-between gap-1 rounded-full border border-white/90 bg-white/75 p-1.5 shadow-[0_18px_40px_-10px_rgba(20,21,25,0.22)] backdrop-blur-2xl md:hidden"
        >
          {MOBILE_DOCK_TABS.map(({ tab, shortLabel }) => {
            const Icon = TAB_ICONS[tab];
            const isActive = tab === activeTab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => handleSelectTab(tab)}
                aria-label={shortLabel}
                className={`flex h-10 items-center justify-center gap-1.5 rounded-full transition-all duration-300 ${
                  isActive
                    ? "flex-1 bg-[#141519] px-3.5 text-white shadow-float"
                    : "w-10 shrink-0 bg-white/50 text-[#4B5563] hover:bg-white/85 hover:text-[#141519]"
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${isActive ? "text-[#C4B5FD]" : "text-[#6B7280]"}`} />
                {isActive && (
                  <span className="whitespace-nowrap text-[11.5px] font-semibold leading-none">
                    {shortLabel}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      )}
    </>
  );
}
