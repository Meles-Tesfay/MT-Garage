import { useState } from 'react';
import { Search, Loader2, CheckCircle2, Clock, AlertCircle, Wrench, Calendar, Flag } from 'lucide-react';

const TrackOrder = () => {
    const [orderId, setOrderId] = useState('');
    const [order, setOrder] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

    const handleTrack = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!orderId) return;

        setLoading(true);
        setError('');
        setOrder(null);

        try {
            // NOTE: You might need to create a public endpoint for this if /api/orders/:id is protected.
            // For now, assuming we might need to use a public endpoint or tokenless fetch if allowed.
            // If strict auth is on, this will fail. We'll need to create a public route in backend if so.
            // For this iteration, I'll attempt to fetch. If 401, we need to fix backend.
            const res = await fetch(`${apiUrl}/orders/track/${orderId}`); // Specific public route recommended

            if (res.ok) {
                const data = await res.json();
                setOrder(data);
            } else {
                setError("Order not found or invalid ID.");
            }
        } catch (err) {
            setError("Failed to connect to server.");
        } finally {
            setLoading(false);
        }
    };

    const getStatusStep = (status: string) => {
        const steps = ['Pending', 'In Progress', 'Completed'];
        const index = steps.indexOf(status);
        return index > -1 ? index + 1 : 0;
    };

    const currentStep = order ? getStatusStep(order.status) : 0;

    return (
        <div className="min-h-screen pt-24 pb-12 px-4 max-w-4xl mx-auto">
            <div className="text-center mb-12">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent mb-4">
                    Track Your Repair
                </h1>
                <p className="text-muted-foreground text-lg">Enter your Order ID to see the current status of your vehicle.</p>
            </div>

            <div className="glass p-8 rounded-3xl max-w-xl mx-auto mb-12">
                <form onSubmit={handleTrack} className="flex gap-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                        <input
                            type="text"
                            value={orderId}
                            onChange={(e) => setOrderId(e.target.value)}
                            placeholder="Order ID (e.g. 64f2...)"
                            className="w-full pl-12 pr-4 py-4 bg-black/20 border border-white/10 rounded-xl text-white placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-all text-lg"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={loading || !orderId}
                        className="bg-primary hover:bg-primary/90 text-white px-8 rounded-xl font-bold transition-all shadow-lg shadow-primary/25 disabled:opacity-50 flex items-center"
                    >
                        {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : "Track"}
                    </button>
                </form>
                {error && (
                    <div className="mt-4 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 flex items-center gap-3">
                        <AlertCircle className="w-5 h-5" />
                        {error}
                    </div>
                )}
            </div>

            {order && (
                <div className="glass rounded-3xl overflow-hidden animate-fade-in-up">
                    {/* Header */}
                    <div className="p-8 border-b border-white/10 bg-white/5">
                        <div className="flex justify-between items-start">
                            <div>
                                <h2 className="text-2xl font-bold text-white mb-2">{order.title}</h2>
                                <p className="text-muted-foreground">{order.description}</p>
                            </div>
                            <div className={`px-4 py-2 rounded-full border text-sm font-bold uppercase tracking-wider ${order.status === 'Completed' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                                order.status === 'In Progress' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                                    'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
                                }`}>
                                {order.status}
                            </div>
                        </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="p-8">
                        <div className="relative mb-8">
                            <div className="h-2 bg-white/10 rounded-full w-full absolute top-1/2 -translate-y-1/2"></div>
                            <div
                                className="h-2 bg-primary rounded-full absolute top-1/2 -translate-y-1/2 transition-all duration-1000"
                                style={{ width: `${(currentStep / 3) * 100}%` }}
                            ></div>

                            <div className="relative flex justify-between">
                                {['Pending', 'In Progress', 'Completed'].map((step, idx) => (
                                    <div key={step} className="flex flex-col items-center gap-3">
                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center border-4 transition-all duration-500 z-10 bg-background ${currentStep > idx
                                            ? 'border-primary text-primary shadow-[0_0_15px_rgba(var(--primary),0.5)]'
                                            : 'border-white/10 text-muted-foreground bg-slate-900'
                                            }`}>
                                            {currentStep > idx ? <CheckCircle2 className="w-5 h-5" /> : idx + 1}
                                        </div>
                                        <div className={`text-sm font-medium ${currentStep > idx ? 'text-white' : 'text-muted-foreground'}`}>
                                            {step}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Details Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
                            <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                                <div className="flex items-center gap-3 mb-2 text-muted-foreground">
                                    <Wrench className="w-4 h-4" /> <span className="text-sm uppercase tracking-wider">Vehicle</span>
                                </div>
                                <div className="text-lg font-semibold text-white">
                                    {order.vehicleSnapshot?.year} {order.vehicleSnapshot?.make} {order.vehicleSnapshot?.model}
                                </div>
                            </div>
                            <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                                <div className="flex items-center gap-3 mb-2 text-muted-foreground">
                                    <Calendar className="w-4 h-4" /> <span className="text-sm uppercase tracking-wider">Received Date</span>
                                </div>
                                <div className="text-lg font-semibold text-white">
                                    {new Date(order.dates?.received).toLocaleDateString()}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <div className="text-center mt-12">
                <a href="/" className="text-muted-foreground hover:text-white transition-colors">Back to Home</a>
            </div>
        </div>
    );
};

export default TrackOrder;
