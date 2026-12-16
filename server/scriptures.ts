export type TraditionKey =
  | 'hindu'
  | 'muslim'
  | 'christian'
  | 'buddhist'
  | 'sikh'
  | 'jain'
  | 'other'
  | 'none';

export interface VerifiedVerse {
  id: string;
  tradition: TraditionKey;
  source: string;
  reference: string;
  text: string;
  simpleMeaning: string;
  themes: string[];
}

export const VERIFIED_SCRIPTURES: VerifiedVerse[] = [
  // HINDUISM
  {
    id: 'bg-2-47',
    tradition: 'hindu',
    source: 'Bhagavad Gita',
    reference: 'Chapter 2, Verse 47',
    text: 'You have a right to perform your prescribed duty, but you are not entitled to the fruits of action.',
    simpleMeaning: 'Focus your whole heart on doing good, honest work without letting anxiety about outcomes control your peace.',
    themes: ['duty', 'stress', 'study', 'work', 'peace']
  },
  {
    id: 'bg-2-62',
    tradition: 'hindu',
    source: 'Bhagavad Gita',
    reference: 'Chapter 2, Verses 62–63',
    text: 'From attachment arises desire, and from unfulfilled desire arises anger, which clouds clear judgment.',
    simpleMeaning: 'Pause when irritation rises; recognizing attachment early keeps your mind steady and fair.',
    themes: ['anger', 'stress', 'focus', 'clarity']
  },
  {
    id: 'bg-6-5',
    tradition: 'hindu',
    source: 'Bhagavad Gita',
    reference: 'Chapter 6, Verse 5',
    text: 'Elevate yourself through your own mind, and do not degrade yourself; the mind can be your friend or your foe.',
    simpleMeaning: 'Gentle self-discipline and honest self-talk turn your own mind into your greatest ally.',
    themes: ['growth', 'focus', 'discipline', 'stress']
  },
  {
    id: 'bg-12-13',
    tradition: 'hindu',
    source: 'Bhagavad Gita',
    reference: 'Chapter 12, Verses 13–14',
    text: 'One who bears no ill will toward any being, who is friendly, compassionate, forgiving, and content, is deeply dear.',
    simpleMeaning: 'Kindness without hostility, paired with forgiveness and contentment, is the heart of spiritual maturity.',
    themes: ['kindness', 'forgiveness', 'charity', 'family']
  },
  {
    id: 'rig-1-164-46',
    tradition: 'hindu',
    source: 'Rig Veda',
    reference: 'Mandala 1, Hymn 164, Verse 46',
    text: 'Truth is one; the wise speak of it by many names.',
    simpleMeaning: 'Respect diverse regional traditions and names for the Divine, recognizing shared truth and goodwill.',
    themes: ['truth', 'respect', 'kindness', 'unity']
  },
  {
    id: 'isa-1',
    tradition: 'hindu',
    source: 'Isha Upanishad',
    reference: 'Verse 1',
    text: 'Everything that moves in this changing world is pervaded by the Sacred; enjoy what is given without coveting another’s share.',
    simpleMeaning: 'Practice gratitude and generosity; contentment frees you from envy.',
    themes: ['charity', 'gratitude', 'peace', 'ethics']
  },
  {
    id: 'kural-314',
    tradition: 'hindu',
    source: 'Tirukkural',
    reference: 'Chapter 32, Couplet 314',
    text: 'To overcome those who have wronged you, put them to shame by doing them a genuine kindness in return.',
    simpleMeaning: 'Answering harshness with steady kindness breaks the cycle of resentment.',
    themes: ['forgiveness', 'kindness', 'anger', 'family']
  },

  // ISLAM
  {
    id: 'quran-2-153',
    tradition: 'muslim',
    source: 'Holy Quran',
    reference: 'Surah Al-Baqarah 2:153',
    text: 'O you who believe, seek help through patience and prayer; surely God is with those who are patient.',
    simpleMeaning: 'In difficult seasons, steady patience and sincere prayer bring calm resilience.',
    themes: ['stress', 'patience', 'peace', 'family']
  },
  {
    id: 'quran-2-286',
    tradition: 'muslim',
    source: 'Holy Quran',
    reference: 'Surah Al-Baqarah 2:286',
    text: 'God does not burden any soul beyond what it can bear.',
    simpleMeaning: 'Even when life feels heavy, you possess inner strength and deserve gentle support through each step.',
    themes: ['stress', 'hope', 'patience']
  },
  {
    id: 'quran-3-134',
    tradition: 'muslim',
    source: 'Holy Quran',
    reference: 'Surah Ali Imran 3:134',
    text: 'Those who spend in ease and hardship, who restrain anger, and who pardon people—God loves the doers of good.',
    simpleMeaning: 'Generosity, self-control in anger, and forgiving others are core virtues of good character.',
    themes: ['charity', 'anger', 'forgiveness', 'kindness']
  },
  {
    id: 'quran-16-90',
    tradition: 'muslim',
    source: 'Holy Quran',
    reference: 'Surah An-Nahl 16:90',
    text: 'Indeed, God commands justice, excellence in conduct, and giving to relatives, and forbids indecency and injustice.',
    simpleMeaning: 'Fairness, caring for family, and excellence in everyday behavior form the foundation of duty.',
    themes: ['duty', 'family', 'charity', 'kindness']
  },
  {
    id: 'quran-49-13',
    tradition: 'muslim',
    source: 'Holy Quran',
    reference: 'Surah Al-Hujurat 49:13',
    text: 'We created you into nations and tribes so that you may come to know one another; the most honored is the most righteous.',
    simpleMeaning: 'Human diversity exists so we learn from and respect one another rather than look down on others.',
    themes: ['kindness', 'respect', 'truth']
  },
  {
    id: 'quran-94-5',
    tradition: 'muslim',
    source: 'Holy Quran',
    reference: 'Surah Ash-Sharh 94:5–6',
    text: 'Verily, with every hardship comes ease.',
    simpleMeaning: 'Hardship is accompanied by relief; do not lose hope during testing days.',
    themes: ['stress', 'hope', 'peace']
  },

  // CHRISTIANITY
  {
    id: 'matt-5-9',
    tradition: 'christian',
    source: 'Holy Bible',
    reference: 'Matthew 5:9',
    text: 'Blessed are the peacemakers, for they shall be called children of God.',
    simpleMeaning: 'Choosing reconciliation and calm understanding over hostility brings blessing to your home and community.',
    themes: ['peace', 'family', 'forgiveness', 'kindness']
  },
  {
    id: 'matt-7-12',
    tradition: 'christian',
    source: 'Holy Bible',
    reference: 'Matthew 7:12',
    text: 'Do to others whatever you would have them do to you.',
    simpleMeaning: 'Treat every person with the same fairness, empathy, and respect you hope to receive.',
    themes: ['kindness', 'duty', 'charity']
  },
  {
    id: 'cor-13-4',
    tradition: 'christian',
    source: 'Holy Bible',
    reference: '1 Corinthians 13:4–7',
    text: 'Love is patient and kind; it does not envy or boast, is not easily angered, and keeps no record of wrongs.',
    simpleMeaning: 'Real love shows up in daily patience, humility, and letting go of old grudges.',
    themes: ['kindness', 'forgiveness', 'anger', 'family']
  },
  {
    id: 'phil-4-6',
    tradition: 'christian',
    source: 'Holy Bible',
    reference: 'Philippians 4:6–7',
    text: 'Do not be anxious about anything, but in every situation present your requests with thanksgiving, and peace will guard your heart.',
    simpleMeaning: 'Pairing honest reflection with gratitude helps quiet anxious thoughts.',
    themes: ['stress', 'peace', 'gratitude']
  },
  {
    id: 'prov-15-1',
    tradition: 'christian',
    source: 'Holy Bible',
    reference: 'Proverbs 15:1',
    text: 'A gentle answer turns away wrath, but a harsh word stirs up anger.',
    simpleMeaning: 'Speaking softly during conflict protects relationships and lowers tension.',
    themes: ['anger', 'family', 'peace']
  },

  // BUDDHISM
  {
    id: 'dhp-1-5',
    tradition: 'buddhist',
    source: 'Dhammapada',
    reference: 'Chapter 1, Verse 5',
    text: 'Hatred is never appeased by hatred in this world; by non-hatred alone is hatred appeased. This is an eternal law.',
    simpleMeaning: 'Only compassion and letting go of resentment truly end conflict.',
    themes: ['forgiveness', 'anger', 'kindness', 'peace']
  },
  {
    id: 'dhp-10-129',
    tradition: 'buddhist',
    source: 'Dhammapada',
    reference: 'Chapter 10, Verse 129',
    text: 'All beings tremble at harm; all fear death. Comparing others with oneself, one should neither harm nor cause harm.',
    simpleMeaning: 'Every living being values safety and kindness; empathy guides gentle action.',
    themes: ['kindness', 'duty', 'charity']
  },
  {
    id: 'dhp-15-204',
    tradition: 'buddhist',
    source: 'Dhammapada',
    reference: 'Chapter 15, Verse 204',
    text: 'Health is the greatest gift, contentment is the greatest wealth, trust is the best relationship.',
    simpleMeaning: 'Caring for your body, appreciating enough, and nurturing trust matter more than endless chasing.',
    themes: ['stress', 'peace', 'wellness', 'family']
  },
  {
    id: 'dhp-17-223',
    tradition: 'buddhist',
    source: 'Dhammapada',
    reference: 'Chapter 17, Verse 223',
    text: 'Conquer anger by non-anger; conquer ill-will by goodness; conquer stinginess by generosity; conquer falsehood by truth.',
    simpleMeaning: 'Meet every negative habit with its calm, constructive opposite.',
    themes: ['anger', 'charity', 'truth', 'kindness']
  },

  // SIKHISM
  {
    id: 'ggs-1412',
    tradition: 'sikh',
    source: 'Guru Granth Sahib',
    reference: 'Ang 1412 (Shalok Mahalla 9)',
    text: 'Frighten no one, and be afraid of no one; recognize the wise person by this steadiness.',
    simpleMeaning: 'Walk through life with courage and gentleness, causing fear to no one.',
    themes: ['kindness', 'duty', 'peace', 'stress']
  },
  {
    id: 'ggs-1245',
    tradition: 'sikh',
    source: 'Guru Granth Sahib',
    reference: 'Ang 1245 (Var Sarang)',
    text: 'One who works honestly with their hands and shares a portion in service walks the true path.',
    simpleMeaning: 'Honest effort (Kirat Karo) and sharing with those in need (Vand Chhako) are daily spiritual duties.',
    themes: ['duty', 'charity', 'service', 'study']
  },
  {
    id: 'ggs-266',
    tradition: 'sikh',
    source: 'Guru Granth Sahib',
    reference: 'Ang 266 (Sukhmani Sahib)',
    text: 'True peace abides where humility, forgiveness, and selfless service reside.',
    simpleMeaning: 'Letting go of ego and serving others brings lasting steadiness.',
    themes: ['forgiveness', 'peace', 'kindness']
  },

  // JAINISM
  {
    id: 'tat-5-21',
    tradition: 'jain',
    source: 'Tattvartha Sutra',
    reference: 'Chapter 5, Sutra 21',
    text: 'Parasparopagraho Jivanam — Souls render service to one another; all life is sustained by mutual support.',
    simpleMeaning: 'Every living being is interconnected; kindness and care sustain us all.',
    themes: ['kindness', 'charity', 'duty', 'service']
  },
  {
    id: 'ach-1-4-1',
    tradition: 'jain',
    source: 'Acharanga Sutra',
    reference: 'Book 1, Lecture 4, Lesson 1',
    text: 'All breathing, existing, living creatures should not be harmed, oppressed, or treated with violence.',
    simpleMeaning: 'Non-violence in thought, word, and action is the highest standard of respect.',
    themes: ['kindness', 'anger', 'forgiveness', 'peace']
  },

  // SECULAR / SCIENCE / PSYCHOLOGY (FOR ATHEIST & NON-RELIGIOUS PATH)
  {
    id: 'psych-cbt-1',
    tradition: 'none',
    source: 'American Psychological Association (APA) — Mindfulness & CBT Research',
    reference: 'Evidence-Based Stress Regulation Summary',
    text: 'Structured slow breathing, cognitive reframing, and labeling emotions without self-judgment measurably reduce amygdala reactivity.',
    simpleMeaning: 'Naming what you feel and slowing your exhale helps your nervous system shift out of fight-or-flight.',
    themes: ['stress', 'anger', 'focus', 'peace']
  },
  {
    id: 'psych-neff-2',
    tradition: 'none',
    source: 'Self-Compassion Research (Dr. Kristin Neff, University of Texas)',
    reference: 'Journal of Research in Personality, 2007',
    text: 'Treating oneself with the same kindness offered to a friend improves emotional resilience and motivation more reliably than harsh self-criticism.',
    simpleMeaning: 'Being kind to yourself after a mistake helps you recover faster and stay consistent.',
    themes: ['forgiveness', 'growth', 'kindness', 'stress']
  },
  {
    id: 'stoic-ma-2-1',
    tradition: 'none',
    source: 'Marcus Aurelius — Meditations',
    reference: 'Book 2, Section 1',
    text: 'We are made for cooperation, like feet, like hands, like the rows of the upper and lower teeth.',
    simpleMeaning: 'Human beings flourish through cooperation, patience, and community care rather than hostility.',
    themes: ['kindness', 'duty', 'family', 'anger']
  },
  {
    id: 'stoic-epi-1',
    tradition: 'none',
    source: 'Epictetus — Enchiridion',
    reference: 'Chapter 1, Section 1',
    text: 'Some things are up to us—our choices, intentions, and responses—and some things are not up to us.',
    simpleMeaning: 'Channel your energy into your own actions and attitude instead of worrying over what you cannot control.',
    themes: ['duty', 'focus', 'stress', 'study']
  },
  {
    id: 'psych-prosocial-3',
    tradition: 'none',
    source: 'Harvard Grant Study & Prosocial Well-Being Research',
    reference: 'Longitudinal Human Development Findings',
    text: 'Warm, trustworthy relationships and daily acts of generosity predict long-term life satisfaction more strongly than wealth or status.',
    simpleMeaning: 'Investing time in loved ones and small acts of generosity builds lasting well-being.',
    themes: ['charity', 'family', 'kindness', 'service']
  }
];

export function findRelevantVerses(
  tradition: TraditionKey,
  query: string,
  limit = 6
): VerifiedVerse[] {
  const q = query.toLowerCase();
  const keywords = q
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 2);

  // For 'other', search across all spiritual traditions; for 'none', strictly secular/science
  const pool =
    tradition === 'none'
      ? VERIFIED_SCRIPTURES.filter((v) => v.tradition === 'none')
      : tradition === 'other'
      ? VERIFIED_SCRIPTURES.filter((v) => v.tradition !== 'none')
      : VERIFIED_SCRIPTURES.filter((v) => v.tradition === tradition);

  const scored = pool.map((v) => {
    let score = 0;
    const haystack = `${v.source} ${v.reference} ${v.text} ${v.simpleMeaning} ${v.themes.join(' ')}`.toLowerCase();
    for (const kw of keywords) {
      if (v.themes.includes(kw)) score += 4;
      if (haystack.includes(kw)) score += 2;
    }
    return { verse: v, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.verse);
}
