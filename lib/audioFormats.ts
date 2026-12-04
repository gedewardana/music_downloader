export const AUDIO_DOWNLOAD_OPTIONS = [
  {
    id: 'mp32',
    label: 'MP3 (High / VBR)',
    shortLabel: 'MP3 VBR',
    ext: 'mp3',
    mimeType: 'audio/mpeg',
  },
  {
    id: 'mp31',
    label: 'MP3 (96 kbps)',
    shortLabel: 'MP3 96k',
    ext: 'mp3',
    mimeType: 'audio/mpeg',
  },
  {
    id: 'ogg',
    label: 'OGG Vorbis',
    shortLabel: 'OGG',
    ext: 'ogg',
    mimeType: 'audio/ogg',
  },
  {
    id: 'flac',
    label: 'FLAC (Lossless)',
    shortLabel: 'FLAC',
    ext: 'flac',
    mimeType: 'audio/flac',
  },
] as const;

export type AudioDownloadFormat = (typeof AUDIO_DOWNLOAD_OPTIONS)[number]['id'];
export type AudioDownloadOption = (typeof AUDIO_DOWNLOAD_OPTIONS)[number];

export function getAudioFormatOption(formatId: string): AudioDownloadOption | undefined {
  return AUDIO_DOWNLOAD_OPTIONS.find((option) => option.id === formatId);
}
