import React from 'react';
import { Building2, LayoutDashboard, FileSpreadsheet, Star, FileText, Bot, RefreshCw, CheckCircle2 } from 'lucide-react';
import { SchoolProfile } from '../types';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  profile: SchoolProfile;
  isSynced: boolean;
  onOpenSync: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  profile,
  isSynced,
  onOpenSync,
}) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'dapodik', label: 'Input Data (ARKAS & Raport)', icon: Building2, badge: isSynced ? 'Terimport' : 'Belum' },
    { id: 'rating', label: 'Perankingan Program', icon: Star },
    { id: 'rkas', label: 'Penyusunan RKAS', icon: FileSpreadsheet },
    { id: 'reporting', label: 'Pelaporan & SPJ', icon: FileText },
    { id: 'ai', label: 'Konsultan AI', icon: Bot },
  ];

  return (
    <header className="bg-slate-900 text-white shadow-xl sticky top-0 z-40 border-b border-slate-800 print:hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo & School Title */}
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-tr from-emerald-500 to-teal-400 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Building2 className="w-6 h-6 text-slate-950" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-lg tracking-tight text-white">ARKAS Pintar</span>
                <span className="text-xs bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full font-medium border border-emerald-500/30">
                  BOSP 2026
                </span>
              </div>
              <p className="text-xs text-slate-400 flex items-center space-x-1.5 mt-0.5">
                <span className="font-medium text-slate-200">{profile.namaSekolah}</span>
                <span>•</span>
                <span>NPSN: {profile.npsn}</span>
                {isSynced && (
                  <span className="flex items-center text-emerald-400 ml-1">
                    <CheckCircle2 className="w-3 h-3 mr-0.5" /> Dapodik Sync
                  </span>
                )}
              </p>
            </div>
          </div>

          {/* Quick Sync Button */}
          <div className="hidden lg:flex items-center space-x-3">
            <button
              onClick={onOpenSync}
              className="flex items-center space-x-2 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-700 transition shadow-sm"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSynced ? 'text-emerald-400' : 'text-amber-400'}`} />
              <span>{isSynced ? 'Perbarui Import Data' : 'Import Data Sekarang'}</span>
            </button>
          </div>

        </div>

        {/* Navigation Tabs */}
        <div className="flex space-x-1 overflow-x-auto pb-3 pt-1 scrollbar-none">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center space-x-2 px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30 font-semibold'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span>{item.label}</span>
                {item.badge && (
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                    isSynced ? 'bg-emerald-700 text-emerald-100' : 'bg-amber-600 text-amber-100'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

      </div>
    </header>
  );
};
