import React from 'react';
import type { Track, Playlist, LibrarySubTab } from '../types';
import type { TranslationKeys } from '../constants/translations';

interface LibraryViewProps {
  t: TranslationKeys;
  librarySubTab: LibrarySubTab;
  setLibrarySubTab: (tab: LibrarySubTab) => void;
  setSelectedPlaylist: (pl: Playlist | null) => void;
  offlineTracks: Track[] | undefined;
  playlists: Playlist[];
  newPlaylistName: string;
  setNewPlaylistName: (name: string) => void;
  createPlaylist: (e: React.FormEvent) => void;
  selectedPlaylist: Playlist | null;
  playTrack: (track: Track) => void;
  deletePlaylist: (id: number) => void;
  processedTracks: Track[];
  currentTrack: Track | null;
  setTrackToAddToPlaylist: (track: Track) => void;
  setShowPlaylistModal: (show: boolean) => void;
  deleteTrack: (id: any) => void;
  popularTracks: Track[];
  addToLikedSongs: (track: Track) => void;
}

export const LibraryView: React.FC<LibraryViewProps> = ({
  t,
  librarySubTab,
  setLibrarySubTab,
  setSelectedPlaylist,
  offlineTracks,
  playlists,
  newPlaylistName,
  setNewPlaylistName,
  createPlaylist,
  selectedPlaylist,
  playTrack,
  deletePlaylist,
  processedTracks,
  currentTrack,
  setTrackToAddToPlaylist,
  setShowPlaylistModal,
  deleteTrack,
  popularTracks,
  addToLikedSongs,
}) => {
  return (
    <section className="library-section">
      <div className="library-controls-bar">
        <h2>{t.library}</h2>
        <div className="library-subtabs" style={{ display: 'flex', gap: '10px', margin: '18px 0', flexWrap: 'wrap' }}>
          <button
            className={`filter-btn ${librarySubTab === 'all' ? 'active' : ''}`}
            onClick={() => {
              setLibrarySubTab('all');
              setSelectedPlaylist(null);
            }}
            style={{
              padding: '10px 20px',
              borderRadius: '24px',
              border: '1px solid var(--border-color, rgba(255,255,255,0.15))',
              background: librarySubTab === 'all' ? 'var(--accent, #aa3bff)' : 'rgba(255,255,255,0.08)',
              color: '#fff',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            📥 {t.downloadedTitle} ({offlineTracks?.length || 0})
          </button>
          <button
            className={`filter-btn ${librarySubTab === 'playlists' ? 'active' : ''}`}
            onClick={() => setLibrarySubTab('playlists')}
            style={{
              padding: '10px 20px',
              borderRadius: '24px',
              border: '1px solid var(--border-color, rgba(255,255,255,0.15))',
              background: librarySubTab === 'playlists' ? 'var(--accent, #aa3bff)' : 'rgba(255,255,255,0.08)',
              color: '#fff',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            📂 {t.playlists} ({playlists.length})
          </button>
          <button
            className={`filter-btn ${librarySubTab === 'smarthits' ? 'active' : ''}`}
            onClick={() => setLibrarySubTab('smarthits')}
            style={{
              padding: '10px 20px',
              borderRadius: '24px',
              border: '1px solid var(--border-color, rgba(255,255,255,0.15))',
              background: librarySubTab === 'smarthits' ? 'var(--accent, #aa3bff)' : 'rgba(255,255,255,0.08)',
              color: '#fff',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            🔥 Top Hits (Smart)
          </button>
        </div>
      </div>

      {librarySubTab === 'smarthits' ? (
        <div className="list-container">
          <h3 style={{ color: '#f59e0b', marginBottom: '15px' }}>✨ Top Hits (Smart)</h3>
          <p style={{ color: '#9ca3af', marginBottom: '20px', fontSize: '13px' }}>
            Δημιουργείται δυναμικά με βάση τα πιο δημοφιλή κομμάτια.
          </p>
          {popularTracks.slice(0, 5).map((track, idx) => (
            <div key={`smart-${idx}`} className="glass-row" onClick={() => playTrack(track)}>
              <span style={{ fontWeight: 'bold', color: '#f59e0b', width: '24px' }}>#{idx + 1}</span>
              <img src={track.image || track.cover || '/pwa-192x192.png'} alt="cover" className="row-cover" />
              <div className="row-info">
                <strong>{track.name || track.title}</strong>
                <span>{track.artist_name || track.artist}</span>
              </div>
              <button
                className="icon-btn-action"
                onClick={(e) => {
                  e.stopPropagation();
                  addToLikedSongs(track);
                }}
                title="Favorite"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="#ec4899" stroke="#ec4899" strokeWidth="2">
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                </svg>
              </button>
            </div>
          ))}
        </div>
      ) : librarySubTab === 'playlists' ? (
        <div className="playlists-view">
          <form onSubmit={createPlaylist} style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
            <input
              type="text"
              placeholder="New playlist name..."
              value={newPlaylistName}
              onChange={(e) => setNewPlaylistName(e.target.value)}
              className="library-search-input"
              style={{
                padding: '10px 12px',
                borderRadius: '8px',
                border: '1px solid rgba(255,255,255,0.2)',
                background: 'rgba(255,255,255,0.05)',
                color: 'inherit',
                width: '250px',
              }}
            />
            <button
              type="submit"
              className="settings-save-btn"
              style={{
                padding: '10px 20px',
                background: '#aa3bff',
                color: '#fff',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: 600,
              }}
            >
              Create
            </button>
          </form>

          {selectedPlaylist ? (
            <div className="selected-playlist-container">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                <h3>📂 {selectedPlaylist.name}</h3>
                <button className="clear-search-btn" onClick={() => setSelectedPlaylist(null)}>
                  ← Back
                </button>
              </div>
              <div className="list-container">
                {selectedPlaylist.tracks.length === 0 && <p style={{ color: '#9ca3af' }}>No tracks in this playlist yet.</p>}
                {selectedPlaylist.tracks.map((track: Track, idx: number) => (
                  <div key={`pl-track-${idx}`} className="glass-row" onClick={() => playTrack(track)}>
                    <img src={track.cover || track.image || '/pwa-192x192.png'} alt="cover" className="row-cover" />
                    <div className="row-info">
                      <strong>{track.title || track.name}</strong>
                      <span>{track.artist || track.artist_name}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="grid-container">
              {playlists.map((pl) => (
                <div key={pl.id} className="glass-card result-card" onClick={() => setSelectedPlaylist(pl)} style={{ cursor: 'pointer' }}>
                  <div style={{ fontSize: '32px', marginBottom: '10px' }}>💿</div>
                  <div className="card-details">
                    <h4>{pl.name}</h4>
                    <p>
                      {pl.tracks.length} {t.tracksCount}
                    </p>
                  </div>
                  <div className="card-actions" onClick={(e) => e.stopPropagation()}>
                    <button onClick={() => deletePlaylist(pl.id)}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="list-container">
          {processedTracks.length === 0 && <p style={{ color: '#9ca3af' }}>No downloaded tracks found.</p>}
          {processedTracks.map((track) => (
            <div
              key={track.id}
              className={`glass-row ${currentTrack?.id === track.id ? 'active-row' : ''}`}
              onClick={() => playTrack(track)}
            >
              <img src={track.cover || track.image || '/pwa-192x192.png'} alt="cover" className="row-cover" />
              <div className="row-info">
                <strong>{track.title || track.name}</strong>
                <span>{track.artist || track.artist_name}</span>
              </div>
              <div className="row-status" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  className="icon-btn-action"
                  onClick={(e) => {
                    e.stopPropagation();
                    setTrackToAddToPlaylist(track);
                    setShowPlaylistModal(true);
                  }}
                  title="Favorite / Playlist"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill={track.isFavorite ? '#ec4899' : 'none'} stroke={track.isFavorite ? '#ec4899' : 'currentColor'} strokeWidth="2">
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                  </svg>
                </button>
                <button
                  className="icon-btn-action"
                  style={{ color: '#ef4444' }}
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteTrack(track.id);
                  }}
                  title="Delete"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    <line x1="10" y1="11" x2="10" y2="17"></line>
                    <line x1="14" y1="11" x2="14" y2="17"></line>
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};