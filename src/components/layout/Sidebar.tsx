import React from 'react';
import type { ActiveTab, Playlist } from '../../types';
import type { TranslationKeys } from '../../constants/translations';
import rythmixLogo from '../../assets/Rythmix.gif';
interface SidebarProps {
  t: TranslationKeys;
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  isAdmin: boolean;
  isOnline: boolean;
  showInstallBtn: boolean;
  playlists: Playlist[];
  selectedPlaylist: Playlist | null;
  setSelectedPlaylist: (pl: Playlist | null) => void;
  setLibrarySubTab: (subTab: 'all' | 'playlists' | 'smarthits') => void;
  setShowLyrics: (show: boolean) => void;
  setSearchResults: (results: any[]) => void;
  setSearchTerm: (term: string) => void;
  handleInstallApp: () => void;
  handleLogout: () => void;
  scrollToAdminSection: (sectionId: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  t,
  activeTab,
  setActiveTab,
  isAdmin,
  isOnline,
  showInstallBtn,
  playlists,
  setSelectedPlaylist,
  setLibrarySubTab,
  setShowLyrics,
  setSearchResults,
  setSearchTerm,
  handleInstallApp,
  handleLogout,
  scrollToAdminSection,
}) => {
  return (
    <aside className="sidebar glass" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: '250px' }}>
      <div>
        <div className="brand-sidebar" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <img 
          src={rythmixLogo} 
          alt="Rythmix logo" 
          style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }} 
        />
        <h2>Rythmix</h2>
      </div>

        <nav className="side-nav">
          {isAdmin ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <button className={activeTab === 'admin' ? 'active' : ''} onClick={() => scrollToAdminSection('admin-overview')}>
                📊 <span>{t.adminDashboard}</span>
              </button>
              <button onClick={() => scrollToAdminSection('section-broadcast')} style={{ paddingLeft: '24px', fontSize: '13px' }}>
                📢 <span>{t.systemBroadcast}</span>
              </button>
              <button onClick={() => scrollToAdminSection('section-users')} style={{ paddingLeft: '24px', fontSize: '13px' }}>
                👥 <span>{t.userManagement}</span>
              </button>
              <button onClick={() => scrollToAdminSection('section-genres')} style={{ paddingLeft: '24px', fontSize: '13px' }}>
                🎛 <span>{t.genreControl}</span>
              </button>
              <button onClick={() => scrollToAdminSection('section-attempts')} style={{ paddingLeft: '24px', fontSize: '13px' }}>
                🔒 <span>{t.loginAttemptsTitle}</span>
              </button>
            </div>
          ) : (
            <>
              <button
                className={activeTab === 'home' ? 'active' : ''}
                onClick={() => {
                  setActiveTab('home');
                  setSearchResults([]);
                  setSearchTerm('');
                  setShowLyrics(false);
                }}
              >
                🏠 <span>{t.home}</span>
              </button>
              <button
                className={activeTab === 'library' ? 'active' : ''}
                onClick={() => {
                  setActiveTab('library');
                  setShowLyrics(false);
                }}
              >
                📚 <span>{t.library}</span>
              </button>
              <button
                className={activeTab === 'favorites' ? 'active' : ''}
                onClick={() => {
                  setActiveTab('favorites');
                  setShowLyrics(false);
                }}
              >
                ❤️ <span>{t.liked}</span>
              </button>
              <button
                className={activeTab === 'settings' ? 'active' : ''}
                onClick={() => {
                  setActiveTab('settings');
                  setShowLyrics(false);
                }}
              >
                ⚙️ <span>{t.settings}</span>
              </button>
            </>
          )}
        </nav>

        {!isAdmin && (
          <div className="sidebar-playlists-section" style={{ padding: '10px 15px', marginTop: '15px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
            <p style={{ fontSize: '12px', color: '#9ca3af', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '1px' }}>{t.playlists}</p>
            <div style={{ maxHeight: '140px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {playlists.length === 0 ? (
                <span style={{ fontSize: '12px', color: '#6b7280' }}>{t.noPlaylists}</span>
              ) : (
                playlists.map(pl => (
                  <button
                    key={pl.id}
                    onClick={() => {
                      setActiveTab('library');
                      setLibrarySubTab('playlists');
                      setSelectedPlaylist(pl);
                    }}
                    style={{ background: 'none', border: 'none', color: 'inherit', textAlign: 'left', padding: '6px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '13px', width: '100%', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
                  >
                    📂 {pl.name}
                  </button>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      <div className="sidebar-footer">
        {showInstallBtn && (
          <button className="pwa-install-sidebar-btn" onClick={handleInstallApp}>✨ {t.installBtn}</button>
        )}
        <div className="status-container">
          <div className={`status-dot ${isOnline ? 'online' : 'offline'}`}></div>
          <span>{isOnline ? t.online : t.offlineMode}</span>
        </div>
        <button className="logout-btn" onClick={handleLogout}>🚪 <span>{t.logout}</span></button>
      </div>
    </aside>
  );
};