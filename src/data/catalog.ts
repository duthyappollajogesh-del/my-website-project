import type { GuideOption, ReligionId, WallpaperCatalogItem } from '../types/app';

export const BUILT_IN_GUIDES: GuideOption[] = [
  {
    id: 'krishna',
    name: 'Krishna Wisdom Guide',
    tradition: 'hindu',
    traditionLabel: 'Hinduism',
    regionTag: 'Pan-Indian · Bhagavad Gita',
    voiceName: 'Kore',
    description: 'Reflective guidance drawn from the Bhagavad Gita on calm duty, clarity, and compassion.',
    symbolType: 'flute',
    imageDataUrl: '/src/assets/images/wallpaper_krishna_1797426406639.jpg',
  },
  {
    id: 'shiva',
    name: 'Lord Shiva Stillness Guide',
    tradition: 'hindu',
    traditionLabel: 'Hinduism',
    regionTag: 'Himalayan Meditation · Equanimity',
    voiceName: 'Charon',
    description: 'Deep Himalayan stillness, detachment from worry, and steady compassion for all beings.',
    symbolType: 'om',
    imageDataUrl: '/src/assets/images/wallpaper_shiva_himalaya_1797426407060.jpg',
  },
  {
    id: 'ganapathi',
    name: 'Ganapathi Wisdom Guide',
    tradition: 'hindu',
    traditionLabel: 'Hinduism',
    regionTag: 'Maharashtra & South India · Clarity',
    voiceName: 'Charon',
    description: 'Grounded teachings on removing inner obstacles, patience, and thoughtful new beginnings.',
    symbolType: 'om',
    imageDataUrl: '/src/assets/images/wallpaper_ganapathi_1797426404915.jpg',
  },
  {
    id: 'ayyappa',
    name: 'Ayyappa Dharma Guide',
    tradition: 'hindu',
    traditionLabel: 'Hinduism',
    regionTag: 'Kerala & Sabarimala · Discipline',
    voiceName: 'Fenrir',
    description: 'Inspired by Ayyappa traditions of self-discipline, equality, humility, and steady daily conduct.',
    symbolType: 'lotus',
    imageDataUrl: '/src/assets/images/guide_ayyappa_portrait_1797432687360.jpg',
  },
  {
    id: 'sai-baba',
    name: 'Shirdi Sai Patience Guide',
    tradition: 'hindu',
    traditionLabel: 'Hindu / Interfaith',
    regionTag: 'Shirdi · Shraddha & Saburi',
    voiceName: 'Charon',
    description: 'Focused on faith with patience (Shraddha & Saburi), feeding the hungry, and harmony across faiths.',
    symbolType: 'lotus',
    imageDataUrl: '/src/assets/images/guide_saibaba_portrait_1797432685931.jpg',
  },
  {
    id: 'mallanna',
    name: 'Mallanna (Khandoba) Folk Guide',
    tradition: 'hindu',
    traditionLabel: 'Hinduism',
    regionTag: 'Telangana & Deccan · Regional',
    voiceName: 'Fenrir',
    description: 'Honoring Deccan & Telangana regional devotion to Komuravelli Mallanna—courage, fairness, and protection of community.',
    symbolType: 'om',
    imageDataUrl: '/src/assets/images/wallpaper_shiva_himalaya_1797426407060.jpg',
  },
  {
    id: 'maisamma',
    name: 'Maisamma Motherly Care Guide',
    tradition: 'hindu',
    traditionLabel: 'Hinduism',
    regionTag: 'Telangana & Deccan · Gramadevata',
    voiceName: 'Kore',
    description: 'Honoring regional Gramadevata traditions—gratitude for nature, health, family harmony, and mutual care.',
    symbolType: 'lotus',
    imageDataUrl: '/src/assets/images/wallpaper_ganapathi_1797426404915.jpg',
  },
  {
    id: 'venkateswara',
    name: 'Sri Venkateswara Grace Guide',
    tradition: 'hindu',
    traditionLabel: 'Hinduism',
    regionTag: 'Tirupati & Andhra · Bhakti',
    voiceName: 'Zephyr',
    description: 'Calm guidance grounded in Vaishnava scriptures, humility, and daily service.',
    symbolType: 'lotus',
    imageDataUrl: '/src/assets/images/wallpaper_venkateswara_1797426407025.jpg',
  },
  {
    id: 'hanuman',
    name: 'Hanuman Strength & Seva Guide',
    tradition: 'hindu',
    traditionLabel: 'Hinduism',
    regionTag: 'Pan-Indian · Courage & Service',
    voiceName: 'Fenrir',
    description: 'Practical encouragement for overcoming fear, staying humble, and serving others with steady devotion.',
    symbolType: 'om',
    imageDataUrl: '/src/assets/images/guide_hanuman_portrait_1797432686154.jpg',
  },
  {
    id: 'islam-calligraphy',
    name: 'Quranic & Prophetic Wisdom Guide',
    tradition: 'muslim',
    traditionLabel: 'Islam',
    regionTag: 'Calligraphy & Text/Voice Only',
    voiceName: 'Charon',
    description: 'Respectful voice and calligraphy guide quoting verified Quranic verses on patience, mercy, and justice. No pictorial avatars.',
    noPortraitAllowed: true,
    symbolType: 'calligraphy',
  },
  {
    id: 'jesus-gospel',
    name: 'Gospel & Compassion Guide',
    tradition: 'christian',
    traditionLabel: 'Christianity',
    regionTag: 'Sermon on the Mount · Peace',
    voiceName: 'Zephyr',
    description: 'Gentle reflection inspired by Gospel teachings on forgiveness, peacemaking, and loving one’s neighbor.',
    symbolType: 'cross',
    imageDataUrl: '/src/assets/images/guide_gospel_sanctuary_1797432687561.jpg',
  },
  {
    id: 'buddha-dhamma',
    name: 'Buddha Mindfulness & Dhamma Guide',
    tradition: 'buddhist',
    traditionLabel: 'Buddhism',
    regionTag: 'Dhammapada · Loving-Kindness',
    voiceName: 'Kore',
    description: 'Mindful, non-attached guidance drawn from the Dhammapada and Metta compassion practices.',
    symbolType: 'dharma',
    imageDataUrl: '/src/assets/images/wallpaper_buddha_1797426407443.jpg',
  },
  {
    id: 'sikh-gurbani',
    name: 'Gurbani Seva & Humility Guide',
    tradition: 'sikh',
    traditionLabel: 'Sikhism',
    regionTag: 'Ik Onkar · Kirat & Vand Chhako',
    voiceName: 'Charon',
    description: 'Inspired by Guru Granth Sahib principles of honest work, sharing with others, and fearlessness.',
    noPortraitAllowed: true,
    symbolType: 'ik_onkar',
  },
  {
    id: 'jain-ahimsa',
    name: 'Mahavira Ahimsa & Clarity Guide',
    tradition: 'jain',
    traditionLabel: 'Jainism',
    regionTag: 'Non-Violence · Mutual Support',
    voiceName: 'Kore',
    description: 'Quiet wisdom centered on non-harm in thought and speech, forgiveness, and interconnected life.',
    symbolType: 'ahimsa',
    imageDataUrl: '/src/assets/images/guide_mahavira_portrait_1797432686109.jpg',
  },
  {
    id: 'secular-science',
    name: 'Reason, Science & Psychology Guide',
    tradition: 'none',
    traditionLabel: 'Atheist / Non-Religious',
    regionTag: 'CBT · Stoic Philosophy · Evidence',
    voiceName: 'Puck',
    description: 'Evidence-based psychological strategies, Stoic ethics, science, and cognitive tools for stress, focus, and values.',
    symbolType: 'compass',
  },
];

export interface JointPoint {
  x: number;
  y: number;
}

export interface PoseJoints {
  head: JointPoint;
  neck: JointPoint;
  shoulderL: JointPoint;
  shoulderR: JointPoint;
  elbowL: JointPoint;
  elbowR: JointPoint;
  handL: JointPoint;
  handR: JointPoint;
  hip: JointPoint;
  kneeL: JointPoint;
  kneeR: JointPoint;
  footL: JointPoint;
  footR: JointPoint;
}

export interface PoseKeyframe {
  phaseLabel: string;
  breathCue: string;
  instruction: string;
  joints: PoseJoints;
}

export interface YogaAsanaItem {
  id: string;
  name: string;
  sanskritName: string;
  category: 'Standing' | 'Seated & Meditation' | 'Floor & Backbend' | 'Flow';
  duration: string;
  difficulty: 'Gentle' | 'Moderate';
  keywords: string[];
  poseKey: string;
  benefits: string[];
  steps: string[];
  mistakes: string[];
  avoidIf: string;
  keyframes: PoseKeyframe[];
}

