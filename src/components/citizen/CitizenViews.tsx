import React, { useState } from 'react';
import { 
  PlusCircle, 
  Flame, 
  Award, 
  TrendingUp, 
  Sparkles, 
  MapPin, 
  Gift, 
  CheckCircle2, 
  ChevronRight, 
  LogOut, 
  Share2, 
  Clock, 
  ShieldCheck,
  Recycle
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Case, WasteCategory } from '../../types';
import { CaseCard, MetricCard } from '../common/Cards';
import { PrimaryButton, SecondaryButton } from '../common/Buttons';
import { FormField, Dropdown, SearchFilterBar, ImageUpload } from '../common/FormControls';
import { TimelineItemView } from '../common/TimelineItem';
import { BottomSheet, EmptyState } from '../common/UIOverlays';
import { REWARDS_CATALOG } from '../../data/mockData';

export const CitizenViews: React.FC<{ activeTab: string; setActiveTab: (tab: string) => void }> = ({
  activeTab,
  setActiveTab,
}) => {
  const { currentUser, cases, submitCase, logout } = useApp();

  const [selectedCase, setSelectedCase] = useState<Case | null>(null);

  // New Report Form State
  const [reportTitle, setReportTitle] = useState('');
  const [reportDesc, setReportDesc] = useState('');
  const [category, setCategory] = useState<WasteCategory>('construction');
  const [address, setAddress] = useState('12th Main Rd, Indiranagar 2nd Stage, near BBMP Park');
  const [coords, setCoords] = useState<{ lat: number; lng: number }>({ lat: 12.9784, lng: 77.6408 });
  const [imageUrl, setImageUrl] = useState('');
  const [estimatedKg, setEstimatedKg] = useState<number>(150);
  const [priority, setPriority] = useState<'low' | 'medium' | 'high' | 'critical'>('high');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successToast, setSuccessToast] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [gpsStatus, setGPSStatus] = useState<string>('GPS Ready');

  // Trigger HTML5 GPS Geolocation
  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }

    setIsLocating(true);
    setGPSStatus('Acquiring GPS Satellite Lock...');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;
        setCoords({ lat: latitude, lng: longitude });
        setAddress(`Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)} (Indiranagar Sector 4)`);
        setGPSStatus(`GPS Fixed (Accuracy: ±${Math.round(position.coords.accuracy)}m)`);
        setIsLocating(false);
      },
      (error) => {
        console.warn('GPS position error:', error);
        setGPSStatus('GPS Timeout - Using Precinct Fallback');
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  // Search/Filter for Citizen Cases
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const myCases = cases.filter(
    (c) => c.reportedBy.id === currentUser.id || c.reportedBy.name === currentUser.name
  );

  const filteredCases = myCases.filter((c) => {
    const matchesSearch =
      c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.location.address.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = statusFilter === 'all' || c.status === statusFilter;
    return matchesSearch && matchesFilter;
  });

  const handleSubmitReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportTitle || !reportDesc || !imageUrl) return;

    setIsSubmitting(true);
    setTimeout(() => {
      submitCase({
        title: reportTitle,
        description: reportDesc,
        category: category,
        address: address,
        ward: currentUser.ward,
        lat: 12.9784,
        lng: 77.6408,
        imageUrl: imageUrl,
        estimatedKg: Number(estimatedKg),
        priority: priority,
      });

      setIsSubmitting(false);
      setSuccessToast(true);

      // Reset form
      setReportTitle('');
      setReportDesc('');
      setImageUrl('');

      setTimeout(() => {
        setSuccessToast(false);
        setActiveTab('cases');
      }, 1500);
    }, 800);
  };

  // HOME TAB
  if (activeTab === 'home') {
    return (
      <div className="p-4 space-y-4 max-w-lg mx-auto pb-20">
        {/* User Hero Banner */}
        <div className="bg-[#176B4D] text-white p-4 rounded-3xl shadow-md relative overflow-hidden">
          <div className="absolute right-0 top-0 opacity-10 pointer-events-none translate-x-4 -translate-y-4">
            <Recycle className="w-44 h-44 text-white" />
          </div>

          <div className="flex items-center gap-3 mb-3 relative z-10">
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-12 h-12 rounded-2xl object-cover border-2 border-emerald-300 shadow-sm"
            />
            <div>
              <span className="text-[10px] text-emerald-200 uppercase font-semibold tracking-wider">
                {currentUser.ward}
              </span>
              <h2 className="text-lg font-bold text-white leading-tight">{currentUser.name}</h2>
              <span className="inline-block text-[10px] bg-emerald-800/80 text-emerald-200 px-2 py-0.5 rounded-full mt-0.5 border border-emerald-600/50">
                {currentUser.badge}
              </span>
            </div>
          </div>

          {/* Gamification Stats */}
          <div className="grid grid-cols-3 gap-2 bg-[#0E4B38]/80 backdrop-blur-xs p-3 rounded-2xl border border-emerald-600/40 text-center relative z-10">
            <div>
              <div className="flex items-center justify-center gap-1 text-[#E8A93A] font-bold text-base">
                <Sparkles className="w-4 h-4" />
                <span>{currentUser.points}</span>
              </div>
              <p className="text-[10px] text-emerald-200 uppercase tracking-tight">Green Credits</p>
            </div>

            <div className="border-x border-emerald-700/60">
              <div className="flex items-center justify-center gap-1 text-amber-300 font-bold text-base">
                <Flame className="w-4 h-4 text-orange-400" />
                <span>{currentUser.streakDays} Days</span>
              </div>
              <p className="text-[10px] text-emerald-200 uppercase tracking-tight">Eco Streak</p>
            </div>

            <div>
              <div className="text-emerald-300 font-bold text-base">
                <span>{currentUser.impactKg} kg</span>
              </div>
              <p className="text-[10px] text-emerald-200 uppercase tracking-tight">Diverted</p>
            </div>
          </div>
        </div>

        {/* Cleanliness Index Indicator */}
        <div className="bg-white p-4 rounded-2xl border border-gray-200/80 shadow-xs flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-[#176B4D] flex items-center justify-center font-extrabold text-lg border border-emerald-200">
              88%
            </div>
            <div>
              <h4 className="text-xs font-bold text-[#17211D]">Indiranagar Cleanliness Score</h4>
              <p className="text-[11px] text-[#66736C]">Rank #2 in Zone 4 • 94% SLA Resolved</p>
            </div>
          </div>
          <button
            onClick={() => setActiveTab('report')}
            className="px-3 py-1.5 rounded-xl bg-[#176B4D] text-white text-xs font-semibold hover:bg-[#0E4B38] transition-colors shadow-xs"
          >
            Report Issue
          </button>
        </div>

        {/* Quick Report CTAs */}
        <div>
          <h3 className="text-xs font-bold text-[#17211D] uppercase tracking-wider mb-2">Quick Report Shortcuts</h3>
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: 'Construction Debris', category: 'construction', icon: '🧱' },
              { label: 'Overflowing Bin', category: 'overflow_bin', icon: '🗑️' },
              { label: 'E-Waste Pickup', category: 'e_waste', icon: '💻' },
            ].map((shortcut) => (
              <button
                key={shortcut.category}
                onClick={() => {
                  setCategory(shortcut.category as WasteCategory);
                  setActiveTab('report');
                }}
                className="bg-white p-3 rounded-2xl border border-gray-200 text-center hover:border-[#176B4D] active:scale-95 transition-all shadow-xs"
              >
                <span className="text-2xl block mb-1">{shortcut.icon}</span>
                <span className="text-[11px] font-semibold text-[#17211D] leading-tight block">
                  {shortcut.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Recent Cases Section */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-bold text-[#17211D] uppercase tracking-wider">My Active Reports</h3>
            <button
              onClick={() => setActiveTab('cases')}
              className="text-xs text-[#176B4D] font-semibold hover:underline flex items-center gap-1"
            >
              View All ({myCases.length})
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>

          {myCases.length === 0 ? (
            <EmptyState
              title="No Reports Filed Yet"
              description="Help keep your neighborhood clean! Report illegal dumping or bin overflows to earn Green Credits."
              actionLabel="Report Your First Case"
              onAction={() => setActiveTab('report')}
            />
          ) : (
            <div className="space-y-2.5">
              {myCases.slice(0, 3).map((c) => (
                <CaseCard key={c.id} caseItem={c} onClick={() => setSelectedCase(c)} />
              ))}
            </div>
          )}
        </div>

        {/* Case Detail BottomSheet */}
        <BottomSheet
          isOpen={!!selectedCase}
          onClose={() => setSelectedCase(null)}
          title={`Case Details #${selectedCase?.id}`}
          subtitle={selectedCase?.title}
        >
          {selectedCase && (
            <div className="space-y-4">
              <div className="rounded-2xl overflow-hidden h-44 bg-gray-100 border border-gray-200">
                <img src={selectedCase.imageUrl} alt={selectedCase.title} className="w-full h-full object-cover" />
              </div>

              <div className="bg-[#F6F8F6] p-3 rounded-2xl border border-gray-200 space-y-1.5 text-xs text-gray-700">
                <div className="flex justify-between">
                  <span className="text-gray-500">Location:</span>
                  <span className="font-semibold text-[#17211D]">{selectedCase.location.address}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Category:</span>
                  <span className="font-semibold text-capitalize">{selectedCase.category.replace('_', ' ')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Est. Quantity:</span>
                  <span className="font-semibold text-[#176B4D]">{selectedCase.estimatedKg} kg</span>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold text-[#17211D] uppercase tracking-wider mb-3">
                  Live Traceable Chain Timeline
                </h4>
                <div className="pl-1 space-y-2">
                  {selectedCase.timeline.map((event, idx) => (
                    <TimelineItemView
                      key={event.id}
                      event={event}
                      isLast={idx === selectedCase.timeline.length - 1}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
        </BottomSheet>
      </div>
    );
  }

  // REPORT TAB
  if (activeTab === 'report') {
    return (
      <div className="p-4 max-w-lg mx-auto pb-20 space-y-4">
        <div>
          <h2 className="text-lg font-bold text-[#17211D]">Report Sanitation Concern</h2>
          <p className="text-xs text-[#66736C]">Geotag and log neighborhood waste for immediate municipal response</p>
        </div>

        {successToast && (
          <div className="bg-emerald-50 text-[#176B4D] p-4 rounded-2xl border border-emerald-200 flex items-center gap-3 animate-fade-in">
            <CheckCircle2 className="w-6 h-6 shrink-0 text-[#2E8B57]" />
            <div>
              <h4 className="text-xs font-bold">Case Submitted Successfully!</h4>
              <p className="text-[11px] text-emerald-800">
                +50 Green Credits added to your account. Ward Supervisor notified.
              </p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmitReport} className="bg-white p-4 rounded-3xl border border-gray-200/80 shadow-xs space-y-4">
          <FormField
            label="Incident Title"
            placeholder="e.g., Construction Debris dumping behind market park"
            value={reportTitle}
            onChange={(e) => setReportTitle(e.target.value)}
            required
          />

          <Dropdown
            label="Waste Category"
            value={category}
            onChange={(val) => setCategory(val as WasteCategory)}
            options={[
              { value: 'construction', label: 'C&D Construction Debris' },
              { value: 'overflow_bin', label: 'Overflowing Community Dustbin' },
              { value: 'e_waste', label: 'E-Waste / Electronics' },
              { value: 'wet', label: 'Organic / Market Wet Waste' },
              { value: 'hazardous', label: 'Hazardous Chemical / Paint Cans' },
              { value: 'dry', label: 'Dry Plastic / Cardboard Accumulation' },
            ]}
          />

          <ImageUpload
            label="Evidence Photo (Geo-tagged)"
            value={imageUrl}
            onChange={setImageUrl}
            helperText="Photo is verified by AI model to confirm waste class & estimated volume"
          />

          <FormField
            label="Detailed Description"
            multiline
            rows={3}
            placeholder="Describe obstruction, nearby landmarks, foul odor or urgency..."
            value={reportDesc}
            onChange={(e) => setReportDesc(e.target.value)}
            required
          />

          <div className="bg-[#F6F8F6] p-3.5 rounded-2xl border border-gray-200 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-[#17211D]">
              <span className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#248F82]" /> Incident Geotagged Location
              </span>
              <button
                type="button"
                onClick={handleLocateMe}
                disabled={isLocating}
                className="text-[10px] px-2.5 py-1 rounded-lg bg-[#176B4D] text-white font-semibold hover:bg-[#0E4B38] transition-all shadow-2xs flex items-center gap-1"
              >
                {isLocating ? 'Locating...' : 'Detect GPS Location'}
              </button>
            </div>

            <p className="text-[10px] font-mono text-emerald-800">{gpsStatus}</p>

            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full text-xs bg-white border border-gray-200 rounded-xl px-3 py-2 text-[#17211D] font-medium"
              placeholder="Address or GPS Landmark"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#17211D] mb-1">
                Est. Weight: <span className="text-[#176B4D]">{estimatedKg} kg</span>
              </label>
              <input
                type="range"
                min={20}
                max={1000}
                step={20}
                value={estimatedKg}
                onChange={(e) => setEstimatedKg(Number(e.target.value))}
                className="w-full accent-[#176B4D]"
              />
            </div>

            <Dropdown
              label="Urgency Level"
              value={priority}
              onChange={(val) => setPriority(val as any)}
              options={[
                { value: 'low', label: 'Low (Normal)' },
                { value: 'medium', label: 'Medium' },
                { value: 'high', label: 'High Priority' },
                { value: 'critical', label: 'Critical Hazard' },
              ]}
            />
          </div>

          <PrimaryButton type="submit" fullWidth size="lg" isLoading={isSubmitting}>
            Dispatch Case to Municipal Crew
          </PrimaryButton>
        </form>
      </div>
    );
  }

  // CASES TAB
  if (activeTab === 'cases') {
    return (
      <div className="p-4 max-w-lg mx-auto pb-20 space-y-4">
        <div>
          <h2 className="text-lg font-bold text-[#17211D]">My Reported Cases</h2>
          <p className="text-xs text-[#66736C]">Track lifecycle resolution from submission to final recycling</p>
        </div>

        <SearchFilterBar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          selectedFilter={statusFilter}
          onFilterChange={setStatusFilter}
          filterOptions={[
            { value: 'all', label: 'All Statuses' },
            { value: 'submitted', label: 'Submitted' },
            { value: 'verified', label: 'Verified' },
            { value: 'assigned', label: 'Assigned' },
            { value: 'in_progress', label: 'In Progress' },
            { value: 'action_completed', label: 'Action Completed' },
            { value: 'processing', label: 'Processing' },
            { value: 'resolved', label: 'Resolved' },
          ]}
        />

        {filteredCases.length === 0 ? (
          <EmptyState
            title="No Matching Cases Found"
            description="Try adjusting your filter or search terms."
          />
        ) : (
          <div className="space-y-3">
            {filteredCases.map((c) => (
              <CaseCard key={c.id} caseItem={c} onClick={() => setSelectedCase(c)} />
            ))}
          </div>
        )}

        <BottomSheet
          isOpen={!!selectedCase}
          onClose={() => setSelectedCase(null)}
          title={`Case Details #${selectedCase?.id}`}
          subtitle={selectedCase?.title}
        >
          {selectedCase && (
            <div className="space-y-4">
              <div className="rounded-2xl overflow-hidden h-44 bg-gray-100 border border-gray-200">
                <img src={selectedCase.imageUrl} alt={selectedCase.title} className="w-full h-full object-cover" />
              </div>

              <div className="bg-[#F6F8F6] p-3 rounded-2xl border border-gray-200 space-y-1 text-xs text-gray-700">
                <p><strong>Address:</strong> {selectedCase.location.address}</p>
                <p><strong>Status:</strong> <span className="capitalize font-bold text-[#176B4D]">{selectedCase.status.replace('_', ' ')}</span></p>
                {selectedCase.assignedWorkerName && (
                  <p><strong>Assigned Worker:</strong> {selectedCase.assignedWorkerName}</p>
                )}
              </div>

              <h4 className="text-xs font-bold text-[#17211D] uppercase tracking-wider mb-2">
                Traceable Chain History
              </h4>
              <div className="pl-1 space-y-2">
                {selectedCase.timeline.map((event, idx) => (
                  <TimelineItemView
                    key={event.id}
                    event={event}
                    isLast={idx === selectedCase.timeline.length - 1}
                  />
                ))}
              </div>
            </div>
          )}
        </BottomSheet>
      </div>
    );
  }

  // PROFILE TAB
  return (
    <div className="p-4 max-w-lg mx-auto pb-20 space-y-4">
      {/* Profile Header */}
      <div className="bg-white p-4 rounded-3xl border border-gray-200/80 shadow-xs flex items-center gap-3">
        <img
          src={currentUser.avatar}
          alt={currentUser.name}
          className="w-16 h-16 rounded-2xl object-cover border-2 border-[#176B4D]"
        />
        <div className="flex-1 min-w-0">
          <h2 className="text-base font-bold text-[#17211D]">{currentUser.name}</h2>
          <p className="text-xs text-[#66736C]">{currentUser.email}</p>
          <span className="inline-block text-[10px] bg-emerald-50 text-[#176B4D] px-2 py-0.5 rounded-full font-semibold border border-emerald-200 mt-1">
            {currentUser.ward}
          </span>
        </div>
      </div>

      {/* Rewards & Redemption Catalog */}
      <div className="bg-white p-4 rounded-3xl border border-gray-200/80 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-[#17211D] flex items-center gap-1.5">
              <Gift className="w-4 h-4 text-[#E8A93A]" /> Green Credits Catalog
            </h3>
            <p className="text-[11px] text-[#66736C]">Redeem points for public transport & eco-vouchers</p>
          </div>
          <span className="text-sm font-extrabold text-[#E8A93A] bg-amber-50 px-2.5 py-1 rounded-xl border border-amber-200">
            {currentUser.points} pts
          </span>
        </div>

        <div className="space-y-2.5">
          {REWARDS_CATALOG.map((reward) => {
            const canRedeem = currentUser.points >= reward.pointsRequired;
            return (
              <div
                key={reward.id}
                className="p-3 rounded-2xl border border-gray-200 bg-[#F6F8F6] flex items-center justify-between gap-3"
              >
                <div>
                  <h4 className="text-xs font-bold text-[#17211D]">{reward.title}</h4>
                  <p className="text-[11px] text-gray-500">{reward.partner} • {reward.discount}</p>
                  <span className="text-[10px] text-[#176B4D] font-mono font-medium">{reward.expiry}</span>
                </div>

                <button
                  disabled={!canRedeem}
                  onClick={() => alert(`Redeemed Coupon Code: ${reward.code}`)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    canRedeem
                      ? 'bg-[#E8A93A] text-slate-900 hover:bg-[#d4962c] shadow-xs'
                      : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  {reward.pointsRequired} pts
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <PrimaryButton variant="outline" fullWidth onClick={logout} icon={<LogOut className="w-4 h-4" />}>
        Sign Out of Citizen Account
      </PrimaryButton>
    </div>
  );
};
