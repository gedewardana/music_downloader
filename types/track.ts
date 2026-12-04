export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: string;
  coverArt: string;
  previewUrl: string;
  downloadUrl?: string;
  downloadAllowed?: boolean;
}
