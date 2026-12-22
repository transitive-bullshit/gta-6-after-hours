import Link from 'next/link'
import { mappedActivities, mapHash } from '../lib/activities'
import { author } from './site'
import { topicSlugs, topics, type GuideKey } from './topics'

export function GuideNavigation({ page }: { page: GuideKey }) {
  const links = (['guide', ...topicSlugs] as const).map((key) => {
    const href = key === 'guide' ? '/' : '/' + key
    const label = key === 'guide' ? 'All picks' : topics[key].label

    // A native same-page link also resets the list/map fragment.
    return page === key ? (
      <a key={key} href={href} aria-current='page'>
        {label}
      </a>
    ) : (
      <Link key={key} href={href} prefetch={false}>
        {label}
      </Link>
    )
  })

  return (
    <div role='navigation' aria-label='Guides' className='guideLinks'>
      <div className='wideLinks'>{links}</div>
      <button type='button' popoverTarget='guideMenu'>
        Guides <span aria-hidden='true'>▾</span>
      </button>
      <div id='guideMenu' popover='auto'>
        {links}
      </div>
    </div>
  )
}

export function GuideNotes({ page }: { page: GuideKey }) {
  if (page === 'guide')
    return (
      <section className='guideNotes'>
        <h2>What to do after the GTA 6 story</h2>
        <p>
          When the credits rolled on Xbox, my save was still at about 72%. I
          wanted to know which detours were worth the drive, even if they didn’t
          move that number. That’s how I ranked these picks.
        </p>
        <details>
          <summary>Which GTA VI side quests should I play first?</summary>
          <p>
            For a mystery, read the missing tourist posters south of Delights.
            For something weirder, look for the red-lit garage on Gellhorn
            Avenue around midnight. Both are in Port Gellhorn, so you can start
            two of the <Link href='/best-side-quests'>best side quests</Link> in
            one night.
          </p>
        </details>
        <details>
          <summary>What can I find without starting a mission?</summary>
          <p>
            Take your phone to Frontier Adventure Golf for a tiny Red Dead
            reference, or pack scuba gear for the Kraken wreck. Try the{' '}
            <Link href='/easter-eggs'>easter egg hunt</Link> for more references
            and the <Link href='/secrets'>secrets guide</Link> for hidden
            locations and unlocks.
          </p>
        </details>
        <details>
          <summary>Why isn’t an encounter showing up?</summary>
          <p>
            Some <Link href='/random-encounters'>random encounters</Link> depend
            on the time of day or who’s with you. Check “Where to start” before
            you drive over. Purple pins on the{' '}
            <Link href='/map'>interactive map</Link> mark search areas or
            suggested starting points.
          </p>
        </details>
        <details>
          <summary>Do I need all these activities for 100%?</summary>
          <p>
            No. Your checkmarks track your own list in this browser. For the
            game’s requirements, see the{' '}
            <a
              href='https://www.powerpyx.com/gta-6-100-completion-checklist-guide/'
              target='_blank'
              rel='noopener noreferrer'
            >
              PowerPyx completion guide ↗
            </a>
            .
          </p>
        </details>
        <details>
          <summary>Is this list missing something?</summary>
          <p>
            DM me on X at{' '}
            <a href={author.url} target='_blank' rel='noopener noreferrer'>
              @transitive_bs ↗
            </a>{' '}
            with feedback or a pick I missed. If you found a hidden encounter,
            tell me where to start and what triggered it.
          </p>
        </details>
      </section>
    )

  if (page === 'map')
    return (
      <section className='guideNotes'>
        <h2>Where to start in Leonida</h2>
        <p>Pick a starting point near you to open its directions on the map.</p>
        <ul>
          {mappedActivities
            .filter((t) =>
              ['cb9feb', '8331d8', '0b7402', '4c2559'].includes(t.shortId)
            )
            .map((t) => (
              <li key={t.shortId}>
                {t.area} · <a href={mapHash(t)}>{t.title}</a>
              </li>
            ))}
        </ul>
        <p>
          The <Link href='/'>full checklist</Link> also includes cheat codes you
          can use anywhere.
        </p>
      </section>
    )

  const topic = topics[page]

  return (
    <section className='guideNotes'>
      <h2>{topic.advice}</h2>
      <p>{topic.tip}</p>
      <p>
        See nearby activities on the <Link href='/map'>full Leonida map</Link>{' '}
        or browse <Link href='/'>all post-story picks</Link>.
      </p>
    </section>
  )
}
