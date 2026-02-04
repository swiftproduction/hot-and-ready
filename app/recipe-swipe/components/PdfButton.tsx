'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { FileDown, Loader2, Check } from 'lucide-react';
import { MealCombo } from '../types';

interface PdfButtonProps {
  meal: MealCombo;
  guestCount: number;
  size?: 'sm' | 'md';
}

export function PdfButton({ meal, guestCount, size = 'sm' }: PdfButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleDownload = async (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent triggering parent click handlers
    
    if (isLoading) return;
    
    setIsLoading(true);
    setIsSuccess(false);

    try {
      const response = await fetch('/api/generate-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ meal, guestCount }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate PDF');
      }

      // Download the PDF
      const link = document.createElement('a');
      link.href = data.pdf;
      link.download = data.filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setIsSuccess(true);
      setTimeout(() => setIsSuccess(false), 2000);
    } catch (error) {
      console.error('PDF download error:', error);
      alert('Failed to generate PDF. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const sizeClasses = size === 'sm' 
    ? 'w-8 h-8' 
    : 'w-10 h-10';

  const iconSize = size === 'sm' ? 14 : 18;

  return (
    <motion.button
      onClick={handleDownload}
      disabled={isLoading}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
      className={`
        ${sizeClasses} rounded-lg flex items-center justify-center
        transition-colors
        ${isSuccess 
          ? 'bg-green-100 text-green-600' 
          : 'bg-gray-100 hover:bg-coral-100 text-gray-500 hover:text-coral-600'
        }
        disabled:opacity-50 disabled:cursor-not-allowed
      `}
      title="Download PDF"
    >
      {isLoading ? (
        <Loader2 size={iconSize} className="animate-spin" />
      ) : isSuccess ? (
        <Check size={iconSize} />
      ) : (
        <FileDown size={iconSize} />
      )}
    </motion.button>
  );
}
