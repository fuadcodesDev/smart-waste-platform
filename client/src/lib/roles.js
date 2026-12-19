// Where each role should land after logging in
export function getDashboardPath(role) {
  if (role === "admin") return "/admin/dashboard";
  if (role === "operator") return "/operator/dashboard";
  return "/dashboard";
}

// Each role has its own profile page (we will build them later)
export function getProfilePath(role) {
  if (role === "admin") return "/admin/profile";
  if (role === "operator") return "/operator/profile";
  return "/dashboard/profile";
}