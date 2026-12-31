/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  A LITTLE UNIVERSE CALLED YOU
 *  Your single source of truth. You can personalize almost everything here
 *  without touching a single React component.
 * ─────────────────────────────────────────────────────────────────────────────
 *
 *  QUICK START
 *  1. Replace the sample identity below (name, nickname, birthday, timezone).
 *  2. Drop her photos into  public/images/ using the same file names
 *     (her-01.jpg … her-02.jpg, us-01.jpg … us-05.jpg), or edit the paths in
 *     `photos` below. Each photo has its own `position` (object-position) so
 *     you can keep her face perfectly framed.
 *  3. Add your own songs to  public/music/  and update `playlist`, or keep the
 *     three original instrumentals that ship with the project.
 *  4. Add your film to  public/videos/our-story.mp4  and set `video.src` to
 *     "/videos/our-story.mp4". Until then, a cinematic photo-film plays.
 *  5. Rewrite any of the sample messages, letters, wishes, reasons and
 *     memories in this file. Nothing else needs to change.
 *
 *  The sample content is intentionally generic and editable — it does not
 *  pretend to know your real memories. Make it yours.
 * ─────────────────────────────────────────────────────────────────────────────
 */

const rawPersonalData = {
  /* ── 01 · Who this is for ─────────────────────────────────────────────── */
  name: "Ishu",
  nickname: "My Love",
  // Her real birthday (YYYY-MM-DD). The year only matters if `showAge` is on.
  birthday: "2026-12-30",
  timezone: "Asia/Kolkata",
  signature: "With all my love,\n— Yours, always",
  heroImage: "/images/us-01.jpg",
  heroPosition: "64% 32%",
  // Optional portrait for phones/tablets (below the lg breakpoint). Leave empty to reuse heroImage.
  heroImageMobile: "/images/her-02.jpg",
  heroPositionMobile: "72% 30%",
  musicEnabled: true,
  showAge: false,
  // Days after the birthday when the warm "still celebrating you" greeting is
  // shown instead of the countdown to next year.
  afterGlowDays: 21,

  /* ── 02 · Opening experience ──────────────────────────────────────────── */
  intro: {
    kicker: "A little universe called you",
    lineOne: "Some people make life beautiful...",
    lineTwo: "And then there is YOU.",
    buttonLabel: "Open Your Surprise",
    loadingLabel: "Gathering little moments",
    skipLabel: "Skip intro",
  },

  /* ── 03 · Hero ────────────────────────────────────────────────────────── */
  hero: {
    eyebrow: "For {name} · on her birthday",
    titleLineOne: "Happy Birthday,",
    titleLineTwo: "My Beautiful Girl.",
    subtitle: "Today the universe celebrates its most beautiful creation.",
    cta: "Let me show you how special you are",
    scrollHint: "Scroll gently",
    sideNote: "A little universe, made only for you",
  },

  /* ── 04 · Our cosmos ──────────────────────────────────────────────────── */
  universe: {
    eyebrow: "A universe made for you",
    headingBefore: "In a universe full of billions of people,",
    headingAccent: "somehow my favorite person is you.",
    copy: "Out of every star, every city, every possible life — I would find you in all of them.",
    starHint: "Some stars hold compliments. Tap one.",
    moonHint: "The moon is keeping a secret.",
    stats: ["8 billion people", "Countless galaxies", "One you"],
  },

  /* ── 05 · Through my eyes — photos ───────────────────────────────────── */
  gallery: {
    eyebrow: "Through my eyes",
    titleLead: "The art",
    titleAccent: "of being you.",
    subtitle: "If beauty had a story, every page would look like you.",
    noteHint: "A little note hides here",
    noteButton: "Read what I see in this one",
    filmTitle: "Motion studies",
    filmSubtitle: "A filmstrip of the ways you make everything look like art.",
    filmHint: "Drag or scroll the strip",
  },

  /**
   * The gallery reads from this list. To swap in real photos:
   *  - replace files inside public/images/ keeping the same names, OR
   *  - change `src` here.
   * `position` controls object-position (e.g. "50% 20%" keeps the face higher).
   * Omit `ratio` (or set it to "auto") if you never want a photo cropped.
   */
  photos: [
    {
      id: "her-01",
      src: "/images/her-01.jpg",
      alt: "Ishu in sunglasses, looking away in the evening light",
      ratio: "4 / 5",
      position: "50% 50%",
      caption: "Golden hour looks good on you.",
      handwritten: "my favourite view.",
      note: "I don’t think you realize how much softer a room gets when you walk into it.",
      style: "editorial",
      showInGallery: true,
      showInFilm: false,
    },
    {
      id: "her-02",
      src: "/images/her-02.jpg",
      alt: "Ishu in sunglasses and a brown top, standing under the trees",
      ratio: "4 / 5",
      position: "50% 50%",
      caption: "The art of being simply you.",
      handwritten: "effortless.",
      note: "You have this way of being completely yourself — and it makes everyone around you feel braver.",
      style: "editorial",
      showInGallery: true,
      showInFilm: false,
    },
    {
      id: "us-01",
      src: "/images/us-01.jpg",
      alt: "Us smiling together in a selfie outdoors",
      ratio: "16 / 10",
      position: "50% 30%",
      caption: "Some orbits feel like home.",
      handwritten: "us, always.",
      note: "Somewhere between your laugh and my silence, we became my favourite place.",
      style: "editorial",
      showInGallery: true,
      showInFilm: true,
    },
    {
      id: "us-02",
      src: "/images/us-02.jpg",
      alt: "A silly selfie of us — me throwing a peace sign, you smiling beside me",
      ratio: "1 / 1",
      position: "55% 50%",
      caption: "My favourite person, always.",
      handwritten: "you & me.",
      note: "With you, even the most ordinary afternoon turns into a memory I want to keep.",
      style: "polaroid",
      showInGallery: true,
      showInFilm: true,
    },
    {
      id: "us-03",
      src: "/images/us-03.jpg",
      alt: "A close selfie of us together, faces side by side",
      ratio: "16 / 10",
      position: "50% 28%",
      caption: "Two halves of the same sky.",
      handwritten: "my favourite hello.",
      note: "No matter how far my mind wanders, it keeps circling back to you.",
      style: "editorial",
      showInGallery: true,
      showInFilm: true,
    },
    {
      id: "us-04",
      src: "/images/us-04.jpg",
      alt: "Another close selfie of us, your smile lighting up the frame",
      ratio: "16 / 10",
      position: "50% 28%",
      caption: "Soft heart, wild soul.",
      handwritten: "in full bloom.",
      note: "You are allowed to take up space. You are allowed to want big things. I will be cheering the loudest.",
      style: "editorial",
      showInGallery: true,
      showInFilm: true,
    },
    {
      id: "us-05",
      src: "/images/us-05.jpg",
      alt: "A low-angle selfie of us under the trees and open sky",
      ratio: "16 / 10",
      position: "50% 30%",
      caption: "Under the same sky, always.",
      handwritten: "wherever you are.",
      note: "There is nowhere I’d rather be than exactly here — beside you, under the same sky.",
      style: "editorial",
      showInGallery: true,
      showInFilm: true,
    },
  ],

  /* ── 06 · Reasons I adore you ─────────────────────────────────────────── */
  reasons: [
    {
      icon: "Smile",
      title: "Your smile",
      message: "It arrives like sunrise — slowly, then all at once — and suddenly the whole day feels possible.",
    },
    {
      icon: "Eye",
      title: "Your eyes",
      message: "There’s a whole language in them. I could get lost translating the way you look at the world.",
    },
    {
      icon: "Coffee",
      title: "Your little habits",
      message: "The way you hum without noticing, hold your cup with both hands, and pause before you laugh. I notice all of it.",
    },
    {
      icon: "MessageCircle",
      title: "The way you talk",
      message: "I love your tangents, your late-night theories and the way your voice goes soft when you’re truly excited.",
    },
    {
      icon: "Heart",
      title: "Your beautiful heart",
      message: "You feel deeply and love generously. The world is gentler because you’re in it.",
    },
    {
      icon: "HandHeart",
      title: "Your kindness",
      message: "You make people feel seen without even trying. You always think of the person everyone else forgets.",
    },
    {
      icon: "Sparkles",
      title: "Ordinary magic",
      message: "A grocery run, a rainy evening, waiting for chai — somehow you turn the smallest moments into memories I want to keep.",
    },
    {
      icon: "Moon",
      title: "The comfort of you",
      message: "You are the deep breath after a long day. With you, my mind finally stops running.",
    },
    {
      icon: "Laugh",
      title: "Your laugh",
      message: "My favourite sound in any language. I’d happily be the reason for it every single day.",
    },
    {
      icon: "Flower2",
      title: "Who you’re becoming",
      message: "I admire how you keep growing — curious, brave, becoming more yourself. Watching you bloom is a privilege.",
    },
  ],

  /* ── 07 · Our story timeline ──────────────────────────────────────────── */
  /**
   * SAMPLE CHAPTERS. Replace dates, pictures, descriptions and hidden memories
   * with your real story. Each item has a `memory` revealed on click.
   */
  memories: [
    {
      chapter: "I",
      date: "The prologue",
      title: "The first time I saw you",
      description:
        "Some stories begin quietly — a glance, a room, a moment that didn’t know yet how much it would matter.",
      memory:
        "Some people walk into a room and the whole place changes its mind about what beautiful means. That was the day for me. Edit this hidden memory with what you remember feeling.",
      image: "/images/her-01.jpg",
      position: "62% 38%",
    },
    {
      chapter: "II",
      date: "Chapter two",
      title: "Our first conversation",
      description:
        "A few words turned into hours, and somewhere in the middle I forgot to check the time.",
      memory:
        "I remember not wanting the conversation to end. Edit this note with the first thing she said that stayed with you.",
      image: "/images/us-01.jpg",
      position: "63% 28%",
    },
    {
      chapter: "III",
      date: "Chapter three",
      title: "The moment you became special",
      description:
        "It wasn’t one big moment, really. It was a hundred tiny ones — and then my heart quietly rearranged itself around you.",
      memory:
        "There was a moment when ‘just someone’ stopped being the right phrase. Add your own turning point here.",
      image: "/images/her-02.jpg",
      position: "60% 22%",
    },
    {
      chapter: "IV",
      date: "Chapter four",
      title: "Our first beautiful memory",
      description:
        "The first page we wrote together. Maybe it was simple, maybe it was messy — it was ours.",
      memory:
        "Describe the day you’d relive first if you could. The place, the weather, the way she laughed.",
      image: "/images/us-02.jpg",
      position: "66% 28%",
    },
    {
      chapter: "V",
      date: "Chapter five",
      title: "The moments that made me smile",
      description:
        "Inside jokes, late-night calls, the way we say ‘one more minute’ and mean an hour.",
      memory:
        "Think of that one silly thing that still makes you grin. Write it here — she’ll tap this card on her birthday.",
      image: "/images/us-03.jpg",
      position: "67% 28%",
    },
    {
      chapter: "VI",
      date: "Today",
      title: "Today — your birthday",
      description:
        "The universe dressed up in gold, and somewhere in the middle of it all, you. This chapter is my favourite so far.",
      memory:
        "Thank you for being born. Thank you for growing into the person you are. Today, and every day after, I’m grateful it’s you. ♡",
      image: "/images/us-04.jpg",
      position: "65% 28%",
    },
    {
      chapter: "VII",
      date: "To be continued",
      title: "Everything still waiting for us",
      description:
        "New cities, slow Sundays, songs we haven’t heard yet, versions of us we haven’t met yet. The best chapters are still unwritten.",
      memory:
        "When you close this page, the story keeps going. I can’t wait for every ordinary, extraordinary day after this one.",
      image: "/images/us-05.jpg",
      position: "64% 28%",
    },
  ],

  /* ── 08 · The little things ───────────────────────────────────────────── */
  littleThings: {
    eyebrow: "The little things",
    titleLead: "Everything that makes you,",
    titleAccent: "unmistakably you.",
    subtitle: "A tiny encyclopedia of your favourite things — and the details I never want to forget.",
    items: [
      {
        icon: "UtensilsCrossed",
        label: "Favourite food",
        value: "Pasta nights",
        note: "extra cheese, always.",
      },
      {
        icon: "Music2",
        label: "Favourite song",
        value: "Our song",
        note: "the one that always finds us.",
      },
      {
        icon: "Palette",
        label: "Favourite colour",
        value: "Golden hour",
        note: "warm, soft, impossible to ignore.",
      },
      {
        icon: "MapPin",
        label: "Favourite place",
        value: "Anywhere that feels like home",
        note: "ideally somewhere near the sea.",
      },
      {
        icon: "Coffee",
        label: "Cutest habit",
        value: "Humming without noticing",
        note: "especially while making coffee.",
      },
      {
        icon: "Clapperboard",
        label: "Favourite movie",
        value: "The one we quote by heart",
        note: "you always know the next line.",
      },
      {
        icon: "Sun",
        label: "Little joys",
        value: "Rain, warm cups, slow mornings",
        note: "and text messages that end in x.",
      },
    ],
  },

  /* ── 09 · Birthday mode / countdown ───────────────────────────────────── */
  birthdayCopy: {
    before: {
      badge: "{days} days until your birthday",
      title: "Your day is almost here.",
      message: "The stars are clearing their schedules. Something beautiful is on its way to you.",
      countdownLabel: "Counting down to your day",
    },
    on: {
      badge: "Today is officially your day",
      title: "Today, the world celebrates you.",
      message: "Not just for the date on the calendar — for every ordinary day you make brighter just by being in it.",
      countdownLabel: "The wait is over. It’s today.",
    },
    after: {
      badge: "Still celebrating you",
      title: "Your day may have passed, but the celebrating hasn’t.",
      message: "The candles are out, the wish is on its way, and I’m still smiling because of you.",
      countdownLabel: "Until we celebrate you all over again",
    },
    ageLabel: "years of you — and every one worth celebrating",
    nextBirthdayLabel: "Next birthday",
  },

  /* ── 10 · The cake ────────────────────────────────────────────────────── */
  cake: {
    eyebrow: "Make a wish",
    titleLead: "Make a wish,",
    titleAccent: "beautiful.",
    subtitle: "Close your eyes. Count to three. The universe is listening.",
    hint: "Tap the button, or take a deep breath and blow.",
    button: "Blow the candles",
    relightButton: "Light them again",
    micButton: "Let me blow with my breath",
    micListening: "I’m listening… blow gently",
    micUnavailable: "Your microphone isn’t available — no worries, the button works just as well.",
    micDenied: "No microphone access — that’s completely okay. Use the button instead.",
    wishTitle: "Wish sent to the stars.",
    wishMessage:
      "Whatever you wished for, I hope it finds you a thousand times over. And if the universe needs help — I’m right here, ready to spend a lifetime making it come true.",
    wishFooter: "Happy birthday, my love. ♡",
    afterBlow: "Your wish is already on its way.",
  },

  /* ── 11 · Gift boxes ──────────────────────────────────────────────────── */
  gifts: {
    eyebrow: "Little surprises",
    titleLead: "A few little surprises",
    titleAccent: "for you.",
    subtitle: "Four small things, wrapped in gold. Tap a box to unwrap it.",
    unwrapLabel: "Tap to unwrap",
    items: [
      {
        id: "love-letter",
        type: "letter",
        number: "01",
        title: "A secret love letter",
        tagline: "Words I kept for quiet moments.",
        paragraph:
          "My love,\n\nI keep trying to find a neat way to explain what you are to me, and every time the words come out too small. You are not a chapter in my life — you are the language it’s written in.\n\nThank you for laughing at my jokes, for listening to my worries, for making the most ordinary afternoons feel like something worth remembering. Thank you for being soft in a world that doesn’t always deserve it.\n\nIf I could hand you a mirror that shows you what I see, I would. Until then, I’ll keep trying to show you in little ways, every day.",
        signoff: "Always yours",
      },
      {
        id: "memories",
        type: "memories",
        number: "02",
        title: "A collection of beautiful memories",
        tagline: "A few frames I never want to forget.",
        intro:
          "We’ve only lived a handful of chapters so far — and somehow you’ve already filled whole albums in my head. Here are a few frames I keep coming back to.",
        photoIds: ["us-01", "us-02", "us-04"],
        outro: "And the camera roll is only just getting started.",
      },
      {
        id: "message",
        type: "message",
        number: "03",
        title: "A special birthday message",
        tagline: "For the girl who makes everything softer.",
        heading: "Happy birthday, {name}.",
        paragraphs: [
          "I hope this year is ridiculously kind to you. I hope it brings you the places you’ve been dreaming about, the peace you deserve, and a hundred tiny moments that make you feel as special as you are.",
          "I hope you laugh until your stomach hurts. I hope you’re proud of how far you’ve come. I hope you know that on the days you feel unsure, there is someone in your corner who believes in you completely.",
          "And I hope you know that being loved by you is one of the best things that has ever happened to me.",
        ],
        signoff: "Here’s to you, {nickname}. ♡",
      },
      {
        id: "wish",
        type: "wish",
        number: "04",
        title: "A hidden surprise",
        tagline: "A promise, tucked under the ribbon.",
        heading: "One wish — already granted.",
        paragraph:
          "A whole day planned entirely by me: your favourite food, your favourite corners of the city, and nowhere else we have to be. No decisions, no schedules, no alarms. Just you being celebrated from morning to moonlight.",
        conditions: [
          "Valid forever",
          "Includes snacks, detours & hand-holding",
          "No decisions required from you",
        ],
        finePrint: "Redeemable any day you choose. ♡",
      },
    ],
  },

  /* ── 12 · Open-when letters ───────────────────────────────────────────── */
  lettersSection: {
    eyebrow: "Open when…",
    titleLead: "A letter for every",
    titleAccent: "version of you.",
    subtitle: "Six little envelopes. Open the one your heart needs today.",
    openHint: "Open this envelope",
    closeLabel: "Fold it back",
    toLine: "To {name},",
  },
  letters: [
    {
      id: "sad",
      when: "you feel sad",
      preview: "For the heavy days",
      body:
        "Hey, my love,\n\nIf you’re reading this, I wish I could wrap my arms around you right now. I wish I could make the heavy thing lighter.\n\nYou don’t have to be okay today. You don’t have to explain it or fix it or smile through it. You’re allowed to just breathe.\n\nSo breathe with me. Slowly in… and slowly out. You are safe here. You are loved here — not for the happy, shiny version of you, but for all of it.\n\nThis feeling is not forever, even when it feels like it is. And you are not alone in it. Not today. Not ever.",
      signoff: "Holding you from here",
    },
    {
      id: "miss",
      when: "you miss me",
      preview: "Distance is temporary",
      body:
        "Hi you,\n\nFunny thing — I was probably just thinking about you too. That’s usually how it works with us.\n\nClose your eyes for a second. That warmth? That’s me. That’s every hug I owe you, every ‘I’m proud of you’ I haven’t said yet today, every time I’ve looked at you and forgotten what I was going to say.\n\nDistance is only geography. You’re still my first thought in the morning and my favourite thought at night. We’ll be in the same room again soon, and when we are, I’m not letting go for a while.",
      signoff: "Already on my way",
    },
    {
      id: "motivation",
      when: "you need motivation",
      preview: "For the big dreams",
      body:
        "My love,\n\nI need you to remember something: you are so much more capable than the doubtful voice in your head gives you credit for.\n\nYou’ve done hard things before. You’ve done them tired, unsure and scared — and you still did them. That wasn’t luck. That was you.\n\nYou don’t have to do it all at once. Just the next small thing. Then the next. I’ll be right here, cheering louder than anyone, holding the water bottle and the snacks.\n\nYou’ve got this. And even if today doesn’t go to plan — you’ve still got me. Always.",
      signoff: "Your loudest fan",
    },
    {
      id: "alone",
      when: "you feel alone",
      preview: "You are never alone",
      body:
        "Dear heart,\n\nOn the days the world feels a little too quiet, read this slowly: you are wanted. You are seen. You matter to more people than you realize — and you matter endlessly to me.\n\nI know sometimes we can be surrounded by people and still feel like a stranger in the room. So let this letter be a hand to hold from wherever I am.\n\nYou are not too much. You are not too little. You are exactly enough, exactly as you are, and there is a place in my life that only you could ever fill.\n\nWhenever the silence gets loud, come find me. Even if all you have is one word. I’ll be there.",
      signoff: "Here, always",
    },
    {
      id: "smile",
      when: "you need a smile",
      preview: "A tiny dose of joy",
      body:
        "Emergency smile delivery!\n\nConsider yourself officially reminded: somewhere in this world, there is a person who thinks about you while brushing his teeth, who smiles at his phone when your name pops up, and who has a folder in his brain labeled ‘times she made me laugh’.\n\nIt’s a big folder.\n\nAlso, remember that one time we laughed so hard we forgot what we were laughing about? I don’t remember the joke either. I just remember thinking, ‘I want to do this with her forever.’\n\nNow go drink some water, my love. And maybe send me a selfie. For science.",
      signoff: "Your favourite idiot",
    },
    {
      id: "birthday",
      when: "it’s your birthday",
      preview: "For today",
      body:
        "My love,\n\nToday is not just another day. It is the day someone incredibly beautiful became a part of this world.\n\nI hope this year brings you the happiness you deserve, the dreams you have been waiting for, and countless reasons to smile.\n\nNever forget how precious you are.\n\nHappy birthday, beautiful. ♡",
      signoff: "With all my love",
    },
  ],

  /* ── 13 · Our soundtrack ──────────────────────────────────────────────── */
  /**
   * The three tracks below are ORIGINAL instrumentals synthesized for this
   * project (see scripts/generate-music.mjs) — free to use here. To swap in
   * your own songs, place licensed/local audio in public/music/ and edit this
   * array. Do not add copyrighted music you don’t have permission to use.
   */
  soundtrack: {
    eyebrow: "Our soundtrack",
    titleLead: "Every love story",
    titleAccent: "needs a soundtrack.",
    subtitle: "Three little instrumentals for slow dancing, long drives and quiet moments with you.",
    nowPlayingLabel: "Now playing",
    playlistLabel: "The tracklist",
    permissionNote: "Original instrumentals · No third-party audio",
  },
  playlist: [
    {
      id: "slow-orbit",
      title: "Slow Orbit",
      artist: "For You",
      album: "A Little Universe Called You",
      src: "/music/slow-orbit.mp3",
      cover: "/images/cover-slow-orbit.jpg",
      durationLabel: "0:50",
      mood: "warm & weightless",
    },
    {
      id: "velvet-moon",
      title: "Velvet Moon",
      artist: "For You",
      album: "A Little Universe Called You",
      src: "/music/velvet-moon.mp3",
      cover: "/images/cover-velvet-moon.jpg",
      durationLabel: "0:48",
      mood: "slow & tender",
    },
    {
      id: "paper-hearts",
      title: "Paper Hearts",
      artist: "For You",
      album: "A Little Universe Called You",
      src: "/music/paper-hearts.mp3",
      cover: "/images/cover-paper-hearts.jpg",
      durationLabel: "0:47",
      mood: "bright & sweet",
    },
  ],

  /* ── 14 · A thousand little hearts ────────────────────────────────────── */
  heartsSection: {
    eyebrow: "A thousand little hearts",
    titleLead: "Tap the dark,",
    titleAccent: "and let it fill with love.",
    subtitle: "Every tap releases a few glowing hearts — and a little of what I feel for you.",
    tapHint: "Tap anywhere inside",
    keyboardHint: "Tap, click, or press Enter",
    countLabel: "little hearts released",
  },
  messages: [
    "You are special.",
    "I adore your smile.",
    "You make life brighter.",
    "You deserve the world.",
    "You are beautifully unique.",
    "Your laugh is my favourite song.",
    "You make ordinary days golden.",
    "You are my favourite hello.",
    "The world is softer with you in it.",
    "You are loved more than you know.",
    "Being yours is my favourite thing.",
    "You are exactly enough.",
  ],

  /* ── 15 · Our film ────────────────────────────────────────────────────── */
  /**
   * To show your own montage:
   *   1. Put the file at  public/videos/our-story.mp4
   *   2. Set `src: "/videos/our-story.mp4"` below.
   * Until `src` is set (or if the file is missing), a cinematic slideshow
   * placeholder plays using the slides + captions below.
   */
  video: {
    eyebrow: "Us, in motion",
    titleLead: "A short film",
    titleAccent: "about you & me.",
    subtitle: "A few frames, a little music, and the story I want to keep living.",
    src: "",
    poster: "/images/us-01.jpg",
    posterPosition: "50% 28%",
    placeholderNote: "Placeholder film · Add your montage at /public/videos/our-story.mp4",
    slides: [
      { image: "/images/us-01.jpg", position: "50% 28%", caption: "Some orbits feel like home." },
      { image: "/images/us-02.jpg", position: "50% 28%", caption: "Peace, and you." },
      { image: "/images/us-03.jpg", position: "50% 28%", caption: "Two halves of the same sky." },
      { image: "/images/us-05.jpg", position: "50% 28%", caption: "Under the same sky, always." },
    ],
    captions: [
      "A girl who makes ordinary days feel golden.",
      "A thousand memories still to make.",
      "And a lifetime of chapters ahead.",
    ],
  },

  /* ── 16 · A letter from my heart ──────────────────────────────────────── */
  loveLetter: {
    eyebrow: "A letter from my heart",
    heading: "If I could give you one thing...",
    paragraphs: [
      "I would give you the ability to see yourself through my eyes.",
      "Maybe then you would understand how beautiful your smile is, how special your heart is, and how effortlessly you make the world around you brighter.",
      "On your birthday, I don’t just wish you another year. I wish you peace, happiness, confidence, unforgettable memories and everything your heart quietly dreams of.",
    ],
    ps: "P.S. You are my favourite person to do absolutely nothing with.",
    photo: "/images/her-01.jpg",
    photoPosition: "50% 50%",
    photoCaption: "The face behind every word.",
    playLabel: "Play our music while you read",
  },

  /* ── 17 · Birthday wishes wall ────────────────────────────────────────── */
  /**
   * Messages from friends and family. Replace the sample names & words with
   * real wishes you collect from the people who love her.
   */
  wishesSection: {
    eyebrow: "Birthday wishes",
    titleLead: "Words from the people",
    titleAccent: "who love you.",
    subtitle: "A little wall of voices, all saying the same thing: the world is better with you in it.",
  },
  birthdayWishes: [
    {
      from: "Mom",
      relation: "your biggest fan since day one",
      message:
        "Watching you become the woman you are has been the greatest joy of my life. Happiest birthday, my darling. May this year be as beautiful as your heart.",
      style: "polaroid",
    },
    {
      from: "Your best friend",
      relation: "partner in every crime",
      message:
        "Another year of you being the best person I know? Honestly, the universe is showing off. I love you endlessly. Save me a slice of cake.",
      style: "sticky",
    },
    {
      from: "The whole family",
      relation: "your loudest cheer squad",
      message:
        "May your day be filled with laughter, your year with blessings, and your life with every good thing you’ve quietly wished for.",
      style: "glass",
    },
    {
      from: "Your sister",
      relation: "first friend, forever teammate",
      message:
        "Happy birthday to the person who makes everything funnier, warmer and a little more chaotic. Life would be so boring without you.",
      style: "paper",
    },
    {
      from: "Dad",
      relation: "always in your corner",
      message:
        "So proud of the person you are and everything you’re becoming. Keep shining, kiddo. We love you more than words can say.",
      style: "glass",
    },
    {
      from: "Your favourite cousin",
      relation: "certified partner in mischief",
      message:
        "May this year bring you the kind of happiness that makes your cheeks hurt from smiling. You deserve all of it and then some.",
      style: "polaroid",
    },
    {
      from: "Me",
      relation: "the luckiest one here",
      message:
        "Of all the people in the world, I get to love you. Happiest birthday, my love. Here’s to you — today, and every day after.",
      style: "burgundy",
    },
  ],

  /* ── 18 · Still to come ───────────────────────────────────────────────── */
  future: {
    eyebrow: "Still to come",
    titleLead: "All the things",
    titleAccent: "I wish for you.",
    subtitle: "A few quiet hopes for your year — and a list of somedays I’d love to live with you.",
    wishesTitle: "Things I wish for you",
    wishes: [
      "Mornings that feel unhurried",
      "Work that makes you proud",
      "Laughter that catches you off guard",
      "Courage on the days you need it",
      "People who love you gently",
      "Dreams that stop feeling far away",
      "Peace in your mind",
      "A year that feels like sunshine",
    ],
    bucketTitle: "Our someday list",
    bucketHint: "Tap the ones you’d say yes to.",
    bucket: [
      { title: "Watch a sunrise with nowhere to rush", note: "Bring a blanket. I’ll bring the chai." },
      { title: "Take a trip with a playlist made only for us", note: "Window seats, questionable snacks, perfect company." },
      { title: "Cook something ambitious and laugh when it goes wrong", note: "Worst case: we order dessert first." },
      { title: "Dance in the kitchen at midnight", note: "No occasion needed. Bare feet encouraged." },
      { title: "Find a tiny café and become regulars", note: "They’ll know our order. We’ll pretend we’re mysterious." },
      { title: "Keep choosing each other, season after season", note: "The simplest wish, and my favourite one." },
    ],
    quote: "“In a sea of infinite possibilities, I keep choosing you.”",
  },

  /* ── 19 · Finale ──────────────────────────────────────────────────────── */
  finale: {
    eyebrow: "Before you go",
    lineOne: "And if I had to choose my favorite thing about this world...",
    lineTwo: "It would still be you.",
    greeting: "Happy Birthday, My Love. ♡",
    image: "/images/us-01.jpg",
    imagePosition: "50% 30%",
    footer: "Made with love, just for you.",
    replay: "Replay the experience",
    heartHint: "This heart has a secret. Tap it three times.",
    backToTop: "Back to the beginning",
  },

  /* ── 20 · Quotes used between chapters ────────────────────────────────── */
  quotes: [
    "“You are the poem I never knew how to write.”",
    "“In all the world, there is only one you — and I’d choose you in every lifetime.”",
    "“Some people are born to be loved. You were born to be celebrated.”",
  ],

  /* ── 21 · Hidden little secrets (easter eggs) ─────────────────────────── */
  easterEggs: {
    moon: {
      title: "The moon told me a secret.",
      message:
        "It said it has spent forever watching people wish on it — and it has never seen a wish more beautiful than you.",
      signoff: "Some secrets are meant to find you at exactly the right moment.",
    },
    stars: [
      "You make ordinary days feel like poetry.",
      "Your presence is my favourite kind of quiet.",
      "You are the best thing I never saw coming.",
      "Even your smallest kindness leaves a glow behind.",
      "If wonder had a face, it would look a lot like you.",
      "You are proof that good things still happen.",
    ],
    heartTriple: {
      title: "You found my favourite place.",
      message:
        "It isn’t a city or a season or a constellation. It’s right here, beside you, watching you smile. I’d click on this a thousand times.",
    },
    secretLetter: {
      eyebrow: "For the curious heart",
      title: "The last little secret",
      paragraphs: [
        "You found the page I hid for the girl who looks closely, who taps the moon and counts the stars and reads every little note.",
        "I don’t know what the future holds. But I know this: I want to keep finding out with you. I want your ordinary Tuesdays and your bad days and your ridiculous jokes and your quiet mornings.",
        "You are not just my favourite person to celebrate. You are my favourite person, full stop.",
      ],
      signoff: "Now you know. ♡",
    },
    explorerHint: "A hidden page is waiting for you",
    secretsFoundLabel: "little secrets found",
    introNote: "This universe hides a few little secrets. Keep your eyes open.",
  },
};

