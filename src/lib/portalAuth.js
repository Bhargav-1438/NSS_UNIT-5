// Portal authentication utilities - stored in sessionStorage only, no data modifications

const ADMIN_CODE = "NSS_UNIT-5";
const PORTAL_KEY = "nss_portal_session";

export function loginAsAdmin() {
  sessionStorage.setItem(PORTAL_KEY, JSON.stringify({ role: "admin" }));
}

export function loginAsVolunteer(rollNumber, volunteerId, name) {
  sessionStorage.setItem(PORTAL_KEY, JSON.stringify({ role: "volunteer", rollNumber, volunteerId, name }));
}

export function logout() {
  sessionStorage.removeItem(PORTAL_KEY);
}

export function getSession() {
  try {
    const raw = sessionStorage.getItem(PORTAL_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function isAdmin() {
  const s = getSession();
  return s?.role === "admin";
}

export function isVolunteer() {
  const s = getSession();
  return s?.role === "volunteer";
}

export function checkAdminCode(code) {
  return code.trim() === ADMIN_CODE;
}