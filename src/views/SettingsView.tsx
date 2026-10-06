import React from 'react';
import type { AppTheme } from '../types';
import type { Language, TranslationKeys } from '../constants/translations';

interface SettingsViewProps {
  t: TranslationKeys;
  userFullName: string;
  setUserFullName: (name: string) => void;
  userEmail: string;
  setUserEmail: (email: string) => void;
  handleUpdateProfile: (e: React.FormEvent) => void;
  theme: AppTheme;
  setTheme: (theme: AppTheme) => void;
  lang: Language;
  changeLanguage: (lang: Language) => void;
  isPrivateSession: boolean;
  setIsPrivateSession: (val: boolean) => void;
  manualOffline: boolean;
  setManualOffline: (val: boolean) => void;
  oldPassword: string;
  setOldPassword: (pwd: string) => void;
  newPassword: string;
  setNewPassword: (pwd: string) => void;
  handleChangePassword: (e: React.FormEvent) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  t,
  userFullName,
  setUserFullName,
  userEmail,
  setUserEmail,
  handleUpdateProfile,
  theme,
  setTheme,
  lang,
  changeLanguage,
  isPrivateSession,
  setIsPrivateSession,
  manualOffline,
  setManualOffline,
  oldPassword,
  setOldPassword,
  newPassword,
  setNewPassword,
  handleChangePassword,
}) => {
  return (
    <section className="settings-section">
      <h2>⚙️ {t.settings}</h2>

      {/* 1. PROFILE & EMAIL */}
      <div className="settings-block glass">
        <h3>👤 {t.profileSettings}</h3>
        <form onSubmit={handleUpdateProfile} className="settings-form">
          <div className="form-group-column" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div className="input-field-block">
              <label>{t.displayName}</label>
              <input type="text" value={userFullName} onChange={(e) => setUserFullName(e.target.value)} />
            </div>
            <div className="input-field-block">
              <label>{t.emailAddress}</label>
              <input type="email" value={userEmail} onChange={(e) => setUserEmail(e.target.value)} />
            </div>
            <button type="submit" className="settings-save-btn" style={{ alignSelf: 'flex-start' }}>
              {t.saveProfile}
            </button>
          </div>
        </form>
      </div>

      {/* 2. THEME & LANGUAGE */}
      <div className="settings-block glass">
        <h3>🎨 {t.appearance} & {t.languageSetting}</h3>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div>
            <h4>{t.themeMode}</h4>
            <p style={{ color: '#9ca3af', fontSize: '12px' }}>Dark or Light interface</p>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={() => setTheme('dark')}
              style={{
                padding: '6px 14px',
                borderRadius: '20px',
                border: 'none',
                background: theme === 'dark' ? '#aa3bff' : 'rgba(255,255,255,0.1)',
                color: '#fff',
                cursor: 'pointer',
              }}
            >
              {t.dark}
            </button>
            <button
              onClick={() => setTheme('light')}
              style={{
                padding: '6px 14px',
                borderRadius: '20px',
                border: 'none',
                background: theme === 'light' ? '#aa3bff' : 'rgba(255,255,255,0.1)',
                color: '#fff',
                cursor: 'pointer',
              }}
            >
              {t.light}
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '16px' }}>
          <div>
            <h4>{t.languageSetting}</h4>
            <p style={{ color: '#9ca3af', fontSize: '12px' }}>Select interface language</p>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={() => changeLanguage('el')}
              style={{
                padding: '6px 14px',
                borderRadius: '20px',
                border: 'none',
                background: lang === 'el' ? '#10b981' : 'rgba(255,255,255,0.1)',
                color: '#fff',
                cursor: 'pointer',
              }}
            >
              Ελληνικά
            </button>
            <button
              onClick={() => changeLanguage('en')}
              style={{
                padding: '6px 14px',
                borderRadius: '20px',
                border: 'none',
                background: lang === 'en' ? '#10b981' : 'rgba(255,255,255,0.1)',
                color: '#fff',
                cursor: 'pointer',
              }}
            >
              English
            </button>
          </div>
        </div>
      </div>

      {/* 3. PRIVACY & SPOTIFY-STYLE OFFLINE / PRIVATE SESSION */}
      <div className="settings-block glass">
        <h3>🔒 {t.privacyNetwork}</h3>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div>
            <h4>{t.privateSession}</h4>
            <p style={{ color: '#9ca3af', fontSize: '12px' }}>{t.privateSessionDesc}</p>
          </div>
          <button
            onClick={() => setIsPrivateSession(!isPrivateSession)}
            style={{
              padding: '6px 16px',
              borderRadius: '20px',
              border: 'none',
              background: isPrivateSession ? '#10b981' : '#374151',
              color: '#fff',
              cursor: 'pointer',
              fontWeight: 600,
            }}
          >
            {isPrivateSession ? 'ON' : 'OFF'}
          </button>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '16px' }}>
          <div>
            <h4>{t.forceOffline}</h4>
            <p style={{ color: '#9ca3af', fontSize: '12px' }}>{t.forceOfflineDesc}</p>
          </div>
          <button
            onClick={() => setManualOffline(!manualOffline)}
            style={{
              padding: '6px 16px',
              borderRadius: '20px',
              border: 'none',
              background: manualOffline ? '#ef4444' : '#374151',
              color: '#fff',
              cursor: 'pointer',
              fontWeight: 600,
            }}
          >
            {manualOffline ? 'Offline Active' : 'Normal'}
          </button>
        </div>
      </div>

      {/* 4. CONNECTED DEVICES */}
      <div className="settings-block glass">
        <h3>📱 {t.connectedDevices}</h3>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <div>
            <p style={{ margin: 0, fontWeight: 'bold' }}>{t.currentDevice}</p>
            <span style={{ fontSize: '12px', color: '#10b981' }}>● Active Now</span>
          </div>
        </div>
        <button
          onClick={() => alert(lang === 'el' ? 'Όλες οι άλλες συσκευές αποσυνδέθηκαν.' : 'All other devices have been signed out.')}
          style={{
            padding: '8px 16px',
            borderRadius: '8px',
            border: '1px solid rgba(255,255,255,0.2)',
            background: 'none',
            color: 'inherit',
            cursor: 'pointer',
            fontSize: '13px',
          }}
        >
          {t.disconnectOther}
        </button>
      </div>

      {/* 5. PASSWORD */}
      <div className="settings-block glass">
        <h3>🔑 {t.securitySettings}</h3>
        <form onSubmit={handleChangePassword} className="settings-form">
          <div className="form-group-column">
            <div className="input-field-block">
              <label>{t.currentPassword}</label>
              <input type="password" value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} />
            </div>
            <div className="input-field-block">
              <label>{t.newPassword}</label>
              <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
            </div>
            <button type="submit" className="settings-save-btn password-btn">
              {t.updatePassword}
            </button>
          </div>
        </form>
      </div>

      {/* 6. APP VERSION FOOTER */}
      <div style={{ textAlign: 'center', marginTop: '20px', color: '#9ca3af', fontSize: '13px' }}>
        <p>
          {t.appVersion}: <strong>Beatsync Progressive Web App v1.4.2 (Enterprise Build)</strong>
        </p>
      </div>
    </section>
  );
};