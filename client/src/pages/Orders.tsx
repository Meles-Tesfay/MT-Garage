import { useState, useEffect } from 'react';
import { Loader } from '../components/Loader';
import { Plus, Calendar, ShoppingCart, Loader2, User, Clock, DollarSign, Printer } from 'lucide-react';
import { useAuth, useUser } from '@clerk/clerk-react';
import { toast } from 'react-toastify';
import { Navigate } from 'react-router-dom';
import Modal from '../components/Modal';

interface Order {
    _id: string;
    title: string;
    description: string;
    status: string;
    totalPrice: number;
    customer: Customer;
    employee?: Employee;
    vehicleSnapshot?: {
        year: number;
        make: string;
        model: string;
        tag: string;
        vin?: string;
        mileage?: number;
    };
    dates: {
        received: string;
        estimatedCompletion?: string;
    };
}

interface Customer {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    vehicles?: {
        year: string;
        make: string;
        model: string;
        tag: string;
    }[];
}

interface Employee {
    _id: string;
    firstName: string;
    lastName: string;
    active: boolean;
    availability: string;
}

const Orders = () => {
    const { getToken } = useAuth();
    const { user } = useUser();
    const role = (user?.publicMetadata?.role as string) || 'Admin';

    if (role === 'Customer') {
        return <Navigate to="/dashboard" replace />;
    }

    const canEdit = ['Admin', 'Manager'].includes(role);

    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);

    // ... existing state ...

    // (Inside the JSX return - button section)
    /* 
       We will use a separate replace call for the button since it is far down.
       This call initializes the role logic at the top.
    */


    // Form State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [employees, setEmployees] = useState<Employee[]>([]);

    // Invoice State
    const [itemsToPrint, setItemsToPrint] = useState<Order | null>(null);

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        customerId: '',
        employeeId: '',
        totalPrice: '0',
        estimatedTime: ''
    });

    // Vehicle State
    const [selectedVehicleIndex, setSelectedVehicleIndex] = useState('');
    const [newVehicle, setNewVehicle] = useState({ year: '', make: '', model: '', tag: '' });

    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

    const fetchData = async () => {
        try {
            const token = await getToken();
            const headers = { Authorization: `Bearer ${token}` };

            const [ordersRes, clientsRes, employeesRes] = await Promise.all([
                fetch(`${apiUrl}/orders`, { headers }),
                fetch(`${apiUrl}/customers`, { headers }),
                fetch(`${apiUrl}/employees`, { headers })
            ]);

            if (ordersRes.ok) {
                const data = await ordersRes.json();
                setOrders(data.filter((o: Order) => o.status !== 'Pending'));
            }
            if (clientsRes.ok) {
                const clientData = await clientsRes.json();
                setCustomers(clientData);
                // Don't auto-set customer ID to avoid confusion
            }
            if (employeesRes.ok) {
                const empData = await employeesRes.json();
                const activeEmps = empData.filter((e: Employee) => e.active);
                setEmployees(empData);
                if (activeEmps.length > 0) setFormData(prev => ({ ...prev, employeeId: activeEmps[0]._id }));
            }

        } catch (error) {
            console.error("Error fetching data:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [getToken]);

    const handlePrintInvoice = (order: Order) => {
        setItemsToPrint(order);
        setTimeout(() => {
            window.print();
        }, 100);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const token = await getToken();

            // Handle New Vehicle Logic
            let vehicleData = undefined;

            if (selectedVehicleIndex === 'new') {
                // validate
                if (!newVehicle.year || !newVehicle.make || !newVehicle.model || !newVehicle.tag) {
                    toast.error("Please fill all vehicle fields");
                    setSubmitting(false);
                    return;
                }

                // Update Customer with new vehicle
                const customer = customers.find(c => c._id === formData.customerId);
                if (customer) {
                    const updatedVehicles = [...(customer.vehicles || []), newVehicle];

                    const updateRes = await fetch(`${apiUrl}/customers/${customer._id}`, {
                        method: 'PUT',
                        headers: {
                            'Content-Type': 'application/json',
                            Authorization: `Bearer ${token}`,
                        },
                        body: JSON.stringify({ vehicles: updatedVehicles })
                    });

                    if (!updateRes.ok) {
                        console.error('Failed to save vehicle to customer');
                    }
                }

                vehicleData = newVehicle;
            } else if (selectedVehicleIndex !== '') {
                const customer = customers.find(c => c._id === formData.customerId);
                if (customer && customer.vehicles) {
                    vehicleData = customer.vehicles[parseInt(selectedVehicleIndex)];
                }
            }

            // Construct payload matching backend expectation
            const payload = {
                title: formData.title,
                description: formData.description,
                customer: formData.customerId,
                employee: formData.employeeId,
                totalPrice: parseFloat(formData.totalPrice),
                status: 'Pending',
                dates: {
                    received: new Date(),
                    estimatedCompletion: formData.estimatedTime ? new Date(formData.estimatedTime) : undefined
                },
                vehicleSnapshot: vehicleData
            };

            const res = await fetch(`${apiUrl}/orders`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(payload),
            });

            if (res.ok) {
                toast.success("Order created successfully!");
                await fetchData();
                setIsModalOpen(false);
                setFormData(prev => ({
                    ...prev,
                    title: '',
                    description: '',
                    totalPrice: '0',
                    estimatedTime: ''
                }));
                setSelectedVehicleIndex('');
                setNewVehicle({ year: '', make: '', model: '', tag: '' });
            } else {
                toast.error('Failed to create order');
            }
        } catch (error) {
            console.error(error);
            toast.error('Error creating order');
        } finally {
            setSubmitting(false);
        }
    };

    const updateStatus = async (orderId: string, newStatus: string) => {
        try {
            const token = await getToken();
            const res = await fetch(`${apiUrl}/orders/${orderId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ status: newStatus })
            });
            if (res.ok) {
                toast.success(`Order marked as ${newStatus}`);
                fetchData(); // Refresh UI
            } else {
                toast.error("Failed to update status");
            }
        } catch (e) { console.error(e) }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Completed': return 'text-green-400 bg-green-500/10 border-green-500/20';
            case 'In Progress': return 'text-blue-400 bg-blue-500/10 border-blue-500/20';
            case 'Pending': return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20';
            default: return 'text-gray-400 bg-gray-500/10 border-gray-500/20';
        }
    };

    const activeEmployees = employees.filter(e => e.active && e.availability !== 'Busy');
    const statusOptions = ['Pending', 'In Progress', 'Completed', 'Cancelled', 'Scheduled']; // Added Scheduled

    return (
        <div className="space-y-6">
            {/* INVOICE PRINT TEMPLATE (Hidden from screen, visible on print) */}
            <div id="invoice-template" className="hidden print:block print:fixed print:inset-0 print:bg-white print:w-screen print:h-screen print:z-[9999] print:overflow-hidden">
                <style type="text/css" media="print">
                    {`
                        @page { size: auto; margin: 0mm; }
                        body { margin: 0; padding: 0; }
                    `}
                </style>
                {itemsToPrint && (
                    <div className="text-black font-sans p-10 h-full flex flex-col">
                        <div className="border-b-2 border-black pb-6 mb-8 flex justify-between items-start">
                            <div>
                                <div className="text-5xl font-bold uppercase tracking-widest mb-2 text-primary">Invoice</div>
                                <div className="text-sm font-medium text-gray-400">#{itemsToPrint._id.slice(-6).toUpperCase()}</div>
                            </div>
                            <div className="text-right">
                                <h2 className="text-2xl font-bold text-slate-800">Garage ONE</h2>
                                <p className="text-sm text-gray-600 mt-1">123 Mechanic Lane</p>
                                <p className="text-sm text-gray-600">Cityville, ST 12345</p>
                                <div className="mt-2 text-sm text-gray-600">
                                    <p>📞 (555) 123-4567</p>
                                    <p>✉️ support@garageone.com</p>
                                    <p>🌐 www.garageone.com</p>
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-between mb-10">
                            <div>
                                <h3 className="font-bold mb-2">Bill To:</h3>
                                <p>{itemsToPrint.customer?.firstName} {itemsToPrint.customer?.lastName}</p>
                                <p>{itemsToPrint.customer?.email}</p>
                                <p>{itemsToPrint.customer?.phone}</p>
                            </div>
                            <div className="text-right">
                                <h3 className="font-bold mb-2">Order Details:</h3>
                                <p>Order #: {itemsToPrint._id.slice(-6).toUpperCase()}</p>
                                <p>Date: {new Date().toLocaleDateString()}</p>
                                <p>Status: {itemsToPrint.status}</p>
                            </div>
                        </div>

                        <div className="mb-8">
                            <h3 className="font-bold text-lg mb-2 border-b border-gray-300 pb-1">Vehicle Information</h3>
                            <p>{itemsToPrint.vehicleSnapshot?.year} {itemsToPrint.vehicleSnapshot?.make} {itemsToPrint.vehicleSnapshot?.model}</p>
                        </div>

                        <div className="mb-10">
                            <h3 className="font-bold text-lg mb-4 border-b border-gray-300 pb-2">Service Description</h3>
                            <div className="bg-gray-50 p-4 rounded border border-gray-100">
                                <h4 className="font-semibold">{itemsToPrint.title}</h4>
                                <p className="text-gray-700 mt-1 whitespace-pre-wrap">{itemsToPrint.description}</p>
                            </div>
                        </div>

                        <div className="flex justify-end">
                            <div className="w-64">
                                <div className="flex justify-between py-2 border-b border-gray-300 font-bold text-xl">
                                    <span>Total</span>
                                    <span>${itemsToPrint.totalPrice.toFixed(2)}</span>
                                </div>
                            </div>
                        </div>

                        <div className="mt-20 pt-8 border-t border-gray-200 text-center text-sm text-gray-500">
                            Thank you for your business!
                        </div>
                    </div>
                )}
            </div>

            <div className="flex items-center justify-between print:hidden">
                <div>
                    <h1 className="text-3xl font-bold text-white">Orders</h1>
                    <p className="text-muted-foreground mt-1">Track service requests & assignments</p>
                </div>
                {canEdit && (
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-white px-5 py-2.5 rounded-xl font-medium transition-all shadow-lg shadow-primary/25"
                    >
                        <Plus className="w-5 h-5" />
                        New Order
                    </button>
                )}
            </div>

            <div className="grid gap-4 min-h-[200px] print:hidden">
                {loading ? (
                    <Loader />
                ) : orders.length === 0 ? (
                    <div className="text-center text-muted-foreground py-10 flex flex-col items-center">
                        <ShoppingCart className="w-12 h-12 mb-4 opacity-50" />
                        No orders found yet.
                    </div>
                ) : (
                    orders.map((order) => (
                        <div key={order._id} className="glass p-6 rounded-2xl flex flex-col md:flex-row items-center justify-between hover:bg-white/[0.07] transition-all group border-l-4 border-l-transparent hover:border-l-primary gap-4">
                            {/* Order Info */}
                            <div className="flex items-center gap-6 w-full md:w-auto">
                                <div className="h-12 w-12 rounded-xl bg-white/5 flex items-center justify-center text-muted-foreground group-hover:text-white transition-colors font-mono text-sm">
                                    #{order._id.slice(-4)}
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-white">{order.title}</h3>
                                    <p className="text-sm text-muted-foreground line-clamp-1 max-w-md">{order.description}</p>

                                    <div className="flex items-center gap-4 text-xs text-muted-foreground mt-2">
                                        <span className="flex items-center gap-1">
                                            <User className="w-3 h-3" />
                                            {order.customer ? `${order.customer.firstName} ${order.customer.lastName}` : 'Unknown Client'}
                                        </span>
                                        <span className="w-1 h-1 rounded-full bg-white/20"></span>
                                        <span className={`font-medium ${order.employee ? 'text-primary' : 'text-red-400'}`}>
                                            {order.employee ? `Assigned to: ${order.employee.firstName}` : 'Unassigned'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Actions & Status */}
                            <div className="flex items-center gap-8 w-full md:w-auto justify-between md:justify-end">
                                <div className="text-right">
                                    <div className="text-sm text-muted-foreground flex items-center gap-2 justify-end">
                                        <Calendar className="w-3 h-3" /> {new Date(order.dates.received).toLocaleDateString()}
                                    </div>
                                    <div className="font-semibold text-white mt-1">${order.totalPrice}</div>
                                </div>

                                <div className="flex items-center gap-3">
                                    <button
                                        onClick={() => handlePrintInvoice(order)}
                                        className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-muted-foreground hover:text-white transition-colors"
                                        title="Print Invoice"
                                    >
                                        <Printer className="w-4 h-4" />
                                    </button>

                                    <div className="relative group/status">
                                        <select
                                            value={order.status}
                                            onChange={(e) => updateStatus(order._id, e.target.value)}
                                            className={`appearance-none px-4 py-2 pr-8 rounded-lg text-sm font-medium border cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/50 relative z-10 bg-transparent ${getStatusColor(order.status)}`}
                                        >
                                            {statusOptions.map(option => (
                                                <option key={option} value={option} className="bg-slate-900 text-white">{option}</option>
                                            ))}
                                        </select>
                                        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none z-0">
                                            <Clock className="w-3 h-3 opacity-50" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )))}
            </div>

            {/* New Order Modal */}
            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Create New Order">
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* (Existing Form Fields...) */}
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-muted-foreground mb-1">Order Title</label>
                            <input
                                required
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                className="w-full px-4 py-2 bg-black/20 border border-white/10 rounded-lg text-white focus:outline-none focus:border-primary"
                                placeholder="e.g. Oil Change"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-muted-foreground mb-1">Description</label>
                            <textarea
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                className="w-full px-4 py-2 bg-black/20 border border-white/10 rounded-lg text-white focus:outline-none focus:border-primary h-20 resize-none"
                                placeholder="Details about the service request..."
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-muted-foreground mb-1">Customer</label>
                            <select
                                required
                                value={formData.customerId}
                                onChange={(e) => {
                                    setFormData({ ...formData, customerId: e.target.value });
                                    setSelectedVehicleIndex(''); // Reset vehicle selection on customer change
                                }}
                                className="w-full px-4 py-2 bg-black/20 border border-white/10 rounded-lg text-white focus:outline-none focus:border-primary appearance-none"
                            >
                                <option value="" disabled>Select Customer</option>
                                {customers.map(c => (
                                    <option key={c._id} value={c._id} className="bg-slate-800">{c.firstName} {c.lastName}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-muted-foreground mb-1">Active Employee</label>
                            <select
                                required
                                value={formData.employeeId}
                                onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                                className="w-full px-4 py-2 bg-black/20 border border-white/10 rounded-lg text-white focus:outline-none focus:border-primary appearance-none"
                            >
                                <option value="" disabled>Select Employee</option>
                                {activeEmployees.map(e => (
                                    <option key={e._id} value={e._id} className="bg-slate-800">{e.firstName} {e.lastName}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Vehicle Selection Section */}
                    {formData.customerId && (
                        <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                            <label className="block text-sm font-medium text-muted-foreground mb-2">Vehicle Release</label>
                            <select
                                value={selectedVehicleIndex}
                                onChange={(e) => setSelectedVehicleIndex(e.target.value)}
                                className="w-full px-4 py-2 bg-black/20 border border-white/10 rounded-lg text-white focus:outline-none focus:border-primary appearance-none mb-3"
                            >
                                <option value="" disabled>Select Vehicle</option>
                                {customers.find(c => c._id === formData.customerId)?.vehicles?.map((v, idx) => (
                                    <option key={idx} value={idx} className="bg-slate-800">
                                        {v.year} {v.make} {v.model} ({v.tag})
                                    </option>
                                ))}
                                <option value="new" className="bg-slate-800 text-blue-400 font-bold">+ Add New Vehicle</option>
                            </select>

                            {selectedVehicleIndex === 'new' && (
                                <div className="grid grid-cols-2 gap-3 mt-3 animate-in fade-in slide-in-from-top-2">
                                    <input
                                        placeholder="Year (e.g. 2020)"
                                        value={newVehicle.year}
                                        onChange={e => setNewVehicle({ ...newVehicle, year: e.target.value })}
                                        className="bg-black/20 border border-white/10 rounded px-3 py-2 text-white text-sm"
                                    />
                                    <input
                                        placeholder="Make (e.g. Toyota)"
                                        value={newVehicle.make}
                                        onChange={e => setNewVehicle({ ...newVehicle, make: e.target.value })}
                                        className="bg-black/20 border border-white/10 rounded px-3 py-2 text-white text-sm"
                                    />
                                    <input
                                        placeholder="Model (e.g. Camry)"
                                        value={newVehicle.model}
                                        onChange={e => setNewVehicle({ ...newVehicle, model: e.target.value })}
                                        className="bg-black/20 border border-white/10 rounded px-3 py-2 text-white text-sm"
                                    />
                                    <input
                                        placeholder="License Plate / Tag"
                                        value={newVehicle.tag}
                                        onChange={e => setNewVehicle({ ...newVehicle, tag: e.target.value })}
                                        className="bg-black/20 border border-white/10 rounded px-3 py-2 text-white text-sm"
                                    />
                                </div>
                            )}
                        </div>
                    )}

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-muted-foreground mb-1">Estimated Completion</label>
                            <input
                                type="datetime-local"
                                value={formData.estimatedTime}
                                onChange={(e) => setFormData({ ...formData, estimatedTime: e.target.value })}
                                className="w-full px-4 py-2 bg-black/20 border border-white/10 rounded-lg text-white focus:outline-none focus:border-primary [color-scheme:dark]"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-muted-foreground mb-1">Total Price</label>
                            <div className="relative">
                                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                <input
                                    required
                                    type="number"
                                    value={formData.totalPrice}
                                    onChange={(e) => setFormData({ ...formData, totalPrice: e.target.value })}
                                    className="w-full pl-9 pr-4 py-2 bg-black/20 border border-white/10 rounded-lg text-white focus:outline-none focus:border-primary"
                                    placeholder="0.00"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="pt-4 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={() => setIsModalOpen(false)}
                            className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-white transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={submitting || customers.length === 0}
                            className="px-6 py-2 bg-primary hover:bg-primary/90 text-white rounded-lg font-medium transition-all shadow-lg shadow-primary/25 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                            Create Order
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};
export default Orders;
