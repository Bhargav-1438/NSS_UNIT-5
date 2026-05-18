import React, { useState, useMemo } from "react";
import { supabase } from "@/api/supabaseClient";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { Search, CheckCircle2, XCircle, Users, ClipboardCheck, Star, RotateCcw } from "lucide-react";
import { format } from "date-fns";

const ratingLabels = ["No work", "Just present", "Normal", "Excellent"];
const ratingColors = [
  "bg-red-50 text-red-700 border-red-200",
  "bg-amber-50 text-amber-700 border-amber-200",
  "bg-blue-50 text-blue-700 border-blue-200",
  "bg-emerald-50 text-emerald-700 border-emerald-200",
];

export default function Attendance() {
  const urlParams = new URLSearchParams(window.location.search);
  const preselectedEventId = urlParams.get("eventId");

  const [selectedEventId, setSelectedEventId] = useState(preselectedEventId || "");
  const [search, setSearch] = useState("");
  const queryClient = useQueryClient();

  const { data: events = [] } = useQuery({
    queryKey: ["events"],
    queryFn: async () => {
      const { data, error } = await supabase.from('events').select('*').order('event_date', { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const { data: participations = [], isLoading: pLoading } = useQuery({
    queryKey: ["participations"],
    queryFn: async () => {
      const { data, error } = await supabase.from('event_participation').select('*');
      if (error) throw error;
      return data;
    },
  });

  const selectedEvent = events.find((e) => e.id === selectedEventId);

  // Only confirmed volunteers for this event
  const confirmedParticipants = useMemo(() => {
    if (!selectedEventId) return [];
    return participations.filter(
      (p) => p.event_id === selectedEventId && p.registration_status === "Confirmed"
    );
  }, [participations, selectedEventId]);

  const filteredParticipants = useMemo(() => {
    if (!search.trim()) return confirmedParticipants;
    const q = search.toLowerCase();
    return confirmedParticipants.filter(
      (p) => p.volunteer_name?.toLowerCase().includes(q) || p.volunteer_roll_number?.toLowerCase().includes(q)
    );
  }, [confirmedParticipants, search]);

  const presentCount = confirmedParticipants.filter((p) => p.attendance_status === "Present").length;
  const absentCount = confirmedParticipants.filter((p) => p.attendance_status === "Absent").length;
  const unmarkedCount = confirmedParticipants.filter((p) => !p.attendance_status || p.attendance_status === "Unmarked").length;

  const updateAttendanceMutation = useMutation({
    mutationFn: async ({ participationId, status, volunteerId }) => {
      const now = new Date();
      const timeStr = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      const updates = { attendance_status: status };
      if (status === "Present") updates.arrival_time = timeStr;
      if (status === "Absent") { updates.arrival_time = null; updates.work_rating = null; }
      const { error } = await supabase.from('event_participation').update(updates).eq('id', participationId);
      if (error) throw error;
      return { volunteerId, status };
    },
    onSuccess: ({ volunteerId, status }) => {
      queryClient.invalidateQueries({ queryKey: ["participations"] });
      if (volunteerId) recalcStats(volunteerId);
    },
  });

  const resetAttendanceMutation = useMutation({
    mutationFn: async ({ participationId, volunteerId }) => {
      const { error } = await supabase.from('event_participation').update({
        attendance_status: 'Unmarked',
        arrival_time: null,
        work_rating: null,
      }).eq('id', participationId);
      if (error) throw error;
      return volunteerId;
    },
    onSuccess: (volunteerId) => {
      queryClient.invalidateQueries({ queryKey: ["participations"] });
      if (volunteerId) recalcStats(volunteerId);
      toast.success("Attendance reset successfully");
    },
    onError: () => toast.error("Error resetting attendance"),
  });

  const rateParticipantMutation = useMutation({
    mutationFn: async ({ participationId, rating, volunteerId }) => {
      const { error } = await supabase.from('event_participation').update({ work_rating: rating }).eq('id', participationId);
      if (error) throw error;
      return volunteerId;
    },
    onSuccess: (volunteerId) => {
      queryClient.invalidateQueries({ queryKey: ["participations"] });
      recalcStats(volunteerId);
    },
  });

  const recalcStats = async (volunteerId) => {
    const { data: events_data } = await supabase.from('events').select('*');
    const notHeldIds = new Set((events_data || []).filter((e) => e.event_status === "Not Held").map((e) => e.id));
    const { data: volParts } = await supabase.from('event_participation').select('*').eq('volunteer_id', volunteerId).eq('registration_status', 'Confirmed');
    const validParts = (volParts || []).filter((p) => !notHeldIds.has(p.event_id));
    const attended = validParts.filter((p) => p.attendance_status === "Present");
    const ratedParts = attended.filter((p) => p.work_rating !== undefined && p.work_rating !== null);
    const avgRating = ratedParts.length > 0
      ? ratedParts.reduce((s, p) => s + p.work_rating, 0) / ratedParts.length
      : 0;
    await supabase.from('volunteers').update({
      total_events_attended: attended.length,
      average_work_rating: Math.round(avgRating * 100) / 100,
    }).eq('id', volunteerId);
    queryClient.invalidateQueries({ queryKey: ["volunteers"] });
  };

  // Mark all present / all absent
  const markAll = async (status) => {
    const unmarked = confirmedParticipants.filter((p) => !p.attendance_status || p.attendance_status !== status);
    for (const p of unmarked) {
      await updateAttendanceMutation.mutateAsync({ participationId: p.id, status, volunteerId: p.volunteer_id });
    }
    toast.success(`All marked as ${status}`);
  };

  const isNotHeld = selectedEvent?.event_status === "Not Held";

  return (
    <div className="p-4 md:p-8 max-w-3xl mx-auto space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Attendance</h2>
        <p className="text-sm text-slate-400 mt-0.5">ERP-style attendance for confirmed volunteers</p>
      </div>

      {/* Event selector */}
      <Select value={selectedEventId} onValueChange={setSelectedEventId}>
        <SelectTrigger className="bg-white">
          <SelectValue placeholder="Select an event..." />
        </SelectTrigger>
        <SelectContent>
          {events.map((event) => (
            <SelectItem key={event.id} value={event.id}>
              {event.event_name} — {event.event_date ? new Date(event.event_date).toLocaleDateString() : "No date"}
              {event.event_status === "Not Held" ? " (Not Held)" : ""}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {selectedEventId && selectedEvent && (
        <>
          {/* Event Summary */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <p className="font-semibold text-slate-900">{selectedEvent.event_name}</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  {selectedEvent.event_date ? format(new Date(selectedEvent.event_date), "MMM d, yyyy") : "No date"}
                  {selectedEvent.event_location ? ` • ${selectedEvent.event_location}` : ""}
                </p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <Badge className={isNotHeld ? "bg-red-50 text-red-600" : "bg-blue-50 text-blue-700"}>
                  {selectedEvent.event_status || "Upcoming"}
                </Badge>
                <Badge className="bg-slate-100 text-slate-600 text-xs">
                  <Users className="w-3 h-3 mr-1" />{confirmedParticipants.length} confirmed
                </Badge>
              </div>
            </div>

            {!isNotHeld && confirmedParticipants.length > 0 && (
              <div className="flex gap-3 mt-3 pt-3 border-t border-slate-100">
                <div className="flex-1 text-center">
                  <p className="text-lg font-bold text-emerald-600">{presentCount}</p>
                  <p className="text-[10px] text-slate-400">Present</p>
                </div>
                <div className="flex-1 text-center">
                  <p className="text-lg font-bold text-red-500">{absentCount}</p>
                  <p className="text-[10px] text-slate-400">Absent</p>
                </div>
                <div className="flex-1 text-center">
                  <p className="text-lg font-bold text-slate-400">{unmarkedCount}</p>
                  <p className="text-[10px] text-slate-400">Unmarked</p>
                </div>
                <div className="flex-1">
                  {/* Progress bar */}
                  <div className="w-full bg-slate-100 rounded-full h-2 mt-2">
                    <div
                      className="h-2 rounded-full bg-emerald-500 transition-all"
                      style={{ width: confirmedParticipants.length > 0 ? `${((presentCount + absentCount) / confirmedParticipants.length) * 100}%` : "0%" }}
                    />
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1 text-right">
                    {confirmedParticipants.length > 0 ? Math.round(((presentCount + absentCount) / confirmedParticipants.length) * 100) : 0}% done
                  </p>
                </div>
              </div>
            )}
          </div>

          {isNotHeld ? (
            <div className="bg-red-50 border border-red-100 rounded-2xl p-6 text-center">
              <XCircle className="w-10 h-10 text-red-400 mx-auto mb-2" />
              <p className="font-semibold text-red-700">This event was not held</p>
              <p className="text-sm text-red-400 mt-1">Attendance cannot be taken for cancelled/postponed events. No volunteers are penalized.</p>
            </div>
          ) : confirmedParticipants.length === 0 ? (
            <div className="bg-white border border-slate-100 rounded-2xl p-10 text-center">
              <Users className="w-10 h-10 text-slate-200 mx-auto mb-3" />
              <p className="font-semibold text-slate-600">No confirmed volunteers</p>
              <p className="text-sm text-slate-400 mt-1">Go to Events → Edit to confirm volunteers for this event.</p>
            </div>
          ) : (
            <>
              {/* Quick Actions */}
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
                <p className="text-xs font-semibold text-slate-500 mb-3 uppercase tracking-wide">Quick Actions</p>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => markAll("Present")}
                    className="flex items-center justify-center gap-2 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 font-medium text-sm hover:bg-emerald-100 transition-colors"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    All Present
                  </button>
                  <button
                    onClick={() => markAll("Absent")}
                    className="flex items-center justify-center gap-2 py-3 rounded-xl bg-red-50 border border-red-200 text-red-600 font-medium text-sm hover:bg-red-100 transition-colors"
                  >
                    <XCircle className="w-4 h-4" />
                    All Absent
                  </button>
                </div>
              </div>

              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search volunteer..."
                  className="pl-9 bg-white"
                />
              </div>

              {/* Volunteer Rows */}
              {pLoading ? (
                <div className="space-y-2">
                  {[1, 2, 3].map((i) => <Skeleton key={i} className="h-20 rounded-xl" />)}
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredParticipants.length === 0 && (
                    <div className="text-center py-10 text-slate-400 text-sm">No volunteers found</div>
                  )}
                  {filteredParticipants.map((p) => (
                    <ParticipantRow
                      key={p.id}
                      participation={p}
                      onMark={(status) => updateAttendanceMutation.mutate({ participationId: p.id, status, volunteerId: p.volunteer_id })}
                      onRate={(rating) => rateParticipantMutation.mutate({ participationId: p.id, rating, volunteerId: p.volunteer_id })}
                      onReset={() => resetAttendanceMutation.mutate({ participationId: p.id, volunteerId: p.volunteer_id })}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </>
      )}

      {!selectedEventId && (
        <div className="flex flex-col items-center justify-center py-20 text-center animate-in fade-in duration-300">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4" style={{ background: "#EEF0FF" }}>
            <ClipboardCheck className="w-8 h-8" style={{ color: "#2D2D8E" }} />
          </div>
          <p className="font-semibold text-slate-700 text-base">No event selected</p>
          <p className="text-sm text-slate-400 mt-1">Choose an event from the dropdown above to begin taking attendance.</p>
        </div>
      )}
    </div>
  );
}

function ParticipantRow({ participation, onMark, onRate, onReset }) {
  const status = participation.attendance_status;
  const isPresent = status === "Present";
  const isAbsent = status === "Absent";
  const isUnmarked = !status || status === "Unmarked";

  return (
    <div className={`bg-white rounded-xl border p-4 transition-all duration-200 ${
      isPresent ? "border-emerald-200 bg-emerald-50/30" : isAbsent ? "border-red-200 bg-red-50/20" : "border-slate-100"
    }`}>
      {/* Name + Buttons */}
      <div className="flex items-center gap-3">
        <div className="flex-1 min-w-0">
          <p className="font-medium text-sm text-slate-900 truncate">{participation.volunteer_name}</p>
          <p className="text-xs text-slate-400">{participation.volunteer_roll_number}</p>
          {participation.arrival_time && isPresent && (
            <p className="text-[10px] text-emerald-600 mt-0.5">Arrived {participation.arrival_time}</p>
          )}
        </div>

        {/* Present / Absent / Reset */}
        <div className="flex gap-2 shrink-0 items-center">
          <span
            title="Present"
            className={`w-9 h-9 rounded-full flex items-center justify-center border-2 cursor-pointer transition-all ${
              isPresent ? "bg-emerald-500 border-emerald-500 text-white" : "border-slate-300 hover:border-emerald-400 text-slate-400"
            }`}
            onClick={() => onMark("Present")}
          >
            <CheckCircle2 className="w-4 h-4" />
          </span>
          <span
            title="Absent"
            className={`w-9 h-9 rounded-full flex items-center justify-center border-2 cursor-pointer transition-all ${
              isAbsent ? "bg-red-500 border-red-500 text-white" : "border-slate-300 hover:border-red-400 text-slate-400"
            }`}
            onClick={() => onMark("Absent")}
          >
            <XCircle className="w-4 h-4" />
          </span>
          {/* Reset — only show if marked */}
          {!isUnmarked && (
            <span
              title="Reset attendance"
              className="w-9 h-9 rounded-full flex items-center justify-center border-2 border-slate-200 cursor-pointer hover:border-slate-400 hover:bg-slate-50 text-slate-400 transition-all"
              onClick={onReset}
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </span>
          )}
        </div>
      </div>

      {/* Rating row — only for present volunteers */}
      {isPresent && (
        <div className="flex gap-1.5 mt-3">
          {[0, 1, 2, 3].map((rating) => (
            <button
              key={rating}
              onClick={() => onRate(rating)}
              className={`flex-1 py-1.5 px-1 rounded-lg text-[10px] font-medium border transition-all duration-150 ${
                participation.work_rating === rating
                  ? ratingColors[rating]
                  : "bg-slate-50 text-slate-400 border-slate-100 hover:bg-slate-100"
              }`}
            >
              {ratingLabels[rating]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}