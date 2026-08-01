import React from 'react';
import { Heart, Mic, MessageCircle, BarChart3, Wind, Sparkles, ShieldCheck, LifeBuoy } from 'lucide-react';

interface HeaderProps {
  activeTab: 'journal' | 'chat' | 'timeline' | 'toolkit';
  setActiveTab: (tab: 'journal' | 'chat' | 'timeline' | 'toolkit') => void;
  onOpenQuickCheckIn: () => void;
  onOpenCrisisModal: () => void;
  entriesCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  onOpenQuickCheckIn,
  onOpenCrisisModal,
  entriesCount,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-[#FBF9F5]/90 backdrop-blur-md border-b border-[#EAE4DC] transition-all">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-18 flex items-center justify-between">
        
        {/* Brand Logo & Tagline */}
        <div 
          onClick={() => setActiveTab('journal')} 
          className="flex items-center gap-3 cursor-pointer group select-none"
        >
          <div className="w-10 h-10 rounded-2xl bg-[#8A9A86] text-white flex items-center justify-center shadow-md shadow-[#8A9A86]/20 transition-transform group-hover:scale-105">
            <Heart className="w-5 h-5 fill-white/20 text-white" />
          </div>
          <div>
            <h1 className="font-semibold text-xl tracking-tight text-[#2C3E50] flex items-center gap-2">
              Sanctuary
              <span className="text-[10px] font-medium uppercase tracking-wider bg-[#E8EFE8] text-[#4A6347] px-2 py-0.5 rounded-full border border-[#D0DFD0]">
                Cozy Mental Space
              </span>
            </h1>
            <p className="text-xs text-[#6B7C8E] hidden sm:block">
              Emotionally intelligent voice journaling & confidant
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="hidden md:flex items-center gap-1 bg-[#F3EFE6] p-1 rounded-2xl border border-[#E4DDD2]">
          <button
            onClick={() => setActiveTab('journal')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              activeTab === 'journal'
                ? 'bg-white text-[#2C3E50] shadow-sm shadow-[#2C3E50]/5 font-semibold'
                : 'text-[#6B7C8E] hover:text-[#2C3E50] hover:bg-white/50'
            }`}
          >
            <Mic className="w-4 h-4 text-[#8A9A86]" />
            Voice Journal
          </button>

          <button
            onClick={() => setActiveTab('chat')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              activeTab === 'chat'
                ? 'bg-white text-[#2C3E50] shadow-sm shadow-[#2C3E50]/5 font-semibold'
                : 'text-[#6B7C8E] hover:text-[#2C3E50] hover:bg-white/50'
            }`}
          >
            <MessageCircle className="w-4 h-4 text-[#D98880]" />
            Confidant Chat
          </button>

          <button
            onClick={() => setActiveTab('timeline')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              activeTab === 'timeline'
                ? 'bg-white text-[#2C3E50] shadow-sm shadow-[#2C3E50]/5 font-semibold'
                : 'text-[#6B7C8E] hover:text-[#2C3E50] hover:bg-white/50'
            }`}
          >
            <BarChart3 className="w-4 h-4 text-[#6A89A7]" />
            Mood Timeline
            {entriesCount > 0 && (
              <span className="text-xs bg-[#E8EFE8] text-[#4A6347] px-1.5 py-0.2 rounded-full font-bold">
                {entriesCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('toolkit')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              activeTab === 'toolkit'
                ? 'bg-white text-[#2C3E50] shadow-sm shadow-[#2C3E50]/5 font-semibold'
                : 'text-[#6B7C8E] hover:text-[#2C3E50] hover:bg-white/50'
            }`}
          >
            <Wind className="w-4 h-4 text-[#8A9A86]" />
            Calm Toolkit
          </button>
        </nav>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={onOpenQuickCheckIn}
            className="flex items-center gap-1.5 px-3 py-2 sm:px-4 sm:py-2 rounded-2xl bg-[#E8EFE8] hover:bg-[#DCFAF2] text-[#4A6347] font-medium text-xs sm:text-sm transition-all border border-[#CDE0CD]"
            title="Quick 10-second Mood Check-In"
          >
            <Sparkles className="w-4 h-4 text-[#8A9A86]" />
            <span>Check-In</span>
          </button>

          <button
            onClick={onOpenCrisisModal}
            className="p-2.5 rounded-2xl bg-white hover:bg-[#FDF0ED] text-[#A85B52] transition-colors border border-[#EAE4DC] flex items-center gap-1.5 text-xs"
            title="Support & Crisis Helpline Resources"
          >
            <LifeBuoy className="w-4 h-4" />
            <span className="hidden lg:inline text-xs font-medium">Support</span>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Tab Bar */}
      <div className="md:hidden flex items-center justify-around border-t border-[#EAE4DC] bg-[#F7F3EB] px-2 py-1.5 text-xs font-medium">
        <button
          onClick={() => setActiveTab('journal')}
          className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl ${
            activeTab === 'journal' ? 'bg-white text-[#8A9A86] font-bold shadow-xs' : 'text-[#6B7C8E]'
          }`}
        >
          <Mic className="w-4 h-4" />
          <span>Journal</span>
        </button>

        <button
          onClick={() => setActiveTab('chat')}
          className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl ${
            activeTab === 'chat' ? 'bg-white text-[#D98880] font-bold shadow-xs' : 'text-[#6B7C8E]'
          }`}
        >
          <MessageCircle className="w-4 h-4" />
          <span>Chat</span>
        </button>

        <button
          onClick={() => setActiveTab('timeline')}
          className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl ${
            activeTab === 'timeline' ? 'bg-white text-[#6A89A7] font-bold shadow-xs' : 'text-[#6B7C8E]'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Timeline</span>
        </button>

        <button
          onClick={() => setActiveTab('toolkit')}
          className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl ${
            activeTab === 'toolkit' ? 'bg-white text-[#8A9A86] font-bold shadow-xs' : 'text-[#6B7C8E]'
          }`}
        >
          <Wind className="w-4 h-4" />
          <span>Toolkit</span>
        </button>
      </div>
    </header>
  );
};
