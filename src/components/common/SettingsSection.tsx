import React, { useState } from 'react';
import { 
  Settings, 
  Wifi, 
  Smartphone, 
  Database, 
  ShieldCheck, 
  RefreshCw, 
  Bell, 
  Info, 
  Moon, 
  Sun 
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PrimaryButton, SecondaryButton } from './Buttons';

export const SettingsSection: React.FC = () => {
  const { realtimeState } = useApp();

  const [pushNotifs, setPushNotifs] = useState(true);
  const [geoTracking, setGeoTracking] = useState(true);

  return (
    <div className="p-4 max-w-lg mx-auto pb-20 space-y-4">
      <div>
        <h2 className="text-lg font-bold text-[#17211D]">Application Settings</h2>
        <p className="text-xs text-[#66736C]">System diagnostics, realtime status, and UI controls</p>
      </div>

      {/* Realtime Engine Status */}
      <div className="bg-white p-4 rounded-3xl border border-gray-200/80 shadow-xs space-y-3">
        <h3 className="text-xs font-bold text-[#17211D] uppercase tracking-wider flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <Wifi className="w-4 h-4 text-[#176B4D]" /> Realtime Sync Engine
          </span>
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase border ${
            realtimeState === 'LIVE' 
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
              : realtimeState === 'RECONNECTING' 
              ? 'bg-amber-50 text-amber-700 border-amber-200' 
              : 'bg-red-50 text-red-700 border-red-200'
          }`}>
            ● {realtimeState}
          </span>
        </h3>

        <div className="bg-[#F6F8F6] p-3 rounded-2xl border border-gray-200 text-xs text-gray-700 space-y-1">
          <p><strong>Channel:</strong> Server-Sent Events (SSE) / EventSource</p>
          <p><strong>Status:</strong> {realtimeState === 'LIVE' ? 'Connected to SwachhVerse Event Bus' : 'Fallback local polling active'}</p>
          <p><strong>Sync Interval:</strong> Instantaneous push on state mutations</p>
        </div>
      </div>

      {/* Preferences Switches */}
      <div className="bg-white p-4 rounded-3xl border border-gray-200/80 shadow-xs space-y-3">
        <h3 className="text-xs font-bold text-[#17211D] uppercase tracking-wider flex items-center gap-2">
          <Bell className="w-4 h-4 text-[#176B4D]" /> Notifications & Permissions
        </h3>

        <div className="space-y-2">
          <div className="flex items-center justify-between p-2.5 rounded-2xl bg-[#F6F8F6] border border-gray-200 text-xs">
            <div>
              <p className="font-bold text-[#17211D]">Push Alerts on Case Status Update</p>
              <p className="text-[10px] text-gray-500">Receive alerts when case timeline moves</p>
            </div>
            <button
              onClick={() => setPushNotifs(!pushNotifs)}
              className={`w-10 h-5 rounded-full transition-colors relative ${pushNotifs ? 'bg-[#176B4D]' : 'bg-gray-300'}`}
            >
              <span className={`w-4 h-4 rounded-full bg-white absolute top-0.5 transition-transform ${pushNotifs ? 'right-0.5' : 'left-0.5'}`} />
            </button>
          </div>

          <div className="flex items-center justify-between p-2.5 rounded-2xl bg-[#F6F8F6] border border-gray-200 text-xs">
            <div>
              <p className="font-bold text-[#17211D]">Background GPS Location Fix</p>
              <p className="text-[10px] text-gray-500">Required for worker en-route navigation</p>
            </div>
            <button
              onClick={() => setGeoTracking(!geoTracking)}
              className={`w-10 h-5 rounded-full transition-colors relative ${geoTracking ? 'bg-[#176B4D]' : 'bg-gray-300'}`}
            >
              <span className={`w-4 h-4 rounded-full bg-white absolute top-0.5 transition-transform ${geoTracking ? 'right-0.5' : 'left-0.5'}`} />
            </button>
          </div>
        </div>
      </div>

      {/* About Municipal Platform */}
      <div className="bg-emerald-900 text-white p-4 rounded-3xl shadow-md space-y-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-300" />
          <h3 className="text-xs font-bold uppercase tracking-wider">SwachhVerse Urban Sanitation Platform</h3>
        </div>
        <p className="text-xs text-emerald-100 leading-relaxed">
          Role-based Sanitation and Waste-Management Traceable Chain Architecture. Designed for Smart Cities, Urban Local Bodies (ULB), and Municipalities.
        </p>
      </div>
    </div>
  );
};
