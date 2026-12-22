import { activities, mappedActivities } from '../lib/activities'

export const topics = {
  'best-side-quests': {
    label: 'Side quests',
    heading: ['GTA 6 Best', 'Side Quests'],
    title: 'Best GTA 6 Side Quests Ranked | Where to Start Each Mission',
    description:
      'The best GTA VI side missions to play after the story, ranked with spoiler-light tips, starting locations and walkthroughs for each quest.',
    intro:
      'For a mystery, start with Russo’s bunker. For a very strange night out, take the two metalheads in Port Gellhorn up on their offer of a beer.',
    advice: 'One night in Port Gellhorn',
    tip: 'Start with the missing-person posters outside the 24/7 south of Delights. If the motel office is locked, try the long building north of Moses’ shop. Around midnight, head up Gellhorn Avenue and look for the red-lit garage.',
    ids: [
      'cb9feb',
      '8331d8',
      '238665',
      '0b7402',
      'bbd4bd',
      '93d820',
      '4c2559',
      '0bbc72',
      '449e8c',
      'b35c95',
      'e7dc10',
      '1bb17c',
      'f067a7',
      '9d2d50',
      '4dadc0',
      'c314b8',
      '15e40c',
      'f3e15c',
      '21210c',
      'f2e474',
      '5de433',
      'f08176'
    ]
  },
  'easter-eggs': {
    label: 'Easter eggs',
    heading: ['GTA 6', 'Easter Eggs'],
    title: 'GTA 6 Easter Eggs and References | Locations & Clues',
    description:
      'Find GTA 6 easter eggs across Leonida, from a tiny Red Dead Redemption reference to the Kraken wreck. Follow map pins and reveal clues as you go.',
    intro:
      'Bring a phone camera for the tiny Red Dead reference in Waning Sands and scuba gear for the much bigger surprise off Gloriana Key.',
    advice: 'A quick find or a whole evening?',
    tip: 'For the quick one, zoom in near the green picnic tables at Frontier Adventure Golf. For a longer hunt, climb the Badger R&D tower in Key Lento as Jason. Once you start the 12-switch sequence, avoid fast travel and character swaps.',
    ids: [
      '0b7402',
      '79e686',
      'b86540',
      '17e043',
      '05ae78',
      '303030',
      '74cab0',
      '9db0ff',
      '5b46b2',
      '51c708',
      '22a102'
    ]
  },
  secrets: {
    label: 'Secrets',
    heading: ['GTA 6', 'Secrets'],
    title: 'GTA 6 Secrets | Hidden Locations, Bunkers and Unlocks',
    description:
      'Explore hidden GTA 6 locations and unlocks with directions to Russo’s bunker, the Kalaga Reservoir controls, The Vault and more.',
    intro:
      'Some secrets start with a poster. Others let you drain a reservoir. Here’s where to look and when to make a spare save.',
    advice: 'Two switches worth finding',
    tip: 'In Vice City, scan the red gas mask poster beside The Vault’s ticket booth and check the radio wheel in your car. At Dawson Dam, save before you touch the console if you want the option of getting the water back.',
    ids: [
      'cb9feb',
      '5de433',
      '8e5731',
      'f50809',
      'fd00e0',
      '5b63c1',
      'ed2396',
      '393a63',
      '0c33b6',
      'ae1b79',
      '2904dd',
      '518db7',
      'dac512',
      '311a28'
    ]
  },
  'random-encounters': {
    label: 'Encounters',
    heading: ['GTA 6 Random', 'Encounters'],
    title: 'GTA 6 Random Encounters | Where and When to Find Them',
    description:
      'Find GTA 6 chance events, including the Starlet Motel UFO abduction and the growling van. Check locations, time windows and clues before heading out.',
    intro:
      'These encounters can be easy to drive past. A pin gives you a place to look, but the time of day and who’s riding with you can matter.',
    advice: 'If the road is empty',
    tip: 'For the Starlet Motel UFO abduction, drive solo on the dirt roads northwest of the motel between 2 and 4 AM. Try another night if the car doesn’t appear. For the stranded van, check Bushwack Road first, then the area south of Maroon Key.',
    ids: activities.filter((t) => t.chance).map((t) => t.shortId)
  },
  map: {
    label: 'Map',
    heading: ['GTA 6', 'Map'],
    title: 'GTA 6 Interactive Map | Side Quests, Secrets & Easter Eggs',
    description:
      'Explore Leonida with an interactive GTA 6 map of side missions, easter eggs and random encounters. Search places, open directions and track your finds.',
    intro:
      'Search a place like VCIA or zoom into a red group. Green pins mark starting points and purple pins give you an area to search.',
    ids: mappedActivities.map((t) => t.shortId)
  }
}

export type Topic = keyof typeof topics

export const topicSlugs = Object.keys(topics) as Topic[]

export type GuideKey = 'guide' | Topic

export function guidePicks(page: GuideKey) {
  if (page === 'guide') return activities
  const scope = new Set(topics[page].ids)
  return activities.filter((t) => scope.has(t.shortId))
}
