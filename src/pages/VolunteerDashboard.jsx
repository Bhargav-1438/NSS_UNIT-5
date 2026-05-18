import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/api/supabaseClient";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getSession } from "@/lib/portalAuth";
import { useAuth } from "@/lib/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { LogOut, Star, Calendar, User, Trophy, Camera, ChevronRight, Save, X } from "lucide-react";
import { toast } from "sonner";
import VolunteerLeaderboard from "@/components/volunteer-portal/VolunteerLeaderboard";
import VolunteerAttendanceHistory from "@/components/volunteer-portal/VolunteerAttendanceHistory";
import VolunteerEventsGallery from "@/components/volunteer-portal/VolunteerEventsGallery";
import LeadershipSection from "@/components/volunteer-portal/LeadershipSection";

const NSS_LOGO = "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/69aeff9c5c1dd1bf67a858b4/7bd03c698_Nss-Logo-Vectorsvg-.png";

const TABS = [
  { id: "home", label: "Dashboard", icon: User },
  { id: "attendance", label: "Attendance", icon: Calendar },
  { id: "events", label: "Events & Photos", icon: Camera },
  { id: "leaderboard", label: "Leaderboard", icon: Trophy },
];

export default function VolunteerDashboard() {
  const navigate = useNavigate();
  const session = getSession();
  const { logout } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("home");
  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState({});

  const { data: volunteers = [], isLoading: vLoading } = useQuery({
    queryKey: ["volunteers"],
    queryFn: async () => {
      const { data, error } = await supabase.from('volunteers').select('*');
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

  const { data: events = [] } = useQuery({
    queryKey: ["events"],
    queryFn: async () => {
      const { data, error } = await supabase.from('events').select('*');
      if (error) throw error;
      return data;
    },
  });

  const volunteer = volunteers.find((v) => v.id === session.volunteerId);

  useEffect(() => {
    if (!session || session.role !== "volunteer") {
      navigate("/");
    }
  }, []);

  const updateMutation = useMutation({
    mutationFn: async (data) => {
      const { error } = await supabase.from('volunteers').update(data).eq('id', volunteer.id);
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["volunteers"] });
      setEditing(false);
      toast.success("Profile updated");
    },
  });

  const handleSave = () => {
    updateMutation.mutate({
      contact_number: editData.contact_number,
      email_id: editData.email_id,
      residential_address: editData.residential_address,
    });
  };

  const startEdit = () => {
    setEditData({
      contact_number: volunteer?.contact_number || "",
      email_id: volunteer?.email_id || "",
      residential_address: volunteer?.residential_address || "",
    });
    setEditing(true);
  };

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  if (!session || session.role !== "volunteer") return null;

  if (vLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Skeleton className="w-64 h-64 rounded-2xl" />
      </div>
    );
  }

  const notHeldIds = new Set(events.filter((e) => e.event_status === "Not Held").map((e) => e.id));
  const myConfirmed = participations.filter((p) => p.volunteer_id === session.volunteerId && p.registration_status === "Confirmed" && !notHeldIds.has(p.event_id));
  const myAttended = myConfirmed.filter((p) => p.attendance_status === "Present");
  const attendancePct = myConfirmed.length > 0 ? Math.round((myAttended.length / myConfirmed.length) * 100) : 0;
  const avgRating = myAttended.length > 0
    ? (myAttended.reduce((s, p) => s + (p.work_rating || 0), 0) / myAttended.length).toFixed(1)
    : "—";

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Header */}
      <header style={{ background: "linear-gradient(135deg, #2D2D8E 0%, #3D3DA8 100%)" }} className="sticky top-0 z-30 shadow-sm">
        <div className="flex items-center gap-3 px-4 py-3 max-w-2xl mx-auto">
          <img src={NSS_LOGO} alt="NSS" className="w-8 h-8 object-contain" />
          <div className="flex-1 min-w-0">
            <p className="text-white font-semibold text-sm truncate">{volunteer?.name || session.name}</p>
            <p className="text-blue-200 text-xs">{session.rollNumber} • NSS Unit-5</p>
          </div>
          <Button variant="ghost" size="icon" onClick={handleLogout} className="text-white hover:bg-white/10">
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </header>

      {/* Content */}
      <div className="max-w-2xl mx-auto px-4 pt-5 space-y-5">
        {activeTab === "home" && (
          <div className="space-y-5">
            {/* Stats */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-white rounded-2xl p-4 text-center shadow-sm border border-slate-100">
                <p className="text-2xl font-bold text-blue-700">{myAttended.length}</p>
                <p className="text-xs text-slate-500 mt-1">Attended</p>
              </div>
              <div className="bg-white rounded-2xl p-4 text-center shadow-sm border border-slate-100">
                <p className="text-2xl font-bold text-emerald-600">{attendancePct}%</p>
                <p className="text-xs text-slate-500 mt-1">Attendance</p>
              </div>
              <div className="bg-white rounded-2xl p-4 text-center shadow-sm border border-slate-100">
                <div className="flex items-center justify-center gap-1">
                  <p className="text-2xl font-bold text-amber-600">{avgRating}</p>
                  {avgRating !== "—" && <Star className="w-4 h-4 text-amber-400 fill-amber-400" />}
                </div>
                <p className="text-xs text-slate-500 mt-1">Avg Rating</p>
              </div>
            </div>

            {/* Profile Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                <h3 className="font-semibold text-slate-900">My Profile</h3>
                {!editing ? (
                  <Button variant="outline" size="sm" className="text-xs" onClick={startEdit}>Edit</Button>
                ) : (
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon" className="w-8 h-8" onClick={() => setEditing(false)}>
                      <X className="w-4 h-4" />
                    </Button>
                    <Button size="sm" className="text-xs text-white" style={{ background: "#2D2D8E" }} onClick={handleSave} disabled={updateMutation.isPending}>
                      <Save className="w-3.5 h-3.5 mr-1" />Save
                    </Button>
                  </div>
                )}
              </div>
              <div className="p-5 space-y-3">
                <ProfileRow label="Name" value={volunteer?.name} locked />
                <ProfileRow label="Roll Number" value={volunteer?.roll_number} locked />
                <ProfileRow label="Branch" value={volunteer?.branch} locked />
                <ProfileRow label="Year" value={volunteer?.year} locked />
                <ProfileRow label="NSS Joining Year" value={volunteer?.nss_joining_year} locked />
                <ProfileRow
                  label="Contact Number"
                  value={editing ? editData.contact_number : volunteer?.contact_number}
                  editing={editing}
                  onChange={(v) => setEditData((p) => ({ ...p, contact_number: v }))}
                />
                <ProfileRow
                  label="Email ID"
                  value={editing ? editData.email_id : volunteer?.email_id}
                  editing={editing}
                  onChange={(v) => setEditData((p) => ({ ...p, email_id: v }))}
                />
                <ProfileRow
                  label="Residential Address"
                  value={editing ? editData.residential_address : volunteer?.residential_address}
                  editing={editing}
                  onChange={(v) => setEditData((p) => ({ ...p, residential_address: v }))}
                  textarea
                />
              </div>
            </div>

            <LeadershipSection />
          </div>
        )}

        {activeTab === "attendance" && (
          <VolunteerAttendanceHistory volunteerId={session.volunteerId} />
        )}

        {activeTab === "events" && (
          <VolunteerEventsGallery />
        )}

        {activeTab === "leaderboard" && (
          <VolunteerLeaderboard volunteers={volunteers} currentVolunteerId={session.volunteerId} />
        )}
      </div>

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-40 shadow-lg">
        <div className="flex justify-around py-2 px-2 max-w-2xl mx-auto">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className="flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-all duration-200"
                style={isActive ? { color: "#2D2D8E" } : { color: "#9CA3AF" }}
              >
                <tab.icon className="w-5 h-5" />
                <span className="text-[10px] font-semibold">{tab.label}</span>
                {isActive && <div className="w-1 h-1 rounded-full" style={{ background: "#CC1A1A" }}></div>}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

function ProfileRow({ label, value, locked, editing, onChange, textarea }) {
  return (
    <div className="flex gap-3 items-start">
      <p className="text-xs text-slate-400 w-32 shrink-0 pt-1">{label}</p>
      <div className="flex-1">
        {editing && !locked ? (
          textarea ? (
            <textarea
              value={value || ""}
              onChange={(e) => onChange(e.target.value)}
              rows={2}
              className="w-full text-sm text-slate-900 border border-slate-200 rounded-lg px-3 py-1.5 resize-none focus:outline-none focus:ring-1 focus:ring-blue-400"
            />
          ) : (
            <Input
              value={value || ""}
              onChange={(e) => onChange(e.target.value)}
              className="h-8 text-sm"
            />
          )
        ) : (
          <p className="text-sm text-slate-900 font-medium">
            {value || <span className="text-slate-300 font-normal">—</span>}
            {locked && <span className="ml-2 text-[10px] text-slate-300 font-normal">(locked)</span>}
          </p>
        )}
      </div>
    </div>
  );
}