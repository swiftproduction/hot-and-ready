'use client';

import { motion } from 'framer-motion';

interface ProgressBarProps {
  current: number;
  total: number;
  label?: string;
}

export function ProgressBar({ current, total, label }: ProgressBarProps) {
  const progress = total > 0 ? ((total - current) / total) * 100 : 0;

  return (
    <div className="w-full max-w-sm mx-auto mb-6">
      {label && (
        <p className="text-sm text-gray-500 text-center mb-2">{label}</p>
      )}
      <div className="flex items-center gap-3">
        <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-coral-400 to-coral-500 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
        <span className="text-sm font-medium text-gray-600 w-16 text-right">
          {total - current} / {total}
        </span>
      </div>
    </div>
  );
}