export const YOGA_ASANAS: YogaAsanaItem[] = [
  {
    id: 'tadasana',
    name: 'Mountain Pose',
    sanskritName: 'Tadasana',
    category: 'Standing',
    duration: '1–2 min',
    difficulty: 'Gentle',
    keywords: ['posture', 'standing', 'grounding', 'spine', 'focus', 'beginner'],
    poseKey: 'mountain',
    benefits: ['Improves upright posture', 'Grounds breathing', 'Relieves mild neck stiffness'],
    steps: [
      'Stand with feet hip-width apart and weight balanced evenly across heels and toes.',
      'Soften knees slightly, lengthen spine upward, and raise arms smoothly overhead on an inhale.',
      'Hold steady for 4–6 calm breaths, then lower arms gently at your sides on an exhale.',
    ],
    mistakes: ['Locking knees tightly', 'Hunching shoulders toward ears', 'Holding breath'],
    avoidIf: 'Practice seated on a sturdy chair if experiencing dizziness or vertigo.',
    keyframes: [
      {
        phaseLabel: 'Ready Stance',
        breathCue: 'Inhale gently',
        instruction: 'Stand evenly on both feet with relaxed arms at your sides.',
        joints: {
          head: { x: 200, y: 46 }, neck: { x: 200, y: 66 },
          shoulderL: { x: 182, y: 74 }, shoulderR: { x: 218, y: 74 },
          elbowL: { x: 174, y: 106 }, elbowR: { x: 226, y: 106 },
          handL: { x: 170, y: 136 }, handR: { x: 230, y: 136 },
          hip: { x: 200, y: 134 },
          kneeL: { x: 190, y: 176 }, kneeR: { x: 210, y: 176 },
          footL: { x: 186, y: 220 }, footR: { x: 214, y: 220 },
        },
      },
      {
        phaseLabel: 'Sweep Overhead',
        breathCue: 'Deep Inhale',
        instruction: 'Lift both arms outward and upward alongside your ears.',
        joints: {
          head: { x: 200, y: 46 }, neck: { x: 200, y: 66 },
          shoulderL: { x: 182, y: 74 }, shoulderR: { x: 218, y: 74 },
          elbowL: { x: 162, y: 54 }, elbowR: { x: 238, y: 54 },
          handL: { x: 174, y: 30 }, handR: { x: 226, y: 30 },
          hip: { x: 200, y: 134 },
          kneeL: { x: 190, y: 176 }, kneeR: { x: 210, y: 176 },
          footL: { x: 186, y: 220 }, footR: { x: 214, y: 220 },
        },
      },
      {
        phaseLabel: 'Full Mountain Hold',
        breathCue: 'Slow Hold',
        instruction: 'Lengthen crown upward, relax shoulders down, breathe steadily.',
        joints: {
          head: { x: 200, y: 44 }, neck: { x: 200, y: 64 },
          shoulderL: { x: 184, y: 72 }, shoulderR: { x: 216, y: 72 },
          elbowL: { x: 182, y: 46 }, elbowR: { x: 218, y: 46 },
          handL: { x: 190, y: 26 }, handR: { x: 210, y: 26 },
          hip: { x: 200, y: 133 },
          kneeL: { x: 190, y: 176 }, kneeR: { x: 210, y: 176 },
          footL: { x: 186, y: 220 }, footR: { x: 214, y: 220 },
        },
      },
      {
        phaseLabel: 'Calm Release',
        breathCue: 'Slow Exhale',
        instruction: 'Lower palms smoothly back beside thighs and soften posture.',
        joints: {
          head: { x: 200, y: 46 }, neck: { x: 200, y: 66 },
          shoulderL: { x: 182, y: 74 }, shoulderR: { x: 218, y: 74 },
          elbowL: { x: 174, y: 106 }, elbowR: { x: 226, y: 106 },
          handL: { x: 170, y: 136 }, handR: { x: 230, y: 136 },
          hip: { x: 200, y: 134 },
          kneeL: { x: 190, y: 176 }, kneeR: { x: 210, y: 176 },
          footL: { x: 186, y: 220 }, footR: { x: 214, y: 220 },
        },
      },
    ],
  },
  {
    id: 'vrikshasana',
    name: 'Tree Pose',
    sanskritName: 'Vrikshasana',
    category: 'Standing',
    duration: '30–60 sec per side',
    difficulty: 'Gentle',
    keywords: ['balance', 'focus', 'stability', 'legs', 'concentration'],
    poseKey: 'tree',
    benefits: ['Builds ankle and core stability', 'Trains single-point mental focus', 'Improves balance'],
    steps: [
      'Shift weight gently onto your left foot and fix eyes on a calm point ahead.',
      'Place right foot on left inner calf or ankle (never directly on the knee joint).',
      'Bring palms to heart center or lift overhead like branches while breathing steadily.',
    ],
    mistakes: ['Pressing lifted foot against the knee joint', 'Dropping standing hip sideways'],
    avoidIf: 'Use a wall for balance support or skip if experiencing acute ankle pain.',
    keyframes: [
      {
        phaseLabel: 'Ground Left Foot',
        breathCue: 'Inhale',
        instruction: 'Root left foot firmly into the mat and bring palms to chest.',
        joints: {
          head: { x: 200, y: 46 }, neck: { x: 200, y: 66 },
          shoulderL: { x: 182, y: 74 }, shoulderR: { x: 218, y: 74 },
          elbowL: { x: 172, y: 96 }, elbowR: { x: 228, y: 96 },
          handL: { x: 196, y: 90 }, handR: { x: 204, y: 90 },
          hip: { x: 200, y: 134 },
          kneeL: { x: 192, y: 176 }, kneeR: { x: 210, y: 176 },
          footL: { x: 192, y: 220 }, footR: { x: 212, y: 220 },
        },
      },
      {
        phaseLabel: 'Place Lifted Foot',
        breathCue: 'Steady Breath',
        instruction: 'Turn right knee outward and rest foot below the knee on inner calf.',
        joints: {
          head: { x: 198, y: 46 }, neck: { x: 198, y: 66 },
          shoulderL: { x: 180, y: 74 }, shoulderR: { x: 216, y: 74 },
          elbowL: { x: 170, y: 96 }, elbowR: { x: 226, y: 96 },
          handL: { x: 195, y: 90 }, handR: { x: 203, y: 90 },
          hip: { x: 198, y: 134 },
          kneeL: { x: 194, y: 176 }, kneeR: { x: 234, y: 158 },
          footL: { x: 194, y: 220 }, footR: { x: 198, y: 184 },
        },
      },
      {
        phaseLabel: 'Branch Overhead Hold',
        breathCue: 'Hold 4–6 Breaths',
        instruction: 'Raise palms overhead calmly, keeping gaze steady and torso upright.',
        joints: {
          head: { x: 198, y: 46 }, neck: { x: 198, y: 66 },
          shoulderL: { x: 180, y: 74 }, shoulderR: { x: 216, y: 74 },
          elbowL: { x: 176, y: 48 }, elbowR: { x: 220, y: 48 },
          handL: { x: 194, y: 28 }, handR: { x: 202, y: 28 },
          hip: { x: 198, y: 134 },
          kneeL: { x: 194, y: 176 }, kneeR: { x: 236, y: 154 },
          footL: { x: 194, y: 220 }, footR: { x: 198, y: 180 },
        },
      },
      {
        phaseLabel: 'Step Down Softly',
        breathCue: 'Exhale',
        instruction: 'Lower arms and place foot softly back onto the mat.',
        joints: {
          head: { x: 200, y: 46 }, neck: { x: 200, y: 66 },
          shoulderL: { x: 182, y: 74 }, shoulderR: { x: 218, y: 74 },
          elbowL: { x: 174, y: 106 }, elbowR: { x: 226, y: 106 },
          handL: { x: 170, y: 136 }, handR: { x: 230, y: 136 },
          hip: { x: 200, y: 134 },
          kneeL: { x: 192, y: 176 }, kneeR: { x: 210, y: 176 },
          footL: { x: 190, y: 220 }, footR: { x: 212, y: 220 },
        },
      },
    ],
  },
  {
    id: 'balasana',
    name: "Child's Pose",
    sanskritName: 'Balasana',
    category: 'Floor & Backbend',
    duration: '1–3 min',
    difficulty: 'Gentle',
    keywords: ['rest', 'stress', 'lower back', 'sleep', 'relax', 'anxiety', 'hips'],
    poseKey: 'child',
    benefits: ['Calms nervous tension', 'Gently releases lower back and hips', 'Encourages slow exhales'],
    steps: [
      'Kneel comfortably with big toes near each other and knees wide.',
      'Exhale as you fold torso forward over thighs, stretching arms gently ahead.',
      'Rest forehead on the mat or a pillow and breathe slowly into your back.',
    ],
    mistakes: ['Forcing hips down when knees feel tight', 'Tensing the neck'],
    avoidIf: 'Use cushions under hips or avoid deep knee flexion if you have acute knee injury or late pregnancy.',
    keyframes: [
      {
        phaseLabel: 'Kneeling Upright',
        breathCue: 'Inhale',
        instruction: 'Sit tall over your heels with hands resting lightly on thighs.',
        joints: {
          head: { x: 254, y: 106 }, neck: { x: 254, y: 124 },
          shoulderL: { x: 248, y: 132 }, shoulderR: { x: 260, y: 132 },
          elbowL: { x: 232, y: 158 }, elbowR: { x: 244, y: 158 },
          handL: { x: 208, y: 184 }, handR: { x: 216, y: 184 },
          hip: { x: 254, y: 184 },
          kneeL: { x: 198, y: 216 }, kneeR: { x: 206, y: 216 },
          footL: { x: 268, y: 220 }, footR: { x: 274, y: 220 },
        },
      },
      {
        phaseLabel: 'Fold Forward',
        breathCue: 'Slow Exhale',
        instruction: 'Hinge gently forward from hips, sliding palms along the mat.',
        joints: {
          head: { x: 194, y: 154 }, neck: { x: 206, y: 162 },
          shoulderL: { x: 210, y: 164 }, shoulderR: { x: 218, y: 166 },
          elbowL: { x: 170, y: 194 }, elbowR: { x: 178, y: 194 },
          handL: { x: 136, y: 216 }, handR: { x: 146, y: 216 },
          hip: { x: 260, y: 186 },
          kneeL: { x: 202, y: 216 }, kneeR: { x: 210, y: 216 },
          footL: { x: 278, y: 220 }, footR: { x: 284, y: 220 },
        },
      },
      {
        phaseLabel: 'Restful Balasana',
        breathCue: 'Deep Belly Breath',
        instruction: 'Rest forehead gently on the mat, soften shoulders and lower back.',
        joints: {
          head: { x: 144, y: 202 }, neck: { x: 162, y: 196 },
          shoulderL: { x: 168, y: 194 }, shoulderR: { x: 174, y: 196 },
          elbowL: { x: 124, y: 214 }, elbowR: { x: 132, y: 214 },
          handL: { x: 88, y: 218 }, handR: { x: 96, y: 218 },
          hip: { x: 262, y: 190 },
          kneeL: { x: 200, y: 216 }, kneeR: { x: 210, y: 216 },
          footL: { x: 282, y: 220 }, footR: { x: 288, y: 220 },
        },
      },
      {
        phaseLabel: 'Rise Slowly',
        breathCue: 'Inhale Up',
        instruction: 'Walk palms back slowly toward knees to return upright.',
        joints: {
          head: { x: 244, y: 112 }, neck: { x: 248, y: 130 },
          shoulderL: { x: 244, y: 138 }, shoulderR: { x: 254, y: 138 },
          elbowL: { x: 226, y: 164 }, elbowR: { x: 236, y: 164 },
          handL: { x: 206, y: 190 }, handR: { x: 214, y: 190 },
          hip: { x: 256, y: 184 },
          kneeL: { x: 198, y: 216 }, kneeR: { x: 206, y: 216 },
          footL: { x: 270, y: 220 }, footR: { x: 276, y: 220 },
        },
      },
    ],
  },
  {
    id: 'sukhasana',
    name: 'Easy Seated Meditation & Pranayama',
    sanskritName: 'Sukhasana',
    category: 'Seated & Meditation',
    duration: '3–10 min',
    difficulty: 'Gentle',
    keywords: ['meditation', 'breathing', 'pranayama', 'calm', 'sitting', 'mindfulness', 'sleep'],
    poseKey: 'lotus',
    benefits: ['Supports calm seated meditation', 'Relaxes shoulders and jaw', 'Steadies breath rhythm'],
    steps: [
      'Sit cross-legged on a folded cushion so hips rest slightly higher than knees.',
      'Lengthen spine softly and rest hands in chin mudra or palms down on knees.',
      'Practice paced 4-2-6 breathing: inhale gently, brief soft pause, long relaxed exhale.',
    ],
    mistakes: ['Slouching lower back without cushion support', 'Tensing shoulders or jaw'],
    avoidIf: 'Sit comfortably upright on a chair with feet flat if knee discomfort appears.',
    keyframes: [
      {
        phaseLabel: 'Settle Cushion Seat',
        breathCue: 'Relax Posture',
        instruction: 'Cross ankles comfortably and lengthen spine upward.',
        joints: {
          head: { x: 200, y: 68 }, neck: { x: 200, y: 88 },
          shoulderL: { x: 178, y: 98 }, shoulderR: { x: 222, y: 98 },
          elbowL: { x: 164, y: 134 }, elbowR: { x: 236, y: 134 },
          handL: { x: 152, y: 166 }, handR: { x: 248, y: 166 },
          hip: { x: 200, y: 168 },
          kneeL: { x: 146, y: 198 }, kneeR: { x: 254, y: 198 },
          footL: { x: 214, y: 216 }, footR: { x: 186, y: 216 },
        },
      },
      {
        phaseLabel: 'Inhale Lift (4s)',
        breathCue: 'Inhale Slowly',
        instruction: 'Draw breath into ribs, feeling spine gently brighten upward.',
        joints: {
          head: { x: 200, y: 64 }, neck: { x: 200, y: 84 },
          shoulderL: { x: 176, y: 94 }, shoulderR: { x: 224, y: 94 },
          elbowL: { x: 162, y: 132 }, elbowR: { x: 238, y: 132 },
          handL: { x: 150, y: 172 }, handR: { x: 250, y: 172 },
          hip: { x: 200, y: 168 },
          kneeL: { x: 146, y: 198 }, kneeR: { x: 254, y: 198 },
          footL: { x: 214, y: 216 }, footR: { x: 186, y: 216 },
        },
      },
      {
        phaseLabel: 'Heart Center Hold',
        breathCue: 'Gentle Pause',
        instruction: 'Rest awareness lightly at chest center without strain.',
        joints: {
          head: { x: 200, y: 65 }, neck: { x: 200, y: 85 },
          shoulderL: { x: 178, y: 96 }, shoulderR: { x: 222, y: 96 },
          elbowL: { x: 164, y: 124 }, elbowR: { x: 236, y: 124 },
          handL: { x: 194, y: 118 }, handR: { x: 206, y: 118 },
          hip: { x: 200, y: 168 },
          kneeL: { x: 146, y: 198 }, kneeR: { x: 254, y: 198 },
          footL: { x: 214, y: 216 }, footR: { x: 186, y: 216 },
        },
      },
      {
        phaseLabel: 'Soft Exhale (6s)',
        breathCue: 'Exhale Completely',
        instruction: 'Lower hands to knees and soften jaw, shoulders, and brow.',
        joints: {
          head: { x: 200, y: 69 }, neck: { x: 200, y: 89 },
          shoulderL: { x: 179, y: 99 }, shoulderR: { x: 221, y: 99 },
          elbowL: { x: 164, y: 134 }, elbowR: { x: 236, y: 134 },
          handL: { x: 152, y: 174 }, handR: { x: 248, y: 174 },
          hip: { x: 200, y: 168 },
          kneeL: { x: 146, y: 198 }, kneeR: { x: 254, y: 198 },
          footL: { x: 214, y: 216 }, footR: { x: 186, y: 216 },
        },
      },
    ],
  },
  {
    id: 'catcow',
    name: 'Cat-Cow Spine Flow',
    sanskritName: 'Marjaryasana–Bitilasana',
    category: 'Flow',
    duration: '1–2 min',
    difficulty: 'Gentle',
    keywords: ['back pain', 'spine', 'neck', 'mobility', 'morning', 'warm up'],
    poseKey: 'catcow',
    benefits: ['Warms spinal joints gently', 'Synchronizes breath with motion', 'Relieves desk stiffness'],
    steps: [
      'Start on hands and knees with wrists under shoulders and knees under hips.',
      'Inhale into Cow: softly dip belly and lift chest and chin forward.',
      'Exhale into Cat: press palms smoothly to round spine toward the ceiling and tuck chin.',
    ],
    mistakes: ['Locking elbows rigidly', 'Moving too quickly without breath coordination'],
    avoidIf: 'Place a folded blanket under knees or pad wrists if joints feel tender.',
    keyframes: [
      {
        phaseLabel: 'Neutral Tabletop',
        breathCue: 'Balanced Breath',
        instruction: 'Align wrists beneath shoulders and knees beneath hips.',
        joints: {
          head: { x: 130, y: 122 }, neck: { x: 148, y: 130 },
          shoulderL: { x: 160, y: 134 }, shoulderR: { x: 164, y: 134 },
          elbowL: { x: 158, y: 176 }, elbowR: { x: 166, y: 176 },
          handL: { x: 158, y: 218 }, handR: { x: 166, y: 218 },
          hip: { x: 244, y: 136 },
          kneeL: { x: 242, y: 216 }, kneeR: { x: 250, y: 216 },
          footL: { x: 282, y: 220 }, footR: { x: 288, y: 220 },
        },
      },
      {
        phaseLabel: 'Cow Arch (Bitilasana)',
        breathCue: 'Inhale Softly',
        instruction: 'Draw chest forward and gently lift chin while softening belly.',
        joints: {
          head: { x: 126, y: 108 }, neck: { x: 146, y: 124 },
          shoulderL: { x: 160, y: 138 }, shoulderR: { x: 164, y: 138 },
          elbowL: { x: 158, y: 178 }, elbowR: { x: 166, y: 178 },
          handL: { x: 158, y: 218 }, handR: { x: 166, y: 218 },
          hip: { x: 244, y: 132 },
          kneeL: { x: 242, y: 216 }, kneeR: { x: 250, y: 216 },
          footL: { x: 282, y: 220 }, footR: { x: 288, y: 220 },
        },
      },
      {
        phaseLabel: 'Cat Curve (Marjaryasana)',
        breathCue: 'Exhale Round',
        instruction: 'Gently dome upper back skyward and release neck downward.',
        joints: {
          head: { x: 144, y: 148 }, neck: { x: 156, y: 130 },
          shoulderL: { x: 166, y: 120 }, shoulderR: { x: 170, y: 120 },
          elbowL: { x: 158, y: 170 }, elbowR: { x: 166, y: 170 },
          handL: { x: 158, y: 218 }, handR: { x: 166, y: 218 },
          hip: { x: 242, y: 138 },
          kneeL: { x: 242, y: 216 }, kneeR: { x: 250, y: 216 },
          footL: { x: 282, y: 220 }, footR: { x: 288, y: 220 },
        },
      },
      {
        phaseLabel: 'Return Neutral',
        breathCue: 'Calm Inhale',
        instruction: 'Return smoothly to a flat, relaxed tabletop spine.',
        joints: {
          head: { x: 130, y: 122 }, neck: { x: 148, y: 130 },
          shoulderL: { x: 160, y: 134 }, shoulderR: { x: 164, y: 134 },
          elbowL: { x: 158, y: 176 }, elbowR: { x: 166, y: 176 },
          handL: { x: 158, y: 218 }, handR: { x: 166, y: 218 },
          hip: { x: 244, y: 136 },
          kneeL: { x: 242, y: 216 }, kneeR: { x: 250, y: 216 },
          footL: { x: 282, y: 220 }, footR: { x: 288, y: 220 },
        },
      },
    ],
  },
  {
    id: 'bhujangasana',
    name: 'Cobra Pose',
    sanskritName: 'Bhujangasana',
    category: 'Floor & Backbend',
    duration: '20–40 sec',
    difficulty: 'Gentle',
    keywords: ['cobra', 'backbend', 'chest opener', 'posture', 'spine', 'back'],
    poseKey: 'cobra',
    benefits: ['Gently opens chest and shoulders', 'Strengthens upper back muscles', 'Counters forward slouching'],
    steps: [
      'Lie face down with palms beside ribs and elbows tucked close to your body.',
      'Press tops of feet lightly into the mat and inhale to lift chest gently without straining lower back.',
      'Keep elbows softly bent and neck long, then lower smoothly on an exhale.',
    ],
    mistakes: ['Locking elbows and crunching lower back', 'Shrugging shoulders up toward ears'],
    avoidIf: 'Avoid deep backbends during pregnancy or acute lower-back disc pain; consult a doctor.',
    keyframes: [
      {
        phaseLabel: 'Prone Prep',
        breathCue: 'Calm Breath',
        instruction: 'Lie flat on the mat with palms resting under shoulders.',
        joints: {
          head: { x: 108, y: 204 }, neck: { x: 126, y: 208 },
          shoulderL: { x: 138, y: 208 }, shoulderR: { x: 142, y: 208 },
          elbowL: { x: 158, y: 194 }, elbowR: { x: 162, y: 194 },
          handL: { x: 140, y: 218 }, handR: { x: 146, y: 218 },
          hip: { x: 214, y: 212 },
          kneeL: { x: 266, y: 216 }, kneeR: { x: 270, y: 216 },
          footL: { x: 318, y: 218 }, footR: { x: 322, y: 218 },
        },
      },
      {
        phaseLabel: 'Baby Cobra Lift',
        breathCue: 'Inhale Lift',
        instruction: 'Use back muscles first to lift chest smoothly off the mat.',
        joints: {
          head: { x: 112, y: 156 }, neck: { x: 126, y: 172 },
          shoulderL: { x: 136, y: 178 }, shoulderR: { x: 142, y: 178 },
          elbowL: { x: 154, y: 196 }, elbowR: { x: 160, y: 196 },
          handL: { x: 142, y: 218 }, handR: { x: 148, y: 218 },
          hip: { x: 214, y: 212 },
          kneeL: { x: 266, y: 216 }, kneeR: { x: 270, y: 216 },
          footL: { x: 318, y: 218 }, footR: { x: 322, y: 218 },
        },
      },
      {
        phaseLabel: 'Full Cobra Hold',
        breathCue: 'Steady Breath',
        instruction: 'Open collarbones softly, keep elbows hugged in, gaze forward.',
        joints: {
          head: { x: 124, y: 126 }, neck: { x: 134, y: 146 },
          shoulderL: { x: 142, y: 154 }, shoulderR: { x: 148, y: 154 },
          elbowL: { x: 146, y: 186 }, elbowR: { x: 152, y: 186 },
          handL: { x: 142, y: 218 }, handR: { x: 148, y: 218 },
          hip: { x: 214, y: 210 },
          kneeL: { x: 266, y: 216 }, kneeR: { x: 270, y: 216 },
          footL: { x: 318, y: 218 }, footR: { x: 322, y: 218 },
        },
      },
      {
        phaseLabel: 'Lower Smoothly',
        breathCue: 'Slow Exhale',
        instruction: 'Release chest slowly down onto the mat and rest cheek.',
        joints: {
          head: { x: 108, y: 204 }, neck: { x: 126, y: 208 },
          shoulderL: { x: 138, y: 208 }, shoulderR: { x: 142, y: 208 },
          elbowL: { x: 158, y: 194 }, elbowR: { x: 162, y: 194 },
          handL: { x: 140, y: 218 }, handR: { x: 146, y: 218 },
          hip: { x: 214, y: 212 },
          kneeL: { x: 266, y: 216 }, kneeR: { x: 270, y: 216 },
          footL: { x: 318, y: 218 }, footR: { x: 322, y: 218 },
        },
      },
    ],
  },
  {
    id: 'adhomukha',
    name: 'Downward-Facing Dog',
    sanskritName: 'Adho Mukha Svanasana',
    category: 'Flow',
    duration: '30–60 sec',
    difficulty: 'Moderate',
    keywords: ['downward dog', 'hamstrings', 'stretch', 'shoulders', 'energy', 'full body'],
    poseKey: 'downdog',
    benefits: ['Lengthens calves, hamstrings, and spine', 'Builds gentle shoulder stability', 'Refreshes energy'],
    steps: [
      'Begin on hands and knees, tuck toes under, and spread fingers wide.',
      'Exhale to lift hips upward and back, bending knees slightly to lengthen your spine.',
      'Hold steady for 4–5 breaths, then lower knees softly back to tabletop.',
    ],
    mistakes: ['Rounding upper back to force heels onto the floor', 'Collapsing weight into wrists'],
    avoidIf: 'Skip or modify with hands on a wall if you have carpal tunnel pain, high eye pressure, or dizziness.',
    keyframes: [
      {
        phaseLabel: 'Tabletop Base',
        breathCue: 'Inhale Prep',
        instruction: 'Spread fingers evenly and tuck toes beneath ankles.',
        joints: {
          head: { x: 128, y: 124 }, neck: { x: 146, y: 132 },
          shoulderL: { x: 158, y: 136 }, shoulderR: { x: 162, y: 136 },
          elbowL: { x: 154, y: 176 }, elbowR: { x: 160, y: 176 },
          handL: { x: 148, y: 218 }, handR: { x: 154, y: 218 },
          hip: { x: 242, y: 138 },
          kneeL: { x: 242, y: 216 }, kneeR: { x: 248, y: 216 },
          footL: { x: 280, y: 220 }, footR: { x: 286, y: 220 },
        },
      },
      {
        phaseLabel: 'Lift Hips Up',
        breathCue: 'Exhale Lift',
        instruction: 'Press mat forward with palms and raise tailbone skyward.',
        joints: {
          head: { x: 170, y: 138 }, neck: { x: 180, y: 124 },
          shoulderL: { x: 174, y: 136 }, shoulderR: { x: 178, y: 136 },
          elbowL: { x: 152, y: 176 }, elbowR: { x: 158, y: 176 },
          handL: { x: 130, y: 218 }, handR: { x: 136, y: 218 },
          hip: { x: 220, y: 92 },
          kneeL: { x: 244, y: 160 }, kneeR: { x: 250, y: 160 },
          footL: { x: 278, y: 218 }, footR: { x: 284, y: 218 },
        },
      },
      {
        phaseLabel: 'Inverted V Hold',
        breathCue: 'Hold 4–5 Breaths',
        instruction: 'Soften heels toward floor while lengthening spine and relaxing neck.',
        joints: {
          head: { x: 168, y: 146 }, neck: { x: 178, y: 130 },
          shoulderL: { x: 172, y: 140 }, shoulderR: { x: 176, y: 140 },
          elbowL: { x: 148, y: 178 }, elbowR: { x: 154, y: 178 },
          handL: { x: 124, y: 218 }, handR: { x: 130, y: 218 },
          hip: { x: 224, y: 82 },
          kneeL: { x: 256, y: 150 }, kneeR: { x: 262, y: 150 },
          footL: { x: 284, y: 220 }, footR: { x: 290, y: 220 },
        },
      },
      {
        phaseLabel: 'Kneel Down Softly',
        breathCue: 'Exhale Release',
        instruction: 'Bend both knees and float gently back down to the mat.',
        joints: {
          head: { x: 128, y: 124 }, neck: { x: 146, y: 132 },
          shoulderL: { x: 158, y: 136 }, shoulderR: { x: 162, y: 136 },
          elbowL: { x: 154, y: 176 }, elbowR: { x: 160, y: 176 },
          handL: { x: 148, y: 218 }, handR: { x: 154, y: 218 },
          hip: { x: 242, y: 138 },
          kneeL: { x: 242, y: 216 }, kneeR: { x: 248, y: 216 },
          footL: { x: 280, y: 220 }, footR: { x: 286, y: 220 },
        },
      },
    ],
  },
  {
    id: 'virabhadrasana-1',
    name: 'Warrior I Pose',
    sanskritName: 'Virabhadrasana I',
    category: 'Standing',
    duration: '30–45 sec per side',
    difficulty: 'Moderate',
    keywords: ['warrior', 'strength', 'legs', 'confidence', 'hips', 'standing'],
    poseKey: 'warrior1',
    benefits: ['Strengthens thighs and ankles', 'Opens front hip and chest', 'Builds grounded steadiness'],
    steps: [
      'Step left foot forward and right foot back at a comfortable 45-degree angle.',
      'Bend front knee softly so it stacks over the ankle without passing the toes.',
      'Inhale arms overhead calmly, hold 4 breaths, then step feet back together.',
    ],
    mistakes: ['Letting front knee collapse inward past ankle', 'Arching lower back excessively'],
    avoidIf: 'Shorten your stance or support hands on a chair if knees or hips feel strained.',
    keyframes: [
      {
        phaseLabel: 'Step Into Stance',
        breathCue: 'Inhale',
        instruction: 'Place left foot ahead and ground back heel steadily.',
        joints: {
          head: { x: 200, y: 48 }, neck: { x: 200, y: 68 },
          shoulderL: { x: 184, y: 76 }, shoulderR: { x: 216, y: 76 },
          elbowL: { x: 174, y: 102 }, elbowR: { x: 226, y: 102 },
          handL: { x: 192, y: 98 }, handR: { x: 208, y: 98 },
          hip: { x: 200, y: 136 },
          kneeL: { x: 176, y: 178 }, kneeR: { x: 226, y: 178 },
          footL: { x: 162, y: 220 }, footR: { x: 246, y: 220 },
        },
      },
      {
        phaseLabel: 'Bend Front Knee',
        breathCue: 'Exhale Deepen',
        instruction: 'Stack front knee over ankle while raising arms smoothly.',
        joints: {
          head: { x: 188, y: 60 }, neck: { x: 190, y: 78 },
          shoulderL: { x: 176, y: 86 }, shoulderR: { x: 204, y: 86 },
          elbowL: { x: 174, y: 58 }, elbowR: { x: 206, y: 58 },
          handL: { x: 182, y: 32 }, handR: { x: 198, y: 32 },
          hip: { x: 196, y: 148 },
          kneeL: { x: 142, y: 174 }, kneeR: { x: 234, y: 184 },
          footL: { x: 140, y: 220 }, footR: { x: 266, y: 220 },
        },
      },
      {
        phaseLabel: 'Warrior I Hold',
        breathCue: 'Hold 4 Breaths',
        instruction: 'Lift chest gently, ground outer edge of back foot, breathe calmly.',
        joints: {
          head: { x: 186, y: 60 }, neck: { x: 188, y: 78 },
          shoulderL: { x: 174, y: 86 }, shoulderR: { x: 202, y: 86 },
          elbowL: { x: 172, y: 54 }, elbowR: { x: 202, y: 54 },
          handL: { x: 182, y: 28 }, handR: { x: 194, y: 28 },
          hip: { x: 194, y: 150 },
          kneeL: { x: 138, y: 174 }, kneeR: { x: 234, y: 184 },
          footL: { x: 138, y: 220 }, footR: { x: 268, y: 220 },
        },
      },
      {
        phaseLabel: 'Step Forward',
        breathCue: 'Exhale',
        instruction: 'Lower arms and step back foot forward into Mountain Pose.',
        joints: {
          head: { x: 200, y: 46 }, neck: { x: 200, y: 66 },
          shoulderL: { x: 182, y: 74 }, shoulderR: { x: 218, y: 74 },
          elbowL: { x: 174, y: 106 }, elbowR: { x: 226, y: 106 },
          handL: { x: 170, y: 136 }, handR: { x: 230, y: 136 },
          hip: { x: 200, y: 134 },
          kneeL: { x: 190, y: 176 }, kneeR: { x: 210, y: 176 },
          footL: { x: 186, y: 220 }, footR: { x: 214, y: 220 },
        },
      },
    ],
  },
  {
    id: 'virabhadrasana-2',
    name: 'Warrior II Pose',
    sanskritName: 'Virabhadrasana II',
    category: 'Standing',
    duration: '30–45 sec per side',
    difficulty: 'Moderate',
    keywords: ['warrior 2', 'hips', 'shoulders', 'endurance', 'legs', 'balance'],
    poseKey: 'warrior2',
    benefits: ['Strengthens legs and hips', 'Opens shoulders horizontally', 'Cultivates calm determination'],
    steps: [
      'Take a wide stance with right toes turned out and left foot angled slightly inward.',
      'Extend arms wide at shoulder height and bend right knee over the ankle.',
      'Gaze softly over front fingertips for 4–5 breaths before straightening legs.',
    ],
    mistakes: ['Leaning torso heavily forward toward the bent knee', 'Hiking shoulders upward'],
    avoidIf: 'Narrow the stance or practice seated in a chair if experiencing hip or knee pain.',
    keyframes: [
      {
        phaseLabel: 'Wide Stance',
        breathCue: 'Inhale',
        instruction: 'Step feet wide apart with hands resting comfortably on hips.',
        joints: {
          head: { x: 200, y: 54 }, neck: { x: 200, y: 74 },
          shoulderL: { x: 180, y: 82 }, shoulderR: { x: 220, y: 82 },
          elbowL: { x: 162, y: 112 }, elbowR: { x: 238, y: 112 },
          handL: { x: 184, y: 136 }, handR: { x: 216, y: 136 },
          hip: { x: 200, y: 140 },
          kneeL: { x: 166, y: 180 }, kneeR: { x: 234, y: 180 },
          footL: { x: 134, y: 220 }, footR: { x: 266, y: 220 },
        },
      },
      {
        phaseLabel: 'Extend Arms & Bend',
        breathCue: 'Exhale',
        instruction: 'Open arms wide at shoulder level and bend right knee gently.',
        joints: {
          head: { x: 200, y: 66 }, neck: { x: 200, y: 86 },
          shoulderL: { x: 180, y: 94 }, shoulderR: { x: 220, y: 94 },
          elbowL: { x: 138, y: 94 }, elbowR: { x: 262, y: 94 },
          handL: { x: 96, y: 94 }, handR: { x: 304, y: 94 },
          hip: { x: 200, y: 152 },
          kneeL: { x: 164, y: 186 }, kneeR: { x: 256, y: 176 },
          footL: { x: 124, y: 220 }, footR: { x: 262, y: 220 },
        },
      },
      {
        phaseLabel: 'Warrior II Hold',
        breathCue: 'Steady Gaze',
        instruction: 'Keep spine centered over hips and gaze calmly past right fingers.',
        joints: {
          head: { x: 202, y: 68 }, neck: { x: 200, y: 88 },
          shoulderL: { x: 180, y: 96 }, shoulderR: { x: 220, y: 96 },
          elbowL: { x: 134, y: 96 }, elbowR: { x: 266, y: 96 },
          handL: { x: 88, y: 96 }, handR: { x: 312, y: 96 },
          hip: { x: 200, y: 156 },
          kneeL: { x: 162, y: 188 }, kneeR: { x: 262, y: 174 },
          footL: { x: 122, y: 220 }, footR: { x: 264, y: 220 },
        },
      },
      {
        phaseLabel: 'Release Arms',
        breathCue: 'Inhale Up',
        instruction: 'Straighten right leg smoothly and relax arms down.',
        joints: {
          head: { x: 200, y: 54 }, neck: { x: 200, y: 74 },
          shoulderL: { x: 180, y: 82 }, shoulderR: { x: 220, y: 82 },
          elbowL: { x: 170, y: 114 }, elbowR: { x: 230, y: 114 },
          handL: { x: 168, y: 146 }, handR: { x: 232, y: 146 },
          hip: { x: 200, y: 140 },
          kneeL: { x: 166, y: 180 }, kneeR: { x: 234, y: 180 },
          footL: { x: 134, y: 220 }, footR: { x: 266, y: 220 },
        },
      },
    ],
  },
  {
    id: 'paschimottanasana',
    name: 'Seated Forward Bend',
    sanskritName: 'Paschimottanasana',
    category: 'Seated & Meditation',
    duration: '1–2 min',
    difficulty: 'Gentle',
    keywords: ['hamstrings', 'back stretch', 'calm', 'forward fold', 'stress', 'seated'],
    poseKey: 'forwardfold',
    benefits: ['Gently stretches hamstrings and calves', 'Soothes tired mind', 'Encourages quiet inward focus'],
    steps: [
      'Sit tall with legs extended ahead (bend knees lightly if hamstrings feel tight).',
      'Inhale to lift arms upward and lengthen chest forward.',
      'Exhale slowly, hinging from hips to rest hands on shins, ankles, or a strap.',
    ],
    mistakes: ['Pulling hard on toes with rounded spine', 'Locking knees painfully'],
    avoidIf: 'Keep knees bent or avoid deep forward folding with acute lower-back disc injury.',
    keyframes: [
      {
        phaseLabel: 'Staff Pose (Dandasana)',
        breathCue: 'Inhale Tall',
        instruction: 'Sit upright with spine long and legs resting smoothly ahead.',
        joints: {
          head: { x: 124, y: 108 }, neck: { x: 124, y: 128 },
          shoulderL: { x: 118, y: 138 }, shoulderR: { x: 130, y: 138 },
          elbowL: { x: 118, y: 176 }, elbowR: { x: 128, y: 176 },
          handL: { x: 120, y: 216 }, handR: { x: 128, y: 216 },
          hip: { x: 124, y: 208 },
          kneeL: { x: 210, y: 214 }, kneeR: { x: 214, y: 214 },
          footL: { x: 294, y: 216 }, footR: { x: 298, y: 216 },
        },
      },
      {
        phaseLabel: 'Reach Upward',
        breathCue: 'Deep Inhale',
        instruction: 'Lift arms beside ears to create length along your spine.',
        joints: {
          head: { x: 126, y: 108 }, neck: { x: 126, y: 128 },
          shoulderL: { x: 120, y: 138 }, shoulderR: { x: 132, y: 138 },
          elbowL: { x: 128, y: 104 }, elbowR: { x: 138, y: 104 },
          handL: { x: 134, y: 74 }, handR: { x: 144, y: 74 },
          hip: { x: 124, y: 208 },
          kneeL: { x: 210, y: 214 }, kneeR: { x: 214, y: 214 },
          footL: { x: 294, y: 216 }, footR: { x: 298, y: 216 },
        },
      },
      {
        phaseLabel: 'Fold From Hips',
        breathCue: 'Slow Exhale',
        instruction: 'Hinge softly forward, resting hands comfortably on shins or feet.',
        joints: {
          head: { x: 204, y: 166 }, neck: { x: 186, y: 172 },
          shoulderL: { x: 178, y: 174 }, shoulderR: { x: 184, y: 174 },
          elbowL: { x: 224, y: 186 }, elbowR: { x: 230, y: 186 },
          handL: { x: 274, y: 202 }, handR: { x: 280, y: 202 },
          hip: { x: 124, y: 208 },
          kneeL: { x: 210, y: 210 }, kneeR: { x: 214, y: 210 },
          footL: { x: 294, y: 216 }, footR: { x: 298, y: 216 },
        },
      },
      {
        phaseLabel: 'Sit Upright',
        breathCue: 'Inhale Up',
        instruction: 'Walk hands gently back along legs to return seated tall.',
        joints: {
          head: { x: 124, y: 108 }, neck: { x: 124, y: 128 },
          shoulderL: { x: 118, y: 138 }, shoulderR: { x: 130, y: 138 },
          elbowL: { x: 118, y: 176 }, elbowR: { x: 128, y: 176 },
          handL: { x: 120, y: 216 }, handR: { x: 128, y: 216 },
          hip: { x: 124, y: 208 },
          kneeL: { x: 210, y: 214 }, kneeR: { x: 214, y: 214 },
          footL: { x: 294, y: 216 }, footR: { x: 298, y: 216 },
        },
      },
    ],
  },
  {
    id: 'setubandhasana',
    name: 'Bridge Pose',
    sanskritName: 'Setu Bandhasana',
    category: 'Floor & Backbend',
    duration: '30–60 sec',
    difficulty: 'Gentle',
    keywords: ['bridge', 'glutes', 'back', 'chest', 'posture', 'pelvis'],
    poseKey: 'bridge',
    benefits: ['Strengthens legs and gentle back chain', 'Opens chest lightly after sitting', 'Calms fatigue'],
    steps: [
      'Lie on your back with knees bent, feet hip-width apart and flat near hips.',
      'Press heels evenly down and inhale to lift hips smoothly off the mat.',
      'Hold 4 calm breaths without turning head sideways, then lower spine vertebra by vertebra.',
    ],
    mistakes: ['Letting knees splay wide apart', 'Turning neck side-to-side while hips are lifted'],
    avoidIf: 'Avoid or place a pillow softly under hips if you have neck strain or knee pain.',
    keyframes: [
      {
        phaseLabel: 'Supine Knees Bent',
        breathCue: 'Calm Breath',
        instruction: 'Rest back flat with feet planted hip-width and arms beside hips.',
        joints: {
          head: { x: 100, y: 206 }, neck: { x: 122, y: 212 },
          shoulderL: { x: 134, y: 212 }, shoulderR: { x: 138, y: 212 },
          elbowL: { x: 168, y: 216 }, elbowR: { x: 172, y: 216 },
          handL: { x: 204, y: 218 }, handR: { x: 208, y: 218 },
          hip: { x: 212, y: 212 },
          kneeL: { x: 254, y: 164 }, kneeR: { x: 260, y: 164 },
          footL: { x: 274, y: 220 }, footR: { x: 280, y: 220 },
        },
      },
      {
        phaseLabel: 'Press & Lift Hips',
        breathCue: 'Inhale Up',
        instruction: 'Root through heels to gently float pelvis off the mat.',
        joints: {
          head: { x: 100, y: 208 }, neck: { x: 122, y: 210 },
          shoulderL: { x: 134, y: 210 }, shoulderR: { x: 138, y: 210 },
          elbowL: { x: 168, y: 216 }, elbowR: { x: 172, y: 216 },
          handL: { x: 208, y: 218 }, handR: { x: 212, y: 218 },
          hip: { x: 210, y: 166 },
          kneeL: { x: 256, y: 156 }, kneeR: { x: 262, y: 156 },
          footL: { x: 274, y: 220 }, footR: { x: 280, y: 220 },
        },
      },
      {
        phaseLabel: 'Steady Bridge Hold',
        breathCue: 'Hold 4 Breaths',
        instruction: 'Keep thighs parallel, jaw soft, and neck completely relaxed.',
        joints: {
          head: { x: 100, y: 208 }, neck: { x: 122, y: 210 },
          shoulderL: { x: 134, y: 210 }, shoulderR: { x: 138, y: 210 },
          elbowL: { x: 168, y: 216 }, elbowR: { x: 172, y: 216 },
          handL: { x: 212, y: 218 }, handR: { x: 216, y: 218 },
          hip: { x: 212, y: 154 },
          kneeL: { x: 258, y: 152 }, kneeR: { x: 264, y: 152 },
          footL: { x: 274, y: 220 }, footR: { x: 280, y: 220 },
        },
      },
      {
        phaseLabel: 'Roll Down Slowly',
        breathCue: 'Exhale Down',
        instruction: 'Lower upper, middle, and lower back gently down to rest.',
        joints: {
          head: { x: 100, y: 206 }, neck: { x: 122, y: 212 },
          shoulderL: { x: 134, y: 212 }, shoulderR: { x: 138, y: 212 },
          elbowL: { x: 168, y: 216 }, elbowR: { x: 172, y: 216 },
          handL: { x: 204, y: 218 }, handR: { x: 208, y: 218 },
          hip: { x: 212, y: 212 },
          kneeL: { x: 254, y: 164 }, kneeR: { x: 260, y: 164 },
          footL: { x: 274, y: 220 }, footR: { x: 280, y: 220 },
        },
      },
    ],
  },
  {
    id: 'surya-namaskar',
    name: 'Sun Salutation Mini-Flow',
    sanskritName: 'Surya Namaskar Flow',
    category: 'Flow',
    duration: '2–3 min',
    difficulty: 'Moderate',
    keywords: ['surya namaskar', 'sun salutation', 'morning', 'flow', 'full body', 'stretch'],
    poseKey: 'surya',
    benefits: ['Gently mobilizes full body in rhythm', 'Pairs movement with breathing', 'Boosts morning alertness'],
    steps: [
      'Begin upright with palms at heart center (Pranamasana), breathing calmly.',
      'Inhale to sweep arms overhead (Hasta Uttanasana), lifting heart gently.',
      'Exhale to hinge smoothly into a soft standing fold (Uttanasana), then rise back upright.',
    ],
    mistakes: ['Locking knees during forward fold', 'Rushing through transitions faster than breath'],
    avoidIf: 'Bend knees generously on folds or modify against a chair if dizzy or back-sensitive.',
    keyframes: [
      {
        phaseLabel: '1 · Prayer Stance',
        breathCue: 'Calm Exhale',
        instruction: 'Stand tall with palms gently pressed at heart center.',
        joints: {
          head: { x: 200, y: 48 }, neck: { x: 200, y: 68 },
          shoulderL: { x: 184, y: 76 }, shoulderR: { x: 216, y: 76 },
          elbowL: { x: 172, y: 98 }, elbowR: { x: 228, y: 98 },
          handL: { x: 196, y: 92 }, handR: { x: 204, y: 92 },
          hip: { x: 200, y: 134 },
          kneeL: { x: 192, y: 176 }, kneeR: { x: 208, y: 176 },
          footL: { x: 188, y: 220 }, footR: { x: 212, y: 220 },
        },
      },
      {
        phaseLabel: '2 · Raised Arms Salute',
        breathCue: 'Inhale Lift',
        instruction: 'Sweep arms overhead and gently lift chest toward the sky.',
        joints: {
          head: { x: 192, y: 48 }, neck: { x: 196, y: 66 },
          shoulderL: { x: 184, y: 74 }, shoulderR: { x: 208, y: 74 },
          elbowL: { x: 172, y: 48 }, elbowR: { x: 194, y: 48 },
          handL: { x: 164, y: 26 }, handR: { x: 184, y: 26 },
          hip: { x: 204, y: 134 },
          kneeL: { x: 194, y: 176 }, kneeR: { x: 210, y: 176 },
          footL: { x: 188, y: 220 }, footR: { x: 212, y: 220 },
        },
      },
      {
        phaseLabel: '3 · Soft Forward Fold',
        breathCue: 'Exhale Fold',
        instruction: 'Bend knees slightly and hinge smoothly down toward shins or mat.',
        joints: {
          head: { x: 174, y: 176 }, neck: { x: 182, y: 160 },
          shoulderL: { x: 186, y: 152 }, shoulderR: { x: 196, y: 152 },
          elbowL: { x: 176, y: 184 }, elbowR: { x: 184, y: 184 },
          handL: { x: 172, y: 214 }, handR: { x: 182, y: 214 },
          hip: { x: 210, y: 122 },
          kneeL: { x: 198, y: 170 }, kneeR: { x: 208, y: 170 },
          footL: { x: 192, y: 220 }, footR: { x: 210, y: 220 },
        },
      },
      {
        phaseLabel: '4 · Return Heart Center',
        breathCue: 'Inhale Rise',
        instruction: 'Roll gently back up with soft knees and return palms to heart.',
        joints: {
          head: { x: 200, y: 48 }, neck: { x: 200, y: 68 },
          shoulderL: { x: 184, y: 76 }, shoulderR: { x: 216, y: 76 },
          elbowL: { x: 172, y: 98 }, elbowR: { x: 228, y: 98 },
          handL: { x: 196, y: 92 }, handR: { x: 204, y: 92 },
          hip: { x: 200, y: 134 },
          kneeL: { x: 192, y: 176 }, kneeR: { x: 208, y: 176 },
          footL: { x: 188, y: 220 }, footR: { x: 212, y: 220 },
        },
      },
    ],
  },
  {
    id: 'savasana',
    name: 'Corpse Relaxation & Body Scan',
    sanskritName: 'Savasana',
    category: 'Seated & Meditation',
    duration: '3–10 min',
    difficulty: 'Gentle',
    keywords: ['savasana', 'sleep', 'relaxation', 'meditation', 'body scan', 'rest', 'stress'],
    poseKey: 'savasana',
    benefits: ['Deeply settles nervous system after movement', 'Releases jaw and shoulder tension', 'Supports sleep hygiene'],
    steps: [
      'Lie comfortably flat on your back with legs separated slightly and toes falling outward.',
      'Rest arms a few inches from sides with palms gently open upward.',
      'Scan slowly from forehead to toes on each soft exhale without forcing sleep.',
    ],
    mistakes: ['Placing head tilted awkwardly without thin cushion if needed', 'Fidgeting instead of settling'],
    avoidIf: 'Place a bolster under knees if lower back arches uncomfortably, or rest on your side.',
    keyframes: [
      {
        phaseLabel: 'Recline Comfortably',
        breathCue: 'Soft Exhale',
        instruction: 'Rest spine, shoulders, and heels softly on the mat.',
        joints: {
          head: { x: 96, y: 206 }, neck: { x: 118, y: 210 },
          shoulderL: { x: 132, y: 210 }, shoulderR: { x: 136, y: 210 },
          elbowL: { x: 164, y: 216 }, elbowR: { x: 168, y: 216 },
          handL: { x: 196, y: 218 }, handR: { x: 200, y: 218 },
          hip: { x: 208, y: 212 },
          kneeL: { x: 262, y: 215 }, kneeR: { x: 266, y: 215 },
          footL: { x: 314, y: 214 }, footR: { x: 318, y: 214 },
        },
      },
      {
        phaseLabel: 'Abdominal Inhale',
        breathCue: 'Gentle Inhale',
        instruction: 'Notice belly rise gently like a slow tide without effort.',
        joints: {
          head: { x: 96, y: 206 }, neck: { x: 118, y: 209 },
          shoulderL: { x: 132, y: 208 }, shoulderR: { x: 136, y: 208 },
          elbowL: { x: 164, y: 215 }, elbowR: { x: 168, y: 215 },
          handL: { x: 198, y: 218 }, handR: { x: 202, y: 218 },
          hip: { x: 208, y: 211 },
          kneeL: { x: 262, y: 215 }, kneeR: { x: 266, y: 215 },
          footL: { x: 314, y: 212 }, footR: { x: 318, y: 212 },
        },
      },
      {
        phaseLabel: 'Full Body Soften',
        breathCue: 'Long Exhale',
        instruction: 'Let jaw, eyelids, palms, and ankles release weight completely.',
        joints: {
          head: { x: 96, y: 206 }, neck: { x: 118, y: 210 },
          shoulderL: { x: 132, y: 210 }, shoulderR: { x: 136, y: 210 },
          elbowL: { x: 164, y: 216 }, elbowR: { x: 168, y: 216 },
          handL: { x: 198, y: 218 }, handR: { x: 202, y: 218 },
          hip: { x: 208, y: 212 },
          kneeL: { x: 262, y: 215 }, kneeR: { x: 266, y: 215 },
          footL: { x: 314, y: 214 }, footR: { x: 318, y: 214 },
        },
      },
      {
        phaseLabel: 'Awaken Gently',
        breathCue: 'Deep Breath',
        instruction: 'Wiggle fingers softly and stretch overhead before rolling sideways.',
        joints: {
          head: { x: 96, y: 206 }, neck: { x: 118, y: 210 },
          shoulderL: { x: 132, y: 210 }, shoulderR: { x: 136, y: 210 },
          elbowL: { x: 108, y: 210 }, elbowR: { x: 112, y: 210 },
          handL: { x: 76, y: 212 }, handR: { x: 80, y: 212 },
          hip: { x: 208, y: 212 },
          kneeL: { x: 262, y: 215 }, kneeR: { x: 266, y: 215 },
          footL: { x: 314, y: 214 }, footR: { x: 318, y: 214 },
        },
      },
    ],
  },
];

