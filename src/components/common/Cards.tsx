import React from 'react';
import { MapPin, Clock, Scale, ArrowRight, UserCheck, ShieldAlert, CheckCircle2, ChevronRight, Truck } from 'lucide-react';
import { Case, FieldTask, WasteBatch } from '../../types';
import { StatusChip } from './StatusChip';

interface CardProps {
  onClick?: () => void;
  className?: string;
}

// Case Card
export const CaseCard: React.FC<{ caseItem: Case } & CardProps> = ({ caseItem, onClick, className = '' }) => {
  const formattedDate = new Date(caseItem.reportedAt).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });

  const priorityColors = {
    low: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    medium: 'bg-amber-50 text-amber-700 border-amber-200',
    high: 'bg-orange-50 text-orange-700 border-orange-200',
    critical: 'bg-red-50 text-red-700 border-red-200 font-bold',
  };

  const categoryLabels: Record<string, string> = {
    dry: 'Dry Waste',
    wet: 'Wet / Organic',
    e_waste: 'E-Waste',
    hazardous: 'Hazardous Chemical',
    construction: 'C&D Debris',
    overflow_bin: 'Overflow Bin',
  };

  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-2xl border border-gray-200/80 p-3.5 shadow-sm hover:shadow-md transition-all cursor-pointer active:scale-[0.99] group ${className}`}
    >
      <div className="flex gap-3">
        {/* Photo Thumbnail */}
        <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-gray-100 shrink-0 border border-gray-200">
          <img
            src={caseItem.imageUrl}
            alt={caseItem.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
          <span className="absolute bottom-1 right-1 text-[9px] bg-black/70 text-white px-1.5 py-0.5 rounded-md font-mono backdrop-blur-xs">
            ~{caseItem.estimatedKg} kg
          </span>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-1 mb-1">
            <span className="text-[10px] font-mono text-[#66736C] font-semibold tracking-wider">
              #{caseItem.id}
            </span>
            <StatusChip status={caseItem.status} size="sm" />
          </div>

          <h3 className="text-sm font-semibold text-[#17211D] line-clamp-1 group-hover:text-[#176B4D] transition-colors">
            {caseItem.title}
          </h3>

          <div className="flex items-center gap-1 text-[11px] text-[#66736C] mt-1 line-clamp-1">
            <MapPin className="w-3.5 h-3.5 shrink-0 text-[#248F82]" />
            <span className="truncate">{caseItem.location.address}</span>
          </div>

          <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-100 text-[11px]">
            <span className={`px-2 py-0.5 rounded-md border text-[10px] uppercase tracking-wide font-medium ${priorityColors[caseItem.priority]}`}>
              {caseItem.priority}
            </span>

            <span className="text-gray-400 font-normal flex items-center gap-1 text-[10px]">
              <Clock className="w-3 h-3 text-gray-400" />
              {formattedDate}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

// Task Card
export const TaskCard: React.FC<{ task: FieldTask } & CardProps> = ({ task, onClick, className = '' }) => {
  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-2xl border border-gray-200 p-4 shadow-sm hover:shadow-md transition-all cursor-pointer ${className}`}
    >
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded-md bg-[#248F82]/10 text-[#248F82] font-mono text-[10px] font-bold">
            {task.id}
          </span>
          <span className="text-xs font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200 uppercase tracking-wide">
            {task.priority} SLA
          </span>
        </div>
        <StatusChip status={task.status} size="sm" />
      </div>

      <h3 className="text-sm font-semibold text-[#17211D] mb-1">{task.title}</h3>

      <div className="flex items-center gap-1.5 text-xs text-[#66736C] mb-3">
        <MapPin className="w-3.5 h-3.5 text-[#248F82] shrink-0" />
        <span className="truncate">{task.location.address}</span>
      </div>

      {task.beforePhoto && (
        <div className="relative h-28 rounded-xl overflow-hidden mb-3 bg-gray-100 border border-gray-200">
          <img src={task.beforePhoto} alt="Site before clearance" className="w-full h-full object-cover" />
          <span className="absolute top-2 left-2 bg-black/60 text-white text-[10px] px-2 py-0.5 rounded-md backdrop-blur-xs font-medium">
            Evidence Before
          </span>
        </div>
      )}

      <div className="flex items-center justify-between pt-2 border-t border-gray-100 text-xs">
        <span className="text-gray-500 flex items-center gap-1 text-[11px]">
          <Truck className="w-3.5 h-3.5 text-[#176B4D]" />
          Assigned to: <span className="font-medium text-gray-800">{task.workerName}</span>
        </span>
        <ChevronRight className="w-4 h-4 text-[#176B4D]" />
      </div>
    </div>
  );
};

