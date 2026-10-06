export interface Track {
  id?: number | string;
  title?: string;
  name?: string;
  artist?: string;
  artist_name?: string;
  image?: string;
  cover?: string;
  audio?: string;
  audio_url?: string;
  audioBlob?: Blob | null;
  lyrics?: string;
  isFavorite?: boolean;
  playingUrl?: string;
  musicinfo?: {
    genre?: string;
  };
}

export interface Playlist {
  id: number;
  name: string;
  tracks: Track[];
}

export interface MockUser {
  username: string;
  password?: string;
  fullName: string;
  email?: string;
  isBlocked?: boolean;
  joinedAt?: string;
}

export interface BroadcastAnnouncement {
  id: number;
  text: string;
}

export interface LoginAttempt {
  user: string;
  status: 'Success' | 'Failed';
  time: string;
}

export type ActiveTab = 'home' | 'library' | 'favorites' | 'settings' | 'admin';
export type LibrarySubTab = 'all' | 'playlists' | 'smarthits';
export type AppTheme = 'dark' | 'light';
