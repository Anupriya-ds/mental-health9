import React, { useState, useEffect, useRef } from 'react';
import { 
  Wind, Eye, Sparkles, RefreshCw, Volume2, VolumeX, Heart, CheckCircle2, 
  ArrowRight, ShieldCheck, Feather, RotateCw, Lightbulb, Play, Pause 
} from 'lucide-react';

interface GroundingToolkitProps {
  initialExerciseType?: string;
}

export const GroundingToolkit: React.FC<GroundingToolkitProps> = ({
  initialExerciseType,
}) => {
  const [activeTab, setActiveTab] = useState<'breathing' | 'sensory' | 'reframe' | 'affirmations'>(() => {
    if (initialExerciseType === 'sensory54321') return 'sensory';
    if (initialExerciseType === 'affirmation') return 'affirmations';
    if (initialExerciseType === 'reflection') return 'reframe';
    return 'breathing';
  });

  // --- BREATHING SPHERE STATES ---
  const [breathingRhythm, setBreathingRhythm] = useState<'box' | '478'>('478');
  const [isBreathingActive, setIsBreathingActive] = useState(false);
  const [breathPhase, setBreathPhase] = useState<'Inhale' | 'Hold' | 'Exhale' | 'Rest'>('Inhale');
  const [phaseSecondsLeft, setPhaseSecondsLeft] = useState(4);
  const [completedCycles, setCompletedCycles] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Web Audio Chime Generator
  const playCalmTone = (freq: number) => {
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);

        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.5);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start();
        osc.stop(ctx.currentTime + 1.5);
      }
    } catch (e) {
      // ignore
    }
  };

  // Breathing Loop Timer
  useEffect(() => {
    let interval: any = null;

    if (isBreathingActive) {
      interval = setInterval(() => {
        setPhaseSecondsLeft((prev) => {
          if (prev > 1) {
            return prev - 1;
          }

          // Transition to next phase
          if (breathingRhythm === '478') {
            if (breathPhase === 'Inhale') {
              setBreathPhase('Hold');
              playCalmTone(329.63); // E4
              return 7;
            } else if (breathPhase === 'Hold') {
              setBreathPhase('Exhale');
              playCalmTone(261.63); // C4
              return 8;
            } else {
              setBreathPhase('Inhale');
              playCalmTone(392.0); // G4
              setCompletedCycles((c) => c + 1);
              return 4;
            }
          } else {
            // Box Breathing 4-4-4-4
            if (breathPhase === 'Inhale') {
              setBreathPhase('Hold');
              playCalmTone(329.63);
              return 4;
            } else if (breathPhase === 'Hold') {
              setBreathPhase('Exhale');
              playCalmTone(261.63);
              return 4;
            } else if (breathPhase === 'Exhale') {
              setBreathPhase('Rest');
              return 4;
            } else {
              setBreathPhase('Inhale');
              playCalmTone(392.0);
              setCompletedCycles((c) => c + 1);
              return 4;
            }
          }
        });
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isBreathingActive, breathPhase, breathingRhythm, soundEnabled]);

  const toggleBreathing = () => {
    if (isBreathingActive) {
      setIsBreathingActive(false);
      setBreathPhase('Inhale');
      setPhaseSecondsLeft(4);
    } else {
      setIsBreathingActive(true);
      setBreathPhase('Inhale');
      setPhaseSecondsLeft(4);
      playCalmTone(392.0);
    }
  };

  // --- 5-4-3-2-1 SENSORY STATES ---
  const [sensorySteps, setSensorySteps] = useState([
    { count: 5, label: 'Things you can SEE around you', icon: '👀', items: ['', '', '', '', ''], done: false },
    { count: 4, label: 'Things you can PHYSICALLY TOUCH', icon: '✋', items: ['', '', '', ''], done: false },
    { count: 3, label: 'Things you can HEAR right now', icon: '👂', items: ['', '', ''], done: false },
    { count: 2, label: 'Things you can SMELL', icon: '🌸', items: ['', ''], done: false },
    { count: 1, label: 'Thing you can TASTE or savor', icon: '☕', items: [''], done: false },
  ]);

  const handleSensoryItemChange = (stepIdx: number, itemIdx: number, val: string) => {
    const next = [...sensorySteps];
    next[stepIdx].items[itemIdx] = val;
    next[stepIdx].done = next[stepIdx].items.every((it) => it.trim().length > 0);
    setSensorySteps(next);
  };

  // --- THOUGHT REFRAMER STATES ---
  const [heavyThought, setHeavyThought] = useState('');
  const [isReframing, setIsReframing] = useState(false);
  const [reframeResult, setReframeResult] = useState<any>(null);

  const handleReframe = async () => {
    if (!heavyThought.trim() || isReframing) return;
    setIsReframing(true);
    setReframeResult(null);

    try {
      const res = await fetch('/api/reframe-thought', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ thought: heavyThought }),
      });
      const data = await res.json();
      if (data.success && data.reframe) {
        setReframeResult(data.reframe);
      }
    } catch (e) {
      console.error(e);
      setReframeResult({
        originalThought: heavyThought,
        cognitivePattern: 'Stress Overload',
        reframedThought: 'This thought feels very real right now, but it is a reflection of current fatigue rather than my ultimate truth. I am doing the best I can step by step.',
        perspectiveShift: 'Uncoupling your worth from perfection.',
        gentleAffirmation: 'I give myself permission to rest and take things one breath at a time.',
      });
    } finally {
      setIsReframing(false);
    }
  };

  // --- AFFIRMATIONS DECK ---
  const affirmations = [
    { title: "Academic & Career Growth", text: "My worth is not defined by my productivity, grades, or sprint deliverables. I am worthy of rest." },
    { title: "Inner Trust", text: "I have survived 100% of my hardest days so far. I trust myself to navigate this next step with gentle grace." },
    { title: "Setting Boundaries", text: "Saying 'no' to overcommitment is saying 'yes' to my mental sanity and long-term health." },
    { title: "Overcoming Imposter Syndrome", text: "I do not need to know everything today. I am allowed to be a work in progress in rooms where I belong." },
    { title: "Social Connection", text: "It is okay to feel lonely during major life transitions. Deep belonging takes time to root." },
  ];
  const [affirmationIdx, setAffirmationIdx] = useState(0);

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      
      {/* Header Banner */}
      <div className="text-center space-y-2 pt-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E8EFE8] text-[#4A6347] text-xs font-semibold border border-[#CDE0CD]">
          <Wind className="w-3.5 h-3.5" />
          Mindful Grounding & Calm Sanctuary
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold text-[#2C3E50] tracking-tight">
          Grounding Toolkit for Quick Resets
        </h2>
        <p className="text-sm text-[#6B7C8E] max-w-lg mx-auto">
          Interactive micro-interventions designed to soothe an overstimulated nervous system in 2 minutes.
        </p>
      </div>

      {/* Toolkit Tabs Bar */}
      <div className="flex justify-center">
        <div className="bg-[#F3EFE6] p-1.5 rounded-2xl border border-[#E4DDD2] flex flex-wrap gap-1 max-w-md w-full">
          <button
            onClick={() => setActiveTab('breathing')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'breathing'
                ? 'bg-white text-[#2C3E50] shadow-xs'
                : 'text-[#6B7C8E] hover:text-[#2C3E50]'
            }`}
          >
            Breathing Sphere
          </button>
          <button
            onClick={() => setActiveTab('sensory')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'sensory'
                ? 'bg-white text-[#2C3E50] shadow-xs'
                : 'text-[#6B7C8E] hover:text-[#2C3E50]'
            }`}
          >
            5-4-3-2-1 Sensory
          </button>
          <button
            onClick={() => setActiveTab('reframe')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'reframe'
                ? 'bg-white text-[#2C3E50] shadow-xs'
                : 'text-[#6B7C8E] hover:text-[#2C3E50]'
            }`}
          >
            Thought Reframer
          </button>
          <button
            onClick={() => setActiveTab('affirmations')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'affirmations'
                ? 'bg-white text-[#2C3E50] shadow-xs'
                : 'text-[#6B7C8E] hover:text-[#2C3E50]'
            }`}
          >
            Affirmations
          </button>
        </div>
      </div>

      {/* --- TAB 1: BREATHING SPHERE --- */}
      {activeTab === 'breathing' && (
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-[#EAE4DC] shadow-sm shadow-[#2C3E50]/5 space-y-8 text-center">
          
          {/* Rhythm Selector & Sound Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#F2ECE1]">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#6B7C8E]">Technique:</span>
              <button
                onClick={() => { setBreathingRhythm('478'); setIsBreathingActive(false); }}
                className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all ${
                  breathingRhythm === '478' ? 'bg-[#8A9A86] text-white' : 'bg-[#F3EFE6] text-[#6B7C8E]'
                }`}
              >
                4-7-8 Relaxing Breath
              </button>
              <button
                onClick={() => { setBreathingRhythm('box'); setIsBreathingActive(false); }}
                className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all ${
                  breathingRhythm === 'box' ? 'bg-[#8A9A86] text-white' : 'bg-[#F3EFE6] text-[#6B7C8E]'
                }`}
              >
                4-4-4-4 Box Breathing
              </button>
            </div>

            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="p-2 rounded-xl bg-[#FBF9F5] border border-[#EAE4DC] text-xs font-medium text-[#6B7C8E] flex items-center gap-1.5"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-[#8A9A86]" /> : <VolumeX className="w-4 h-4 text-[#A85B52]" />}
              <span>{soundEnabled ? 'Chime On' : 'Muted'}</span>
            </button>
          </div>

          {/* Interactive Breathing Sphere Visualizer */}
          <div className="flex flex-col items-center justify-center py-6 space-y-6">
            <div className="relative w-56 h-56 sm:w-64 sm:h-64 flex items-center justify-center">
              
              {/* Outer Glowing Ring with scale transition */}
              <div
                className={`absolute inset-0 rounded-full border-4 border-[#8A9A86]/30 bg-[#8A9A86]/10 transition-all duration-1000 ${
                  isBreathingActive
                    ? breathPhase === 'Inhale'
                      ? 'scale-110 bg-[#8A9A86]/20 border-[#8A9A86]'
                      : breathPhase === 'Hold'
                      ? 'scale-110 bg-[#E5B25D]/20 border-[#E5B25D]'
                      : 'scale-90 bg-[#D98880]/20 border-[#D98880]'
                    : 'scale-100'
                }`}
              />

              {/* Inner Core Pulse */}
              <div
                className={`w-36 h-36 sm:w-40 sm:h-40 rounded-full bg-white shadow-lg shadow-[#8A9A86]/15 flex flex-col items-center justify-center space-y-1 transition-all duration-1000 z-10 border border-[#E2DACD] ${
                  isBreathingActive && breathPhase === 'Inhale' ? 'scale-105' : 'scale-100'
                }`}
              >
                <span className="text-xs font-bold uppercase tracking-widest text-[#8A9A86]">
                  {isBreathingActive ? breathPhase : 'Ready'}
                </span>
                <span className="text-3xl font-extrabold text-[#2C3E50]">
                  {isBreathingActive ? phaseSecondsLeft : 'Breathe'}
                </span>
                <span className="text-[10px] text-[#8C9BAA]">
                  {isBreathingActive ? `${completedCycles} rounds done` : 'Tap start below'}
                </span>
              </div>
            </div>

            {/* Play/Pause Button */}
            <button
              onClick={toggleBreathing}
              className={`px-8 py-3.5 rounded-2xl font-bold text-sm flex items-center gap-2 shadow-md transition-all active:scale-95 ${
                isBreathingActive
                  ? 'bg-[#D98880] hover:bg-[#C8776F] text-white shadow-[#D98880]/25'
                  : 'bg-[#8A9A86] hover:bg-[#7A8A76] text-white shadow-[#8A9A86]/25'
              }`}
            >
              {isBreathingActive ? (
                <>
                  <Pause className="w-5 h-5" />
                  <span>Pause Breathing</span>
                </>
              ) : (
                <>
                  <Play className="w-5 h-5 fill-white" />
                  <span>Start Breathing Session</span>
                </>
              )}
            </button>
          </div>

          <p className="text-xs text-[#8C9BAA] max-w-sm mx-auto italic">
            "Slowing your exhalation directly activates your vagus nerve, signaling safety to your physical body."
          </p>
        </div>
      )}

      {/* --- TAB 2: 5-4-3-2-1 SENSORY CHECK-IN --- */}
      {activeTab === 'sensory' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#EAE4DC] shadow-sm shadow-[#2C3E50]/5 space-y-6">
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-[#2C3E50]">5-4-3-2-1 Sensory Grounding</h3>
            <p className="text-xs text-[#6B7C8E]">
              Gently anchor your attention back to your current physical environment by filling in each tier below.
            </p>
          </div>

          <div className="space-y-4">
            {sensorySteps.map((step, sIdx) => (
              <div
                key={sIdx}
                className={`p-4 rounded-2xl border transition-all ${
                  step.done ? 'bg-[#E8EFE8] border-[#CDE0CD]' : 'bg-[#FBF9F5] border-[#EAE4DC]'
                }`}
              >
                <div className="flex items-center justify-between pb-2">
                  <span className="text-sm font-bold text-[#2C3E50] flex items-center gap-2">
                    <span>{step.icon}</span>
                    <span>{step.count} {step.label}</span>
                  </span>
                  {step.done && (
                    <span className="text-xs font-bold text-[#4A6347] flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" /> Grounded
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  {step.items.map((itemVal, iIdx) => (
                    <input
                      key={iIdx}
                      type="text"
                      value={itemVal}
                      onChange={(e) => handleSensoryItemChange(sIdx, iIdx, e.target.value)}
                      placeholder={`Item #${iIdx + 1}...`}
                      className="px-3 py-1.5 rounded-xl bg-white border border-[#E2DACD] text-xs text-[#2C3E50] focus:border-[#8A9A86] outline-none"
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- TAB 3: THOUGHT REFRAMER --- */}
      {activeTab === 'reframe' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#EAE4DC] shadow-sm shadow-[#2C3E50]/5 space-y-6">
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-[#2C3E50]">AI Thought Reframer</h3>
            <p className="text-xs text-[#6B7C8E]">
              Turn a heavy, catastrophic, or self-critical thought into a gentle, compassionate reframe.
            </p>
          </div>

          <div className="space-y-3">
            <textarea
              value={heavyThought}
              onChange={(e) => setHeavyThought(e.target.value)}
              placeholder="Type a heavy thought here... (e.g., 'If I don't finish all these deliverables by tonight, everyone will think I'm incompetent')"
              rows={3}
              className="w-full p-4 rounded-2xl bg-[#FBF9F5] border border-[#EAE4DC] focus:border-[#8A9A86] text-xs text-[#2C3E50] outline-none resize-none"
            />

            <button
              onClick={handleReframe}
              disabled={!heavyThought.trim() || isReframing}
              className="w-full py-3 rounded-2xl bg-[#8A9A86] hover:bg-[#7A8A76] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-all shadow-xs"
            >
              {isReframing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Reframing with self-compassion...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Generate Compassionate Reframe</span>
                </>
              )}
            </button>
          </div>

          {reframeResult && (
            <div className="bg-[#FAF7F0] rounded-2xl p-5 border border-[#E4DDD2] space-y-4 animate-fade-in">
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#B07B2D] bg-[#FDF6EA] px-2 py-0.5 rounded-full border border-[#F2E3C9]">
                  Identified Pattern: {reframeResult.cognitivePattern}
                </span>
                <h4 className="text-sm font-bold text-[#2C3E50] pt-1">
                  Balanced Reframe
                </h4>
                <p className="text-xs text-[#2C3E50] leading-relaxed italic">
                  "{reframeResult.reframedThought}"
                </p>
              </div>

              <div className="bg-white rounded-xl p-3 border border-[#E2DACD] space-y-1">
                <span className="text-[10px] font-bold text-[#8A9A86] uppercase tracking-wider block">
                  Gentle Affirmation
                </span>
                <p className="text-xs font-bold text-[#4A6347]">
                  "{reframeResult.gentleAffirmation}"
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* --- TAB 4: AFFIRMATIONS DECK --- */}
      {activeTab === 'affirmations' && (
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-[#EAE4DC] shadow-sm shadow-[#2C3E50]/5 text-center space-y-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8EFE8] text-[#4A6347] text-xs font-bold">
            <Feather className="w-3.5 h-3.5" />
            {affirmations[affirmationIdx].title}
          </div>

          <div className="bg-[#FAF7F0] rounded-3xl p-8 border border-[#E4DDD2] min-h-[160px] flex items-center justify-center shadow-inner">
            <p className="text-base sm:text-lg font-bold text-[#2C3E50] leading-relaxed italic">
              "{affirmations[affirmationIdx].text}"
            </p>
          </div>

          <div className="flex items-center justify-center gap-4">
            <button
              onClick={() => setAffirmationIdx((prev) => (prev > 0 ? prev - 1 : affirmations.length - 1))}
              className="px-4 py-2 rounded-xl bg-[#F3EFE6] hover:bg-[#EAE4DC] text-xs font-semibold text-[#2C3E50]"
            >
              Previous Card
            </button>
            <span className="text-xs text-[#8C9BAA]">
              {affirmationIdx + 1} of {affirmations.length}
            </span>
            <button
              onClick={() => setAffirmationIdx((prev) => (prev + 1) % affirmations.length)}
              className="px-4 py-2 rounded-xl bg-[#8A9A86] hover:bg-[#7A8A76] text-white text-xs font-semibold"
            >
              Next Card
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
