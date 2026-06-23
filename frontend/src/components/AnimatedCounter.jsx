import React, { useEffect, useState } from 'react';

// Formats number to currency style if requested, or adds commas
export default function AnimatedCounter({ value, duration = 1000, isCurrency = false }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTime;
    const target = parseFloat(value) || 0;
    
    if (target === 0) {
      setCount(0);
      return;
    }

    const easeOutQuart = (t) => 1 - Math.pow(1 - t, 4);

    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      
      setCount(target * easeOutQuart(progress));

      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        setCount(target);
      }
    };

    window.requestAnimationFrame(step);
  }, [value, duration]);

  const format = (num) => {
    if (isCurrency) {
      if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)}Cr`;
      if (num >= 100000) return `₹${(num / 100000).toFixed(2)}L`;
      if (num >= 1000) return `₹${(num / 1000).toFixed(1)}K`;
      return `₹${Math.round(num)}`;
    }
    return Math.round(num).toLocaleString('en-IN');
  };

  return <span>{format(count)}</span>;
}
