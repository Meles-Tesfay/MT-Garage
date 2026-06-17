// import { useState } from "react";
// import { useAuth } from '../contexts/AuthContext';
import {
    Clock,
    CheckCircle2,
    Car,
    Calendar,
    Wrench,
    TrendingUp,
    ShieldCheck,
    History
} from "lucide-react";
// import Modal from "./Modal"; // Removed
// import { toast } from "react-toastify";

export const CustomerView = ({ stats }: { stats: any }) => {
    // const customerId = stats.customerId; // Passed from backend

    const activeOrders = stats.myActiveOrders || [];
    const completedOrders = stats.myCompletedOrders || [];
    const totalSpent = completedOrders.reduce((acc: number, order: any) => acc + (order.totalPrice || 0), 0);
    // const customerId = stats.customerId; 

    // Handlers Removed


    return (
        <div className="space-y-8 animate-fade-in-up">
            {/* 1. Mindblowing Widget: Vehicle Health Pulse */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="col-span-1 lg:col-span-2 relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary/20 via-slate-900 to-black border border-white/10 p-8">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-accent/20 blur-[100px] rounded-full pointer-events-none" />

                    <div className="relative z-10">
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
                                    <Car className="w-6 h-6 text-accent" />
                                    Fleet Status
                                </h2>
                                <p className="text-muted-foreground text-sm">Real-time status updates from your service team.</p>
                            </div>
                        </div>

                        {stats.myVehicles && stats.myVehicles.length > 0 ? (
                            <div className="space-y-4">
                                {stats.myVehicles.map((vehicle: any, idx: number) => (
                                    <div key={idx} className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10 flex flex-col md:flex-row gap-6">
                                        <div className="flex-shrink-0">
                                            <div className="text-lg font-bold text-white mb-1">{vehicle.year} {vehicle.make}</div>
                                            <div className="text-primary font-medium mb-2">{vehicle.model}</div>
                                            <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${vehicle.status === 'Operational' ? 'text-green-400 border-green-400/20 bg-green-400/10' :
                                                vehicle.status === 'Use Caution' ? 'text-yellow-400 border-yellow-400/20 bg-yellow-400/10' :
                                                    vehicle.status === 'In Shop' ? 'text-blue-400 border-blue-400/20 bg-blue-400/10' :
                                                        'text-red-400 border-red-400/20 bg-red-400/10'
                                                }`}>
                                                {vehicle.status || 'Operational'}
                                            </div>
                                        </div>
                                        <div className="flex-1 bg-black/20 rounded-xl p-4 border border-white/5">
                                            <div className="text-xs text-muted-foreground uppercase font-bold mb-1">Latest Update</div>
                                            <p className="text-gray-300 text-sm leading-relaxed">
                                                {vehicle.statusDescription || "Your vehicle is running smoothly. No current issues reported."}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-12">
                                <Car className="w-16 h-16 text-muted-foreground opacity-20 mx-auto mb-4" />
                                <p className="text-muted-foreground">No vehicles registered yet.</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Spending Summary */}
                <div className="col-span-1 bg-white/5 border border-white/10 rounded-3xl p-6 flex flex-col justify-center items-center relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent to-primary/5 pointer-events-none" />
                    <div className="p-4 bg-primary/10 rounded-2xl mb-4 text-primary">
                        <TrendingUp className="w-8 h-8" />
                    </div>
                    <div className="text-muted-foreground text-sm font-medium mb-1">Lifetime Investment</div>
                    <div className="text-4xl font-bold text-white tracking-tight">${totalSpent.toLocaleString()}</div>
                    <div className="text-xs text-green-400 mt-2 flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3" />
                        Verified Value
                    </div>
                </div>
            </div>

            {/* 2. Live Tracking: Active Appointments */}
            <div>
                <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                    {/* <Zap className="w-5 h-5 text-yellow-400" /> */}
                    Live Activity
                </h3>
                {activeOrders.length === 0 ? (
                    <div className="glass p-8 rounded-2xl flex flex-col items-center justify-center text-center border-dashed border-2 border-white/10">
                        <CheckCircle2 className="w-12 h-12 text-muted-foreground opacity-20 mb-4" />
                        <h4 className="text-lg font-medium text-white">All Caught Up!</h4>
                        <p className="text-muted-foreground max-w-sm mt-1">Your vehicles are running smoothly. No active service orders at the moment.</p>
                        {/* Button Removed */}
                    </div>
                ) : (
                    <div className="space-y-4">
                        {activeOrders.map((order: any) => (
                            <div key={order._id} className="glass p-6 rounded-2xl border-l-4 border-l-blue-500 relative overflow-hidden group">
                                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                    <Wrench className="w-24 h-24" />
                                </div>

                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
                                    <div>
                                        <div className="flex items-center gap-3 mb-2">
                                            <span className="px-3 py-1 bg-blue-500 text-white text-xs font-bold rounded-full uppercase tracking-wider shadow-lg shadow-blue-500/20">
                                                {order.status}
                                            </span>
                                            <span className="text-muted-foreground text-sm flex items-center gap-1">
                                                <Calendar className="w-3 h-3" />
                                                Order #{order._id.slice(-4)}
                                            </span>
                                        </div>
                                        <h4 className="text-xl font-bold text-white mb-1">{order.title}</h4>
                                        <p className="text-muted-foreground text-sm">{order.vehicleSnapshot?.make || 'Vehicle'} {order.vehicleSnapshot?.model} • {order.status}</p>
                                    </div>

                                    {/* Progress Mockup */}
                                    <div className="flex-1 max-w-md">
                                        <div className="flex justify-between text-xs text-muted-foreground mb-2">
                                            <span>Received</span>
                                            <span className={`font-bold ${['Diagnostics', 'Repair', 'Ready', 'In Progress'].includes(order.status) ? 'text-blue-400' : ''}`}>Diagnostics</span>
                                            <span className={`${['Repair', 'Ready'].includes(order.status) ? 'text-blue-400 font-bold' : ''}`}>Repair</span>
                                            <span className={`${['Ready', 'Completed'].includes(order.status) ? 'text-blue-400 font-bold' : ''}`}>Ready</span>
                                        </div>
                                        <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-blue-500 rounded-full relative transition-all duration-1000"
                                                style={{ width: ['Diagnostics', 'In Progress'].includes(order.status) ? '45%' : ['Repair'].includes(order.status) ? '75%' : ['Ready', 'Completed'].includes(order.status) ? '100%' : '10%' }}
                                            >
                                                <div className="absolute right-0 top-0 bottom-0 w-2 bg-white/50 animate-pulse" />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="text-right">
                                        <div className="text-sm text-muted-foreground">Est. Completion</div>
                                        <div className="text-lg font-bold text-white mb-2">
                                            {order.estimatedTime ? new Date(order.estimatedTime).toLocaleDateString() : 'TBD'}
                                        </div>
                                        {/* Display Cost */}
                                        {order.totalPrice > 0 && (
                                            <div className="inline-block bg-green-500/10 border border-green-500/20 px-3 py-1 rounded-lg">
                                                <div className="text-xs text-green-400 font-bold uppercase tracking-wider">Total Cost</div>
                                                <div className="text-lg font-bold text-white">${order.totalPrice.toLocaleString()}</div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* 3. History */}
            <div>
                <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                    <History className="w-5 h-5 text-muted-foreground" />
                    Service History
                </h3>
                <div className="glass rounded-2xl overflow-hidden">
                    {completedOrders.length === 0 ? (
                        <div className="p-8 text-center text-muted-foreground">No service history available yet.</div>
                    ) : (
                        <table className="w-full text-left">
                            <thead className="bg-white/5 text-xs uppercase text-muted-foreground">
                                <tr>
                                    <th className="p-4 font-medium">Service</th>
                                    <th className="p-4 font-medium">Vehicle</th>
                                    <th className="p-4 font-medium">Date</th>
                                    <th className="p-4 font-medium text-right">Cost</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/10">
                                {completedOrders.map((order: any) => (
                                    <tr key={order._id} className="hover:bg-white/5 transition-colors">
                                        <td className="p-4">
                                            <div className="font-medium text-white">{order.title}</div>
                                            <div className="text-xs text-muted-foreground status-badge">{order.status}</div>
                                        </td>
                                        <td className="p-4 text-sm text-gray-300">{order.vehicleSnapshot?.make} {order.vehicleSnapshot?.model}</td>
                                        <td className="p-4 text-sm text-gray-300">{new Date(order.updatedAt).toLocaleDateString()}</td>
                                        <td className="p-4 text-sm font-bold text-white text-right">${order.totalPrice}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {/* Request Service Modal Removed */}

        </div>
    );
};
