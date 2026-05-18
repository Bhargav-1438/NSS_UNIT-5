import React from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Star, Clock } from "lucide-react";
import { format } from "date-fns";

const ratingLabels = ["No work", "Just present", "Normal", "Excellent"];
const ratingColors = [
  "bg-red-50 text-red-700 border-red-200",
  "bg-amber-50 text-amber-700 border-amber-200",
  "bg-blue-50 text-blue-700 border-blue-200",
  "bg-emerald-50 text-emerald-700 border-emerald-200",
];

export default function AttendanceRow({ volunteer, attendance, onMarkPresent, onRate }) {
  const isPresent = attendance?.attendance_status === "present";

  return (
    <div className={`bg-white rounded-xl border p-3.5 transition-all duration-200 ${
      isPresent ? "border-emerald-200 bg-emerald-50/30" : "border-slate-100"
    }`}>
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="font-medium text-sm text-slate-900 truncate">{volunteer.name}</p>
          <p className="text-xs text-slate-400">{volunteer.roll_number} • {volunteer.year}</p>
        </div>
        {!isPresent ? (
          <Button
            size="sm"
            className="text-xs gap-1.5 shrink-0 text-white font-semibold"
            style={{ background: "#CC1A1A" }}
            onClick={() => onMarkPresent(volunteer)}
          >
            <Check className="w-3.5 h-3.5" />
            Mark Present
          </Button>
        ) : (
          <div className="flex items-center gap-1.5 shrink-0">
            <Clock className="w-3 h-3 text-slate-400" />
            <span className="text-[10px] text-slate-400">
              {attendance.arrival_time ? format(new Date(attendance.arrival_time), "h:mm a") : "Marked"}
            </span>
          </div>
        )}
      </div>

      {isPresent && (
        <div className="flex gap-1.5 mt-2.5">
          {[0, 1, 2, 3].map((rating) => (
            <button
              key={rating}
              onClick={() => onRate(attendance, rating)}
              className={`flex-1 py-1.5 px-2 rounded-lg text-[10px] font-medium border transition-all duration-150 ${
                attendance.work_rating === rating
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