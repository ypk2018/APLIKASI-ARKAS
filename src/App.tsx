/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { initialSchoolProfile, initialRKASItems, initialImportMetadata } from './mockData';
import { SchoolProfile, RKASItem, ImportMetadata } from './types';
import { Navbar } from './components/Navbar';
import { Dashboard } from './components/Dashboard';
import { DapodikUpload } from './components/DapodikUpload';
import { ProgramRating } from './components/ProgramRating';
import { RkasManager } from './components/RkasManager';
import { ReportingView } from './components/ReportingView';
import { AiAdvisor } from './components/AiAdvisor';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [profile, setProfile] = useState<SchoolProfile>(initialSchoolProfile);
  const [rkasItems, setRkasItems] = useState<RKASItem[]>(initialRKASItems);
  const [importMetadata, setImportMetadata] = useState<ImportMetadata>(initialImportMetadata);
  const [isSynced, setIsSynced] = useState<boolean>(true);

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
      <footer className="bg-slate-950 border-t border-slate-800 text-slate-500 py-6 text-center text-xs">
        <p>ARKAS & Rapor Pendidikan Pintar • Sistem Perencanaan & Pelaporan Keuangan Sekolah</p>
      </footer>

    </div>
  );
}
