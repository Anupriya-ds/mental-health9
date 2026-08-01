import { JournalEntry } from '../types';

export const INITIAL_JOURNAL_ENTRIES: JournalEntry[] = [
  {
    id: 'entry-1',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(), // 4 hours ago
    dateFormatted: 'Today, 2:15 PM',
    rawInput: "I have two midterm papers due tomorrow and three project presentations next week. I spent the last three hours staring at a blank Google Doc feeling completely paralyzed. Everyone else in my study group seems to have it all together, and I feel like I'm falling behind.",
    inputMethod: 'voice',
    audioDurationSeconds: 42,
    category: 'Academic',
    isFavorite: true,
    analysis: {
      primaryEmotion: 'Academic Burnout & Imposter Syndrome',
      moodScore: 32,
      intensity: 'High',
      emotionalDrivers: ['Academic Pressure', 'Social Comparison', 'Task Paralysis'],
      summary: 'You are carrying a heavy academic workload while comparing your internal state to others\' external composure.',
      empathyResponse: "It is completely understandable to feel overwhelmed when faced with back-to-back high-stakes deadlines. What you're experiencing right now—paralysis in front of a blank screen—is a very natural brain response to chronic cognitive overload, not a reflection of your intelligence or capability. Remember that people rarely show their panic on the outside.",
      groundingPrompt: {
        title: '5-Minute Reset: Micro-Task Breakout',
        description: 'Close your doc tabs for 5 minutes. Write just one bullet point on a physical sheet of paper without worrying about perfection.',
        type: 'reflection'
      },
      reflectionQuestions: [
        "What is the smallest 2-minute step you can take on just one paper?",
        "If a dear friend told you they felt paralyzed right now, what gentle words would you offer them?"
      ]
    },
    chatThread: [
      {
        id: 'msg-1',
        sender: 'user',
        text: "I spent three hours staring at a blank doc feeling completely paralyzed by midterms.",
        timestamp: '2:15 PM'
      },
      {
        id: 'msg-2',
        sender: 'confidant',
        text: "I hear you, and I want to validate how exhausting that feeling is. Task paralysis when stakes feel high is your mind's way of protecting itself from stress. Take a deep breath. You don't have to conquer all papers today—just one tiny sentence at a time.",
        timestamp: '2:16 PM'
      }
    ]
  },
  {
    id: 'entry-2',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 28).toISOString(), // Yesterday
    dateFormatted: 'Yesterday, 6:40 PM',
    rawInput: "Another long day at the office. My manager asked for revisions on the presentation right as I was packing up. I felt a surge of frustration, but I just smiled and said 'No problem!'. I feel like I can never say no or set boundaries without worrying I'll be judged.",
    inputMethod: 'text',
    category: 'Career',
    isFavorite: false,
    analysis: {
      primaryEmotion: 'Boundary Exhaustion & People Pleasing',
      moodScore: 45,
      intensity: 'Moderate',
      emotionalDrivers: ['Workplace Pressure', 'Fear of Disapproval', 'Boundary Erosion'],
      summary: 'Suppressing genuine frustration to maintain harmony at work is causing quiet emotional drain.',
      empathyResponse: "Your feelings of frustration are 100% valid. Agreeing to last-minute requests when your tank is empty takes a silent toll over time. It makes sense that you want to be reliable and valued at work, but your energy and personal boundaries matter just as much as your deliverables.",
      groundingPrompt: {
        title: '4-7-8 Decompression Breath',
        description: 'Inhale for 4 seconds, hold for 7 seconds, and exhale slowly for 8 seconds to release physical shoulder tension.',
        type: 'breathing'
      },
      reflectionQuestions: [
        "What would a gentle, professional boundary statement look like for next time? (e.g. 'I'll review first thing tomorrow morning')",
        "How does your body feel right now, and what can you do tonight to nourish yourself?"
      ]
    }
  },
  {
    id: 'entry-3',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 52).toISOString(), // 2 days ago
    dateFormatted: '2 days ago, 9:10 AM',
    rawInput: "Took a quiet walk in the botanical gardens near campus before my morning lecture. The air was crisp, and for the first time in weeks, my mind felt clear and unhurried. I listened to the birds and didn't check my notifications for an entire hour.",
    inputMethod: 'voice',
    audioDurationSeconds: 31,
    category: 'Personal',
    isFavorite: true,
    analysis: {
      primaryEmotion: 'Quiet Joy & Mindful Presence',
      moodScore: 88,
      intensity: 'Mild',
      emotionalDrivers: ['Nature Connection', 'Digital Detox', 'Morning Solitude'],
      summary: 'A restorative pause in nature brought a deep sense of clarity, peace, and nervous system calm.',
      empathyResponse: "What a beautiful anchor for your week. Allowing yourself an hour of unhurried presence without digital noise is a powerful act of self-care. Savor this peaceful feeling—it shows how quickly your mind responds when given space to breathe.",
      groundingPrompt: {
        title: 'Savoring the Calm',
        description: 'Take 3 deep breaths and recall one sensory detail from your morning walk—the crisp air or green colors.',
        type: 'affirmation'
      },
      reflectionQuestions: [
        "How can you protect 15 minutes of unhurried morning space even on busier days?",
        "What emotions feel most present when you step away from screens?"
      ]
    }
  },
  {
    id: 'entry-4',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 80).toISOString(), // 3 days ago
    dateFormatted: '3 days ago, 8:30 PM',
    rawInput: "Moved into my new apartment for my grad program three weeks ago. Sitting in my room tonight feeling hit by a wave of loneliness. It's hard making new adult friends from scratch, and I miss my old friends back home.",
    inputMethod: 'text',
    category: 'Relationships',
    isFavorite: false,
    analysis: {
      primaryEmotion: 'Relational Loneliness & Life Transition',
      moodScore: 38,
      intensity: 'Moderate',
      emotionalDrivers: ['Relocation Strain', 'Friendship Dislocation', 'Isolation in New Environment'],
      summary: 'Navigating a major life transition while rebuilding a social support network feels lonely and disorienting.',
      empathyResponse: "Relocating to a new city or school is one of the most courage-requiring transitions we go through. It is completely natural to miss the deep familiarity and comfort of long-standing friendships. Belonging takes time to build, and feeling lonely right now does not mean you made the wrong choice.",
      groundingPrompt: {
        title: '5-4-3-2-1 Sensory Grounding',
        description: 'Acknowledge 5 things you see around your room, 4 things you can touch, 3 sounds, 2 scents, and 1 taste.',
        type: 'sensory54321'
      },
      reflectionQuestions: [
        "Can you send a quick voice note or text to an old friend tonight just to say hello?",
        "What is one small community spot (coffee shop, campus group, park) where you might enjoy spending time this week?"
      ]
    }
  }
];
