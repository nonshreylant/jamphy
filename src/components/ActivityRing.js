"use client";

// Premium circular progress indicator for daily prep goals
import { useEffect, useState } from "react";
import { motion, useSpring, useTransform } from "framer-motion";

export default function ActivityRing({ percentage = 0, size = 120, strokeWidth = 6, onClick }) {
  const [isClient, setIsClient] = useState(false);
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;

  const animatedPercentage = useSpring(0, {
    stiffness: 50,
    damping: 15,
  });

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    animatedPercentage.set(percentage > 100 ? 100 : percentage);
  }, [percentage, animatedPercentage]);

  const strokeDashoffset = useTransform(
    animatedPercentage,
    (v) => circumference - (v / 100) * circumference
  );

  const isComplete = percentage >= 100;
  const strokeColor = isComplete ? "#34d399" : "#ffffff";

  return (
    <div
      onClick={onClick}
      className="relative flex items-center justify-center cursor-pointer transition-transform hover:scale-[1.03]"
      style={{
        width: size,
        height: size,
      }}
    >
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background Circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="rgba(255, 255, 255, 0.1)"
          strokeWidth={strokeWidth}
        />
        {/* Foreground Circle */}
        {isClient && (
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
          />
        )}
      </svg>
      <div className="absolute flex flex-col items-center justify-center text-center">
        <span className="text-2xl font-light text-white leading-none tabular-nums">
          {Math.round(percentage)}%
        </span>
        <span className="text-[10px] text-zinc-500 font-medium uppercase tracking-[0.2em] mt-1">
          Goal
        </span>
      </div>
    </div>
  );
}