export interface SacredPlaceItem {
  id: string;
  name: string;
  tradition: string;
  location: string;
  mainDeityOrFocus: string;
  timings: string;
  builderOrEra: string;
  provenHistory: string;
  traditionalLegend: string;
  source: string;
}

export const CURATED_SACRED_PLACES: SacredPlaceItem[] = [
  {
    id: 'komuravelli-mallanna',
    name: 'Komuravelli Mallikarjuna Swamy Temple',
    tradition: 'Hindu',
    location: 'Siddipet District, Telangana, India',
    mainDeityOrFocus: 'Sri Mallikarjuna Swamy (Mallanna)',
    timings: '05:00 AM – 08:30 PM',
    builderOrEra: 'Kakatiya-era patronage & regional community shrines (12th–14th century inscriptions)',
    provenHistory: 'Archaeological records and regional inscriptions trace structured worship and hill-shrine architecture to medieval Deccan dynasties and pastoral communities.',
    traditionalLegend: 'Local folklore celebrates Mallanna alongside Golla Kethamma and Medalamma as a protector of shepherds, justice, and rural harmony.',
    source: 'Telangana Endowments Dept. Heritage Records & Kakatiya Epigraphy Survey',
  },
  {
    id: 'mecca-masjid-hyd',
    name: 'Mecca Masjid',
    tradition: 'Muslim',
    location: 'Charminar, Hyderabad, Telangana, India',
    mainDeityOrFocus: 'Congregational Prayer Mosque (Qibla facing Makkah)',
    timings: '04:30 AM – 09:30 PM',
    builderOrEra: 'Began under Sultan Muhammad Qutb Shah (1617 CE), completed by Aurangzeb (1693 CE)',
    provenHistory: 'Constructed using carved granite blocks over 77 years under Qutb Shahi and Mughal governance; bricks over the central arch were reportedly made from soil brought from Mecca.',
    traditionalLegend: 'Oral histories recount thousands of masons and spiritual scholars gathering for its foundation prayer.',
    source: 'Archaeological Survey of India (ASI) Monument Register',
  },
  {
    id: 'harmandir-sahib',
    name: 'Sri Harmandir Sahib (Golden Temple)',
    tradition: 'Sikh',
    location: 'Amritsar, Punjab, India',
    mainDeityOrFocus: 'Sri Guru Granth Sahib & Sarovar',
    timings: 'Open 24 Hours (Kirtan & Langar daily)',
    builderOrEra: 'Foundation planned by Guru Arjan Dev Ji (1588 CE); gold plating under Maharaja Ranjit Singh (early 1800s)',
    provenHistory: 'Designed with four entrances facing all four directions to welcome people of every background without caste or creed distinction, hosting continuous community Langar.',
    traditionalLegend: 'Historical Sikh chronicles record Saint Mian Mir of Lahore being invited to lay the foundation stone as a symbol of interfaith brotherhood.',
    source: 'SGPC Historical Archives & Punjab Heritage Records',
  },
  {
    id: 'mahabodhi-temple',
    name: 'Mahabodhi Temple Complex',
    tradition: 'Buddhist',
    location: 'Bodh Gaya, Bihar, India',
    mainDeityOrFocus: 'Gautama Buddha (Enlightenment Site)',
    timings: '05:00 AM – 09:00 PM',
    builderOrEra: 'Original shrine established by Emperor Ashoka (3rd century BCE); present brick temple c. 5th–6th century CE (Gupta period)',
    provenHistory: 'Excavations and Ashokan pillars verify 3rd-century BCE Mauryan patronage; recognized as a UNESCO World Heritage Site.',
    traditionalLegend: 'Buddhist chronicles describe Siddhartha Gautama meditating beneath the Bodhi tree for seven weeks after enlightenment.',
    source: 'UNESCO World Heritage Centre & ASI Bodh Gaya Dossier',
  },
  {
    id: 'velankanni-basilica',
    name: 'Basilica of Our Lady of Good Health',
    tradition: 'Christian',
    location: 'Velankanni, Tamil Nadu, India',
    mainDeityOrFocus: 'Marian Shrine & Chapel',
    timings: '05:00 AM – 09:00 PM',
    builderOrEra: 'Small thatched chapel expanded from 16th century onward; elevated to Minor Basilica in 1962',
    provenHistory: 'Portuguese maritime records and Tamil church chronicles document coastal chapels built in the 16th–17th centuries, attracting pilgrims of diverse faiths.',
    traditionalLegend: 'Regional Christian accounts tell of a shepherd boy and sailors safely reaching shore during a storm.',
    source: 'Diocese of Thanjavur Historical Registry',
  },
  {
    id: 'shravanabelagola',
    name: 'Shravanabelagola Jain Heritage Complex',
    tradition: 'Jain',
    location: 'Hassan District, Karnataka, India',
    mainDeityOrFocus: 'Lord Bahubali (Gommateshwara)',
    timings: '06:30 AM – 06:00 PM',
    builderOrEra: 'Commissioned by Chavundaraya, Ganga Dynasty minister (c. 981 CE)',
    provenHistory: 'Dated inscriptions in Kannada, Sanskrit, and Tamil confirm Chavundaraya’s patronage of the 57-foot monolithic granite statue in the late 10th century.',
    traditionalLegend: 'Jain narratives recount Bahubali standing in deep motionless meditation for a year, letting vines grow around his limbs in complete renunciation.',
    source: 'Epigraphia Carnatica (Vol. II) & ASI Karnataka',
  },
];