// Waste Batch Card
export const WasteBatchCard: React.FC<{ batch: WasteBatch } & CardProps> = ({ batch, onClick, className = '' }) => {
  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-2xl border border-gray-200 p-4 shadow-sm hover:shadow-md transition-all cursor-pointer ${className}`}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="font-mono text-xs font-bold text-purple-800 bg-purple-50 px-2.5 py-0.5 rounded-md border border-purple-200">
          {batch.id}
        </span>
        <StatusChip status={batch.status} size="sm" />
      </div>

      <div className="flex items-baseline justify-between my-2">
        <div>
          <p className="text-[11px] text-[#66736C] uppercase tracking-wider font-medium">Batch Weight</p>
          <p className="text-2xl font-bold text-[#17211D]">{batch.weightKg} <span className="text-sm font-medium text-gray-500">kg</span></p>
        </div>

        {batch.recoveryRate && (
          <div className="text-right">
            <p className="text-[11px] text-[#66736C] uppercase tracking-wider font-medium">Recovery Yield</p>
            <p className="text-lg font-bold text-[#2E8B57]">{batch.recoveryRate}%</p>
          </div>
        )}
      </div>

      <div className="bg-[#F6F8F6] p-2.5 rounded-xl border border-gray-200/80 text-xs text-gray-700 space-y-1 mb-2">
        <div className="flex justify-between">
          <span className="text-gray-500">Ward:</span>
          <span className="font-medium">{batch.pickupWard}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">Collector:</span>
          <span className="font-medium text-right truncate max-w-[180px]">{batch.collectedBy}</span>
        </div>
        {batch.facilityName && (
          <div className="flex justify-between">
            <span className="text-gray-500">Facility:</span>
            <span className="font-medium text-[#176B4D] truncate max-w-[180px]">{batch.facilityName}</span>
          </div>
        )}
      </div>

      {batch.segregationBreakdown && (
        <div className="mt-2 pt-2 border-t border-gray-100 flex flex-wrap gap-1.5 text-[10px]">
          {batch.segregationBreakdown.plasticKg > 0 && (
            <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded-md border border-blue-100">
              Plastic: {batch.segregationBreakdown.plasticKg}kg
            </span>
          )}
          {batch.segregationBreakdown.organicKg > 0 && (
            <span className="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-md border border-emerald-100">
              Organic: {batch.segregationBreakdown.organicKg}kg
            </span>
          )}
          {batch.segregationBreakdown.metalKg > 0 && (
            <span className="bg-gray-100 text-gray-700 px-2 py-0.5 rounded-md border border-gray-200">
              Metal: {batch.segregationBreakdown.metalKg}kg
            </span>
          )}
        </div>
      )}
    </div>
  );
};

// Metric Card
export const MetricCard: React.FC<{
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  trend?: string;
  trendType?: 'positive' | 'negative' | 'neutral';
  colorBg?: string;
}> = ({ title, value, subtitle, icon, trend, trendType = 'positive', colorBg = 'bg-white' }) => {
  return (
    <div className={`${colorBg} rounded-2xl border border-gray-200/80 p-4 shadow-xs flex flex-col justify-between`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-semibold text-[#66736C] uppercase tracking-wider">{title}</span>
        <div className="p-2 rounded-xl bg-[#176B4D]/10 text-[#176B4D]">{icon}</div>
      </div>

      <div>
        <div className="text-2xl font-bold text-[#17211D] tracking-tight">{value}</div>
        {subtitle && <p className="text-xs text-[#66736C] mt-0.5">{subtitle}</p>}
      </div>

      {trend && (
        <div className="mt-2 pt-2 border-t border-gray-100 flex items-center text-[11px] font-medium">
          <span className={trendType === 'positive' ? 'text-[#2E8B57]' : trendType === 'negative' ? 'text-[#C94A4A]' : 'text-gray-500'}>
            {trend}
          </span>
          <span className="text-gray-400 ml-1.5">vs last week</span>
        </div>
      )}
    </div>
  );
};

// Evidence Card
export const EvidenceCard: React.FC<{
  beforeUrl?: string;
  afterUrl?: string;
  title: string;
  timestamp?: string;
}> = ({ beforeUrl, afterUrl, title, timestamp }) => {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-3 shadow-xs">
      <h4 className="text-xs font-bold text-[#17211D] mb-2">{title}</h4>
      <div className="grid grid-cols-2 gap-2">
        <div className="relative rounded-xl overflow-hidden h-28 bg-gray-100 border border-gray-200">
          {beforeUrl ? (
            <img src={beforeUrl} alt="Before clearance" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">No Image</div>
          )}
          <span className="absolute bottom-1 left-1 bg-red-600/90 text-white text-[9px] px-1.5 py-0.5 rounded font-medium">
            BEFORE
          </span>
        </div>

        <div className="relative rounded-xl overflow-hidden h-28 bg-emerald-950/20 border border-emerald-300">
          {afterUrl ? (
            <img src={afterUrl} alt="After clearance" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-2 text-center text-xs text-emerald-700 bg-emerald-50 font-medium">
              <span>Pending Action</span>
            </div>
          )}
          {afterUrl && (
            <span className="absolute bottom-1 left-1 bg-emerald-700/90 text-white text-[9px] px-1.5 py-0.5 rounded font-medium">
              AFTER
            </span>
          )}
        </div>
      </div>
      {timestamp && <p className="text-[10px] text-gray-400 mt-2 text-right">{timestamp}</p>}
    </div>
  );
};
