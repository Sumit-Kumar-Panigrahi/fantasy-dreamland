/**
 * Centralized content & media configuration for "A Dream Beyond Wishes".
 * Combines the Fantasy Dreamland visual journey with the authentic personal
 * writings extracted from `birthday.html` (`birthday-original-words.md`).
 *
 * Placeholders kept identifiable for easy customization:
 * - `recipientName`: 'Sirius'
 * - `creatorName`: 'YOUR_NAME' (replace with your name when ready)
 */
export const DREAM_CONFIG = {
  siteTitle: 'A Dream Beyond Wishes',
  pageSubtitle: 'A Special Birthday for Sirius',
  creatorName: 'Arcturus',
  recipientName: 'Sirius',
  language: 'en',

  /** 6-chapter continuous 3D camera journey progress ranges [start, end] */
  chapters: [
    { id: 'portal', label: 'Portal of Dreams', shortLabel: 'Portal', range: [0.0, 0.14], targetProgress: 0.02 },
    { id: 'vrindavan', label: 'Divine Vrindavan', shortLabel: 'Vrindavan', range: [0.14, 0.34], targetProgress: 0.24 },
    { id: 'dreamland', label: 'Our Story & Dreamland', shortLabel: 'Our Story', range: [0.34, 0.62], targetProgress: 0.48 },
    { id: 'birthday', label: 'Birthday Wonderland', shortLabel: 'Birthday', range: [0.62, 0.77], targetProgress: 0.7 },
    { id: 'letter', label: 'A Little Personal Note', shortLabel: 'Letter', range: [0.77, 0.89], targetProgress: 0.83 },
    { id: 'finale', label: 'You Are My Sirius', shortLabel: 'Sirius', range: [0.89, 1.0], targetProgress: 0.96 },
  ],

  /** 2D fallback section map */
  sections: [
    { id: 'hero', label: 'The Dream', shortLabel: 'Intro' },
    { id: 'krishna', label: "Krishna's Blessings", shortLabel: 'Blessings' },
    { id: 'story', label: 'Our Story', shortLabel: 'Our Story' },
    { id: 'birthday', label: 'Wonderland', shortLabel: 'Celebrate' },
    { id: 'letter', label: 'A Personal Note', shortLabel: 'Letter' },
    { id: 'finale', label: 'You Are My Sirius', shortLabel: 'Sirius' },
  ],

  audio: {
    /** Optional replaceable local ambient track; falls back gracefully to procedural Web Audio soundscape */
    ambientSrc: '/audio/ambient.mp3',
  },

  hero: {
    eyebrow: 'A little universe, just for you',
    title: 'A DREAM BEYOND WISHES',
    headline: 'Something magical is waiting for you',
    subtitle: 'A little story, a birthday wish, and some beautiful memories.',
    fallbackSubtitle: 'A little story, a birthday wish, and some beautiful memories.',
    footerNote: 'Made with care, just for you',
    ctaLabel: 'ENTER THE DREAM',
    videos: {
      part1: '/videos/part1.mp4',
      part2: '/videos/part2.mp4',
    },
  },

  krishna: {
    eyebrow: 'Divine Vrindavan',
    heading: 'May Every New Day Bring a Beautiful Blessing.',
    divineMessage: 'May your life always be filled with love, peace, happiness and divine blessings.',
    message: 'May your life always be filled with love, peace, happiness and divine blessings.',
    sanctuaryNote: 'Peaceful banks of the Yamuna, lotus blooms, and gentle flute resonance.',
    /**
     * Exact transparent Lord Krishna photograph placed inside the Vrindavan sanctuary.
     */
    imageSrc: '/images/krishna-transparent.png',
    imageAlt: 'Dignified devotional depiction of Lord Krishna in Vrindavan playing the golden bansuri',
    placeholderTitle: 'Shri Krishna Sanctuary',
    placeholderCaption: 'Vrindavan Darshan',
  },

  wishes: {
    eyebrow: 'Your special day',
    heading: 'Happy Birthday, Sirius!',
    items: [
      'May your smile always be brighter than every star.',
      'May this year bring peace, happiness and new opportunities.',
      'May you always have the courage to follow your dreams.',
      'You deserve kindness, laughter and countless beautiful memories.',
    ],
  },

  story: {
    eyebrow: 'Every little moment matters',
    heading: 'Our Story',
    subtitle: 'A few memories that will always make me smile.',
    chapters: [
      {
        id: 1,
        title: 'Chapter 1: The Day I First Saw You',
        text: "It was an ordinary day in class, and then I saw you for the first time. I didn't know then that an ordinary day was about to become the start of something special in my life.",
      },
      {
        id: 2,
        title: 'Chapter 2: You Became Our CR',
        text: 'Then you became the CR of our class. I watched how you handled everything: calm, quiet, responsible and respectful. You never lost your temper, and the way you carried yourself made me like you more every day.',
      },
      {
        id: 3,
        title: 'Chapter 3: Our First Messages',
        text: "On 23 August our chat began with a simple 'Hi'. Back then I only wrote about attendance, seminars and class updates, but you always replied with patience. Slowly the 'Good night, sweet dreams' messages became the part of my day I looked forward to most.",
      },
      {
        id: 4,
        title: 'Chapter 4: Your Small Cares',
        text: "You marked my attendance when I couldn't come. You helped me with the lab record, the sheets and the website. You even took the scolding when it should have been mine. These were small things, but they were the first time someone took care of me so quietly, and I never forgot it.",
      },
      {
        id: 5,
        title: 'Chapter 5: Even Your Anger Was Kind',
        text: "Even when you were upset, you never left me and you never stopped caring. You protected me from other people's words and stood by me in your own gentle way. That is what truly attracted me: a heart that stays kind even in anger.",
      },
      {
        id: 6,
        title: 'Chapter 6: A Seat Kept Only For You',
        text: 'Every day I kept a seat in class for you, and I went to the library just to be near you. Your laughter, your talks and your happiness gave my restless soul some rest. Whenever I saw you happy, I felt happy too.',
      },
      {
        id: 7,
        title: 'Chapter 7: Why I Called You Sirius',
        text: 'On 16 September I gave you a name: Sirius, the brightest star in the night sky. When I see your happy, glowing face, my whole life glows with it. You are my brightest star.',
      },
      {
        id: 8,
        title: 'Chapter 8: Today',
        text: 'Thank you for coming into my life. You were the first person who truly liked me and cared for me in small ways. Today is your day, and my only wish is that your smile never stops shining. Happy Birthday, Sirius!',
      },
    ],
    momentsEyebrow: 'A collection of little memories',
    momentsHeading: 'Moments to Remember',
    momentsSubtitle: 'Every photo holds a story of its own.',
    moments: [
      { id: 'm1', caption: 'A lovely memory', label: 'First memory' },
      { id: 'm2', caption: 'A moment to remember', label: 'Second memory' },
    ],
  },

  appreciation: {
    heading: '8 Things I Appreciate About You',
    subtitle: 'Select a card to turn it over.',
    items: [
      'Your beautiful, genuine smile.',
      'The way you care about little things.',
      'Your calm and responsible nature.',
      'Your patience when others need help.',
      'Your kindness on difficult days.',
      'Your laughter brightens ordinary moments.',
      'You make simple memories meaningful.',
      'You inspire me to become a better person.',
    ],
  },

  dreamland: {
    realms: [
      {
        id: 'floating-garden',
        title: 'Floating Garden Above the Clouds',
        caption: 'Soft pearl mists drifting beneath enchanted blossom terraces',
        range: [0.34, 0.39],
      },
      {
        id: 'sky-waterfall',
        title: 'Skyward Waterfall',
        caption: 'Cascades of liquid starlight dissolving into golden cloudbanks',
        range: [0.39, 0.44],
      },
      {
        id: 'flower-valley',
        title: 'Enchanted Flower Valley',
        caption: 'Luminous giant blossoms swaying in twilight fragrance',
        range: [0.44, 0.49],
      },
      {
        id: 'crystal-bridge',
        title: 'Crystal Bridge Above the Glowing River',
        caption: 'Spans of prism light arching over tranquil waters',
        range: [0.49, 0.54],
      },
      {
        id: 'sky-castle',
        title: 'Castle of Floating Islands',
        caption: 'Pearl towers rising between suspended sanctuaries',
        range: [0.54, 0.58],
      },
      {
        id: 'celestial-garden',
        title: 'Celestial Butterfly Garden',
        caption: 'Golden fireflies & fluttering wings guiding you onward',
        range: [0.58, 0.62],
      },
    ],
  },

  birthday: {
    eyebrow: 'A little birthday magic',
    heading: 'Happy Birthday, Sirius!',
    cakeHeading: 'A Cake for Sirius',
    wishEyebrow: 'Close your eyes and make a wish',
    wishHeading: 'Make a Wish',
    subtext: 'Blow gently toward your phone to put out the candles.',
    melodyLead: 'A birthday melody, made just for you',
    melodyStatus: 'Your birthday song is ready.',
    melodyLines: [
      'Happy birthday to you…',
      'Happy birthday to you…',
      'Happy birthday, dear Sirius…',
      'Happy birthday to you!',
    ],
    songEndPrompt: 'Your turn to make a wish!',
    buttonLabel: 'Blow Out Candles',
    micLabel: 'Use Microphone to Blow',
    micListeningLabel: 'Listening. Blow gently toward the microphone.',
    relightLabel: 'Relight Candles',
    wishGrantedMessage: 'Your wish is on its way to the stars!',
    cakeSliceEyebrow: 'Now for the sweetest part',
    cakeSliceHeading: "Let's Cut the Cake!",
    cakeSliceTitle: 'One slice, many sweet memories!',
    cakeSliceNote: 'Hope this brings a little extra happiness to your day.',
    thankYou:
      'Thank you for being in my life and for all the wishes. I hope your birthday brings you the same happiness that your kindness brings to the people around you.',
  },

  letter: {
    eyebrow: 'A small note from me',
    heading: 'A Little Personal Note',
    subtitle: 'A few things I wanted to tell you.',
    closedPrompt: 'Click the wax-sealed envelope to open',
    closeLabel: 'Fold Letter',
    salutation: 'Hi Sirius,',
    paragraphs: [
      'I wanted to take a little time today to wish you a very happy birthday and tell you how much I appreciate having you in my life.',
      'From our first conversations about class and attendance to all the little moments since then, I have always appreciated your patience, your helpful nature and the way you handle things calmly.',
      'Thank you for helping me when I needed it, for the small things you did without making a big deal out of them, and for the memories we have made along the way. They may seem like ordinary moments, but they mean a lot to me.',
      'I hope this new year brings you good health, confidence, success in your studies, and opportunities to do everything you dream of. May you always find reasons to smile, people who appreciate you, and the courage to keep moving forward.',
      'Keep being the kind, responsible and thoughtful person you are. Never underestimate how much a small act of kindness can mean to someone.',
      'Have a wonderful birthday and a truly beautiful year ahead!',
      'Take care and keep smiling.',
    ],
    signatureLead: 'Best wishes,',
    signatureName: 'Arcturus',
    footerNote: 'Wishing you a beautiful year ahead.',
  },

  finale: {
    eyebrow: 'A universe of possibilities',
    starHeading: 'Find Your Brightest Star',
    starPrompt: 'Tap Sirius to reveal a little galaxy surprise.',
    starInitialLine: 'Some stars make the night feel brighter.',
    title: 'You Are My Sirius',
    heading: 'You Are My Sirius',
    birthdayLine: 'Happy Birthday, Sirius!',
    lines: [
      'Like the brightest star in the night sky, may your life always be filled with light, hope, laughter, and wonderful opportunities.',
      'Keep shining, Sirius. The world has many beautiful things waiting for you.',
    ],
    message:
      'Like the brightest star in the night sky, may your life always be filled with light, hope, laughter, and wonderful opportunities.',
    galaxyMessage: 'Keep shining, Sirius. The world has many beautiful things waiting for you.',
    celebrateToast: 'Keep shining, Sirius!',
    ctaLabel: 'Visit the Dream Again',
    footerNote: 'Wishing you a beautiful year ahead. • Made with care, just for you • Best wishes, Arcturus',
  },

  secret: {
    heading: 'One Little Secret',
    message:
      'Sirius, thank you for being such a memorable part of my story. I hope we continue to make good memories, support each other, and treat each other with kindness and respect.',
    question: 'Would you like to make more beautiful memories together?',
    yesToast: "Here's to more happy memories!",
  },
};

export function getPersonalizedLetterText(config = DREAM_CONFIG) {
  const salutation = config.letter.salutation.replace('Sirius', config.recipientName);
  const signatureName = config.letter.signatureName.replace('YOUR_NAME', config.creatorName);
  return {
    salutation,
    paragraphs: config.letter.paragraphs,
    signatureLead: config.letter.signatureLead,
    signatureName,
  };
}