export interface EventOrSaintItem {
  id: string;
  kind: 'festival' | 'saint' | 'news';
  tradition: string;
  title: string;
  dateOrEra: string;
  summary: string;
  source: string;
}

export const EVENTS_AND_SAINTS: EventOrSaintItem[] = [
  {
    id: 'ev-1',
    kind: 'festival',
    tradition: 'Interfaith / Community',
    title: 'Winter Solstice & Global Kindness Reflection',
    dateOrEra: 'December 21 · Worldwide',
    summary: 'Community meditation, gratitude letters, and neighborhood warm-clothing drives welcoming both spiritual and non-religious participants.',
    source: 'Community Calendar',
  },
  {
    id: 'ev-2',
    kind: 'saint',
    tradition: 'Hindu / Interfaith',
    title: 'Sant Tukaram & Kabir — Voices of Everyday Equality',
    dateOrEra: '15th–17th Century CE',
    summary: 'Poet-saints whose verified abhangs and dohas emphasized honesty in daily work, inner purity over ritual show, and unity among neighbors.',
    source: 'Sahitya Akademi Bhakti Archives',
  },
  {
    id: 'ev-3',
    kind: 'saint',
    tradition: 'Atheist / Psychology',
    title: 'Dr. Viktor Frankl — Meaning & Resilience',
    dateOrEra: '1905–1997 CE',
    summary: 'Neurologist and psychiatrist whose clinical work showed that purpose, love, and chosen attitude help humans endure profound hardship.',
    source: 'Viktor Frankl Institute Vienna Archives',
  },
  {
    id: 'ev-4',
    kind: 'news',
    tradition: 'Public Health & Mindfulness',
    title: 'WHO Community Well-Being & Social Connection Guidance',
    dateOrEra: 'Verified Public Brief',
    summary: 'Daily social check-ins, outdoor walking, and screen-free quiet time reduce loneliness and support steady mood across age groups.',
    source: 'World Health Organization Mental Health Briefs',
  },
];

export interface WellnessPlaceItem {
  id: string;
  name: string;
  category: 'fitness' | 'psychiatric';
  categoryLabel: string;
  location: string;
  servicesFocus: string;
  timings: string;
  clinicalOrFacilityNote: string;
  practicalGuidance: string;
  source: string;
}

export const CURATED_ATHEIST_PLACES: WellnessPlaceItem[] = [
  {
    id: 'place-nimhans',
    name: 'NIMHANS — National Institute of Mental Health & Neurosciences',
    category: 'psychiatric',
    categoryLabel: 'Psychiatric & Mental Health Care',
    location: 'Hosur Road, Bengaluru, Karnataka, India',
    servicesFocus: 'Clinical Psychiatry, Outpatient Counseling, Neuropsychology & Crisis Triage',
    timings: 'OPD Registration Mon–Sat Morning · 24/7 Emergency Psychiatric Care',
    clinicalOrFacilityNote: 'Government-recognized Institute of National Importance staffed by licensed psychiatrists, clinical psychologists, and psychiatric social workers.',
    practicalGuidance: 'Carry prior prescriptions if any; use Tele-MANAS (14416) for immediate free mental health triage before traveling.',
    source: 'Ministry of Health & Family Welfare (MoHFW), Govt. of India',
  },
  {
    id: 'place-ihbas',
    name: 'IHBAS — Institute of Human Behaviour & Allied Sciences',
    category: 'psychiatric',
    categoryLabel: 'Psychiatric & Mental Health Care',
    location: 'Dilshad Garden, New Delhi, India',
    servicesFocus: 'Psychiatry, Cognitive Behavioral Therapy (CBT), Addiction Recovery & Neurology',
    timings: 'OPD Mon–Sat 08:30 AM – 01:00 PM · 24/7 Emergency Wing',
    clinicalOrFacilityNote: 'Public tertiary psychiatric hospital offering evidence-based psychiatric medication management and structured psychotherapy.',
    practicalGuidance: 'Visit early for outpatient registration tokens; family support sessions are available alongside clinical consultation.',
    source: 'Government of NCT Delhi Health Directory',
  },
  {
    id: 'place-cip-ranchi',
    name: 'Central Institute of Psychiatry (CIP)',
    category: 'psychiatric',
    categoryLabel: 'Psychiatric & Mental Health Care',
    location: 'Kanke, Ranchi, Jharkhand, India',
    servicesFocus: 'Clinical Psychiatry, Adolescent Mental Health, Rehabilitation & Sleep Medicine',
    timings: 'OPD Mon–Sat 09:00 AM – 04:00 PM · 24/7 Emergency Services',
    clinicalOrFacilityNote: 'Historic public psychiatric teaching hospital founded in 1918, providing comprehensive psychiatric diagnosis and psychosocial rehabilitation.',
    practicalGuidance: 'General wellness tools do not replace clinical diagnosis—always consult licensed psychiatrists for persistent mood, sleep, or anxiety disorders.',
    source: 'Directorate General of Health Services, India',
  },
  {
    id: 'place-telemanas-dmhp',
    name: 'Tele-MANAS & District Mental Health Programme (DMHP) Centres',
    category: 'psychiatric',
    categoryLabel: 'Psychiatric & Mental Health Care',
    location: 'Pan-India District Hospitals (Toll-Free 14416 / 1800-891-4416)',
    servicesFocus: '24/7 Free Confidential Counseling, Psychiatrist Referrals & Crisis Support',
    timings: 'Helpline Open 24 Hours · District Hospital Clinics Mon–Sat',
    clinicalOrFacilityNote: 'National public mental health network connecting callers to trained counselors and district-level psychiatrists across languages.',
    practicalGuidance: 'Call 14416 anytime for confidential guidance or to locate your nearest government psychiatric clinic.',
    source: 'National Tele Mental Health Programme of India',
  },
  {
    id: 'place-sai-fitness',
    name: 'Sports Authority & Municipal Athletic Fitness Centres',
    category: 'fitness',
    categoryLabel: 'Fitness Centre & Gym',
    location: 'City Stadiums & Public Sports Complexes Nationwide',
    servicesFocus: 'Strength Conditioning, Cardio Tracks, Swimming & Group Athletics',
    timings: '05:30 AM – 09:30 AM & 04:00 PM – 08:30 PM',
    clinicalOrFacilityNote: 'General physical fitness and cardiovascular conditioning facility (non-clinical; consult a physician before intense training if you have medical conditions).',
    practicalGuidance: 'Aim for 150 minutes of moderate aerobic activity plus 2 strength sessions weekly per WHO physical health guidelines.',
    source: 'Sports Authority of India & WHO Activity Guidelines',
  },
  {
    id: 'place-community-park-gym',
    name: 'Community Open-Air Gyms, Walking Tracks & Mobility Clubs',
    category: 'fitness',
    categoryLabel: 'Fitness Centre & Gym',
    location: 'Neighborhood Municipal Parks & Urban Trails',
    servicesFocus: 'Bodyweight Calisthenics, Brisk Walking, Running Clubs & Stretching',
    timings: '05:00 AM – 09:00 PM Daily',
    clinicalOrFacilityNote: 'Accessible general fitness spaces supporting outdoor sunlight exposure, social accountability, and stress reduction through movement.',
    practicalGuidance: 'Start with a 5-minute dynamic warmup and progressive pacing; pair outdoor movement with hydration and proper footwear.',
    source: 'Municipal Urban Parks & Evidence-Based Exercise Science',
  },
];

