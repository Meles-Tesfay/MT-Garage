import { useState, useEffect } from 'react';
import { Loader } from '../components/Loader';
import { useAuth } from '../contexts/AuthContext';
import { Navigate } from 'react-router-dom';
import { Search, Car, AlertTriangle, CheckCircle2, XCircle, Info, Save } from 'lucide-react';
import { toast } from 'react-toastify';
import { getUserRole, isStaff } from '../utils/roles';

interface Vehicle {
    _id?: string;
    year: number;
    make: string;
    model: string;
    type: string;
    mileage: number;
    tag: string;
    serial?: string;
    color?: string;
    status: 'Operational' | 'Use Caution' | 'In Shop' | 'Critical';
    statusDescription?: string;
}

interface Customer {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    vehicles: Vehicle[];
}

const VehicleStatusManager = () => {
    const { token, user } = useAuth();
    
    const role = getUserRole(user?.role);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
    const [selectedVehicleIndex, setSelectedVehicleIndex] = useState<number | null>(null);

    // Edit State
    const [editStatus, setEditStatus] = useState<string>('Operational');
    const [editDescription, setEditDescription] = useState<string>('');
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetchCustomers();
    }, []);

    const fetchCustomers = async () => {
        try {
            const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/customers`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            setCustomers(data);
        } catch (error) {
            console.error("Failed to fetch customers", error);
            toast.error("Failed to load customers.");
        } finally {
            setLoading(false);
        }
    };

    const handleSelectVehicle = (customer: Customer, vehicleIdx: number) => {
        setSelectedCustomer(customer);
        setSelectedVehicleIndex(vehicleIdx);
        setEditStatus(customer.vehicles[vehicleIdx].status || 'Operational');
        setEditDescription(customer.vehicles[vehicleIdx].statusDescription || 'No detailed status available.');
    };

    const handleSaveStatus = async () => {
        if (!selectedCustomer || selectedVehicleIndex === null) return;

        setSaving(true);
        try {
            const updatedVehicles = [...selectedCustomer.vehicles];
            updatedVehicles[selectedVehicleIndex] = {
                ...updatedVehicles[selectedVehicleIndex],
                status: editStatus as any,
                statusDescription: editDescription
            };

            const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/customers/${selectedCustomer._id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ ...selectedCustomer, vehicles: updatedVehicles })
            });

            if (!res.ok) throw new Error("Failed to update");

            const updatedCustomer = await res.json();

            // Update local state
            setCustomers(customers.map(c => c._id === updatedCustomer._id ? updatedCustomer : c));
            setSelectedCustomer(updatedCustomer);
            toast.success("Vehicle status updated!");
        } catch (error) {
            console.error(error);
            toast.error("Failed to update status.");
        } finally {
            setSaving(false);
        }
    };

    const filteredCustomers = customers.filter(c =>
        c.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.vehicles.some(v => v.make.toLowerCase().includes(searchTerm.toLowerCase()) || v.tag.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Operational': return 'text-green-400 border-green-400/20 bg-green-400/10';
            case 'Use Caution': return 'text-yellow-400 border-yellow-400/20 bg-yellow-400/10';
            case 'In Shop': return 'text-blue-400 border-blue-400/20 bg-blue-400/10';
            case 'Critical': return 'text-red-400 border-red-400/20 bg-red-400/10';
            default: return 'text-gray-400 border-gray-400/20 bg-gray-400/10';
        }
    };

    if (!isStaff(role)) {
        return <Navigate to="/dashboard" replace />;
    }

    return (
        <div className="p-8 space-y-8 animate-fade-in-up h-[calc(100vh-2rem)] flex flex-col">
            <header className="flex justify-between items-end shrink-0">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
                        <Info className="w-8 h-8 text-primary" />
                        Vehicle Status Manager
                    </h1>
                    <p className="text-muted-foreground">Update detailed status messages for customer vehicles.</p>
                </div>
            </header>

            <div className="flex-1 grid grid-cols-12 gap-8 min-h-0">
                {/* List Panel */}
                <div className="col-span-4 glass rounded-2xl border border-white/10 flex flex-col overflow-hidden">
                    <div className="p-4 border-b border-white/10">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <input
                                type="text"
                                placeholder="Search customers or vehicles..."
                                className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-sm text-white focus:outline-none focus:border-primary/50 transition-colors"
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-2 space-y-2">
                        {loading ? (
                            <Loader />
                        ) : filteredCustomers.map(customer => (
                            <div key={customer._id} className="space-y-1">
                                <div className="px-3 py-2 text-xs font-bold text-muted-foreground bg-white/5 rounded uppercase tracking-wider sticky top-0 backdrop-blur-md">
                                    {customer.firstName} {customer.lastName}
                                </div>
                                {customer.vehicles.map((vehicle, vIdx) => (
                                    <button
                                        key={vIdx}
                                        onClick={() => handleSelectVehicle(customer, vIdx)}
                                        className={`w-full text-left p-3 rounded-xl transition-all border ${selectedCustomer?._id === customer._id && selectedVehicleIndex === vIdx
                                            ? 'bg-primary/20 border-primary/50 shadow-[0_0_15px_rgba(var(--primary),0.3)]'
                                            : 'bg-white/5 border-transparent hover:bg-white/10'
                                            }`}
                                    >
                                        <div className="flex justify-between items-start mb-1">
                                            <span className="font-bold text-white text-sm">{vehicle.year} {vehicle.make} {vehicle.model}</span>
                                            <span className={`text-[10px] px-1.5 py-0.5 rounded border ${getStatusColor(vehicle.status)}`}>
                                                {vehicle.status}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                            <span className="font-mono bg-black/20 px-1 rounded">{vehicle.tag}</span>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Edit Panel */}
                <div className="col-span-8 glass rounded-2xl border border-white/10 p-8 flex flex-col relative overflow-y-auto">
                    {!selectedCustomer || selectedVehicleIndex === null ? (
                        <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground opacity-50">
                            <Car className="w-24 h-24 mb-4" />
                            <p className="text-xl font-medium">Select a vehicle to manage status</p>
                        </div>
                    ) : (
                        <div className="flex-1 flex flex-col max-w-2xl mx-auto w-full z-10">
                            <div className="mb-8 pb-8 border-b border-white/10">
                                <h2 className="text-2xl font-bold text-white mb-2">
                                    {selectedCustomer.vehicles[selectedVehicleIndex].year} {selectedCustomer.vehicles[selectedVehicleIndex].make} {selectedCustomer.vehicles[selectedVehicleIndex].model}
                                </h2>
                                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                    <span className="flex items-center gap-1"><Car className="w-4 h-4" /> {selectedCustomer.firstName} {selectedCustomer.lastName}</span>
                                    <span className="w-1 h-1 bg-white/20 rounded-full" />
                                    <span className="font-mono">{selectedCustomer.vehicles[selectedVehicleIndex].tag}</span>
                                </div>
                            </div>

                            <div className="space-y-6">
                                <div>
                                    <label className="block text-sm font-medium text-muted-foreground mb-3">Current Status</label>
                                    <div className="grid grid-cols-4 gap-3">
                                        {['Operational', 'Use Caution', 'In Shop', 'Critical'].map((status) => (
                                            <button
                                                key={status}
                                                onClick={() => setEditStatus(status)}
                                                className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all ${editStatus === status
                                                    ? `${getStatusColor(status)} shadow-lg`
                                                    : 'border-white/10 text-muted-foreground hover:bg-white/5'
                                                    }`}
                                            >
                                                {status === 'Operational' && <CheckCircle2 className="w-6 h-6" />}
                                                {status === 'Use Caution' && <AlertTriangle className="w-6 h-6" />}
                                                {status === 'In Shop' && <Info className="w-6 h-6" />}
                                                {status === 'Critical' && <XCircle className="w-6 h-6" />}
                                                <span className="text-xs font-bold">{status}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-muted-foreground mb-2">Detailed Status Report</label>
                                    <p className="text-xs text-muted-foreground mb-2">This message will be visible to the customer on their dashboard.</p>
                                    <textarea
                                        className="w-full h-40 bg-black/20 border border-white/10 rounded-xl p-4 text-white resize-none focus:outline-none focus:border-primary/50"
                                        placeholder="e.g. Engine replacement in progress. Parts ordered, expected arrival in 2 days..."
                                        value={editDescription}
                                        onChange={e => setEditDescription(e.target.value)}
                                    />
                                </div>

                                <div className="pt-4 flex justify-end">
                                    <button
                                        onClick={handleSaveStatus}
                                        disabled={saving}
                                        className="px-8 py-3 bg-primary hover:bg-primary/90 text-white font-bold rounded-xl transition-all shadow-lg shadow-primary/20 flex items-center gap-2 disabled:opacity-50"
                                    >
                                        {saving ? 'Saving...' : 'Update Status'}
                                        <Save className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Background Decoration */}
                    <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl pointer-events-none translate-x-1/2 -translate-y-1/2" />
                </div>
            </div>
        </div>
    );
};

export default VehicleStatusManager;
