import React from 'react';
import type { Track } from '../types';
import type { TranslationKeys } from '../constants/translations';

interface FavoritesViewProps {
  t: TranslationKeys;
  favoriteTracks: Track[];
  currentTrack: Track | null;
  playTrack: (track: Track) => void;
  setTrackToAddToPlaylist: (track: Track) => void;
  setShowPlaylistModal: (show: boolean) => void;
}

export const FavoritesView: React.FC<FavoritesViewProps> = ({
  t,
  favoriteTracks,
  currentTrack,
  playTrack,
  setTrackToAddToPlaylist,
  setShowPlaylistModal,
}) => {
  return (
    <section className="library-section">
      <h2>❤️ {t.likedSongsTitle}</h2>
      <div className="list-container" style={{ marginTop: '20px' }}>
        {favoriteTracks.length === 0 && (
          <p style={{ color: '#9ca3af' }}>No favorite tracks yet. Click the heart icon on any song!</p>
        )}
        {favoriteTracks.map((track) => (
          <div
            key={track.id}
            className={`glass-row ${currentTrack?.id === track.id ? 'active-row' : ''}`}
            onClick={() => playTrack(track)}
          >
            <img src={track.cover || track.image} alt="cover" className="row-cover" />
            <div className="row-info">
              <strong>{track.title || track.name}</strong>
              <span>{track.artist || track.artist_name}</span>
            </div>
            <div className="row-status">
              <button
                className="fav-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  setTrackToAddToPlaylist(track);
                  setShowPlaylistModal(true);
                }}
              >
                ❤️
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};