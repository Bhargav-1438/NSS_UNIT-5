import React, { useState, useMemo } from "react";
import { supabase } from "@/api/supabaseClient";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Plus, Calendar } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { toast } from "sonner";
import EventForm from "../components/events/EventForm";
import EventCard from "../components/events/EventCard";
import { Skeleton } from "@/components/ui/skeleton";

export default function Events() {
  const [showForm, setShowForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [editingConfirmedVols, setEditingConfirmedVols] = useState([]);
  const queryClient = useQueryClient();

  const { data: events = [], isLoading } = useQuery({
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

  // Count confirmed & present per event
  const eventStats = useMemo(() => {
    const stats = {};
    participations.forEach((p) => {
      if (!stats[p.event_id]) stats[p.event_id] = { confirmed: 0, present: 0 };
      if (p.registration_status === "Confirmed") stats[p.event_id].confirmed += 1;
      if (p.registration_status === "Confirmed" && p.attendance_status === "Present") stats[p.event_id].present += 1;
    });
    return stats;
  }, [participations]);

  const createMutation = useMutation({
    mutationFn: async ({ eventData, confirmedVols }) => {
      // Step 1: Create the event
      const { data: event, error: eventError } = await supabase.from('events').insert([eventData]).select().single();
      if (eventError) throw eventError;
      
      // Step 2: Create participation records (failures don't block event creation)
      if (confirmedVols.length > 0) {
        const participationsData = confirmedVols.map((v) => ({
          event_id: event.id,
          volunteer_id: v.volunteer_id,
          volunteer_roll_number: v.volunteer_roll_number || "",
          volunteer_name: v.volunteer_name || "",
          registration_status: "Confirmed",
        }));
        const { error: partError } = await supabase.from('event_participation').insert(participationsData);
        if (partError) {
          toast.warning(`Event created, but participation records failed to save.`);
        }
      }
      return event;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["events"] });
      queryClient.invalidateQueries({ queryKey: ["participations"] });
      setShowForm(false);
      toast.success("Event created successfully!");
    },
    onError: (err) => {
      toast.error(`Failed to create event: ${err?.message || "Unknown error"}`);
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data, confirmedVols }) => {
      const { error: updateError } = await supabase.from('events').update(data).eq('id', id);
      if (updateError) throw updateError;

      // Get existing participation records for this event
      const existing = participations.filter((p) => p.event_id === id && p.registration_status === "Confirmed");
      const existingIds = new Set(existing.map((p) => p.volunteer_id));
      const newIds = new Set(confirmedVols.map((v) => v.volunteer_id));

      // Add new ones
      const toAdd = confirmedVols.filter((v) => !existingIds.has(v.volunteer_id)).map((v) => ({
        event_id: id,
        volunteer_id: v.volunteer_id,
        volunteer_roll_number: v.volunteer_roll_number,
        volunteer_name: v.volunteer_name,
        registration_status: "Confirmed",
      }));
      if (toAdd.length > 0) {
        await supabase.from('event_participation').insert(toAdd);
      }

      // Remove de-selected ones (only if no attendance yet)
      const toRemove = existing.filter((p) => !newIds.has(p.volunteer_id) && (!p.attendance_status || p.attendance_status === "Unmarked"));
      if (toRemove.length > 0) {
        const removeIds = toRemove.map(p => p.id);
        await supabase.from('event_participation').delete().in('id', removeIds);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["events"] });
      queryClient.invalidateQueries({ queryKey: ["participations"] });
      setShowForm(false);
      setEditingEvent(null);
      toast.success("Event updated successfully!");
    },
    onError: (err) => {
      toast.error(`Failed to update event: ${err?.message || "Unknown error"}`);
    },
  });

  const handleSubmit = (data, confirmedVols) => {
    if (editingEvent) {
      updateMutation.mutate({ id: editingEvent.id, data, confirmedVols });
    } else {
      createMutation.mutate({ eventData: data, confirmedVols });
    }
  };

  const handleEdit = (event) => {
    const confirmed = participations.filter((p) => p.event_id === event.id && p.registration_status === "Confirmed");
    setEditingConfirmedVols(confirmed);
    setEditingEvent(event);
    setShowForm(true);
  };

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Events</h2>
          <p className="text-sm text-slate-400 mt-0.5">{events.length} events</p>
        </div>
        <Button size="sm" className="text-xs gap-1.5 text-white" style={{ background: "#2D2D8E" }} onClick={() => { setEditingEvent(null); setEditingConfirmedVols([]); setShowForm(true); }}>
          <Plus className="w-3.5 h-3.5" />
          Create Event
        </Button>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-44 rounded-2xl" />)}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {events.length === 0 && (
            <div className="col-span-2 flex flex-col items-center justify-center py-20 text-center animate-in fade-in duration-300">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4" style={{ background: "#EEF0FF" }}>
                <Calendar className="w-8 h-8" style={{ color: "#2D2D8E" }} />
              </div>
              <p className="font-semibold text-slate-700 text-base">No NSS events created yet</p>
              <p className="text-sm text-slate-400 mt-1 max-w-xs">Create your first event to start managing attendance and participation.</p>
              <Button size="sm" className="mt-5 text-xs gap-1.5 text-white" style={{ background: "#2D2D8E" }} onClick={() => { setEditingEvent(null); setEditingConfirmedVols([]); setShowForm(true); }}>
                <Plus className="w-3.5 h-3.5" /> Create First Event
              </Button>
            </div>
          )}
          {events.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              confirmedCount={eventStats[event.id]?.confirmed || 0}
              presentCount={eventStats[event.id]?.present || 0}
              onEdit={handleEdit}
            />
          ))}
        </div>
      )}

      <Dialog open={showForm} onOpenChange={(open) => { if (createMutation.isPending || updateMutation.isPending) return; setShowForm(open); if (!open) { setEditingEvent(null); setEditingConfirmedVols([]); } }}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-hidden">
          <EventForm
            event={editingEvent}
            onSubmit={handleSubmit}
            onCancel={() => { setShowForm(false); setEditingEvent(null); setEditingConfirmedVols([]); }}
            initialConfirmedVolunteers={editingConfirmedVols}
            isSubmitting={createMutation.isPending || updateMutation.isPending}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}