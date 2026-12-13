import { listPublicCommittee } from '@/lib/committee';

export const metadata = { title: 'Managing Committee', description: 'Meet the Managing Committee that guides AMSMA.' };

/**
 * Driven by the register, not by a list written into this file.
 *
 * Rendered per request, because prerendering it would make `next build`
 * depend on reaching the production database. The query behind it is cached
 * for an hour and dropped the moment an admin saves, so in practice this
 * costs one database read an hour and an edit still appears immediately.
 */
export const dynamic = 'force-dynamic';

export default async function CommitteePage() {
  const members = await listPublicCommittee();

  return (
    <>
      <header className="ll-page-hero ll-page-hero--committee">
        <div className="ll-page-hero-inner">
          <p className="ll-eyebrow">Governance</p>
          <h1 className="ll-title">The Managing Committee.</h1>
          <p className="ll-lede">
            <span className="block">Flag-bearers of AMSMA&apos;s shared purpose, the Managing Committee guides the Association&apos;s direction.</span>
            <span className="block mt-1">Together, its members steward responsible practice, knowledge exchange and long-term sector progress.</span>
          </p>
        </div>
      </header>
      <section className="ll-section ll-alt" aria-label="Managing Committee members">
        <div className="ll-section-inner" data-reveal>
          <p className="ll-kicker">Formation resolution · 26 May 2026</p>
          {members.length === 0 ? (
            <p className="mt-6 text-stone-600">The Managing Committee will be listed here shortly.</p>
          ) : (
            <div className="ll-committee-grid">
              {members.map((member) => (
                <article className="ll-person" data-reveal key={member.slug}>
                  {member.photoUrl ? (
                    <img className="ll-avatar" src={member.photoUrl} alt="" width="600" height="600" loading="lazy" />
                  ) : (
                    <span className="ll-avatar ll-avatar--placeholder" aria-hidden="true">
                      {member.name.replace(/[^A-Za-z ]/g, '').trim().split(/\s+/).slice(0, 2).map((word) => word[0]).join('')}
                    </span>
                  )}
                  <h2 className="ll-heading">{member.name}</h2>
                  <p className="ll-role">{member.roleLabel}</p>
                  {member.title && <p className="ll-person-title">{member.title}</p>}
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
