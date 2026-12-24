import { posts } from './blog/registry'

const labels = {
  aboutTitle: 'About & credits',
  aboutDescription:
    'How Travis Fischer ranked the GTA VI activities in Leonida After Hours, with sources and credits for the map, place names and gameplay images.',
  about: 'About',
  credits: 'Credits',
  aboutIntro:
    'An unofficial guide to things to do after the GTA VI credits roll. Compiled in December 2026.',
  createdBy: 'Created by',
  repository: 'GitHub repository',
  map: 'Map',
  placeNames: 'Place names',
  tiles: 'Map tiles and adapted coordinates',
  selection: 'How the picks were chosen',
  ranking:
    'I ranked these picks by how much fun they are to play, how surprising the payoff is and how often players singled them out. S is for must-plays, A for strong recommendations, B for worthwhile detours and C for quick stops if you’re nearby.',
  sources:
    'Players’ favorite quests helped shape the list. I checked the mission index for chapter restrictions and combined alternate triggers for the same event. Project Rumba gets its own entry because it’s possible to drive away in the tank and miss the whole experiment.',
  favorites: 'Players’ favorite quests',
  index: 'Mission index',
  tiers:
    'S-tier includes my favorites and every top-rated questline from the tier list below. Each questline gets one checkmark. Search for an individual job like Mall Rats to find its parent quest.',
  tierList: 'Side mission tier list',
  checklist:
    'This checklist is independent of your game save. Some picks won’t move the 100% counter. If a follow-up stalls, do another activity and watch for calls or texts. Some take days in game. Chance encounters may take another visit.',
  completion: '100% completion checklist',
  hints:
    'Open “Where to start” on a card for walkthroughs and community tips. External guides may spoil endings.',
  images: 'Image credits',
  imageIntro: 'Each link opens the source for that activity’s featured image.',
  image: 'Image',
  cave: 'Cave view',
  illustration: 'Illustration',
  back: 'Back to the guide',
  blog: 'Blog',
  blogDescription:
    'Photo guides to the side quests, secrets and strange encounters of GTA 6.',
  read: 'Read the post',
  photoGuide: 'Photo guide',
  slides: 'Slides',
  carousel: 'Carousel',
  prev: 'Previous slide',
  next: 'Next slide',
  start: 'Where to start',
  viewMap: 'View on map',
  mapCaption: 'Find all the stops on the map and check them off as you go.',
  explore: 'Find more easter eggs, random encounters and side quests near you.',
  interactive: 'Interactive map',
  easterEggs: 'Easter eggs',
  encounters: 'Random encounters',
  quests: 'Side quests',
  missing: 'Found a good one that’s missing?',
  dm: 'DM me on X'
}

const prose: Record<string, string> = {}

for (const post of posts) {
  const { key } = post
  prose[key + 'Title'] = post.title
  prose[key + 'Description'] = post.description

  post.intro.forEach((paragraph, index) => {
    prose[key + 'Intro' + index] = paragraph
  })

  for (const item of post.items) {
    const prefix = key + '_' + item.id
    prose[prefix + 'Title'] = item.title
    prose[prefix + 'Alt'] = item.alt

    prose[prefix + 'Caption'] =
      item.headline.join(' ') + '. ' + item.lines.join(' ')

    item.body.forEach((paragraph, index) => {
      prose[prefix + 'Body' + index] = paragraph
    })
  }
}

const articles: typeof labels & Record<string, string> = { ...labels, ...prose }

export default articles
