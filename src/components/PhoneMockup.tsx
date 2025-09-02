import React from 'react';
import { User, Wifi, BatteryFull, ShieldCheck, MapPin, Sun } from 'lucide-react';

const PhoneMockup = () => {
  return (
    <div className="phone-frame w-56 h-[450px] rounded-3xl bg-gray-800 p-2 shadow-2xl mx-auto" style={{ transformStyle: 'preserve-3d' }}>
      <div className="phone-screen w-full h-full rounded-2xl bg-[#0A0A10] overflow-hidden relative flex flex-col text-white" style={{ transform: 'translateZ(20px)' }}>
        {/* Status Bar */}
        <div className="phone-ui-layer absolute top-0 left-0 w-full p-3 flex justify-between items-center" style={{ transform: 'translateZ(40px)' }}>
          <span className="text-xs font-semibold">9:41</span>
          <div className="flex items-center gap-1">
            <Wifi size={12} />
            <BatteryFull size={14} />
          </div>
        </div>

        {/* Content */}
        <div className="flex-grow flex flex-col items-center justify-start p-4 pt-12">
            <div className="phone-ui-layer w-24 h-24 rounded-full bg-gradient-to-br from-[#00BFFF]/30 to-[#23D5AB]/30 flex items-center justify-center border-2 border-cyan-400/50" style={{ transform: 'translateZ(60px)' }}>
                <User className="w-12 h-12" />
            </div>
            <div className="phone-ui-layer text-center mt-4" style={{ transform: 'translateZ(50px)' }}>
                <h4 className="font-bold text-lg">Aarav Sharma</h4>
                <p className="text-xs text-gray-400">UID: 1234 5678 9012</p>
            </div>
            
            <div className="phone-ui-layer w-full bg-white/5 border border-white/10 rounded-lg p-3 mt-6 text-xs" style={{ transform: 'translateZ(40px)' }}>
                <div className="flex justify-between items-center">
                    <span className="font-semibold text-gray-300">Safety Score</span>
                    <span className="font-bold text-lg text-green-400">98/100</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-1.5 mt-1">
                    <div className="bg-gradient-to-r from-green-500 to-cyan-400 h-1.5 rounded-full" style={{ width: '98%' }}></div>
                </div>
            </div>

            <div className="phone-ui-layer w-full mt-4 space-y-2 text-xs" style={{ transform: 'translateZ(30px)' }}>
                <div className="flex items-center justify-between bg-white/5 p-2 rounded-md">
                    <div className="flex items-center">
                        <ShieldCheck size={14} className="mr-2 text-cyan-400" />
                        <span>KYC Status</span>
                    </div>
                    <span className="font-bold text-green-400">Verified</span>
                </div>
                <div className="bg-white/5 p-2 rounded-md">
                    <div className="flex items-center mb-1">
                        <Sun size={14} className="mr-2 text-yellow-400" />
                        <span>Today's Itinerary</span>
                    </div>
                    <div className="flex items-center text-gray-400">
                        <MapPin size={12} className="mr-2" />
                        <span>{'Rishikesh -> Devprayag'}</span>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default PhoneMockup;