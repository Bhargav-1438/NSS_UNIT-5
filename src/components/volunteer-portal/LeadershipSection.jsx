import React from "react";

const MaleAvatar = () => (
  <svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
    <circle cx="40" cy="40" r="40" fill="#E8EAF6" />
    <circle cx="40" cy="30" r="13" fill="#9FA8DA" />
    <ellipse cx="40" cy="62" rx="22" ry="14" fill="#9FA8DA" />
  </svg>
);

const FemaleAvatar = () => (
  <svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
    <circle cx="40" cy="40" r="40" fill="#FCE4EC" />
    <circle cx="40" cy="30" r="13" fill="#F48FB1" />
    <ellipse cx="40" cy="62" rx="22" ry="14" fill="#F48FB1" />
    <path d="M28 34 Q40 50 52 34" stroke="#FCE4EC" strokeWidth="2.5" fill="none" />
  </svg>
);

const NeutralAvatar = () => (
  <svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
    <circle cx="40" cy="40" r="40" fill="#E3F2FD" />
    <circle cx="40" cy="30" r="13" fill="#90CAF9" />
    <ellipse cx="40" cy="62" rx="22" ry="14" fill="#90CAF9" />
  </svg>
);

export default function LeadershipSection() {
  return (
    <div className="space-y-4">
      {/* Programme Officer */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 text-center">
        <div className="w-20 h-20 rounded-full mx-auto border-4 border-blue-100 shadow-sm overflow-hidden">
          <NeutralAvatar />
        </div>
        <p className="mt-3 font-bold text-slate-900 text-sm">Dr. [Programme Officer Name]</p>
        <p className="text-xs font-medium mt-0.5" style={{ color: "#2D2D8E" }}>NSS Programme Officer – Unit 5</p>
        <p className="text-xs text-slate-400 mt-0.5">CSE Department</p>
      </div>

      {/* Coordinators */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 text-center">
          <div className="w-16 h-16 rounded-full mx-auto border-4 border-blue-50 shadow-sm overflow-hidden">
            <MaleAvatar />
          </div>
          <p className="mt-2 font-semibold text-slate-900 text-xs leading-snug">[Coordinator Name]</p>
          <p className="text-[10px] font-medium mt-0.5" style={{ color: "#CC1A1A" }}>Coordinator</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 text-center">
          <div className="w-16 h-16 rounded-full mx-auto border-4 border-pink-50 shadow-sm overflow-hidden">
            <FemaleAvatar />
          </div>
          <p className="mt-2 font-semibold text-slate-900 text-xs leading-snug">[Coordinator Name]</p>
          <p className="text-[10px] font-medium mt-0.5" style={{ color: "#CC1A1A" }}>Coordinator</p>
        </div>
      </div>
    </div>
  );
}