export const ATHEIST_WELLNESS_EVENTS: EventOrSaintItem[] = [
  {
    id: 'ath-ev-1',
    kind: 'festival',
    tradition: 'Community Fitness & Athletics',
    title: 'Weekend Park Run & Strength Mobility Meetup',
    dateOrEra: 'Every Saturday Morning · Local Parks',
    summary: 'Free, non-competitive 3K/5K community walks, warmups, and outdoor gym sessions focused on cardiovascular health and social connection.',
    source: 'Public Fitness & Running Commons',
  },
  {
    id: 'ath-ev-2',
    kind: 'saint',
    tradition: 'Psychiatry & Behavioral Science',
    title: 'Dr. Aaron T. Beck & Dr. Viktor Frankl — Pioneers of Clinical Psychology',
    dateOrEra: '20th Century Clinical Psychiatry',
    summary: 'Clinical researchers whose evidence-based Cognitive Behavioral Therapy (CBT) and meaning-centered psychiatry transformed modern depression and anxiety care.',
    source: 'American Psychiatric & Psychological Archives',
  },
  {
    id: 'ath-ev-3',
    kind: 'news',
    tradition: 'Psychiatric Care & Helplines',
    title: 'Tele-MANAS 24/7 Mental Health Access & Exercise-Mood Research',
    dateOrEra: 'Public Health Advisory',
    summary: 'Peer-reviewed studies confirm regular strength/aerobic exercise supports mood alongside licensed psychiatric care and 24/7 confidential counseling (14416).',
    source: 'WHO Mental Health & MoHFW India Briefs',
  },
];

export interface LibraryChapter {
  heading: string;
  text: string;
}

export interface LibraryResourceItem {
  id: string;
  title: string;
  author: string;
  tradition: string;
  religionId: ReligionId;
  format: 'Sacred E-Book' | 'Public Domain E-Book' | 'Guided E-Book';
  readTime: string;
  license: string;
  excerpt: string;
  chapters: LibraryChapter[];
}

export const LIBRARY_ITEMS: LibraryResourceItem[] = [
  // Hindu E-Books
  {
    id: 'ebook-hindu-gita',
    title: 'Bhagavad Gita — Essence of Karma, Duty & Equanimity',
    author: 'Traditional Sanskrit Text (Public-Domain English Summary)',
    tradition: 'Hindu',
    religionId: 'hindu',
    format: 'Sacred E-Book',
    readTime: '3 Chapters · 7 min read',
    license: 'Public Domain Classic Edition',
    excerpt: 'You have a right to sincere action alone, never to anxiety over outcomes. Meet success and setback with steady balance (Samatvam).',
    chapters: [
      {
        heading: 'Chapter 1: Steadiness in Action (Karma Yoga)',
        text: 'Give your full care and integrity to the work before you without letting worry over results paralyze your heart. When effort is offered in service and honesty, the mind becomes clear and resilient.',
      },
      {
        heading: 'Chapter 2: Equanimity of Mind (Samatvam)',
        text: 'Pleasure and difficulty arrive like passing seasons—heat and cold, gain and loss. Practicing quiet steadiness helps us respond with wisdom rather than anger or impulse.',
      },
      {
        heading: 'Chapter 3: Daily Meditation & Kindness',
        text: 'He who sees the same dignity in all beings—treating friend and stranger alike with non-harm, truthfulness, and calm compassion—walks in inner peace.',
      },
    ],
  },
  {
    id: 'ebook-hindu-upanishads',
    title: 'Principal Upanishads — Isha, Kena & Shanti Mantras',
    author: 'Ancient Vedantic Dialogues (Max Müller Public-Domain Edition)',
    tradition: 'Hindu',
    religionId: 'hindu',
    format: 'Public Domain E-Book',
    readTime: '3 Chapters · 6 min read',
    license: 'Public Domain (Sacred Books of the East)',
    excerpt: 'Lead us from the unreal to the real; from darkness to light; from fear to stillness. Om Shanti Shanti Shanti.',
    chapters: [
      {
        heading: 'Chapter 1: Isha Upanishad Opening',
        text: 'Look upon the whole world with reverence and share generously rather than hoarding in greed. Joy grows when we act selflessly and take only what sustains life.',
      },
      {
        heading: 'Chapter 2: Quiet Inquiry (Katha & Kena)',
        text: 'True strength is not restless noise; it is calm awareness that notices thoughts without being swept away by every passing fear.',
      },
      {
        heading: 'Chapter 3: Universal Peace Invocation',
        text: 'May we learn together in goodwill, work together with harmony, never harbor hatred toward anyone, and cultivate peace in body, mind, and community.',
      },
    ],
  },
  {
    id: 'ebook-hindu-gitanjali',
    title: 'Gitanjali — Songs of Devotion & Gratitude',
    author: 'Rabindranath Tagore (1913 English Edition)',
    tradition: 'Hindu / Interfaith',
    religionId: 'hindu',
    format: 'Public Domain E-Book',
    readTime: '2 Chapters · 5 min read',
    license: 'Public Domain (1913 Edition)',
    excerpt: 'Where the mind is without fear and the head is held high; where knowledge is free and words come out from the depth of truth.',
    chapters: [
      {
        heading: 'Chapter 1: Mind Without Fear',
        text: 'Where the mind is without fear and the head is held high, where tireless striving stretches its arms toward perfection, and clear reason guides habit—into that haven of freedom, let us awake.',
      },
      {
        heading: 'Chapter 2: Light in Ordinary Service',
        text: 'Leave solitary pride behind and seek reverence among the humble laborers and ordinary duties of each morning; kindness in daily work is living devotion.',
      },
    ],
  },

  // Muslim E-Books
  {
    id: 'ebook-muslim-quran-selections',
    title: 'Noble Qur’an Selections — Mercy, Patience & Gratitude',
    author: 'Classical Surahs Reader (Public-Domain English Translation)',
    tradition: 'Muslim',
    religionId: 'muslim',
    format: 'Sacred E-Book',
    readTime: '3 Chapters · 6 min read',
    license: 'Public Domain Translation Study Reader',
    excerpt: 'Verily, with hardship comes ease. Speak gently to people, uphold justice even when it is difficult, and remember God with a calm heart.',
    chapters: [
      {
        heading: 'Chapter 1: Al-Fatiha & Reliance on Mercy',
        text: 'Begin every sincere effort in the Name of the Most Compassionate, Most Merciful. Gratitude (Alhamdulillah) anchors the heart before asking for guidance along the straight and balanced path.',
      },
      {
        heading: 'Chapter 2: Ash-Sharh — Ease After Hardship',
        text: 'Whenever life feels heavy, remember the repeated promise: truly, alongside hardship there is ease. When one responsibility is completed, turn sincerely toward your next good work.',
      },
      {
        heading: 'Chapter 3: Sabr (Patience) & Good Character',
        text: 'Repel harshness with patience and gentle dignity; be just in your dealings, keep your promises, and care softly for parents, neighbors, orphans, and travelers.',
      },
    ],
  },
  {
    id: 'ebook-muslim-hadith-kindness',
    title: 'Forty Prophetic Traditions on Kindness & Integrity',
    author: 'Classical Hadith Selections on Ethics',
    tradition: 'Muslim',
    religionId: 'muslim',
    format: 'Sacred E-Book',
    readTime: '3 Chapters · 5 min read',
    license: 'Open Educational Summary',
    excerpt: 'Show mercy to those on earth, and the One above the heavens will show mercy to you. Even a warm smile is charity.',
    chapters: [
      {
        heading: 'Chapter 1: Mercy & Gentle Speech',
        text: 'A kind word, removing a harmful obstacle from a walkway, or greeting a neighbor warmly are everyday acts of charity (Sadaqah) available to every person regardless of wealth.',
      },
      {
        heading: 'Chapter 2: Mastering Anger',
        text: 'True strength is not overpowering someone else; true strength is controlling oneself in a moment of anger, pausing for a breath, and choosing fairness over retaliation.',
      },
      {
        heading: 'Chapter 3: Stewardship & Honesty',
        text: 'Guard trust faithfully, fulfill agreements honestly, and plant good seeds in your community even when results appear small.',
      },
    ],
  },
  {
    id: 'ebook-muslim-ghazali',
    title: 'Letter to a Disciple (Ayyuhal Walad) — Sincerity & Reflection',
    author: 'Imam Al-Ghazali (Public-Domain Classic Treatise)',
    tradition: 'Muslim',
    religionId: 'muslim',
    format: 'Public Domain E-Book',
    readTime: '2 Chapters · 5 min read',
    license: 'Public Domain Classic Edition',
    excerpt: 'Knowledge without ethical action heals neither heart nor habit; measure your day by sincerity, humility, and beneficial deeds.',
    chapters: [
      {
        heading: 'Chapter 1: Putting Wisdom Into Action',
        text: 'Reading a hundred books brings little peace unless one gentle principle is practiced today: honesty in speech, forgiveness in family life, and humility before God.',
      },
      {
        heading: 'Chapter 2: Quiet Evening Accounting',
        text: 'Before resting each night, reflect quietly on your intentions. Make amends where someone was hurt, give thanks for quiet blessings, and begin tomorrow renewed.',
      },
    ],
  },

  // Christian E-Books
  {
    id: 'ebook-christian-gospels',
    title: 'The Four Gospels — Beatitudes & Loving Your Neighbor',
    author: 'Sermon on the Mount & Parables (Public-Domain KJV/ASV Reader)',
    tradition: 'Christian',
    religionId: 'christian',
    format: 'Sacred E-Book',
    readTime: '3 Chapters · 6 min read',
    license: 'Public Domain',
    excerpt: 'Blessed are the peacemakers, for they shall be called children of God. Love your neighbor as yourself, and forgive generously.',
    chapters: [
      {
        heading: 'Chapter 1: The Beatitudes (Matthew 5)',
        text: 'Blessed are the meek, the merciful, the pure in heart, and the peacemakers. Quiet humility, compassion for those who mourn, and integrity under pressure bring enduring grace.',
      },
      {
        heading: 'Chapter 2: Let Not Your Heart Be Troubled',
        text: 'Do not spend today crushed by tomorrow’s anxieties. Look at the steadiness of creation, care faithfully for what lies in front of you today, and rest in peace.',
      },
      {
        heading: 'Chapter 3: Parable of the Good Samaritan',
        text: 'Compassion crosses every social boundary. Whoever stops to bandage a wounded neighbor, regardless of background or status, lives out true love.',
      },
    ],
  },
  {
    id: 'ebook-christian-psalms',
    title: 'Book of Psalms — Comfort, Hope & Evening Prayer',
    author: 'Biblical Psalms Collection (Public-Domain Edition)',
    tradition: 'Christian',
    religionId: 'christian',
    format: 'Public Domain E-Book',
    readTime: '3 Chapters · 5 min read',
    license: 'Public Domain',
    excerpt: 'The Lord is my shepherd; I shall not want. He restores my soul and leads me beside still waters.',
    chapters: [
      {
        heading: 'Chapter 1: Psalm 23 — Beside Still Waters',
        text: 'Even when walking through dark valleys of grief or uncertainty, steadiness and comfort remain close beside you; calm rest restores a weary spirit.',
      },
      {
        heading: 'Chapter 2: Psalm 46 & 121 — Refuge & Calm',
        text: 'Be still and know quiet trust when circumstances feel loud. Lift your eyes above immediate stress and seek steady strength.',
      },
      {
        heading: 'Chapter 3: Psalm 100 — Gratitude & Praise',
        text: 'Enter each morning with thanksgiving and gladness in service to others, remembering that goodness and mercy endure across generations.',
      },
    ],
  },
  {
    id: 'ebook-christian-kempis',
    title: 'The Imitation of Christ — Humility & Inner Peace',
    author: 'Thomas à Kempis (Public-Domain Classic)',
    tradition: 'Christian',
    religionId: 'christian',
    format: 'Public Domain E-Book',
    readTime: '2 Chapters · 5 min read',
    license: 'Public Domain',
    excerpt: 'First keep thyself in peace, and then shalt thou be able to bring peace to others.',
    chapters: [
      {
        heading: 'Chapter 1: Bearing With Others Gently',
        text: 'Every person carries hidden burdens. Rather than demanding perfection from neighbors, meet shortcomings with patience, prayer, and quiet charity.',
      },
      {
        heading: 'Chapter 2: Simplicity of Heart',
        text: 'An undivided, grateful heart finds light even in small daily chores. Speak truthfully, listen deeply, and guard quiet times of prayer.',
      },
    ],
  },

  // Buddhist E-Books
  {
    id: 'ebook-buddhist-dhammapada',
    title: 'The Dhammapada (Max Müller Public-Domain Edition)',
    author: 'Canonical Pali Verse Collection',
    tradition: 'Buddhist',
    religionId: 'buddhist',
    format: 'Public Domain E-Book',
    readTime: '3 Chapters · 6 min read',
    license: 'Public Domain (Sacred Books of the East)',
    excerpt: 'Mind precedes all mental states. Speak or act with a pure, calm mind, and happiness follows like a shadow that never leaves.',
    chapters: [
      {
        heading: 'Chapter 1: Twin Verses (Mind & Non-Hatred)',
        text: 'Hatred never ends through hatred; through loving-kindness alone does hatred cease. Notice harsh impulses early and choose calm awareness before speaking.',
      },
      {
        heading: 'Chapter 2: Watchfulness (Appamada)',
        text: 'Earnest mindfulness is the path to clarity, while heedless distraction scatters peace. Just as a skilled fletcher straightens an arrow, gently straighten unsteady thoughts.',
      },
      {
        heading: 'Chapter 3: Gentle Conduct',
        text: 'Avoid harming living creatures, speak kindly and truthfully, and cultivate contentment—for inner calm outweighs outward wealth.',
      },
    ],
  },
  {
    id: 'ebook-buddhist-metta',
    title: 'Karaniya Metta Sutta — Discourse on Loving-Kindness',
    author: 'Theravada Pali Canon Reader',
    tradition: 'Buddhist',
    religionId: 'buddhist',
    format: 'Sacred E-Book',
    readTime: '2 Chapters · 4 min read',
    license: 'Open Public-Domain Translation',
    excerpt: 'May all beings—seen and unseen, near and far, weak and strong—be happy, safe, and at ease.',
    chapters: [
      {
        heading: 'Chapter 1: Qualities of a Gentle Heart',
        text: 'Be straightforward, humble, easily contented, unburdened by endless craving, and peaceful in your daily duties.',
      },
      {
        heading: 'Chapter 2: Boundless Goodwill (Metta)',
        text: 'Just as a mother protects her only child with her whole heart, cultivate boundless loving-kindness toward all beings everywhere without hostility or ill-will.',
      },
    ],
  },

  // Sikh E-Books
  {
    id: 'ebook-sikh-japji',
    title: 'Japji Sahib — Essence of Truth, Seva & Inner Balance',
    author: 'Guru Nanak Dev Ji (Reflective English Study Reader)',
    tradition: 'Sikh',
    religionId: 'sikh',
    format: 'Sacred E-Book',
    readTime: '3 Chapters · 6 min read',
    license: 'Open Educational Tradition Reader',
    excerpt: 'Truth is the highest virtue, yet higher still is truthful living—honest work, sharing with others, and steady humility.',
    chapters: [
      {
        heading: 'Chapter 1: Mool Mantar & One Creator',
        text: 'Ik Onkar—One Universal Truth, without fear, without enmity, timeless and self-illuminated. Remembering oneness softens ego and unites communities.',
      },
      {
        heading: 'Chapter 2: Listening & Reflecting (Suniai & Mannai)',
        text: 'Deep listening opens the door to compassion, patience, and wisdom. Let morning Simran cultivate inner courage (Chardi Kala) in every season.',
      },
      {
        heading: 'Chapter 3: Three Pillars of Daily Life',
        text: 'Naam Japna (mindful remembrance), Kirat Karni (honest livelihood), and Vand Chakna (sharing generously with all, regardless of background).',
      },
    ],
  },
  {
    id: 'ebook-sikh-sukhmani',
    title: 'Sukhmani Sahib — Jewel of Peace Selections',
    author: 'Guru Arjan Dev Ji (Study Reader)',
    tradition: 'Sikh',
    religionId: 'sikh',
    format: 'Sacred E-Book',
    readTime: '2 Chapters · 5 min read',
    license: 'Open Educational Tradition Reader',
    excerpt: 'Calmness blossoms where anger, slander, and pride dissolve into humble service (Seva) and remembrance.',
    chapters: [
      {
        heading: 'Chapter 1: Healing Restlessness',
        text: 'Restless striving never satisfies the soul on its own; stillness grows when we remember gratitude and treat every visitor with hospitality.',
      },
      {
        heading: 'Chapter 2: Sarbat Da Bhala (Goodwill for All)',
        text: 'End every day wishing rising spirits and shared well-being for every neighbor, friend, and stranger on earth.',
      },
    ],
  },

  // Jain E-Books
  {
    id: 'ebook-jain-ahimsa',
    title: 'Tattvartha & Acharanga Sutra — Ahimsa & Anekantavada',
    author: 'Classical Jain Philosophical Reader',
    tradition: 'Jain',
    religionId: 'jain',
    format: 'Sacred E-Book',
    readTime: '3 Chapters · 6 min read',
    license: 'Open Educational Tradition Reader',
    excerpt: 'Parasparopagraho Jivanam — all living souls sustain one another through mutual care, non-violence, and forgiveness.',
    chapters: [
      {
        heading: 'Chapter 1: Non-Violence in Thought, Word & Deed',
        text: 'Ahimsa begins not only with avoiding physical harm, but also noticing harsh speech, careless waste, and unspoken ill-will.',
      },
      {
        heading: 'Chapter 2: Anekantavada (Many-Sided Truth)',
        text: 'Reality has many perspectives. Listening patiently to someone who disagrees with you builds empathy and guards against arrogance.',
      },
      {
        heading: 'Chapter 3: Forgiveness (Kshamapana)',
        text: 'Micchami Dukkadam—ask forgiveness freely for mistakes made knowingly or unknowingly, and release resentment so your mind stays light.',
      },
    ],
  },
  {
    id: 'ebook-jain-navkar',
    title: 'Navkar Mantra & Samayik Reflection Guide',
    author: 'Jain Contemplative Practice Reader',
    tradition: 'Jain',
    religionId: 'jain',
    format: 'Guided E-Book',
    readTime: '2 Chapters · 4 min read',
    license: 'Original Educational Guide',
    excerpt: 'Bowing to virtues—wisdom, non-attachment, truth, and service—inspires quiet ethical clarity in daily life.',
    chapters: [
      {
        heading: 'Chapter 1: Honoring Virtues Beyond Names',
        text: 'The Navkar Mantra bows to noble qualities—clarity, self-mastery, compassion, and earnest teaching—reminding us to cultivate those same virtues within.',
      },
      {
        heading: 'Chapter 2: 48 Minutes of Equanimity (Samayik)',
        text: 'Set aside hurried arguments and possessions for a quiet period each day, practicing equal friendliness toward all living beings.',
      },
    ],
  },

  // Interfaith / Other Traditions E-Books
  {
    id: 'ebook-other-tao',
    title: 'Tao Te Ching — Flowing Like Water & Simplicity',
    author: 'Laozi (James Legge Public-Domain Translation)',
    tradition: 'Taoist / Interfaith',
    religionId: 'other',
    format: 'Public Domain E-Book',
    readTime: '2 Chapters · 5 min read',
    license: 'Public Domain (Sacred Books of the East)',
    excerpt: 'The highest goodness resembles water, which benefits all things without competing.',
    chapters: [
      {
        heading: 'Chapter 1: Gentle Strength of Water',
        text: 'Nothing in the world is softer than water, yet nothing surpasses it in patiently shaping stone. Gentle perseverance overcomes rigid force.',
      },
      {
        heading: 'Chapter 2: Three Treasures',
        text: 'Hold fast to three quiet treasures: compassion, frugality, and humility before taking precedence over others.',
      },
    ],
  },
  {
    id: 'ebook-other-bahai-zoroastrian',
    title: 'Universal Wisdom — Good Thoughts, Words, Deeds & Unity',
    author: 'Zoroastrian Gathas & Interfaith Reflections',
    tradition: 'Interfaith / Universal',
    religionId: 'other',
    format: 'Sacred E-Book',
    readTime: '2 Chapters · 5 min read',
    license: 'Open Interfaith Educational Reader',
    excerpt: 'Humata, Hukhta, Huvarshta — Good Thoughts, Good Words, Good Deeds illuminate every human home.',
    chapters: [
      {
        heading: 'Chapter 1: Alignment of Heart & Action',
        text: 'Harmony begins when our private thoughts, spoken conversations, and daily actions tell the same story of kindness and honesty.',
      },
      {
        heading: 'Chapter 2: One Human Family',
        text: 'Look beyond narrow divisions to recognize shared dignity across cultures, languages, and neighborhoods.',
      },
    ],
  },

  // Atheist / Philosophical E-Books
  {
    id: 'ebook-secular-meditations',
    title: 'Meditations — Selected Reflections on Duty & Calm',
    author: 'Marcus Aurelius (George Long Public-Domain Translation)',
    tradition: 'Atheist / Stoic Philosophy',
    religionId: 'none',
    format: 'Public Domain E-Book',
    readTime: '3 Chapters · 6 min read',
    license: 'Public Domain',
    excerpt: 'You have power over your mind—not outside events. Realize this, and you will find steady strength.',
    chapters: [
      {
        heading: 'Chapter 1: Preparing the Morning Mind',
        text: 'When you wake, remember you will meet busy, anxious, or difficult people today—yet their actions cannot force you to abandon integrity or kindness.',
      },
      {
        heading: 'Chapter 2: What Is Within Your Control',
        text: 'Separate what depends on you (your choices, attention, fairness) from what does not (weather, past outcomes, others’ approval). Focus energy where your agency lives.',
      },
      {
        heading: 'Chapter 3: Common Good & Resilience',
        text: 'What brings real satisfaction is acting justly toward neighbors, thinking clearly without exaggeration, and remaining grateful for each ordinary day.',
      },
    ],
  },
  {
    id: 'ebook-secular-breath',
    title: '10-Minute Evening Breath & Unwinding Script',
    author: 'Pathlight Original Wellness Guide',
    tradition: 'Atheist / Evidence-Based',
    religionId: 'none',
    format: 'Guided E-Book',
    readTime: '2 Chapters · 4 min read',
    license: 'Original CC-BY Content',
    excerpt: 'Release tension from jaw and shoulders; let four-second inhales and six-second exhales signal safety to your nervous system.',
    chapters: [
      {
        heading: 'Chapter 1: Physiologic Sigh & Paced Exhale',
        text: 'Lengthening your exhale relative to your inhale stimulates vagal calming pathways, gently slowing heart rate after a busy day.',
      },
      {
        heading: 'Chapter 2: Grounding Without Judgment',
        text: 'Name five things you see, four you feel, three you hear, and allow unfinished tasks to wait cleanly on paper until tomorrow morning.',
      },
    ],
  },
];

