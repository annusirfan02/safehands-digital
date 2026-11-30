import LoginForm from '@/components/Thesis/LoginForm';
import styles from '@/components/Thesis/Thesis.module.css';
import { restricted } from '@/lib/thesisAuth';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Private Document',
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default function ThesisLogin({ searchParams }) {
  return (
    <main className={styles.page}>
      <section className={styles.card}>
        <p className={styles.kicker}>Private document</p>
        <h1 className={styles.h1}>Authorized access only</h1>
        <p className={styles.muted}>Enter the access code you were given.</p>
        <LoginForm needEmail={restricted()} inviteInvalid={searchParams?.invite === 'invalid'} />
      </section>
    </main>
  );
}
