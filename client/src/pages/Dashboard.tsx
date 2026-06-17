import { useEffect, useState } from "react";
import { useAuth } from '../contexts/AuthContext';
import { Link } from "react-router-dom";
import { Users, Car, Wrench, DollarSign, Calendar, TrendingUp, Clock, CheckCircle2, Power } from "lucide-react";
import { toast } from 'react-toastify';
import { CustomerView } from "../components/CustomerDashboard";
import { Loader } from "../components/Loader";
import { getUserRole, isAdmin, canManageReports } from "../utils/roles";

interface DashboardStats {
    totalCustomers: number;
    totalEmployees: number;
    totalVehicles: number;
    revenue: {
        total: number;
        monthly: number;
        daily: number;
    };
    recentCompleted: Array<{
        _id: string;
        title: string;
        totalPrice: number;
        updatedAt: string;
        customer?: { firstName: string; lastName: string };
        vehicleSnapshot?: { year: number; make: string; model: string };
    }>;
    myActiveOrders?: Array<{
        _id: string;
        title: string;
        status: string;
        vehicleSnapshot?: { make: string; model: string };
        customer?: { firstName: string; lastName: string };
        estimatedTime?: string;
    }>;
    myCompletedOrders?: Array<{
        _id: string;
        title: string;
        status: string;
        vehicleSnapshot?: { make: string; model: string };
        customer?: { firstName: string; lastName: string };
        updatedAt: string;
        totalPrice?: number;
    }>;
    isGarageOpen: boolean;
}

