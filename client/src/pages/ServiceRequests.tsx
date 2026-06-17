import { useState, useEffect } from 'react';
import { Loader } from '../components/Loader';
import { useAuth } from '../contexts/AuthContext';
import { Navigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Calendar, User, Clock, AlertCircle, ArrowRight, CheckCircle2 } from 'lucide-react';
import { getUserRole, isStaff } from '../utils/roles';

interface Order {
    _id: string;
    title: string;
    description: string;
    status: string;
    totalPrice: number;
    customer: {
        firstName: string;
        lastName: string;
        email: string;
        phone: string;
    };
    employee?: {
        firstName: string;
        lastName: string;
    };
    vehicleSnapshot: {
        year: number;
        make: string;
        model: string;
        tag: string;
        vin?: string;
        mileage?: number;
    };
    dates: {
        received: string;
    };
}

interface Employee {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    active: boolean;
    availability: string;
}

const ServiceRequests = () => {
    const { token, user } = useAuth();
    
    const role = getUserRole(user?.role);

    const [requests, setRequests] = useState<Order[]>([]);
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [loading, setLoading] = useState(true);
    const [assigningId, setAssigningId] = useState<string | null>(null);
    const [selectedEmployee, setSelectedEmployee] = useState<string>('');

    const [assignCost, setAssignCost] = useState<string>('');

    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

    const fetchData = async () => {
        // ... existing fetchData ...
        try {
            const headers = { Authorization: `Bearer ${token}` };

            const [ordersRes, employeesRes] = await Promise.all([
                fetch(`${apiUrl}/orders`, { headers }),
                fetch(`${apiUrl}/employees`, { headers })
            ]);

            if (ordersRes.ok) {
                const allOrders: Order[] = await ordersRes.json();
                // Filter only Pending/Unassigned requests
                const pendingRequests = allOrders.filter(o => o.status === 'Pending');
                setRequests(pendingRequests);
            }

            if (employeesRes.ok) {
                const empData = await employeesRes.json();
                setEmployees(empData.filter((e: Employee) => e.active));
            }

        } catch (error) {
            console.error("Error fetching requests:", error);
            toast.error("Failed to load requests");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [token]);

    const handleAssign = async (orderId: string) => {
        if (!selectedEmployee) {
            toast.error("Please select an employee");
            return;
        }

        try {
            const res = await fetch(`${apiUrl}/orders/${orderId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    employee: selectedEmployee,
                    status: 'In Progress',
                    totalPrice: assignCost ? parseFloat(assignCost) : 0
                })
            });

            if (res.ok) {
                toast.success("Request assigned and moved to Orders!");
                setAssigningId(null);
                setSelectedEmployee('');
                setAssignCost('');
                fetchData(); // Refresh list
            } else {
                toast.error("Failed to assign request");
            }
        } catch (error) {
            console.error(error);
            toast.error("Error assigning request");
        }
    };

    if (!isStaff(role)) {
        return <Navigate to="/dashboard" replace />;
    }

    if (loading) return <Loader />;

    return (
        <div className="space-y-6 animate-fade-in-up">
            <header className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                        <AlertCircle className="w-8 h-8 text-yellow-400" />
                        Service Requests
                    </h1>
                    <p className="text-muted-foreground mt-1">Review and assign incoming customer requests.</p>
                </div>
                <div className="px-4 py-2 bg-yellow-500/10 text-yellow-400 rounded-lg border border-yellow-500/20 font-medium">
                    {requests.length} Pending
                </div>
            </header>

            {requests.length === 0 ? (
                <div className="glass p-12 text-center rounded-3xl border-2 border-dashed border-white/10">
                    <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4 opacity-50" />
                    <h2 className="text-2xl font-bold text-white mb-2">All Caught Up!</h2>
                    <p className="text-muted-foreground">There are no pending service requests waiting for review.</p>
                </div>
            ) : (
                <div className="grid gap-4">
                    {requests.map(request => (
                        <div key={request._id} className="glass p-6 rounded-2xl border-l-4 border-l-yellow-400 flex flex-col lg:flex-row gap-6 hover:bg-white/[0.07] transition-all group">
                            <div className="flex-1 space-y-4">
                                <div className="flex items-start justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="px-3 py-1 rounded-full bg-yellow-400/10 text-yellow-400 text-xs font-bold uppercase tracking-wider border border-yellow-400/20">
                                            New Request
                                        </div>
                                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                                            <Calendar className="w-3 h-3" />
                                            {new Date(request.dates.received).toLocaleDateString()}
                                        </span>
                                    </div>
                                </div>

                                <div>
                                    <h3 className="text-xl font-bold text-white mb-2">{request.title}</h3>
                                    <p className="text-muted-foreground text-sm bg-black/20 p-3 rounded-lg border border-white/5">
                                        "{request.description}"
                                    </p>
                                </div>

                                <div className="flex flex-wrap gap-4 text-sm text-gray-300">
                                    <div className="flex items-center gap-2">
                                        <User className="w-4 h-4 text-primary" />
                                        <span className="font-medium text-white">
                                            {request.customer?.firstName} {request.customer?.lastName}
                                        </span>
                                        <span className="text-muted-foreground">({request.customer?.phone})</span>
                                    </div>
                                    <div className="w-px h-4 bg-white/20"></div>
                                    <div>
                                        {request.vehicleSnapshot?.year} {request.vehicleSnapshot?.make} {request.vehicleSnapshot?.model}
                                    </div>
                                </div>
                            </div>

                            <div className="lg:w-80 flex flex-col justify-center bg-white/5 rounded-xl p-4 border border-white/5">
                                <h4 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                                    <Clock className="w-4 h-4 text-primary" />
                                    Action Required
                                </h4>

                                {assigningId === request._id ? (
                                    <div className="space-y-3 animate-in fade-in zoom-in-95 duration-200">
                                        <div className="bg-black/40 border border-white/10 rounded-lg p-3 space-y-2">
                                            <label className="text-xs font-medium text-muted-foreground">Estimated Cost ($)</label>
                                            <input
                                                type="number"
                                                placeholder="0.00"
                                                className="w-full bg-white/5 border border-white/10 rounded p-2 text-white focus:outline-none focus:border-primary text-sm font-mono"
                                                value={assignCost}
                                                onChange={e => setAssignCost(e.target.value)}
                                                min="0"
                                            />
                                        </div>

                                        <select
                                            className="w-full bg-black/40 border border-white/10 rounded-lg p-2 text-white focus:outline-none focus:border-primary text-sm"
                                            value={selectedEmployee}
                                            onChange={e => setSelectedEmployee(e.target.value)}
                                            autoFocus
                                        >
                                            <option value="">Select Mechanic...</option>
                                            {employees.map(e => (
                                                <option key={e._id} value={e._id}>
                                                    {e.firstName} {e.lastName} ({e.availability})
                                                </option>
                                            ))}
                                        </select>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => {
                                                    setAssigningId(null);
                                                    setAssignCost('');
                                                }}
                                                className="flex-1 py-2 text-xs font-medium text-muted-foreground hover:text-white bg-white/5 hover:bg-white/10 rounded-lg transition-colors"
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                onClick={() => handleAssign(request._id)}
                                                disabled={!selectedEmployee}
                                                className="flex-1 py-2 text-xs font-bold text-white bg-primary hover:bg-primary/90 rounded-lg transition-colors disabled:opacity-50"
                                            >
                                                Confirm
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <button
                                        onClick={() => setAssigningId(request._id)}
                                        className="w-full py-3 bg-white/10 hover:bg-white/20 text-white font-medium rounded-xl transition-all flex items-center justify-center gap-2 group/btn"
                                    >
                                        Accept & Assign
                                        <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ServiceRequests;
