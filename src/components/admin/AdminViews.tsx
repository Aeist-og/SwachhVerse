import React, { useState } from 'react';
import { 
  Building2, 
  BarChart3, 
  Map, 
  ClipboardList, 
  ShieldCheck, 
  TrendingUp, 
  Users, 
  LogOut, 
  PieChart, 
  FileText,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CaseCard, MetricCard } from '../common/Cards';
import { PrimaryButton } from '../common/Buttons';
import { SearchFilterBar } from '../common/FormControls';
import { InteractiveMap } from '../common/InteractiveMap';

export const AdminViews: React.FC<{ activeTab: string; setActiveTab: (tab: string) => void }> = ({
  activeTab,
  setActiveTab,
}) => {
  const { currentUser, cases, batches, logout } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const filteredCases = cases.filter((c) => {
    const matchesSearch =
      c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.location.address.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = statusFilter === 'all' || c.status === statusFilter;
    return matchesSearch && matchesFilter;
  });

  const totalWasteTons = (cases.reduce((a, b) => a + (b.estimatedKg || 0), 0) / 1000).toFixed(1);
  const resolvedCount = cases.filter((c) => c.status === 'resolved' || c.status === 'action_completed').length;
  const slaResolutionRate = Math.round((resolvedCount / (cases.length || 1)) * 100);

  // DASHBOARD TAB
  if (activeTab === 'dashboard') {
    return (
      <div className="p-4 space-y-4 max-w-lg mx-auto pb-20">
        {/* Admin Header */}
        <div className="bg-slate-900 text-white p-4 rounded-3xl shadow-md border border-slate-700">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-slate-800 text-emerald-400 flex items-center justify-center border border-slate-700">
                <Building2 className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-semibold tracking-wider">
                  BBMP Municipal Headquarters
                </span>
                <h2 className="text-base font-bold text-white">{currentUser.name}</h2>
                <p className="text-[11px] text-emerald-400 font-medium">Chief Municipal Commissioner</p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-emerald-950 text-emerald-300 text-[10px] font-bold uppercase tracking-wider border border-emerald-800">
              CITY MASTER
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 bg-slate-800/80 p-2.5 rounded-2xl border border-slate-700 text-center">
            <div>
              <span className="text-lg font-black text-white">{totalWasteTons} T</span>
              <p className="text-[10px] text-slate-400 uppercase">Throughput</p>
            </div>
            <div className="border-x border-slate-700">
              <span className="text-lg font-black text-emerald-400">{slaResolutionRate}%</span>
              <p className="text-[10px] text-slate-400 uppercase">SLA Met</p>
            </div>
            <div>
              <span className="text-lg font-black text-amber-400">14 Wards</span>
              <p className="text-[10px] text-slate-400 uppercase">Monitored</p>
            </div>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 gap-3">
          <MetricCard
            title="Total Reported Cases"
            value={cases.length}
            subtitle="Across City Wards"
            icon={<ClipboardList className="w-5 h-5" />}
            trend="+12%"
            trendType="positive"
          />
          <MetricCard
            title="Recycling Efficiency"
            value="91.2%"
            subtitle="Landfill Diverted"
            icon={<BarChart3 className="w-5 h-5" />}
            trend="+5.4%"
            trendType="positive"
          />
        </div>

        {/* Ward Ranking Table */}
        <div className="bg-white p-4 rounded-3xl border border-gray-200/80 shadow-xs space-y-3">
          <h3 className="text-xs font-bold text-[#17211D] uppercase tracking-wider flex items-center justify-between">
            <span>Ward Cleanliness Index Ranking</span>
            <span className="text-[10px] text-emerald-700 font-mono">Live Sync</span>
          </h3>

          <div className="space-y-2 text-xs">
            {[
              { ward: 'Ward 14 - Indiranagar', score: 88, rank: 1, cases: 5, sla: '96%' },
              { ward: 'Ward 22 - Koramangala', score: 84, rank: 2, cases: 8, sla: '92%' },
              { ward: 'Ward 08 - Malleshwaram', score: 81, rank: 3, cases: 6, sla: '89%' },
              { ward: 'Ward 04 - Domlur', score: 76, rank: 4, cases: 12, sla: '82%' },
            ].map((w) => (
              <div key={w.ward} className="p-2.5 rounded-2xl bg-[#F6F8F6] border border-gray-200/80 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-lg bg-emerald-100 text-[#176B4D] font-black text-xs flex items-center justify-center">
                    #{w.rank}
                  </span>
                  <div>
                    <h4 className="font-bold text-[#17211D]">{w.ward}</h4>
                    <p className="text-[10px] text-gray-500">{w.cases} active cases • SLA {w.sla}</p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-sm font-extrabold text-[#176B4D]">{w.score}/100</span>
                  <p className="text-[9px] text-gray-400 uppercase font-semibold">Score</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Interactive City GIS Map */}
        <div>
          <h3 className="text-xs font-bold text-[#17211D] uppercase tracking-wider mb-2">City-Wide Hotspot GIS</h3>
          <InteractiveMap cases={cases} height="h-56" showHeatmap />
        </div>
      </div>
    );
  }

  // CASES TAB
  if (activeTab === 'cases') {
    return (
      <div className="p-4 max-w-lg mx-auto pb-20 space-y-4">
        <div>
          <h2 className="text-lg font-bold text-[#17211D]">City-Wide Master Registry</h2>
          <p className="text-xs text-[#66736C]">Central governance oversight of all municipal sanitation cases</p>
        </div>

        <SearchFilterBar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          selectedFilter={statusFilter}
          onFilterChange={setStatusFilter}
          filterOptions={[
            { value: 'all', label: 'All Cases' },
            { value: 'submitted', label: 'Submitted' },
            { value: 'verified', label: 'Verified' },
            { value: 'assigned', label: 'Assigned' },
            { value: 'in_progress', label: 'In Progress' },
            { value: 'action_completed', label: 'Action Completed' },
            { value: 'processing', label: 'Processing' },
            { value: 'resolved', label: 'Resolved' },
          ]}
        />

        <div className="space-y-3">
          {filteredCases.map((c) => (
            <CaseCard key={c.id} caseItem={c} />
          ))}
        </div>
      </div>
    );
  }

  // MAP TAB
  if (activeTab === 'map') {
    return (
      <div className="p-4 max-w-lg mx-auto pb-20 space-y-4">
        <div>
          <h2 className="text-lg font-bold text-[#17211D]">Municipal GIS Layer</h2>
          <p className="text-xs text-[#66736C]">Ward boundary overlays, vehicle fleet tracking & dump hotspots</p>
        </div>

        <InteractiveMap cases={cases} height="h-[420px]" showHeatmap />
      </div>
    );
  }

  // ANALYTICS TAB
  if (activeTab === 'analytics') {
    return (
      <div className="p-4 max-w-lg mx-auto pb-20 space-y-4">
        <div>
          <h2 className="text-lg font-bold text-[#17211D]">City Analytics & Impact</h2>
          <p className="text-xs text-[#66736C]">Municipal Waste Management Performance Metrics</p>
        </div>

        {/* Environmental Impact Chart Mock */}
        <div className="bg-white p-4 rounded-3xl border border-gray-200/80 shadow-xs space-y-3">
          <h3 className="text-xs font-bold text-[#17211D] uppercase tracking-wider flex items-center justify-between">
            <span>Landfill Diversion Breakdown</span>
            <span className="text-[#176B4D] font-bold">91.2% Diverted</span>
          </h3>

          <div className="space-y-2">
            <div>
              <div className="flex justify-between text-xs mb-1 font-medium">
                <span>Plastic & Dry Recyclables</span>
                <span className="font-bold">42%</span>
              </div>
              <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-blue-600 rounded-full w-[42%]" />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1 font-medium">
                <span>Organic Market Compost</span>
                <span className="font-bold">35%</span>
              </div>
              <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-600 rounded-full w-[35%]" />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1 font-medium">
                <span>Construction Aggregate Crushing</span>
                <span className="font-bold">14%</span>
              </div>
              <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-amber-500 rounded-full w-[14%]" />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1 font-medium">
                <span>Inert Landfill Waste</span>
                <span className="font-bold text-gray-500">8.8%</span>
              </div>
              <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-gray-400 rounded-full w-[8.8%]" />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-emerald-900 text-white p-4 rounded-3xl shadow-md space-y-2">
          <h3 className="text-sm font-bold flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-300" /> Traceable Chain Audit Complete
          </h3>
          <p className="text-xs text-emerald-100 leading-relaxed">
            Every case logged in SwachhVerse has a cryptographically verifiable trail from Citizen Report → Supervisor Verification → Worker Collection → Material Segregation → Final Disposal.
          </p>
        </div>
      </div>
    );
  }

  // PROFILE TAB
  return (
    <div className="p-4 max-w-lg mx-auto pb-20 space-y-4">
      <div className="bg-white p-4 rounded-3xl border border-gray-200/80 shadow-xs flex items-center gap-3">
        <img
          src={currentUser.avatar}
          alt={currentUser.name}
          className="w-16 h-16 rounded-2xl object-cover border-2 border-slate-900"
        />
        <div>
          <h2 className="text-base font-bold text-[#17211D]">{currentUser.name}</h2>
          <p className="text-xs text-[#66736C]">Chief Municipal Officer</p>
          <span className="inline-block text-[10px] bg-slate-100 text-slate-800 px-2 py-0.5 rounded-full font-semibold border border-slate-300 mt-1">
            BBMP Central Administration
          </span>
        </div>
      </div>

      <PrimaryButton variant="outline" fullWidth onClick={logout} icon={<LogOut className="w-4 h-4" />}>
        Sign Out of Admin Account
      </PrimaryButton>
    </div>
  );
};
