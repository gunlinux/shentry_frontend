import React, { useState, useEffect, useRef } from 'react';
import { EnvelopeResponse } from '../types';

interface VirtualizedListProps {
  items: EnvelopeResponse[];
  itemHeight: number;
  renderItem: (item: EnvelopeResponse, index: number) => React.ReactNode;
  containerHeight: number;
}

const VirtualizedList: React.FC<VirtualizedListProps> = ({ 
  items, 
  itemHeight, 
  renderItem, 
  containerHeight 
}) => {
  const [visibleStartIndex, setVisibleStartIndex] = useState(0);
  const [visibleEndIndex, setVisibleEndIndex] = useState(10); // Default to show 10 items initially
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Calculate visible items based on scroll position
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    
    const handleScroll = () => {
      const scrollTop = container.scrollTop;
      const startIdx = Math.floor(scrollTop / itemHeight);
      // Add buffer to render items slightly outside the visible area
      const buffer = 5;
      const newStartIdx = Math.max(0, startIdx - buffer);
      const visibleCount = Math.ceil(containerHeight / itemHeight);
      const newEndIdx = Math.min(items.length, startIdx + visibleCount + buffer);
      
      setVisibleStartIndex(newStartIdx);
      setVisibleEndIndex(newEndIdx);
    };
    
    container.addEventListener('scroll', handleScroll);
    handleScroll(); // Set initial visible range
    
    return () => {
      container.removeEventListener('scroll', handleScroll);
    };
  }, [items.length, itemHeight, containerHeight]);
  
  // Calculate the total height of the scrollable area
  const totalHeight = items.length * itemHeight;
  
  // Calculate the height of the top spacer
  const topSpacerHeight = visibleStartIndex * itemHeight;
  
  // Calculate the height of the bottom spacer
  const bottomSpacerHeight = (items.length - visibleEndIndex) * itemHeight;
  
  // Get the items to render
  const itemsToRender = items.slice(visibleStartIndex, visibleEndIndex);
  
  return (
    <div 
      ref={containerRef}
      style={{ 
        height: containerHeight, 
        overflowY: 'auto'
      }}
    >
      {/* Spacer to enable proper scrolling */}
      <div style={{ height: totalHeight, position: 'relative' }}>
        {/* Top spacer to maintain scroll position */}
        <div style={{ height: topSpacerHeight }} />
        
        {/* Visible items */}
        {itemsToRender.map((item, idx) => (
          <div 
            key={item.id || visibleStartIndex + idx} 
            style={{ height: itemHeight }}
          >
            {renderItem(item, visibleStartIndex + idx)}
          </div>
        ))}
        
        {/* Bottom spacer to maintain scroll position */}
        <div style={{ height: bottomSpacerHeight }} />
      </div>
    </div>
  );
};

export default VirtualizedList;