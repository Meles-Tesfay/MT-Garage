export type UserRole = 'Customer' | 'Employee' | 'Manager' | 'Admin' | 'Super Admin';

export function getUserRole(roleOrMetadata: any): UserRole {
    if (typeof roleOrMetadata === 'string') {
        return (roleOrMetadata as UserRole) || 'Customer';
    }
    return (roleOrMetadata?.role as UserRole) || 'Customer';
}

export function isSuperAdmin(role: string): boolean {
    return role === 'Super Admin';
}

export function isAdmin(role: string): boolean {
    return role === 'Admin' || role === 'Super Admin';
}

export function isManager(role: string): boolean {
    return role === 'Manager' || isAdmin(role);
}

export function isStaff(role: string): boolean {
    return role !== 'Customer';
}

export function canManageReports(role: string): boolean {
    return isManager(role);
}
