import React, { useState, useEffect, useRef } from 'react';
import { Send, Mic, MicOff, Volume2, VolumeX, Sparkles, Heart, RefreshCw, Feather, User, MessageCircle } from 'lucide-react';
import { ChatMessage, JournalEntry } from '../types';

interface ConfidantChatProps {
  activeJournalEntry?: JournalEntry | null;
  onClearActiveJournalEntry?: () => void;
}

export const ConfidantChat: React.FC<ConfidantChatProps> = ({
  activeJournalEntry,
  onClearActiveJournalEntry,
}) => {
  // Chat Messages State
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    if (activeJournalEntry && activeJournalEntry.chatThread) {
      return activeJournalEntry.chatThread;
    }
    return [
      {
        id: 'welcome-msg',
        sender: 'confidant',
        text: "Hello, friend. I am Sanctuary Confidant. This is a quiet, non-judgmental space where you can share whatever is weighing on your mind—big or small. How are you holding up today?",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ];
  });

  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isSpeakingId, setIsSpeakingId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // Sync if active journal entry changes
  useEffect(() => {
    if (activeJournalEntry && activeJournalEntry.chatThread) {
      setMessages(activeJournalEntry.chatThread);
    }
  }, [activeJournalEntry]);

  // Scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  // Quick Prompt Pills
  const quickPrompts = [
    "I'm overwhelmed by my midterms and assignments",
    "Feeling imposter syndrome at my job today",
    "Struggling to say no to extra work requests",
    "Feeling isolated and missing my friends",
    "Can you guide me through a quick calming reframe?",
  ];

  // Speech Recognition Setup
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        let currentTranscript = '';
        for (let i = 0; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript + ' ';
        }
        setInput(currentTranscript);
      };

      recognition.onend = () => setIsRecording(false);
      recognitionRef.current = recognition;
    }
  }, []);

  const toggleMic = () => {
    if (isRecording) {
      if (recognitionRef.current) recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.start();
          setIsRecording(true);
        } catch (e) {
          console.error(e);
        }
      } else {
        alert('Speech recognition is not available in this browser.');
      }
    }
  };

  const handleSend = async (overrideText?: string) => {
    const messageText = (overrideText || input).trim();
    if (!messageText || isSending) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: messageText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsSending(true);

    try {
      const response = await fetch('/api/confidant-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: messages.map((m) => ({ sender: m.sender, text: m.text })),
          currentMessage: messageText,
          contextEmotion: activeJournalEntry?.analysis?.primaryEmotion,
        }),
      });

      const data = await response.json();

      if (data.success && data.reply) {
        const confidantMsg: ChatMessage = {
          id: `msg-${Date.now() + 1}`,
          sender: 'confidant',
          text: data.reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages((prev) => [...prev, confidantMsg]);
      } else {
        throw new Error(data.error || 'Failed to fetch reply');
      }
    } catch (err) {
      console.error('Chat error:', err);
      const fallbackMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        sender: 'confidant',
        text: "I am right here with you. Take a soft, gentle breath. Your feelings are completely valid, and you don't have to carry this alone.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsSending(false);
    }
  };

  // Text-To-Speech for individual Confidant message
  const toggleSpeech = (msgId: string, text: string) => {
    if ('speechSynthesis' in window) {
      if (isSpeakingId === msgId) {
        window.speechSynthesis.cancel();
        setIsSpeakingId(null);
      } else {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.95;
        utterance.onend = () => setIsSpeakingId(null);
        utterance.onerror = () => setIsSpeakingId(null);
        setIsSpeakingId(msgId);
        window.speechSynthesis.speak(utterance);
      }
    }
  };

  return (
    <div className="max-w-4xl mx-auto flex flex-col h-[calc(100vh-12rem)] bg-white rounded-3xl border border-[#EAE4DC] shadow-sm shadow-[#2C3E50]/5 overflow-hidden">
      
      {/* Top Chat Bar */}
      <div className="bg-[#FAF7F0] p-4 sm:px-6 border-b border-[#EAE4DC] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#D98880] text-white flex items-center justify-center shadow-sm">
            <Heart className="w-5 h-5 fill-white/20 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-[#2C3E50] text-base">Sanctuary Confidant</h3>
              <span className="w-2 h-2 rounded-full bg-[#8A9A86] animate-pulse" />
            </div>
            <p className="text-xs text-[#6B7C8E]">
              Always listening with warmth & non-judgment
            </p>
          </div>
        </div>

        {activeJournalEntry && (
          <div className="hidden sm:flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-[#E2DACD]">
            <span className="text-xs text-[#6B7C8E]">Context:</span>
            <span className="text-xs font-bold text-[#4A6347] bg-[#E8EFE8] px-2 py-0.5 rounded-full">
              {activeJournalEntry.analysis.primaryEmotion}
            </span>
            {onClearActiveJournalEntry && (
              <button
                onClick={onClearActiveJournalEntry}
                className="text-xs text-[#A85B52] hover:underline ml-1"
              >
                Clear
              </button>
            )}
          </div>
        )}
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-[#FBF9F5]">
        
        {/* Context Banner if opened from Voice Journal */}
        {activeJournalEntry && (
          <div className="bg-[#FAF7F0] rounded-2xl p-4 border border-[#E4DDD2] text-xs text-[#2C3E50] space-y-1">
            <span className="font-bold text-[#8A9A86] uppercase tracking-wider block text-[10px]">
              Connected Journal Entry ({activeJournalEntry.dateFormatted})
            </span>
            <p className="italic text-[#6B7C8E]">"{activeJournalEntry.rawInput}"</p>
          </div>
        )}

        {/* Message Thread */}
        {messages.map((msg) => {
          const isConfidant = msg.sender === 'confidant';
          return (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${isConfidant ? 'justify-start' : 'justify-end'}`}
            >
              {isConfidant && (
                <div className="w-8 h-8 rounded-2xl bg-[#8A9A86] text-white flex items-center justify-center shrink-0 mt-1 shadow-xs">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
              )}

              <div
                className={`max-w-[85%] sm:max-w-[75%] rounded-3xl p-4 space-y-1 shadow-2xs ${
                  isConfidant
                    ? 'bg-white text-[#2C3E50] border border-[#EAE4DC] rounded-tl-xs'
                    : 'bg-[#8A9A86] text-white rounded-tr-xs'
                }`}
              >
                <div className="flex items-center justify-between gap-4">
                  <span className={`text-[10px] font-semibold ${isConfidant ? 'text-[#8A9A86]' : 'text-white/80'}`}>
                    {isConfidant ? 'Sanctuary Confidant' : 'You'}
                  </span>
                  <span className={`text-[10px] ${isConfidant ? 'text-[#A0ACB8]' : 'text-white/70'}`}>
                    {msg.timestamp}
                  </span>
                </div>

                <p className="text-sm leading-relaxed whitespace-pre-wrap">
                  {msg.text}
                </p>

                {/* Confidant Speech Audio Button */}
                {isConfidant && (
                  <div className="pt-1 flex justify-end">
                    <button
                      onClick={() => toggleSpeech(msg.id, msg.text)}
                      className="text-[11px] text-[#6B7C8E] hover:text-[#2C3E50] flex items-center gap-1 transition-colors"
                      title="Read out loud"
                    >
                      {isSpeakingId === msg.id ? (
                        <>
                          <VolumeX className="w-3 h-3 text-[#D98880]" />
                          <span className="text-[#D98880] font-bold">Stop</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3 h-3" />
                          <span>Listen</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>

              {!isConfidant && (
                <div className="w-8 h-8 rounded-2xl bg-[#D98880] text-white flex items-center justify-center shrink-0 mt-1 shadow-xs">
                  <User className="w-4 h-4 text-white" />
                </div>
              )}
            </div>
          );
        })}

        {/* Typing indicator */}
        {isSending && (
          <div className="flex items-center gap-2 text-xs text-[#6B7C8E] bg-white px-4 py-2.5 rounded-2xl border border-[#EAE4DC] w-fit animate-pulse">
            <Sparkles className="w-3.5 h-3.5 text-[#8A9A86] animate-spin" />
            <span>Confidant is typing with care...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompts Chips */}
      <div className="px-4 py-2 bg-[#FAF7F0] border-t border-[#EAE4DC] overflow-x-auto flex items-center gap-2 no-scrollbar">
        <span className="text-[11px] font-semibold text-[#8C9BAA] shrink-0">Quick starters:</span>
        {quickPrompts.map((prompt, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(prompt)}
            className="shrink-0 px-3 py-1 rounded-full text-xs bg-white hover:bg-[#E8EFE8] text-[#4A6347] border border-[#D5E2D5] transition-all"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Chat Input Box */}
      <div className="p-3 sm:p-4 bg-white border-t border-[#EAE4DC] flex items-center gap-2">
        <button
          onClick={toggleMic}
          className={`p-3 rounded-2xl transition-all ${
            isRecording
              ? 'bg-[#D98880] text-white animate-pulse'
              : 'bg-[#F3EFE6] text-[#6B7C8E] hover:bg-[#E8E3D8]'
          }`}
          title={isRecording ? 'Stop voice mic' : 'Speak message into chat'}
        >
          {isRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
        </button>

        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder={isRecording ? 'Listening to your voice...' : 'Type a message or press Enter...'}
          className="flex-1 px-4 py-3 rounded-2xl bg-[#FBF9F5] border border-[#EAE4DC] focus:border-[#8A9A86] focus:ring-2 focus:ring-[#8A9A86]/20 text-sm text-[#2C3E50] outline-none"
        />

        <button
          onClick={() => handleSend()}
          disabled={!input.trim() || isSending}
          className={`p-3 rounded-2xl font-semibold transition-all shadow-xs ${
            !input.trim() || isSending
              ? 'bg-[#E2DACD] text-[#9E9485] cursor-not-allowed'
              : 'bg-[#8A9A86] hover:bg-[#7A8A76] text-white active:scale-95'
          }`}
        >
          <Send className="w-5 h-5" />
        </button>
      </div>

    </div>
  );
};
