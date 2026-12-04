'use client';
import React, { useRef, useEffect } from 'react';

export default function AudioPlayerBar({ track, onClose }) {
  const audioRef = useRef(null);

  useEffect(() => {
    if (audioRef.current && track) {
      audioRef.current.play().catch(() => {});
    }
  }, [track]);

  if (!track) return null;

  return (
    <div className="fixed bottom-0 inset-x-0 z-50 border-t border-slate-800 bg-slate-950/95 p-3 backdrop-blur-lg shadow-2xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <img src={track.coverArt} alt={track.title} className="h-12 w-12 rounded-lg object-cover border border-slate-800" />
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-slate-200">{track.title}</p>
            <p className="truncate text-xs text-slate-400">{track.artist}</p>
          </div>
        </div>

        {/* HTML5 Native Audio element */}
        <audio ref={audioRef} controls src={track.previewUrl} className="h-8 max-w-xs sm:max-w-md w-full" />

        <button
          onClick={onClose}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
        >
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
}