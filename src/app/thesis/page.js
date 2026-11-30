import styles from '@/components/Thesis/Thesis.module.css';

export const metadata = {
  title: 'Private Document',
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

const FINDINGS = [
  'For metal tubes (copper, SS 316L, coated steel) the ice layer dominates heat transfer: the wall is under 7% of the combined resistance.',
  'For polyethylene the wall is 44–74% of the resistance; capillary geometry (about 3× surface area, ≤ 5 mm ice) is what makes it competitive.',
  'Kuwait Awqaf HQ: 23 conventional modules were needed but only 14 fit (39% shortfall); the capillary system met the full requirement in the same space.',
  'Ice TES uses 17–29% more electricity; it costs more under the flat tariff but saves 14–45% under the anticipated time-of-use tariff.',
  'Operational CO₂ ranges from −4% to +28% on the current grid; benefits depend on cleaner off-peak or solar electricity.',
  'SABIC P6006NA (containers) and P4200RT (heat exchanger tubes) are candidate local replacements for the imported reference compound.',
];

export default function ThesisPage() {
  return (
    <main className={styles.page}>
      <article className={styles.doc}>
        <header>
          <p className={styles.kicker}>King Saud University · Executive Master in Renewable Energy · November 2026</p>
          <h1 className={styles.h1}>Techno Economic Evaluation of using Polyethylene in Ice Thermal Energy Storage Systems for Cooling Applications in Saudi Arabia</h1>
          <p className={styles.muted}>Sattam Almotairi · Supervisor: Dr. Syed Noman Danish</p>
          <div className={styles.actions}>
            <a className={styles.btn} href="#reader">Read online</a>
            <a className={styles.btnGhost} href="/api/thesis/file?download=1">Download PDF</a>
            <form action="/api/thesis/logout" method="post">
              <button className={styles.btnGhost}>Sign out</button>
            </form>
          </div>
        </header>

        <section>
          <h2 className={styles.h2}>Abstract</h2>
          <p>
            Cooling accounts for roughly 65–70% of building electricity demand in Saudi Arabia, concentrated in
            afternoon peak hours. This study evaluates ice thermal energy storage (TES) as an alternative or complement
            to conventional cooling, focusing on heat exchanger material and geometry: polyethylene PE100-RC against
            stainless steel 316L, copper and coated steel, together with operating strategies, tariffs, CO₂ impact and
            localization with SABIC polyethylene.
          </p>
        </section>

        <section>
          <h2 className={styles.h2}>Key findings</h2>
          <ul className={styles.list}>{FINDINGS.map((f) => <li key={f}>{f}</li>)}</ul>
        </section>

        <section id="reader">
          <h2 className={styles.h2}>Full thesis (72 pages)</h2>
          <iframe className={styles.viewer} src="/api/thesis/file" title="Thesis PDF" />
        </section>
      </article>
    </main>
  );
}
