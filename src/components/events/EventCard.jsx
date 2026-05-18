import React from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, ClipboardCheck, Pencil, FileText, Users } from "lucide-react";
import { format } from "date-fns";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

const statusStyles = {
  Upcoming: "bg-blue-50 text-blue-700 border-blue-100",
  Completed: "bg-emerald-50 text-emerald-700 border-emerald-100",
  "Not Held": "bg-red-50 text-red-600 border-red-100",
};

export default function EventCard({ event, confirmedCount, presentCount, onEdit }) {
  const status = event.event_status || "Upcoming";

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 hover:shadow-md transition-all duration-200">
      <div className="flex items-start justify-between gap-2 mb-3">
        <h4 className="font-semibold text-slate-900 leading-snug flex-1">{event.event_name}</h4>
        <Badge className={`text-[10px] shrink-0 ${statusStyles[status]}`}>{status}</Badge>
      </div>

      <div className="flex items-center gap-3 flex-wrap text-xs text-slate-500">
        <span className="flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5" />
          {event.event_date ? format(new Date(event.event_date), "MMM d, yyyy") : "No date"}
        </span>
        {event.event_location && (
          <span className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5" />
            {event.event_location}
          </span>
        )}
        <span className="flex items-center gap-1.5">
          <Users className="w-3.5 h-3.5" />
          {confirmedCount} confirmed
          {status !== "Not Held" && ` • ${presentCount} present`}
        </span>
      </div>

      {event.notes && (
        <p className="text-xs text-slate-400 mt-2 line-clamp-2">{event.notes}</p>
      )}

      <div className="flex gap-2 mt-4">
        <Link to={createPageUrl("Attendance") + `?eventId=${event.id}`} className="flex-1">
          <Button size="sm" className="w-full text-xs gap-1.5 text-white" style={{ background: "#2D2D8E" }}>
            <ClipboardCheck className="w-3.5 h-3.5" />
            Attendance
          </Button>
        </Link>
        <Link to={createPageUrl("EventReport") + `?eventId=${event.id}`}>
          <Button variant="outline" size="sm" className="text-xs gap-1.5">
            <FileText className="w-3.5 h-3.5" />
          </Button>
        </Link>
        <Button variant="ghost" size="sm" className="text-xs gap-1.5" onClick={() => onEdit(event)}>
          <Pencil className="w-3.5 h-3.5" />
        </Button>
      </div>
    </div>
  );
}