export interface StorePerkItem {
  id: string;
  title: string;
  category: 'App Perk' | 'Verified Partner Link';
  costCoins: number;
  priceLabel: string;
  description: string;
}

export const STORE_PERKS: StorePerkItem[] = [
  {
    id: 'perk-bell',
    title: 'Resonant Brass Temple Bell Tone Pack',
    category: 'App Perk',
    costCoins: 30,
    priceLabel: '30 Growth Coins',
    description: 'Unlocks harmonic chime presets in Chanting & Focus Mode (earned strictly through daily growth tasks).',
  },
  {
    id: 'perk-journal-prompt',
    title: '30-Day Gratitude & Values Journal Prompts',
    category: 'App Perk',
    costCoins: 50,
    priceLabel: '50 Growth Coins',
    description: 'Adds curated daily reflection prompts tailored to your chosen spiritual or atheist path.',
  },
  {
    id: 'partner-books',
    title: 'Verified Public-Domain & Scholar Editions Directory',
    category: 'Verified Partner Link',
    costCoins: 0,
    priceLabel: 'Transparent External Catalogue',
    description: 'Direct links to verified educational publishers—true retail prices shown, zero miracle claims.',
  },
];

export const WALLPAPER_CATALOG: WallpaperCatalogItem[] = [
  {
    id: 'wp-krishna',
    title: 'Sri Krishna — Kadamba Twilight Flute',
    deityOrSubject: 'Lord Krishna',
    tradition: 'hindu',
    categoryLabel: 'Hindu · Classical Painting',
    aspect: '3:4',
    imageUrl: '/src/assets/images/wallpaper_krishna_1797426406639.jpg',
    caption: 'Calm twilight beside the lotus pond with sacred flute and brass oil lamp.',
    licenseNote: 'Original Pathlight Devotional Artwork',
  },
  {
    id: 'wp-ganapathi',
    title: 'Sri Ganapathi — Lotus Sanctum',
    deityOrSubject: 'Lord Ganesha',
    tradition: 'hindu',
    categoryLabel: 'Hindu · Classical Painting',
    aspect: '3:4',
    imageUrl: '/src/assets/images/wallpaper_ganapathi_1797426404915.jpg',
    caption: 'Seated gracefully on a blooming lotus surrounded by marigold garlands and brass lamps.',
    licenseNote: 'Original Pathlight Devotional Artwork',
  },
  {
    id: 'wp-venkateswara',
    title: 'Sri Venkateswara — Tirumala Sanctum',
    deityOrSubject: 'Lord Venkateswara (Balaji)',
    tradition: 'hindu',
    categoryLabel: 'Hindu · South Indian Temple Art',
    aspect: '3:4',
    imageUrl: '/src/assets/images/wallpaper_venkateswara_1797426407025.jpg',
    caption: 'Adorned with fresh tulsi and jasmine garlands in warm lamp illumination.',
    licenseNote: 'Original Pathlight Devotional Artwork',
  },
  {
    id: 'wp-shiva',
    title: 'Lord Shiva — Himalayan Sunrise Meditation',
    deityOrSubject: 'Lord Shiva',
    tradition: 'hindu',
    categoryLabel: 'Hindu · Classical Painting',
    aspect: '3:4',
    imageUrl: '/src/assets/images/wallpaper_shiva_himalaya_1797426407060.jpg',
    caption: 'Still meditation above snowy peaks and a serene mountain river at dawn.',
    licenseNote: 'Original Pathlight Devotional Artwork',
  },
  {
    id: 'wp-buddha',
    title: 'Gautama Buddha — Bodhi Tree Dawn',
    deityOrSubject: 'Gautama Buddha',
    tradition: 'buddhist',
    categoryLabel: 'Buddhist · Classical Painting',
    aspect: '3:4',
    imageUrl: '/src/assets/images/wallpaper_buddha_1797426407443.jpg',
    caption: 'Quiet mindfulness beneath the Bodhi tree overlooking calm lotus waters.',
    licenseNote: 'Original Pathlight Artwork',
  },
  {
    id: 'wp-mosque-calligraphy',
    title: 'Sacred Mosque Courtyard & Geometric Art',
    deityOrSubject: 'Islamic Architecture & Arabesque',
    tradition: 'muslim',
    categoryLabel: 'Islam · Calligraphy & Architecture',
    aspect: '16:9',
    imageUrl: '/src/assets/images/wallpaper_islamic_calligraphy_1797426408355.jpg',
    caption: 'Tranquil white marble arches and lantern reflections; respectfully free of human portraits.',
    licenseNote: 'Original Pathlight Architectural Artwork',
  },
  {
    id: 'wp-mallanna',
    title: 'Komuravelli Mallanna — Sacred Trishul Crest',
    deityOrSubject: 'Sri Mallikarjuna Swamy (Mallanna)',
    tradition: 'hindu',
    categoryLabel: 'Regional · Telangana & Deccan',
    aspect: '3:4',
    palette: { bgTop: '#1E293B', bgBottom: '#0F172A', accent: '#EAB308', text: '#FEF9C3' },
    motif: 'trishul',
    caption: 'Honoring Komuravelli Mallanna devotion—courage, dharma, and rural stewardship.',
    licenseNote: 'Original Pathlight Vector Wallpaper',
  },
  {
    id: 'wp-maisamma',
    title: 'Maisamma Devi — Sacred Lotus & Lamp',
    deityOrSubject: 'Maisamma Ammavaru',
    tradition: 'hindu',
    categoryLabel: 'Regional · Telangana Gramadevata',
    aspect: '3:4',
    palette: { bgTop: '#451A03', bgBottom: '#1C1917', accent: '#F59E0B', text: '#FEF3C7' },
    motif: 'lotus',
    caption: 'Honoring regional Gramadevata traditions of motherly protection and harvest gratitude.',
    licenseNote: 'Original Pathlight Vector Wallpaper',
  },
  {
    id: 'wp-ayyappa',
    title: 'Swami Ayyappa — Eighteen Sacred Steps & Jyothi',
    deityOrSubject: 'Lord Ayyappa',
    tradition: 'hindu',
    categoryLabel: 'Regional · Kerala & Sabarimala',
    aspect: '3:4',
    palette: { bgTop: '#064E3B', bgBottom: '#022C22', accent: '#FBBF24', text: '#ECFDF5' },
    motif: 'lamp',
    caption: 'Inspired by Sabarimala discipline, equality, and calm devotion.',
    licenseNote: 'Original Pathlight Vector Wallpaper',
  },
  {
    id: 'wp-sai-baba',
    title: 'Shirdi Sai Baba — Shraddha & Saburi Lamp',
    deityOrSubject: 'Shirdi Sai Baba',
    tradition: 'hindu',
    categoryLabel: 'Interfaith · Shirdi Tradition',
    aspect: '3:4',
    palette: { bgTop: '#292524', bgBottom: '#1C1917', accent: '#FB923C', text: '#FFEDD5' },
    motif: 'lamp',
    caption: 'Faith with patience (Shraddha & Saburi) and harmony across all communities.',
    licenseNote: 'Original Pathlight Vector Wallpaper',
  },
  {
    id: 'wp-hanuman',
    title: 'Sri Hanuman — Dawn of Courage & Seva',
    deityOrSubject: 'Lord Hanuman',
    tradition: 'hindu',
    categoryLabel: 'Hindu · Courage & Selfless Service',
    aspect: '3:4',
    palette: { bgTop: '#7C2D12', bgBottom: '#27120A', accent: '#FDBA74', text: '#FFF7ED' },
    motif: 'gada',
    caption: 'Steadfast courage, humility, and selfless service at sunrise.',
    licenseNote: 'Original Pathlight Vector Wallpaper',
  },
  {
    id: 'wp-christian-peace',
    title: 'Gospel Peace — Olive Branch Sanctuary',
    deityOrSubject: 'Christian Peace Emblem',
    tradition: 'christian',
    categoryLabel: 'Christian · Gospel Reflection',
    aspect: '3:4',
    palette: { bgTop: '#1E3A5F', bgBottom: '#0F172A', accent: '#E2E8F0', text: '#F8FAFC' },
    motif: 'cross',
    caption: 'Blessed are the peacemakers — calm reflection on grace and forgiveness.',
    licenseNote: 'Original Pathlight Vector Wallpaper',
  },
  {
    id: 'wp-sikh-ikonkar',
    title: 'Ik Onkar — Golden Sarovar Horizon',
    deityOrSubject: 'Sikh Heritage & Ik Onkar',
    tradition: 'sikh',
    categoryLabel: 'Sikh · Gurbani Calligraphy',
    aspect: '3:4',
    palette: { bgTop: '#1E293B', bgBottom: '#0B132B', accent: '#F59E0B', text: '#FEF3C7' },
    motif: 'ik_onkar',
    caption: 'Honest effort, sharing with all, and inner fearlessness.',
    licenseNote: 'Original Pathlight Vector Wallpaper',
  },
  {
    id: 'wp-jain-ahimsa',
    title: 'Ahimsa — Non-Violence & Mutual Care',
    deityOrSubject: 'Jain Ahimsa Emblem',
    tradition: 'jain',
    categoryLabel: 'Jain · Ahimsa Art',
    aspect: '3:4',
    palette: { bgTop: '#134E4A', bgBottom: '#042F2E', accent: '#5EEAD4', text: '#F0FDFA' },
    motif: 'ahimsa',
    caption: 'Parasparopagraho Jivanam — all living beings sustain one another.',
    licenseNote: 'Original Pathlight Vector Wallpaper',
  },
  {
    id: 'wp-secular-horizon',
    title: 'Still Horizon — Reason & Inner Clarity',
    deityOrSubject: 'Atheist Mindfulness',
    tradition: 'none',
    categoryLabel: 'Atheist · Minimalist Geometry',
    aspect: '3:4',
    palette: { bgTop: '#0F172A', bgBottom: '#1E293B', accent: '#94A3B8', text: '#F1F5F9' },
    motif: 'compass',
    caption: 'Steady attention, curiosity, and quiet daily resilience.',
    licenseNote: 'Original Pathlight Vector Wallpaper',
  },
];

export interface ChantingPreset {
  id: string;
  phrase: string;
  meaning: string;
  category?: string;
  recommendedTarget: number;
  isTasbihCycle?: boolean;
}

export interface ReligionChantingConfig {
  modeTitle: string;
  unitName: string;
  tapLabel: string;
  helperNote: string;
  defaultTarget: number;
  targets: { value: number; label: string }[];
  presets: ChantingPreset[];
}

