import React, { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Star, Calendar, Phone, UserX, UserCheck, ChevronDown, ChevronUp, Mail, Droplets, Shirt, BookOpen, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";

export default function VolunteerCard({ volunteer: vol, onToggleStatus, onEdit }) {
  const [expanded, setExpanded] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const isActive = vol.status === "active";
  const phone = vol.contact_number || vol.phone;

  return (
    <div className={`bg-white rounded-2xl border transition-all duration-200 ${
      isActive ? "border-gray-100 shadow-sm" : "border-red-100 bg-red-50/20"
    }`}>
      {/* Main Row */}
      <div className="flex items-start justify-between gap-3 p-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h4 className="font-semibold text-gray-900 text-sm">{vol.name}</h4>
            {vol.gender && <span className="text-[10px] text-gray-400">{vol.gender}</span>}
            <Badge variant="secondary" className={`text-[10px] ${
              isActive ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
            }`}>
              {vol.status}
            </Badge>
          </div>
          <p className="text-xs text-gray-400 mt-0.5">
            {vol.roll_number}
            {vol.year && ` • ${vol.year}`}
            {vol.branch && ` • ${vol.branch}`}
            {vol.section && ` • Sec ${vol.section}`}
          </p>
          <div className="flex items-center gap-4 mt-2 flex-wrap">
            <div className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" style={{ color: "#2D2D8E" }} />
              <span className="text-xs font-medium text-gray-600">{vol.total_events_attended || 0} events</span>
            </div>
            <div className="flex items-center gap-1">
              <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              <span className="text-xs font-medium text-gray-600">{(vol.average_work_rating || 0).toFixed(1)}</span>
            </div>
            {phone && (
              <div className="flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-gray-400" />
                <span className="text-xs text-gray-500">{phone}</span>
              </div>
            )}
            {vol.blood_group && (
              <div className="flex items-center gap-1">
                <Droplets className="w-3.5 h-3.5 text-red-400" />
                <span className="text-xs font-medium text-red-500">{vol.blood_group}</span>
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setExpanded(!expanded)} title="View details">
            {expanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setConfirmOpen(true)} title={isActive ? "Remove" : "Reactivate"}>
            {isActive ? <UserX className="w-4 h-4 text-red-400" /> : <UserCheck className="w-4 h-4 text-emerald-500" />}
          </Button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => onToggleStatus(vol)}
        title="Change Volunteer Status?"
        message={isActive
          ? `Are you sure you want to mark ${vol.name} as removed? This will affect participation and visibility in active volunteer lists.`
          : `Are you sure you want to reactivate ${vol.name}? They will appear in active volunteer lists again.`}
        confirmLabel={isActive ? "Remove" : "Reactivate"}
        danger={isActive}
      />

      {/* Expanded Details */}
      {expanded && (
        <div className="border-t border-gray-100 px-4 pb-4 pt-3 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            {vol.reservation_category && (
              <DetailItem icon={<BookOpen className="w-3.5 h-3.5 text-gray-400" />} label="Category" value={vol.reservation_category} />
            )}
            {vol.nss_joining_year && (
              <DetailItem icon={<Calendar className="w-3.5 h-3.5 text-gray-400" />} label="NSS Joined" value={vol.nss_joining_year} />
            )}
            {vol.tshirt_size && (
              <DetailItem icon={<Shirt className="w-3.5 h-3.5 text-gray-400" />} label="T-Shirt" value={vol.tshirt_size} />
            )}
            {(vol.email_id || vol.email) && (
              <DetailItem icon={<Mail className="w-3.5 h-3.5 text-gray-400" />} label="Email" value={vol.email_id || vol.email} />
            )}
            {vol.interested_for_blood_donation && (
              <DetailItem icon={<Droplets className="w-3.5 h-3.5 text-gray-400" />} label="Blood Donation" value={vol.interested_for_blood_donation} />
            )}
            {vol.father_or_guardian_name && (
              <DetailItem icon={<User className="w-3.5 h-3.5 text-gray-400" />} label="Guardian" value={vol.father_or_guardian_name} />
            )}
          </div>
          {vol.residential_address && (
            <div className="text-xs text-gray-500">
              <span className="font-medium text-gray-600">Address: </span>{vol.residential_address}
            </div>
          )}
          {onEdit && (
            <Button size="sm" variant="outline" className="w-full text-xs" onClick={() => onEdit(vol)}>
              Edit Details
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

function DetailItem({ icon, label, value }) {
  return (
    <div className="flex items-start gap-1.5">
      {icon}
      <div>
        <div className="text-[10px] text-gray-400 uppercase tracking-wider">{label}</div>
        <div className="text-gray-700 font-medium">{value}</div>
      </div>
    </div>
  );
}