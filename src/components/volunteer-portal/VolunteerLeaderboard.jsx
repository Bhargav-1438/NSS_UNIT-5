import React from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/api/supabaseClient";
import { Trophy, Star, Calendar, Zap } from "lucide-react";

function parsePunctuality(arrivalTime) {
  if (!arrivalTime) return 1;
  const parts = arrivalTime.split(":");
  if (parts.length < 2) return 1;
  const total = parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
  if (total <= 9 * 60 + 15) return 2;
  if (total <= 9 * 60 + 45) return 1;
  return 0;
}

export default function VolunteerLeaderboard({ volunteers, currentVolunteerId }) {
  const { data: participations = [] } = useQuery({
    queryKey: ["participations"],
    queryFn: async () => {
      const { data, error } = await supabase.from('event_participation').select('*');
      if (error) throw error;
      return data;
    },
  });

  const { data: events = [] } = useQuery({
    queryKey: ["events"],
    queryFn: async () => {
      const { data, error } = await supabase.from('events').select('*');
      if (error) throw error;
      return data;
    },
  });

  const notHeldIds = new Set(events.filter((e) => e.event_status === "Not Held").map((e) => e.id));

  const scoreMap = {};
  participations.forEach((p) => {
    if (p.registration_status !== "Confirmed") return;
    if (p.attendance_status !== "Present") return;
    if (notHeldIds.has(p.event_id)) return;

    if (!scoreMap[p.volunteer_id]) scoreMap[p.volunteer_id] = { events: 0, totalRating: 0, totalPunctuality: 0 };
    scoreMap[p.volunteer_id].events += 1;
    scoreMap[p.volunteer_id].totalRating += (p.work_rating ?? 0);
    scoreMap[p.volunteer_id].totalPunctuality += parsePunctuality(p.arrival_time);
  });

  const top5 = volunteers
    .filter((v) => v.status === "active")
    .map((v) => {
      const s = scoreMap[v.id];
      if (!s || s.events === 0) return { ...v, _score: 0, _events: 0, _avg: 0 };
      const avg = s.totalRating / s.events;
      const punct = s.totalPunctuality / s.events;
      return { ...v, _score: s.events * 5 + avg * 3 + punct * 2, _events: s.events, _avg: avg };
    })
    .sort((a, b) => b._score - a._score)
    .slice(0, 5);

  const medals = ["🥇", "🥈", "🥉"];

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-bold text-slate-900">Leaderboard</h3>
        <p className="text-xs text-slate-400 mt-0.5">Top 5 volunteers by combined score (confirmed events only)</p>
      </div>
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center gap-2">
          <Trophy className="w-5 h-5 text-amber-500" />
          <span className="font-semibold text-slate-900">Top Volunteers</span>
        </div>
        <div className="divide-y divide-slate-50">
          {top5.every((v) => v._score === 0) && (
            <div className="px-5 py-10 text-center">
              <Trophy className="w-8 h-8 text-slate-200 mx-auto mb-3" />
              <p className="text-slate-500 text-sm font-medium">No leaderboard data yet</p>
              <p className="text-xs text-slate-400 mt-1">Leaderboard will appear after attendance records are created.</p>
            </div>
          )}
          {!top5.every((v) => v._score === 0) && top5.map((vol, i) => (
            <div
              key={vol.id}
              className={`flex items-center gap-4 px-5 py-3.5 transition-colors ${vol.id === currentVolunteerId ? "bg-blue-50" : "hover:bg-slate-50/50"}`}
            >
              <span className="text-lg w-8 text-center shrink-0">{i < 3 ? medals[i] : `#${i + 1}`}</span>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-slate-900 text-sm truncate">
                  {vol.name}
                  {vol.id === currentVolunteerId && <span className="ml-2 text-[10px] text-blue-600 font-semibold">YOU</span>}
                </p>
                <p className="text-xs text-slate-400">{vol.roll_number}</p>
              </div>
              <div className="text-right shrink-0">
                <div className="flex items-center gap-1 justify-end">
                  <Zap className="w-3 h-3 text-indigo-400" />
                  <span className="text-sm font-bold text-slate-900">{vol._score.toFixed(1)}</span>
                </div>
                <div className="flex gap-2 justify-end mt-0.5">
                  <span className="flex items-center gap-0.5 text-xs text-slate-400">
                    <Calendar className="w-3 h-3" />{vol._events}
                  </span>
                  <span className="flex items-center gap-0.5 text-xs text-slate-400">
                    <Star className="w-3 h-3 text-amber-400 fill-amber-400" />{vol._avg.toFixed(1)}
                  </span>
                </div>
              </div>
            </div>
          ))}

        </div>
      </div>
    </div>
  );
}