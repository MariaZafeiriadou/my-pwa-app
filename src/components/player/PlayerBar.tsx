import React from 'react';
import type { Track } from '../../types';

interface PlayerBarProps {
  currentTrack: Track | null;
  isAdmin: boolean;
  isTrackFavorite: (track: Track) => boolean;
  setTrackToAddToPlaylist: (track: Track) => void;
  setShowPlaylistModal: (show: boolean) => void;
  isShuffle: boolean;
  setIsShuffle: (val: boolean) => void;
  playPrevious: () => void;
  togglePlayPause: () => void;
  isPlaying: boolean;
  playNext: () => void;
  isRepeat: boolean;
  setIsRepeat: (val: boolean) => void;
  formatTime: (time: number) => string;
  currentTime: number;
  duration: number;
  handleSeek: (e: React.ChangeEvent<HTMLInputElement>) => void;
  sleepTimerMinutes: number | null;
  sleepTimerSecondsLeft: number | null;
  cancelTimer: () => void;
  setTimer: (mins: number) => void;
  showLyrics: boolean;
  setShowLyrics: (val: boolean) => void;
  toggleMute: () => void;
  isMuted: boolean;
  volume: number;
  handleVolumeChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  audioPlayerRef: React.RefObject<HTMLAudioElement>;
  handleTimeUpdate: () => void;
  handleLoadedMetadata: () => void;
  setIsPlaying: (val: boolean) => void;
}

export const PlayerBar: React.FC<PlayerBarProps> = ({
  currentTrack,
  isAdmin,
  isTrackFavorite,
  setTrackToAddToPlaylist,
  setShowPlaylistModal,
  isShuffle,
  setIsShuffle,
  playPrevious,
  togglePlayPause,
  isPlaying,
  playNext,
  isRepeat,
  setIsRepeat,
  formatTime,
  currentTime,
  duration,
  handleSeek,
  sleepTimerMinutes,
  sleepTimerSecondsLeft,
  cancelTimer,
  setTimer,
  showLyrics,
  setShowLyrics,
  toggleMute,
  isMuted,
  volume,
  handleVolumeChange,
  audioPlayerRef,
  handleTimeUpdate,
  handleLoadedMetadata,
  setIsPlaying,
}) => {
  if (!currentTrack || isAdmin) return null;
  const isFav = isTrackFavorite(currentTrack);

  return (
    <footer className="player-bar glass">
      <div style={{ display: 'flex', alignItems: 'center', minWidth: '180px' }}>
        <img src={currentTrack.cover || currentTrack.image || '/pwa-192x192.png'} alt="cover" />
        <div className="player-info">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <strong>{currentTrack.title || currentTrack.name}</strong>
            <button
              onClick={() => {
                setTrackToAddToPlaylist(currentTrack);
                setShowPlaylistModal(true);
              }}
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
              title="Favorite"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill={isFav ? '#ec4899' : 'none'} stroke={isFav ? '#ec4899' : 'currentColor'} strokeWidth="2">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
              </svg>
            </button>
          </div>
          <span>{currentTrack.artist || currentTrack.artist_name}</span>
        </div>
      </div>

      <div className="player-controls" style={{ gap: '16px' }}>
        {/* Shuffle Button */}
        <button
          className={`control-btn ${isShuffle ? 'active' : ''}`}
          onClick={() => setIsShuffle(!isShuffle)}
          title="Shuffle"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="16 3 21 3 21 8"></polyline>
            <line x1="4" y1="20" x2="21" y2="3"></line>
            <polyline points="21 16 21 21 16 21"></polyline>
            <line x1="15" y1="15" x2="21" y2="21"></line>
            <line x1="4" y1="4" x2="9" y2="9"></line>
          </svg>
        </button>

        {/* Previous Button */}
        <button className="control-btn" onClick={playPrevious} title="Previous">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <polygon points="19 20 9 12 19 4 19 20"></polygon>
            <line x1="5" y1="19" x2="5" y2="5" stroke="currentColor" strokeWidth="2"></line>
          </svg>
        </button>

        {/* Play/Pause Button */}
        <button className="main-play-btn" onClick={togglePlayPause} title={isPlaying ? 'Pause' : 'Play'}>
          {isPlaying ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <rect x="6" y="4" width="4" height="16"></rect>
              <rect x="14" y="4" width="4" height="16"></rect>
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" style={{ marginLeft: '2px' }}>
              <polygon points="5 3 19 12 5 21 5 3"></polygon>
            </svg>
          )}
        </button>

        {/* Next Button */}
        <button className="control-btn" onClick={playNext} title="Next">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <polygon points="5 4 15 12 5 20 5 4"></polygon>
            <line x1="19" y1="5" x2="19" y2="19" stroke="currentColor" strokeWidth="2"></line>
          </svg>
        </button>

        {/* Repeat Button */}
        <button
          className={`control-btn ${isRepeat ? 'active' : ''}`}
          onClick={() => setIsRepeat(!isRepeat)}
          title="Repeat"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="17 1 21 5 17 9"></polyline>
            <path d="M3 11V9a4 4 0 0 1 4-4h14"></path>
            <polyline points="7 23 3 19 7 15"></polyline>
            <path d="M21 13v2a4 4 0 0 1-4 4H3"></path>
          </svg>
        </button>
      </div>

      <div className="seekbar-container">
        <span>{formatTime(currentTime)}</span>
        <input type="range" min="0" max={duration || 0} value={currentTime} onChange={handleSeek} className="seekbar" />
        <span>{formatTime(duration)}</span>
      </div>

      <div className="volume-control" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        {/* Sleep Timer */}
        <button
          className="control-btn"
          onClick={() => {
            if (sleepTimerMinutes) cancelTimer();
            else setTimer(15);
          }}
          title="Sleep Timer"
          style={{ color: sleepTimerMinutes ? '#10b981' : 'inherit' }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
          </svg>
          {sleepTimerSecondsLeft ? <span style={{ fontSize: '10px', marginLeft: '3px' }}>{Math.floor(sleepTimerSecondsLeft / 60)}m</span> : ''}
        </button>

        {/* Lyrics Toggle */}
        <button
          className={`control-btn ${showLyrics ? 'active' : ''}`}
          onClick={() => setShowLyrics(!showLyrics)}
          title="Lyrics"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
            <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
            <line x1="12" y1="19" x2="12" y2="23"></line>
            <line x1="8" y1="23" x2="16" y2="23"></line>
          </svg>
        </button>

        {/* Volume Mute Toggle */}
        <button className="control-btn" onClick={toggleMute} title="Volume">
          {isMuted || volume === 0 ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="1" y1="1" x2="23" y2="23"></line>
              <path d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6"></path>
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path>
            </svg>
          )}
        </button>

        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={isMuted ? 0 : volume}
          onChange={handleVolumeChange}
          className="volume-slider"
        />
      </div>

     <audio
        ref={audioPlayerRef}
        src={currentTrack.playingUrl}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => (isRepeat ? audioPlayerRef.current?.play() : playNext())}
      />
    </footer>
  );
};