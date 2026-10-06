import React from 'react';
import type { TranslationKeys } from '../constants/translations';

interface AuthViewProps {
  t: TranslationKeys;
  lang: string;
  authMode: 'login' | 'register';
  setAuthMode: (mode: 'login' | 'register') => void;
  formUsername: string;
  setFormUsername: (val: string) => void;
  formPassword: string;
  setFormPassword: (val: string) => void;
  formFullName: string;
  setFormFullName: (val: string) => void;
  formEmail: string;
  setFormEmail: (val: string) => void;
  formConfirmPassword: string;
  setFormConfirmPassword: (val: string) => void;
  handleAuth: (e: React.FormEvent) => void;
}

export const AuthView: React.FC<AuthViewProps> = ({
  t,
  lang,
  authMode,
  setAuthMode,
  formUsername,
  setFormUsername,
  formPassword,
  setFormPassword,
  formFullName,
  setFormFullName,
  formEmail,
  setFormEmail,
  formConfirmPassword,
  setFormConfirmPassword,
  handleAuth,
}) => {
  return (
    <div className="auth-container">
      {authMode === 'login' ? (
        <div className="auth-card glass">
          <div className="auth-header">
            <img src="/pwa-192x192.png" alt="logo" className="auth-logo" />
            <h2>Beatsync</h2>
            <p>{lang === 'el' ? 'Συνδεθείτε στον λογαριασμό σας.' : 'Welcome back! Please login.'}</p>
          </div>
          <form onSubmit={handleAuth} className="auth-form">
            <div className="form-group">
              <label>Username</label>
              <input type="text" placeholder="Enter username" value={formUsername} onChange={(e) => setFormUsername(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input type="password" placeholder="Enter password" value={formPassword} onChange={(e) => setFormPassword(e.target.value)} />
            </div>
            <button type="submit" className="auth-submit-btn">{lang === 'el' ? 'Είσοδος' : 'Sign In'}</button>
          </form>
          <div className="auth-toggle">
            <p>
              {lang === 'el' ? 'Δεν έχετε λογαριασμό;' : "Don't have an account?"}{' '}
              <span onClick={() => { setAuthMode('register'); setFormUsername(''); setFormPassword(''); setFormFullName(''); setFormEmail(''); setFormConfirmPassword(''); }}>
                {lang === 'el' ? 'Εγγραφή εδώ' : 'Register here'}
              </span>
            </p>
          </div>
        </div>
      ) : (
        <div className="auth-card glass" style={{ borderColor: 'var(--accent-magenta)' }}>
          <div className="auth-header">
            <img src="/pwa-192x192.png" alt="logo" className="auth-logo" />
            <h2>Beatsync</h2>
            <p style={{ color: 'var(--accent-magenta)' }}>{lang === 'el' ? 'Δημιουργία νέου λογαριασμού!' : 'Create a brand new account!'}</p>
          </div>
          <form onSubmit={(e) => {
            e.preventDefault();
            if (!formUsername.trim() || !formPassword.trim() || !formEmail.trim() || !formConfirmPassword.trim()) {
              alert(lang === 'el' ? 'Συμπληρώστε όλα τα πεδία!' : 'Please fill all fields!');
              return;
            }
            if (formPassword !== formConfirmPassword) {
              alert(lang === 'el' ? 'Οι κωδικοί δεν ταιριάζουν!' : 'Passwords do not match!');
              return;
            }
            handleAuth(e);
          }} className="auth-form">
            <div className="form-group">
              <label>{t.nameCol}</label>
              <input type="text" placeholder="Full name (e.g. Maria)" value={formFullName} onChange={(e) => setFormFullName(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>{t.emailAddress}</label>
              <input type="email" placeholder="name@example.com" value={formEmail} onChange={(e) => setFormEmail(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Username</label>
              <input type="text" placeholder="Create username" value={formUsername} onChange={(e) => setFormUsername(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input type="password" placeholder="Choose password" value={formPassword} onChange={(e) => setFormPassword(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>{lang === 'el' ? 'Επιβεβαίωση Κωδικού' : 'Confirm Password'}</label>
              <input type="password" placeholder="Confirm password" value={formConfirmPassword} onChange={(e) => setFormConfirmPassword(e.target.value)} required />
            </div>
            <button type="submit" className="auth-submit-btn" style={{ background: 'linear-gradient(90deg, var(--accent-magenta), #6366f1)' }}>
              {lang === 'el' ? 'Εγγραφή' : 'Sign Up'}
            </button>
          </form>
          <div className="auth-toggle">
            <p>
              {lang === 'el' ? 'Έχετε ήδη λογαριασμό;' : 'Already have an account?'}{' '}
              <span onClick={() => { setAuthMode('login'); setFormUsername(''); setFormPassword(''); setFormFullName(''); setFormEmail(''); setFormConfirmPassword(''); }}>
                {lang === 'el' ? 'Σύνδεση εδώ' : 'Login here'}
              </span>
            </p>
          </div>
        </div>
      )}
    </div>
  );
};