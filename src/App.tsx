import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { VoiceJournal } from './components/VoiceJournal';
import { ConfidantChat } from './components/ConfidantChat';
import { EmotionTimeline } from './components/EmotionTimeline';
import { GroundingToolkit } from './components/GroundingToolkit';
import { QuickCheckInModal } from './components/QuickCheckInModal';
import { CrisisModal } from './components/CrisisModal';
import { JournalEntry } from './types';
import { INITIAL_JOURNAL_ENTRIES } from './data/initialEntries';
import { Heart, Sparkles, ShieldCheck, Feather, LifeBuoy } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'journal' | 'chat' | 'timeline' | 'toolkit'>('journal');
  
  // LocalStorage Persistence for Entries
  const [entries, setEntries] = useState<JournalEntry[]>(() => {
    try {
      const saved = localStorage.getItem('sanctuary_entries');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.warn('LocalStorage error:', e);
    }
    return INITIAL_JOURNAL_ENTRIES;
  });

  // Active Entry context passed to Confidant Chat
  const [activeJournalEntryForChat, setActiveJournalEntryForChat] = useState<JournalEntry | null>(null);

  // Selected Grounding Prompt type passed to Toolkit
  const [selectedGroundingType, setSelectedGroundingType] = useState<string | undefined>(undefined);

  // Modals
  const [isQuickCheckInOpen, setIsQuickCheckInOpen] = useState(false);
  const [isCrisisModalOpen, setIsCrisisModalOpen] = useState(false);

  // Save entries to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem('sanctuary_entries', JSON.stringify(entries));
    } catch (e) {
      console.warn('Failed to save to LocalStorage:', e);
    }
  }, [entries]);

  // Handlers
  const handleAddJournalEntry = (newEntry: JournalEntry) => {
    setEntries((prev) => [newEntry, ...prev]);
  };

  const handleToggleFavorite = (id: string) => {
    setEntries((prev) =>
      prev.map((e) => (e.id === id ? { ...e, isFavorite: !e.isFavorite } : e))
    );
  };

  const handleDeleteEntry = (id: string) => {
    if (confirm('Are you sure you want to remove this journal entry?')) {
      setEntries((prev) => prev.filter((e) => e.id !== id));
      if (activeJournalEntryForChat?.id === id) {
        setActiveJournalEntryForChat(null);
      }
    }
  };

  const handleOpenConfidantWithEntry = (entry: JournalEntry) => {
    setActiveJournalEntryForChat(entry);
    setActiveTab('chat');
  };

  const handleOpenGroundingPrompt = (promptType: string) => {
    setSelectedGroundingType(promptType);
    setActiveTab('toolkit');
  };

  return (
    <div className="min-h-screen bg-[#FBF9F5] text-[#2C3E50] flex flex-col font-sans selection:bg-[#8A9A86]/20">
      
      {/* Top Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenQuickCheckIn={() => setIsQuickCheckInOpen(true)}
        onOpenCrisisModal={() => setIsCrisisModalOpen(true)}
        entriesCount={entries.length}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-6 pb-16">
        
        {activeTab === 'journal' && (
          <VoiceJournal
            onAddJournalEntry={handleAddJournalEntry}
            onOpenConfidantWithEntry={handleOpenConfidantWithEntry}
            onOpenGroundingPrompt={handleOpenGroundingPrompt}
          />
        )}

        {activeTab === 'chat' && (
          <ConfidantChat
            activeJournalEntry={activeJournalEntryForChat}
            onClearActiveJournalEntry={() => setActiveJournalEntryForChat(null)}
          />
        )}

        {activeTab === 'timeline' && (
          <EmotionTimeline
            entries={entries}
            onOpenConfidantWithEntry={handleOpenConfidantWithEntry}
            onToggleFavorite={handleToggleFavorite}
            onDeleteEntry={handleDeleteEntry}
          />
        )}

        {activeTab === 'toolkit' && (
          <GroundingToolkit
            initialExerciseType={selectedGroundingType}
          />
        )}

      </main>

      {/* Cozy Footer */}
      <footer className="bg-[#FAF7F0] border-t border-[#EAE4DC] py-6 px-4 text-center text-xs text-[#6B7C8E]">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Heart className="w-4 h-4 text-[#8A9A86] fill-[#8A9A86]/20" />
            <span className="font-semibold text-[#2C3E50]">Sanctuary</span>
            <span>— A safe emotional space for students & working professionals</span>
          </div>

          <div className="flex items-center gap-4 text-[11px]">
            <span className="flex items-center gap-1 text-[#4A6347] bg-[#E8EFE8] px-2.5 py-0.5 rounded-full">
              <ShieldCheck className="w-3 h-3" /> Private Client Storage
            </span>
            <button
              onClick={() => setIsCrisisModalOpen(true)}
              className="text-[#A85B52] hover:underline flex items-center gap-1 font-semibold"
            >
              <LifeBuoy className="w-3 h-3" /> Crisis Support (988)
            </button>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <QuickCheckInModal
        isOpen={isQuickCheckInOpen}
        onClose={() => setIsQuickCheckInOpen(false)}
        onSaveQuickCheckIn={handleAddJournalEntry}
      />

      <CrisisModal
        isOpen={isCrisisModalOpen}
        onClose={() => setIsCrisisModalOpen(false)}
      />

    </div>
  );
}
