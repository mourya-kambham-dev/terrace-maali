import { Link } from 'react-router-dom';
import { MaterialIcon } from '../components/MaterialIcon';

interface LegalPageProps {
  doc: 'privacy' | 'terms';
}

export function LegalPage({ doc }: LegalPageProps) {
  const isPrivacy = doc === 'privacy';

  return (
    <main className="max-w-3xl mx-auto px-5 sm:px-8 py-10 sm:py-14 text-main">
      <div className="mb-6 flex items-center justify-between gap-4">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 font-label text-[13px] text-text-muted hover:text-main transition-colors"
        >
          <MaterialIcon name="arrow_back" size={16} />
          <span>Back to Home</span>
        </Link>
        <Link
          to={isPrivacy ? '/terms' : '/privacy'}
          className="font-label text-[13px] text-accent-text hover:underline"
        >
          {isPrivacy ? 'Read Terms of Service →' : 'Read Privacy Policy →'}
        </Link>
      </div>

      <article className="rounded-2xl bg-surface border border-border p-6 sm:p-8 flex flex-col gap-6">
        <header className="border-b border-border pb-4 flex flex-col gap-1.5">
          <span className="font-mono text-[11px] uppercase tracking-wider text-text-muted">
            teraMaali · Effective December 29, 2026
          </span>
          <h1 className="font-display text-[28px] sm:text-[34px] font-extrabold leading-tight">
            {isPrivacy ? 'Privacy Policy' : 'Terms of Service'}
          </h1>
        </header>

        {isPrivacy ? (
          <div className="flex flex-col gap-5 font-body text-[14.5px] leading-relaxed text-text-muted">
            <section className="flex flex-col gap-1.5">
              <h2 className="font-headline text-[17px] font-bold text-main">
                1. Information We Collect
              </h2>
              <p>
                You can use the terrace planner, soil calculator, basics guide, and care
                troubleshooter without creating an account. Draft selections are stored locally in
                your browser (<code className="font-mono text-[12.5px]">localStorage</code>).
              </p>
              <p>
                If you sign in using Email OTP or Google Sign-In, we store your email address,
                display name, and the garden data you choose to save (saved plans, pot tracker
                entries, care logs, and setup checklist progress).
              </p>
            </section>

            <section className="flex flex-col gap-1.5">
              <h2 className="font-headline text-[17px] font-bold text-main">
                2. How We Use Your Information
              </h2>
              <p>
                We use your email solely to authenticate your account (via one-time passcodes or
                Google Sign-In) and to keep your saved terrace plans and garden logs synced across
                sessions. We do not sell your personal data or share it with third-party
                advertisers.
              </p>
            </section>

            <section className="flex flex-col gap-1.5">
              <h2 className="font-headline text-[17px] font-bold text-main">
                3. Data Retention &amp; Deletion
              </h2>
              <p>
                One-time login codes expire automatically after 5 minutes. You may delete saved
                plans or pots directly in the app, or contact us to request full account and data
                deletion.
              </p>
            </section>

            <section className="flex flex-col gap-1.5">
              <h2 className="font-headline text-[17px] font-bold text-main">4. Contact</h2>
              <p>
                For privacy questions or data deletion requests, email{' '}
                <a
                  href="mailto:terracemaali@gmail.com"
                  className="text-accent-text underline hover:opacity-80"
                >
                  terracemaali@gmail.com
                </a>
                .
              </p>
            </section>
          </div>
        ) : (
          <div className="flex flex-col gap-5 font-body text-[14.5px] leading-relaxed text-text-muted">
            <section className="flex flex-col gap-1.5">
              <h2 className="font-headline text-[17px] font-bold text-main">
                1. Purpose &amp; Informational Guidance
              </h2>
              <p>
                teraMaali provides soil-mix ratios, container sizing, market price benchmarks,
                roof-load estimates, and plant care guidance for home terrace gardeners. All
                weights, yields, and prices are estimates for planning purposes.
              </p>
            </section>

            <section className="flex flex-col gap-1.5">
              <h2 className="font-headline text-[17px] font-bold text-main">
                2. Roof &amp; Structural Safety
              </h2>
              <p>
                You are responsible for verifying the structural capacity, waterproofing, and
                drainage of your balcony or terrace slab—especially for large or heavy container
                layouts—and consulting a qualified engineer when in doubt.
              </p>
            </section>

            <section className="flex flex-col gap-1.5">
              <h2 className="font-headline text-[17px] font-bold text-main">
                3. Acceptable Use &amp; Availability
              </h2>
              <p>
                Please do not abuse authentication endpoints, scrape automated traffic, or attempt
                to access another user&apos;s data. The service is provided &ldquo;as is&rdquo;
                without warranties of uninterrupted availability.
              </p>
            </section>

            <section className="flex flex-col gap-1.5">
              <h2 className="font-headline text-[17px] font-bold text-main">4. Contact</h2>
              <p>
                Questions about these terms can be sent to{' '}
                <a
                  href="mailto:terracemaali@gmail.com"
                  className="text-accent-text underline hover:opacity-80"
                >
                  terracemaali@gmail.com
                </a>
                .
              </p>
            </section>
          </div>
        )}
      </article>
    </main>
  );
}
