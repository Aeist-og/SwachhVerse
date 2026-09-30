import React, { useState } from 'react';
import { 
  ShieldCheck, 
  CheckCircle2, 
  AlertTriangle, 
  UserCheck, 
  Map, 
  Clock, 
  FileCheck, 
  LogOut, 
  Users, 
  Filter,
  XCircle
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Case } from '../../types';
import { CaseCard, MetricCard } from '../common/Cards';
import { PrimaryButton, SecondaryButton } from '../common/Buttons';
import { BottomSheet, ConfirmationDialog, EmptyState } from '../common/UIOverlays';
import { Dropdown, SearchFilterBar } from '../common/FormControls';
import { InteractiveMap } from '../common/InteractiveMap';

export const SupervisorViews: React.FC<{ activeTab: string; setActiveTab: (tab: string) => void }> = ({
  activeTab,
  setActiveTab,
}) => {
  const { currentUser, cases, verifyCase, rejectCase, logout } = useApp();

  const [selectedCase, setSelectedCase] = useState<Case | null>(null);

  // Verification Form State
  const [assignWorkerId, setAssignWorkerId] = useState('USR-WRK-04');
  const [prioritySLA, setPrioritySLA] = useState<'low' | 'medium' | 'high' | 'critical'>('high');
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);

  const pendingVerificationCases = cases.filter((c) => c.status === 'submitted');
  const activeCases = cases.filter((c) => c.status !== 'resolved' && c.status !== 'rejected');

  const handleVerify = () => {
    if (!selectedCase) return;
    verifyCase(selectedCase.id, assignWorkerId, prioritySLA);
    setSelectedCase(null);
  };

  const handleReject = () => {
    if (!selectedCase) return;
    rejectCase(selectedCase.id, rejectReason || 'False alarm or duplicate report');
    setShowRejectModal(false);
    setSelectedCase(null);
  };

  // DASHBOARD TAB
  if (activeTab === 'dashboard') {
    return (
      <div className="p-4 space-y-4 max-w-lg mx-auto pb-20">
        {/* Supervisor Zone Banner */}
        <div className="bg-[#E8A93A] text-slate-900 p-4 rounded-3xl shadow-md border border-amber-300">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-6 h-6 text-slate-900" />
              <div>
                <h2 className="text-base font-bold leading-tight">{currentUser.name}</h2>
                <p className="text-[11px] text-slate-800 font-medium">{currentUser.ward}</p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-slate-900 text-amber-300 text-[10px] font-bold uppercase tracking-wider">
              Zone Inspector
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 bg-amber-400/40 p-2.5 rounded-2xl border border-amber-500/40 text-center text-slate-900">
            <div>
              <span className="text-lg font-black">{pendingVerificationCases.length}</span>
              <p className="text-[10px] font-bold uppercase">To Verify</p>
            </div>
            <div className="border-x border-amber-500/40">
              <span className="text-lg font-black">{activeCases.length}</span>
              <p className="text-[10px] font-bold uppercase">Active Cases</p>
            </div>
            <div>
              <span className="text-lg font-black">94%</span>
              <p className="text-[10px] font-bold uppercase">SLA Met</p>
            </div>
          </div>
        </div>

        {/* Verification Queue Alert Card */}
        {pendingVerificationCases.length > 0 && (
          <div className="bg-amber-50 rounded-2xl border border-amber-200 p-3.5 flex items-center justify-between gap-2 shadow-2xs">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-amber-100 text-amber-800">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-amber-900">
                  {pendingVerificationCases.length} Reports Awaiting On-Site Verification
                </h4>
                <p className="text-[11px] text-amber-700">Verify authenticity & dispatch field worker</p>
              </div>
            </div>
            <button
              onClick={() => setActiveTab('cases')}
              className="px-3 py-1.5 rounded-xl bg-[#E8A93A] text-slate-900 text-xs font-bold hover:bg-amber-500 shrink-0"
            >
              Verify Now
            </button>
          </div>
        )}

        {/* Interactive Map */}
        <div>
          <h3 className="text-xs font-bold text-[#17211D] uppercase tracking-wider mb-2">Zone Precinct Map</h3>
          <InteractiveMap cases={cases} height="h-60" showHeatmap />
        </div>

        {/* Active Field Personnel */}
        <div className="bg-white p-4 rounded-3xl border border-gray-200/80 shadow-xs space-y-2">
          <h3 className="text-xs font-bold text-[#17211D] uppercase tracking-wider flex items-center gap-1.5">
            <Users className="w-4 h-4 text-[#176B4D]" /> Active Field Crews On Duty
          </h3>

          <div className="divide-y divide-gray-100 text-xs">
            <div className="py-2 flex items-center justify-between">
              <div>
                <p className="font-bold text-[#17211D]">Ramesh Kumar (KA-01-GA-4402)</p>
                <p className="text-[11px] text-gray-500">Route 14A • Indiranagar 100ft Rd</p>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                Clearing Case #SV-102
              </span>
            </div>

            <div className="py-2 flex items-center justify-between">
              <div>
                <p className="font-bold text-[#17211D]">Suresh Gowda (KA-01-GA-8821)</p>
                <p className="text-[11px] text-gray-500">Route 14B • CMH Market Zone</p>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 text-[10px] font-bold">
                Standby at Depot
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // CASES TAB (Verification Queue & Master List)
  if (activeTab === 'cases') {
    return (
      <div className="p-4 max-w-lg mx-auto pb-20 space-y-4">
        <div>
          <h2 className="text-lg font-bold text-[#17211D]">Zone Verification Queue</h2>
          <p className="text-xs text-[#66736C]">Inspect citizen complaints, assign workers, and set SLA priority</p>
        </div>

        {/* Pending Verification Section */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-amber-800 uppercase tracking-wider bg-amber-50 p-2 rounded-xl border border-amber-200 flex items-center justify-between">
            <span>Needs Supervisor Action ({pendingVerificationCases.length})</span>
            <span className="text-[10px] font-normal text-amber-700">Requires Dispatch</span>
          </h3>

          {pendingVerificationCases.length === 0 ? (
            <p className="text-xs text-gray-500 italic p-2">No unverified citizen reports pending in queue.</p>
          ) : (
            pendingVerificationCases.map((c) => (
              <CaseCard key={c.id} caseItem={c} onClick={() => setSelectedCase(c)} />
            ))
          )}

          {/* All Other Active Cases */}
          <h3 className="text-xs font-bold text-[#17211D] uppercase tracking-wider pt-4">
            Active Assigned Cases ({activeCases.length})
          </h3>
          {activeCases.map((c) => (
            <CaseCard key={c.id} caseItem={c} onClick={() => setSelectedCase(c)} />
          ))}
        </div>

        {/* Inspection & Verification BottomSheet */}
        <BottomSheet
          isOpen={!!selectedCase}
          onClose={() => setSelectedCase(null)}
          title={`Verify Case #${selectedCase?.id}`}
          subtitle={selectedCase?.title}
        >
          {selectedCase && (
            <div className="space-y-4">
              <div className="rounded-2xl overflow-hidden h-44 bg-gray-100 border border-gray-200">
                <img src={selectedCase.imageUrl} alt={selectedCase.title} className="w-full h-full object-cover" />
              </div>

              <div className="bg-[#F6F8F6] p-3 rounded-2xl border border-gray-200 text-xs space-y-1">
                <p><strong>Reported By:</strong> {selectedCase.reportedBy.name} ({selectedCase.reportedBy.phone})</p>
                <p><strong>Location:</strong> {selectedCase.location.address}</p>
                <p><strong>Est Weight:</strong> {selectedCase.estimatedKg} kg</p>
                <p><strong>Description:</strong> {selectedCase.description}</p>
              </div>

              {selectedCase.status === 'submitted' && (
                <div className="bg-white p-3 rounded-2xl border border-gray-200 space-y-3">
                  <h4 className="text-xs font-bold text-[#17211D] uppercase">Assign Field Sanitation Crew</h4>

                  <Dropdown
                    label="Assigned Sanitation Specialist"
                    value={assignWorkerId}
                    onChange={setAssignWorkerId}
                    options={[
                      { value: 'USR-WRK-04', label: 'Ramesh Kumar (KA-01-GA-4402 Tipper Truck)' },
                      { value: 'USR-WRK-08', label: 'Suresh Gowda (KA-01-GA-8821 Container Rig)' },
                    ]}
                  />

                  <Dropdown
                    label="SLA Priority Escalation"
                    value={prioritySLA}
                    onChange={(val) => setPrioritySLA(val as any)}
                    options={[
                      { value: 'low', label: 'Low SLA (24 Hours)' },
                      { value: 'medium', label: 'Medium SLA (12 Hours)' },
                      { value: 'high', label: 'High SLA (4 Hours)' },
                      { value: 'critical', label: 'Critical Hazard SLA (1 Hour Emergency)' },
                    ]}
                  />

                  <div className="flex gap-2">
                    <SecondaryButton
                      fullWidth
                      variant="danger"
                      onClick={() => setShowRejectModal(true)}
                      icon={<XCircle className="w-4 h-4" />}
                    >
                      Reject False Alarm
                    </SecondaryButton>

                    <PrimaryButton
                      fullWidth
                      onClick={handleVerify}
                      icon={<CheckCircle2 className="w-4 h-4" />}
                    >
                      Verify & Dispatch Worker
                    </PrimaryButton>
                  </div>
                </div>
              )}
            </div>
          )}
        </BottomSheet>

        {/* Reject Dialog */}
        <ConfirmationDialog
          isOpen={showRejectModal}
          onClose={() => setShowRejectModal(false)}
          onConfirm={handleReject}
          title="Reject Case Report"
          message="Are you sure this is a duplicate or invalid report? Rejecting will notify the citizen with your supervisor notes."
          variant="danger"
          confirmLabel="Confirm Rejection"
        />
      </div>
    );
  }

  // MAP TAB
  if (activeTab === 'map') {
    return (
      <div className="p-4 max-w-lg mx-auto pb-20 space-y-4">
        <div>
          <h2 className="text-lg font-bold text-[#17211D]">Zone 4 Precinct GIS Map</h2>
          <p className="text-xs text-[#66736C]">Live spatial distribution of waste reports & field workers</p>
        </div>

        <InteractiveMap cases={cases} height="h-[420px]" showHeatmap />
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
          className="w-16 h-16 rounded-2xl object-cover border-2 border-[#E8A93A]"
        />
        <div>
          <h2 className="text-base font-bold text-[#17211D]">{currentUser.name}</h2>
          <p className="text-xs text-[#66736C]">Ward 14 Sanitation Supervisor</p>
          <span className="inline-block text-[10px] bg-amber-50 text-amber-900 px-2 py-0.5 rounded-full font-semibold border border-amber-200 mt-1">
            BBMP Inspector ID #BBMP-8921
          </span>
        </div>
      </div>

      <PrimaryButton variant="outline" fullWidth onClick={logout} icon={<LogOut className="w-4 h-4" />}>
        Sign Out of Supervisor Account
      </PrimaryButton>
    </div>
  );
};
