import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mountain, Bike, Plus } from 'lucide-react';

import PhoneMockup from '../components/PhoneMockup';
import DataVisualization from '../components/DataVisualization';
import NeuralNet from '../components/NeuralNet';
import CommandCenter from '../components/CommandCenter';

const Index = () => {
  const [activeScenario, setActiveScenario] = useState('trekker');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalScenario, setModalScenario] = useState('');

  const handleSimulateClick = (scenario: string) => {
    setActiveScenario(scenario);
    setModalScenario(scenario);
    setIsModalOpen(true);
  };

  return (
    <div className="bg-[#0A0A10] min-h-screen text-white font-sans p-4 sm:p-6 lg:p-8">
      {isModalOpen && <CommandCenter scenario={modalScenario} onClose={() => setIsModalOpen(false)} />}
      
      <main className="max-w-7xl mx-auto">
        <header className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
            Project Suraksha
          </h1>
          <p className="mt-4 text-lg text-gray-400 max-w-3xl mx-auto">
            A decentralized identity and real-time monitoring platform for enhanced safety in Uttarakhand.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          <div className="lg:col-span-3 space-y-6">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="bg-white/5 p-6 rounded-xl border border-white/10"
            >
              <h3 className="text-lg font-bold mb-4 text-gray-200">Digital Identity</h3>
              <PhoneMockup />
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="bg-white/5 p-6 rounded-xl border border-white/10"
            >
              <h3 className="text-lg font-bold mb-4 text-gray-200">Run Simulations</h3>
              <div className="space-y-3">
                <button onClick={() => handleSimulateClick('trekker')} className="w-full flex items-center gap-3 p-3 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 transition-all">
                  <Mountain className="w-5 h-5 text-blue-400" />
                  <span className="font-semibold">Trekker Off-Route</span>
                </button>
                <button onClick={() => handleSimulateClick('biker')} className="w-full flex items-center gap-3 p-3 rounded-lg bg-orange-500/10 hover:bg-orange-500/20 border border-orange-500/30 transition-all">
                  <Bike className="w-5 h-5 text-orange-400" />
                  <span className="font-semibold">Restricted Zone Entry</span>
                </button>
                <button onClick={() => handleSimulateClick('medical')} className="w-full flex items-center gap-3 p-3 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 transition-all">
                  <Plus className="w-5 h-5 text-red-400" />
                  <span className="font-semibold">Medical SOS</span>
                </button>
              </div>
            </motion.div>
          </div>

          <div className="lg:col-span-9 space-y-6">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="bg-white/5 p-6 rounded-xl border border-white/10"
            >
              <h3 className="text-lg font-bold text-gray-200">Live Monitoring</h3>
              <DataVisualization scenario={activeScenario} />
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.6 }}
              className="bg-black/20 p-6 rounded-xl border border-white/10 h-96"
            >
              <h3 className="text-lg font-bold mb-4 text-gray-200">Decentralized Network Activity</h3>
              <div className="w-full h-[calc(100%-2rem)] text-cyan-400">
                <NeuralNet />
              </div>
            </motion.div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Index;