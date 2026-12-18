import React, { useRef, useState, MouseEvent } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  glareOpacity?: number;
  maxTilt?: number;
  scale?: number;
}

export default function TiltCard({
  children,
  className = '',
  onClick,
  glareOpacity = 0.18,
  maxTilt = 10,
  scale = 1.02,
}: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [isHovered, setIsHovered] = useState(false);

  // Motion values for normalized mouse (-0.5 to 0.5)
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // Smooth physical springs
  const springConfig = { damping: 20, stiffness: 260, mass: 0.6 };
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [maxTilt, -maxTilt]), springConfig);
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-maxTilt, maxTilt]), springConfig);
  const cardScale = useSpring(isHovered ? scale : 1, springConfig);

  // Glare position in percentages (0% to 100%)
  const [glarePos, setGlarePos] = useState({ x: 50, y: 50 });

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    // Normalized from -0.5 to 0.5
    x.set(mouseX / rect.width - 0.5);
    y.set(mouseY / rect.height - 0.5);

    setGlarePos({
      x: (mouseX / rect.width) * 100,
      y: (mouseY / rect.height) * 100,
    });
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={cardRef}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{
        transformPerspective: 900,
        rotateX,
        rotateY,
        scale: cardScale,
      }}
      className={`relative squircle-card transition-shadow duration-300 ${
        isHovered ? 'shadow-elevated' : 'shadow-card'
      } ${className}`}
    >
      {/* Crisp Vector Content Layer (no preserve-3d / translateZ bitmap blur; native sharp at rest) */}
      <div className="relative z-10 w-full h-full">
        {children}
      </div>

      {/* Dynamic Specular Spotlight / Glare Sheen Layer */}
      <motion.div
        animate={{ opacity: isHovered ? glareOpacity : 0 }}
        transition={{ duration: 0.2 }}
        className="pointer-events-none absolute inset-0 z-20 squircle-card overflow-hidden transition-opacity"
        style={{
          background: `radial-gradient(circle 320px at ${glarePos.x}% ${glarePos.y}%, rgba(255, 255, 255, 0.35), transparent 75%)`,
        }}
      />

      {/* Ambient Theme Border Glow */}
      <div
        className={`pointer-events-none absolute -inset-[1px] squircle-card border border-emerald-500/25 dark:border-emerald-400/35 transition-opacity duration-300 ${
          isHovered ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </motion.div>
  );
}
