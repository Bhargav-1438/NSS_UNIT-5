import React from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

export default function VolunteerSearch({ value, onChange }) {
  return (
    <div className="relative">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search by name or roll number..."
        className="pl-10 bg-white border-slate-200 h-11"
        autoFocus
      />
    </div>
  );
}