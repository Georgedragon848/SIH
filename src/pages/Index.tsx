import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import DustFormationEffect from '../components/DustFormationEffect';

const Index = () => {
  const [loading, setLoading] = useState(true);
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    // Simulate loading time
    const timer = setTimeout(() => {
      setLoading(false);
    }, 5500); // Corresponds to the animation duration in DustFormationEffect

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!loading) {
      // Delay showing content to allow fade out of canvas
      const timer = setTimeout(() => {
        setShowContent(true);
      }, 500); // Should be less than the fade-out duration
      return () => clearTimeout(timer);
    }
  }, [loading]);

  // Animation variants for the container
  const sentenceVariants = {
    hidden: { opacity: 1 },
    visible: {
      opacity: 1,
      transition: {
        delay: 0.5,
        staggerChildren: 0.08,
      },
    },
  };

  // Animation variants for each word
  const wordVariants = {
    hidden: { y: 100, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.8,
        ease: [0.6, 0.01, 0.05, 0.95] as const,
      },
    },
  };

  const line = "Absolute Peace of Mind.";
  const words = line.split(" ");

  return (
    <div className="bg-[#030014] min-h-screen text-white font-sans">
      {loading && <DustFormationEffect onComplete={() => setLoading(false)} />}
      
      {showContent && (
        <main className="container mx-auto px-4 pt-24 md:pt-32">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tighter leading-tight md:leading-tight">
              <div className="hero-line overflow-hidden pb-2"><span className="inline-block">Real-time Threat Detection.</span></div>
              <div className="hero-line overflow-hidden pb-2"><span className="inline-block">Proactive Response.</span></div>
              <motion.div
                className="hero-line overflow-hidden"
                variants={sentenceVariants}
                initial="hidden"
                animate="visible"
              >
                {words.map((word, index) => (
                  <motion.span
                    key={index}
                    variants={wordVariants}
                    className="inline-block text-transparent bg-clip-text bg-gradient-to-r from-[#00BFFF] to-[#23D5AB] md:text-5xl lg:text-6xl mr-3"
                  >
                    {word}
                  </motion.span>
                ))}
              </motion.div>
            </h1>
            <p className="mt-8 max-w-2xl mx-auto text-lg md:text-xl text-gray-400">
              Project Suraksha leverages next-generation technology to create a proactive safety net for citizens and tourists in Uttarakhand.
            </p>
            <div className="mt-10 flex justify-center gap-4">
              <button className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-8 rounded-full transition-all duration-300 transform hover:scale-105">
                Get Started
              </button>
              <button className="border border-gray-600 hover:bg-gray-800 text-gray-300 font-semibold py-3 px-8 rounded-full transition-all duration-300 transform hover:scale-105">
                Learn More
              </button>
            </div>
          </div>
        </main>
      )}
    </div>
  );
};

export default Index;