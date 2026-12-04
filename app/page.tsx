'use client';
import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import SearchBar from '../components/SearchBar';
import TrackCard from '../components/TrackCard';
import DownloadQueue from '../components/DownloadQueue';
import AudioPlayerBar from '../components/AudioPlayerBar';
import type { Track } from '@/types/track';
import {
  getAudioFormatOption,
  type AudioDownloadFormat,
} from '@/lib/audioFormats';

interface DownloadQueueItem {
  id: string;
  title: string;
  formatLabel: string;
  progress: number;
  status: 'Mengunduh...' | 'Selesai' | 'Gagal';
}

function triggerFileDownload(url: string, filename: string) {
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export default function HomePage() {
  const [isLoading, setIsLoading] = useState(false);
  const [searchResults, setSearchResults] = useState<Track[]>([]);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [activePreview, setActivePreview] = useState<Track | null>(null);
  const [queue, setQueue] = useState<DownloadQueueItem[]>([]);

  const updateQueueItem = (
    id: string,
    patch: Partial<Pick<DownloadQueueItem, 'progress' | 'status'>>
  ) => {
    setQueue((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };

  const handleSearch = async (query: string) => {
    const trimmed = query.trim();
    if (!trimmed) return;

    setIsLoading(true);
    setSearchError(null);
    setHasSearched(true);

    try {
      const response = await fetch(`/api/home?q=${encodeURIComponent(trimmed)}`);
      const data: { tracks?: Track[]; error?: string } = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Gagal mencari lagu.');
      }

      setSearchResults(data.tracks ?? []);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Terjadi kesalahan saat mencari lagu.';
      setSearchError(message);
      setSearchResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePlayPreview = (track: Track) => {
    if (activePreview?.id === track.id) {
      setActivePreview(null);
    } else {
      setActivePreview(track);
    }
  };

  const handleStartDownload = async (
    track: Track,
    format: AudioDownloadFormat
  ) => {
    const formatOption = getAudioFormatOption(format);
    if (!formatOption || track.downloadAllowed === false || !track.downloadUrl) {
      setSearchError(`Unduhan tidak tersedia untuk "${track.title}".`);
      return;
    }

    setSearchError(null);

    const itemId = crypto.randomUUID();
    const newItem: DownloadQueueItem = {
      id: itemId,
      title: track.title,
      formatLabel: formatOption.shortLabel,
      progress: 5,
      status: 'Mengunduh...',
    };

    setQueue((prev) => [newItem, ...prev]);

    try {
      const response = await fetch(
        `/api/download?trackId=${encodeURIComponent(track.id)}&format=${encodeURIComponent(format)}`
      );

      if (!response.ok) {
        let errorMessage = 'Gagal mengunduh lagu.';
        try {
          const errorBody: { error?: string } = await response.json();
          if (errorBody.error) {
            errorMessage = errorBody.error;
          }
        } catch {
          // Abaikan error parsing jika respons bukan JSON
        }
        throw new Error(errorMessage);
      }

      const contentLengthHeader = response.headers.get('content-length');
      const totalBytes = contentLengthHeader ? Number(contentLengthHeader) : 0;
      const chunks: BlobPart[] = [];

      if (response.body) {
        const reader = response.body.getReader();
        let receivedBytes = 0;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (value) {
            chunks.push(new Uint8Array(value));
            receivedBytes += value.byteLength;

            if (totalBytes > 0) {
              const percent = Math.min(
                99,
                Math.round((receivedBytes / totalBytes) * 100)
              );
              updateQueueItem(itemId, { progress: percent });
            } else {
              updateQueueItem(itemId, {
                progress: Math.min(90, 15 + chunks.length * 5),
              });
            }
          }
        }
      } else {
        const buffer = await response.arrayBuffer();
        chunks.push(new Uint8Array(buffer));
      }

      const blob = new Blob(chunks, { type: formatOption.mimeType });
      const objectUrl = URL.createObjectURL(blob);
      triggerFileDownload(
        objectUrl,
        `${track.artist} - ${track.title}.${formatOption.ext}`
      );
      setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);

      updateQueueItem(itemId, { progress: 100, status: 'Selesai' });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Gagal mengunduh lagu.';
      updateQueueItem(itemId, { progress: 0, status: 'Gagal' });
      setSearchError(message);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans pb-24">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 pt-12 sm:px-6">
        {/* Hero Section */}
        <div className="text-center mb-10">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl bg-gradient-to-r from-slate-100 via-indigo-200 to-indigo-400 bg-clip-text text-transparent">
            Unduh Musik Favoritmu dengan Mudah
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-400 max-w-xl mx-auto">
            Dapatkan file audio MP3, OGG, dan FLAC berkualitas tinggi langsung dari katalog Jamendo.
          </p>
        </div>

        {/* Search Bar Component */}
        <SearchBar onSearch={handleSearch} isLoading={isLoading} />

        {/* Download Queue Section */}
        <DownloadQueue queue={queue} />

        {/* Search Results List */}
        <section className="mt-10 max-w-4xl mx-auto">
          {searchError && (
            <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
              {searchError}
            </div>
          )}

          {hasSearched && !isLoading && !searchError && searchResults.length === 0 && (
            <p className="text-center text-sm text-slate-400">
              Tidak ada lagu yang ditemukan untuk kata kunci tersebut.
            </p>
          )}

          {searchResults.length > 0 && (
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400 mb-4">
              Hasil Pencarian
            </h2>
          )}
          <div className="space-y-3">
            {searchResults.map((track) => (
              <TrackCard
                key={track.id}
                track={track}
                isPlaying={activePreview?.id === track.id}
                onPlayPreview={handlePlayPreview}
                onStartDownload={handleStartDownload}
              />
            ))}
          </div>
        </section>
      </main>

      {/* Persistent Audio Preview Bar */}
      <AudioPlayerBar track={activePreview} onClose={() => setActivePreview(null)} />
    </div>
  );
}