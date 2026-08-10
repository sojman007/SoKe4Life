export interface StoryChapter {
  title: string
  date: string
  text: string
}

export interface PartyMember {
  name: string
  role: string
  relation: string
}

export const storyChapters: StoryChapter[] = [
  {
    title: 'How we met',
    date: 'Summer 2019',
    text: 'It all started with a shared table at a mutual friend\u2019s birthday. What began as small talk about music turned into a conversation that lasted well past midnight. By the end of the night, we both knew something special had just begun.',
  },
  {
    title: 'The first date',
    date: 'Autumn 2019',
    text: 'A walk by the water, too much laughter, and dinner that we barely touched because we couldn\u2019t stop talking. We\u2019ve been inseparable ever since.',
  },
  {
    title: 'The proposal',
    date: 'December 2025',
    text: 'With family hiding nearby and a sunset as the backdrop, one knee, one ring, and one very emotional \u201cyes\u201d later \u2014 the next chapter of our story had begun.',
  },
]

export const weddingParty: { label: string; members: PartyMember[] }[] = [
  {
    label: 'Bridesmaids',
    members: [
      { name: 'Ada', role: 'Maid of Honour', relation: 'Sister of the bride' },
      { name: 'Chidinma', role: 'Bridesmaid', relation: 'Best friend' },
      { name: 'Bisi', role: 'Bridesmaid', relation: 'Cousin' },
    ],
  },
  {
    label: 'Groomsmen',
    members: [
      { name: 'Tunde', role: 'Best Man', relation: 'Brother of the groom' },
      { name: 'Emeka', role: 'Groomsman', relation: 'Best friend' },
      { name: 'Yusuf', role: 'Groomsman', relation: 'Cousin' },
    ],
  },
]

export const galleryPhotos: { label: string; caption: string; hue: string }[] = [
  { label: 'Save the date', caption: 'A quiet moment, a shared smile.', hue: '140deg' },
  { label: 'The ring', caption: 'The start of forever.', hue: '20deg' },
  { label: 'Together', caption: 'Through every season.', hue: '200deg' },
  { label: 'Celebrating', caption: 'With the ones we love.', hue: '90deg' },
  { label: 'The future', caption: 'Our favorite pair.', hue: '260deg' },
  { label: 'Joy', caption: 'Bursting with it.', hue: '320deg' },
]