/**
 * Asset paths in this file are written from the site root (e.g. "/images/us-01.jpg").
 * Prefix them with Vite's base URL so the site also works when hosted from a subpath,
 * such as a GitHub Pages project site (https://<user>.github.io/<repo>/).
 */
const ASSET_PATH = /^\/(?:images|music|videos)\//;
const withAssetBase = (value) => {
  if (typeof value === "string") {
    return ASSET_PATH.test(value) ? `${import.meta.env.BASE_URL}${value.slice(1)}` : value;
  }
  if (Array.isArray(value)) return value.map(withAssetBase);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, nested]) => [key, withAssetBase(nested)]),
    );
  }
  return value;
};

export const personalData = withAssetBase(rawPersonalData);

/** Replace {name}, {nickname}, {days} tokens with values from the config. */
export function fillTokens(text, extra = {}) {
  if (typeof text !== "string") return text;
  const days = extra.days ?? "";
  return text
    .replaceAll("{name}", personalData.name)
    .replaceAll("{nickname}", personalData.nickname)
    // "1 days" reads wrong — handle the singular before replacing the bare token.
    .replaceAll("{days} days", Number(days) === 1 ? "1 day" : `${days} days`)
    .replaceAll("{days}", String(days));
}

/** Look up a photo by id in the central photo data. */
export function getPhoto(id) {
  return personalData.photos.find((photo) => photo.id === id);
}

export default personalData;
