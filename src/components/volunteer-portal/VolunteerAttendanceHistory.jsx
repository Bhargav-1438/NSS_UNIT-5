import React from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/api/supabaseClient";
import { Badge } from "@/components/ui/badge";
import { Calendar, Star, Clock, Users } from "lucide-react";
import { format } from "date-fns";

const ratingLabels = ["No work", "Just present", "Normal", "Excellent"];
const ratingColors = ["bg-slate-100 text-slate-500", "bg-yellow-50 text-yellow-600", "bg-blue-50 text-blue-600", "bg-green-50 text-green-700"];

export default function VolunteerAttendanceHistory({ volunteerId }) {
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
      const { data, error } = await supabase.from('events').select('*').order('event_date', { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const eventsMap = Object.fromEntries(events.map((e) => [e.id, e]));

  // Only show participation records for this volunteer that are Confirmed
  const myHistory = participations
    .filter((p) => p.volunteer_id === volunteerId && p.registration_status === "Confirmed")
    .sort((a, b) => {
      const ea = eventsMap[a.event_id];
      const eb = eventsMap[b.event_id];
      return new Date(eb?.event_date || 0) - new Date(ea?.event_date || 0);
    });

  const attendedCount = myHistory.filter((p) => p.attendance_status === "Present").length;
  const confirmedCount = myHistory.length;
  const attendancePct = confirmedCount > 0 ? Math.round((attendedCount / confirmedCount) * 100) : 0;

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-bold text-slate-900">Attendance History</h3>
        <p className="text-xs text-slate-400 mt-0.5">{attendedCount} of {confirmedCount} confirmed events attended</p>
      </div>

      {confirmedCount > 0 && (
        <div className="bg-white rounded-2xl border border-slate-100 p-4 flex items-center gap-4">
          <div className="flex-1">
            <div className="flex justify-between text-xs text-slate-500 mb-1">
              <span>Attendance Rate</span>
              <span className="font-semibold text-slate-800">{attendancePct}%</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2">
              <div
                className="h-2 rounded-full bg-emerald-500 transition-all"
                style={{ width: `${attendancePct}%` }}
              />
            </div>
          </div>
          <div className="text-right shrink-0">
            <p className="text-2xl font-bold text-emerald-600">{attendedCount}</p>
            <p className="text-[10px] text-slate-400">events</p>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="divide-y divide-slate-50">
          {myHistory.length === 0 && (
            <div className="p-12 text-center">
              <Calendar className="w-8 h-8 text-slate-200 mx-auto mb-3" />
              <p className="font-medium text-slate-500 text-sm">No attendance history yet</p>
              <p className="text-xs text-slate-400 mt-1">Your attendance will appear here once events are confirmed.</p>
            </div>
          )}
          {myHistory.map((rec) => {
            const event = eventsMap[rec.event_id];
            const isNotHeld = event?.event_status === "Not Held";
            return (
              <div key={rec.id} className="px-5 py-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm text-slate-900 truncate">{event?.event_name || "Unknown Event"}</p>
                    <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                      {event?.event_date && (
                        <span className="flex items-center gap-1 text-xs text-slate-400">
                          <Calendar className="w-3 h-3" />
                          {format(new Date(event.event_date), "MMM d, yyyy")}
                        </span>
                      )}
                      {rec.arrival_time && rec.attendance_status === "Present" && (
                        <span className="flex items-center gap-1 text-xs text-slate-400">
                          <Clock className="w-3 h-3" />
                          {rec.arrival_time}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1.5 shrink-0">
                    {isNotHeld ? (
                      <Badge className="bg-gray-100 text-gray-500 text-xs">Not Held</Badge>
                    ) : (
                      <Badge className={rec.attendance_status === "Present" ? "bg-green-50 text-green-700 text-xs" : rec.attendance_status === "Absent" ? "bg-red-50 text-red-600 text-xs" : "bg-slate-100 text-slate-500 text-xs"}>
                        {rec.attendance_status === "Unmarked" ? "Pending" : (rec.attendance_status || "Pending")}
                      </Badge>
                    )}
                    {rec.work_rating !== undefined && rec.work_rating !== null && !isNotHeld && (
                      <Badge className={`text-xs ${ratingColors[rec.work_rating] || ratingColors[0]}`}>
                        <Star className="w-3 h-3 mr-1" />{ratingLabels[rec.work_rating]}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}