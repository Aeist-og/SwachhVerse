import React, { useState } from 'react';
import { MapPin, Navigation, Layers, Compass, ZoomIn, ZoomOut, Truck, AlertCircle, Info } from 'lucide-react';
import { Case, FieldTask } from '../../types';

interface InteractiveMapProps {
  cases?: Case[];
  tasks?: FieldTask[];
  onSelectCase?: (caseId: string) => void;
  height?: string;
  showHeatmap?: boolean;
}

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  cases = [],
  tasks = [],
  onSelectCase,
  height = 'h-72',
  showHeatmap = false,
}) => {
  const [zoom, setZoom] = useState<number>(1);
  const [selectedPin, setSelectedPin] = useState<Case | null>(null);
  const [activeLayer, setActiveLayer] = useState<'standard' | 'satellite' | 'heatmap'>('standard');

  // Indiranagar Map Grid Mock Coordinates
  // Center is approx (12.978, 77.638)
  const mapPoints = cases.map((c) => {
    // Map lat/lng relative to center
    const xPct = Math.min(85, Math.max(15, 50 + (c.location.lng - 77.638) * 1500));
    const yPct = Math.min(85, Math.max(15, 50 - (c.location.lat - 12.978) * 1500));
    return { ...c, xPct, yPct };
  });

  return (
    <div className={`relative w-full ${height} rounded-2xl overflow-hidden border border-gray-200 shadow-inner bg-[#e4ece7] select-none group`}>
      {/* SVG Map Base Layer */}
      <div
        className="w-full h-full relative transition-transform duration-200"
        style={{ transform: `scale(${zoom})` }}
      >
        {/* Map Grid / GIS Roads SVG */}
        <svg className="w-full h-full absolute inset-0 opacity-80" viewBox="0 0 100 100" preserveAspectRatio="none">
          {/* Background Land */}
          <rect width="100" height="100" fill={activeLayer === 'satellite' ? '#1c2826' : '#E8EFEA'} />

          {/* Parks / Water bodies */}
          <circle cx="20" cy="80" r="14" fill={activeLayer === 'satellite' ? '#0f221b' : '#CBE0D5'} />
          <path d="M 0 30 Q 30 20 60 40 T 100 20 L 100 25 Q 60 45 30 25 T 0 35 Z" fill={activeLayer === 'satellite' ? '#103040' : '#B8D8E8'} />

          {/* Ward Boundary lines */}
          <path d="M 10 10 L 90 10 L 90 90 L 10 90 Z" fill="none" stroke="#176B4D" strokeWidth="0.5" strokeDasharray="2,2" opacity="0.5" />

          {/* Main Avenues / Roads */}
          <line x1="10" y1="50" x2="90" y2="50" stroke={activeLayer === 'satellite' ? '#4a5d58' : '#FFFFFF'} strokeWidth="2.5" />
          <line x1="50" y1="10" x2="50" y2="90" stroke={activeLayer === 'satellite' ? '#4a5d58' : '#FFFFFF'} strokeWidth="2.5" />
          <line x1="20" y1="10" x2="80" y2="90" stroke={activeLayer === 'satellite' ? '#3d4d48' : '#F0F4F2'} strokeWidth="1.5" />

          {/* Worker Route Polyline */}
          <polyline
            points="50,50 65,35 75,25"
            fill="none"
            stroke="#248F82"
            strokeWidth="1.2"
            strokeDasharray="2,1"
            className="animate-pulse"
          />
        </svg>

        {/* Heatmap overlay if enabled */}
        {(showHeatmap || activeLayer === 'heatmap') && (
          <div className="absolute inset-0 pointer-events-none opacity-50 bg-radial from-red-500/30 via-amber-400/20 to-transparent" />
        )}

        {/* Truck Marker (Live Worker) */}
        <div
          className="absolute z-20 -translate-x-1/2 -translate-y-1/2 transition-all duration-700 cursor-pointer"
          style={{ top: '35%', left: '65%' }}
          title="Sanitation Vehicle KA-01-GA-4402 (Ramesh Kumar)"
        >
          <div className="relative">
            <span className="absolute -inset-1 rounded-full bg-[#248F82]/30 animate-ping" />
            <div className="w-7 h-7 rounded-full bg-[#248F82] text-white flex items-center justify-center shadow-lg border-2 border-white">
              <Truck className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* Case Location Pins */}
        {mapPoints.map((pt) => {
          const isCritical = pt.priority === 'critical';
          const isResolved = pt.status === 'resolved';

          return (
            <div
              key={pt.id}
              onClick={() => {
                setSelectedPin(pt);
                if (onSelectCase) onSelectCase(pt.id);
              }}
              className="absolute z-20 -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-transform hover:scale-125"
              style={{ top: `${pt.yPct}%`, left: `${pt.xPct}%` }}
            >
              <div className="relative group/pin">
                {isCritical && (
                  <span className="absolute -inset-2 rounded-full bg-red-500/40 animate-ping" />
                )}

                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-white shadow-md border-2 border-white font-bold text-xs ${
                    isResolved
                      ? 'bg-[#176B4D]'
                      : isCritical
                      ? 'bg-[#C94A4A]'
                      : pt.priority === 'high'
                      ? 'bg-[#E8A93A] text-slate-900'
                      : 'bg-[#3978A8]'
                  }`}
                >
                  <MapPin className="w-4 h-4 fill-current stroke-white" />
                </div>

                {/* Hover Tooltip */}
                <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-1 hidden group-hover/pin:block bg-gray-900 text-white text-[10px] py-1 px-2 rounded whitespace-nowrap z-30 shadow-lg">
                  #{pt.id} - {pt.title}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Map Controls Overlay */}
      <div className="absolute top-3 right-3 z-30 flex flex-col gap-1.5 bg-white/90 backdrop-blur-xs p-1.5 rounded-xl border border-gray-200 shadow-sm">
        <button
          onClick={() => setZoom((z) => Math.min(z + 0.3, 2))}
          className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-700"
          title="Zoom In"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          onClick={() => setZoom((z) => Math.max(z - 0.3, 0.8))}
          className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-700"
          title="Zoom Out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button
          onClick={() =>
            setActiveLayer((l) => (l === 'standard' ? 'satellite' : l === 'satellite' ? 'heatmap' : 'standard'))
          }
          className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-700"
          title="Toggle GIS Layer"
        >
          <Layers className="w-4 h-4" />
        </button>
      </div>

      {/* Ward Badge */}
      <div className="absolute bottom-3 left-3 z-30 bg-white/90 backdrop-blur-xs px-2.5 py-1 rounded-xl border border-gray-200 shadow-sm text-[11px] font-semibold text-[#176B4D] flex items-center gap-1.5">
        <Navigation className="w-3.5 h-3.5 text-[#248F82]" />
        <span>Ward 14 - Indiranagar Precinct</span>
      </div>

      {/* Selected Pin Details Popup */}
      {selectedPin && (
        <div className="absolute bottom-3 right-3 left-3 sm:left-auto z-40 bg-white p-3 rounded-2xl shadow-xl border border-gray-200 max-w-xs animate-slide-up">
          <div className="flex justify-between items-start mb-1">
            <span className="text-[10px] font-mono text-gray-500 font-bold">#{selectedPin.id}</span>
            <button onClick={() => setSelectedPin(null)} className="text-gray-400 hover:text-gray-600 text-xs">✕</button>
          </div>
          <h4 className="text-xs font-bold text-[#17211D] line-clamp-1">{selectedPin.title}</h4>
          <p className="text-[11px] text-[#66736C] line-clamp-1 mt-0.5">{selectedPin.location.address}</p>
          <div className="mt-2 pt-2 border-t border-gray-100 flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold text-[#176B4D]">{selectedPin.status.replace('_', ' ')}</span>
            {onSelectCase && (
              <button
                onClick={() => onSelectCase(selectedPin.id)}
                className="text-[10px] text-white bg-[#176B4D] px-2 py-1 rounded-lg font-medium"
              >
                Inspect
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
