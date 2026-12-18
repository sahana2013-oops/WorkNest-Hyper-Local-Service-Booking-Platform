import React from 'react';
import { motion } from 'framer-motion';

interface OdometerDigitProps {
  digit: string;
  height?: number;
}

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

function OdometerDigit({ digit, height = 28 }: OdometerDigitProps) {
  const num = parseInt(digit, 10);
  const isNumber = !isNaN(num);

  if (!isNumber) {
    return (
      <span className="inline-block select-none" style={{ height }}>
        {digit}
      </span>
    );
  }

  return (
    <span
      className="inline-block overflow-hidden relative select-none tabular-nums"
      style={{ height, verticalAlign: 'top' }}
    >
      <motion.span
        initial={false}
        animate={{ y: -num * height }}
        transition={{
          type: 'spring',
          stiffness: 340,
          damping: 28,
          mass: 0.8,
        }}
        className="flex flex-col items-center"
      >
        {DIGITS.map((d) => (
          <span
            key={d}
            style={{ height, lineHeight: `${height}px` }}
            className="flex items-center justify-center font-bold"
          >
            {d}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

interface OdometerTickerProps {
  value: string | number;
  className?: string;
  height?: number;
}

export default function OdometerTicker({
  value,
  className = '',
  height = 28,
}: OdometerTickerProps) {
  const chars = String(value).split('');

  return (
    <span className={`inline-flex items-center font-mono ${className}`}>
      {chars.map((char, index) => (
        <OdometerDigit key={`${index}-${char}`} digit={char} height={height} />
      ))}
    </span>
  );
}
