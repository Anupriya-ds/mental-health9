import React, { useState } from 'react';
import { 
  BarChart3, Calendar, Search, Filter, Star, Trash2, MessageCircle, 
  Sparkles, Heart, ChevronRight, X, Volume2, ArrowUpRight, BookOpen 
} from 'lucide-react';
import { 
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, ReferenceLine 
} from 'recharts';
import { JournalEntry, EmotionCategory } from '../types';

interface EmotionTimelineProps {
  entries: JournalEntry[];
  onOpenConfidantWithEntry: (entry: JournalEntry) => void;
  onToggleFavorite: (id: string) => void;
  onDeleteEntry: (id: string) => void;
}

export const EmotionTimeline: React.FC<EmotionTimelineProps> = ({
  entries,
  onOpenConfidantWithEntry,
  onToggleFavorite,
  onDeleteEntry,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedEmotionFilter, setSelectedEmotionFilter] = useState<string>('All');
  const [selectedEntryModal, setSelectedEntryModal] = useState<JournalEntry | null>(null);

  // Extract unique emotions for filter chips
  const uniqueEmotions = Array.from(
    new Set(entries.map((e) => e.analysis.primaryEmotion))
  );

  // Filter entries
  const filteredEntries = entries.filter((entry) => {
    const matchesSearch =
      entry.rawInput.toLowerCase().includes(searchQuery.toLowerCase()) ||
      entry.analysis.primaryEmotion.toLowerCase().includes(searchQuery.toLowerCase()) ||
      entry.analysis.summary.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      selectedCategory === 'All' || entry.category === selectedCategory;

    const matchesEmotion =
      selectedEmotionFilter === 'All' ||
      entry.analysis.primaryEmotion === selectedEmotionFilter;

    return matchesSearch && matchesCategory && matchesEmotion;
  });

  // Prepare chart data (reverse so oldest to newest left to right)
  const chartData = [...entries]
    .reverse()
    .map((e, idx) => ({
      name: e.dateFormatted.split(',')[0],
      moodScore: e.analysis.moodScore,
      emotion: e.analysis.primaryEmotion,
    }));

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      
      {/* Header Banner */}
      <div className="text-center space-y-2 pt-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E8EFE8] text-[#4A6347] text-xs font-semibold border border-[#CDE0CD]">
          <BarChart3 className="w-3.5 h-3.5" />
          Emotional Journey & Trends
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold text-[#2C3E50] tracking-tight">
          Your Emotional History & Insights
        </h2>
        <p className="text-sm text-[#6B7C8E] max-w-lg mx-auto">
          See your emotional evolution over time through soft mood trends and reflected journal moments.
        </p>
      </div>

      {/* Mood Trend Chart Card */}
      {entries.length > 0 && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#EAE4DC] shadow-sm shadow-[#2C3E50]/5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
            <div>
              <h3 className="font-bold text-[#2C3E50] text-lg flex items-center gap-2">
                Calm & Positivity Index Trend
                <span className="text-xs font-semibold bg-[#E8EFE8] text-[#4A6347] px-2 py-0.5 rounded-full">
                  100 = Peace
                </span>
              </h3>
              <p className="text-xs text-[#6B7C8E]">
                Visualizing how your mental equilibrium shifts across entries
              </p>
            </div>
          </div>

          {/* Recharts Chart */}
          <div className="h-56 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 20, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#8C9BAA" fontSize={11} tickLine={false} />
                <YAxis domain={[0, 100]} stroke="#8C9BAA" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FAF7F0',
                    borderRadius: '16px',
                    borderColor: '#E2DACD',
                    color: '#2C3E50',
                    fontSize: '12px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                  }}
                  formatter={(value: any) => [`${value}/100`, 'Calm Index']}
                />
                <ReferenceLine y={50} stroke="#E2DACD" strokeDasharray="3 3" />
                <Line
                  type="monotone"
                  dataKey="moodScore"
                  stroke="#8A9A86"
                  strokeWidth={3}
                  dot={{ fill: '#8A9A86', r: 5 }}
                  activeDot={{ r: 7, fill: '#D98880' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-2xl p-4 border border-[#EAE4DC] shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
          
          {/* Search Box */}
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-[#8C9BAA] absolute left-3 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search entries or emotions..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#FBF9F5] border border-[#EAE4DC] text-xs text-[#2C3E50] focus:border-[#8A9A86] outline-none"
            />
          </div>

          {/* Category Filter */}
          <div className="flex flex-wrap gap-1.5 w-full sm:w-auto">
            {['All', 'Academic', 'Career', 'Relationships', 'Personal'].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                  selectedCategory === cat
                    ? 'bg-[#2C3E50] text-white shadow-xs font-semibold'
                    : 'bg-[#F3EFE6] text-[#6B7C8E] hover:bg-[#EAE4DC]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

        </div>

        {/* Unique Emotion Tag Chips */}
        {uniqueEmotions.length > 0 && (
          <div className="pt-2 border-t border-[#F2ECE1] flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-[#8C9BAA] mr-1">Emotion Filter:</span>
            <button
              onClick={() => setSelectedEmotionFilter('All')}
              className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-all ${
                selectedEmotionFilter === 'All'
                  ? 'bg-[#8A9A86] text-white'
                  : 'bg-[#F3EFE6] text-[#6B7C8E]'
              }`}
            >
              All Emotions
            </button>
            {uniqueEmotions.map((em, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedEmotionFilter(em)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-all ${
                  selectedEmotionFilter === em
                    ? 'bg-[#D98880] text-white'
                    : 'bg-[#FBF9F5] text-[#6B7C8E] border border-[#EAE4DC]'
                }`}
              >
                {em}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Entry Cards List */}
      <div className="space-y-4">
        {filteredEntries.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-[#EAE4DC] space-y-3">
            <BookOpen className="w-10 h-10 text-[#C2B7A5] mx-auto" />
            <h4 className="font-bold text-[#2C3E50]">No Journal Entries Found</h4>
            <p className="text-xs text-[#6B7C8E] max-w-sm mx-auto">
              Try adjusting your search query or filter settings, or record a new entry in the Voice Journal tab!
            </p>
          </div>
        ) : (
          filteredEntries.map((entry) => (
            <div
              key={entry.id}
              className="bg-white rounded-2xl p-5 sm:p-6 border border-[#EAE4DC] shadow-xs hover:shadow-md transition-all duration-200 space-y-4 group"
            >
              
              {/* Card Top Info */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#E8EFE8] text-[#4A6347]">
                    {entry.analysis.primaryEmotion}
                  </span>
                  <span className="text-xs text-[#8C9BAA]">
                    {entry.category} • {entry.dateFormatted}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onToggleFavorite(entry.id)}
                    className="p-1.5 rounded-xl hover:bg-[#FBF9F5] text-[#C2B7A5] hover:text-[#E5B25D] transition-colors"
                    title="Star entry"
                  >
                    <Star className={`w-4 h-4 ${entry.isFavorite ? 'fill-[#E5B25D] text-[#E5B25D]' : ''}`} />
                  </button>

                  <button
                    onClick={() => onDeleteEntry(entry.id)}
                    className="p-1.5 rounded-xl hover:bg-[#FDF0ED] text-[#C2B7A5] hover:text-[#A85B52] transition-colors"
                    title="Delete entry"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Raw Entry Preview */}
              <p className="text-sm text-[#2C3E50] leading-relaxed line-clamp-2">
                "{entry.rawInput}"
              </p>

              {/* Confidant Summary Quote */}
              <div className="bg-[#FAF7F0] rounded-xl p-3 border border-[#E4DDD2] text-xs text-[#6B7C8E] italic flex items-start gap-2">
                <Sparkles className="w-3.5 h-3.5 text-[#8A9A86] shrink-0 mt-0.5" />
                <span>Confidant Note: {entry.analysis.summary}</span>
              </div>

              {/* Bottom Actions */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#F2ECE1]">
                <div className="flex items-center gap-1.5">
                  {entry.analysis.emotionalDrivers.map((d, i) => (
                    <span key={i} className="text-[10px] text-[#6B7C8E] bg-[#FBF9F5] px-2 py-0.5 rounded-md border border-[#EAE4DC]">
                      {d}
                    </span>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setSelectedEntryModal(entry)}
                    className="px-3 py-1.5 rounded-xl bg-[#F3EFE6] hover:bg-[#EAE4DC] text-[#2C3E50] text-xs font-semibold transition-all"
                  >
                    View Details
                  </button>

                  <button
                    onClick={() => onOpenConfidantWithEntry(entry)}
                    className="px-3 py-1.5 rounded-xl bg-[#8A9A86] hover:bg-[#7A8A76] text-white text-xs font-semibold flex items-center gap-1 transition-all"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Chat Confidant</span>
                  </button>
                </div>
              </div>

            </div>
          ))
        )}
      </div>

      {/* Expanded Entry Detail Modal */}
      {selectedEntryModal && (
        <div className="fixed inset-0 z-50 bg-[#2C3E50]/40 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-2xl w-full max-h-[85vh] overflow-y-auto border border-[#EAE4DC] shadow-xl space-y-6 relative">
            
            <button
              onClick={() => setSelectedEntryModal(null)}
              className="absolute right-6 top-6 p-2 rounded-full hover:bg-[#FBF9F5] text-[#8C9BAA] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <span className="text-xs font-bold text-[#8A9A86] uppercase tracking-wider">
                {selectedEntryModal.category} • {selectedEntryModal.dateFormatted}
              </span>
              <h3 className="text-xl font-bold text-[#2C3E50]">
                {selectedEntryModal.analysis.primaryEmotion}
              </h3>
            </div>

            {/* Original Input */}
            <div className="bg-[#FBF9F5] rounded-2xl p-4 border border-[#EAE4DC] space-y-1">
              <span className="text-xs font-semibold text-[#8C9BAA]">Your Original Journal Record</span>
              <p className="text-sm text-[#2C3E50] leading-relaxed italic">
                "{selectedEntryModal.rawInput}"
              </p>
            </div>

            {/* Confidant Empathy Response */}
            <div className="bg-[#FAF7F0] rounded-2xl p-5 border border-[#E4DDD2] space-y-2">
              <span className="text-xs font-bold text-[#8A9A86] uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Sanctuary Confidant Perspective
              </span>
              <p className="text-sm text-[#2C3E50] leading-relaxed">
                {selectedEntryModal.analysis.empathyResponse}
              </p>
            </div>

            {/* Reflection Questions */}
            {selectedEntryModal.analysis.reflectionQuestions && (
              <div className="space-y-2">
                <span className="text-xs font-bold text-[#6B7C8E]">Self-Reflection Prompts</span>
                <ul className="space-y-1 text-xs text-[#2C3E50]">
                  {selectedEntryModal.analysis.reflectionQuestions.map((q, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-[#8A9A86] font-bold">•</span>
                      <span>{q}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Action Buttons */}
            <div className="pt-4 border-t border-[#F2ECE1] flex justify-end gap-3">
              <button
                onClick={() => setSelectedEntryModal(null)}
                className="px-5 py-2.5 rounded-xl bg-[#F3EFE6] text-[#6B7C8E] text-xs font-semibold"
              >
                Close
              </button>
              <button
                onClick={() => {
                  const entry = selectedEntryModal;
                  setSelectedEntryModal(null);
                  onOpenConfidantWithEntry(entry);
                }}
                className="px-5 py-2.5 rounded-xl bg-[#8A9A86] hover:bg-[#7A8A76] text-white text-xs font-semibold flex items-center gap-1.5"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Open in Confidant Chat</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
