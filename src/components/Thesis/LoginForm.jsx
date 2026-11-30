'use client';
import { useState } from 'react';
import styles from './Thesis.module.css';

export default function LoginForm({ inviteInvalid, needEmail }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(inviteInvalid ? 'This invite link is invalid or expired.' : '');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const r = await fetch('/api/thesis/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      if (r.ok) { window.location.href = '/thesis'; return; }
      const d = await r.json().catch(() => ({}));
      setError(d.error || 'Something went wrong.');
    } catch {
      setError('Network error. Please try again.');
    }
    setBusy(false);
  }

  return (
    <form onSubmit={submit} className={styles.form}>
      {needEmail && (
        <label className={styles.label}>
          Email
          <input className={styles.input} type="email" required autoComplete="email"
            value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
      )}
      <label className={styles.label}>
        Access code
        <input className={styles.input} type="password" required autoComplete="current-password"
          value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>
      {error && <p className={styles.error} role="alert">{error}</p>}
      <button className={styles.btn} disabled={busy}>{busy ? 'Checking…' : 'Unlock'}</button>
    </form>
  );
}