const Dashboard = () => {
    
    const { token, user } = useAuth();
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [loading, setLoading] = useState(true);

    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

    const fetchStats = async () => {
        try {
            const res = await fetch(`${apiUrl}/dashboard/stats`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setStats(data);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStats();
    }, [token]);

    const handleCloseGarage = async () => {
        if (!confirm("Are you sure? This will deactivate ALL employees. Only admins can reverse this manually.")) return;

        try {
            const res = await fetch(`${apiUrl}/employees/close-garage`, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (res.ok) {
                toast.info("Garage Closed: All employees suspended.");
                fetchStats();
            } else {
                toast.error("Failed to close garage.");
            }
        } catch (error) {
            toast.error("Error closing garage.");
        }
    };

    const handleOpenGarage = async () => {
        if (!confirm("Are you sure? This will reactivate ALL employees.")) return;

        try {
            const res = await fetch(`${apiUrl}/employees/open-garage`, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (res.ok) {
                toast.success("Garage Opened: All employees active.");
                fetchStats();
            } else {
                toast.error("Failed to open garage.");
            }
        } catch (error) {
            toast.error("Error opening garage.");
        }
    };

    if (loading) return <Loader />;
    
    // If stats is still null after loading (API error), initialize it as an empty object
    // or return an error state. For now, we will pass an empty object to prevent crashes.
    const safeStats = stats || {} as DashboardStats;

    const role = getUserRole(user?.role);

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white">
                        Welcome back, {user?.firstName}!
                    </h1>
                    <p className="text-muted-foreground mt-1">Here's what's happening in your garage today.</p>
                </div>

                <div className="flex items-center gap-4">
                    {isAdmin(role) && (
                        stats?.isGarageOpen ? (
                            <button
                                onClick={handleCloseGarage}
                                className="flex items-center gap-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20 px-5 py-2.5 rounded-xl font-medium transition-all"
                            >
                                <Power className="w-5 h-5" />
                                Close Garage
                            </button>
                        ) : (
                            <button
                                onClick={handleOpenGarage}
                                className="flex items-center gap-2 bg-green-500/10 hover:bg-green-500/20 text-green-500 border border-green-500/20 px-5 py-2.5 rounded-xl font-medium transition-all"
                            >
                                <Power className="w-5 h-5" />
                                Open Garage
                            </button>
                        )
                    )}

                    <div className="w-12 h-12 bg-primary/20 text-primary rounded-full flex items-center justify-center font-bold text-xl border border-primary/50 shadow-xl">
                        {user?.firstName?.[0]}{user?.lastName?.[0]}
                    </div>
                </div>
            </div>

            {/* Customer vs Employee/Admin View */}
            {role === 'Customer' ? (
                <CustomerView stats={stats || {}} />
            ) : (
                <>
                    {/* Employee: My Assigned Jobs */}
                    {role === 'Employee' && (
                        <div className="space-y-6">
                            {/* Active Assignments */}
                            <div className="glass p-6 rounded-2xl border-l-4 border-l-primary">
                                <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                                    <Wrench className="w-5 h-5 text-primary" />
                                    My Active Assignments
                                </h2>
                                {(!stats?.myActiveOrders || stats.myActiveOrders.length === 0) ? (
                                    <div className="text-muted-foreground italic flex flex-col items-center py-4 bg-white/5 rounded-xl border border-white/5 border-dashed">
                                        <CheckCircle2 className="w-8 h-8 mb-2 opacity-20" />
                                        <CheckCircle2 className="w-8 h-8 mb-2 opacity-20" />
                                        No active jobs assigned to you right now.
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {stats.myActiveOrders.map(order => (
                                            <div key={order._id} className="bg-white/5 p-4 rounded-xl border border-white/5 hover:bg-white/10 transition-colors">
                                                <div className="flex justify-between items-start mb-2">
                                                    <span className="font-semibold text-white truncate">{order.title}</span>
                                                    <span className={`text-[10px] px-2 py-0.5 rounded-full border ${order.status === 'In Progress' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                                                        order.status === 'Pending' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' :
                                                            'bg-white/5 text-muted-foreground'
                                                        }`}>
                                                        {order.status}
                                                    </span>
                                                </div>
                                                <div className="text-sm text-muted-foreground mb-3">
                                                    {order.vehicleSnapshot?.make} {order.vehicleSnapshot?.model} • {order.customer?.firstName}
                                                </div>
                                                {order.estimatedTime && (
                                                    <div className="flex items-center gap-1 text-xs text-primary bg-primary/10 px-2 py-1 rounded w-fit">
                                                        <Clock className="w-3 h-3" />
                                                        Due: {new Date(order.estimatedTime).toLocaleDateString()}
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Completed History */}
                            <div className="glass p-6 rounded-2xl border-l-4 border-l-green-500/50">
                                <div className="flex items-center justify-between mb-4">
                                    <h2 className="text-lg font-bold text-white flex items-center gap-2">
                                        <CheckCircle2 className="w-5 h-5 text-green-400" />
                                        My Completed History (Last 10)
                                    </h2>
                                </div>

                                {(!stats?.myCompletedOrders || stats.myCompletedOrders.length === 0) ? (
                                    <div className="text-muted-foreground text-sm italic">No completed jobs yet.</div>
                                ) : (
                                    <div className="space-y-3">
                                        {stats.myCompletedOrders.map(order => (
                                            <div key={order._id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/5">
                                                <div>
                                                    <div className="text-white font-medium text-sm">{order.title}</div>
                                                    <div className="text-xs text-muted-foreground">
                                                        {order.vehicleSnapshot?.make} {order.vehicleSnapshot?.model} • {new Date(order.updatedAt).toLocaleDateString()}
                                                    </div>
                                                </div>
                                                <div className={`text-xs font-mono px-2 py-1 rounded ${order.status === 'Cancelled'
                                                    ? 'text-red-400 bg-red-500/10'
                                                    : 'text-green-400 bg-green-500/10'
                                                    }`}>
                                                    {order.status}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Financial Stats Grid - Admin/Manager Only */}
                    {['Admin', 'Manager'].includes(role) && (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="glass p-6 rounded-2xl border-l-4 border-l-green-500">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="p-3 bg-green-500/10 rounded-xl text-green-400">
                                        <DollarSign className="w-6 h-6" />
                                    </div>
                                    <span className="text-xs font-medium bg-white/5 px-2 py-1 rounded-lg text-muted-foreground uppercase tracking-wider">Today</span>
                                </div>
                                <div className="text-3xl font-bold text-white">${stats?.revenue?.daily?.toLocaleString() || 0}</div>
                                <p className="text-sm text-muted-foreground mt-1">Daily Revenue</p>
                            </div>

                            <div className="glass p-6 rounded-2xl border-l-4 border-l-blue-500">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="p-3 bg-blue-500/10 rounded-xl text-blue-400">
                                        <Calendar className="w-6 h-6" />
                                    </div>
                                    <span className="text-xs font-medium bg-white/5 px-2 py-1 rounded-lg text-muted-foreground uppercase tracking-wider">This Month</span>
                                </div>
                                <div className="text-3xl font-bold text-white">${stats?.revenue?.monthly?.toLocaleString() || 0}</div>
                                <p className="text-sm text-muted-foreground mt-1">Monthly Revenue</p>
                            </div>

                            <div className="glass p-6 rounded-2xl border-l-4 border-l-purple-500">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="p-3 bg-purple-500/10 rounded-xl text-purple-400">
                                        <TrendingUp className="w-6 h-6" />
                                    </div>
                                    <span className="text-xs font-medium bg-white/5 px-2 py-1 rounded-lg text-muted-foreground uppercase tracking-wider">All Time</span>
                                </div>
                                <div className="text-3xl font-bold text-white">${stats?.revenue?.total?.toLocaleString() || 0}</div>
                                <p className="text-sm text-muted-foreground mt-1">Total Revenue</p>
                            </div>
                        </div>
                    )}

                    {/* Secondary Stats & Recent List */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Secondary Stats */}
                        <div className="lg:col-span-1 space-y-6">
                            <div className="glass p-6 rounded-2xl flex items-center gap-4">
                                <div className="p-3 bg-primary/10 rounded-xl text-primary">
                                    <Users className="w-6 h-6" />
                                </div>
                                <div>
                                    <div className="text-2xl font-bold text-white">{stats?.totalCustomers || 0}</div>
                                    <div className="text-sm text-muted-foreground">Total Customers</div>
                                </div>
                            </div>
                            <div className="glass p-6 rounded-2xl flex items-center gap-4">
                                <div className="p-3 bg-orange-500/10 rounded-xl text-orange-400">
                                    <Car className="w-6 h-6" />
                                </div>
                                <div>
                                    <div className="text-2xl font-bold text-white">{stats?.totalVehicles || 0}</div>
                                    <div className="text-sm text-muted-foreground">Total Vehicles</div>
                                </div>
                            </div>
                            <div className="glass p-6 rounded-2xl flex items-center gap-4">
                                <div className="p-3 bg-pink-500/10 rounded-xl text-pink-400">
                                    <Wrench className="w-6 h-6" />
                                </div>
                                <div>
                                    <div className="text-2xl font-bold text-white">{stats?.totalEmployees || 0}</div>
                                    <div className="text-sm text-muted-foreground">Active Staff</div>
                                </div>
                            </div>
                        </div>

                        {/* Recent Completed Works */}
                        <div className="lg:col-span-2 glass rounded-2xl overflow-hidden flex flex-col">
                            <div className="p-6 border-b border-white/10 bg-white/5 flex items-center justify-between">
                                <div className="flex items-center gap-2 text-white font-semibold">
                                    <CheckCircle2 className="w-5 h-5 text-green-400" />
                                    Recent Completed Works
                                </div>
                                {canManageReports(role) ? (
                                    <Link to="/reports" className="text-xs text-primary hover:text-primary/80 transition-colors">
                                        View All
                                    </Link>
                                ) : (
                                    <Link to="/orders" className="text-xs text-primary hover:text-primary/80 transition-colors">
                                        View All
                                    </Link>
                                )}
                            </div>

                            <div className="p-6 flex-1">
                                {!stats?.recentCompleted || stats.recentCompleted.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center h-full text-muted-foreground py-10 opacity-50">
                                        <Clock className="w-10 h-10 mb-3" />
                                        <p>No completed jobs yet.</p>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        {stats.recentCompleted.map((work) => (
                                            <div key={work._id} className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5 hover:border-white/10 transition-colors">
                                                <div className="flex items-center gap-4">
                                                    <div className="p-2 bg-green-500/10 rounded-lg text-green-400">
                                                        <Car className="w-5 h-5" />
                                                    </div>
                                                    <div>
                                                        <div className="font-semibold text-white">{work.title}</div>
                                                        <div className="text-sm text-muted-foreground">
                                                            {work.customer ? `${work.customer.firstName} ${work.customer.lastName}` : 'Ex-Client'} • {work.vehicleSnapshot?.make} {work.vehicleSnapshot?.model}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <div className="font-bold text-white">${work.totalPrice}</div>
                                                    <div className="text-xs text-muted-foreground">
                                                        {new Date(work.updatedAt).toLocaleDateString()}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default Dashboard;
