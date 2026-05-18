import React from "react";

const colorMap = {
  blue: { bg: "#2D2D8E", light: "#EEF0FF", text: "#2D2D8E" },
  red: { bg: "#CC1A1A", light: "#FFF0F0", text: "#CC1A1A" },
  emerald: { bg: "#059669", light: "#ECFDF5", text: "#059669" },
  amber: { bg: "#D97706", light: "#FFFBEB", text: "#D97706" },
};

export default function StatCard({ title, value, icon: Icon, color = "blue" }) {
  const c = colorMap[color] || colorMap.blue;
  return (
    <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{title}</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{value}</p>
        </div>
        <div className="p-2.5 rounded-xl" style={{ background: c.light }}>
          <Icon className="w-5 h-5" style={{ color: c.bg }} />
        </div>
      </div>
      <div className="mt-3 h-1 rounded-full" style={{ background: c.light }}>
        <div className="h-1 w-1/2 rounded-full" style={{ background: c.bg }}></div>
      </div>
    </div>
  );
}