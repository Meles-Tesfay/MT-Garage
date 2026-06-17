import { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Loader } from '../components/Loader';
import { Calendar, User, Car, Briefcase, ArrowRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { getUserRole, isStaff } from '../utils/roles';

interface ScheduledOrder {
    _id: string;
    title: string;
    description: string;
    customer: { firstName: string; lastName: string; phone: string };
    employee?: { firstName: string; lastName: string };
    vehicleSnapshot: { year: number; make: string; model: string };
    dates: { estimatedCompletion: string };
    status: string;
}

const Schedule = () => {
    const { token, user } = useAuth();
    
    const role = getUserRole(user?.role);
    const [orders, setOrders] = useState<ScheduledOrder[]>([]);
    const [loading, setLoading] = useState(true);

    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

    useEffect(() => {
        if (!isStaff(role)) return;

        const fetchSchedule = async () => {
            try {
                const res = await fetch(`${apiUrl}/orders/scheduled`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (res.ok) {
                    setOrders(await res.json());
                }
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        fetchSchedule();
    }, [token, apiUrl, role]);

    if (!isStaff(role)) {
        return <Navigate to="/dashboard" replace />;
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white">Schedule</h1>
                    <p className="text-muted-foreground mt-1">Upcoming appointments & jobs</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="bg-primary/20 text-primary px-4 py-2 rounded-xl text-sm font-medium border border-primary/20">
                        {orders.length} Upcoming
                    </div>
                    <Link
                        to="/orders"
                        className="flex items-center gap-2 text-sm text-primary hover:text-primary/80 transition-colors"
                    >
                        Manage Orders <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>
            </div>

            <div className="grid gap-4">
                {loading ? (
                    <Loader />
                ) : orders.length === 0 ? (
                    <div className="text-center text-muted-foreground py-10 flex flex-col items-center">
                        <Calendar className="w-12 h-12 mb-4 opacity-50" />
                        <p>No scheduled appointments found.</p>
                        <p className="text-sm">Set an order status to "Scheduled" on the Orders page to see it here.</p>
                    </div>
                ) : (
                    orders.map((order) => (
                        <div key={order._id} className="glass p-6 rounded-2xl flex flex-col md:flex-row items-center gap-6 border-l-4 border-l-blue-500 hover:bg-white/5 transition-colors">
                            <div className="flex flex-col items-center justify-center bg-blue-500/10 text-blue-400 p-4 rounded-xl min-w-[100px]">
                                <span className="text-xs uppercase font-bold tracking-wider mb-1">
                                    {new Date(order.dates.estimatedCompletion).toLocaleDateString('en-US', { month: 'short' })}
                                </span>
                                <span className="text-3xl font-bold">
                                    {new Date(order.dates.estimatedCompletion).getDate()}
                                </span>
                                <span className="text-xs text-blue-400/70">
                                    {new Date(order.dates.estimatedCompletion).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                                </span>
                            </div>

                            <div className="flex-1">
                                <h3 className="text-xl font-bold text-white mb-2">{order.title}</h3>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-muted-foreground">
                                    <div className="flex items-center gap-2">
                                        <User className="w-4 h-4" />
                                        {order.customer.firstName} {order.customer.lastName}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Car className="w-4 h-4" />
                                        {order.vehicleSnapshot?.year} {order.vehicleSnapshot?.make} {order.vehicleSnapshot?.model}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Briefcase className="w-4 h-4" />
                                        {order.employee
                                            ? `${order.employee.firstName} ${order.employee.lastName}`
                                            : 'Unassigned'}
                                    </div>
                                </div>
                            </div>

                            <div>
                                <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-500/20 text-blue-400 border border-blue-500/20">
                                    Scheduled
                                </span>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default Schedule;
