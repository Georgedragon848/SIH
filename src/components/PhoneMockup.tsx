import React from 'react';
import { User, Wifi, BatteryFull } from 'lucide-react';

const PhoneMockup = () => {
  return (
    <div className="phone-frame w-48 h-96 rounded-3xl bg-gray-800 p-2 shadow-2xl mx-auto" style={{ transformStyle: 'preserve-3d' }}>
      <div className="phone-screen w-full h-full rounded-2xl bg-[#0A0A10] overflow-hidden relative flex flex-col" style={{ transform: 'translateZ(20px)' }}>
        {/* Status Bar */}
        <div className="phone-ui-layer absolute top-0 left-0 w-full p-2 flex justify-between items-center" style={{ transform: 'translateZ(40px)' }}>
          <span className="text-xs text-white/80">9:41 AM</span>
          <div className="flex items-center gap-1">
            <Wifi size={12} className="text-white/80" />
            <BatteryFull size={14} className="text-white/80" />
          </div>
        </div>

        {/* Content */}
        <div className="flex-grow flex flex-col items-center justify-center p-4">
            <div className="phone-ui-layer w-24 h-24 rounded-full bg-gradient-to-br from-[#00BFFF]/30 to-[#23D5AB]/30 flex items-center justify-center" style={{ transform: 'translateZ(60px)' }}>
                <User className="w-12 h-12 text-white" />
            </div>
            <div className="phone-ui-layer text-center mt-4" style={{ transform: 'translateZ(50px)' }}>
                <h4 className="font-bold text-white">Aarav Sharma</h4>
                <p className="text-xs text-gray-400">UID: 1234 5678 9012</p>
            </div>
        </div>
      </div>
    </div>
  );
};

export default PhoneMockup;