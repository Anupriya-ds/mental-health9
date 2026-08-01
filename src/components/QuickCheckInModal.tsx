import React, { useState } from 'react';
import { X, Sparkles, Heart, CheckCircle2 } from 'lucide-react';
import { JournalEntry, EmotionCategory } from '../types';

interface QuickCheckInModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveQuickCheckIn: (entry: JournalEntry) => void;
}

export const QuickCheckInModal: React.FC<QuickCheckInModalProps> = ({
  isOpen,
  onClose,
  onSaveQuickCheckIn,
}) => {
  const [selectedEmoji, setSelectedEmoji] = useState('😌');
  const [moodScore, setMoodScore] = useState(65);
  const [emotionTag, setEmotionTag] = useState('Peaceful Pause');
  const [note, setNote] = useState('');
  const [category, setCategory] = useState<EmotionCategory>('Personal');

  if (!isOpen) return null;

  const emojiOptions = [
    { emoji: '😌', label: 'Peaceful', defaultScore: 75, tag: 'Peaceful Pause' },
    { emoji: '😫', label: 'Exhausted', defaultScore: 30, tag: 'Academic Burnout' },
    { emoji: '😰', label: 'Anxious', defaultScore: 35, tag: 'Overthinking' },
    { emoji: '😔', label: 'Lonely', defaultScore: 40, tag: 'Relational Distance' },
    { emoji: '😃', label: 'Joyful', defaultScore: 88, tag: 'Quiet Joy' },
    { emoji: '😐', label: 'Neutral', defaultScore: 50, tag: 'Steady Neutral' },
  ];

  const handleSelectEmoji = (opt: typeof emojiOptions[0]) => {
    setSelectedEmoji(opt.emoji);
    setMoodScore(opt.defaultScore);
    setEmotionTag(opt.tag);
  };

  const handleSubmit = () => {
    const newEntry: JournalEntry = {
      id: `checkin-${Date.now()}`,
      timestamp: new Date().toISOString(),
      dateFormatted: 'Just now (Check-In)',
      rawInput: note.trim() || `Quick mood check-in: Feeling ${selectedEmoji} ${emotionTag} with mood score ${moodScore}/100.`,
      inputMethod: 'text',
      category,
      analysis: {
        primaryEmotion: emotionTag,
        moodScore,
        intensity: moodScore < 40 ? 'High' : moodScore < 70 ? 'Moderate' : 'Mild',
        emotionalDrivers: ['Daily Check-In', category],
        summary: `Log recorded: Feeling ${selectedEmoji} ${emotionTag}.`,
        empathyResponse: `Thank you for checking in with yourself today. Taking even 10 seconds to acknowledge your emotional state is an anchor of self-awareness.`,
        groundingPrompt: {
          title: '3-Breath Anchor',
          description: 'Inhale peace, exhale tension.',
          type: 'breathing',
        },
        reflectionQuestions: [
          'What does your body need most over the next hour?',
          'What is one small comfort you can give yourself today?',
        ],
      },
    };

    onSaveQuickCheckIn(newEntry);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#2C3E50]/40 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full border border-[#EAE4DC] shadow-xl space-y-6 relative">
        
        <button
          onClick={onClose}
          className="absolute right-6 top-6 p-2 rounded-full hover:bg-[#FBF9F5] text-[#8C9BAA] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-1">
          <span className="text-[10px] font-bold text-[#8A9A86] uppercase tracking-wider">
            10-Second Daily Check-In
          </span>
          <h3 className="text-xl font-bold text-[#2C3E50]">
            How are you feeling right now?
          </h3>
        </div>

        {/* Emoji Selector Grid */}
        <div className="grid grid-cols-3 gap-2">
          {emojiOptions.map((opt, idx) => (
            <button
              key={idx}
              onClick={() => handleSelectEmoji(opt)}
              className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center gap-1 ${
                selectedEmoji === opt.emoji
                  ? 'bg-[#E8EFE8] border-[#8A9A86] text-[#2C3E50] shadow-xs scale-102 font-bold'
                  : 'bg-[#FBF9F5] border-[#EAE4DC] text-[#6B7C8E] hover:bg-[#F3EFE6]'
              }`}
            >
              <span className="text-2xl">{opt.emoji}</span>
              <span className="text-xs">{opt.label}</span>
            </button>
          ))}
        </div>

        {/* Mood Slider */}
        <div className="space-y-2 bg-[#FAF7F0] p-4 rounded-2xl border border-[#E4DDD2]">
          <div className="flex items-center justify-between text-xs font-bold text-[#2C3E50]">
            <span>Calm & Positivity Scale:</span>
            <span className="text-sm font-extrabold text-[#8A9A86]">{moodScore}/100</span>
          </div>
          <input
            type="range"
            min="1"
            max="100"
            value={moodScore}
            onChange={(e) => setMoodScore(Number(e.target.value))}
            className="w-full accent-[#8A9A86] cursor-pointer"
          />
        </div>

        {/* Optional Note */}
        <div className="space-y-1">
          <label className="text-xs font-semibold text-[#6B7C8E]">
            Optional Note or Reflection
          </label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. Just finished my morning coffee, feeling calm..."
            className="w-full px-4 py-2.5 rounded-xl bg-[#FBF9F5] border border-[#EAE4DC] text-xs text-[#2C3E50] outline-none"
          />
        </div>

        {/* Submit */}
        <button
          onClick={handleSubmit}
          className="w-full py-3 rounded-2xl bg-[#8A9A86] hover:bg-[#7A8A76] text-white font-semibold text-xs transition-all shadow-xs"
        >
          Save Check-In
        </button>

      </div>
    </div>
  );
};
