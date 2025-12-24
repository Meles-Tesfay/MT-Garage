import { useState, useEffect } from 'react';
import { Search, Plus, Filter, Phone, Mail, Car, Users, Loader2, Edit2, Trash2, History, X } from 'lucide-react';
import { useAuth, useUser } from '@clerk/clerk-react';
import { Loader } from '../components/Loader';
import { toast } from 'react-toastify';
import { Navigate } from 'react-router-dom';
import Modal from '../components/Modal';

interface Customer {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    status: 'Active' | 'Inactive';
    vehicles: Array<{
        make: string;
        model: string;
        year: number;
        color: string;
        tag: string;
        serial: string; // VIN
        mileage: number;
        type: string;
        status?: string;
    }>;
}

interface OrderHistoryItem {
    _id: string;
    title: string;
    totalPrice: number;
    updatedAt: string;
    vehicleSnapshot?: { year: number; make: string; model: string };
    employee?: { firstName: string };
}

const Customers = () => {
    const { getToken } = useAuth();
    const { user } = useUser();
    const role = (user?.publicMetadata?.role as string) || 'Admin';

    if (role === 'Customer') {
        return <Navigate to="/dashboard" replace />;
    }

    const [customers, setCustomers] = useState<Customer[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    // Form State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);

    // History State
    const [isHistoryOpen, setIsHistoryOpen] = useState(false);
    const [historyLoading, setHistoryLoading] = useState(false);
    const [historyData, setHistoryData] = useState<OrderHistoryItem[]>([]);
    const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        vehicles: [] as any[]
    });

    // role is already declared above for the redirect check
    const isAdmin = role === 'Admin';
    const canEdit = role === 'Admin' || role === 'Manager';

    const [vehicleData, setVehicleData] = useState({
        year: '',
        make: '',
        model: '',
        color: '',
        tag: '',
        serial: '',
        mileage: '',
        type: 'Sedan'
    });

    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

    const fetchCustomers = async () => {
        try {
            const token = await getToken();
            const res = await fetch(`${apiUrl}/customers`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (res.ok) {
                const data = await res.json();
                setCustomers(data);
            }
        } catch (error) {
            console.error("Error fetching customers:", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchHistory = async (customer: Customer) => {
        setSelectedCustomer(customer);
        setIsHistoryOpen(true);
        setHistoryLoading(true);
        try {
            const token = await getToken();
            const res = await fetch(`${apiUrl}/orders/history/${customer._id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setHistoryData(data);
            }
        } catch (error) {
            console.error(error);
            toast.error("Failed to load history");
        } finally {
            setHistoryLoading(false);
        }
    };

    useEffect(() => {
        fetchCustomers();
    }, [getToken]);

    const handleOpenCreate = () => {
        setEditingId(null);
        setFormData({ firstName: '', lastName: '', email: '', phone: '', vehicles: [] });
        setVehicleData({ year: '', make: '', model: '', color: '', tag: '', serial: '', mileage: '', type: 'Sedan' });
        setIsModalOpen(true);
    };

    const handleOpenEdit = (customer: Customer) => {
        setEditingId(customer._id);
        setFormData({
            firstName: customer.firstName,
            lastName: customer.lastName,
            email: customer.email,
            phone: customer.phone,
            vehicles: customer.vehicles
        });
        setIsModalOpen(true);
    };

    const handleDelete = async (id: string) => {
        if (!isAdmin) {
            toast.error("Only Admins can delete customers.");
            return;
        }
        if (!confirm("Are you sure you want to delete this customer? This cannot be undone.")) return;

        try {
            const token = await getToken();
            const res = await fetch(`${apiUrl}/customers/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` }
            });

            if (res.ok) {
                toast.success("Customer deleted");
                fetchCustomers();
            } else {
                toast.error("Failed to delete customer");
            }
        } catch (error) {
            console.error(error);
            toast.error("Error deleting customer");
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const token = await getToken();
            const url = editingId ? `${apiUrl}/customers/${editingId}` : `${apiUrl}/customers`;
            const method = editingId ? 'PUT' : 'POST';

            let payload: any = { ...formData };

            if (!editingId) {
                payload.vehicles = [{
                    year: parseInt(vehicleData.year),
                    make: vehicleData.make,
                    model: vehicleData.model,
                    color: vehicleData.color,
                    tag: vehicleData.tag || 'N/A',
                    serial: vehicleData.serial || 'N/A',
                    mileage: parseInt(vehicleData.mileage) || 0,
                    type: vehicleData.type
                }];
            }

            const res = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(payload),
            });

            if (res.ok) {
                toast.success(editingId ? 'Customer updated!' : 'Customer created!');
                await fetchCustomers();
                setIsModalOpen(false);
            } else {
                const err = await res.json();
                toast.error(err.message || 'Operation failed');
            }
        } catch (error: any) {
            console.error(error);
            toast.error(error.message || 'Error occurred');
        } finally {
            setSubmitting(false);
        }
    };

    // Filter Customers
    const filteredCustomers = customers.filter(c =>
        c.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.phone.includes(searchTerm)
    );

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white">Customers</h1>
                    <p className="text-muted-foreground mt-1">Manage your client base</p>
                </div>
                {canEdit && (
                    <button
                        onClick={handleOpenCreate}
                        className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-white px-5 py-2.5 rounded-xl font-medium transition-all shadow-lg shadow-primary/25"
                    >
                        <Plus className="w-5 h-5" />
                        Add Customer
                    </button>
                )}
            </div>

            {/* Search & Filter Bar */}
            <div className="flex gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <input
                        type="text"
                        placeholder="Search customers..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 transition-colors"
                    />
                </div>
                <button className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white hover:bg-white/10 transition-colors">
                    <Filter className="w-5 h-5" />
                </button>
            </div>

            {/* Data Table */}
            <div className="glass rounded-2xl overflow-hidden min-h-[400px]">
                {loading ? (
                    <div className="flex items-center justify-center h-64">
                        <Loader />
                    </div>
                ) : filteredCustomers.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
                        <Users className="w-12 h-12 mb-4 opacity-50" />
                        <p>{searchTerm ? 'No matching customers found.' : 'No customers found.'}</p>
                        {!searchTerm && <p className="text-sm">Click "Add Customer" to create one!</p>}
                    </div>
                ) : (
                    <table className="w-full text-left">
                        <thead className="bg-white/5 text-muted-foreground text-sm uppercase tracking-wider">
                            <tr>
                                <th className="px-6 py-4 font-medium">Customer</th>
                                <th className="px-6 py-4 font-medium">Contact</th>
                                <th className="px-6 py-4 font-medium">Status</th>
                                <th className="px-6 py-4 font-medium">Vehicles</th>
                                <th className="px-6 py-4 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10">
                            {filteredCustomers.map((customer) => (
                                <tr key={customer._id} className="hover:bg-white/5 transition-colors group">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary to-accent flex items-center justify-center text-white font-bold text-lg">
                                                {customer.firstName[0]}
                                            </div>
                                            <div>
                                                <div className="font-medium text-white">{customer.firstName} {customer.lastName}</div>
                                                <div className="text-sm text-muted-foreground">ID: #{customer._id.slice(-6)}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="space-y-1 text-sm text-muted-foreground">
                                            <div className="flex items-center gap-2">
                                                <Mail className="w-4 h-4" /> {customer.email}
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Phone className="w-4 h-4" /> {customer.phone}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${customer.status === 'Active'
                                            ? 'bg-green-500/10 text-green-400 border-green-500/20'
                                            : 'bg-red-500/10 text-red-400 border-red-500/20'
                                            }`}>
                                            {customer.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex flex-wrap gap-2">
                                            {customer.vehicles.length > 0 ? customer.vehicles.map((v, i) => (
                                                <span key={i} className="flex items-center gap-1 text-xs bg-white/5 px-2 py-1 rounded-lg text-muted-foreground" title={`VIN: ${v.serial || 'N/A'}`}>
                                                    <Car className="w-3 h-3" />
                                                    {v.year} {v.make} {v.model}
                                                </span>
                                            )) : (
                                                <span className="text-sm text-muted-foreground italic">No vehicles</span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <button
                                                onClick={() => fetchHistory(customer)}
                                                className="p-2 hover:bg-white/10 rounded-lg transition-colors text-muted-foreground hover:text-blue-400"
                                                title="Service History"
                                            >
                                                <History className="w-4 h-4" />
                                            </button>
                                            {canEdit && (
                                                <button
                                                    onClick={() => handleOpenEdit(customer)}
                                                    className="p-2 hover:bg-white/10 rounded-lg transition-colors text-muted-foreground hover:text-white"
                                                    title="Edit Customer"
                                                >
                                                    <Edit2 className="w-4 h-4" />
                                                </button>
                                            )}
                                            {isAdmin && (
                                                <button
                                                    onClick={() => handleDelete(customer._id)}
                                                    className="p-2 hover:bg-red-500/10 rounded-lg transition-colors text-muted-foreground hover:text-red-400"
                                                    title="Delete Customer"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Add/Edit Customer Modal */}
            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingId ? "Edit Customer" : "Add New Customer"}>
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* (Existing Form Fields...) */}
                    <div className="space-y-4">
                        <h3 className="text-white font-medium border-b border-white/10 pb-2">Personal Information</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-muted-foreground mb-1">First Name</label>
                                <input
                                    required
                                    value={formData.firstName}
                                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                                    className="w-full px-4 py-2 bg-black/20 border border-white/10 rounded-lg text-white focus:outline-none focus:border-primary"
                                    placeholder="John"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-muted-foreground mb-1">Last Name</label>
                                <input
                                    required
                                    value={formData.lastName}
                                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                                    className="w-full px-4 py-2 bg-black/20 border border-white/10 rounded-lg text-white focus:outline-none focus:border-primary"
                                    placeholder="Doe"
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-muted-foreground mb-1">Email</label>
                                <input
                                    required
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    className="w-full px-4 py-2 bg-black/20 border border-white/10 rounded-lg text-white focus:outline-none focus:border-primary"
                                    placeholder="john@example.com"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-muted-foreground mb-1">Phone</label>
                                <input
                                    required
                                    type="tel"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    className="w-full px-4 py-2 bg-black/20 border border-white/10 rounded-lg text-white focus:outline-none focus:border-primary"
                                    placeholder="(555) 123-4567"
                                />
                            </div>
                        </div>
                    </div>

                    {!editingId && (
                        <div className="space-y-4">
                            <h3 className="text-white font-medium border-b border-white/10 pb-2">Vehicle Details</h3>
                            <div className="grid grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-muted-foreground mb-1">Year</label>
                                    <input
                                        required
                                        type="number"
                                        value={vehicleData.year}
                                        onChange={(e) => setVehicleData({ ...vehicleData, year: e.target.value })}
                                        className="w-full px-4 py-2 bg-black/20 border border-white/10 rounded-lg text-white focus:outline-none focus:border-primary"
                                        placeholder="2024"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-muted-foreground mb-1">Make</label>
                                    <input
                                        required
                                        value={vehicleData.make}
                                        onChange={(e) => setVehicleData({ ...vehicleData, make: e.target.value })}
                                        className="w-full px-4 py-2 bg-black/20 border border-white/10 rounded-lg text-white focus:outline-none focus:border-primary"
                                        placeholder="Toyota"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-muted-foreground mb-1">Model</label>
                                    <input
                                        required
                                        value={vehicleData.model}
                                        onChange={(e) => setVehicleData({ ...vehicleData, model: e.target.value })}
                                        className="w-full px-4 py-2 bg-black/20 border border-white/10 rounded-lg text-white focus:outline-none focus:border-primary"
                                        placeholder="Camry"
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-muted-foreground mb-1">Type</label>
                                    <select
                                        className="w-full px-4 py-2 bg-black/20 border border-white/10 rounded-lg text-white focus:outline-none focus:border-primary appearance-none"
                                        value={vehicleData.type}
                                        onChange={(e) => setVehicleData({ ...vehicleData, type: e.target.value })}
                                    >
                                        <option value="Sedan" className="bg-slate-800">Sedan</option>
                                        <option value="SUV" className="bg-slate-800">SUV</option>
                                        <option value="Truck" className="bg-slate-800">Truck</option>
                                        <option value="Van" className="bg-slate-800">Van</option>
                                        <option value="Coupe" className="bg-slate-800">Coupe</option>
                                        <option value="Other" className="bg-slate-800">Other</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-muted-foreground mb-1">Color</label>
                                    <input
                                        required
                                        value={vehicleData.color}
                                        onChange={(e) => setVehicleData({ ...vehicleData, color: e.target.value })}
                                        className="w-full px-4 py-2 bg-black/20 border border-white/10 rounded-lg text-white focus:outline-none focus:border-primary"
                                        placeholder="Silver"
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-muted-foreground mb-1">Mileage</label>
                                    <input
                                        type="number"
                                        value={vehicleData.mileage}
                                        onChange={(e) => setVehicleData({ ...vehicleData, mileage: e.target.value })}
                                        className="w-full px-4 py-2 bg-black/20 border border-white/10 rounded-lg text-white focus:outline-none focus:border-primary"
                                        placeholder="45000"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-muted-foreground mb-1">License Tag</label>
                                    <input
                                        value={vehicleData.tag}
                                        onChange={(e) => setVehicleData({ ...vehicleData, tag: e.target.value })}
                                        className="w-full px-4 py-2 bg-black/20 border border-white/10 rounded-lg text-white focus:outline-none focus:border-primary"
                                        placeholder="ABC-1234"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-muted-foreground mb-1">VIN / Serial</label>
                                    <input
                                        value={vehicleData.serial}
                                        onChange={(e) => setVehicleData({ ...vehicleData, serial: e.target.value })}
                                        className="w-full px-4 py-2 bg-black/20 border border-white/10 rounded-lg text-white focus:outline-none focus:border-primary"
                                        placeholder="VIN123456789"
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {editingId && formData.vehicles && (
                        <div className="space-y-3">
                            <h3 className="text-white font-medium border-b border-white/10 pb-2">Vehicle Status</h3>
                            {formData.vehicles.map((v: any, idx: number) => (
                                <div key={idx} className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/10">
                                    <div>
                                        <div className="font-bold text-white">{v.year} {v.make} {v.model}</div>
                                        <div className="text-xs text-muted-foreground">VIN: {v.serial || 'N/A'}</div>
                                    </div>
                                    <select
                                        className={`bg-black/40 border border-white/10 rounded px-3 py-1 text-xs font-bold focus:outline-none ${v.status === 'Operational' ? 'text-green-400' :
                                            v.status === 'Use Caution' ? 'text-yellow-400' :
                                                v.status === 'In Shop' ? 'text-blue-400' : 'text-red-400'
                                            }`}
                                        value={v.status || 'Operational'}
                                        onChange={(e) => {
                                            const newVehicles = [...formData.vehicles];
                                            newVehicles[idx] = { ...newVehicles[idx], status: e.target.value };
                                            setFormData({ ...formData, vehicles: newVehicles });
                                        }}
                                    >
                                        <option value="Operational">Operational</option>
                                        <option value="Use Caution">Caution</option>
                                        <option value="In Shop">In Shop</option>
                                        <option value="Critical">Critical</option>
                                    </select>
                                </div>
                            ))}
                        </div>
                    )}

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
                            disabled={submitting}
                            className="px-6 py-2 bg-primary hover:bg-primary/90 text-white rounded-lg font-medium transition-all shadow-lg shadow-primary/25 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                            {editingId ? "Save Changes" : "Create Customer"}
                        </button>
                    </div>
                </form>
            </Modal>

            {/* History Modal */}
            {/* Custom Modal Implementation for History (Wider) */}
            {isHistoryOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-3xl max-h-[80vh] flex flex-col shadow-2xl animate-in zoom-in-95 duration-200">
                        <div className="p-6 border-b border-white/10 flex items-center justify-between">
                            <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                <History className="w-5 h-5 text-primary" />
                                Service History: {selectedCustomer?.firstName} {selectedCustomer?.lastName}
                            </h2>
                            <button onClick={() => setIsHistoryOpen(false)} className="text-muted-foreground hover:text-white">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-6 overflow-y-auto flex-1">
                            {historyLoading ? (
                                <div className="flex justify-center py-10 text-muted-foreground">
                                    <Loader2 className="w-6 h-6 animate-spin mr-2" /> Loading records...
                                </div>
                            ) : historyData.length === 0 ? (
                                <div className="text-center py-10 text-muted-foreground">
                                    No completed service history found.
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {historyData.map((order) => (
                                        <div key={order._id} className="bg-white/5 border border-white/5 rounded-xl p-4 flex justify-between items-center hover:border-white/10 transition-colors">
                                            <div>
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className="font-semibold text-white text-lg">{order.title}</span>
                                                    <span className="text-xs bg-green-500/10 text-green-400 px-2 py-0.5 rounded-full border border-green-500/20">Completed</span>
                                                </div>
                                                <div className="text-sm text-muted-foreground">
                                                    {new Date(order.updatedAt).toLocaleDateString()} • {order.vehicleSnapshot?.year} {order.vehicleSnapshot?.make} {order.vehicleSnapshot?.model}
                                                </div>
                                                {order.employee && (
                                                    <div className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                                                        <Users className="w-3 h-3" /> Mechanic: {order.employee.firstName}
                                                    </div>
                                                )}
                                            </div>
                                            <div className="text-right">
                                                <div className="text-xl font-bold text-white">${order.totalPrice.toFixed(2)}</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
export default Customers;
