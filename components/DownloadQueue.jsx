'use client';
import React from 'react';

export default function DownloadQueue({ queue }) {
  if (!queue || queue.length === 0) return null;

  return (
    <div className="w-full max-w-4xl mx-auto mt-8 rounded-2xl border border-slate-800 bg-slate-900/40 p-5 backdrop-blur-sm">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
        <svg className="h-4 w-4 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
        </svg>
        Daftar Unduhan & Konversi
      </h2>

      <div className="space-y-3">
        {queue.map((item) => {
          const statusColor =
            item.status === 'Selesai'
              ? 'text-emerald-400'
              : item.status === 'Gagal'
                ? 'text-rose-400'
                : 'text-indigo-400';

          const barColor =
            item.status === 'Selesai'
              ? 'bg-emerald-500'
              : item.status === 'Gagal'
                ? 'bg-rose-500'
                : 'bg-gradient-to-r from-indigo-500 to-purple-500';

          return (
            <div key={item.id} className="rounded-xl border border-slate-800/80 bg-slate-950 p-3">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-medium text-slate-200 truncate max-w-[200px] sm:max-w-md">
                  {item.title} ({item.formatLabel})
                </span>
                <span className={`font-semibold ${statusColor}`}>
                  {item.status} ({item.progress}%)
                </span>
              </div>

              {/* Progress Bar */}
              <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${barColor}`}
                  style={{ width: `${item.progress}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}