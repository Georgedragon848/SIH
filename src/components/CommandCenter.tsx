import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { X, MapPin, User, AlertTriangle, Clock, ShieldCheck, Wifi, BatteryFull, Bike, Mountain, Plus } from 'lucide-react';
import { ScrollArea } from "@/components/ui/scroll-area";
import { scenarios } from '@/lib/scenarios';

interface CommandCenterProps {
  scenario: string;
  onClose: () => void;
}

const CommandCenter: React.FC<CommandCenterProps> = ({ scenario, onClose }) => {
  const backdropRef = useRef<HTMLDivElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const data = scenarios[scenario];

  useEffect(() => {
    const modal = modalRef.current;
    const backdrop = backdropRef.current;
    if (!modal || !backdrop) return;

    gsap.set(modal, { y: 50, opacity: 0 });
    gsap.to(backdrop, { opacity: 1, duration: 0.3 });
    gsap.to(modal, { y: 0, opacity: 1, duration: 0.5, ease: 'power3.out', delay: 0.1 });
  }, []);

  const handleClose = () => {
    const modal = modalRef.current;
    const backdrop = backdropRef.current;
    if (!modal || !backdrop) return;

    gsap.to(modal, { y: 50, opacity: 0, duration: 0.3, ease: 'power2.in', onComplete: onClose });
    gsap.to(backdrop, { opacity: 0, duration: 0.3 });
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === backdropRef.current) {
      handleClose();
    }
  };

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Bike': return <Bike className="w-5 h-5" />;
      case 'Mountain': return <Mountain className="w-5 h-5" />;
      case 'Plus': return <Plus className="w-5 h-5" />;
      default: return <AlertTriangle className="w-5 h-5" />;
    }
  };

  return (
    <div ref={backdropRef} onClick={handleBackdropClick} className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[999] flex items-center justify-center p-4">
      <div ref={modalRef} className="sim-modal bg-[#0A0A10]/80 border border-white/20 rounded-2xl w-full max-w-4xl h-[90vh] max-h-[800px] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="sim-header p-4 md:p-6 border-b border-white/10 flex justify-between items-center flex-shrink-0">
          <div className="flex items-center gap-4">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${data.iconColor}`}>
              {getIcon(data.icon)}
            </div>
            <div>
              <p className="text-sm text-gray-400">Threat Level</p>
              <p className={`font-bold ${data.threatColor}`}>{data.threatLevel}</p>
            </div>
          </div>
          <button onClick={handleClose} className="text-gray-400 hover:text-white transition-colors p-2 rounded-full bg-white/5 hover:bg-white/10">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <ScrollArea className="w-full flex-1 min-h-0">
          <div className="sim-content-inner p-4 md:p-8">
            <div className="flex justify-between items-center">
              <h2 className="text-xl md:text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#00BFFF] to-[#23D5AB]">
                Live Simulation: <span className="text-white sim-title">{data.title}</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
              {/* Left Column: Map & Vitals */}
              <div className="md:col-span-2 space-y-6">
                {/* Map */}
                <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                  <h3 className="font-bold mb-3 text-gray-300">Real-Time Geolocation</h3>
                  <div className="aspect-video bg-black rounded flex items-center justify-center relative overflow-hidden">
                    <img src="/map-placeholder.png" alt="Map of Uttarakhand" className="w-full h-full object-cover opacity-20" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="map-ping w-4 h-4 bg-red-500 rounded-full animate-ping"></div>
                      <MapPin className="absolute text-red-500 w-8 h-8" />
                    </div>
                    <p className="absolute bottom-2 left-2 text-xs bg-black/50 px-2 py-1 rounded">{data.location}</p>
                  </div>
                </div>

                {/* Vitals */}
                <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                  <h3 className="font-bold mb-4 text-gray-300">Citizen Vitals</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                    <div className="vitals-card">
                      <User className="mx-auto mb-1 text-[#00BFFF]" />
                      <p className="text-xs text-gray-400">Identity</p>
                      <p className="font-semibold text-sm">{data.person.name}</p>
                    </div>
                    <div className="vitals-card">
                      <ShieldCheck className="mx-auto mb-1 text-[#23D5AB]" />
                      <p className="text-xs text-gray-400">Status</p>
                      <p className="font-semibold text-sm">{data.person.status}</p>
                    </div>
                    <div className="vitals-card">
                      <Wifi className="mx-auto mb-1 text-gray-300" />
                      <p className="text-xs text-gray-400">Connectivity</p>
                      <p className="font-semibold text-sm">92%</p>
                    </div>
                    <div className="vitals-card">
                      <BatteryFull className="mx-auto mb-1 text-gray-300" />
                      <p className="text-xs text-gray-400">Device Battery</p>
                      <p className="font-semibold text-sm">78%</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Timeline */}
              <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                <h3 className="font-bold mb-4 text-gray-300">Event Timeline</h3>
                <ul className="space-y-4">
                  {data.timeline.map((item, index) => (
                    <li key={index} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <div className="w-6 h-6 bg-cyan-500/20 rounded-full flex items-center justify-center">
                          <Clock className="w-3 h-3 text-cyan-400" />
                        </div>
                        {index < data.timeline.length - 1 && <div className="w-px flex-grow bg-white/10"></div>}
                      </div>
                      <div>
                        <p className="font-semibold text-sm">{item.action}</p>
                        <p className="text-xs text-gray-400">{item.timestamp}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </ScrollArea>
      </div>
    </div>
  );
};

export default CommandCenter;