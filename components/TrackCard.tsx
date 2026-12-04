'use client';
import React, { useState } from 'react';
import type { Track } from '@/types/track';
import {
  AUDIO_DOWNLOAD_OPTIONS,
  type AudioDownloadFormat,
} from '@/lib/audioFormats';

interface TrackCardProps {
  track: Track;
  isPlaying: boolean;
  onPlayPreview: (track: Track) => void;
  onStartDownload: (track: Track, format: AudioDownloadFormat) => void;
}

export default function TrackCard({
  track,
  onPlayPreview,
  isPlaying,
  onStartDownload,
}: TrackCardProps) {
  const [format, setFormat] = useState<AudioDownloadFormat>('mp32');

  const canDownload = track.downloadAllowed !== false && Boolean(track.downloadUrl);
  const canPreview = Boolean(track.previewUrl);

  const handleDownload = () => {
    if (!canDownload) return;
    onStartDownload(track, format);
  };

  return (
    <div className="group relative flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/60 p-4 backdrop-blur-sm transition-all hover:border-slate-700 hover:bg-slate-900/90 sm:flex-row sm:items-center">
      <div className="flex items-center gap-4 min-w-0">
        {/* Cover Art & Play Overlay */}
        <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
          {track.coverArt ? (
            <img
              src={track.coverArt}
              alt={track.title}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-slate-600">
              <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.5"
                  d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12 0c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2z"
                />
              </svg>
            </div>
          )}
          {canPreview && (
            <button
              type="button"
              onClick={() => onPlayPreview(track)}
              aria-label={isPlaying ? `Jeda ${track.title}` : `Putar ${track.title}`}
              className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-500 text-white shadow-lg">
                {isPlaying ? (
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
                  </svg>
                ) : (
                  <svg className="h-5 w-5 fill-current pl-0.5" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                )}
              </div>
            </button>
          )}
        </div>

        {/* Track Metadata */}
        <div className="flex flex-col min-w-0">
          <h3 className="truncate font-semibold text-slate-100 text-base">
            {track.title}
          </h3>
          <p className="truncate text-sm text-slate-400">{track.artist}</p>
          <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
            <span className="truncate">{track.album}</span>
            <span>•</span>
            <span>{track.duration}</span>
          </div>
        </div>
      </div>

      {/* Format Options & Action */}
      <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-slate-800/80 pt-3 sm:mt-0 sm:border-0 sm:pt-0">
        <select
          value={format}
          disabled={!canDownload}
          aria-label={`Pilih format unduhan untuk ${track.title}`}
          onChange={(e) => setFormat(e.target.value as AudioDownloadFormat)}
          className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs font-medium text-slate-300 focus:border-indigo-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
        >
          {AUDIO_DOWNLOAD_OPTIONS.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={handleDownload}
          disabled={!canDownload}
          title={
            canDownload
              ? 'Unduh lagu ini'
              : 'Artis tidak mengizinkan unduhan untuk lagu ini'
          }
          className="flex items-center gap-1.5 rounded-xl bg-indigo-600/20 px-3.5 py-2 text-xs font-semibold text-indigo-300 border border-indigo-500/30 transition-all hover:bg-indigo-600 hover:text-white disabled:cursor-not-allowed disabled:border-slate-800 disabled:bg-slate-900 disabled:text-slate-500"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
            />
          </svg>
          {canDownload ? 'Unduh' : 'Tidak tersedia'}
        </button>
      </div>
    </div>
  );
}
