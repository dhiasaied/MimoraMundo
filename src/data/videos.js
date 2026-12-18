// The six posters live in public/posts and match real uploads on youtube.com/@MimoraMundo.
// Titles, lengths and ids were read from the channel on 17 December 2026.
export const CHANNEL = 'https://www.youtube.com/@MimoraMundo'
export const SUBSCRIBE = `${CHANNEL}?sub_confirmation=1`

export const videos = [
  {
    id: 'homework', yt: 'dEjGrxlAwWw', length: '0:47', topic: 'Routines',
    short: 'Homework without battles',
    title: 'Homework Transitions Without Battles',
    sub: '7 visual schedule strategies',
    text: 'Moving from play to homework is one of the hardest switches of the day. This video walks through seven ways a visual schedule can make it predictable.',
    forWho: 'Parents and caregivers',
    tips: ['Show what comes next with picture cards', 'Let your child tick off each step', 'Keep the order the same every day'],
  },
  {
    id: 'school', yt: 'jfSegfqLMqM', length: '1:08', topic: 'Social story',
    short: 'My school day',
    title: 'My School Day',
    sub: 'From morning routine till home time',
    text: 'A social story that follows one school day from start to finish, so a child can see every part of it before it happens.',
    forWho: 'Kids, with a grown-up',
    tips: ['Watch it together the evening before', 'Pause and name each step', 'Talk about who is waiting at home time'],
  },
  {
    id: 'shapes', yt: 'YPiSW8NNL68', length: '0:39', topic: 'First concepts',
    short: 'Gentle shapes game',
    title: 'Gentle Shapes Matching Game',
    sub: 'Find circle and square',
    text: 'A short matching game with two friendly shapes. Look, find the circle, find the square, and match them at your own speed.',
    forWho: 'Kids',
    tips: ['Put two real blocks on the table', 'Copy each match with your hands', 'Look for circles around the room after'],
  },
  {
    id: 'calm', yt: 'tv0l11HtsRo', length: '2:50', topic: 'Calm',
    short: 'How to calm a meltdown',
    title: 'How to Calm an Autistic Child During a Meltdown',
    sub: '7 gentle tips',
    text: 'Seven gentle things a grown-up can do when everything gets too much, from lowering the noise to staying close.',
    forWho: 'Parents and caregivers',
    tips: ['Make the space quieter and dimmer', 'Use fewer words', 'Stay close and give it time'],
  },
  {
    id: 'potty', yt: '07zkrmyH9O4', length: '1:24', topic: 'Social story',
    short: 'Using the toilet',
    title: 'Autism Potty Training Social Story',
    sub: 'Using the toilet, for kids',
    text: 'A picture-by-picture story about using the toilet and washing hands, with a proud moment at the end.',
    forWho: 'Kids, with a grown-up',
    tips: ['Put the same pictures on the bathroom wall', 'Use the same words every time', 'Praise the try'],
  },
  {
    id: 'sensory', yt: 'impcU9oSEXY', length: '2:50', topic: 'Sensory play',
    short: 'Sensory play ideas',
    title: 'Sensory Play Ideas for Autism',
    sub: 'Art, blocks and music activities',
    text: 'Painting, building and making music: simple activities that let hands and ears explore with things you already have.',
    forWho: 'Kids and families',
    tips: ['Offer one material at a time', 'Follow what your child enjoys', 'Keep a towel close for messy hands'],
  },
].map((v) => ({ ...v, img: `/posts/${v.id}.webp`, url: `https://www.youtube.com/watch?v=${v.yt}` }))

export const episodes = [
  { n: 1, title: 'The Magical World of Colors', length: '5:58', yt: 'f-l5I0npeW0' },
  { n: 2, title: 'Learning Our Emotions', length: '6:06', yt: 'aTaE5k-C4cU' },
  { n: 3, title: 'The Magical World of Numbers', length: '7:52', yt: 'oOne8ri9iQg' },
].map((e) => ({ ...e, url: `https://www.youtube.com/watch?v=${e.yt}` }))
