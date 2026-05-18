import React, { useState } from "react";
import { supabase } from "@/api/supabaseClient";
import { Button } from "@/components/ui/button";
import { RefreshCw, CheckCircle2, AlertCircle } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

export default function RecalculateStats({ onDone }) {
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(null); // { current, total }
  const [lastRan, setLastRan] = useState(null);
  const { toast } = useToast();

  const handleRecalculate = async () => {
    setRunning(true);
    setProgress(null);

    try {
      // Fetch all required data in parallel
      const [vRes, eRes, pRes] = await Promise.all([
        supabase.from('volunteers').select('*'),
        supabase.from('events').select('*'),
        supabase.from('event_participation').select('*'),
      ]);
      const volunteers = vRes.data || [];
      const events = eRes.data || [];
      const participations = pRes.data || [];

      // Build set of "Not Held" event IDs
      const notHeldIds = new Set(
        events.filter((e) => e.event_status === "Not Held").map((e) => e.id)
      );

      const total = volunteers.length;
      let errored = 0;

      for (let i = 0; i < volunteers.length; i++) {
        const vol = volunteers[i];
        setProgress({ current: i + 1, total });

        // Confirmed participations for this volunteer, excluding "Not Held" events
        const confirmed = participations.filter(
          (p) =>
            p.volunteer_id === vol.id &&
            p.registration_status === "Confirmed" &&
            !notHeldIds.has(p.event_id)
        );

        // Count only those marked Present
        const totalEventsAttended = confirmed.filter(
          (p) => p.attendance_status === "Present"
        ).length;

        // Average rating from records with valid work_rating
        const rated = confirmed.filter(
          (p) => p.work_rating !== null && p.work_rating !== undefined
        );
        const averageWorkRating =
          rated.length > 0
            ? rated.reduce((sum, p) => sum + p.work_rating, 0) / rated.length
            : 0;

        try {
          await supabase.from('volunteers').update({
            total_events_attended: totalEventsAttended,
            average_work_rating: parseFloat(averageWorkRating.toFixed(2)),
          }).eq('id', vol.id);
        } catch {
          errored++;
        }
      }

      const now = new Date();
      setLastRan(now);

      if (errored === 0) {
        toast({
          title: "Statistics recalculated",
          description: "All volunteer statistics recalculated successfully.",
        });
      } else {
        toast({
          title: "Partial success",
          description: `Some statistics could not be recalculated (${errored} failed).`,
          variant: "destructive",
        });
      }

      if (onDone) onDone();
    } catch (err) {
      toast({
        title: "Error",
        description: "Some statistics could not be recalculated.",
        variant: "destructive",
      });
    } finally {
      setRunning(false);
      setProgress(null);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-semibold text-slate-900 text-sm">Recalculate All Statistics</p>
          <p className="text-xs text-slate-400 mt-0.5">
            Rebuilds <span className="font-medium">total_events_attended</span> &amp;{" "}
            <span className="font-medium">average_work_rating</span> for every volunteer from
            existing participation records. No data is deleted.
          </p>
        </div>
        <RefreshCw className="w-5 h-5 shrink-0 mt-0.5" style={{ color: "#2D2D8E" }} />
      </div>

      {running && progress && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Recalculating volunteer statistics…</span>
            <span className="font-medium tabular-nums">
              {progress.current} / {progress.total}
            </span>
          </div>
          <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-200"
              style={{
                width: `${Math.round((progress.current / progress.total) * 100)}%`,
                background: "#2D2D8E",
              }}
            />
          </div>
        </div>
      )}

      {lastRan && !running && (
        <p className="text-xs text-slate-400 flex items-center gap-1">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
          Last recalculated at{" "}
          {lastRan.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })},{" "}
          {lastRan.toLocaleDateString()}
        </p>
      )}

      <Button
        size="sm"
        disabled={running}
        onClick={handleRecalculate}
        className="self-start text-white gap-1.5"
        style={{ background: "#2D2D8E" }}
      >
        <RefreshCw className={`w-3.5 h-3.5 ${running ? "animate-spin" : ""}`} />
        {running ? "Recalculating…" : "Recalculate All Stats"}
      </Button>
    </div>
  );
}