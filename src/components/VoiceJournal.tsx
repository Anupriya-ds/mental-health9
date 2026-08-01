import React, { useState, useEffect, useRef } from 'react';
import { 
  Mic, MicOff, Play, Pause, RefreshCw, Sparkles, Volume2, VolumeX, 
  Send, Heart, Feather, BookOpen, MessageCircle, ArrowRight, ShieldCheck, 
  HelpCircle, ChevronDown, CheckCircle2
} from 'lucide-react';
import { JournalEntry, EmotionCategory, EmotionalAnalysis } from '../types';

interface VoiceJournalProps {
  onAddJournalEntry: (entry: JournalEntry) => void;
  onOpenConfidantWithEntry: (entry: JournalEntry) => void;
  onOpenGroundingPrompt: (promptType: string) => void;
}

export const VoiceJournal: React.FC<VoiceJournalProps> = ({
  onAddJournalEntry,
  onOpenConfidantWithEntry,
  onOpenGroundingPrompt,
}) => {
  // Voice Recording & Input States
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<EmotionCategory>('General');
  const [selectedTone, setSelectedTone] = useState<string>('Exhausted/Quiet');
  
  // Analysis & Loading States
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentAnalysis, setCurrentAnalysis] = useState<EmotionalAnalysis | null>(null);
  const [lastSavedEntry, setLastSavedEntry] = useState<JournalEntry | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);

  // Web Speech Recognition Ref
  const recognitionRef = useRef<any>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize Web Speech API on mount
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        let currentTranscript = '';
        for (let i = 0; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript + ' ';
        }
        setTranscript(currentTranscript);
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition notice:', event.error);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setSpeechSupported(false);
        }
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
    } else {
      setSpeechSupported(false);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {
          // ignore
        }
      }
    };
  }, []);

  // Timer Effect for Voice Recording
  useEffect(() => {
    if (isRecording) {
      timerRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
  }, [isRecording]);

  const toggleRecording = () => {
    if (!speechSupported && !isRecording) {
      alert('Speech recognition is not supported or permitted in this browser environment. You can type your journal entry directly below!');
      return;
    }

    if (isRecording) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {
          console.error(e);
        }
      }
      setIsRecording(false);
    } else {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.start();
          setIsRecording(true);
        } catch (e) {
          console.error('Error starting speech recognition:', e);
        }
      }
    }
  };

  const handleClear = () => {
    setTranscript('');
    setRecordingSeconds(0);
    setCurrentAnalysis(null);
    setLastSavedEntry(null);
  };

  // Submit to Backend Empathy Engine
  const handleAnalyze = async () => {
    if (!transcript.trim()) return;

    setIsAnalyzing(true);
    setCurrentAnalysis(null);

    try {
      const response = await fetch('/api/analyze-journal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: transcript,
          category: selectedCategory,
          audioTone: selectedTone,
          inputMethod: recordingSeconds > 0 ? 'voice' : 'text',
        }),
      });

      const data = await response.json();

      if (data.success && data.analysis) {
        const analysis: EmotionalAnalysis = data.analysis;
        setCurrentAnalysis(analysis);

        const newEntry: JournalEntry = {
          id: `entry-${Date.now()}`,
          timestamp: new Date().toISOString(),
          dateFormatted: 'Just now',
          rawInput: transcript,
          inputMethod: recordingSeconds > 0 ? 'voice' : 'text',
          audioDurationSeconds: recordingSeconds > 0 ? recordingSeconds : undefined,
          category: selectedCategory,
          analysis,
          isFavorite: false,
          chatThread: [
            {
              id: `msg-${Date.now()}-1`,
              sender: 'user',
              text: transcript,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            },
            {
              id: `msg-${Date.now()}-2`,
              sender: 'confidant',
              text: analysis.empathyResponse,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            },
          ],
        };

        setLastSavedEntry(newEntry);
        onAddJournalEntry(newEntry);
      } else {
        throw new Error(data.error || 'Analysis failed');
      }
    } catch (err) {
      console.error('Error analyzing journal:', err);
      // Fallback analysis if API network is interrupted
      const fallbackAnalysis: EmotionalAnalysis = {
        primaryEmotion: 'Emotional Overload & Reflection',
        moodScore: 48,
        intensity: 'Moderate',
        emotionalDrivers: ['Academic & Work Demands', 'Inner Tension'],
        summary: 'You are taking a brave moment to reflect on heavy thoughts and seek mental clarity.',
        empathyResponse: 'Thank you for expressing what is on your mind. Carrying unexpressed stress takes a real physical and emotional toll. Take a soft, slow breath—you do not have to solve everything right now.',
        groundingPrompt: {
          title: '4-7-8 Breathing Pause',
          description: 'Take 3 cycles of slow, relaxing breaths.',
          type: 'breathing',
        },
        reflectionQuestions: [
          'What is one small thing you can let go of today?',
          'How can you be gentle with yourself over the next hour?',
        ],
      };
      setCurrentAnalysis(fallbackAnalysis);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Text-To-Speech for Confidant Response
  const toggleSpeech = (text: string) => {
    if ('speechSynthesis' in window) {
      if (isSpeaking) {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
      } else {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.95; // Gentle, slower speed
        utterance.pitch = 1.0;
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);
        setIsSpeaking(true);
        window.speechSynthesis.speak(utterance);
      }
    }
  };

  const formatSeconds = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      
      {/* Welcome Banner */}
      <div className="text-center space-y-2 pt-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E8EFE8] text-[#4A6347] text-xs font-semibold tracking-wide border border-[#CDE0CD]">
          <Feather className="w-3.5 h-3.5" />
          Safe, Judgment-Free Voice Space
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold text-[#2C3E50] tracking-tight">
          How is your mind feeling right now?
        </h2>
        <p className="text-sm text-[#6B7C8E] max-w-lg mx-auto">
          Tap the microphone to speak your thoughts freely, or type them in. Our Empathy Engine listens with warmth and deep emotional nuance.
        </p>
      </div>

      {/* Voice Recording Center Container */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm shadow-[#2C3E50]/5 border border-[#EAE4DC] space-y-6">
        
        {/* Main Microphone Interaction Circle */}
        <div className="flex flex-col items-center justify-center space-y-4 py-4">
          <div className="relative">
            {/* Glowing Pulse Rings when recording */}
            {isRecording && (
              <>
                <div className="absolute -inset-4 rounded-full bg-[#8A9A86]/20 animate-pulse-ring pointer-events-none" />
                <div className="absolute -inset-8 rounded-full bg-[#D98880]/15 animate-ping pointer-events-none" />
              </>
            )}

            <button
              onClick={toggleRecording}
              className={`relative z-10 w-24 h-24 sm:w-28 sm:h-28 rounded-full flex flex-col items-center justify-center transition-all duration-300 transform active:scale-95 shadow-md ${
                isRecording
                  ? 'bg-[#D98880] text-white shadow-[#D98880]/30 scale-105'
                  : 'bg-[#8A9A86] hover:bg-[#7A8A76] text-white shadow-[#8A9A86]/25 hover:scale-102'
              }`}
              title={isRecording ? 'Click to pause/stop recording' : 'Click to start voice journaling'}
            >
              {isRecording ? (
                <>
                  <MicOff className="w-8 h-8 animate-pulse" />
                  <span className="text-[11px] font-bold mt-1 tracking-wider uppercase">Recording</span>
                </>
              ) : (
                <>
                  <Mic className="w-8 h-8" />
                  <span className="text-[11px] font-bold mt-1 tracking-wider uppercase">Tap to Speak</span>
                </>
              )}
            </button>
          </div>

          {/* Recording Timer & Audio Waves Visualizer */}
          {isRecording ? (
            <div className="flex flex-col items-center space-y-1">
              <span className="text-xs font-bold text-[#D98880] bg-[#FDF0ED] px-3 py-1 rounded-full border border-[#F5D8D4]">
                Recording • {formatSeconds(recordingSeconds)}
              </span>
              <div className="flex items-center gap-1 h-6">
                <span className="w-1 bg-[#D98880] rounded-full h-3 animate-pulse" />
                <span className="w-1 bg-[#D98880] rounded-full h-5 animate-pulse delay-75" />
                <span className="w-1 bg-[#8A9A86] rounded-full h-2 animate-pulse delay-150" />
                <span className="w-1 bg-[#D98880] rounded-full h-6 animate-pulse delay-200" />
                <span className="w-1 bg-[#8A9A86] rounded-full h-4 animate-pulse delay-100" />
              </div>
            </div>
          ) : (
            <p className="text-xs text-[#8C9BAA]">
              {speechSupported ? 'Microphone ready. Speaks in standard English.' : 'Voice input not permitted. You can type below!'}
            </p>
          )}
        </div>

        {/* Live Transcript / Manual Text Box */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-[#6B7C8E]">
            <span className="flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-[#8A9A86]" />
              Your Spoken / Written Entry
            </span>
            {transcript && (
              <button
                onClick={handleClear}
                className="text-xs text-[#A85B52] hover:underline flex items-center gap-1"
              >
                <RefreshCw className="w-3 h-3" />
                Clear
              </button>
            )}
          </div>

          <textarea
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            placeholder="Tap the microphone above to speak, or write your entry here... (e.g. 'I feel stressed about my finals next week and I don't know where to start...')"
            rows={4}
            className="w-full p-4 rounded-2xl bg-[#FBF9F5] border border-[#EAE4DC] focus:border-[#8A9A86] focus:ring-2 focus:ring-[#8A9A86]/20 text-[#2C3E50] text-sm leading-relaxed placeholder:text-[#A0ACB8] resize-none transition-all outline-none"
          />
        </div>

        {/* Metadata Controls: Category & Acoustic Voice Tone */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#F2ECE1]">
          {/* Category Dropdown */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#6B7C8E] block">
              Life Area / Context
            </label>
            <div className="flex flex-wrap gap-1.5">
              {(['Academic', 'Career', 'Relationships', 'Personal', 'General'] as EmotionCategory[]).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                    selectedCategory === cat
                      ? 'bg-[#8A9A86] text-white shadow-xs font-semibold'
                      : 'bg-[#F3EFE6] text-[#6B7C8E] hover:bg-[#EBE5D9]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Voice Tone Inflection */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#6B7C8E] block">
              Voice Inflection / Tone Context
            </label>
            <div className="relative">
              <select
                value={selectedTone}
                onChange={(e) => setSelectedTone(e.target.value)}
                className="w-full appearance-none px-3 py-2 rounded-xl bg-[#FBF9F5] border border-[#EAE4DC] text-xs text-[#2C3E50] font-medium focus:border-[#8A9A86] outline-none"
              >
                <option value="Exhausted/Quiet">Exhausted / Quiet Tone</option>
                <option value="Rapid/Anxious">Rapid / Anxious Tone</option>
                <option value="Frustrated/Tense">Frustrated / Tense Tone</option>
                <option value="Calm/Reflective">Calm / Reflective Tone</option>
                <option value="Hesitant/Overwhelmed">Hesitant / Overwhelmed</option>
              </select>
              <ChevronDown className="w-4 h-4 text-[#8C9BAA] absolute right-3 top-2.5 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Submit Action Button */}
        <div className="pt-2 flex justify-end">
          <button
            onClick={handleAnalyze}
            disabled={!transcript.trim() || isAnalyzing}
            className={`w-full sm:w-auto px-6 py-3 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2 transition-all shadow-sm ${
              !transcript.trim() || isAnalyzing
                ? 'bg-[#E2DACD] text-[#9E9485] cursor-not-allowed'
                : 'bg-[#8A9A86] hover:bg-[#7A8A76] text-white shadow-[#8A9A86]/20 active:scale-98'
            }`}
          >
            {isAnalyzing ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-white" />
                <span>Listening with empathy...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-white" />
                <span>Analyze Entry with Empathy Engine</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Live Empathy Analysis Result Card */}
      {currentAnalysis && (
        <div className="bg-[#FAF7F0] rounded-3xl p-6 sm:p-8 border border-[#E4DDD2] shadow-md shadow-[#2C3E50]/5 space-y-6 animate-fade-in">
          
          {/* Header Badge */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#EAE4DC]">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-[#E8EFE8] text-[#4A6347] flex items-center justify-center">
                <Heart className="w-4 h-4 fill-[#4A6347]/20 text-[#4A6347]" />
              </span>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#6B7C8E]">
                  Empathy Engine Analysis
                </span>
                <h3 className="text-lg font-bold text-[#2C3E50]">
                  {currentAnalysis.primaryEmotion}
                </h3>
              </div>
            </div>

            {/* Mood Score Meter */}
            <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-2xl border border-[#E2DACD]">
              <div className="text-right">
                <span className="text-[10px] uppercase tracking-wider text-[#8C9BAA] font-semibold block">
                  Calm Index
                </span>
                <span className="text-base font-extrabold text-[#2C3E50]">
                  {currentAnalysis.moodScore}/100
                </span>
              </div>
              <div className="w-16 h-2 bg-[#EAE4DC] rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    currentAnalysis.moodScore > 70
                      ? 'bg-[#8A9A86]'
                      : currentAnalysis.moodScore > 40
                      ? 'bg-[#E5B25D]'
                      : 'bg-[#D98880]'
                  }`}
                  style={{ width: `${currentAnalysis.moodScore}%` }}
                />
              </div>
            </div>
          </div>

          {/* Emotional Drivers Tags */}
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-[#6B7C8E]">Key Emotional Drivers</span>
            <div className="flex flex-wrap gap-2">
              {currentAnalysis.emotionalDrivers.map((driver, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 rounded-full text-xs font-medium bg-white text-[#4A6347] border border-[#D5E2D5]"
                >
                  • {driver}
                </span>
              ))}
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-[#FDF0ED] text-[#C05D53] border border-[#F5D8D4]">
                Intensity: {currentAnalysis.intensity}
              </span>
            </div>
          </div>

          {/* Confidant Response Box */}
          <div className="bg-white rounded-2xl p-5 border border-[#E2DACD] space-y-3 relative">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#8A9A86] uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Sanctuary Confidant
              </span>
              <button
                onClick={() => toggleSpeech(currentAnalysis.empathyResponse)}
                className={`p-1.5 rounded-xl border text-xs font-medium flex items-center gap-1 transition-all ${
                  isSpeaking
                    ? 'bg-[#D98880] text-white border-[#D98880]'
                    : 'bg-[#FBF9F5] text-[#6B7C8E] hover:text-[#2C3E50] border-[#EAE4DC]'
                }`}
                title="Listen to soothing audio voice"
              >
                {isSpeaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                <span>{isSpeaking ? 'Pause Voice' : 'Listen'}</span>
              </button>
            </div>

            <p className="text-sm text-[#2C3E50] leading-relaxed font-normal italic">
              "{currentAnalysis.empathyResponse}"
            </p>
          </div>

          {/* Recommended Grounding Prompt & Next Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            
            {/* Grounding Exercise Invitation Card */}
            <div className="bg-[#E8EFE8] rounded-2xl p-4 border border-[#CDE0CD] flex flex-col justify-between space-y-3">
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#4A6347]">
                  Recommended Grounding Exercise
                </span>
                <h4 className="text-sm font-bold text-[#2C3E50]">
                  {currentAnalysis.groundingPrompt.title}
                </h4>
                <p className="text-xs text-[#4A6347] leading-normal">
                  {currentAnalysis.groundingPrompt.description}
                </p>
              </div>

              <button
                onClick={() => onOpenGroundingPrompt(currentAnalysis.groundingPrompt.type)}
                className="w-full px-4 py-2 rounded-xl bg-[#8A9A86] hover:bg-[#7A8A76] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
              >
                <span>Start Grounding Tool</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Chat Companion Action Card */}
            <div className="bg-[#FDF6EA] rounded-2xl p-4 border border-[#F2E3C9] flex flex-col justify-between space-y-3">
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#B07B2D]">
                  Confidant Conversation
                </span>
                <h4 className="text-sm font-bold text-[#2C3E50]">
                  Want to explore these feelings further?
                </h4>
                <p className="text-xs text-[#B07B2D] leading-normal">
                  Continue speaking or chatting back-and-forth with Sanctuary Confidant in a private safe room.
                </p>
              </div>

              {lastSavedEntry && (
                <button
                  onClick={() => onOpenConfidantWithEntry(lastSavedEntry)}
                  className="w-full px-4 py-2 rounded-xl bg-[#D98880] hover:bg-[#C8776F] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Chat with Sanctuary Confidant</span>
                </button>
              )}
            </div>

          </div>

          {/* Reflection Questions */}
          {currentAnalysis.reflectionQuestions && currentAnalysis.reflectionQuestions.length > 0 && (
            <div className="bg-white rounded-2xl p-4 border border-[#E2DACD] space-y-2">
              <span className="text-xs font-bold text-[#6B7C8E] block">
                Gentle Self-Reflection Prompts
              </span>
              <ul className="space-y-1.5 text-xs text-[#2C3E50]">
                {currentAnalysis.reflectionQuestions.map((q, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-[#8A9A86] font-bold">•</span>
                    <span>{q}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

        </div>
      )}

    </div>
  );
};
