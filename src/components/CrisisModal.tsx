import React from 'react';
import { X, Heart, Phone, MessageSquare, ShieldAlert, LifeBuoy } from 'lucide-react';

interface CrisisModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CrisisModal: React.FC<CrisisModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#2C3E50]/40 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full border border-[#EAE4DC] shadow-xl space-y-6 relative">
        
        <button
          onClick={onClose}
          className="absolute right-6 top-6 p-2 rounded-full hover:bg-[#FBF9F5] text-[#8C9BAA] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#D98880] text-white flex items-center justify-center shadow-xs">
            <LifeBuoy className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-[#2C3E50]">Support & Crisis Resources</h3>
            <p className="text-xs text-[#6B7C8E]">You are never alone. Immediate human help is free & confidential.</p>
          </div>
        </div>

        <div className="bg-[#FAF7F0] rounded-2xl p-4 border border-[#E4DDD2] text-xs text-[#2C3E50] leading-relaxed italic space-y-1">
          <p>
            "Sanctuary is designed as a calm emotional space and journaling companion. It is not a medical or psychological provider. If you are experiencing an urgent mental health emergency, please reach out to dedicated professionals immediately."
          </p>
        </div>

        <div className="space-y-3">
          
          {/* 988 Lifeline */}
          <div className="bg-[#FDF0ED] p-4 rounded-2xl border border-[#F5D8D4] flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#A85B52]">
                988 Suicide & Crisis Lifeline
              </span>
              <h4 className="text-sm font-bold text-[#2C3E50]">Call or Text 988</h4>
              <p className="text-[11px] text-[#A85B52]">Free, confidential, 24/7 support in US & Canada</p>
            </div>
            <a
              href="tel:988"
              className="px-4 py-2 rounded-xl bg-[#D98880] hover:bg-[#C8776F] text-white font-bold text-xs flex items-center gap-1.5 shadow-xs"
            >
              <Phone className="w-3.5 h-3.5" /> Call 988
            </a>
          </div>

          {/* Crisis Text Line */}
          <div className="bg-[#E8EFE8] p-4 rounded-2xl border border-[#CDE0CD] flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#4A6347]">
                Crisis Text Line
              </span>
              <h4 className="text-sm font-bold text-[#2C3E50]">Text HOME to 741741</h4>
              <p className="text-[11px] text-[#4A6347]">Connect with a live crisis counselor 24/7</p>
            </div>
            <a
              href="sms:741741?body=HOME"
              className="px-4 py-2 rounded-xl bg-[#8A9A86] hover:bg-[#7A8A76] text-white font-bold text-xs flex items-center gap-1.5 shadow-xs"
            >
              <MessageSquare className="w-3.5 h-3.5" /> Text HOME
            </a>
          </div>

          {/* International & Campus */}
          <div className="bg-[#F3EFE6] p-4 rounded-2xl border border-[#E4DDD2] space-y-1">
            <h5 className="text-xs font-bold text-[#2C3E50]">College Students & Working Professionals</h5>
            <p className="text-[11px] text-[#6B7C8E]">
              • College Students: Reach out to your Campus Counseling Center or Student Health Services.<br />
              • Working Professionals: Check your company's Employee Assistance Program (EAP) for free confidential counseling sessions.
            </p>
          </div>

        </div>

        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-[#2C3E50] text-white text-xs font-semibold"
        >
          Return to Sanctuary
        </button>

      </div>
    </div>
  );
};
