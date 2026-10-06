import React, { useState, useEffect } from 'react';
import type { Track, Playlist } from '../../types';
import type { TranslationKeys } from '../../constants/translations';

interface PlaylistModalProps {
  t: TranslationKeys;
  showPlaylistModal: boolean;
  setShowPlaylistModal: (show: boolean) => void;
  trackToAddToPlaylist: Track | null;
  modalSearchTerm: string;
  setModalSearchTerm: (term: string) => void;
  favoriteTracks: Track[];
  isTrackFavorite: (track: Track) => boolean;
  toggleFavorite: (track: Track) => void;
  playlists: Playlist[];
  toggleTrackInPlaylist: (playlistId: number, track: Track) => void;
  createNewPlaylist: (name: string) => void;
}

export const PlaylistModal: React.FC<PlaylistModalProps> = ({
  showPlaylistModal,
  setShowPlaylistModal,
  trackToAddToPlaylist,
  modalSearchTerm,
  setModalSearchTerm,
  favoriteTracks,
  isTrackFavorite,
  toggleFavorite,
  playlists,
  toggleTrackInPlaylist,
  createNewPlaylist,
}) => {
  const [isCreating, setIsCreating] = useState(false);
  const [newPlName, setNewPlName] = useState('');
  
  // Τοπική διαχείριση αλλαγών για το κουμπί "Τέλος"
  const [hasChanges, setHasChanges] = useState(false);
  const [tempIsFav, setTempIsFav] = useState(false);
  const [tempSelectedPlaylistIds, setTempSelectedPlaylistIds] = useState<number[]>([]);

  // Αρχικοποίηση κατάστασης κάθε φορά που ανοίγει το modal για συγκεκριμένο track
  useEffect(() => {
    if (trackToAddToPlaylist && showPlaylistModal) {
      const trackId = trackToAddToPlaylist.id || trackToAddToPlaylist.name || trackToAddToPlaylist.title;
      setTempIsFav(isTrackFavorite(trackToAddToPlaylist));
      
      const initialSelected = playlists
        .filter((pl) => pl.tracks.some((t: any) => (t.id || t.name || t.title) === trackId))
        .map((pl) => pl.id);
      
      setTempSelectedPlaylistIds(initialSelected);
      setHasChanges(false);
      setIsCreating(false);
      setNewPlName('');
    }
  }, [trackToAddToPlaylist, showPlaylistModal]);

  if (!showPlaylistModal || !trackToAddToPlaylist) return null;

  const handleToggleFavorite = () => {
    setTempIsFav((prev) => !prev);
    setHasChanges(true);
  };

  const handleTogglePlaylist = (plId: number) => {
    setTempSelectedPlaylistIds((prev) =>
      prev.includes(plId) ? prev.filter((id) => id !== plId) : [...prev, plId]
    );
    setHasChanges(true);
  };

  const handleSaveAndDone = () => {
    if (trackToAddToPlaylist) {
      const currentFav = isTrackFavorite(trackToAddToPlaylist);
      // Αν άλλαξε το αγαπημένο
      if (tempIsFav !== currentFav) {
        toggleFavorite(trackToAddToPlaylist);
      }

      // Ενημέρωση των playlists
      const trackId = trackToAddToPlaylist.id || trackToAddToPlaylist.name || trackToAddToPlaylist.title;
      playlists.forEach((pl) => {
        const currentlyIn = pl.tracks.some((t: any) => (t.id || t.name || t.title) === trackId);
        const shouldBeIn = tempSelectedPlaylistIds.includes(pl.id);
        if (currentlyIn !== shouldBeIn) {
          toggleTrackInPlaylist(pl.id, trackToAddToPlaylist);
        }
      });
    }
    setShowPlaylistModal(false);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPlName.trim()) {
      createNewPlaylist(newPlName);
      setNewPlName('');
      setIsCreating(false);
    }
  };

  const filteredPlaylists = playlists.filter((p) =>
    p.name.toLowerCase().includes(modalSearchTerm.toLowerCase())
  );

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        background: 'rgba(0,0,0,0.65)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000,
      }}
      onClick={() => setShowPlaylistModal(false)}
    >
      <div
        className="spotify-playlist-modal"
        style={{
          width: '320px',
          background: 'var(--bg-modal, #181818)',
          borderRadius: '12px',
          boxShadow: '0 16px 36px rgba(0,0,0,0.6)',
          padding: '16px 14px',
          color: 'var(--text-primary, #fff)',
          display: 'flex',
          flexDirection: 'column',
          maxHeight: '85vh',
          border: '1px solid var(--border-color, rgba(255,255,255,0.08))',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <span style={{ fontSize: '13px', fontWeight: 700, marginBottom: '12px' }}>
          Προσθήκη σε playlist
        </span>

        {/* SEARCH BAR */}
        <div style={{ position: 'relative', marginBottom: '12px' }}>
          <span style={{ position: 'absolute', left: '10px', top: '7px', fontSize: '13px', opacity: 0.6 }}>🔍</span>
          <input
            type="text"
            placeholder="Βρες μια playlist"
            value={modalSearchTerm}
            onChange={(e) => setModalSearchTerm(e.target.value)}
            style={{
              width: '100%',
              padding: '8px 10px 8px 30px',
              borderRadius: '6px',
              border: 'none',
              background: 'var(--bg-input, #282828)',
              color: 'inherit',
              fontSize: '12px',
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
        </div>

        {/* CREATE PLAYLIST ROW */}
        {!isCreating ? (
          <div
            onClick={() => setIsCreating(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '8px 6px',
              cursor: 'pointer',
              borderRadius: '6px',
              fontSize: '13px',
              fontWeight: 600,
              transition: 'background 0.2s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg-card-hover, rgba(255,255,255,0.06))')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
          >
            <span style={{ fontSize: '18px', fontWeight: 300, lineHeight: 1 }}>+</span>
            <span>Δημιουργία νέας playlist</span>
          </div>
        ) : (
          <form onSubmit={handleCreateSubmit} style={{ display: 'flex', gap: '6px', marginBottom: '8px', padding: '0 4px' }}>
            <input
              type="text"
              autoFocus
              placeholder="Όνομα playlist..."
              value={newPlName}
              onChange={(e) => setNewPlName(e.target.value)}
              style={{
                flex: 1,
                padding: '6px 8px',
                borderRadius: '4px',
                border: '1px solid #10b981',
                background: 'var(--bg-input, #222)',
                color: 'inherit',
                fontSize: '12px',
                outline: 'none',
              }}
            />
            <button
              type="submit"
              style={{
                background: '#10b981',
                border: 'none',
                borderRadius: '4px',
                color: '#fff',
                padding: '0 10px',
                fontSize: '11px',
                fontWeight: 'bold',
                cursor: 'pointer',
              }}
            >
              OK
            </button>
          </form>
        )}

        <hr style={{ border: 'none', borderBottom: '1px solid var(--border-color, rgba(255,255,255,0.08))', margin: '8px 0 12px 0' }} />

        {/* LIST */}
        <div style={{ overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '8px', paddingRight: '2px' }}>
          
          <span style={{ fontSize: '11px', fontWeight: 700, opacity: 0.7, marginTop: '4px' }}>
            Αποθηκευμένο σε
          </span>

          {/* LIKED SONGS */}
          <div
            onClick={handleToggleFavorite}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '6px 6px',
              borderRadius: '6px',
              cursor: 'pointer',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg-card-hover, rgba(255,255,255,0.06))')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '4px',
                  background: 'linear-gradient(135deg, #450af5, #c4efd9)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <span style={{ fontSize: '16px' }}>🤍</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '12px', fontWeight: 600 }}>Τραγούδια που σου α...</span>
                <span style={{ fontSize: '11px', opacity: 0.6 }}>📌 {favoriteTracks.length} τραγούδια</span>
              </div>
            </div>

            {/* CHECKBOX */}
            <div
              style={{
                width: '18px',
                height: '18px',
                borderRadius: '50%',
                border: tempIsFav ? 'none' : '2px solid #727272',
                background: tempIsFav ? '#10b981' : 'transparent',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.15s ease',
              }}
            >
              {tempIsFav && <span style={{ color: '#000', fontSize: '11px', fontWeight: 'bold', lineHeight: 1 }}>✓</span>}
            </div>
          </div>

          {/* RECENT PLAYLISTS */}
          {filteredPlaylists.length > 0 && (
            <>
              <span style={{ fontSize: '11px', fontWeight: 700, opacity: 0.7, marginTop: '10px' }}>
                Ενημερώθηκαν πρόσφατα
              </span>

              {filteredPlaylists.map((pl) => {
                const isSelected = tempSelectedPlaylistIds.includes(pl.id);
                return (
                  <div
                    key={pl.id}
                    onClick={() => handleTogglePlaylist(pl.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '6px 6px',
                      borderRadius: '6px',
                      cursor: 'pointer',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg-card-hover, rgba(255,255,255,0.06))')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div
                        style={{
                          width: '38px',
                          height: '38px',
                          borderRadius: '4px',
                          background: 'var(--bg-input, #282828)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '18px',
                        }}
                      >
                        🎵
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontSize: '12px', fontWeight: 600 }}>{pl.name}</span>
                        <span style={{ fontSize: '11px', opacity: 0.6 }}>{pl.tracks.length} τραγούδια</span>
                      </div>
                    </div>

                    {/* CHECKBOX */}
                    <div
                      style={{
                        width: '18px',
                        height: '18px',
                        borderRadius: '50%',
                        border: isSelected ? 'none' : '2px solid #727272',
                        background: isSelected ? '#10b981' : 'transparent',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      {isSelected && <span style={{ color: '#000', fontSize: '11px', fontWeight: 'bold', lineHeight: 1 }}>✓</span>}
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </div>

        {/* BOTTOM ACTIONS: ΑΚΥΡΩΣΗ & ΤΕΛΟΣ */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '10px', marginTop: '14px', paddingTop: '10px', borderTop: '1px solid var(--border-color, rgba(255,255,255,0.08))' }}>
          <button
            onClick={() => setShowPlaylistModal(false)}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-secondary, #b3b3b3)',
              fontSize: '13px',
              fontWeight: 700,
              cursor: 'pointer',
              padding: '8px 14px',
              borderRadius: '20px',
              transition: 'color 0.2s',
            }}
          >
            Ακύρωση
          </button>

          {/* Εμφανίζεται ΜΟΝΟ όταν υπάρχει αλλαγή */}
          {hasChanges && (
            <button
              onClick={handleSaveAndDone}
              className="spotify-done-btn"
              style={{
                background: 'var(--done-btn-bg, #ffffff)',
                color: 'var(--done-btn-text, #000000)',
                border: 'none',
                borderRadius: '500px',
                padding: '8px 20px',
                fontSize: '13px',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'transform 0.1s ease',
              }}
              onMouseDown={(e) => (e.currentTarget.style.transform = 'scale(0.96)')}
              onMouseUp={(e) => (e.currentTarget.style.transform = 'scale(1)')}
            >
              Τέλος
            </button>
          )}
        </div>
      </div>
    </div>
  );
};