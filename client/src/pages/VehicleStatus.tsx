import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Car, AlertTriangle, CheckCircle, Wrench, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Loader } from '../components/Loader';

const VehicleStatus = () => {
    const { token, user } = useAuth();
    const navigate = useNavigate();
    const [vehicles, setVehicles] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/dashboard/stats`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                const data = await res.json();
                if (data.myVehicles) {
                    setVehicles(data.myVehicles);
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        if (token) fetchData();
    }, [token]);

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Operational': return 'text-green-400 bg-green-400/10 border-green-400/20';
            case 'Use Caution': return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20';
            case 'In Shop': return 'text-blue-400 bg-blue-400/10 border-blue-400/20';
            case 'Critical': return 'text-red-400 bg-red-400/10 border-red-400/20';
            default: return 'text-slate-400 bg-slate-400/10 border-slate-400/20';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'Operational': return CheckCircle;
            case 'Use Caution': return AlertTriangle;
            case 'In Shop': return Wrench;
            case 'Critical': return AlertTriangle;
            default: return Car;
        }
    };

    if (loading) return <Loader />;

    return (
        <div className="p-8 space-y-8 animate-fade-in-up">
            <header className="flex items-center gap-4">
                <button onClick={() => navigate('/dashboard')} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-muted-foreground hover:text-white transition-colors">
                    <ArrowLeft className="w-5 h-5" />
                </button>
                <div>
                    <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                        <Car className="w-8 h-8 text-primary" />
                        My Vehicles
                    </h1>
                    <p className="text-muted-foreground">Monitor the health and status of your fleet.</p>
                </div>
            </header>

            {vehicles.length === 0 ? (
                <div className="glass p-12 rounded-2xl text-center border-dashed border-2 border-white/10">
                    <Car className="w-16 h-16 text-muted-foreground opacity-20 mx-auto mb-4" />
                    <h2 className="text-xl font-bold text-white mb-2">No Vehicles Found</h2>
                    <p className="text-muted-foreground">You haven't added any vehicles to your profile yet. Submit a service request to add your first vehicle.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {vehicles.map((vehicle: any, idx: number) => {
                        const StatusIcon = getStatusIcon(vehicle.status);
                        return (
                            <div key={idx} className="glass p-6 rounded-2xl border border-white/10 hover:border-primary/30 transition-all group relative overflow-hidden flex flex-col justify-between">
                                <div className="absolute top-4 right-4 opacity-5 group-hover:opacity-10 transition-opacity">
                                    <Car className="w-32 h-32 transform -rotate-12" />
                                </div>
                                <div className="relative z-10">
                                    <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider mb-6 border ${getStatusColor(vehicle.status || 'Operational')}`}>
                                        <StatusIcon className="w-3 h-3" />
                                        {vehicle.status || 'Operational'}
                                    </div>
                                    <h3 className="text-2xl font-bold text-white mb-1 tracking-tight">{vehicle.year} {vehicle.make}</h3>
                                    <div className="text-lg text-primary font-medium mb-6">{vehicle.model}</div>
                                    <div className="mb-6 bg-black/20 rounded-xl p-4 border border-white/5">
                                        <div className="text-xs text-muted-foreground uppercase font-bold mb-1">Latest Update</div>
                                        <p className="text-sm text-gray-300 leading-relaxed">
                                            {vehicle.statusDescription || "Your vehicle is running smoothly."}
                                        </p>
                                    </div>
                                    <div className="space-y-3 text-sm">
                                        <div className="flex justify-between items-center py-2 border-b border-white/5">
                                            <span className="text-muted-foreground font-medium">VIN</span>
                                            <span className="font-mono text-white opacity-90">{vehicle.serial || 'N/A'}</span>
                                        </div>
                                        <div className="flex justify-between items-center py-2 border-b border-white/5">
                                            <span className="text-muted-foreground font-medium">Mileage</span>
                                            <span className="text-white font-medium">
                                                {vehicle.mileage ? parseInt(vehicle.mileage).toLocaleString() : '0'} mi
                                            </span>
                                        </div>
                                        <div className="flex justify-between items-center py-2 border-b border-white/5">
                                            <span className="text-muted-foreground font-medium">License Plate</span>
                                            <span className="bg-white/10 text-white px-2 py-0.5 rounded font-mono text-xs tracking-wider">
                                                {vehicle.tag || 'N/A'}
                                            </span>
                                        </div>
                                        <div className="flex justify-between items-center py-2">
                                            <span className="text-muted-foreground font-medium">Color</span>
                                            <span className="text-white capitalize">{vehicle.color || 'N/A'}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
    );
};

export default VehicleStatus;
