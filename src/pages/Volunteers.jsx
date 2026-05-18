import React, { useState, useMemo } from "react";
import { supabase } from "@/api/supabaseClient";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Search, Upload, Loader2, Users } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { toast } from "sonner";
import Papa from "papaparse";
import * as XLSX from "xlsx";
import VolunteerForm from "../components/volunteers/VolunteerForm";
import VolunteerCard from "../components/volunteers/VolunteerCard";
import { Skeleton } from "@/components/ui/skeleton";

export default function Volunteers() {
  const [showForm, setShowForm] = useState(false);
  const [editingVolunteer, setEditingVolunteer] = useState(null);
  const [showImport, setShowImport] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [importing, setImporting] = useState(false);
  const queryClient = useQueryClient();

  const { data: volunteers = [], isLoading } = useQuery({
    queryKey: ["volunteers"],
    queryFn: async () => {
      const { data, error } = await supabase.from('volunteers').select('*').order('name');
      if (error) throw error;
      return data;
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data) => {
      const { data: result, error } = await supabase.from('volunteers').insert([data]).select();
      if (error) throw error;
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["volunteers"] });
      setShowForm(false);
      toast.success("Volunteer added");
    },
    onError: (error) => {
      toast.error(`Error: ${error.message}`);
    }
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      const { data: result, error } = await supabase.from('volunteers').update(data).eq('id', id).select();
      if (error) throw error;
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["volunteers"] });
      setEditingVolunteer(null);
      setShowForm(false);
      toast.success("Volunteer updated");
    },
    onError: (error) => {
      toast.error(`Error: ${error.message}`);
    }
  });

  const toggleStatus = (vol) => {
    const newStatus = vol.status === "active" ? "removed" : "active";
    updateMutation.mutate({ id: vol.id, data: { status: newStatus } });
  };

  const handleEdit = (vol) => {
    setEditingVolunteer(vol);
    setShowForm(true);
  };

  const normalizeRoll = (r) => String(r || "").trim().toUpperCase();

  const handleFormSubmit = (data) => {
    if (editingVolunteer) {
      updateMutation.mutate({ id: editingVolunteer.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImporting(true);
    try {
      const name = file.name.toLowerCase();
      let parsedData = [];
      
      if (name.endsWith('.csv')) {
        const text = await file.text();
        const result = Papa.parse(text, { header: true, skipEmptyLines: true });
        parsedData = result.data;
      } else if (name.endsWith('.xlsx') || name.endsWith('.xls')) {
        const arrayBuffer = await file.arrayBuffer();
        const workbook = XLSX.read(arrayBuffer);
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        parsedData = XLSX.utils.sheet_to_json(sheet);
      } else {
        toast.error("Unsupported file format");
        setImporting(false);
        setShowImport(false);
        return;
      }

      const getField = (row, ...keys) => {
        for (const k of keys) {
          if (row[k]) return row[k];
          for (const rk of Object.keys(row)) {
            if (rk.toLowerCase().trim() === k.toLowerCase()) return row[rk];
          }
        }
        return "";
      };

      const existingRolls = new Set(volunteers.map((v) => normalizeRoll(v.roll_number)));
      const seenInImport = new Set();
      let skippedCount = 0;

      const records = parsedData
        .reduce((acc, r) => {
          const rName = getField(r, "name", "full name");
          const rRoll = getField(r, "roll_number", "roll number", "rollno", "roll");
          if (!rName || !rRoll) return acc;

          const normalized = normalizeRoll(String(rRoll || ""));
          if (existingRolls.has(normalized) || seenInImport.has(normalized)) {
            skippedCount++;
            return acc;
          }
          seenInImport.add(normalized);
          acc.push({
            name: String(rName).trim(),
            roll_number: normalized,
            year: String(getField(r, "year") || "1st").trim(),
            branch: String(getField(r, "branch") || "").trim(),
            contact_number: String(getField(r, "phone", "contact_number", "mobile") || "").trim(),
            email_id: String(getField(r, "email", "email_id") || "").trim(),
            status: "active",
            total_events_attended: 0,
            average_work_rating: 0,
          });
          return acc;
        }, []);

      if (records.length > 0) {
        const { error } = await supabase.from('volunteers').insert(records);
        if (error) throw error;
        queryClient.invalidateQueries({ queryKey: ["volunteers"] });
      }
      
      if (skippedCount > 0) {
        toast.success(`Imported: ${records.length} volunteers\nSkipped duplicates: ${skippedCount}`);
      } else {
        toast.success(`${records.length} volunteers imported`);
      }
    } catch (err) {
      console.error(err);
      toast.error("Import failed. Check file format.");
    }
    
    setImporting(false);
    setShowImport(false);
  };

  const filtered = useMemo(() => {
    let list = volunteers;
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (v) => v.name?.toLowerCase().includes(q) || v.roll_number?.toLowerCase().includes(q)
      );
    }
    if (filter === "active") list = list.filter((v) => v.status === "active");
    else if (filter === "removed") list = list.filter((v) => v.status === "removed");
    else if (filter === "high") list = list.filter((v) => v.status === "active" && (v.total_events_attended || 0) >= 5);
    else if (filter === "low") list = list.filter((v) => v.status === "active" && (v.total_events_attended || 0) < 3);
    return list;
  }, [volunteers, search, filter]);

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Volunteers</h2>
          <p className="text-sm text-slate-400 mt-0.5">{volunteers.length} total</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="text-xs gap-1.5" onClick={() => setShowImport(true)}>
            <Upload className="w-3.5 h-3.5" />
            Import
          </Button>
          <Button size="sm" className="text-xs gap-1.5 text-white" style={{ background: "#2D2D8E" }} onClick={() => setShowForm(true)}>
            <Plus className="w-3.5 h-3.5" />
            Add
          </Button>
        </div>
      </div>

      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name or roll..." className="pl-10" />
        </div>
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="removed">Removed</SelectItem>
            <SelectItem value="high">High Participation</SelectItem>
            <SelectItem value="low">Low Participation</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="grid gap-3">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
        </div>
      ) : (
        <div className="grid gap-3">
          {volunteers.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-center animate-in fade-in duration-300">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4" style={{ background: "#EEF0FF" }}>
                <Users className="w-8 h-8" style={{ color: "#2D2D8E" }} />
              </div>
              <p className="font-semibold text-slate-700 text-base">No volunteers added yet</p>
              <p className="text-sm text-slate-400 mt-1 max-w-xs">Add your first NSS volunteer manually or import from a spreadsheet.</p>
              <div className="flex gap-2 mt-5">
                <Button variant="outline" size="sm" className="text-xs gap-1.5" onClick={() => setShowImport(true)}>
                  <Upload className="w-3.5 h-3.5" /> Import
                </Button>
                <Button size="sm" className="text-xs gap-1.5 text-white" style={{ background: "#2D2D8E" }} onClick={() => setShowForm(true)}>
                  <Plus className="w-3.5 h-3.5" /> Add Volunteer
                </Button>
              </div>
            </div>
          )}
          {volunteers.length > 0 && filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Search className="w-8 h-8 text-slate-200 mb-3" />
              <p className="font-medium text-slate-500 text-sm">No volunteers found</p>
              <p className="text-xs text-slate-400 mt-1">Try adjusting your search or filter.</p>
            </div>
          )}
          {filtered.map((vol) => (
            <VolunteerCard key={vol.id} volunteer={vol} onToggleStatus={toggleStatus} onEdit={handleEdit} />
          ))}
        </div>
      )}

      <Dialog open={showForm} onOpenChange={(open) => { setShowForm(open); if (!open) setEditingVolunteer(null); }}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <VolunteerForm
            volunteer={editingVolunteer}
            onSubmit={handleFormSubmit}
            onCancel={() => { setShowForm(false); setEditingVolunteer(null); }}
            existingRollNumbers={volunteers}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={showImport} onOpenChange={setShowImport}>
        <DialogContent className="sm:max-w-md">
          <h3 className="font-semibold text-lg text-slate-900">Import Volunteers</h3>
          <p className="text-sm text-slate-500 mt-1">
            Upload a CSV or Excel file with columns: name, roll_number, year, branch, phone, email
          </p>
          <div className="mt-4">
            {importing ? (
              <div className="flex items-center justify-center gap-2 py-8">
                <Loader2 className="w-5 h-5 animate-spin text-indigo-500" />
                <span className="text-sm text-slate-500">Importing...</span>
              </div>
            ) : (
              <Input type="file" accept=".csv,.xlsx,.xls" onChange={handleImport} />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}