export const CHANTING_BY_RELIGION: Record<ReligionId, ReligionChantingConfig> = {
  hindu: {
    modeTitle: 'All Hindu Mantras & 108 Mala Japa',
    unitName: 'Mala Beads',
    tapLabel: 'Tap Mala Bead',
    helperNote: 'Complete collection of Vedic, Shanti, Healing, Wisdom, Strength, Prosperity & Bhakti mantras with 108-bead japa.',
    defaultTarget: 108,
    targets: [
      { value: 27, label: '27 (Quarter Mala)' },
      { value: 54, label: '54 (Half Mala)' },
      { value: 108, label: '108 (Full Mala)' },
    ],
    presets: [
      {
        id: 'h-gayatri',
        phrase: 'Om Bhur Bhuvah Svah · Tat Savitur Varenyam (Gayatri Mantra)',
        meaning: 'Supreme Vedic mantra for intellect, clarity, and illumination',
        category: 'Wisdom & Study',
        recommendedTarget: 108,
      },
      {
        id: 'h-mrityunjaya',
        phrase: 'Om Tryambakam Yajamahe Sugandhim Pushtivardhanam (Maha Mrityunjaya)',
        meaning: 'Ancient Vedic healing mantra for strength, health, and fearlessness',
        category: 'Healing & Health',
        recommendedTarget: 108,
      },
      {
        id: 'h-shiva',
        phrase: 'Om Namah Shivaya',
        meaning: 'Panchakshari mantra for inner stillness, detachment, and balance',
        category: 'Peace & Calm',
        recommendedTarget: 108,
      },
      {
        id: 'h-krishna',
        phrase: 'Om Namo Bhagavate Vasudevaya',
        meaning: 'Dwadasakshari mantra of calm devotion, duty, and peace',
        category: 'Devotion & Gratitude',
        recommendedTarget: 108,
      },
      {
        id: 'h-narayana',
        phrase: 'Om Namo Narayanaya',
        meaning: 'Ashtakshari Vaishnava mantra for peace and surrender',
        category: 'Devotion & Gratitude',
        recommendedTarget: 108,
      },
      {
        id: 'h-hare-krishna',
        phrase: 'Hare Krishna Hare Krishna Krishna Krishna Hare Hare · Hare Rama',
        meaning: 'Maha Mantra for joyful kirtan and loving remembrance',
        category: 'Devotion & Gratitude',
        recommendedTarget: 108,
      },
      {
        id: 'h-ram-taraka',
        phrase: 'Sri Rama Jaya Rama Jaya Jaya Rama',
        meaning: 'Taraka mantra for steadiness of heart, courage, and dharma',
        category: 'Courage & Strength',
        recommendedTarget: 108,
      },
      {
        id: 'h-ganapathi',
        phrase: 'Om Ganapataye Namah',
        meaning: 'Clarity and calm focus before new beginnings, exams, or work',
        category: 'Wisdom & Study',
        recommendedTarget: 54,
      },
      {
        id: 'h-vakratunda',
        phrase: 'Vakratunda Mahakaya Suryakoti Samaprabha',
        meaning: 'Ganesha invocation to remove inner obstacles and distraction',
        category: 'Wisdom & Study',
        recommendedTarget: 27,
      },
      {
        id: 'h-saraswati',
        phrase: 'Om Aim Saraswatyai Namah',
        meaning: 'Bija & devotion mantra for learning, memory, music, and speech',
        category: 'Wisdom & Study',
        recommendedTarget: 108,
      },
      {
        id: 'h-lakshmi',
        phrase: 'Om Shrim Mahalakshmyai Namah',
        meaning: 'Gratitude, honest abundance, and peaceful household harmony',
        category: 'Prosperity & Clarity',
        recommendedTarget: 108,
      },
      {
        id: 'h-durga',
        phrase: 'Om Aim Hrim Klim Chamundaye Vichche (Navarna Mantra)',
        meaning: 'Shakti mantra for inner resilience, focus, and ethical courage',
        category: 'Courage & Strength',
        recommendedTarget: 108,
      },
      {
        id: 'h-hanuman',
        phrase: 'Om Hanumate Namah (or Om Sri Anjaneyaya Namah)',
        meaning: 'Strength, humility, fearless courage, and selfless service',
        category: 'Courage & Strength',
        recommendedTarget: 108,
      },
      {
        id: 'h-surya',
        phrase: 'Om Suryaya Namah',
        meaning: 'Morning gratitude for sunlight, vitality, and energy',
        category: 'Healing & Health',
        recommendedTarget: 27,
      },
      {
        id: 'h-dhanvantari',
        phrase: 'Om Namo Bhagavate Vasudevaya Dhanvantaraye',
        meaning: 'Traditional Ayurveda prayer for recovery and gentle care',
        category: 'Healing & Health',
        recommendedTarget: 54,
      },
      {
        id: 'h-asatoma',
        phrase: 'Asato Ma Sadgamaya · Tamaso Ma Jyotirgamaya',
        meaning: 'Brihadaranyaka Upanishad prayer from darkness to clarity & truth',
        category: 'Peace & Calm',
        recommendedTarget: 27,
      },
      {
        id: 'h-sahana',
        phrase: 'Om Sahana Vavatu Sahana Bhunaktu (Shanti Mantra)',
        meaning: 'Vedic study mantra for harmony between teacher and learner',
        category: 'Wisdom & Study',
        recommendedTarget: 27,
      },
      {
        id: 'h-lokah',
        phrase: 'Lokah Samastah Sukhino Bhavantu',
        meaning: 'May all beings everywhere live in peace, safety, and happiness',
        category: 'Peace & Calm',
        recommendedTarget: 54,
      },
      {
        id: 'h-mallanna',
        phrase: 'Om Mallikarjunaya Namah (Jai Mallanna)',
        meaning: 'Deccan & Telangana regional Mallanna devotion',
        category: 'Devotion & Gratitude',
        recommendedTarget: 108,
      },
      {
        id: 'h-sai',
        phrase: 'Om Sri Sai Ram',
        meaning: 'Shraddha (faith) and Saburi (patience)',
        category: 'Peace & Calm',
        recommendedTarget: 108,
      },
      {
        id: 'h-ayyappa',
        phrase: 'Swamiye Saranam Ayyappa',
        meaning: 'Discipline, humility, and equality across Sabarimala pilgrimage',
        category: 'Courage & Strength',
        recommendedTarget: 108,
      },
      {
        id: 'h-shanti',
        phrase: 'Om Shanti Shanti Shanti',
        meaning: 'Universal peace in body, mind, and environment',
        category: 'Peace & Calm',
        recommendedTarget: 27,
      },
    ],
  },
  muslim: {
    modeTitle: 'Tasbih, Dhikr & Daily Duas',
    unitName: 'Tasbih Beads',
    tapLabel: 'Tap Tasbih Bead',
    helperNote: 'Count SubhanAllah, Alhamdulillah, Allahu Akbar (33-33-34), Istighfar, Study & Peace Duas.',
    defaultTarget: 33,
    targets: [
      { value: 33, label: '33 (Single Tasbih)' },
      { value: 99, label: '99 (Full Misbaha)' },
      { value: 100, label: '100 (33+33+34 / Istighfar)' },
    ],
    presets: [
      {
        id: 'm-fatimah',
        phrase: 'Tasbih Fatimah (SubhanAllah · Alhamdulillah · Allahu Akbar)',
        meaning: '33x SubhanAllah, 33x Alhamdulillah, 34x Allahu Akbar',
        category: 'Devotion & Gratitude',
        recommendedTarget: 100,
        isTasbihCycle: true,
      },
      {
        id: 'm-subhan',
        phrase: 'SubhanAllah',
        meaning: 'Glory be to God — awe and gratitude',
        category: 'Devotion & Gratitude',
        recommendedTarget: 33,
      },
      {
        id: 'm-alhamd',
        phrase: 'Alhamdulillah',
        meaning: 'All praise and thanks belong to God',
        category: 'Devotion & Gratitude',
        recommendedTarget: 33,
      },
      {
        id: 'm-akbar',
        phrase: 'Allahu Akbar',
        meaning: 'God is Greater — humility above daily worry',
        category: 'Courage & Strength',
        recommendedTarget: 33,
      },
      {
        id: 'm-istighfar',
        phrase: 'Astaghfirullah',
        meaning: 'Seeking forgiveness and gentle self-renewal',
        category: 'Peace & Calm',
        recommendedTarget: 100,
      },
      {
        id: 'm-tahlil',
        phrase: 'La ilaha illallah',
        meaning: 'Remembrance of Unity and calm trust',
        category: 'Peace & Calm',
        recommendedTarget: 99,
      },
      {
        id: 'm-bihamdihi',
        phrase: 'SubhanAllahi wa bihamdihi, SubhanAllahil Azeem',
        meaning: 'Light on the tongue, peaceful remembrance of the Merciful',
        category: 'Peace & Calm',
        recommendedTarget: 100,
      },
      {
        id: 'm-hawla',
        phrase: 'La hawla wa la quwwata illa billah',
        meaning: 'Strength and perseverance come only with God’s help',
        category: 'Courage & Strength',
        recommendedTarget: 33,
      },
      {
        id: 'm-ilma',
        phrase: 'Rabbi Zidni Ilma',
        meaning: 'Quranic Dua: "My Lord, increase me in beneficial knowledge"',
        category: 'Wisdom & Study',
        recommendedTarget: 33,
      },
      {
        id: 'm-shifa',
        phrase: 'Allahumma Rabban-nas Adhhibil-ba’sa washfi',
        meaning: 'Traditional prayer asking for healing, comfort, and mercy',
        category: 'Healing & Health',
        recommendedTarget: 33,
      },
    ],
  },
  christian: {
    modeTitle: 'Rosary, Psalms & Contemplative Prayers',
    unitName: 'Prayer Beads',
    tapLabel: 'Tap Prayer Bead',
    helperNote: 'Supports Rosary decades (10 beads), Jesus Prayer knots (33 or 50), Psalms, and centering prayer.',
    defaultTarget: 33,
    targets: [
      { value: 10, label: '10 (One Rosary Decade)' },
      { value: 33, label: '33 (Jesus Prayer Knot)' },
      { value: 50, label: '50 (Five Decades)' },
    ],
    presets: [
      {
        id: 'c-jesus-prayer',
        phrase: 'Lord Jesus Christ, have mercy on me',
        meaning: 'Ancient contemplative breath prayer of humility and peace',
        category: 'Peace & Calm',
        recommendedTarget: 33,
      },
      {
        id: 'c-decade',
        phrase: 'Hail Mary (Rosary Decade)',
        meaning: 'Ten-bead meditative decade on grace and compassion',
        category: 'Devotion & Gratitude',
        recommendedTarget: 10,
      },
      {
        id: 'c-maranatha',
        phrase: 'Maranatha — Come, Lord, bring peace',
        meaning: 'Quiet centering prayer synced with calm breathing',
        category: 'Peace & Calm',
        recommendedTarget: 33,
      },
      {
        id: 'c-psalm',
        phrase: 'The Lord is my Shepherd; I shall not want',
        meaning: 'Psalm 23 trust and steadiness in anxious hours',
        category: 'Healing & Health',
        recommendedTarget: 10,
      },
      {
        id: 'c-francis',
        phrase: 'Lord, make me an instrument of Your peace',
        meaning: 'Prayer of St. Francis for forgiveness, hope, and kindness',
        category: 'Peace & Calm',
        recommendedTarget: 10,
      },
      {
        id: 'c-glory',
        phrase: 'Glory be to God — Now and Forever',
        meaning: 'Gratitude and Doxology breath remembrance',
        category: 'Devotion & Gratitude',
        recommendedTarget: 33,
      },
      {
        id: 'c-wisdom',
        phrase: 'Grant me wisdom, courage, and a calm heart today',
        meaning: 'Prayer for clarity in study, decisions, and work',
        category: 'Wisdom & Study',
        recommendedTarget: 10,
      },
    ],
  },
  buddhist: {
    modeTitle: 'Buddhist Mantras, Mala & Metta Recitation',
    unitName: 'Bodhi Mala',
    tapLabel: 'Tap Mala Bead',
    helperNote: 'Traditional 108-bead Compassion, Healing, Wisdom & Metta (loving-kindness) mantras.',
    defaultTarget: 108,
    targets: [
      { value: 27, label: '27 (Quarter Mala)' },
      { value: 54, label: '54 (Half Mala)' },
      { value: 108, label: '108 (Full Bodhi Mala)' },
    ],
    presets: [
      {
        id: 'b-mani',
        phrase: 'Om Mani Padme Hum',
        meaning: 'Avalokiteshvara mantra of boundless compassion and wisdom',
        category: 'Peace & Calm',
        recommendedTarget: 108,
      },
      {
        id: 'b-buddha',
        phrase: 'Namo Buddhaya',
        meaning: 'Homage to awakening, clarity, and non-harm',
        category: 'Devotion & Gratitude',
        recommendedTarget: 108,
      },
      {
        id: 'b-medicine',
        phrase: 'Tayatha Om Bekanze Bekanze Maha Bekanze',
        meaning: 'Medicine Buddha healing mantra for relief from suffering',
        category: 'Healing & Health',
        recommendedTarget: 108,
      },
      {
        id: 'b-tara',
        phrase: 'Om Tare Tuttare Ture Svaha',
        meaning: 'Green Tara mantra for swift compassion, safety, and courage',
        category: 'Courage & Strength',
        recommendedTarget: 108,
      },
      {
        id: 'b-heart',
        phrase: 'Gate Gate Paragate Parasamgate Bodhi Svaha',
        meaning: 'Heart Sutra mantra of liberating insight and wisdom',
        category: 'Wisdom & Study',
        recommendedTarget: 54,
      },
      {
        id: 'b-metta',
        phrase: 'Sabbe Satta Sukhita Hontu',
        meaning: 'May all beings be peaceful, safe, and free from suffering',
        category: 'Peace & Calm',
        recommendedTarget: 54,
      },
      {
        id: 'b-refuge',
        phrase: 'Buddham Saranam Gacchami',
        meaning: 'Taking refuge in wisdom, truth, and supportive community',
        category: 'Wisdom & Study',
        recommendedTarget: 27,
      },
    ],
  },
  sikh: {
    modeTitle: 'Naam Simran, Mool Mantar & Waheguru Jaap',
    unitName: 'Simran Mala',
    tapLabel: 'Tap Simran Bead',
    helperNote: 'Steady Waheguru Simran, Mool Mantar, and Gurbani remembrance with humility and service.',
    defaultTarget: 108,
    targets: [
      { value: 27, label: '27 (Short Simran)' },
      { value: 54, label: '54 (Half Mala)' },
      { value: 108, label: '108 (Full Simran)' },
    ],
    presets: [
      {
        id: 's-waheguru',
        phrase: 'Waheguru',
        meaning: 'Wondrous Remover of Darkness — steady Simran',
        category: 'Peace & Calm',
        recommendedTarget: 108,
      },
      {
        id: 's-satnam',
        phrase: 'Satnam Waheguru',
        meaning: 'True Name, calm remembrance in daily work',
        category: 'Devotion & Gratitude',
        recommendedTarget: 108,
      },
      {
        id: 's-ikonkar',
        phrase: 'Ik Onkar Satnam Karta Purakh Nirbhau Nirvair',
        meaning: 'Mool Mantar — One Creator, Truth, Without Fear, Without Enmity',
        category: 'Courage & Strength',
        recommendedTarget: 27,
      },
      {
        id: 's-sarbat',
        phrase: 'Nanak Naam Chardi Kala, Tere Bhane Sarbat Da Bhala',
        meaning: 'Rising spirits and goodwill for all humanity',
        category: 'Peace & Calm',
        recommendedTarget: 27,
      },
      {
        id: 's-sukhmani',
        phrase: 'Sukhmani Sukh Amrit Prabh Naam',
        meaning: 'Peace of Mind — Nectar of the Divine Name (Sukhmani Sahib)',
        category: 'Healing & Health',
        recommendedTarget: 54,
      },
      {
        id: 's-fateh',
        phrase: 'Waheguru Ji Ka Khalsa, Waheguru Ji Ki Fateh',
        meaning: 'Steadfast courage, integrity, and gratitude',
        category: 'Courage & Strength',
        recommendedTarget: 27,
      },
    ],
  },
  jain: {
    modeTitle: 'Navkar Mantra, Bhaktamar & Samayik Jaap',
    unitName: 'Navkar Mala',
    tapLabel: 'Tap Navkar Bead',
    helperNote: 'Complete Navkar Mantra, Bhaktamar Peace, Forgiveness, and Ahimsa contemplation.',
    defaultTarget: 108,
    targets: [
      { value: 9, label: '9 (Sacred Nine)' },
      { value: 27, label: '27 (Quarter Mala)' },
      { value: 108, label: '108 (Full Mala)' },
    ],
    presets: [
      {
        id: 'j-navkar',
        phrase: 'Namo Arihantanam · Namo Siddhanam · Namo Ayariyanam (Navkar Mantra)',
        meaning: 'Supreme Jain mantra bowing to enlightened souls and teachers',
        category: 'Devotion & Gratitude',
        recommendedTarget: 9,
      },
      {
        id: 'j-micchami',
        phrase: 'Micchami Dukkadam',
        meaning: 'Seeking forgiveness from all beings for any harm done',
        category: 'Peace & Calm',
        recommendedTarget: 27,
      },
      {
        id: 'j-ahimsa',
        phrase: 'Parasparopagraho Jivanam',
        meaning: 'All life is sustained by mutual support and kindness',
        category: 'Wisdom & Study',
        recommendedTarget: 27,
      },
      {
        id: 'j-arham',
        phrase: 'Om Hrim Arham Namah',
        meaning: 'Peaceful inner clarity and non-attachment',
        category: 'Peace & Calm',
        recommendedTarget: 108,
      },
      {
        id: 'j-uvasaggaharam',
        phrase: 'Uvasaggaharam Pasam Pasam Vandami Kamma-ghana-mukkam',
        meaning: 'Ancient Prakrit hymn for overcoming distress and finding calm',
        category: 'Healing & Health',
        recommendedTarget: 27,
      },
    ],
  },
  other: {
    modeTitle: 'Universal Mantras, Prayer & Gratitude Counter',
    unitName: 'Reflection Beads',
    tapLabel: 'Tap Counter',
    helperNote: 'Flexible mantra, prayer, blessing, or gratitude repetition counter for any personal faith.',
    defaultTarget: 54,
    targets: [
      { value: 27, label: '27 Rounds' },
      { value: 54, label: '54 Rounds' },
      { value: 108, label: '108 Rounds' },
    ],
    presets: [
      {
        id: 'o-peace',
        phrase: 'May peace, kindness, and wisdom guide my steps',
        meaning: 'Universal aspiration for calm conduct',
        category: 'Peace & Calm',
        recommendedTarget: 27,
      },
      {
        id: 'o-gratitude',
        phrase: 'Thank you for this breath and another chance to do good',
        meaning: 'Simple daily gratitude reminder',
        category: 'Devotion & Gratitude',
        recommendedTarget: 54,
      },
      {
        id: 'o-strength',
        phrase: 'Grant me courage for what I face and gentleness toward all',
        meaning: 'Daily resilience & compassion prayer',
        category: 'Courage & Strength',
        recommendedTarget: 27,
      },
      {
        id: 'o-healing',
        phrase: 'May body and mind heal in patience and light',
        meaning: 'Universal restorative prayer',
        category: 'Healing & Health',
        recommendedTarget: 27,
      },
    ],
  },
  none: {
    modeTitle: 'Atheist Mindful Breath & Focus Counter',
    unitName: 'Breath Cycles',
    tapLabel: 'Tap Breath Cycle',
    helperNote: 'Atheist breath-counting, nervous-system regulation, and cognitive grounding—strictly non-religious.',
    defaultTarget: 20,
    targets: [
      { value: 10, label: '10 Cycles (Quick Reset)' },
      { value: 20, label: '20 Cycles (Calm Focus)' },
      { value: 30, label: '30 Cycles (Deep Session)' },
    ],
    presets: [
      {
        id: 'n-breath',
        phrase: '4-2-6 Slow Exhale Cycle',
        meaning: 'Paced breathing to settle heart rate and tension',
        category: 'Breath & Focus',
        recommendedTarget: 10,
      },
      {
        id: 'n-box',
        phrase: '4-4-4-4 Box Breathing Reset',
        meaning: 'Equal inhale, hold, exhale, hold for steady focus before study or work',
        category: 'Breath & Focus',
        recommendedTarget: 10,
      },
      {
        id: 'n-ground',
        phrase: 'Quiet Present-Moment Check-In',
        meaning: 'Notice breath and posture without self-judgment',
        category: 'Peace & Calm',
        recommendedTarget: 20,
      },
      {
        id: 'n-compassion',
        phrase: 'May I meet today with patience, reason, and clarity',
        meaning: 'Evidence-based self-compassion cue',
        category: 'Wisdom & Study',
        recommendedTarget: 20,
      },
      {
        id: 'n-muscle',
        phrase: 'Drop shoulders, unclench jaw, soften gaze',
        meaning: 'Somatic muscle-release check-in on every count',
        category: 'Healing & Health',
        recommendedTarget: 15,
      },
    ],
  },
};

