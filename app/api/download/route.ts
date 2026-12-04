import { NextRequest, NextResponse } from 'next/server';
import { getAudioFormatOption } from '@/lib/audioFormats';

interface JamendoDownloadTrack {
  id: string;
  name: string;
  artist_name: string;
  audiodownload?: string;
  audiodownload_allowed?: boolean;
}

interface JamendoDownloadResponse {
  headers?: {
    status?: string;
    error_message?: string;
  };
  results?: JamendoDownloadTrack[];
}

function sanitizeFilename(value: string): string {
  return value.replace(/[<>:"/\\|?*\x00-\x1F]/g, '').trim() || 'track';
}

export async function GET(request: NextRequest) {
  const clientId = process.env.JAMENDO_CLIENT_ID;
  if (!clientId) {
    return NextResponse.json(
      { error: 'JAMENDO_CLIENT_ID belum dikonfigurasi pada server.' },
      { status: 500 }
    );
  }

  const trackId = (request.nextUrl.searchParams.get('trackId') ?? '').trim();
  const formatParam = (request.nextUrl.searchParams.get('format') ?? 'mp32').trim();

  if (!/^\d+$/.test(trackId)) {
    return NextResponse.json(
      { error: 'Parameter trackId tidak valid.' },
      { status: 400 }
    );
  }

  const formatOption = getAudioFormatOption(formatParam);
  if (!formatOption) {
    return NextResponse.json(
      { error: 'Format audio tidak didukung.' },
      { status: 400 }
    );
  }

  const jamendoUrl = new URL('https://api.jamendo.com/v3.0/tracks/');
  jamendoUrl.searchParams.set('client_id', clientId);
  jamendoUrl.searchParams.set('format', 'json');
  jamendoUrl.searchParams.set('id', trackId);
  jamendoUrl.searchParams.set('audiodlformat', formatOption.id);

  try {
    const metadataRes = await fetch(jamendoUrl.toString(), {
      cache: 'no-store',
    });

    if (!metadataRes.ok) {
      return NextResponse.json(
        { error: `Jamendo API merespons dengan status ${metadataRes.status}.` },
        { status: 502 }
      );
    }

    const metadata: JamendoDownloadResponse = await metadataRes.json();
    if (metadata.headers?.status !== 'success') {
      return NextResponse.json(
        {
          error:
            metadata.headers?.error_message ||
            'Gagal mengambil tautan unduhan dari Jamendo API.',
        },
        { status: 502 }
      );
    }

    const track = metadata.results?.[0];
    if (!track) {
      return NextResponse.json(
        { error: 'Lagu tidak ditemukan di Jamendo.' },
        { status: 404 }
      );
    }

    if (!track.audiodownload_allowed || !track.audiodownload) {
      return NextResponse.json(
        { error: 'Artis tidak mengizinkan unduhan untuk lagu ini.' },
        { status: 403 }
      );
    }

    const audioRes = await fetch(track.audiodownload, {
      cache: 'no-store',
    });

    if (!audioRes.ok || !audioRes.body) {
      return NextResponse.json(
        { error: 'Gagal mengunduh berkas audio dari server Jamendo.' },
        { status: 502 }
      );
    }

    const baseName = sanitizeFilename(`${track.artist_name} - ${track.name}`);
    const filename = `${baseName}.${formatOption.ext}`;
    const asciiFallback = filename.replace(/[^\x20-\x7E]/g, '_') || `track.${formatOption.ext}`;

    const headers = new Headers();
    headers.set(
      'Content-Type',
      audioRes.headers.get('content-type') || formatOption.mimeType
    );
    headers.set(
      'Content-Disposition',
      `attachment; filename="${asciiFallback}"; filename*=UTF-8''${encodeURIComponent(filename)}`
    );

    const contentLength = audioRes.headers.get('content-length');
    if (contentLength) {
      headers.set('Content-Length', contentLength);
    }

    return new Response(audioRes.body, {
      status: 200,
      headers,
    });
  } catch (error) {
    console.error('Jamendo download error:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat memproses unduhan.' },
      { status: 500 }
    );
  }
}
