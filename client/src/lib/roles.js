// Where each role should land after logging in
export function getDashboardPath(role) {
  if (role === "admin") return "/admin/dashboard";
  if (role === "operator") return "/operator/dashboard";
  return "/dashboard";
}

// Each role has its own profile page
export function getProfilePath(role) {
  if (role === "admin") return "/admin/profile";
  if (role === "operator") return "/operator/profile";
  return "/dashboard/profile";
}

// Each role has its own notifications page
export function getNotificationsPath(role) {
  if (role === "admin") return "/admin/notifications";
  if (role === "operator") return "/operator/notifications";
  return "/dashboard/notifications";
}