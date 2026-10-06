import React from 'react';
import type { MockUser, BroadcastAnnouncement, LoginAttempt, Track, Playlist } from '../types';
import type { Language, TranslationKeys } from '../constants/translations';

interface AdminViewProps {
  t: TranslationKeys;
  lang: Language;
  usersList: MockUser[];
  loginAttempts: LoginAttempt[];
  offlineTracks: Track[] | undefined;
  playlists: Playlist[];
  storageSizeMB: string;
  broadcastInput: string;
  setBroadcastInput: (val: string) => void;
  handleAddBroadcast: (e: React.FormEvent) => void;
  broadcastList: BroadcastAnnouncement[];
  handleDeleteBroadcast: (id: number) => void;
  toggleUserBlock: (username: string) => void;
  deleteUser: (username: string) => void;
  availableGenres: string[];
  disabledGenres: string[];
  toggleGenreStatus: (genre: string) => void;
}

export const AdminView: React.FC<AdminViewProps> = ({
  t,
  lang,
  usersList,
  loginAttempts,
  offlineTracks,
  playlists,
  storageSizeMB,
  broadcastInput,
  setBroadcastInput,
  handleAddBroadcast,
  broadcastList,
  handleDeleteBroadcast,
  toggleUserBlock,
  deleteUser,
  availableGenres,
  disabledGenres,
  toggleGenreStatus,
}) => {
  return (
    <section className="admin-section" style={{ padding: '20px' }}>
      <div id="admin-overview" style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '25px', scrollMarginTop: '20px' }}>
        <span style={{ width: '4px', height: '24px', background: 'var(--accent, #00e5ff)', display: 'block', borderRadius: '2px' }}></span>
        <h2 style={{ margin: 0, fontSize: '24px' }}>🛡️ {t.adminDashboard}</h2>
      </div>

      {/* METRICS ROW 1 */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', marginBottom: '15px' }}>
        <div className="glass" style={{ padding: '24px', borderRadius: '12px', textAlign: 'center' }}>
          <p style={{ fontSize: '36px', fontWeight: 'bold', color: '#00e5ff', margin: '0 0 10px 0' }}>{usersList.length + 1}</p>
          <span style={{ color: '#9ca3af', fontSize: '14px' }}>{t.regUsers}</span>
        </div>

        <div className="glass" style={{ padding: '24px', borderRadius: '12px', textAlign: 'center' }}>
          <p style={{ fontSize: '36px', fontWeight: 'bold', color: '#10b981', margin: '0 0 10px 0' }}>
            {loginAttempts.filter((a) => a.status === 'Success').length}
          </p>
          <span style={{ color: '#9ca3af', fontSize: '14px' }}>{t.successLogins}</span>
        </div>

        <div className="glass" style={{ padding: '24px', borderRadius: '12px', textAlign: 'center' }}>
          <p style={{ fontSize: '36px', fontWeight: 'bold', color: '#ef4444', margin: '0 0 10px 0' }}>
            {loginAttempts.filter((a) => a.status === 'Failed').length}
          </p>
          <span style={{ color: '#9ca3af', fontSize: '14px' }}>{t.failedAttempts}</span>
        </div>

        <div className="glass" style={{ padding: '24px', borderRadius: '12px', textAlign: 'center' }}>
          <p style={{ fontSize: '36px', fontWeight: 'bold', color: '#ec4899', margin: '0 0 10px 0' }}>{offlineTracks?.length || 0}</p>
          <span style={{ color: '#9ca3af', fontSize: '14px' }}>{t.offlineTracks}</span>
        </div>
      </div>

      {/* METRICS ROW 2 */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', marginBottom: '30px' }}>
        <div className="glass" style={{ padding: '24px', borderRadius: '12px', textAlign: 'center' }}>
          <p style={{ fontSize: '36px', fontWeight: 'bold', color: '#f59e0b', margin: '0 0 10px 0' }}>42</p>
          <span style={{ color: '#9ca3af', fontSize: '14px' }}>{t.totalPlays}</span>
        </div>

        <div className="glass" style={{ padding: '24px', borderRadius: '12px', textAlign: 'center' }}>
          <p style={{ fontSize: '36px', fontWeight: 'bold', color: '#a855f7', margin: '0 0 10px 0' }}>{playlists.length}</p>
          <span style={{ color: '#9ca3af', fontSize: '14px' }}>{t.playlists}</span>
        </div>

        <div className="glass" style={{ padding: '24px', borderRadius: '12px', textAlign: 'center' }}>
          <p style={{ fontSize: '36px', fontWeight: 'bold', color: '#38bdf8', margin: '0 0 10px 0' }}>{storageSizeMB} MB</p>
          <span style={{ color: '#9ca3af', fontSize: '14px' }}>{t.indexedStorage}</span>
        </div>
      </div>

      {/* 1. BROADCASTS */}
      <div id="section-broadcast" className="glass" style={{ padding: '24px', borderRadius: '12px', marginBottom: '25px', scrollMarginTop: '20px' }}>
        <h3 style={{ margin: '0 0 15px 0', fontSize: '18px' }}>📢 {t.systemBroadcast}</h3>
        <form onSubmit={handleAddBroadcast} style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '20px' }}>
          <input
            type="text"
            placeholder="Add an announcement..."
            value={broadcastInput}
            onChange={(e) => setBroadcastInput(e.target.value)}
            style={{ flex: 1, padding: '10px 14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.05)', color: 'inherit' }}
          />
          <button type="submit" style={{ padding: '10px 20px', background: '#a855f7', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 }}>
            {t.publish}
          </button>
        </form>

        <div>
          <h4 style={{ margin: '0 0 10px 0', fontSize: '14px' }}>{t.activeAnnouncements} ({broadcastList.length}):</h4>
          {broadcastList.length === 0 ? (
            <p style={{ fontSize: '13px', color: '#6b7280', margin: 0 }}>{t.noAnnouncements}</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {broadcastList.map((b) => (
                <div key={b.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', background: 'rgba(168, 85, 247, 0.1)', border: '1px solid rgba(168, 85, 247, 0.3)', borderRadius: '8px' }}>
                  <span style={{ fontSize: '14px' }}>💬 {b.text}</span>
                  <button onClick={() => handleDeleteBroadcast(b.id)} style={{ padding: '6px 12px', background: '#ef4444', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: 600 }}>
                    {t.remove}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 2. USER MANAGEMENT */}
      <div id="section-users" className="glass" style={{ padding: '24px', borderRadius: '12px', marginBottom: '25px', scrollMarginTop: '20px' }}>
        <h3 style={{ margin: '0 0 20px 0', fontSize: '18px' }}>👥 {t.userManagement}</h3>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', color: '#9ca3af' }}>
                <th style={{ padding: '10px' }}>{t.nameCol}</th>
                <th style={{ padding: '10px' }}>Username</th>
                <th style={{ padding: '10px' }}>Email</th>
                <th style={{ padding: '10px' }}>{t.statusCol}</th>
                <th style={{ padding: '10px', textAlign: 'right' }}>{t.actionsCol}</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <td style={{ padding: '12px 10px', fontWeight: 600 }}>Μαρία</td>
                <td style={{ padding: '12px 10px' }}>maria</td>
                <td style={{ padding: '12px 10px', color: '#9ca3af' }}>maria@beatsync.com</td>
                <td style={{ padding: '12px 10px' }}>
                  <span style={{ color: '#10b981', fontWeight: 500 }}>Active</span>
                </td>
                <td style={{ padding: '12px 10px', textAlign: 'right', color: '#6b7280', fontSize: '12px' }}>Default</td>
              </tr>
              {usersList.map((u, i) => (
                <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <td style={{ padding: '12px 10px', fontWeight: 600 }}>{u.fullName}</td>
                  <td style={{ padding: '12px 10px' }}>{u.username}</td>
                  <td style={{ padding: '12px 10px', color: '#9ca3af' }}>{u.email || '-'}</td>
                  <td style={{ padding: '12px 10px' }}>
                    <span style={{ color: u.isBlocked ? '#ef4444' : '#10b981', fontWeight: 500 }}>
                      {u.isBlocked ? 'Blocked' : 'Active'}
                    </span>
                  </td>
                  <td style={{ padding: '12px 10px', textAlign: 'right', display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                    <button onClick={() => toggleUserBlock(u.username)} style={{ padding: '4px 10px', borderRadius: '4px', border: 'none', background: u.isBlocked ? '#10b981' : '#f59e0b', color: '#fff', cursor: 'pointer', fontSize: '12px' }}>
                      {u.isBlocked ? t.unblock : t.block}
                    </button>
                    <button onClick={() => deleteUser(u.username)} style={{ padding: '4px 10px', borderRadius: '4px', border: 'none', background: '#ef4444', color: '#fff', cursor: 'pointer', fontSize: '12px' }}>
                      {t.delete}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. GENRE CONTROL */}
      <div id="section-genres" className="glass" style={{ padding: '24px', borderRadius: '12px', marginBottom: '25px', scrollMarginTop: '20px' }}>
        <h3 style={{ margin: '0 0 15px 0', fontSize: '18px' }}>🎛️ {t.genreControl}</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
          {availableGenres.map((genre) => {
            const isDisabled = disabledGenres.includes(genre);
            return (
              <div key={genre} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.06)' }}>
                <span style={{ fontWeight: 600, color: isDisabled ? '#6b7280' : 'inherit' }}>{genre}</span>
                <button onClick={() => toggleGenreStatus(genre)} style={{ padding: '6px 14px', borderRadius: '20px', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '12px', background: isDisabled ? '#374151' : '#10b981', color: '#fff' }}>
                  {isDisabled ? (lang === 'el' ? 'Ανενεργό' : 'Disabled') : (lang === 'el' ? 'Ενεργό' : 'Active')}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. LOGIN ATTEMPTS */}
      <div id="section-attempts" className="glass" style={{ padding: '24px', borderRadius: '12px', scrollMarginTop: '20px' }}>
        <h3 style={{ margin: '0 0 20px 0', fontSize: '18px' }}>🔒 {t.loginAttemptsTitle}</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {loginAttempts.map((att, idx) => (
            <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px' }}>
              <strong>{att.user}</strong>
              <div style={{ display: 'flex', gap: '25px', alignItems: 'center' }}>
                <span style={{ color: att.status === 'Success' ? '#10b981' : '#ef4444', fontWeight: 500, fontSize: '14px' }}>
                  {att.status === 'Success' ? '✓ Success' : '✕ Failed'}
                </span>
                <span style={{ color: '#9ca3af', fontSize: '13px' }}>{att.time}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};