export type SoftToneSynthesis =
  | 'tanpura'
  | 'temple-chime'
  | 'flute-breeze'
  | 'courtyard-breeze'
  | 'warm-hum'
  | 'night-stillness'
  | 'cathedral-pad'
  | 'evening-vespers'
  | 'singing-bowl'
  | 'monastery-rain'
  | 'kirtan-harmonium'
  | 'samayik-silence'
  | 'binaural-focus'
  | 'soft-rain';

export interface SoftToneOption {
  id: string;
  label: string;
  description: string;
  synthesis: SoftToneSynthesis;
  tapStyle: 'bowl' | 'bead' | 'harp' | 'pure';
  tradition: ReligionId;
}

export const SOFT_TONES_BY_RELIGION: Record<ReligionId, SoftToneOption[]> = {
  hindu: [
    {
      id: 'h-tanpura',
      label: 'Warm Tanpura Drone (Sa–Pa)',
      description: 'Traditional soft Sa–Pa–Sa tanpura shimmer for japa & dhyana',
      synthesis: 'tanpura',
      tapStyle: 'bowl',
      tradition: 'hindu',
    },
    {
      id: 'h-bansuri',
      label: 'Soft Bansuri & Night Breeze',
      description: 'Airy Vrindavan flute overtone layered with gentle evening wind',
      synthesis: 'flute-breeze',
      tapStyle: 'bowl',
      tradition: 'hindu',
    },
    {
      id: 'h-ghanta',
      label: 'Distant Temple Bell & River',
      description: 'Soft resonant bronze overtone over calm flowing water',
      synthesis: 'temple-chime',
      tapStyle: 'bowl',
      tradition: 'hindu',
    },
    {
      id: 'h-om-hum',
      label: '136.1 Hz Om Earth Hum',
      description: 'Deep grounded harmonic tone for quiet mantra repetition',
      synthesis: 'warm-hum',
      tapStyle: 'bowl',
      tradition: 'hindu',
    },
  ],
  muslim: [
    {
      id: 'm-courtyard',
      label: 'Masjid Courtyard Breeze & Fountain',
      description: 'Gentle filtered night air and soft water murmur—no musical instruments',
      synthesis: 'courtyard-breeze',
      tapStyle: 'bead',
      tradition: 'muslim',
    },
    {
      id: 'm-stillness',
      label: 'Tahajjud Night Stillness',
      description: 'Ultra-quiet deep harmonic stillness for late-night Dhikr & Tasbih',
      synthesis: 'night-stillness',
      tapStyle: 'bead',
      tradition: 'muslim',
    },
    {
      id: 'm-hum',
      label: 'Calm Breath & Soft Hum',
      description: 'Gentle breath-paced warm resonance to steady SubhanAllah & Istighfar',
      synthesis: 'warm-hum',
      tapStyle: 'bead',
      tradition: 'muslim',
    },
    {
      id: 'm-rain',
      label: 'Mercy Rain (Barakah Wash)',
      description: 'Soft natural rainfall soundscape for quiet reflection and dua',
      synthesis: 'soft-rain',
      tapStyle: 'bead',
      tradition: 'muslim',
    },
  ],
  christian: [
    {
      id: 'c-cathedral',
      label: 'Sanctuary Choir Fifths',
      description: 'Warm cathedral organ fifths pad for Rosary & contemplative prayer',
      synthesis: 'cathedral-pad',
      tapStyle: 'harp',
      tradition: 'christian',
    },
    {
      id: 'c-vespers',
      label: 'Evening Vespers Harp',
      description: 'Soft warm string-fifth harmonics suited to Psalm 23 & Jesus Prayer',
      synthesis: 'evening-vespers',
      tapStyle: 'harp',
      tradition: 'christian',
    },
    {
      id: 'c-rain',
      label: 'Cloister Garden Rain',
      description: 'Peaceful monastic rain wash for quiet centering prayer',
      synthesis: 'soft-rain',
      tapStyle: 'harp',
      tradition: 'christian',
    },
    {
      id: 'c-stillness',
      label: 'Dawn Contemplative Stillness',
      description: 'Low, hushed harmonic pad for silent prayer and reflection',
      synthesis: 'night-stillness',
      tapStyle: 'harp',
      tradition: 'christian',
    },
  ],
  buddhist: [
    {
      id: 'b-bowl',
      label: 'Bodhi Singing Bowl',
      description: 'Warm Tibetan bronze bowl harmonics pulsing gently with breath',
      synthesis: 'singing-bowl',
      tapStyle: 'bowl',
      tradition: 'buddhist',
    },
    {
      id: 'b-monastery-rain',
      label: 'Monastery Rain & Distant Chime',
      description: 'Soft mountain rainfall with subtle meditative bell shimmer',
      synthesis: 'monastery-rain',
      tapStyle: 'bowl',
      tradition: 'buddhist',
    },
    {
      id: 'b-wind',
      label: 'Himalayan Wind & Flute Overtones',
      description: 'Spacious open fifths with soft mountain wind for Metta recitation',
      synthesis: 'flute-breeze',
      tapStyle: 'bowl',
      tradition: 'buddhist',
    },
  ],
  sikh: [
    {
      id: 's-harmonium',
      label: 'Soft Harmonium Simran Pad',
      description: 'Warm steady Gurbani-inspired reed fifths for Waheguru Simran',
      synthesis: 'kirtan-harmonium',
      tapStyle: 'bowl',
      tradition: 'sikh',
    },
    {
      id: 's-tanpura',
      label: 'Amrit Vela Tanpura & Sarovar',
      description: 'Pre-dawn tanpura drone with subtle water stillness',
      synthesis: 'tanpura',
      tapStyle: 'bowl',
      tradition: 'sikh',
    },
    {
      id: 's-hum',
      label: 'Ik Onkar Breath Stillness',
      description: 'Centered warm drone paced for calm Naam Simran',
      synthesis: 'warm-hum',
      tapStyle: 'bowl',
      tradition: 'sikh',
    },
  ],
  jain: [
    {
      id: 'j-samayik',
      label: 'Samayik Equanimity Tone',
      description: 'Ultra-gentle minimal pulse designed for quiet Navkar Jaap',
      synthesis: 'samayik-silence',
      tapStyle: 'bowl',
      tradition: 'jain',
    },
    {
      id: 'j-chime',
      label: 'Temple Chime & Pure Air',
      description: 'Soft resonant overtone with tranquil air stillness',
      synthesis: 'temple-chime',
      tapStyle: 'bowl',
      tradition: 'jain',
    },
    {
      id: 'j-stillness',
      label: 'Ahimsa Quiet Stillness',
      description: 'Low calming silence-supporting tone with zero harshness',
      synthesis: 'night-stillness',
      tapStyle: 'pure',
      tradition: 'jain',
    },
  ],
  other: [
    {
      id: 'o-warm-hum',
      label: 'Universal Warm Resonance',
      description: 'Calm open-fifth harmonic pad suited for any prayer or blessing',
      synthesis: 'warm-hum',
      tapStyle: 'pure',
      tradition: 'other',
    },
    {
      id: 'o-rain',
      label: 'Peaceful Garden Rain',
      description: 'Soft natural rain backdrop for gratitude and quiet reflection',
      synthesis: 'soft-rain',
      tapStyle: 'pure',
      tradition: 'other',
    },
    {
      id: 'o-binaural',
      label: '432 Hz Calm Focus Wash',
      description: 'Gentle harmonic tone to anchor slow breathing and presence',
      synthesis: 'binaural-focus',
      tapStyle: 'pure',
      tradition: 'other',
    },
  ],
  none: [
    {
      id: 'n-binaural',
      label: 'Alpha Breath Focus (432 Hz)',
      description: 'Gentle low-frequency harmonic tone for paced cognitive breathing',
      synthesis: 'binaural-focus',
      tapStyle: 'pure',
      tradition: 'none',
    },
    {
      id: 'n-rain',
      label: 'Soft White-Pink Rain Wash',
      description: 'Filtered natural rain soundscape to mask room distractions',
      synthesis: 'soft-rain',
      tapStyle: 'pure',
      tradition: 'none',
    },
    {
      id: 'n-stillness',
      label: 'Deep Quiet Grounding',
      description: 'Minimal low-frequency stillness tone for eyes-closed reset',
      synthesis: 'night-stillness',
      tapStyle: 'pure',
      tradition: 'none',
    },
  ],
};

export const ALL_SOFT_TONES: SoftToneOption[] = Object.values(SOFT_TONES_BY_RELIGION).flat();

export type CountSoundId =
  | 'hindu-ghanta'
  | 'hindu-manjira'
  | 'hindu-rudraksha'
  | 'hindu-shankh'
  | 'muslim-wood-tasbih'
  | 'muslim-stone-misbahah'
  | 'muslim-water-drop'
  | 'muslim-breath-tap'
  | 'christian-olive-rosary'
  | 'christian-sanctuary-chime'
  | 'christian-harp-pluck'
  | 'christian-chapel-bell'
  | 'buddhist-singing-bowl'
  | 'buddhist-mokugyo'
  | 'buddhist-tingsha'
  | 'buddhist-bamboo-chime'
  | 'sikh-tanpura-pluck'
  | 'sikh-chime-tap'
  | 'sikh-harmonium-note'
  | 'sikh-simran-bead'
  | 'jain-crystal-chime'
  | 'jain-derasar-bell'
  | 'jain-sandalwood-bead'
  | 'jain-om-resonance'
  | 'other-warm-chime'
  | 'other-wood-bead'
  | 'other-harp-drop'
  | 'none-zen-pebble'
  | 'none-bamboo-drop'
  | 'none-lofi-click'
  | 'none-alpha-chime';

export interface CountSoundOption {
  id: CountSoundId;
  label: string;
  description: string;
  tradition: ReligionId;
}

export const COUNT_SOUNDS_BY_RELIGION: Record<ReligionId, CountSoundOption[]> = {
  hindu: [
    {
      id: 'hindu-ghanta',
      label: 'Temple Ghanta Bell',
      description: 'Crisp bronze shrine bell tap with warm harmonic shimmer',
      tradition: 'hindu',
    },
    {
      id: 'hindu-manjira',
      label: 'Manjira Brass Cymbals',
      description: 'Bright gentle kirtan hand-cymbal ping for upbeat japa rhythm',
      tradition: 'hindu',
    },
    {
      id: 'hindu-rudraksha',
      label: 'Rudraksha Mala Bead',
      description: 'Tactile natural wooden bead click for traditional 108 japa',
      tradition: 'hindu',
    },
    {
      id: 'hindu-shankh',
      label: 'Om & Conch Resonance',
      description: 'Deep 136 Hz earth-hum pulse on every mantra repetition',
      tradition: 'hindu',
    },
  ],
  muslim: [
    {
      id: 'muslim-wood-tasbih',
      label: 'Olive-Wood Tasbih Bead',
      description: 'Warm tactile wooden bead click suited to 33-bead Dhikr',
      tradition: 'muslim',
    },
    {
      id: 'muslim-stone-misbahah',
      label: 'Aqeeq Stone Misbahah',
      description: 'Crisp polished agate/pearl bead tap—no musical instruments',
      tradition: 'muslim',
    },
    {
      id: 'muslim-water-drop',
      label: 'Courtyard Water Drop',
      description: 'Clean tranquil water-droplet cue for steady Tasbih flow',
      tradition: 'muslim',
    },
    {
      id: 'muslim-breath-tap',
      label: 'Hushed Breath Cue',
      description: 'Subtle soft low breath pulse for quiet late-night Dhikr',
      tradition: 'muslim',
    },
  ],
  christian: [
    {
      id: 'christian-olive-rosary',
      label: 'Olive-Wood Rosary Bead',
      description: 'Gentle wooden rosary bead tap for 10-bead decades',
      tradition: 'christian',
    },
    {
      id: 'christian-sanctuary-chime',
      label: 'Sanctuary Hand Chime',
      description: 'Clear liturgical chime note for the Jesus Prayer',
      tradition: 'christian',
    },
    {
      id: 'christian-harp-pluck',
      label: 'Psalmist Harp Pluck',
      description: 'Soft warm acoustic string pluck in open fifths',
      tradition: 'christian',
    },
    {
      id: 'christian-chapel-bell',
      label: 'Evening Chapel Bell',
      description: 'Rich resonant bell tap marking each contemplative prayer',
      tradition: 'christian',
    },
  ],
  buddhist: [
    {
      id: 'buddhist-singing-bowl',
      label: 'Tibetan Singing Bowl',
      description: 'Warm hammered bronze bowl strike for Bodhi Mala japa',
      tradition: 'buddhist',
    },
    {
      id: 'buddhist-mokugyo',
      label: 'Mokugyo Wood Temple Block',
      description: 'Classic hollow carved wood-block rhythm tap',
      tradition: 'buddhist',
    },
    {
      id: 'buddhist-tingsha',
      label: 'Tingsha Cymbal Chime',
      description: 'Clear shimmering twin meditation cymbals on each count',
      tradition: 'buddhist',
    },
    {
      id: 'buddhist-bamboo-chime',
      label: 'Bamboo Monastery Clack',
      description: 'Organic hollow bamboo percussive note for breath & Metta',
      tradition: 'buddhist',
    },
  ],
  sikh: [
    {
      id: 'sikh-tanpura-pluck',
      label: 'Golden Tanpura Pluck',
      description: 'Gentle Sa–Pa string pluck tuned for Waheguru Simran',
      tradition: 'sikh',
    },
    {
      id: 'sikh-simran-bead',
      label: 'Sandalwood Simran Bead',
      description: 'Grounded wooden mala bead tap for fast or slow Jaap',
      tradition: 'sikh',
    },
    {
      id: 'sikh-harmonium-note',
      label: 'Soft Harmonium Reed',
      description: 'Warm brief Gurbani-inspired reed note on every tap',
      tradition: 'sikh',
    },
    {
      id: 'sikh-chime-tap',
      label: 'Amrit Vela Chime',
      description: 'Crisp early-morning bell shimmer for Naam Simran',
      tradition: 'sikh',
    },
  ],
  jain: [
    {
      id: 'jain-crystal-chime',
      label: 'Samayik Crystal Chime',
      description: 'Pure delicate bell note for peaceful Navkar Mantra',
      tradition: 'jain',
    },
    {
      id: 'jain-derasar-bell',
      label: 'Derasar Temple Bell',
      description: 'Bright serene brass shrine bell harmonic',
      tradition: 'jain',
    },
    {
      id: 'jain-sandalwood-bead',
      label: 'Sandalwood Navkar Bead',
      description: 'Soft tactile wooden bead click with zero harshness',
      tradition: 'jain',
    },
    {
      id: 'jain-om-resonance',
      label: 'Arham Peaceful Hum',
      description: 'Low tranquil harmonic tap for Ahimsa contemplation',
      tradition: 'jain',
    },
  ],
  other: [
    {
      id: 'other-warm-chime',
      label: 'Warm Sanctuary Chime',
      description: 'Gentle open harmonic bell for any personal prayer',
      tradition: 'other',
    },
    {
      id: 'other-wood-bead',
      label: 'Natural Prayer Bead',
      description: 'Classic warm wooden bead tap for steady repetition',
      tradition: 'other',
    },
    {
      id: 'other-harp-drop',
      label: 'Soft Harp Interval',
      description: 'Peaceful plucked fifth harmonic on each count',
      tradition: 'other',
    },
  ],
  none: [
    {
      id: 'none-zen-pebble',
      label: 'Zen River Pebble',
      description: 'Clean natural stone tap for atheist breath cycles',
      tradition: 'none',
    },
    {
      id: 'none-bamboo-drop',
      label: 'Bamboo Water Drop',
      description: 'Calm woody droplet cue paced for slow exhales',
      tradition: 'none',
    },
    {
      id: 'none-lofi-click',
      label: 'Crisp Focus Click',
      description: 'Minimal non-musical tactile click for concentration',
      tradition: 'none',
    },
    {
      id: 'none-alpha-chime',
      label: '432 Hz Pure Sine Bell',
      description: 'Clean pure-tone chime with smooth decay',
      tradition: 'none',
    },
  ],
};

export const ALL_COUNT_SOUNDS: CountSoundOption[] = Object.values(COUNT_SOUNDS_BY_RELIGION).flat();




