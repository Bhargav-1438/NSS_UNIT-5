import React, { useMemo } from "react";
import { supabase } from "@/api/supabaseClient";
import { useQuery } from "@tanstack/react-query";
import { Users, UserCheck, Calendar, TrendingUp } from "lucide-react";
import StatCard from "../components/dashboard/StatCard";
import TopVolunteers from "../components/dashboard/TopVolunteers";
import RecalculateStats from "../components/dashboard/RecalculateStats";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { data: volunteers = [], isLoading: vLoading } = useQuery({
    queryKey: ["volunteers"],
    queryFn: async () => {
      const { data, error } = await supabase.from('volunteers').select('*');
      if (error) throw error;
      return data;
    },
  });

  const { data: events = [], isLoading: eLoading } = useQuery({
    queryKey: ["events"],
    queryFn: async () => {
      const { data, error } = await supabase.from('events').select('*').order('event_date', { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const { data: participations = [] } = useQuery({
    queryKey: ["participations"],
    queryFn: async () => {
      const { data, error } = await supabase.from('event_participation').select('*');
      if (error) throw error;
      return data;
    },
  });

  const activeVolunteers = volunteers.filter((v) => v.status === "active");
  const isLoading = vLoading || eLoading;

  const notHeldEventIds = useMemo(() => {
    return new Set(events.filter((e) => e.event_status === "Not Held").map((e) => e.id));
  }, [events]);

  const completedEvents = events.filter((e) => e.event_status !== "Not Held");

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Dashboard</h2>
        <p className="text-sm text-gray-400 mt-1">National Service Scheme • Unit 5</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard title="Total Volunteers" value={volunteers.length} icon={Users} color="blue" />
          <StatCard title="Active" value={activeVolunteers.length} icon={UserCheck} color="emerald" />
          <StatCard title="Events" value={completedEvents.length} icon={Calendar} color="amber" />
          <StatCard
            title="Avg Rating"
            value={
              activeVolunteers.length > 0
                ? (activeVolunteers.reduce((s, v) => s + (v.average_work_rating || 0), 0) / activeVolunteers.length).toFixed(1)
                : "—"
            }
            icon={TrendingUp}
            color="red"
          />
        </div>
      )}

      <RecalculateStats onDone={() => {}} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TopVolunteers volunteers={volunteers} participations={participations} notHeldEventIds={notHeldEventIds} />

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex items-center gap-2">
            <Calendar className="w-5 h-5" style={{ color: "#2D2D8E" }} />
            <h3 className="font-semibold text-slate-900">Recent Events</h3>
          </div>
          <div className="divide-y divide-slate-50">
            {events.length === 0 && (
              <div className="p-8 text-center text-slate-400 text-sm">No events yet</div>
            )}
            {events.slice(0, 5).map((event) => (
              <div key={event.id} className="px-5 py-3.5 hover:bg-slate-50/50 transition-colors flex items-center justify-between gap-3">
                <div>
                  <p className="font-medium text-slate-900 text-sm">{event.event_name}</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {event.event_date ? new Date(event.event_date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "No date"}
                    {event.event_location ? ` • ${event.event_location}` : ""}
                  </p>
                </div>
                <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full shrink-0 ${
                  event.event_status === "Completed" ? "bg-emerald-50 text-emerald-600" :
                  event.event_status === "Not Held" ? "bg-red-50 text-red-500" :
                  "bg-blue-50 text-blue-600"
                }`}>
                  {event.event_status || "Upcoming"}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}