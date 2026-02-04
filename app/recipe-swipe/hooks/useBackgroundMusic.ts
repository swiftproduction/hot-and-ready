'use client';

import { useState, useRef, useEffect, useCallback } from 'react';

const FALLBACK_MUSIC_URL = '/audio/waiting-music.mp3';

interface UseBackgroundMusicReturn {
  isPlaying: boolean;
  isMuted: boolean;
  isLoading: boolean;
  play: () => void;
  pause: () => void;
  toggle: () => void;
  toggleMute: () => void;
}

export function useBackgroundMusic(): UseBackgroundMusicReturn {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('musicMuted') === 'true';
    }
    return false;
  });
  const [isLoading, setIsLoading] = useState(false);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);

  // Initialize audio element
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const audio = new Audio();
    audio.loop = true;
    audio.volume = 0.3;
    audioRef.current = audio;

    // Try to load fallback music immediately
    audio.src = FALLBACK_MUSIC_URL;
    audio.load();

    return () => {
      audio.pause();
      audio.src = '';
    };
  }, []);

  // Update mute state
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = isMuted;
    }
    if (typeof window !== 'undefined') {
      localStorage.setItem('musicMuted', String(isMuted));
    }
  }, [isMuted]);

  // Try to generate custom music (with fallback)
  const loadMusic = useCallback(async () => {
    if (audioUrlRef.current) return; // Already loaded
    
    setIsLoading(true);
    
    try {
      const response = await fetch('/api/generate-music', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: 'Soft ambient lo-fi instrumental, relaxing cooking background music, warm and cozy atmosphere'
        }),
      });
      
      const data = await response.json();
      
      if (data.audio && !data.useFallback && audioRef.current) {
        audioUrlRef.current = data.audio;
        audioRef.current.src = data.audio;
        console.log('[useBackgroundMusic] Using AI-generated music');
      } else {
        // Use fallback
        audioUrlRef.current = FALLBACK_MUSIC_URL;
        if (audioRef.current) {
          audioRef.current.src = FALLBACK_MUSIC_URL;
        }
        console.log('[useBackgroundMusic] Using fallback music');
      }
    } catch (error) {
      console.error('[useBackgroundMusic] Error loading music:', error);
      audioUrlRef.current = FALLBACK_MUSIC_URL;
      if (audioRef.current) {
        audioRef.current.src = FALLBACK_MUSIC_URL;
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  const play = useCallback(async () => {
    if (!audioRef.current) return;
    
    // Load music if not already loaded
    if (!audioUrlRef.current) {
      await loadMusic();
    }
    
    try {
      await audioRef.current.play();
      setIsPlaying(true);
    } catch (error) {
      console.error('[useBackgroundMusic] Play error:', error);
    }
  }, [loadMusic]);

  const pause = useCallback(() => {
    if (!audioRef.current) return;
    
    // Fade out
    const audio = audioRef.current;
    const fadeOut = setInterval(() => {
      if (audio.volume > 0.05) {
        audio.volume = Math.max(0, audio.volume - 0.05);
      } else {
        clearInterval(fadeOut);
        audio.pause();
        audio.volume = 0.3; // Reset for next play
        setIsPlaying(false);
      }
    }, 50);
  }, []);

  const toggle = useCallback(() => {
    if (isPlaying) {
      pause();
    } else {
      play();
    }
  }, [isPlaying, play, pause]);

  const toggleMute = useCallback(() => {
    setIsMuted(prev => !prev);
  }, []);

  return {
    isPlaying,
    isMuted,
    isLoading,
    play,
    pause,
    toggle,
    toggleMute,
  };
}
