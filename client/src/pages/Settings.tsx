import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Settings as SettingsIcon, User, Shield, Mail, Phone, Bell, Building2, ArrowLeft } from 'lucide-react';
import { getUserRole, isAdmin } from '../utils/roles';
import { Loader } from '../components/Loader';
import { useNavigate } from 'react-router-dom';

const Settings = () => {
    
    const { token, user } = useAuth();
    const role = getUserRole(user?.role);
    const [garageOpen, setGarageOpen] = useState<boolean | null>(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

    useEffect(() => {
        const fetchGarageStatus = async () => {
            try {
                const res = await fetch(`${apiUrl}/dashboard/stats`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                if (res.ok) {
                    const data = await res.json();
                    setGarageOpen(data.isGarageOpen);
                }
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        if (token) fetchGarageStatus();
    }, [token, apiUrl]);

    if (loading) return <Loader />;

    return (
        <div className="p-8 max-w-5xl mx-auto space-y-8 animate-fade-in-up pb-24">
            <header className="mb-8">
                <div className="flex items-center gap-4 mb-2">
                    <button onClick={() => navigate('/dashboard')} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-muted-foreground hover:text-white transition-colors">
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                        <SettingsIcon className="w-8 h-8 text-primary" />
                        Settings
                    </h1>
                </div>
                <p className="text-muted-foreground ml-14">Manage your account and workspace preferences.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="glass p-6 rounded-2xl space-y-4">
                    <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                        <User className="w-5 h-5 text-primary" />
                        Profile
                    </h2>
                    <div className="space-y-3 text-sm">
                        <div className="flex items-center gap-3 p-3 bg-white/5 rounded-xl">
                            <User className="w-4 h-4 text-muted-foreground" />
                            <div>
                                <div className="text-muted-foreground text-xs">Name</div>
                                <div className="text-white">{user?.firstName} {user?.lastName}</div>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 p-3 bg-white/5 rounded-xl">
                            <Mail className="w-4 h-4 text-muted-foreground" />
                            <div>
                                <div className="text-muted-foreground text-xs">Email</div>
                                <div className="text-white">{user?.email || '—'}</div>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 p-3 bg-white/5 rounded-xl">
                            <Phone className="w-4 h-4 text-muted-foreground" />
                            <div>
                                <div className="text-muted-foreground text-xs">Phone</div>
                                <div className="text-white">Not set</div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="glass p-6 rounded-2xl space-y-4">
                    <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                        <Shield className="w-5 h-5 text-primary" />
                        Role & Access
                    </h2>
                    <div className="p-4 bg-white/5 rounded-xl border border-white/10 h-[calc(100%-2.5rem)]">
                        <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Current Role</div>
                        <div className="text-xl font-bold text-white capitalize">{role}</div>
                        <p className="text-sm text-muted-foreground mt-2">
                            {role === 'Customer' && 'You can request service, track vehicles, and submit feedback.'}
                            {role === 'Employee' && 'You can view assigned jobs and operational pages.'}
                            {role === 'Manager' && 'You can manage orders, inventory, customers, and view reports.'}
                            {(role === 'Admin' || role === 'Super Admin') && 'You have full access including employee management and garage controls.'}
                        </p>
                    </div>
                </div>

                {isAdmin(role) && (
                    <div className="glass p-6 rounded-2xl space-y-4 lg:col-span-2">
                        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                            <Building2 className="w-5 h-5 text-primary" />
                            Garage Status
                        </h2>
                        <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl">
                            <div>
                                <div className="text-white font-medium">Operational Status</div>
                                <div className="text-sm text-muted-foreground">
                                    Use Dashboard open/close controls to change garage availability.
                                </div>
                            </div>
                            <span className={`px-3 py-1 rounded-full text-sm font-medium border ${
                                garageOpen
                                    ? 'bg-green-500/10 text-green-400 border-green-500/20'
                                    : 'bg-red-500/10 text-red-400 border-red-500/20'
                            }`}>
                                {garageOpen ? 'Open' : 'Closed'}
                            </span>
                        </div>
                    </div>
                )}

                <div className="glass p-6 rounded-2xl space-y-4 lg:col-span-2">
                    <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                        <Bell className="w-5 h-5 text-primary" />
                        Notifications
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Email and SMS notification preferences will be available in a future update.
                        Order status updates are currently shown on your dashboard.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Settings;
