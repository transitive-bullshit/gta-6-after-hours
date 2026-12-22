import { pageMetadata } from '../site'
import { StructuredData } from '../structured-data'
import Link from 'next/link'
import { activities } from '../../lib/activities'
import { titleFont } from '../title-font'
import './about.css'

export const metadata = pageMetadata('about')

export default function About() {
  return (
    <>
      <StructuredData page='about' />
      <header>
        <Link href='/' className='logo'>
          <i>VI</i>
          <b>Leonida After Hours</b>
        </Link>
        <Link href='/map'>Map</Link>
      </header>
      <main className='about'>
        <h1 className={titleFont.className}>
          About <em>&amp; credits</em>
        </h1>
        <p>
          Leonida After Hours is an unofficial guide to {activities.length}{' '}
          things to do after the GTA VI credits roll. Compiled in December 2026.
        </p>
        <p>
          Created by{' '}
          <a
            href='https://x.com/transitive_bs'
            target='_blank'
            rel='noopener noreferrer'
          >
            Travis Fischer
          </a>{' '}
          ·{' '}
          <a
            href='https://github.com/transitive-bullshit/gta-6-after-hours'
            target='_blank'
            rel='noopener noreferrer'
          >
            GitHub repository
          </a>
        </p>
        <section>
          <h2>Map</h2>
          <p>
            Place names from{' '}
            <a
              target='_blank'
              rel='noopener noreferrer'
              href='https://www.leonidapedia.wiki/downloads/maps'
            >
              LeonidaPedia
            </a>{' '}
            · Map tiles and adapted coordinates from{' '}
            <a
              target='_blank'
              rel='noopener noreferrer'
              href='https://github.com/fbritoferreira/gta6'
            >
              Open GTA 6 Map by fbritoferreira
            </a>{' '}
            (
            <a
              target='_blank'
              rel='noopener noreferrer'
              href='https://creativecommons.org/licenses/by/4.0/'
            >
              CC BY 4.0
            </a>
            ) ·{' '}
            <a
              target='_blank'
              rel='noopener noreferrer'
              href='https://leafletjs.com/'
            >
              Leaflet
            </a>{' '}
            · GTA VI © Rockstar Games
          </p>
        </section>
        <section>
          <h2>How the picks were chosen</h2>
          <p>
            I ranked all {activities.length} by how much fun they are to play,
            how surprising the payoff is and how often players singled them out.
            S is for must-plays, A for strong recommendations, B for worthwhile
            detours and C for quick stops if you’re nearby. Players’{' '}
            <a
              target='_blank'
              rel='noopener noreferrer'
              href='https://www.reddit.com/r/GTA/comments/1y8fjfm/what_is_your_favourite_gta_vi_side_quest_thus_far/'
            >
              favorite quests
            </a>{' '}
            helped shape the list. I checked the{' '}
            <a
              target='_blank'
              rel='noopener noreferrer'
              href='https://www.powerpyx.com/gta-6-all-strangers-freaks-side-missions/'
            >
              mission index
            </a>{' '}
            for chapter restrictions and combined alternate triggers for the
            same event. Project Rumba gets its own entry because it’s possible
            to drive away in the tank and miss the whole experiment.
          </p>
          <p>
            S-tier includes my favorites and every top-rated questline from{' '}
            <a
              target='_blank'
              rel='noopener noreferrer'
              href='https://www.reddit.com/r/GTAVI/comments/1ymk5of/gta_6_side_mission_tier_list_104_missions/'
            >
              u/Dopamine-Dipz’s side mission tier list
            </a>
            . Each questline gets one checkmark. Search for an individual job
            like Mall Rats to find its parent quest.
          </p>
          <p>
            This checklist is independent of your game save. Some picks won’t
            move the{' '}
            <a
              target='_blank'
              rel='noopener noreferrer'
              href='https://www.powerpyx.com/gta-6-100-completion-checklist-guide/'
            >
              100% counter
            </a>
            . If a follow-up stalls, do another activity and watch for calls or
            texts. Some take days in game. Chance encounters may take another
            visit.
          </p>
          <p>
            Open “Where to start” on a card for walkthroughs and community tips.
            External guides may spoil endings.
          </p>
        </section>
        <section>
          <h2>Image credits</h2>
          <p>
            Gameplay imagery © Rockstar Games. Each link opens the source for
            that activity’s featured image.
          </p>
          <ol>
            {activities.map((t) => (
              <li key={t.shortId}>
                <span>{t.title}</span>
                <a href={t.source} target='_blank' rel='noopener noreferrer'>
                  {t.kind} via {t.credit} ↗
                </a>
              </li>
            ))}
          </ol>
        </section>
        <Link href='/'>← Back to the guide</Link>
      </main>
    </>
  )
}
