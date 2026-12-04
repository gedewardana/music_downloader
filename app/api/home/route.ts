import { NextRequest, NextResponse } from 'next/server';
import type { Track } from '@/types/track';

interface JamendoTrackResult {
  id: string;
  name: string;
  duration: number;
  artist_name: string;
  album_name?: string;
  album_image?: string;
  image?: string;
  audio?: string;
  audiodownload?: string;
  audiodownload_allowed?: boolean;
}

interface JamendoTracksResponse {
  headers?: {
    status?: string;
    code?: number;
    error_message?: string;
  };
  results?: JamendoTrackResult[];
}

function formatDuration(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) {
    return '0:00';
  }
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.floor(totalSeconds % 60);
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

export async function GET(request: NextRequest) {
  const clientId = process.env.JAMENDO_CLIENT_ID;
  if (!clientId) {
    return NextResponse.json(
      { error: 'JAMENDO_CLIENT_ID belum dikonfigurasi pada server.' },
      { status: 500 }
    );
  }

  const query = (
    request.nextUrl.searchParams.get('q') ??
    request.nextUrl.searchParams.get('query') ??
    ''
  ).trim();

  if (!query) {
    return NextResponse.json(
      { error: 'Kata kunci pencarian tidak boleh kosong.' },
      { status: 400 }
    );
  }

  const jamendoUrl = new URL('https://api.jamendo.com/v3.0/tracks/');
  jamendoUrl.searchParams.set('client_id', clientId);
  jamendoUrl.searchParams.set('format', 'json');
  jamendoUrl.searchParams.set('limit', '20');
  jamendoUrl.searchParams.set('search', query);
  jamendoUrl.searchParams.set('imagesize', '300');
  jamendoUrl.searchParams.set('audioformat', 'mp32');

  try {
    const response = await fetch(jamendoUrl.toString(), {
      cache: 'no-store',
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: `Jamendo API merespons dengan status ${response.status}.` },
        { status: 502 }
      );
    }

    const data: JamendoTracksResponse = await response.json();

    if (data.headers?.status !== 'success') {
      return NextResponse.json(
        {
          error:
            data.headers?.error_message ||
            'Gagal mengambil data lagu dari Jamendo API.',
        },
        { status: 502 }
      );
    }

    const tracks: Track[] = (data.results ?? []).map((item) => ({
      id: String(item.id),
      title: item.name,
      artist: item.artist_name,
      album: item.album_name || 'Single',
      duration: formatDuration(item.duration),
      coverArt: item.album_image || item.image || '',
      previewUrl: item.audio || '',
      downloadUrl: item.audiodownload || '',
      downloadAllowed: Boolean(item.audiodownload_allowed),
    }));

    return NextResponse.json({ tracks });
  } catch (error) {
    console.error('Jamendo search error:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat menghubungi Jamendo API.' },
      { status: 500 }
    );
  }
}
