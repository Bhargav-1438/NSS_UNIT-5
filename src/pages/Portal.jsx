import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Shield, User } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";

const NSS_LOGO = "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/69aeff9c5c1dd1bf67a858b4/7bd03c698_Nss-Logo-Vectorsvg-.png";

export default function Portal() {
  const [mode, setMode] = useState("volunteer"); // 'volunteer' | 'admin'
  const [code, setCode] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState("");
  
  const navigate = useNavigate();
  const { role, loginAsAdmin, loginAsVolunteer, authError, setAuthError } = useAuth();

  useEffect(() => {
    if (role === "admin") navigate("/Dashboard");
    else if (role === "volunteer") navigate("/VolunteerDashboard");
  }, [role, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError("");
    setAuthError(null);
    setLoading(true);

    if (mode === "admin") {
      if (!email.trim() || !password.trim()) {
        setLocalError("Please enter email and password.");
        setLoading(false);
        return;
      }
      const success = await loginAsAdmin(email, password);
      if (success) {
        navigate("/Dashboard");
      }
    } else {
      if (!code.trim()) {
        setLocalError("Please enter your Roll Number.");
        setLoading(false);
        return;
      }
      const success = await loginAsVolunteer(code);
      if (success) {
        navigate("/VolunteerDashboard");
      }
    }
    
    setLoading(false);
  };

  const displayError = localError || authError;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4" style={{ background: "linear-gradient(135deg, #1a1a6e 0%, #2D2D8E 60%, #3D3DA8 100%)" }}>
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <img src={NSS_LOGO} alt="NSS Logo" className="w-24 h-24 object-contain drop-shadow-lg" />
          <h1 className="text-2xl font-bold text-white mt-4 tracking-wide">NSS Unit-5</h1>
          <p className="text-blue-200 text-sm mt-1">Volunteer Management System</p>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl p-6 transition-all duration-300">
          <h2 className="text-lg font-bold text-slate-800 text-center mb-1">Welcome</h2>
          <p className="text-slate-400 text-sm text-center mb-6">
            {mode === 'volunteer' ? 'Enter your Roll Number' : 'Enter Admin Credentials'}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'volunteer' ? (
              <Input
                value={code}
                onChange={(e) => { setCode(e.target.value); setLocalError(""); setAuthError(null); }}
                placeholder="Enter Roll Number"
                className="text-center text-base h-12 tracking-wider uppercase"
                autoFocus
              />
            ) : (
              <div className="space-y-3">
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setLocalError(""); setAuthError(null); }}
                  placeholder="Email"
                  className="text-center text-base h-12"
                  autoFocus
                />
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setLocalError(""); setAuthError(null); }}
                  placeholder="Password"
                  className="text-center text-base h-12"
                />
              </div>
            )}

            {displayError && (
              <p className="text-red-500 text-sm text-center bg-red-50 rounded-lg py-2 px-3">{displayError}</p>
            )}

            <Button
              type="submit"
              disabled={loading || (mode === 'volunteer' ? !code.trim() : (!email.trim() || !password.trim()))}
              className="w-full h-12 text-white font-semibold text-base"
              style={{ background: "#2D2D8E" }}
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Continue →"}
            </Button>
          </form>

          <div className="mt-6 grid grid-cols-2 gap-3 text-xs text-slate-500">
            <button 
              type="button"
              onClick={() => { setMode('admin'); setLocalError(""); setAuthError(null); }}
              className={`flex flex-col items-center justify-center gap-1.5 rounded-xl p-3 transition-colors ${mode === 'admin' ? 'bg-blue-100 text-blue-700 font-medium' : 'bg-slate-50 hover:bg-slate-100'}`}
            >
              <Shield className={`w-4 h-4 ${mode === 'admin' ? 'text-blue-600' : ''}`} />
              <span>Admin Login</span>
            </button>
            <button 
              type="button"
              onClick={() => { setMode('volunteer'); setLocalError(""); setAuthError(null); }}
              className={`flex flex-col items-center justify-center gap-1.5 rounded-xl p-3 transition-colors ${mode === 'volunteer' ? 'bg-emerald-100 text-emerald-700 font-medium' : 'bg-slate-50 hover:bg-slate-100'}`}
            >
              <User className={`w-4 h-4 ${mode === 'volunteer' ? 'text-emerald-600' : ''}`} />
              <span>Volunteer Login</span>
            </button>
          </div>
        </div>

        <p className="text-blue-300 text-xs text-center mt-6">National Service Scheme • Unit 5 • 2025-26</p>
      </div>
    </div>
  );
}