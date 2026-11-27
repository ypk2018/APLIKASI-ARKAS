/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { initialSchoolProfile, initialRKASItems, initialImportMetadata } from './mockData';
import { SchoolProfile, RKASItem, ImportMetadata } from './types';
import { Navbar } from './components/Navbar';
import { Dashboard } from './components/Dashboard';
import { DapodikUpload } from './components/DapodikUpload';
import { ProgramRating } from './components/ProgramRating';
import { RkasManager } from './components/RkasManager';
import { ReportingView } from './components/ReportingView';
import { AiAdvisor } from './components/AiAdvisor';

const STORAGE_KEYS = {
  PROFILE: 'arkas_pintar_profile_v3',
  ITEMS: 'arkas_pintar_items_v3',
  META: 'arkas_pintar_meta_v3',
  SYNCED: 'arkas_pintar_synced_v3',
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [profile, setProfile] = useState<SchoolProfile>(() => ({
    ...initialSchoolProfile,
    ...loadFromStorage<Partial<SchoolProfile>>(STORAGE_KEYS.PROFILE, {}),
  }));
  const [rkasItems, setRkasItems] = useState<RKASItem[]>(() =>
    loadFromStorage<RKASItem[]>(STORAGE_KEYS.ITEMS, initialRKASItems)
  );
  const [importMetadata, setImportMetadata] = useState<ImportMetadata>(() =>
    loadFromStorage<ImportMetadata>(STORAGE_KEYS.META, initialImportMetadata)
  );
  const [isSynced, setIsSynced] = useState<boolean>(() =>
    loadFromStorage<boolean>(STORAGE_KEYS.SYNCED, true)
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
    } catch {
      // ignore storage errors
    }
  }, [profile]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify(rkasItems));
    } catch {
      // ignore storage errors
    }
  }, [rkasItems]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.META, JSON.stringify(importMetadata));
    } catch {
      // ignore storage errors
    }
  }, [importMetadata]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SYNCED, JSON.stringify(isSynced));
    } catch {
      // ignore storage errors
    }
  }, [isSynced]);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-white">
      
      {/* Navigation Header */}
      <Navbar 
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        profile={profile}
        isSynced={isSynced}
        onOpenSync={() => setActiveTab('dapodik')}
      />

      {/* Main Content Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {activeTab === 'dashboard' && (
          <Dashboard 
            profile={profile}
            rkasItems={rkasItems}
            setActiveTab={setActiveTab}
            isSynced={isSynced}
          />
        )}

        {activeTab === 'dapodik' && (
          <DapodikUpload 
            profile={profile}
            setProfile={setProfile}
            rkasItems={rkasItems}
            setRkasItems={setRkasItems}
            importMetadata={importMetadata}
            setImportMetadata={setImportMetadata}
            isSynced={isSynced}
            setIsSynced={setIsSynced}
            setActiveTab={setActiveTab}
          />
        )}

        {activeTab === 'rating' && (
          <ProgramRating 
            rkasItems={rkasItems}
            setRkasItems={setRkasItems}
            paguBosp={profile.paguBosp}
          />
        )}

        {activeTab === 'rkas' && (
          <RkasManager 
            rkasItems={rkasItems}
            setRkasItems={setRkasItems}
            profile={profile}
            importMetadata={importMetadata}
            setActiveTab={setActiveTab}
          />
        )}

        {activeTab === 'reporting' && (
          <ReportingView 
            profile={profile}
            rkasItems={rkasItems}
            importMetadata={importMetadata}
          />
        )}

        {activeTab === 'ai' && (
          <AiAdvisor 
            profile={profile}
            rkasItems={rkasItems}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-950 border-t border-slate-800 text-slate-500 py-6 text-center text-xs print:hidden">
        <p>ARKAS & Rapor Pendidikan Pintar • Sistem Perencanaan & Pelaporan Keuangan Sekolah</p>
      </footer>

    </div>
  );
}
