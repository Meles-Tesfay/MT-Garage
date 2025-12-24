import { useState, useEffect } from 'react';
import { useAuth, useUser } from '@clerk/clerk-react';
import { toast } from 'react-toastify';
import { Car, Wrench, ChevronRight, PenTool } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const SERVICE_TYPES = [
    'General Maintenance',
    'Oil Change',
    'Brakes & Rotors',
    'Tire Service',
    'Engine Diagnostics',
    'Electrical System',
    'Performance Tuning',
    'Detailing',
    'Suspension Repair',
    'Transmission Service',
    'AC/Heating',
    'Other'
];

const VEHICLE_TYPES = [
    'Sedan',
    'SUV',
    'Truck',
    'Coupe',
    'Convertible',
    'Van',
    'Motorcycle',
    'Hatchback',
    'Wagon',
    'Other'
];

const RequestService = () => {
    const { getToken } = useAuth();
    // const { user } = useUser();
    const navigate = useNavigate();
    const [submitting, setSubmitting] = useState(false);

    // Auto-fetch Customer ID and Vehicles
    const [customerId, setCustomerId] = useState<string | null>(null);
    const [myVehicles, setMyVehicles] = useState<any[]>([]);
    const [selectedVehicleId, setSelectedVehicleId] = useState<string>('new');

    useEffect(() => {
        const fetchMyData = async () => {
            try {
                const token = await getToken();
                const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/dashboard/stats`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                const data = await res.json();
                if (data.customerId) setCustomerId(data.customerId);
                if (data.myVehicles) setMyVehicles(data.myVehicles);
            } catch (err) {
                console.error("Error fetching customer data", err);
            }
        };
        fetchMyData();
    }, [getToken]);

    const handleVehicleSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const vId = e.target.value;
        setSelectedVehicleId(vId);

        if (vId === 'new') {
            setFormData({
                ...formData,
                vehicleYear: new Date().getFullYear(),
                vehicleMake: '',
                vehicleModel: '',
                vehicleType: 'Sedan',
                customVehicleType: '',
                vehicleColor: '',
                vehicleTag: '',
                vehicleVin: '',
                vehicleMileage: ''
            });
        } else {
            const vehicle = myVehicles[parseInt(vId)];
            if (vehicle) {
                setFormData({
                    ...formData,
                    vehicleYear: vehicle.year,
                    vehicleMake: vehicle.make,
                    vehicleModel: vehicle.model,
                    vehicleType: vehicle.type || 'Sedan',
                    customVehicleType: '', // fast reset
                    vehicleColor: vehicle.color || '',
                    vehicleTag: vehicle.tag || '',
                    vehicleVin: vehicle.vin || '',
                    vehicleMileage: vehicle.mileage || ''
                });
            }
        }
    };

    const [formData, setFormData] = useState({
        title: 'Service Request',
        serviceType: 'General Maintenance',
        customServiceType: '',
        description: '',
        preferredDate: '',
        vehicleMake: '',
        vehicleModel: '',
        vehicleYear: new Date().getFullYear(),
        vehicleType: 'Sedan',
        customVehicleType: '',
        vehicleColor: '',
        vehicleTag: '',
        vehicleVin: '',
        vehicleMileage: ''
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!customerId) {
            toast.error("Could not verify your identity. Please refresh.");
            return;
        }

        setSubmitting(true);
        try {
            const token = await getToken();

            // Resolve final values
            const finalServiceType = formData.serviceType === 'Other' ? formData.customServiceType : formData.serviceType;
            const finalVehicleType = formData.vehicleType === 'Other' ? formData.customVehicleType : formData.vehicleType;

            const payload = {
                title: `${finalServiceType} Request`,
                description: formData.description,
                customer: customerId,
                status: 'Pending',
                dates: {
                    received: new Date(),
                    estimatedCompletion: formData.preferredDate ? new Date(formData.preferredDate) : undefined
                },
                vehicleSnapshot: {
                    year: formData.vehicleYear,
                    make: formData.vehicleMake,
                    model: formData.vehicleModel,
                    type: finalVehicleType,
                    color: formData.vehicleColor,
                    tag: formData.vehicleTag,
                    vin: formData.vehicleVin,
                    mileage: formData.vehicleMileage
                }
            };

            const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/orders`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            if (!res.ok) throw new Error("Failed to submit");

            toast.success("Request Submitted!");
            navigate('/dashboard');
        } catch (error) {
            toast.error("Error submitting request.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="p-8 space-y-8 animate-fade-in-up pb-24">
            <header>
                <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
                    <PenTool className="w-8 h-8 text-primary" />
                    Request Service
                </h1>
                <p className="text-muted-foreground">Submit a detailed service ticket for your vehicle.</p>
            </header>

            <form onSubmit={handleSubmit} className="max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Service Details */}
                <div className="space-y-6">
                    <div className="glass p-6 rounded-2xl border border-white/10">
                        <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                            <Wrench className="w-5 h-5 text-accent" />
                            Service Information
                        </h2>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-muted-foreground mb-1">Service Type</label>
                                <select
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                                    value={formData.serviceType}
                                    onChange={e => setFormData({ ...formData, serviceType: e.target.value })}
                                >
                                    {SERVICE_TYPES.map(type => (
                                        <option key={type} value={type} className="bg-slate-800">{type}</option>
                                    ))}
                                </select>
                            </div>

                            {formData.serviceType === 'Other' && (
                                <div className="animate-in fade-in slide-in-from-top-2">
                                    <label className="block text-sm font-medium text-muted-foreground mb-1">Specify Service</label>
                                    <input
                                        required
                                        type="text"
                                        placeholder="e.g. Custom Paint Job"
                                        className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                                        value={formData.customServiceType}
                                        onChange={e => setFormData({ ...formData, customServiceType: e.target.value })}
                                    />
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-medium text-muted-foreground mb-1">Description of Issue</label>
                                <textarea
                                    required
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary h-32 resize-none"
                                    placeholder="Please describe what you are experiencing..."
                                    value={formData.description}
                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-muted-foreground mb-1">Preferred Date</label>
                                <input
                                    type="date"
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                                    value={formData.preferredDate}
                                    onChange={e => setFormData({ ...formData, preferredDate: e.target.value })}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Vehicle Details */}
                <div className="space-y-6">
                    <div className="glass p-6 rounded-2xl border border-white/10">
                        <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                            <Car className="w-5 h-5 text-purple-400" />
                            Vehicle Information
                        </h2>

                        {/* Vehicle Selection Dropdown */}
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-muted-foreground mb-1">Select from your garage</label>
                            <select
                                className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                                value={selectedVehicleId}
                                onChange={handleVehicleSelect}
                            >
                                <option value="new" className="bg-slate-800">Enter New Vehicle</option>
                                {myVehicles.map((v, idx) => (
                                    <option key={idx} value={idx} className="bg-slate-800">
                                        {v.year} {v.make} {v.model} ({v.tag})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-muted-foreground mb-1">Year</label>
                                <input
                                    type="number"
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                                    value={formData.vehicleYear}
                                    onChange={e => setFormData({ ...formData, vehicleYear: parseInt(e.target.value) })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-muted-foreground mb-1">Make</label>
                                <input
                                    type="text"
                                    placeholder="e.g. BMW"
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                                    value={formData.vehicleMake}
                                    onChange={e => setFormData({ ...formData, vehicleMake: e.target.value })}
                                />
                            </div>
                            <div className="col-span-2">
                                <label className="block text-sm font-medium text-muted-foreground mb-1">Model</label>
                                <input
                                    type="text"
                                    placeholder="e.g. M3 Competition"
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                                    value={formData.vehicleModel}
                                    onChange={e => setFormData({ ...formData, vehicleModel: e.target.value })}
                                />
                            </div>
                            <div className="col-span-1">
                                <label className="block text-sm font-medium text-muted-foreground mb-1">Color</label>
                                <input
                                    type="text"
                                    placeholder="e.g. Black"
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                                    value={formData.vehicleColor}
                                    onChange={e => setFormData({ ...formData, vehicleColor: e.target.value })}
                                />
                            </div>
                            <div className="col-span-1">
                                <label className="block text-sm font-medium text-muted-foreground mb-1">Type</label>
                                <select
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                                    value={formData.vehicleType}
                                    onChange={e => setFormData({ ...formData, vehicleType: e.target.value })}
                                >
                                    {VEHICLE_TYPES.map(type => (
                                        <option key={type} value={type} className="bg-slate-800">{type}</option>
                                    ))}
                                </select>
                            </div>

                            {formData.vehicleType === 'Other' && (
                                <div className="col-span-2 animate-in fade-in slide-in-from-top-2">
                                    <label className="block text-sm font-medium text-muted-foreground mb-1">Specify Type</label>
                                    <input
                                        required
                                        type="text"
                                        placeholder="e.g. Spaceship"
                                        className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                                        value={formData.customVehicleType}
                                        onChange={e => setFormData({ ...formData, customVehicleType: e.target.value })}
                                    />
                                </div>
                            )}

                            <div className="col-span-1">
                                <label className="block text-sm font-medium text-muted-foreground mb-1">License Plate</label>
                                <input
                                    type="text"
                                    placeholder="ABC-1234"
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                                    value={formData.vehicleTag}
                                    onChange={e => setFormData({ ...formData, vehicleTag: e.target.value })}
                                />
                            </div>
                            <div className="col-span-1">
                                <label className="block text-sm font-medium text-muted-foreground mb-1">Current Mileage</label>
                                <input
                                    type="number"
                                    placeholder="12000"
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                                    value={formData.vehicleMileage}
                                    onChange={e => setFormData({ ...formData, vehicleMileage: e.target.value })}
                                />
                            </div>
                            <div className="col-span-2">
                                <label className="block text-sm font-medium text-muted-foreground mb-1">VIN (Optional)</label>
                                <input
                                    type="text"
                                    placeholder="Vehicle Identification Number"
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                                    value={formData.vehicleVin}
                                    onChange={e => setFormData({ ...formData, vehicleVin: e.target.value })}
                                />
                            </div>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full py-4 bg-primary hover:bg-primary/90 text-white font-bold rounded-xl transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                        {submitting ? 'Submitting...' : 'Submit Service Request'}
                        {!submitting && <ChevronRight className="w-5 h-5" />}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default RequestService;
