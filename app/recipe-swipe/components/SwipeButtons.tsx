'use client';

import { motion } from 'framer-motion';
import { X, Heart, RotateCcw } from 'lucide-react';

interface SwipeButtonsProps {
  onLeft: () => void;
  onRight: () => void;
  onUndo?: () => void;
  leftLabel?: string;
  rightLabel?: string;
}

export function SwipeButtons({
  onLeft,
  onRight,
  onUndo,
  leftLabel = 'Nope',
  rightLabel = 'Keep',
}: SwipeButtonsProps) {
  return (
    <div className="flex items-center justify-center gap-6 mt-8">
      {/* Undo button (optional) */}
      {onUndo && (
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={onUndo}
          className="w-12 h-12 rounded-full bg-gray-100 text-gray-500 flex items-center justify-center shadow-md hover:shadow-lg transition-shadow"
          title="Undo"
        >
          <RotateCcw size={20} />
        </motion.button>
      )}

      {/* Reject button */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={onLeft}
        className="w-16 h-16 rounded-full bg-white border-2 border-red-400 text-red-500 flex items-center justify-center shadow-lg hover:shadow-xl transition-shadow hover:bg-red-50"
        title={leftLabel}
      >
        <X size={32} />
      </motion.button>

      {/* Accept button */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={onRight}
        className="w-16 h-16 rounded-full bg-white border-2 border-green-400 text-green-500 flex items-center justify-center shadow-lg hover:shadow-xl transition-shadow hover:bg-green-50"
        title={rightLabel}
      >
        <Heart size={32} />
      </motion.button>
    </div>
  );
}
