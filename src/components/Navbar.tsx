import { useState } from 'react';
import { LogOut, Menu, X } from 'lucide-react';
import type { StudentUser } from '../../shared/types.ts';

export type NavTab =
  | 'dashboard'
  | 'assessments'
  | 'coding'
  | 'retention'
  | 'interviews'
  | 'roadmap'
  | 'history';

interface NavbarProps {
  activeTab: NavTab;
  user: StudentUser;
  onNavigate: (tab: NavTab) => void;
  onLogout: () => void;
  isAssessmentActive?: boolean;
}

const NAV_ITEMS: { id: NavTab; label: string }[] = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'assessments', label: 'Assessments' },
  { id: 'coding', label: 'Coding Lab' },
  { id: 'retention', label: 'Retention' },
  { id: 'interviews', label: 'Interviews' },
  { id: 'roadmap', label: 'Roadmap' },
  { id: 'history', label: 'History' },
];

export function Navbar({
  activeTab,
  user,
  onNavigate,
  onLogout,
  isAssessmentActive = false,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (tab: NavTab) => {
    setMobileOpen(false);
    onNavigate(tab);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element brand wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          className="text-xl font-bold tracking-tight text-[#0B1536] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6D28D9]"
        >
          Skill<span className="text-[#6D28D9]">Nova</span>
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav className="hidden lg:flex items-center gap-6" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6D28D9] ${
                  isActive
                    ? 'text-[#0B1536]'
                    : 'text-slate-600 hover:text-[#0B1536]'
                }`}
              >
                {item.label}
                {isActive && !isAssessmentActive && (
                  <span
                    className="absolute left-0 right-0 -bottom-[21px] h-0.5 bg-[#6D28D9]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onLogout}
            title={`Signed in as ${user.fullName}`}
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0B1536] hover:bg-[#1E326D] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            Sign Out
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#EDE9FE] text-[#5B21B6]'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <div className="pt-2 mt-2 border-t border-slate-100 flex items-center justify-between px-3">
            <span className="text-xs text-slate-500 truncate max-w-[180px]">{user.fullName}</span>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onLogout();
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B1536] hover:text-[#6D28D9]"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              Sign Out
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
