// Single source of truth for admin/counselor access rules, shared by
// RoleHome, CounselorRoute and AdminRoute so they can never disagree with
// each other (disagreement is exactly what would cause a redirect loop).

export const isPureAdmin = (user) => !!user?.isAdmin && !user?.hasCounselor

export const canAccessCounselorArea = (user) => !user?.isAdmin || !!user?.hasCounselor

export const canAccessAdminArea = (user) => !!user?.isAdmin
