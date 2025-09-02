import React, { useEffect, useRef } from 'react';

const PreloaderGrid = () => {
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!gridRef.current || gridRef.current.children.length > 0) return;
    
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < 400; i++) {
      const div = document.createElement('div');
      div.className = 'grid-item';
      fragment.appendChild(div);
    }
    gridRef.current.appendChild(fragment);
  }, []);

  return <div ref={gridRef} className="absolute inset-0 grid grid-cols-20 grid-rows-20 w-full h-full z-0"></div>;
};

export default PreloaderGrid;