export function userFromToken(access) {
  const raw = access.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
  const payload = JSON.parse(atob(raw))
  return {
    username: payload.username,
    isAdmin: payload.is_staff === true,
    hasCounselor: payload.has_counselor === true,
    deploymentMode: payload.deployment_mode,
  }
}
