import React, { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { X, Search, UserPlus, Users, CheckCircle2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/api/supabaseClient";
import ConfirmDialog from "@/components/ui/ConfirmDialog";

export default function EventForm({ event, onSubmit, onCancel, initialConfirmedVolunteers = [], isSubmitting = false }) {
  const [form, setForm] = useState(event ? {
    event_name: event.event_name || "",
    event_date: event.event_date || "",
    event_location: event.event_location || "",
    notes: event.notes || "",
    event_status: event.event_status || "Upcoming",
    required_volunteers_count: event.required_volunteers_count || 0,
  } : {
    event_name: "", event_date: "", event_location: "", notes: "",
    event_status: "Upcoming", required_volunteers_count: 0,
  });

  const [volSearch, setVolSearch] = useState("");
  const [selectedVolIds, setSelectedVolIds] = useState(
    new Set(initialConfirmedVolunteers.map((v) => v.volunteer_id))
  );
  const [confirmRemoveVol, setConfirmRemoveVol] = useState(null); // { id, name, hasAttendance }

  const { data: volunteers = [] } = useQuery({
    queryKey: ["volunteers"],
    queryFn: async () => {
      const { data, error } = await supabase.from('volunteers').select('*');
      if (error) throw error;
      return data;
    },
  });

  const activeVols = useMemo(() => volunteers.filter((v) => v.status === "active"), [volunteers]);

  const filteredVols = useMemo(() => {
    if (!volSearch.trim()) return activeVols;
    const q = volSearch.toLowerCase();
    return activeVols.filter(
      (v) => v.name?.toLowerCase().includes(q) || v.roll_number?.toLowerCase().includes(q)
    );
  }, [activeVols, volSearch]);

  const doRemoveVol = (id) => {
    setSelectedVolIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const toggleVol = (id) => {
    if (selectedVolIds.has(id)) {
      // Removing — check if this volunteer has attendance on this event
      const existing = initialConfirmedVolunteers.find((v) => v.volunteer_id === id);
      const hasAttendance = existing && existing.attendance_status && existing.attendance_status !== "Unmarked";
      const volName = activeVols.find((v) => v.id === id)?.name || "this volunteer";
      setConfirmRemoveVol({ id, name: volName, hasAttendance: !!hasAttendance });
    } else {
      setSelectedVolIds((prev) => {
        const next = new Set(prev);
        next.add(id);
        return next;
      });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!form.event_name?.trim() || !form.event_date) return;
    const cleanData = {
      event_name: form.event_name.trim(),
      event_date: form.event_date,
      event_location: form.event_location?.trim() || "",
      notes: form.notes?.trim() || "",
      event_status: form.event_status || "Upcoming",
      required_volunteers_count: Number(form.required_volunteers_count) || 0,
    };
    const confirmedVols = activeVols
      .filter((v) => selectedVolIds.has(v.id))
      .map((v) => ({ volunteer_id: v.id, volunteer_roll_number: v.roll_number || "", volunteer_name: v.name || "" }));
    onSubmit(cleanData, confirmedVols);
  };

  const eventStatusColors = {
    Upcoming: "bg-blue-50 text-blue-700",
    Completed: "bg-emerald-50 text-emerald-700",
    "Not Held": "bg-red-50 text-red-600",
  };

  return (
    <>
    <ConfirmDialog
      open={confirmRemoveVol !== null}
      onClose={() => setConfirmRemoveVol(null)}
      onConfirm={() => doRemoveVol(confirmRemoveVol?.id)}
      title="Remove Volunteer?"
      message={`Are you sure you want to remove ${confirmRemoveVol?.name} from this event?`}
      warning={confirmRemoveVol?.hasAttendance ? "This volunteer already has attendance recorded. Removing them will delete their attendance data when the event is saved." : undefined}
      confirmLabel="Remove"
      danger
    />
    <form onSubmit={handleSubmit} className="space-y-4 max-h-[85vh] overflow-y-auto pr-1">
      <div className="flex items-center justify-between mb-2 sticky top-0 bg-white pb-2 z-10">
        <h3 className="font-semibold text-lg text-slate-900">
          {event ? "Edit Event" : "Create Event"}
        </h3>
        <Button type="button" variant="ghost" size="icon" onClick={onCancel}>
          <X className="w-5 h-5" />
        </Button>
      </div>

      {/* Basic info */}
      <div className="space-y-1.5">
        <Label className="text-xs text-slate-500">Event Name *</Label>
        <Input
          value={form.event_name}
          onChange={(e) => setForm({ ...form, event_name: e.target.value })}
          placeholder="Campus Cleaning Drive"
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label className="text-xs text-slate-500">Date *</Label>
          <Input
            type="date"
            value={form.event_date}
            onChange={(e) => setForm({ ...form, event_date: e.target.value })}
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-slate-500">Location</Label>
          <Input
            value={form.event_location || ""}
            onChange={(e) => setForm({ ...form, event_location: e.target.value })}
            placeholder="Main Campus"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label className="text-xs text-slate-500">Event Status</Label>
          <Select value={form.event_status} onValueChange={(v) => setForm({ ...form, event_status: v })}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Upcoming">Upcoming</SelectItem>
              <SelectItem value="Completed">Completed</SelectItem>
              <SelectItem value="Not Held">Not Held</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-slate-500">Volunteers Required</Label>
          <Input
            type="number"
            min={0}
            value={form.required_volunteers_count}
            onChange={(e) => setForm({ ...form, required_volunteers_count: parseInt(e.target.value) || 0 })}
            placeholder="0"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs text-slate-500">Notes</Label>
        <Textarea
          value={form.notes || ""}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
          placeholder="Any additional details..."
          rows={2}
        />
      </div>

      {/* Volunteer Selection */}
      <div className="border border-slate-100 rounded-xl overflow-hidden">
        <div className="bg-slate-50 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-slate-500" />
            <span className="text-sm font-medium text-slate-700">Confirmed Volunteers</span>
          </div>
          <Badge className="bg-blue-100 text-blue-700 text-xs">
            {selectedVolIds.size} / {form.required_volunteers_count || "?"} selected
          </Badge>
        </div>

        <div className="p-3">
          <div className="relative mb-3">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <Input
              value={volSearch}
              onChange={(e) => setVolSearch(e.target.value)}
              placeholder="Search volunteers..."
              className="pl-8 h-8 text-xs"
            />
          </div>

          <div className="max-h-48 overflow-y-auto space-y-1">
            {filteredVols.length === 0 && (
              <p className="text-xs text-slate-400 text-center py-4">No volunteers found</p>
            )}
            {filteredVols.map((vol) => {
              const selected = selectedVolIds.has(vol.id);
              return (
                <button
                  key={vol.id}
                  type="button"
                  onClick={() => toggleVol(vol.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors ${
                    selected ? "bg-blue-50 border border-blue-200" : "hover:bg-slate-50 border border-transparent"
                  }`}
                >
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border-2 ${
                    selected ? "border-blue-600 bg-blue-600" : "border-slate-300"
                  }`}>
                    {selected && <CheckCircle2 className="w-3 h-3 text-white" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-slate-900 truncate">{vol.name}</p>
                    <p className="text-[10px] text-slate-400">{vol.roll_number} • {vol.branch}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {selectedVolIds.size > 0 && (
            <div className="mt-3 pt-3 border-t border-slate-100">
              <p className="text-[10px] text-slate-500 mb-2 font-medium">Selected ({selectedVolIds.size}):</p>
              <div className="flex flex-wrap gap-1.5">
                {activeVols.filter((v) => selectedVolIds.has(v.id)).map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => toggleVol(v.id)}
                    className="flex items-center gap-1 bg-blue-50 border border-blue-200 text-blue-700 text-[10px] px-2 py-0.5 rounded-full hover:bg-red-50 hover:border-red-200 hover:text-red-600 transition-colors"
                  >
                    {v.name} <X className="w-2.5 h-2.5" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex gap-3 pt-2 sticky bottom-0 bg-white pb-1">
        <Button type="button" variant="outline" className="flex-1" onClick={onCancel} disabled={isSubmitting}>Cancel</Button>
        <Button type="submit" className="flex-1 text-white" style={{ background: "#2D2D8E" }} disabled={isSubmitting}>
          {isSubmitting ? (event ? "Updating..." : "Creating...") : (event ? "Update Event" : "Create Event")}
        </Button>
      </div>
    </form>
    </>
  );
}