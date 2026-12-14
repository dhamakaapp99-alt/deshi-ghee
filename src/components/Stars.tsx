'use client';
import { Star } from 'lucide-react';
import type { RatingStat } from '../lib/types';

export function StarRow({ value }: { value: number }) {
  return (
    <span className="inline-flex" role="img" aria-label={`${value} / 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} aria-hidden="true" className={`w-4 h-4 ${n <= Math.round(value) ? 'fill-[#B8862D] text-[#B8862D]' : 'text-[#D8CCB6]'}`} />
      ))}
    </span>
  );
}
export function Stars({ stat, className = '' }: { stat: RatingStat; className?: string }) {
  return (
    <p className={`flex items-center gap-1.5 text-xs text-[#55625B] tabular-nums ${className}`}>
      <StarRow value={stat.avg} /> {stat.avg.toFixed(1)} ({stat.count})
    </p>
  );
}
