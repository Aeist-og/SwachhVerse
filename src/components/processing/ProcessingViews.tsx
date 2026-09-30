import React, { useState } from 'react';
import { 
  Factory, 
  Boxes, 
  Scale, 
  Recycle, 
  CheckCircle2, 
  History, 
  LogOut, 
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { WasteBatch, SegregationBreakdown } from '../../types';
import { WasteBatchCard, MetricCard } from '../common/Cards';
import { PrimaryButton, SecondaryButton } from '../common/Buttons';
import { FormField, Dropdown } from '../common/FormControls';
import { BottomSheet, EmptyState } from '../common/UIOverlays';

export const ProcessingViews: React.FC<{ activeTab: string; setActiveTab: (tab: string) => void }> = ({
  activeTab,
  setActiveTab,
}) => {
  const { currentUser, batches, receiveAndSegregateBatch, logout } = useApp();

  const [selectedBatch, setSelectedBatch] = useState<WasteBatch | null>(null);

  // Segregation Breakdown Form State
  const [plasticKg, setPlasticKg] = useState<number>(30);
  const [organicKg, setOrganicKg] = useState<number>(40);
  const [metalKg, setMetalKg] = useState<number>(20);
  const [paperKg, setPaperKg] = useState<number>(15);
  const [eWasteKg, setEWasteKg] = useState<number>(0);
  const [hazardKg, setHazardKg] = useState<number>(0);
  const [inertLandfillKg, setInertLandfillKg] = useState<number>(15);
  const [disposalMethod, setDisposalMethod] = useState<WasteBatch['disposalMethod']>('recycling');
  const [facilityName, setFacilityName] = useState('Indiranagar Material Recovery Facility (MRF-04)');
  const [isProcessing, setIsProcessing] = useState(false);

  const pendingBatches = batches.filter((b) => b.status === 'in_transit' || b.status === 'at_facility');
  const processedBatches = batches.filter((b) => b.status === 'processed' || b.status === 'segregated');

  const totalProcessedKg = processedBatches.reduce((acc, b) => acc + b.weightKg, 0);

  const handleSegregateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBatch) return;

    setIsProcessing(true);
    setTimeout(() => {
      const breakdown: SegregationBreakdown = {
        plasticKg: Number(plasticKg),
        organicKg: Number(organicKg),
        metalKg: Number(metalKg),
        paperKg: Number(paperKg),
        eWasteKg: Number(eWasteKg),
        hazardKg: Number(hazardKg),
        inertLandfillKg: Number(inertLandfillKg),
      };

      receiveAndSegregateBatch(selectedBatch.id, breakdown, disposalMethod, facilityName);
      setIsProcessing(false);
      setSelectedBatch(null);
    }, 800);
  };

  // DASHBOARD TAB
  if (activeTab === 'dashboard') {
    return (
      <div className="p-4 space-y-4 max-w-lg mx-auto pb-20">
        {/* Plant Header Card */}
        <div className="bg-purple-900 text-white p-4 rounded-3xl shadow-md border border-purple-700">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-purple-800 text-purple-200 flex items-center justify-center border border-purple-600">
                <Factory className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] text-purple-300 uppercase font-semibold tracking-wider">
                  Facility MRF-04
                </span>
                <h2 className="text-base font-bold text-white leading-tight">{currentUser.name}</h2>
                <p className="text-[11px] text-purple-200">Indiranagar Material Recovery Plant</p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-purple-950 text-purple-200 text-xs font-semibold border border-purple-800">
              OPERATIONAL
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 bg-purple-950/60 p-2.5 rounded-2xl border border-purple-800 text-center">
            <div>
              <span className="text-xl font-extrabold text-white">{pendingBatches.length}</span>
              <p className="text-[10px] text-purple-300 uppercase">Inbound Batches</p>
            </div>
            <div>
              <span className="text-xl font-extrabold text-emerald-300">{totalProcessedKg + 475} kg</span>
              <p className="text-[10px] text-purple-300 uppercase">Processed Today</p>
            </div>
          </div>
        </div>

        {/* Action Callout for Inbound Batches */}
        {pendingBatches.length > 0 && (
          <div className="bg-purple-50 p-3.5 rounded-2xl border border-purple-200 flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-purple-100 text-purple-800">
                <Boxes className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-purple-900">
                  {pendingBatches.length} Waste Batches Arrived at Facility
                </h4>
                <p className="text-[11px] text-purple-700">Scan & log segregation breakdown</p>
              </div>
            </div>
            <button
              onClick={() => setActiveTab('batches')}
              className="px-3 py-1.5 rounded-xl bg-purple-700 text-white text-xs font-bold hover:bg-purple-800 shrink-0"
            >
              Segregate Now
            </button>
          </div>
        )}

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 gap-3">
          <MetricCard
            title="Recycling Yield"
            value="89.4%"
            subtitle="Landfill Diversion Rate"
            icon={<Recycle className="w-5 h-5" />}
            trend="+3.2%"
            trendType="positive"
          />
          <MetricCard
            title="CO₂ Diverted"
            value="352 kg"
            subtitle="Carbon Offset Today"
            icon={<Sparkles className="w-5 h-5" />}
            trend="+18%"
            trendType="positive"
          />
        </div>

        {/* Recently Processed Batches */}
        <div>
          <h3 className="text-xs font-bold text-[#17211D] uppercase tracking-wider mb-2">
            Recent Recovery Log
          </h3>
          <div className="space-y-3">
            {processedBatches.slice(0, 3).map((b) => (
              <WasteBatchCard key={b.id} batch={b} onClick={() => setSelectedBatch(b)} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // BATCHES TAB (Segregation & Recovery Station)
  if (activeTab === 'batches') {
    return (
      <div className="p-4 max-w-lg mx-auto pb-20 space-y-4">
        <div>
          <h2 className="text-lg font-bold text-[#17211D]">Inbound Batch Segregation</h2>
          <p className="text-xs text-[#66736C]">Perform material classification & record disposal pathway</p>
        </div>

        <div className="space-y-3">
          <h3 className="text-xs font-bold text-purple-800 uppercase tracking-wider bg-purple-50 p-2 rounded-xl border border-purple-200">
            Arrived & Awaiting Processing ({pendingBatches.length})
          </h3>

          {pendingBatches.length === 0 ? (
            <EmptyState
              title="All Arrived Batches Processed"
              description="No inbound trucks waiting in queue at Material Recovery Facility."
            />
          ) : (
            pendingBatches.map((b) => <WasteBatchCard key={b.id} batch={b} onClick={() => setSelectedBatch(b)} />)
          )}
        </div>

        {/* Segregation Form BottomSheet */}
        <BottomSheet
          isOpen={!!selectedBatch}
          onClose={() => setSelectedBatch(null)}
          title={`Segregate Batch #${selectedBatch?.id}`}
          subtitle={`Dispatched by ${selectedBatch?.collectedBy}`}
        >
          {selectedBatch && (
            <form onSubmit={handleSegregateSubmit} className="space-y-4">
              <div className="bg-purple-50 p-3 rounded-2xl border border-purple-200 text-xs text-purple-900 space-y-1">
                <p><strong>Total Weight:</strong> <span className="font-extrabold text-lg">{selectedBatch.weightKg} kg</span></p>
                <p><strong>Origin Ward:</strong> {selectedBatch.pickupWard}</p>
                <p><strong>Category:</strong> {selectedBatch.category.toUpperCase()}</p>
              </div>

              <div className="bg-white p-3 rounded-2xl border border-gray-200 space-y-3">
                <h4 className="text-xs font-bold text-[#17211D] uppercase">Material Breakdown (kg)</h4>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <FormField label="Plastic (kg)" type="number" value={plasticKg} onChange={(e) => setPlasticKg(Number(e.target.value))} />
                  <FormField label="Organic (kg)" type="number" value={organicKg} onChange={(e) => setOrganicKg(Number(e.target.value))} />
                  <FormField label="Metals (kg)" type="number" value={metalKg} onChange={(e) => setMetalKg(Number(e.target.value))} />
                  <FormField label="Paper / Cardboard (kg)" type="number" value={paperKg} onChange={(e) => setPaperKg(Number(e.target.value))} />
                  <FormField label="E-Waste (kg)" type="number" value={eWasteKg} onChange={(e) => setEWasteKg(Number(e.target.value))} />
                  <FormField label="Hazardous (kg)" type="number" value={hazardKg} onChange={(e) => setHazardKg(Number(e.target.value))} />
                  <FormField label="Inert / Landfill (kg)" type="number" value={inertLandfillKg} onChange={(e) => setInertLandfillKg(Number(e.target.value))} />
                </div>

                <Dropdown
                  label="Disposal / Recovery Destination"
                  value={disposalMethod!}
                  onChange={(val) => setDisposalMethod(val as any)}
                  options={[
                    { value: 'recycling', label: 'Material Recycling Plant (Plastics/Metals)' },
                    { value: 'composting', label: 'Aerobic Bio-Composting Unit (Organic)' },
                    { value: 'waste_to_energy', label: 'Waste-to-Energy Co-Incineration' },
                    { value: 'biogas', label: 'Anaerobic Biogas Digester' },
                    { value: 'hazardous_incineration', label: 'Authorized Hazardous Incinerator' },
                    { value: 'sanitary_landfill', label: 'Sanitary Landfill (Inert Only)' },
                  ]}
                />

                <PrimaryButton type="submit" fullWidth size="lg" isLoading={isProcessing} icon={<CheckCircle2 className="w-4 h-4" />}>
                  Save Segregation & Complete Batch
                </PrimaryButton>
              </div>
            </form>
          )}
        </BottomSheet>
      </div>
    );
  }

  // HISTORY TAB
  if (activeTab === 'history') {
    return (
      <div className="p-4 max-w-lg mx-auto pb-20 space-y-4">
        <div>
          <h2 className="text-lg font-bold text-[#17211D]">Facility Recovery Log</h2>
          <p className="text-xs text-[#66736C]">Historical records of processed batches and recovery yield</p>
        </div>

        <div className="space-y-3">
          {processedBatches.map((b) => (
            <WasteBatchCard key={b.id} batch={b} />
          ))}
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
          className="w-16 h-16 rounded-2xl object-cover border-2 border-purple-700"
        />
        <div>
          <h2 className="text-base font-bold text-[#17211D]">{currentUser.name}</h2>
          <p className="text-xs text-[#66736C]">Chief Operator - Indiranagar MRF Plant</p>
          <span className="inline-block text-[10px] bg-purple-50 text-purple-800 px-2 py-0.5 rounded-full font-semibold border border-purple-200 mt-1">
            Plant License #MRF-KAR-2026-08
          </span>
        </div>
      </div>

      <PrimaryButton variant="outline" fullWidth onClick={logout} icon={<LogOut className="w-4 h-4" />}>
        Sign Out of Processing Account
      </PrimaryButton>
    </div>
  );
};
