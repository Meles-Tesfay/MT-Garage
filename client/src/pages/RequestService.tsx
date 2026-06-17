import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-toastify';
import { Car, Wrench, ChevronRight, PenTool } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const SERVICE_TYPES = [
    'General Maintenance', 'Oil Change', 'Brakes & Rotors', 'Tire Service',
    'Engine Diagnostics', 'Electrical System', 'Performance Tuning', 'Detailing',
    'Suspension Repair', 'Transmission Service', 'AC/Heating', 'Other'
];

const VEHICLE_TYPES = [
    'Sedan', 'SUV', 'Truck', 'Coupe', 'Convertible',
    'Van', 'Motorcycle', 'Hatchback', 'Wagon', 'Other'
];

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const RequestService = () => {
    const { token, user } = useAuth();
    
    const navigate = useNavigate();
    const [submitting, setSubmitting] = useState(false);

    const [formData, setFormData] = useState({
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
        if (!user) { toast.error('You must be logged in.'); return; }

        setSubmitting(true);
        try {
            if (user.role && user.role !== 'Customer') {
                toast.info('Service requests are for customers. As staff, use the admin panel.');
                setSubmitting(false);
                return;
            }

            const customerId = user._id;
            if (!customerId) { toast.error('Could not find your account. Please try again.'); setSubmitting(false); return; }

            // Step 2: Create the order
            const finalServiceType = formData.serviceType === 'Other' ? formData.customServiceType : formData.serviceType;
            const finalVehicleType = formData.vehicleType === 'Other' ? formData.customVehicleType : formData.vehicleType;

            const orderRes = await fetch(`${API}/orders`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({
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
                })
            });

            if (!orderRes.ok) {
                const err = await orderRes.json();
                throw new Error(err.message || 'Failed to submit');
            }

            toast.success('Service request submitted!');
            navigate('/dashboard');
        } catch (error: any) {
            toast.error(error.message || 'Error submitting request.');
        } finally {
            setSubmitting(false);
        }
    };

    const set = (key: string, val: any) => setFormData(prev => ({ ...prev, [key]: val }));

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
                <div className="glass p-6 rounded-2xl border border-white/10 space-y-4">
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                        <Wrench className="w-5 h-5 text-accent" /> Service Information
                    </h2>
                    <div>
                        <label className="block text-sm font-medium text-muted-foreground mb-1">Service Type</label>
                        <select className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                            value={formData.serviceType} onChange={e => set('serviceType', e.target.value)}>
                            {SERVICE_TYPES.map(t => <option key={t} value={t} className="bg-slate-800">{t}</option>)}
                        </select>
                    </div>
                    {formData.serviceType === 'Other' && (
                        <div>
                            <label className="block text-sm font-medium text-muted-foreground mb-1">Specify Service</label>
                            <input required type="text" placeholder="e.g. Custom Paint Job"
                                className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                                value={formData.customServiceType} onChange={e => set('customServiceType', e.target.value)} />
                        </div>
                    )}
                    <div>
                        <label className="block text-sm font-medium text-muted-foreground mb-1">Description of Issue</label>
                        <textarea required rows={5}
                            className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary resize-none"
                            placeholder="Please describe what you are experiencing..."
                            value={formData.description} onChange={e => set('description', e.target.value)} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-muted-foreground mb-1">Preferred Date</label>
                        <input type="date"
                            className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                            value={formData.preferredDate} onChange={e => set('preferredDate', e.target.value)} />
                    </div>
                </div>

                {/* Vehicle Details */}
                <div className="space-y-6">
                    <div className="glass p-6 rounded-2xl border border-white/10 space-y-4">
                        <h2 className="text-xl font-bold text-white flex items-center gap-2">
                            <Car className="w-5 h-5 text-purple-400" /> Vehicle Information
                        </h2>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-muted-foreground mb-1">Year</label>
                                <input type="number"
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                                    value={formData.vehicleYear} onChange={e => set('vehicleYear', parseInt(e.target.value))} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-muted-foreground mb-1">Make</label>
                                <input type="text" placeholder="e.g. BMW"
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                                    value={formData.vehicleMake} onChange={e => set('vehicleMake', e.target.value)} />
                            </div>
                            <div className="col-span-2">
                                <label className="block text-sm font-medium text-muted-foreground mb-1">Model</label>
                                <input type="text" placeholder="e.g. M3 Competition"
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                                    value={formData.vehicleModel} onChange={e => set('vehicleModel', e.target.value)} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-muted-foreground mb-1">Color</label>
                                <input type="text" placeholder="e.g. Black"
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                                    value={formData.vehicleColor} onChange={e => set('vehicleColor', e.target.value)} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-muted-foreground mb-1">Type</label>
                                <select className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                                    value={formData.vehicleType} onChange={e => set('vehicleType', e.target.value)}>
                                    {VEHICLE_TYPES.map(t => <option key={t} value={t} className="bg-slate-800">{t}</option>)}
                                </select>
                            </div>
                            {formData.vehicleType === 'Other' && (
                                <div className="col-span-2">
                                    <label className="block text-sm font-medium text-muted-foreground mb-1">Specify Type</label>
                                    <input required type="text" placeholder="e.g. Spaceship"
                                        className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                                        value={formData.customVehicleType} onChange={e => set('customVehicleType', e.target.value)} />
                                </div>
                            )}
                            <div>
                                <label className="block text-sm font-medium text-muted-foreground mb-1">License Plate</label>
                                <input type="text" placeholder="ABC-1234"
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                                    value={formData.vehicleTag} onChange={e => set('vehicleTag', e.target.value)} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-muted-foreground mb-1">Current Mileage</label>
                                <input type="number" placeholder="12000"
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                                    value={formData.vehicleMileage} onChange={e => set('vehicleMileage', e.target.value)} />
                            </div>
                            <div className="col-span-2">
                                <label className="block text-sm font-medium text-muted-foreground mb-1">VIN (Optional)</label>
                                <input type="text" placeholder="Vehicle Identification Number"
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                                    value={formData.vehicleVin} onChange={e => set('vehicleVin', e.target.value)} />
                            </div>
                        </div>
                    </div>

                    <button type="submit" disabled={submitting}
                        className="w-full py-4 bg-primary hover:bg-primary/90 text-white font-bold rounded-xl transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2 disabled:opacity-50">
                        {submitting ? 'Submitting...' : 'Submit Service Request'}
                        {!submitting && <ChevronRight className="w-5 h-5" />}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default RequestService;
