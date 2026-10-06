import React, { useState, useRef, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from './db';
import './App.css';

// TYPES & CONSTANTS
import type { Track, Playlist, MockUser, BroadcastAnnouncement, LoginAttempt, ActiveTab, LibrarySubTab, AppTheme } from './types';
import { translations, type Language } from './constants/translations';

// COMPONENTS
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { PlayerBar } from './components/player/PlayerBar';
import { PlaylistModal } from './components/modals/PlaylistModal';

// VIEWS
import { AuthView } from './views/AuthView';
import { HomeView } from './views/HomeView';
import { LibraryView } from './views/LibraryView';
import { FavoritesView } from './views/FavoritesView';
import { SettingsView } from './views/SettingsView';
import { AdminView } from './views/AdminView';

function App() {
  const [lang, setLang] = useState<Language>(() => (localStorage.getItem('app_lang') as Language) || 'el');
  const [theme, setTheme] = useState<AppTheme>(() => (localStorage.getItem('app_theme') as AppTheme) || 'dark');
  const t = translations[lang];

  // NETWORK & SESSIONS
  const [isOnlineState, setIsOnlineState] = useState(navigator.onLine);
  const [manualOffline, setManualOffline] = useState(false);
  const isOnline = isOnlineState && !manualOffline;
  const [isPrivateSession, setIsPrivateSession] = useState(false);

  // AUTH
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [formUsername, setFormUsername] = useState('');
  const [formPassword, setFormPassword] = useState('');
  const [formFullName, setFormFullName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formConfirmPassword, setFormConfirmPassword] = useState('');

  // USER & ADMIN DATA
  const [userFullName, setUserFullName] = useState('User');
  const [userEmail, setUserEmail] = useState('user@beatsync.com');
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [usersList, setUsersList] = useState<MockUser[]>(() => {
    try { return JSON.parse(localStorage.getItem('mock_users') || '[]'); } catch { return []; }
  });
  const [loginAttempts, setLoginAttempts] = useState<LoginAttempt[]>(() => {
    try { return JSON.parse(localStorage.getItem('login_attempts') || '[]'); } catch { return []; }
  });
  const [broadcastList, setBroadcastList] = useState<BroadcastAnnouncement[]>(() => {
    try { return JSON.parse(localStorage.getItem('system_broadcast_list') || '[]'); } catch { return []; }
  });
  const [broadcastInput, setBroadcastInput] = useState('');
  const [dismissedBroadcastIds, setDismissedBroadcastIds] = useState<number[]>(() => {
    try { return JSON.parse(localStorage.getItem('dismissed_broadcasts') || '[]'); } catch { return []; }
  });

  // TABS & FILTERS
  const [activeTab, setActiveTab] = useState<ActiveTab>(() => (localStorage.getItem('active_tab') as ActiveTab) || 'home');
  const [librarySubTab, setLibrarySubTab] = useState<LibrarySubTab>('all');
  const [homeFilter, setHomeFilter] = useState<'all' | 'music' | 'podcasts'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<Track[]>([]);
  const [loading, setLoading] = useState(false);

  // PLAYLISTS & TRACKS
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [selectedPlaylist, setSelectedPlaylist] = useState<Playlist | null>(null);
  const [showPlaylistModal, setShowPlaylistModal] = useState(false);
  const [trackToAddToPlaylist, setTrackToAddToPlaylist] = useState<Track | null>(null);
  const [modalSearchTerm, setModalSearchTerm] = useState('');
  const [popularTracks, setPopularTracks] = useState<Track[]>([]);
  const [recentlyPlayed, setRecentlyPlayed] = useState<Track[]>([]);
  const [downloadingTrackId, setDownloadingTrackId] = useState<any | null>(null);

  // GENRES
  const availableGenres = ['Lo-Fi', 'Chillout', 'Rock', 'Electronic', 'Jazz'];
  const [disabledGenres, setDisabledGenres] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('disabled_genres') || '[]'); } catch { return []; }
  });

  const toggleGenreStatus = (genre: string) => {
    const updated = disabledGenres.includes(genre)
      ? disabledGenres.filter((g) => g !== genre)
      : [...disabledGenres, genre];
    setDisabledGenres(updated);
    localStorage.setItem('disabled_genres', JSON.stringify(updated));
  };

  // AUDIO & PLAYER
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isShuffle, setIsShuffle] = useState(false);
  const [isRepeat, setIsRepeat] = useState(false);
  const [queue, setQueue] = useState<Track[]>([]);
  const [showQueue, setShowQueue] = useState(false);
  const [sleepTimerMinutes, setSleepTimerMinutes] = useState<number | null>(null);
  const [sleepTimerSecondsLeft, setSleepTimerSecondsLeft] = useState<number | null>(null);

  // LYRICS STATE & LRCLIB INTEGRATION
  const [showLyrics, setShowLyrics] = useState(false);
  const [fetchedLyrics, setFetchedLyrics] = useState<string>('');
  const [lyricsLoading, setLyricsLoading] = useState<boolean>(false);

  // PWA & REFS
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallBtn, setShowInstallBtn] = useState(false);
  const audioPlayerRef = useRef<HTMLAudioElement>(null);
  const offlineTracks = useLiveQuery(() => db.tracks.toArray());
  const [storageSizeMB, setStorageSizeMB] = useState('0.00');

  // EFFECTS
  useEffect(() => {
    localStorage.setItem('app_theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('active_tab', activeTab);
  }, [activeTab]);

  useEffect(() => {
    if (offlineTracks) {
      const totalBytes = offlineTracks.reduce((acc, t) => acc + (t.audioBlob ? t.audioBlob.size : 0), 0);
      setStorageSizeMB((totalBytes / (1024 * 1024)).toFixed(2));
    }
  }, [offlineTracks]);

  useEffect(() => {
    const onOnline = () => setIsOnlineState(true);
    const onOffline = () => setIsOnlineState(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowInstallBtn(true);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);

    const session = localStorage.getItem('user_session');
    if (session) {
      setIsLoggedIn(true);
      setUsername(session);
      if (session.toLowerCase() === 'admin') {
        setIsAdmin(true);
        setUserFullName('Administrator');
      } else {
        const u = usersList.find((x) => x.username.toLowerCase() === session.toLowerCase());
        if (u) {
          setUserFullName(u.fullName || session);
          setUserEmail(u.email || `${session}@beatsync.com`);
        } else if (session.toLowerCase() === 'demo') {
          setUserFullName('Demo User');
          setUserEmail('demo@beatsync.com');
        } else if (session.toLowerCase() === 'maria') {
          setUserFullName('Μαρία');
          setUserEmail('maria@beatsync.com');
        }
      }
    }

    // Φόρτωση αρχικής σελίδας (Jamendo + iTunes via Vite Proxy)
    Promise.allSettled([
      fetch('https://api.jamendo.com/v3.0/tracks/?client_id=b2e656fd&format=json&limit=6&order=popularity_total').then((r) => r.json()),
      fetch('/itunes-api/search?term=pop+hits&media=music&entity=song&limit=6').then((r) => r.json())
    ]).then(([jamendoRes, itunesRes]) => {
      const jamendoTracks: Track[] =
        jamendoRes.status === 'fulfilled' && jamendoRes.value.results
          ? jamendoRes.value.results.map((t: any) => ({
              id: t.id,
              name: t.name,
              title: t.name,
              artist: t.artist_name,
              artist_name: t.artist_name,
              image: t.image,
              cover: t.image,
              audio: t.audio,
              audio_url: t.audio,
              lyrics: 'Jamendo track'
            }))
          : [];

      const itunesTracks: Track[] =
        itunesRes.status === 'fulfilled' && itunesRes.value.results
          ? itunesRes.value.results
              .filter((item: any) => item.previewUrl)
              .map((item: any) => ({
                id: `itunes-${item.trackId}`,
                name: item.trackName,
                title: item.trackName,
                artist: item.artistName,
                artist_name: item.artistName,
                image: item.artworkUrl100 ? item.artworkUrl100.replace('100x100bb', '600x600bb') : '/pwa-192x192.png',
                cover: item.artworkUrl100 ? item.artworkUrl100.replace('100x100bb', '600x600bb') : '/pwa-192x192.png',
                audio: item.previewUrl,
                audio_url: item.previewUrl,
                lyrics: `Album: ${item.collectionName || 'Single'}`
              }))
          : [];

      const combined = [...jamendoTracks, ...itunesTracks];
      if (combined.length > 0) {
        setPopularTracks(combined);
      } else {
        setPopularTracks([
          {
            id: 101,
            name: 'RED LIGHT',
            title: 'RED LIGHT',
            artist: 'Egor Budennyy',
            artist_name: 'Egor Budennyy',
            image: '/pwa-192x192.png',
            cover: '/pwa-192x192.png',
            audio: 'https://prod-1.storage.jamendo.com/?trackid=1885250&format=mp31&from=app-dev',
            audio_url: 'https://prod-1.storage.jamendo.com/?trackid=1885250&format=mp31&from=app-dev',
            lyrics: 'Instrumental beat'
          }
        ]);
      }
    }).catch(console.error);

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
    };
  }, []);

  useEffect(() => {
    if (username && username !== 'admin') {
      try {
        setPlaylists(JSON.parse(localStorage.getItem(`user_playlists_${username}`) || '[]'));
        setRecentlyPlayed(JSON.parse(localStorage.getItem(`track_history_${username}`) || '[]'));
      } catch {
        setPlaylists([]);
        setRecentlyPlayed([]);
      }
    }
  }, [username]);

  // SLEEP TIMER
  useEffect(() => {
    if (!sleepTimerSecondsLeft) return;
    const timer = setInterval(() => setSleepTimerSecondsLeft((s) => (s && s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(timer);
  }, [sleepTimerSecondsLeft]);

  // MEDIA SESSION
  useEffect(() => {
    if ('mediaSession' in navigator && currentTrack) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: currentTrack.title || currentTrack.name || '',
        artist: currentTrack.artist || currentTrack.artist_name || 'Beatsync',
        artwork: [{ src: currentTrack.cover || currentTrack.image || '/pwa-192x192.png', sizes: '512x512', type: 'image/png' }],
      });
    }
  }, [currentTrack]);

  // Ασφαλής εναλλαγή και αναπαραγωγή κομματιού χωρίς κολλήματα
  useEffect(() => {
    const audio = audioPlayerRef.current;
    if (!audio || !currentTrack?.playingUrl) return;

    audio.src = currentTrack.playingUrl;
    audio.load();

    if (isPlaying) {
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch((err) => {
          if (err.name !== 'AbortError') {
            console.warn('Playback error:', err);
          }
        });
      }
    }
  }, [currentTrack?.playingUrl]);

  // LRCLIB API: Αυτόματη ανάκτηση πραγματικών στίχων
  useEffect(() => {
    if (!showLyrics || !currentTrack) return;

    const trackName = currentTrack.title || currentTrack.name || '';
    const artistName = currentTrack.artist || currentTrack.artist_name || '';

    if (!trackName) return;

    setLyricsLoading(true);
    setFetchedLyrics('');

    const cleanTrack = trackName.replace(/\(.*?\)|\[.*?\]|- Single/gi, '').trim();
    const cleanArtist = artistName.split(',')[0].split('&')[0].trim();

    fetch(`https://lrclib.net/api/get?artist_name=${encodeURIComponent(cleanArtist)}&track_name=${encodeURIComponent(cleanTrack)}`)
      .then((r) => {
        if (!r.ok) throw new Error('Not found');
        return r.json();
      })
      .then((data) => {
        if (data.plainLyrics) {
          setFetchedLyrics(data.plainLyrics);
        } else if (data.syncedLyrics) {
          const plain = data.syncedLyrics.replace(/\[\d+:\d+\.\d+\]\s?/g, '');
          setFetchedLyrics(plain);
        } else {
          setFetchedLyrics(currentTrack.lyrics || 'Δεν βρέθηκαν στίχοι για αυτό το κομμάτι.');
        }
      })
      .catch(() => {
        setFetchedLyrics(currentTrack.lyrics || 'Δεν βρέθηκαν στίχοι για αυτό το κομμάτι.');
      })
      .finally(() => {
        setLyricsLoading(false);
      });
  }, [showLyrics, currentTrack]);

  // AUTH HANDLERS
  const logAttempt = (user: string, status: 'Success' | 'Failed') => {
    const updated: LoginAttempt[] = [{ user, status, time: new Date().toLocaleString(lang === 'el' ? 'el-GR' : 'en-US') }, ...loginAttempts].slice(0, 10);
    setLoginAttempts(updated);
    localStorage.setItem('login_attempts', JSON.stringify(updated));
  };

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUser = formUsername.trim();
    const normalizedUser = cleanUser.toLowerCase();

    if (!cleanUser || !formPassword.trim()) {
      alert(lang === 'el' ? 'Συμπληρώστε όλα τα πεδία!' : 'Please fill all fields!');
      return;
    }

    if (normalizedUser === 'admin' && formPassword === '1234') {
      logAttempt('admin', 'Success');
      localStorage.setItem('user_session', 'admin');
      setIsLoggedIn(true);
      setUsername('admin');
      setIsAdmin(true);
      setUserFullName('Administrator');
      setActiveTab('admin');
      setFormUsername('');
      setFormPassword('');
      return;
    }

    if (normalizedUser === 'demo' && formPassword === '1234') {
      logAttempt('demo', 'Success');
      localStorage.setItem('user_session', 'demo');
      setIsLoggedIn(true);
      setUsername('demo');
      setIsAdmin(false);
      setUserFullName('Demo User');
      setUserEmail('demo@beatsync.com');
      setFormUsername('');
      setFormPassword('');
      return;
    }

    const users = JSON.parse(localStorage.getItem('mock_users') || '[]');

    if (authMode === 'register') {
      const userExists = users.some((u: any) => u.username.toLowerCase() === normalizedUser);
      if (userExists || normalizedUser === 'admin' || normalizedUser === 'demo') {
        logAttempt(cleanUser, 'Failed');
        alert(lang === 'el' ? 'Το όνομα χρήστη υπάρχει ήδη!' : 'Username already exists!');
        return;
      }
      const newUser: MockUser = {
        username: cleanUser,
        password: formPassword,
        fullName: formFullName.trim() || cleanUser,
        email: formEmail.trim() || `${normalizedUser}@beatsync.com`,
        isBlocked: false,
      };
      const updated = [...users, newUser];
      setUsersList(updated);
      localStorage.setItem('mock_users', JSON.stringify(updated));
      logAttempt(cleanUser, 'Success');
      localStorage.setItem('user_session', cleanUser);
      setIsLoggedIn(true);
      setUsername(cleanUser);
      setIsAdmin(false);
      setUserFullName(newUser.fullName);
      setUserEmail(newUser.email || 'user@beatsync.com');
      setFormUsername('');
      setFormPassword('');
      setFormFullName('');
      setFormEmail('');
      setFormConfirmPassword('');
      return;
    }

    let validUser = users.find(
      (u: any) => u.username.toLowerCase() === normalizedUser && u.password === formPassword
    );

    if (!validUser && (normalizedUser === 'μαρία' || normalizedUser === 'μαρια' || normalizedUser === 'maria') && formPassword === '1234') {
      const mariaInitialUser: MockUser = {
        username: 'maria',
        password: '1234',
        fullName: 'Μαρία',
        email: 'maria@beatsync.com',
        isBlocked: false,
      };
      users.push(mariaInitialUser);
      localStorage.setItem('mock_users', JSON.stringify(users));
      setUsersList(users);
      validUser = mariaInitialUser;
    }

    if (validUser) {
      if (validUser.isBlocked) {
        logAttempt(cleanUser, 'Failed');
        alert(lang === 'el' ? 'Ο λογαριασμός είναι απενεργοποιημένος!' : 'Account is suspended!');
        return;
      }
      logAttempt(cleanUser, 'Success');
      localStorage.setItem('user_session', validUser.username);
      setIsLoggedIn(true);
      setUsername(validUser.username);
      setIsAdmin(false);
      setUserFullName(validUser.fullName || validUser.username);
      setUserEmail(validUser.email || 'user@beatsync.com');
      setFormUsername('');
      setFormPassword('');
    } else {
      logAttempt(cleanUser, 'Failed');
      alert(lang === 'el' ? 'Λάθος στοιχεία σύνδεσης!' : 'Invalid username or password!');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user_session');
    setIsLoggedIn(false);
    setUsername('');
    setIsAdmin(false);
    setShowLyrics(false);

    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
      audioPlayerRef.current.currentTime = 0;
    }
    setIsPlaying(false);
    setCurrentTrack(null);

    setAuthMode('login');
    setFormUsername('');
    setFormPassword('');
    setFormFullName('');
    setFormEmail('');
    setFormConfirmPassword('');
  };

  const playTrack = (track: Track, newQueue?: Track[]) => {
    if (currentTrack?.playingUrl && currentTrack.playingUrl.startsWith('blob:')) {
      URL.revokeObjectURL(currentTrack.playingUrl);
    }
    const url = track.audioBlob ? URL.createObjectURL(track.audioBlob) : (track.audio || track.audio_url);
    setCurrentTrack({ ...track, playingUrl: url });
    setIsPlaying(true);
    if (newQueue) setQueue(newQueue);
    if (!isPrivateSession) {
      const history = [track, ...recentlyPlayed.filter((t) => (t.id || t.name) !== (track.id || track.name))].slice(0, 6);
      setRecentlyPlayed(history);
      localStorage.setItem(`track_history_${username}`, JSON.stringify(history));
    }
  };

  const playNext = () => {
    if (queue.length > 0) {
      playTrack(queue[0], queue.slice(1));
      return;
    }
    const list: any[] = activeTab === 'library' ? (offlineTracks || []) : popularTracks;
    if (!list.length || !currentTrack) return;
    const currentId = currentTrack.id || (currentTrack as any).name || currentTrack.title;
    const idx = list.findIndex((t: any) => (t.id || t.name || t.title) === currentId);
    playTrack(list[(idx + 1) % list.length]);
  };

  const playPrevious = () => {
    const list: any[] = activeTab === 'library' ? (offlineTracks || []) : popularTracks;
    if (!list.length || !currentTrack) return;
    const currentId = currentTrack.id || (currentTrack as any).name || currentTrack.title;
    const idx = list.findIndex((t: any) => (t.id || t.name || t.title) === currentId);
    playTrack(list[(idx - 1 + list.length) % list.length]);
  };

  const saveOffline = async (track: Track) => {
    setDownloadingTrackId(track.id || track.name);
    try {
      const resp = await fetch(track.audio || track.audio_url || '');
      const blob = await resp.blob();
      await db.tracks.add({
        title: track.name || track.title || 'Track',
        artist: track.artist_name || track.artist || 'Unknown Artist',
        cover: track.image || track.cover || '/pwa-192x192.png',
        audioBlob: blob,
        lyrics: track.lyrics || 'No lyrics',
        isFavorite: false,
      });
      alert(lang === 'el' ? '✅ Αποθηκεύτηκε Offline!' : '✅ Saved Offline!');
    } catch {
      alert(lang === 'el' ? 'Σφάλμα κατά την αποθήκευση.' : 'Error saving track.');
    } finally {
      setDownloadingTrackId(null);
    }
  };

  // LIKE / UNLIKE TOGGLE
  const toggleFavorite = async (track: Track) => {
    const trackTitle = track.title || track.name;
    const existing = offlineTracks?.find((x) => (x.title || x.name) === trackTitle);

    if (existing && existing.id) {
      await db.tracks.update(existing.id, { isFavorite: !existing.isFavorite });
    } else {
      await db.tracks.add({
        title: track.name || track.title || 'Track',
        artist: track.artist_name || track.artist || 'Unknown Artist',
        cover: track.image || track.cover || '/pwa-192x192.png',
        audioBlob: null as any,
        audio: track.audio || track.audio_url,
        lyrics: track.lyrics || 'No lyrics',
        isFavorite: true,
      });
    }
  };

  // TOGGLE ΣΕ PLAYLIST
  const toggleTrackInPlaylist = (playlistId: number, track: Track) => {
    const trackId = track.id || track.name || track.title;
    const updated = playlists.map((pl) => {
      if (pl.id === playlistId) {
        const exists = pl.tracks.some((t: any) => (t.id || t.name || t.title) === trackId);
        return {
          ...pl,
          tracks: exists
            ? pl.tracks.filter((t: any) => (t.id || t.name || t.title) !== trackId)
            : [...pl.tracks, track],
        };
      }
      return pl;
    });
    setPlaylists(updated);
    localStorage.setItem(`user_playlists_${username}`, JSON.stringify(updated));
  };

  const isTrackFavoriteHelper = (tr: Track) => {
    return !!offlineTracks?.find((x) => (x.title || x.name) === (tr.title || tr.name))?.isFavorite;
  };

  const visibleBroadcasts = broadcastList.filter((b: BroadcastAnnouncement) => !dismissedBroadcastIds.includes(b.id));

  const handleDismissUserBroadcast = (id: number) => {
    const updated = [...dismissedBroadcastIds, id];
    setDismissedBroadcastIds(updated);
    localStorage.setItem('dismissed_broadcasts', JSON.stringify(updated));
  };

  if (!isLoggedIn) {
    return (
      <AuthView
        t={t}
        lang={lang}
        authMode={authMode}
        setAuthMode={setAuthMode}
        formUsername={formUsername}
        setFormUsername={setFormUsername}
        formPassword={formPassword}
        setFormPassword={setFormPassword}
        formFullName={formFullName}
        setFormFullName={setFormFullName}
        formEmail={formEmail}
        setFormEmail={setFormEmail}
        formConfirmPassword={formConfirmPassword}
        setFormConfirmPassword={setFormConfirmPassword}
        handleAuth={handleAuth}
      />
    );
  }

  const spotlightTrack: Track = popularTracks[0] || { id: 999, name: 'Summer Beats', artist_name: 'Beatsync', image: '/pwa-192x192.png' };

  return (
    <div className={`app-layout theme-${theme}`}>
      <Sidebar
        t={t}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isAdmin={isAdmin}
        isOnline={isOnline}
        showInstallBtn={showInstallBtn}
        playlists={playlists}
        selectedPlaylist={selectedPlaylist}
        setSelectedPlaylist={setSelectedPlaylist}
        setLibrarySubTab={setLibrarySubTab}
        setShowLyrics={setShowLyrics}
        setSearchResults={setSearchResults}
        setSearchTerm={setSearchTerm}
        handleInstallApp={() => deferredPrompt?.prompt()}
        handleLogout={handleLogout}
        scrollToAdminSection={(id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })}
      />

      <main className="main-view">
        {!isOnline && (
          <div style={{ background: '#ef4444', padding: '8px 20px', color: '#fff', fontSize: '13px', textAlign: 'center', fontWeight: 600 }}>
            ⚡ {t.offlineBannerWarning}
          </div>
        )}

        {!isAdmin && visibleBroadcasts.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            {visibleBroadcasts.map((b: BroadcastAnnouncement) => (
              <div key={b.id} style={{ background: 'linear-gradient(90deg, #aa3bff, #6366f1)', padding: '8px 20px', color: '#fff', fontSize: '13px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>📢 <strong>Notice:</strong> {b.text}</span>
                <button onClick={() => handleDismissUserBroadcast(b.id)} style={{ background: 'none', border: 'none', color: '#fff', fontSize: '16px', cursor: 'pointer', padding: '0 6px', fontWeight: 'bold' }}>✕</button>
              </div>
            ))}
          </div>
        )}

        <Header
          t={t}
          lang={lang}
          changeLanguage={(l) => { setLang(l); localStorage.setItem('app_lang', l); }}
          theme={theme}
          setTheme={setTheme}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          isAdmin={isAdmin}
          isOnline={isOnline}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          searchMusic={async (q) => {
            setLoading(true);
            try {
              const [jamendoRes, itunesRes] = await Promise.allSettled([
                fetch(`https://api.jamendo.com/v3.0/tracks/?client_id=b2e656fd&format=json&limit=10&search=${encodeURIComponent(q)}`).then((r) => r.json()),
                fetch(`/itunes-api/search?term=${encodeURIComponent(q)}&media=music&entity=song&limit=10`).then((r) => r.json())
              ]);

              const jamendoTracks: Track[] =
                jamendoRes.status === 'fulfilled' && jamendoRes.value.results
                  ? jamendoRes.value.results.map((t: any) => ({
                      id: t.id,
                      name: t.name,
                      title: t.name,
                      artist: t.artist_name,
                      artist_name: t.artist_name,
                      image: t.image,
                      cover: t.image,
                      audio: t.audio,
                      audio_url: t.audio,
                      lyrics: 'Jamendo track'
                    }))
                  : [];

              const itunesTracks: Track[] =
                itunesRes.status === 'fulfilled' && itunesRes.value.results
                  ? itunesRes.value.results
                      .filter((item: any) => item.previewUrl)
                      .map((item: any) => ({
                        id: `itunes-${item.trackId}`,
                        name: item.trackName,
                        title: item.trackName,
                        artist: item.artistName,
                        artist_name: item.artistName,
                        image: item.artworkUrl100 ? item.artworkUrl100.replace('100x100bb', '600x600bb') : '/pwa-192x192.png',
                        cover: item.artworkUrl100 ? item.artworkUrl100.replace('100x100bb', '600x600bb') : '/pwa-192x192.png',
                        audio: item.previewUrl,
                        audio_url: item.previewUrl,
                        lyrics: `Album: ${item.collectionName || 'Single'}`
                      }))
                  : [];

              setSearchResults([...jamendoTracks, ...itunesTracks]);
            } catch (err) {
              console.error('Search error:', err);
            } finally {
              setLoading(false);
            }
          }}
          loading={loading}
          setSearchResults={setSearchResults}
          setShowLyrics={setShowLyrics}
          userFullName={userFullName}
          handleLogout={handleLogout}
        />

        <div className="scroll-content">
          <div className="content-wrapper">
            {isAdmin ? (
              <AdminView
                t={t}
                lang={lang}
                usersList={usersList}
                loginAttempts={loginAttempts}
                offlineTracks={offlineTracks}
                playlists={playlists}
                storageSizeMB={storageSizeMB}
                broadcastInput={broadcastInput}
                setBroadcastInput={setBroadcastInput}
                handleAddBroadcast={(e) => {
                  e.preventDefault();
                  if (!broadcastInput.trim()) return;
                  const updated = [{ id: Date.now(), text: broadcastInput.trim() }, ...broadcastList];
                  setBroadcastList(updated);
                  localStorage.setItem('system_broadcast_list', JSON.stringify(updated));
                  setBroadcastInput('');
                }}
                broadcastList={broadcastList}
                handleDeleteBroadcast={(id) => {
                  const updated = broadcastList.filter((b) => b.id !== id);
                  setBroadcastList(updated);
                  localStorage.setItem('system_broadcast_list', JSON.stringify(updated));
                }}
                toggleUserBlock={(u) => {
                  const updated = usersList.map((x) => (x.username === u ? { ...x, isBlocked: !x.isBlocked } : x));
                  setUsersList(updated);
                  localStorage.setItem('mock_users', JSON.stringify(updated));
                }}
                deleteUser={(u) => {
                  const updated = usersList.filter((x) => x.username !== u);
                  setUsersList(updated);
                  localStorage.setItem('mock_users', JSON.stringify(updated));
                }}
                availableGenres={availableGenres}
                disabledGenres={disabledGenres}
                toggleGenreStatus={toggleGenreStatus}
              />
            ) : showLyrics && currentTrack ? (
              <div className="spotify-lyrics-container">
                <div className="lyrics-control-top-bar" style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button className="lyrics-close-panel-btn" onClick={() => setShowLyrics(false)}>
                    ✕ {t.closeLyricsBtn}
                  </button>
                </div>
                <div className="lyrics-scrolling-body">
                  <h2 className="lyrics-track-title-heading">{currentTrack.title || currentTrack.name}</h2>
                  <p className="lyrics-track-artist-subheading">{currentTrack.artist || currentTrack.artist_name}</p>
                  {lyricsLoading ? (
                    <p style={{ color: '#aa3bff', fontSize: '15px', fontStyle: 'italic', marginTop: '20px' }}>
                      ⏳ Φόρτωση πραγματικών στίχων...
                    </p>
                  ) : (
                    <pre className="lyrics-text-pre-block">
                      {fetchedLyrics || currentTrack.lyrics || 'Δεν βρέθηκαν στίχοι για αυτό το κομμάτι.'}
                    </pre>
                  )}
                </div>
              </div>
            ) : (
              <>
                {activeTab === 'home' && (
                  <HomeView
                    t={t}
                    searchResults={searchResults}
                    searchTerm={searchTerm}
                    setSearchResults={setSearchResults}
                    setSearchTerm={setSearchTerm}
                    playTrack={playTrack}
                    isTrackFavorite={isTrackFavoriteHelper}
                    setTrackToAddToPlaylist={setTrackToAddToPlaylist}
                    setShowPlaylistModal={setShowPlaylistModal}
                    saveOffline={saveOffline}
                    downloadingTrackId={downloadingTrackId}
                    homeFilter={homeFilter}
                    setHomeFilter={setHomeFilter}
                    popularTracks={popularTracks}
                    spotlightTrack={spotlightTrack}
                    availableGenres={availableGenres}
                    disabledGenres={disabledGenres}
                    searchMusic={(g) => setSearchTerm(g)}
                  />
                )}
                {activeTab === 'library' && (
                  <LibraryView
                    t={t}
                    librarySubTab={librarySubTab}
                    setLibrarySubTab={setLibrarySubTab}
                    setSelectedPlaylist={setSelectedPlaylist}
                    offlineTracks={offlineTracks}
                    playlists={playlists}
                    newPlaylistName={newPlaylistName}
                    setNewPlaylistName={setNewPlaylistName}
                    createPlaylist={(e) => {
                      e.preventDefault();
                      const upd = [...playlists, { id: Date.now(), name: newPlaylistName, tracks: [] }];
                      setPlaylists(upd);
                      localStorage.setItem(`user_playlists_${username}`, JSON.stringify(upd));
                      setNewPlaylistName('');
                    }}
                    selectedPlaylist={selectedPlaylist}
                    playTrack={playTrack}
                    deletePlaylist={(id) => {
                      const upd = playlists.filter((p) => p.id !== id);
                      setPlaylists(upd);
                      localStorage.setItem(`user_playlists_${username}`, JSON.stringify(upd));
                    }}
                    processedTracks={offlineTracks || []}
                    currentTrack={currentTrack}
                    setTrackToAddToPlaylist={setTrackToAddToPlaylist}
                    setShowPlaylistModal={setShowPlaylistModal}
                    deleteTrack={(id) => db.tracks.delete(id)}
                    popularTracks={popularTracks}
                    addToLikedSongs={saveOffline}
                  />
                )}
                {activeTab === 'favorites' && (
                  <FavoritesView
                    t={t}
                    favoriteTracks={offlineTracks?.filter((x) => x.isFavorite) || []}
                    currentTrack={currentTrack}
                    playTrack={playTrack}
                    setTrackToAddToPlaylist={setTrackToAddToPlaylist}
                    setShowPlaylistModal={setShowPlaylistModal}
                  />
                )}
                {activeTab === 'settings' && (
                  <SettingsView
                    t={t}
                    userFullName={userFullName}
                    setUserFullName={setUserFullName}
                    userEmail={userEmail}
                    setUserEmail={setUserEmail}
                    handleUpdateProfile={(e) => {
                      e.preventDefault();
                      const users = JSON.parse(localStorage.getItem('mock_users') || '[]');
                      const userIndex = users.findIndex((u: any) => u.username.toLowerCase() === username.toLowerCase());
                      if (userIndex !== -1) {
                        users[userIndex].fullName = userFullName;
                        users[userIndex].email = userEmail;
                        localStorage.setItem('mock_users', JSON.stringify(users));
                        setUsersList(users);
                      }
                      alert(lang === 'el' ? 'Το προφίλ ενημερώθηκε!' : 'Profile updated!');
                    }}
                    theme={theme}
                    setTheme={setTheme}
                    lang={lang}
                    changeLanguage={(l) => { setLang(l); localStorage.setItem('app_lang', l); }}
                    isPrivateSession={isPrivateSession}
                    setIsPrivateSession={setIsPrivateSession}
                    manualOffline={manualOffline}
                    setManualOffline={setManualOffline}
                    oldPassword={oldPassword}
                    setOldPassword={setOldPassword}
                    newPassword={newPassword}
                    setNewPassword={setNewPassword}
                    handleChangePassword={(e) => {
                      e.preventDefault();
                      if (!oldPassword.trim() || !newPassword.trim()) {
                        alert(lang === 'el' ? 'Συμπληρώστε και τα δύο πεδία κωδικού!' : 'Please fill both password fields!');
                        return;
                      }

                      if (username.toLowerCase() === 'demo') {
                        alert(
                          lang === 'el'
                            ? 'Ο κωδικός του λογαριασμού Demo είναι σταθερός για τις ανάγκες επίδειξης.'
                            : 'The Demo account password is fixed for presentation purposes.'
                        );
                        setOldPassword('');
                        setNewPassword('');
                        return;
                      }

                      const users = JSON.parse(localStorage.getItem('mock_users') || '[]');
                      let userIndex = users.findIndex((u: any) => u.username.toLowerCase() === username.toLowerCase());

                      if (userIndex === -1) {
                        const newUserRecord: MockUser = {
                          username: username,
                          password: '1234',
                          fullName: userFullName,
                          email: userEmail,
                          isBlocked: false,
                        };
                        users.push(newUserRecord);
                        userIndex = users.length - 1;
                      }

                      if (users[userIndex].password !== oldPassword) {
                        alert(lang === 'el' ? 'Ο τρέχων κωδικός δεν είναι σωστός!' : 'Current password is incorrect!');
                        return;
                      }

                      users[userIndex].password = newPassword;
                      localStorage.setItem('mock_users', JSON.stringify(users));
                      setUsersList(users);

                      alert(lang === 'el' ? '✅ Ο κωδικός άλλαξε επιτυχώς!' : '✅ Password updated successfully!');
                      setOldPassword('');
                      setNewPassword('');
                    }}
                  />
                )}
              </>
            )}
          </div>
        </div>
      </main>

      {/* SPOTIFY STYLE MODAL */}
      <PlaylistModal
        t={t}
        showPlaylistModal={showPlaylistModal}
        setShowPlaylistModal={setShowPlaylistModal}
        trackToAddToPlaylist={trackToAddToPlaylist}
        modalSearchTerm={modalSearchTerm}
        setModalSearchTerm={setModalSearchTerm}
        favoriteTracks={offlineTracks?.filter((x) => x.isFavorite) || []}
        isTrackFavorite={isTrackFavoriteHelper}
        toggleFavorite={toggleFavorite}
        playlists={playlists}
        toggleTrackInPlaylist={toggleTrackInPlaylist}
        createNewPlaylist={(name) => {
          if (!name.trim()) return;
          const newPl = { id: Date.now(), name: name.trim(), tracks: trackToAddToPlaylist ? [trackToAddToPlaylist] : [] };
          const upd = [...playlists, newPl];
          setPlaylists(upd);
          localStorage.setItem(`user_playlists_${username}`, JSON.stringify(upd));
        }}
      />

      {/* RIGHT SIDEBAR */}
      {currentTrack && !showLyrics && !isAdmin && (
        <aside className="right-sidebar glass">
          <div className="right-sidebar-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3>{t.nowPlaying}</h3>
            <button 
              onClick={() => setShowQueue(!showQueue)} 
              style={{ background: showQueue ? '#aa3bff' : 'rgba(255,255,255,0.1)', border: 'none', color: '#fff', borderRadius: '6px', padding: '4px 8px', cursor: 'pointer', fontSize: '11px' }}
            >
              {showQueue ? 'Close' : t.upNext}
            </button>
          </div>
          
          <div className="right-sidebar-content">
            <img src={currentTrack.cover || currentTrack.image} alt="large cover" className="large-cover" />
            <div className="right-track-details">
              <h3>{currentTrack.title || currentTrack.name}</h3>
              <p>{currentTrack.artist || currentTrack.artist_name}</p>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: '4px', height: '24px', margin: '15px 0' }}>
              {[18, 12, 24, 16, 20, 14, 22].map((h, i) => (
                <div 
                  key={i} 
                  style={{ 
                    width: '4px', 
                    height: isPlaying ? `${h}px` : '4px', 
                    background: '#aa3bff', 
                    borderRadius: '2px',
                    transition: 'height 0.2s ease'
                  }} 
                />
              ))}
            </div>

            <div 
              onClick={() => setShowLyrics(true)}
              style={{ background: 'rgba(255,255,255,0.06)', padding: '14px', borderRadius: '10px', marginTop: '15px', cursor: 'pointer', border: '1px solid rgba(255,255,255,0.1)' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ fontSize: '12px', fontWeight: 'bold' }}>{t.lyricsPreview}</span>
                <span style={{ fontSize: '11px', color: '#10b981' }}>Full View ↗</span>
              </div>
              <p style={{ fontSize: '13px', fontStyle: 'italic', margin: 0, color: '#d1d5db', lineHeight: '1.4' }}>
                "Walking down the neon streets, listening to the sync of the beats..."
              </p>
            </div>

            {showQueue && (
              <div style={{ background: 'rgba(0,0,0,0.3)', padding: '10px', borderRadius: '8px', marginTop: '10px', maxHeight: '140px', overflowY: 'auto' }}>
                <p style={{ fontSize: '12px', color: '#9ca3af', margin: '0 0 8px 0', fontWeight: 600 }}>{t.queue} ({queue.length})</p>
                {queue.length === 0 ? (
                  <span style={{ fontSize: '12px', color: '#6b7280' }}>Empty queue.</span>
                ) : (
                  queue.map((trackItem, idx) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', marginBottom: '6px' }}>
                      <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '140px' }}>{trackItem.title || trackItem.name}</span>
                      <button onClick={() => setQueue(queue.filter((_, i) => i !== idx))} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}>✕</button>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </aside>
      )}

      <PlayerBar
        currentTrack={currentTrack}
        isAdmin={isAdmin}
        isTrackFavorite={isTrackFavoriteHelper}
        setTrackToAddToPlaylist={setTrackToAddToPlaylist}
        setShowPlaylistModal={setShowPlaylistModal}
        isShuffle={isShuffle}
        setIsShuffle={setIsShuffle}
        playPrevious={playPrevious}
        togglePlayPause={() => {
          if (audioPlayerRef.current) {
            if (isPlaying) audioPlayerRef.current.pause();
            else audioPlayerRef.current.play();
            setIsPlaying(!isPlaying);
          }
        }}
        isPlaying={isPlaying}
        playNext={playNext}
        isRepeat={isRepeat}
        setIsRepeat={setIsRepeat}
        formatTime={(time) => `${Math.floor(time / 60)}:${Math.floor(time % 60) < 10 ? '0' : ''}${Math.floor(time % 60)}`}
        currentTime={currentTime}
        duration={duration}
        handleSeek={(e) => {
          const val = Number(e.target.value);
          if (audioPlayerRef.current) audioPlayerRef.current.currentTime = val;
          setCurrentTime(val);
        }}
        sleepTimerMinutes={sleepTimerMinutes}
        sleepTimerSecondsLeft={sleepTimerSecondsLeft}
        cancelTimer={() => { setSleepTimerMinutes(null); setSleepTimerSecondsLeft(null); }}
        setTimer={(m) => { setSleepTimerMinutes(m); setSleepTimerSecondsLeft(m * 60); }}
        showLyrics={showLyrics}
        setShowLyrics={setShowLyrics}
        toggleMute={() => {
          if (audioPlayerRef.current) {
            audioPlayerRef.current.muted = !isMuted;
            setIsMuted(!isMuted);
          }
        }}
        isMuted={isMuted}
        volume={volume}
        handleVolumeChange={(e) => {
          const v = parseFloat(e.target.value);
          setVolume(v);
          if (audioPlayerRef.current) audioPlayerRef.current.volume = v;
        }}
        audioPlayerRef={audioPlayerRef as any}
        handleTimeUpdate={() => audioPlayerRef.current && setCurrentTime(audioPlayerRef.current.currentTime)}
        handleLoadedMetadata={() => audioPlayerRef.current && setDuration(audioPlayerRef.current.duration)}
        setIsPlaying={setIsPlaying}
      />
    </div>
  );
}

export default App;