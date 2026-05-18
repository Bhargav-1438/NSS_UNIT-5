import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { LayoutDashboard, Users, Calendar, ClipboardCheck, LogOut } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";

const NSS_LOGO = "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/69aeff9c5c1dd1bf67a858b4/7bd03c698_Nss-Logo-Vectorsvg-.png";

const navItems = [
  { name: "Dashboard", icon: LayoutDashboard, page: "Dashboard" },
  { name: "Volunteers", icon: Users, page: "Volunteers" },
  { name: "Events", icon: Calendar, page: "Events" },
  { name: "Attendance", icon: ClipboardCheck, page: "Attendance" },
];

export default function Layout({ children, currentPageName }) {
  const navigate = useNavigate();

  const { logout } = useAuth();

  // Portal page renders without chrome
  if (currentPageName === "Portal") {
    return <>{children}</>;
  }

  const handleLogout = async () => {
    await logout();
    navigate("/Portal");
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20 md:pb-0 md:pl-64">
      <style>{`
        :root {
          --nss-blue: #2D2D8E;
          --nss-red: #CC1A1A;
          --nss-blue-light: #3D3DA8;
        }
      `}</style>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex fixed left-0 top-0 bottom-0 w-64 bg-white border-r border-gray-200 flex-col z-40 shadow-sm">
        <div className="p-5 border-b border-gray-100" style={{ background: "linear-gradient(135deg, #2D2D8E 0%, #3D3DA8 100%)" }}>
          <div className="flex items-center gap-3">
            <img src={NSS_LOGO} alt="NSS Logo" className="w-12 h-12 object-contain" />
            <div>
              <h1 className="font-bold text-white text-base leading-tight">NSS Unit-5</h1>
              <p className="text-xs text-blue-200 font-medium mt-0.5">Volunteer Manager</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => {
            const isActive = currentPageName === item.page;
            return (
              <Link
                key={item.page}
                to={createPageUrl(item.page)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200
                  ${isActive
                    ? "text-white shadow-sm"
                    : "text-gray-500 hover:bg-gray-50 hover:text-gray-700"
                  }`}
                style={isActive ? { background: "linear-gradient(135deg, #2D2D8E, #3D3DA8)" } : {}}
              >
                <item.icon className={`w-5 h-5 ${isActive ? "text-white" : ""}`} />
                {item.name}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-gray-100 flex items-center gap-2 justify-between">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full" style={{ background: "#CC1A1A" }}></div>
            <p className="text-xs text-gray-400">NSS Unit-5 • 2025-26</p>
          </div>
          <button onClick={handleLogout} className="text-gray-400 hover:text-gray-600 transition-colors">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden sticky top-0 z-30 shadow-sm" style={{ background: "linear-gradient(135deg, #2D2D8E 0%, #3D3DA8 100%)" }}>
        <div className="flex items-center gap-3 px-4 py-2.5">
          <img src={NSS_LOGO} alt="NSS Logo" className="w-9 h-9 object-contain" />
          <div className="flex-1">
            <h1 className="font-bold text-white text-base leading-tight">NSS Unit-5</h1>
            <p className="text-[10px] text-blue-200">Volunteer Manager</p>
          </div>
          <button onClick={handleLogout} className="text-white/70 hover:text-white transition-colors p-1">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Page Content */}
      <main className="min-h-[calc(100vh-60px)] md:min-h-screen">
        {children}
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-40 shadow-lg">
        <div className="flex justify-around py-2 px-2">
          {navItems.map((item) => {
            const isActive = currentPageName === item.page;
            return (
              <Link
                key={item.page}
                to={createPageUrl(item.page)}
                className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-all duration-200`}
                style={isActive ? { color: "#2D2D8E" } : { color: "#9CA3AF" }}
              >
                <item.icon className="w-5 h-5" />
                <span className="text-[10px] font-semibold">{item.name}</span>
                {isActive && <div className="w-1 h-1 rounded-full" style={{ background: "#CC1A1A" }}></div>}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}