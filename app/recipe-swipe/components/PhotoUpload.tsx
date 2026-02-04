'use client';

import { useCallback, useState } from 'react';
import { Upload, X, Image as ImageIcon, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface PhotoUploadProps {
  images: string[];
  onAddImage: (base64: string) => void;
  onRemoveImage: (index: number) => void;
  onScan: () => void;
  isScanning: boolean;
}

export function PhotoUpload({
  images,
  onAddImage,
  onRemoveImage,
  onScan,
  isScanning,
}: PhotoUploadProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) return;
    
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      onAddImage(base64);
    };
    reader.readAsDataURL(file);
  }, [onAddImage]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files);
    files.forEach(handleFile);
  }, [handleFile]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach(handleFile);
  }, [handleFile]);

  return (
    <div className="w-full max-w-lg mx-auto">
      {/* Drop zone */}
      <motion.div
        className={`
          relative border-2 border-dashed rounded-2xl p-8 text-center transition-colors
          ${isDragging 
            ? 'border-coral-500 bg-coral-50' 
            : 'border-gray-300 bg-white hover:border-coral-400'
          }
        `}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
      >
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={handleInputChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-coral-100 flex items-center justify-center">
            <Upload className="w-8 h-8 text-coral-500" />
          </div>
          <div>
            <p className="text-lg font-medium text-gray-700">
              Drop your fridge & pantry photos here
            </p>
            <p className="text-sm text-gray-500 mt-1">
              or click to browse files
            </p>
          </div>
        </div>
      </motion.div>

      {/* Image previews */}
      <AnimatePresence>
        {images.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mt-6"
          >
            <div className="flex flex-wrap gap-3 justify-center">
              {images.map((img, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="relative group"
                >
                  <img
                    src={img}
                    alt={`Upload ${index + 1}`}
                    className="w-24 h-24 object-cover rounded-xl shadow-md"
                  />
                  <button
                    onClick={() => onRemoveImage(index)}
                    className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
                  >
                    <X size={14} />
                  </button>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Scan button */}
      {images.length > 0 && (
        <motion.button
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          onClick={onScan}
          disabled={isScanning}
          className="mt-6 w-full py-4 bg-gradient-to-r from-coral-500 to-coral-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-shadow disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isScanning ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Scanning ingredients...
            </>
          ) : (
            <>
              <ImageIcon className="w-5 h-5" />
              Scan {images.length} {images.length === 1 ? 'Photo' : 'Photos'}
            </>
          )}
        </motion.button>
      )}
    </div>
  );
}
