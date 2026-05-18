import React from "react";
import { Trophy, Star, Calendar, Zap } from "lucide-react";

function parsePunctualityScore(arrivalTime) {
  if (!arrivalTime) return 1;
  const parts = arrivalTime.split(":");
  if (parts.length < 2) return 1;
  const totalMins = parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
  if (totalMins <= 9 * 60 + 15) return 2;
  if (totalMins <= 9 * 60 + 45) return 1;
  return 0;
}

export default function TopVolunteers({ volunteers, participations = [], notHeldEventIds = new Set() }) {
  const scoreMap = {};

  participations.forEach((p) => {
    // Only count confirmed volunteers in non-cancelled events
    if (p.registration_status !== "Confirmed") return;
    if (p.attendance_status !== "Present") return;
    if (notHeldEventIds.has(p.event_id)) return;

    const vid = p.volunteer_id;
    if (!scoreMap[vid]) {
      scoreMap[vid] = { eventsAttended: 0, totalRating: 0, totalPunctuality: 0 };
    }
    scoreMap[vid].eventsAttended += 1;
    scoreMap[vid].totalRating += (p.work_rating ?? 0);
    scoreMap[vid].totalPunctuality += parsePunctualityScore(p.arrival_time);
  });

  const top5 = volunteers
    .filter((v) => v.status === "active")
    .map((v) => {
      const s = scoreMap[v.id];
      if (!s || s.eventsAttended === 0) {
        return { ...v, _score: 0, _events: 0, _avgRating: 0 };
      }
      const avgRating = s.totalRating / s.eventsAttended;
      const avgPunctuality = s.totalPunctuality / s.eventsAttended;
      const score = s.eventsAttended * 5 + avgRating * 3 + avgPunctuality * 2;
      return { ...v, _score: score, _events: s.eventsAttended, _avgRating: avgRating };
    })
    .sort((a, b) => b._score - a._score)
    .slice(0, 5);

  const medals = ["🥇", "🥈", "🥉"];

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      <div className="p-5 border-b border-gray-100 flex items-center gap-2">
        <Trophy className="w-5 h-5 text-amber-500" />
        <h3 className="font-semibold text-slate-900">Top Volunteers</h3>
      </div>
      <div className="divide-y divide-slate-50">
        {top5.length === 0 && (
          <div className="p-8 text-center text-slate-400 text-sm">No volunteer data yet</div>
        )}
        {top5.map((vol, i) => (
          <div key={vol.id} className="flex items-center gap-4 px-5 py-3.5 hover:bg-slate-50/50 transition-colors">
            <span className="text-lg w-8 text-center shrink-0">{i < 3 ? medals[i] : `#${i + 1}`}</span>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-slate-900 text-sm truncate">{vol.name}</p>
              <p className="text-xs text-slate-400">{vol.roll_number}</p>
            </div>
            <div className="text-right shrink-0 space-y-0.5">
              <div className="flex items-center gap-1 justify-end">
                <Zap className="w-3 h-3 text-indigo-400" />
                <span className="text-sm font-bold text-slate-900">{vol._score.toFixed(1)}</span>
              </div>
              <div className="flex items-center gap-2 justify-end">
                <span className="flex items-center gap-0.5 text-xs text-slate-400">
                  <Calendar className="w-3 h-3" />{vol._events}
                </span>
                <span className="flex items-center gap-0.5 text-xs text-slate-400">
                  <Star className="w-3 h-3 text-amber-400 fill-amber-400" />{vol._avgRating.toFixed(1)}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}