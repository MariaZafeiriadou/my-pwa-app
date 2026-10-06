import React from 'react';
import type { Track } from '../types';
import type { TranslationKeys } from '../constants/translations';

interface HomeViewProps {
  t: TranslationKeys;
  searchResults: Track[];
  searchTerm: string;
  setSearchResults: (res: Track[]) => void;
  setSearchTerm: (term: string) => void;
  playTrack: (track: Track) => void;
  isTrackFavorite: (track: Track) => boolean;
  setTrackToAddToPlaylist: (track: Track) => void;
  setShowPlaylistModal: (show: boolean) => void;
  saveOffline: (track: Track) => void;
  downloadingTrackId: any | null;
  homeFilter: 'all' | 'music' | 'podcasts';
  setHomeFilter: (filter: 'all' | 'music' | 'podcasts') => void;
  popularTracks: Track[];
  spotlightTrack: Track;
  availableGenres: string[];
  disabledGenres: string[];
  searchMusic: (term: string) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  t,
  searchResults,
  searchTerm,
  setSearchResults,
  setSearchTerm,
  playTrack,
  isTrackFavorite,
  setTrackToAddToPlaylist,
  setShowPlaylistModal,
  saveOffline,
  downloadingTrackId,
  homeFilter,
  setHomeFilter,
  popularTracks,
  spotlightTrack,
  availableGenres,
  disabledGenres,
  searchMusic,
}) => {
  return (
    <>
      {searchResults.length > 0 ? (
        <section className="results-section">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2>{t.searchResultsFor || 'Results for'} "{searchTerm}"</h2>
            <button className="clear-search-btn" onClick={() => { setSearchResults([]); setSearchTerm(''); }}>
              ✕ Clear
            </button>
          </div>
          <div className="grid-container">
            {searchResults.map((track) => {
              const isFav = isTrackFavorite(track);
              return (
                <div key={track.id} className="glass-card result-card" onClick={() => playTrack(track)}>
                  <img src={track.image || track.cover || '/pwa-192x192.png'} alt="cover" className="card-cover" />
                  <div className="card-details">
                    <h4>{track.name || track.title}</h4>
                    <p>{track.artist_name || track.artist}</p>
                  </div>
                  <div className="card-actions" onClick={(e) => e.stopPropagation()}>
                    <button onClick={() => playTrack(track)} title="Play">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                        <polygon points="5 3 19 12 5 21 5 3"></polygon>
                      </svg>
                    </button>
                    <button
                      onClick={() => { setTrackToAddToPlaylist(track); setShowPlaylistModal(true); }}
                      title="Favorite / Playlist"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill={isFav ? '#ec4899' : 'none'} stroke={isFav ? '#ec4899' : '#fff'} strokeWidth="2">
                        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                      </svg>
                    </button>
                    <button onClick={() => saveOffline(track)} disabled={downloadingTrackId === (track.id || track.name)} title="Download Offline">
                      {downloadingTrackId === (track.id || track.name) ? '⌛' : (
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                          <polyline points="7 10 12 15 17 10"></polyline>
                          <line x1="12" y1="15" x2="12" y2="3"></line>
                        </svg>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ) : (
        <>
          <div className="home-filter-pills" style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
            <button className={`filter-btn ${homeFilter === 'all' ? 'active' : ''}`} onClick={() => setHomeFilter('all')}>
              All
            </button>
            <button className={`filter-btn ${homeFilter === 'music' ? 'active' : ''}`} onClick={() => setHomeFilter('music')}>
              Music
            </button>
            <button className={`filter-btn ${homeFilter === 'podcasts' ? 'active' : ''}`} onClick={() => setHomeFilter('podcasts')}>
              Podcasts
            </button>
          </div>

          <div className="genre-cloud-row" style={{ display: 'flex', gap: '10px', overflowX: 'auto', paddingBottom: '10px', marginBottom: '20px' }}>
            {availableGenres.filter((g) => !disabledGenres.includes(g)).map((g) => (
              <button key={g} className="filter-btn" onClick={() => searchMusic(g)}>
                🎵 {g}
              </button>
            ))}
          </div>

          <div className="hero-banner">
            <div className="hero-content">
              <span className="hero-badge">SPOTLIGHT</span>
              <h1>{spotlightTrack.name || spotlightTrack.title}</h1>
              <p>{spotlightTrack.artist_name || spotlightTrack.artist}</p>
              <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
                <button
                  className="primary-btn"
                  onClick={() => playTrack(spotlightTrack)}
                  style={{
                    padding: '10px 22px',
                    borderRadius: '24px',
                    background: 'var(--accent, #aa3bff)',
                    color: '#fff',
                    border: 'none',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  ▶ Play Now
                </button>
                <button
                  className="card-btn"
                  onClick={() => { setTrackToAddToPlaylist(spotlightTrack); setShowPlaylistModal(true); }}
                  style={{ width: '42px', height: '42px' }}
                  title="Favorite / Playlist"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill={isTrackFavorite(spotlightTrack) ? '#ec4899' : 'none'} stroke={isTrackFavorite(spotlightTrack) ? '#ec4899' : '#fff'} strokeWidth="2">
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                  </svg>
                </button>
              </div>
            </div>
            <div className="hero-gradient-overlay" />
          </div>

          <section className="results-section">
            <h2 style={{ margin: '25px 0 15px 0' }}>Popular Hits</h2>
            <div className="grid-container">
              {popularTracks.map((track) => {
                const isFav = isTrackFavorite(track);
                return (
                  <div key={track.id} className="glass-card result-card" onClick={() => playTrack(track)}>
                    <img src={track.image || track.cover || '/pwa-192x192.png'} alt="cover" className="card-cover" />
                    <div className="card-details">
                      <h4>{track.name || track.title}</h4>
                      <p>{track.artist_name || track.artist}</p>
                    </div>
                    <div className="card-actions" onClick={(e) => e.stopPropagation()}>
                      <button onClick={() => playTrack(track)} title="Play">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                          <polygon points="5 3 19 12 5 21 5 3"></polygon>
                        </svg>
                      </button>
                      <button
                        onClick={() => { setTrackToAddToPlaylist(track); setShowPlaylistModal(true); }}
                        title="Favorite / Playlist"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill={isFav ? '#ec4899' : 'none'} stroke={isFav ? '#ec4899' : '#fff'} strokeWidth="2">
                          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                        </svg>
                      </button>
                      <button onClick={() => saveOffline(track)} disabled={downloadingTrackId === (track.id || track.name)} title="Download Offline">
                        {downloadingTrackId === (track.id || track.name) ? '⌛' : (
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                            <polyline points="7 10 12 15 17 10"></polyline>
                            <line x1="12" y1="15" x2="12" y2="3"></line>
                          </svg>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}
    </>
  );
};