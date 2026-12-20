// Open GTA 6 Map coordinates, in the same units as activity pins.
export type LandmarkIcon =
  | 'home'
  | 'club'
  | 'garage'
  | 'diamond'
  | 'anchor'
  | 'contact'
  | 'lock'

type Landmark = [
  name: string,
  icon: LandmarkIcon,
  x: number,
  y: number,
  aliases: string[]
]

export const landmarks: Landmark[] = [
  [
    'Jason’s house · Ch. 1',
    'home',
    438.4,
    684.9,
    ['Jason’s house', 'Key Lento safehouse']
  ],
  [
    'Starlet Motel · Ch. 2',
    'home',
    344.7,
    403.8,
    ['Starlet Motel', 'Port Gellhorn safehouse']
  ],
  [
    'Bayside Apt. 201 · Ch. 3',
    'home',
    497.2,
    473.9,
    [
      'Bayside Apartments',
      'Apartment 201',
      'Bayside safehouse',
      'Boobie’s apartment'
    ]
  ],
  [
    'Y Hotel 701 · Ch. 4',
    'home',
    574.5,
    462.5,
    ['Y Hotel', 'Y Vice City Hotel', 'Room 701', 'Vice Beach safehouse']
  ],
  [
    'Pegassi penthouse · Ch. 5',
    'home',
    511.40625,
    541.125,
    ['Pegassi Residences', 'Pegassi Towers', 'Penthouse', 'Giorgio’s penthouse']
  ],
  [
    'Delights',
    'club',
    312.8,
    400.1,
    ['Delights Cabaret', 'Delights strip club']
  ],
  [
    'Moses',
    'garage',
    310.6,
    409.4,
    ['Moses’ garage', 'Moses’s garage', 'Moses Auto Shop']
  ],
  ['Yasmani', 'diamond', 474.2, 509.3, ['Tropik Haze']],
  ['Jack of Hearts', 'club', 491, 474.2, ['Boobie Ike', 'Boobie’s club']],
  ['NINE1NINE', 'club', 491, 496.9, ['919']],
  ['The Vault', 'club', 488, 497.3, []],
  [
    'Brian’s marina',
    'anchor',
    432.1,
    695.2,
    ['Brian', 'Brian’s Boat Works & Marina']
  ],
  ['Brian’s lockup', 'lock', 410.4, 716.8, []],
  ['Leonida Penitentiary', 'lock', 428.3, 604.2, ['Prison', 'Lucia’s prison']],
  ['Dunk’s trailer', 'contact', 311, 396.5, ['Dunk']],
  ['Randy', 'garage', 429.7, 485.3, ['Randy’s chop shop']],
  ['Tyrone', 'contact', 486.7, 467.6, []],
  ['Kenton', 'anchor', 449.5, 690.5, ['Kenton Rees']],
  ['Donnie', 'contact', 428.2, 701.2, []]
]
