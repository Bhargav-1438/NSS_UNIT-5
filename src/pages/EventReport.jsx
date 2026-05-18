import React, { useMemo } from "react";
import { supabase } from "@/api/supabaseClient";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { FileText, Users, Calendar, MapPin, Star, ArrowLeft, CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Skeleton } from "@/components/ui/skeleton";
import EventPhotos from "@/components/events/EventPhotos";

const ratingLabels = ["No work", "Just present", "Normal", "Excellent"];

const statusStyles = {
  Upcoming: "bg-blue-50 text-blue-700",
  Completed: "bg-emerald-50 text-emerald-700",
  "Not Held": "bg-red-50 text-red-600",
};

export default function EventReport() {
  const urlParams = new URLSearchParams(window.location.search);
  const eventId = urlParams.get("eventId");

  const { data: events = [] } = useQuery({
    queryKey: ["events"],
    queryFn: async () => {
      const { data, error } = await supabase.from('events').select('*');
      if (error) throw error;
      return data;
    },
  });

  const { data: participations = [], isLoading } = useQuery({
    queryKey: ["participations"],
    queryFn: async () => {
      const { data, error } = await supabase.from('event_participation').select('*');
      if (error) throw error;
      return data;
    },
  });

  const event = events.find((e) => e.id === eventId);

  const eventParticipants = useMemo(() => {
    return participations
      .filter((p) => p.event_id === eventId && p.registration_status === "Confirmed")
      .sort((a, b) => (a.volunteer_name || "").localeCompare(b.volunteer_name || ""));
  }, [participations, eventId]);

  const presentList = eventParticipants.filter((p) => p.attendance_status === "Present");
  const absentList = eventParticipants.filter((p) => p.attendance_status === "Absent");

  if (!eventId || (!isLoading && !event)) {
    return (
      <div className="p-4 md:p-8 max-w-3xl mx-auto text-center py-20">
        <p className="text-slate-400">Event not found</p>
        <Link to={createPageUrl("Events")}>
          <Button variant="outline" className="mt-4">Back to Events</Button>
        </Link>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="p-4 md:p-8 max-w-3xl mx-auto space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-40 rounded-2xl" />
        <Skeleton className="h-60 rounded-2xl" />
      </div>
    );
  }

  const isNotHeld = event?.event_status === "Not Held";

  return (
    <div className="p-4 md:p-8 max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link to={createPageUrl("Events")}>
          <Button variant="ghost" size="icon" className="shrink-0">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Event Report</h2>
          <p className="text-sm text-slate-400 mt-0.5">Participation & attendance summary</p>
        </div>
      </div>

      {/* Event Info Card */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-xl bg-indigo-50 shrink-0">
            <FileText className="w-6 h-6 text-indigo-600" />
          </div>
          <div className="flex-1">
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-xl font-bold text-slate-900">{event?.event_name}</h3>
              <Badge className={`text-xs shrink-0 ${statusStyles[event?.event_status] || statusStyles.Upcoming}`}>
                {event?.event_status || "Upcoming"}
              </Badge>
            </div>
            <div className="flex flex-wrap gap-3 mt-3">
              {event?.event_date && (
                <div className="flex items-center gap-1.5 text-sm text-slate-500">
                  <Calendar className="w-4 h-4" />
                  {format(new Date(event.event_date), "MMMM d, yyyy")}
                </div>
              )}
              {event?.event_location && (
                <div className="flex items-center gap-1.5 text-sm text-slate-500">
                  <MapPin className="w-4 h-4" />
                  {event.event_location}
                </div>
              )}
              {!isNotHeld && (
                <div className="flex items-center gap-1.5 text-sm text-slate-500">
                  <Users className="w-4 h-4" />
                  {presentList.length} / {eventParticipants.length} confirmed attended
                </div>
              )}
            </div>
            {event?.notes && (
              <p className="text-sm text-slate-400 mt-3">{event.notes}</p>
            )}
          </div>
        </div>

        {!isNotHeld && eventParticipants.length > 0 && (
          <div className="grid grid-cols-3 gap-3 mt-5 pt-4 border-t border-slate-100">
            <div className="text-center">
              <p className="text-2xl font-bold text-emerald-600">{presentList.length}</p>
              <p className="text-xs text-slate-400 mt-0.5">Present</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-red-500">{absentList.length}</p>
              <p className="text-xs text-slate-400 mt-0.5">Absent</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-slate-700">
                {eventParticipants.length > 0 ? Math.round((presentList.length / eventParticipants.length) * 100) : 0}%
              </p>
              <p className="text-xs text-slate-400 mt-0.5">Attendance</p>
            </div>
          </div>
        )}
      </div>

      {/* Photos */}
      <EventPhotos event={event} />

      {/* Attendance List */}
      {isNotHeld ? (
        <div className="bg-red-50 border border-red-100 rounded-2xl p-6 text-center">
          <p className="font-semibold text-red-700">This event was not held</p>
          <p className="text-sm text-red-400 mt-1">No attendance data. Confirmed volunteers are not penalized.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100">
            <h3 className="font-semibold text-slate-900">Confirmed Volunteers ({eventParticipants.length})</h3>
          </div>
          <div className="divide-y divide-slate-50">
            {eventParticipants.length === 0 && (
              <div className="p-8 text-center text-slate-400 text-sm">No confirmed volunteers for this event</div>
            )}
            {eventParticipants.map((p, i) => (
              <div key={p.id} className={`flex items-center gap-4 px-5 py-3 hover:bg-slate-50/50 transition-colors ${
                p.attendance_status === "Present" ? "bg-emerald-50/30" : p.attendance_status === "Absent" ? "bg-red-50/20" : ""
              }`}>
                <span className="text-xs font-medium text-slate-400 w-6 text-center">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm text-slate-900 truncate">{p.volunteer_name}</p>
                  <p className="text-xs text-slate-400">{p.volunteer_roll_number}</p>
                </div>
                {p.arrival_time && p.attendance_status === "Present" && (
                  <span className="text-xs text-slate-400 hidden sm:block">{p.arrival_time}</span>
                )}
                <div className="flex items-center gap-2 shrink-0">
                  {p.attendance_status === "Present" && (
                    <Badge className="bg-emerald-50 text-emerald-700 text-xs flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />Present
                    </Badge>
                  )}
                  {p.attendance_status === "Absent" && (
                    <Badge className="bg-red-50 text-red-600 text-xs flex items-center gap-1">
                      <XCircle className="w-3 h-3" />Absent
                    </Badge>
                  )}
                  {(!p.attendance_status || p.attendance_status === "Unmarked") && (
                    <Badge className="bg-slate-100 text-slate-500 text-xs">Pending</Badge>
                  )}
                  {p.work_rating !== undefined && p.work_rating !== null && p.attendance_status === "Present" && (
                    <Badge variant="secondary" className="text-xs flex items-center gap-1">
                      <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                      {ratingLabels[p.work_rating]}
                    </Badge>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}