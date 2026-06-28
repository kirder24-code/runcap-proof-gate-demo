export function canAccess(role) {
  return role === "admin" || role === "member";
}
