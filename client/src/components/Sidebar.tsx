import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, ShoppingCart, Settings, LogOut, Briefcase, Package, Calendar, Car, PenTool, Info, Star, BarChart3 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { getUserRole, isAdmin, canManageReports } from '../utils/roles';

function cn(...inputs: (string | undefined | null | false)[]) {
    return twMerge(clsx(inputs));
}

const Sidebar = () => {
    const location = useLocation();
    const { user, logout } = useAuth();
    
    const role = getUserRole(user?.role);
    const isSuperAdmin = role === 'Super Admin';
    const admin = isAdmin(role);
    const isCustomer = role === 'Customer';

    const links = [
        { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
        { name: 'Request Service', path: '/request-service', icon: PenTool, hidden: !isCustomer && !isSuperAdmin },
        { name: 'My Vehicles', path: '/my-vehicles', icon: Car, hidden: !isCustomer && !isSuperAdmin },
        { name: 'Feedback', path: '/feedback', icon: Star, hidden: !isCustomer && !isSuperAdmin },
        { name: 'Customers', path: '/customers', icon: Users, hidden: isCustomer },
        { name: 'Requests', path: '/requests', icon: PenTool, hidden: isCustomer },
        { name: 'Status', path: '/status', icon: Info, hidden: isCustomer },
        { name: 'Orders', path: '/orders', icon: ShoppingCart, hidden: isCustomer },
        { name: 'Employees', path: '/employees', icon: Briefcase, hidden: !admin },
        { name: 'Inventory', path: '/inventory', icon: Package, hidden: isCustomer },
        { name: 'Schedule', path: '/schedule', icon: Calendar, hidden: isCustomer },
        { name: 'Reports', path: '/reports', icon: BarChart3, hidden: !canManageReports(role) },
        { name: 'Settings', path: '/settings', icon: Settings },
    ];

    return (
        <div className="h-screen w-64 bg-card/50 backdrop-blur-xl border-r border-white/10 flex flex-col p-4 fixed left-0 top-0 z-50 print:hidden">
            <div className="mb-8 px-2">
                <Link to="/" className="flex items-center gap-3">
                    <div className="bg-primary/20 p-1.5 rounded-lg overflow-hidden flex items-center justify-center">
                        <img src="/logo.png" alt="MT GARAGE Logo" className="w-8 h-8 object-contain scale-150" />
                    </div>
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent cursor-pointer hover:opacity-80 transition-opacity">
                        MT GARAGE
                    </h1>
                </Link>
                <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/5 border border-white/10">
                    <div className={cn("w-2 h-2 rounded-full",
                        role === 'Super Admin' ? "bg-yellow-400 animate-pulse" :
                            role === 'Admin' ? "bg-red-400" :
                                role === 'Manager' ? "bg-purple-400" :
                                    role === 'Customer' ? "bg-green-400" : "bg-blue-400")
                    } />
                    <span className="text-xs font-medium text-muted-foreground capitalize">{role} Workspace</span>
                </div>
            </div>

            <div className="flex-1 space-y-2">
                {links.filter(l => !l.hidden).map((link) => {
                    const isActive = location.pathname === link.path;
                    return (
                        <Link
                            key={link.path}
                            to={link.path}
                            className={cn(
                                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group",
                                isActive
                                    ? "bg-primary/20 text-primary border border-primary/20 shadow-[0_0_20px_rgba(var(--primary),0.3)]"
                                    : "text-muted-foreground hover:bg-white/5 hover:text-white"
                            )}
                        >
                            <link.icon className={cn("w-5 h-5", isActive && "animate-pulse-slow")} />
                            <span className="font-medium">{link.name}</span>
                        </Link>
                    )
                })}
            </div>

            <div className="mt-auto">
                <button
                    onClick={() => logout()}
                    className="flex items-center gap-3 px-4 py-3 w-full text-red-400 hover:bg-red-500/10 rounded-xl transition-colors"
                >
                    <LogOut className="w-5 h-5" />
                    <span>Sign Out</span>
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
