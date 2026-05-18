import React, { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { X, AlertCircle } from "lucide-react";

const initialForm = {
  name: "", gender: "", roll_number: "", year: "1st", branch: "", section: "",
  blood_group: "", interested_for_blood_donation: "NO", reservation_category: "",
  contact_number: "", email_id: "", residential_address: "", aadhaar_number: "",
  nss_joining_year: "", tshirt_size: "",
  father_or_guardian_name: "", father_occupation: "", parents_address: "",
  status: "active"
};

function FieldGroup({ label, children }) {
  return (
    <div className="space-y-3">
      <h4 className="text-xs font-bold uppercase tracking-wider text-white px-3 py-1.5 rounded-lg" style={{ background: "#2D2D8E" }}>
        {label}
      </h4>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {children}
      </div>
    </div>
  );
}

function Field({ label, required, children }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs text-gray-500">{label}{required && " *"}</Label>
      {children}
    </div>
  );
}

export default function VolunteerForm({ volunteer, onSubmit, onCancel, existingRollNumbers = [] }) {
  const [form, setForm] = useState(() => {
    if (!volunteer) return initialForm;
    return {
      ...initialForm,
      ...volunteer,
      contact_number: volunteer.contact_number || volunteer.phone || "",
      email_id: volunteer.email_id || volunteer.email || "",
    };
  });
  const [rollError, setRollError] = useState("");

  const set = (key) => (e) => {
    const val = typeof e === "string" ? e : e.target.value;
    setForm({ ...form, [key]: val });
    if (key === "roll_number") setRollError(""); // clear on change
  };

  const normalizeRoll = (r) => String(r || "").trim().toUpperCase();

  const handleSubmit = (e) => {
    e.preventDefault();
    const normalized = normalizeRoll(form.roll_number);
    // Check for duplicate — skip current volunteer's own roll number when editing
    const isDuplicate = existingRollNumbers.some(
      (r) => normalizeRoll(r.roll_number) === normalized && r.id !== volunteer?.id
    );
    if (isDuplicate) {
      setRollError("A volunteer with this roll number already exists.");
      return;
    }
    onSubmit({ ...form, roll_number: normalized, phone: form.contact_number, email: form.email_id });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-lg text-gray-900">
          {volunteer ? "Edit Volunteer" : "Add Volunteer"}
        </h3>
        <Button type="button" variant="ghost" size="icon" onClick={onCancel}>
          <X className="w-5 h-5" />
        </Button>
      </div>

      {/* Basic Details */}
      <FieldGroup label="Basic Details">
        <Field label="Full Name" required>
          <Input value={form.name} onChange={set("name")} placeholder="Full name" required />
        </Field>
        <Field label="Roll Number" required>
          <Input
            value={form.roll_number}
            onChange={set("roll_number")}
            placeholder="22CS101"
            required
            className={rollError ? "border-red-400 focus-visible:ring-red-300" : ""}
          />
          {rollError && (
            <p className="flex items-center gap-1 text-xs text-red-600 mt-1">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />{rollError}
            </p>
          )}
        </Field>
        <Field label="Gender">
          <Select value={form.gender} onValueChange={set("gender")}>
            <SelectTrigger><SelectValue placeholder="Select gender" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="Male">Male</SelectItem>
              <SelectItem value="Female">Female</SelectItem>
              <SelectItem value="Other">Other</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <Field label="Year" required>
          <Select value={form.year} onValueChange={set("year")}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="1st">1st Year</SelectItem>
              <SelectItem value="2nd">2nd Year</SelectItem>
              <SelectItem value="3rd">3rd Year</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <Field label="Branch" required>
          <Input value={form.branch} onChange={set("branch")} placeholder="Computer Science" required />
        </Field>
        <Field label="Section">
          <Input value={form.section || ""} onChange={set("section")} placeholder="A / B / C" />
        </Field>
      </FieldGroup>

      {/* Medical Details */}
      <FieldGroup label="Medical Details">
        <Field label="Blood Group">
          <Select value={form.blood_group} onValueChange={set("blood_group")}>
            <SelectTrigger><SelectValue placeholder="Select blood group" /></SelectTrigger>
            <SelectContent>
              {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(g => (
                <SelectItem key={g} value={g}>{g}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field label="Interested for Blood Donation">
          <Select value={form.interested_for_blood_donation} onValueChange={set("interested_for_blood_donation")}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="YES">YES</SelectItem>
              <SelectItem value="NO">NO</SelectItem>
            </SelectContent>
          </Select>
        </Field>
      </FieldGroup>

      {/* Academic / Category */}
      <FieldGroup label="Academic / Category">
        <Field label="Reservation Category">
          <Select value={form.reservation_category} onValueChange={set("reservation_category")}>
            <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
            <SelectContent>
              {["General", "OBC", "SC", "ST", "EWS", "Other"].map(c => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      </FieldGroup>

      {/* Contact Information */}
      <FieldGroup label="Contact Information">
        <Field label="Contact Number">
          <Input value={form.contact_number} onChange={set("contact_number")} placeholder="9876543210" />
        </Field>
        <Field label="Email ID">
          <Input value={form.email_id} onChange={set("email_id")} placeholder="student@email.com" type="email" />
        </Field>
        <div className="sm:col-span-2 space-y-1.5">
          <Label className="text-xs text-gray-500">Residential Address</Label>
          <Textarea value={form.residential_address || ""} onChange={set("residential_address")} placeholder="Current residential address" rows={2} />
        </div>
      </FieldGroup>

      {/* Identity Information */}
      <FieldGroup label="Identity Information">
        <Field label="Aadhaar Number (Optional)">
          <Input value={form.aadhaar_number || ""} onChange={set("aadhaar_number")} placeholder="XXXX XXXX XXXX" maxLength={14} />
        </Field>
      </FieldGroup>

      {/* NSS Information */}
      <FieldGroup label="NSS Information">
        <Field label="NSS Joining Year">
          <Input value={form.nss_joining_year || ""} onChange={set("nss_joining_year")} placeholder="2023" />
        </Field>
        <Field label="T-Shirt Size">
          <Select value={form.tshirt_size} onValueChange={set("tshirt_size")}>
            <SelectTrigger><SelectValue placeholder="Select size" /></SelectTrigger>
            <SelectContent>
              {["XS", "S", "M", "L", "XL", "XXL"].map(s => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      </FieldGroup>

      {/* Parent / Guardian Information */}
      <FieldGroup label="Parent / Guardian Information">
        <Field label="Father / Guardian Name">
          <Input value={form.father_or_guardian_name || ""} onChange={set("father_or_guardian_name")} placeholder="Guardian's full name" />
        </Field>
        <Field label="Father's Occupation">
          <Input value={form.father_occupation || ""} onChange={set("father_occupation")} placeholder="Occupation" />
        </Field>
        <div className="sm:col-span-2 space-y-1.5">
          <Label className="text-xs text-gray-500">Parents' Address</Label>
          <Textarea value={form.parents_address || ""} onChange={set("parents_address")} placeholder="Parents / guardian address" rows={2} />
        </div>
      </FieldGroup>

      <div className="flex gap-3 pt-2 sticky bottom-0 bg-white pb-1">
        <Button type="button" variant="outline" className="flex-1" onClick={onCancel}>Cancel</Button>
        <Button type="submit" className="flex-1 text-white" style={{ background: "#2D2D8E" }}>
          {volunteer ? "Update Volunteer" : "Add Volunteer"}
        </Button>
      </div>
    </form>
  );
}