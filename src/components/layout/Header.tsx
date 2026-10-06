import React, { useState, useRef, useEffect } from 'react';
import type { ActiveTab, AppTheme } from '../../types';
import type { Language, TranslationKeys } from '../../constants/translations';

interface HeaderProps {
  t: TranslationKeys;
  lang: Language;
  changeLanguage: (newLang: Language) => void;
  theme: AppTheme;
  setTheme: (theme: AppTheme) => void;
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  isAdmin: boolean;
  isOnline: boolean;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  searchMusic: (term: string) => void;
  loading: boolean;
  setSearchResults: (results: any[]) => void;
  setShowLyrics: (show: boolean) => void;
  userFullName?: string;
  handleLogout?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  t,
  lang,
  changeLanguage,
  theme,
  setTheme,
  activeTab,
  setActiveTab,
  isAdmin,
  isOnline,
  searchTerm,
  setSearchTerm,
  searchMusic,
  loading,
  setSearchResults,
  setShowLyrics,
  userFullName,
  handleLogout,
}) => {
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  // Κλείσιμο όταν γίνεται κλικ έξω (μετά την ολοκλήρωση του click event)
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target as Node)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const goToSettings = () => {
    setActiveTab('settings');
    setShowLyrics(false);
    setShowProfileMenu(false);
  };

  const goToSecurity = () => {
    setActiveTab('settings');
    setShowLyrics(false);
    setShowProfileMenu(false);
    setTimeout(() => {
      window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
    }, 100);
  };

  return (
    <header className="view-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 20px', position: 'relative' }}>
      <div style={{ display: 'flex', gap: '8px' }}>
        {activeTab !== 'home' && activeTab !== 'admin' && (
          <button 
            onClick={() => { setActiveTab('home'); setSearchResults([]); setSearchTerm(''); setShowLyrics(false); }}
            style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: 'inherit', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            title="Back"
          >
            ◀
          </button>
        )}
      </div>

      {!isAdmin ? (
        <div className="search-bar" style={{ flex: 1, maxWidth: '400px', margin: '0 20px' }}>
          <input
            type="text"
            placeholder={isOnline ? t.searchPlaceholder : "Offline"}
            disabled={!isOnline}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                searchMusic(searchTerm);
              }
            }}
          />
          <button onClick={() => searchMusic(searchTerm)} disabled={!isOnline}>{loading ? '...' : t.searchBtn}</button>
        </div>
      ) : (
        <div style={{ flex: 1, display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '15px' }}>
          <span style={{ color: '#9ca3af', fontSize: '14px' }}>🌙 Admin Console ({lang.toUpperCase()})</span>
        </div>
      )}

      {/* QUICK TOGGLES & PROFILE MENU */}
      <div style={{ display: 'flex', gap: '10px', alignItems: 'center', position: 'relative' }}>
        <button 
          onClick={() => changeLanguage(lang === 'el' ? 'en' : 'el')}
          style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', color: 'inherit', padding: '6px 10px', borderRadius: '20px', cursor: 'pointer', fontSize: '12px', fontWeight: 600 }}
        >
          🌐 {lang === 'el' ? 'EN' : 'ΕΛ'}
        </button>
        <button 
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', color: 'inherit', padding: '6px 10px', borderRadius: '20px', cursor: 'pointer', fontSize: '12px' }}
          title="Theme toggle"
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>

        {/* PROFILE CHIP & DROPDOWN */}
        {!isAdmin && (
          <div ref={profileMenuRef} style={{ position: 'relative' }}>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowProfileMenu(!showProfileMenu);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '4px 12px 4px 6px',
                borderRadius: '24px',
                border: '1px solid var(--border-color)',
                background: showProfileMenu ? 'var(--bg-card-hover)' : 'var(--bg-card)',
                color: 'var(--text-primary)',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '13px',
              }}
            >
              <div
                style={{
                  width: '26px',
                  height: '26px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, var(--accent), var(--accent-magenta))',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '12px',
                  fontWeight: 'bold',
                }}
              >
                {(userFullName || 'U').charAt(0).toUpperCase()}
              </div>
              <span>{userFullName || 'Profile'}</span>
              <span style={{ fontSize: '10px', opacity: 0.7 }}>{showProfileMenu ? '▲' : '▼'}</span>
            </button>

            {/* USER PROFILE DROPDOWN */}
            {showProfileMenu && (
              <div
                className="glass"
                onClick={(e) => e.stopPropagation()}
                style={{
                  position: 'absolute',
                  top: '42px',
                  right: 0,
                  width: '240px',
                  borderRadius: '14px',
                  boxShadow: '0 12px 30px rgba(0,0,0,0.35)',
                  padding: '16px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                  zIndex: 200,
                  border: '1px solid var(--border-color)',
                  backgroundColor: 'var(--bg-secondary)',
                }}
              >
                {/* Header Profile Info */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
                  <div
                    style={{
                      width: '42px',
                      height: '42px',
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, var(--accent), var(--accent-magenta))',
                      color: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '18px',
                      fontWeight: 'bold',
                    }}
                  >
                    {(userFullName || 'U').charAt(0).toUpperCase()}
                  </div>
                  <div style={{ overflow: 'hidden' }}>
                    <h4 style={{ margin: 0, fontSize: '14px', color: 'var(--text-primary)', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                      {userFullName || 'User'}
                    </h4>
                    <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Premium Member</span>
                  </div>
                </div>

                {/* Profile Actions */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <button
                    onClick={goToSettings}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '8px 10px',
                      background: 'none',
                      border: 'none',
                      color: 'var(--text-primary)',
                      cursor: 'pointer',
                      borderRadius: '8px',
                      fontSize: '13px',
                      textAlign: 'left',
                      width: '100%',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg-card-hover)')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'none')}
                  >
                    ⚙️ <span>{t.settings}</span>
                  </button>

                  <button
                    onClick={goToSecurity}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '8px 10px',
                      background: 'none',
                      border: 'none',
                      color: 'var(--text-primary)',
                      cursor: 'pointer',
                      borderRadius: '8px',
                      fontSize: '13px',
                      textAlign: 'left',
                      width: '100%',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg-card-hover)')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'none')}
                  >
                    🔒 <span>{t.securitySettings}</span>
                  </button>
                </div>

                {/* Logout Button */}
                {handleLogout && (
                  <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '8px' }}>
                    <button
                      onClick={() => {
                        setShowProfileMenu(false);
                        handleLogout();
                      }}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '8px 10px',
                        background: 'rgba(239, 68, 68, 0.1)',
                        border: 'none',
                        color: '#ef4444',
                        cursor: 'pointer',
                        borderRadius: '8px',
                        fontSize: '13px',
                        fontWeight: 600,
                      }}
                    >
                      🚪 <span>{t.logout}</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};