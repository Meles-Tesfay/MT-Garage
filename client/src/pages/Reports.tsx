import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Navigate } from 'react-router-dom';
import {
    BarChart3,
    DollarSign,
    Package,
    Users,
    Download,
    Calendar,
    CheckCircle2,
    Wrench,
} from 'lucide-react';
import { Loader } from '../components/Loader';
import { getUserRole, canManageReports } from '../utils/roles';

interface ReportData {
    dateRange: { start: string; end: string };
    revenue: number;
    completedJobsCount: number;
    completedJobs: Array<{
        _id: string;
        title: string;
        totalPrice: number;
        updatedAt: string;
        customer?: { firstName: string; lastName: string };
        employee?: { firstName: string; lastName: string };
    }>;
    statusCounts: Record<string, number>;
    utilization: Array<{
        employee: { firstName: string; lastName: string; role?: string };
        totalOrders: number;
    }>;
    inventorySummary: {
        totalParts: number;
        totalQuantity: number;
        totalSold: number;
        inventoryValue: number;
        lowStockCount: number;
    };
    totals: {
        customers: number;
        employees: number;
        vehicles: number;
    };
}

const toInputDate = (date: Date) => date.toISOString().split('T')[0];

const Reports = () => {
    const { token, user } = useAuth();
    
    const role = getUserRole(user?.role);

    const [startDate, setStartDate] = useState(toInputDate(new Date(new Date().getFullYear(), new Date().getMonth(), 1)));
    const [endDate, setEndDate] = useState(toInputDate(new Date()));
    const [report, setReport] = useState<ReportData | null>(null);
    const [loading, setLoading] = useState(true);

    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

    const fetchReport = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({ startDate, endDate });
            const res = await fetch(`${apiUrl}/reports/summary?${params}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                setReport(await res.json());
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReport();
    }, [token]);

    const exportCsv = () => {
        if (!report) return;

        const rows = [
            ['MT GARAGE Report'],
            [`Period: ${startDate} to ${endDate}`],
            [],
            ['Metric', 'Value'],
            ['Revenue', report.revenue.toFixed(2)],
            ['Completed Jobs', report.completedJobsCount.toString()],
            ['Total Customers', report.totals.customers.toString()],
            ['Active Employees', report.totals.employees.toString()],
            ['Total Vehicles', report.totals.vehicles.toString()],
            ['Inventory Value', report.inventorySummary.inventoryValue.toFixed(2)],
            ['Low Stock Items', report.inventorySummary.lowStockCount.toString()],
            [],
            ['Orders by Status'],
            ...Object.entries(report.statusCounts).map(([status, count]) => [status, count.toString()]),
            [],
            ['Employee Utilization'],
            ['Name', 'Orders'],
            ...report.utilization.map((u) => [
                `${u.employee.firstName} ${u.employee.lastName}`,
                u.totalOrders.toString(),
            ]),
        ];

        const csv = rows.map((row) => row.join(',')).join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `mt-garage-report-${startDate}-to-${endDate}.csv`;
        link.click();
        URL.revokeObjectURL(url);
    };

    if (!canManageReports(role)) {
        return <Navigate to="/dashboard" replace />;
    }

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                        <BarChart3 className="w-8 h-8 text-primary" />
                        Reports
                    </h1>
                    <p className="text-muted-foreground mt-1">Revenue, operations, and inventory analytics.</p>
                </div>
                <button
                    onClick={exportCsv}
                    disabled={!report}
                    className="flex items-center gap-2 bg-primary/20 hover:bg-primary/30 text-primary border border-primary/20 px-5 py-2.5 rounded-xl font-medium transition-all disabled:opacity-50"
                >
                    <Download className="w-4 h-4" />
                    Export CSV
                </button>
            </div>

            <div className="glass p-4 rounded-2xl flex flex-wrap items-end gap-4">
                <div>
                    <label className="text-xs text-muted-foreground block mb-1">Start Date</label>
                    <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm"
                    />
                </div>
                <div>
                    <label className="text-xs text-muted-foreground block mb-1">End Date</label>
                    <input
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm"
                    />
                </div>
                <button
                    onClick={fetchReport}
                    className="bg-primary hover:bg-primary/90 text-white px-5 py-2 rounded-lg text-sm font-medium transition-colors"
                >
                    Apply Range
                </button>
            </div>

            {loading ? (
                <Loader />
            ) : report ? (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="glass p-6 rounded-2xl border-l-4 border-l-green-500">
                            <div className="flex items-center gap-3 mb-3">
                                <DollarSign className="w-5 h-5 text-green-400" />
                                <span className="text-sm text-muted-foreground">Revenue</span>
                            </div>
                            <div className="text-3xl font-bold text-white">${report.revenue.toLocaleString()}</div>
                        </div>
                        <div className="glass p-6 rounded-2xl border-l-4 border-l-blue-500">
                            <div className="flex items-center gap-3 mb-3">
                                <CheckCircle2 className="w-5 h-5 text-blue-400" />
                                <span className="text-sm text-muted-foreground">Completed Jobs</span>
                            </div>
                            <div className="text-3xl font-bold text-white">{report.completedJobsCount}</div>
                        </div>
                        <div className="glass p-6 rounded-2xl border-l-4 border-l-purple-500">
                            <div className="flex items-center gap-3 mb-3">
                                <Package className="w-5 h-5 text-purple-400" />
                                <span className="text-sm text-muted-foreground">Inventory Value</span>
                            </div>
                            <div className="text-3xl font-bold text-white">${report.inventorySummary.inventoryValue.toLocaleString()}</div>
                            <div className="text-xs text-red-400 mt-1">{report.inventorySummary.lowStockCount} low stock</div>
                        </div>
                        <div className="glass p-6 rounded-2xl border-l-4 border-l-orange-500">
                            <div className="flex items-center gap-3 mb-3">
                                <Users className="w-5 h-5 text-orange-400" />
                                <span className="text-sm text-muted-foreground">Customers / Staff</span>
                            </div>
                            <div className="text-3xl font-bold text-white">
                                {report.totals.customers} / {report.totals.employees}
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="glass rounded-2xl overflow-hidden">
                            <div className="p-6 border-b border-white/10 bg-white/5">
                                <h2 className="text-white font-semibold flex items-center gap-2">
                                    <Calendar className="w-5 h-5 text-primary" />
                                    Orders by Status
                                </h2>
                            </div>
                            <div className="p-6 space-y-3">
                                {Object.keys(report.statusCounts).length === 0 ? (
                                    <p className="text-muted-foreground text-sm">No orders in selected range.</p>
                                ) : (
                                    Object.entries(report.statusCounts).map(([status, count]) => (
                                        <div key={status} className="flex items-center justify-between p-3 bg-white/5 rounded-xl">
                                            <span className="text-white text-sm">{status}</span>
                                            <span className="font-bold text-primary">{count}</span>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        <div className="glass rounded-2xl overflow-hidden">
                            <div className="p-6 border-b border-white/10 bg-white/5">
                                <h2 className="text-white font-semibold flex items-center gap-2">
                                    <Wrench className="w-5 h-5 text-primary" />
                                    Employee Utilization
                                </h2>
                            </div>
                            <div className="p-6 space-y-3">
                                {report.utilization.length === 0 ? (
                                    <p className="text-muted-foreground text-sm">No assigned orders in range.</p>
                                ) : (
                                    report.utilization.map((item, idx) => (
                                        <div key={idx} className="flex items-center justify-between p-3 bg-white/5 rounded-xl">
                                            <span className="text-white text-sm">
                                                {item.employee.firstName} {item.employee.lastName}
                                            </span>
                                            <span className="font-bold text-primary">{item.totalOrders} orders</span>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="glass rounded-2xl overflow-hidden">
                        <div className="p-6 border-b border-white/10 bg-white/5">
                            <h2 className="text-white font-semibold">Completed Jobs in Range</h2>
                        </div>
                        <div className="p-6 space-y-3">
                            {report.completedJobs.length === 0 ? (
                                <p className="text-muted-foreground text-sm">No completed jobs in selected range.</p>
                            ) : (
                                report.completedJobs.map((job) => (
                                    <div key={job._id} className="flex items-center justify-between p-4 bg-white/5 rounded-xl">
                                        <div>
                                            <div className="text-white font-medium">{job.title}</div>
                                            <div className="text-xs text-muted-foreground">
                                                {job.customer ? `${job.customer.firstName} ${job.customer.lastName}` : '—'}
                                                {job.employee && ` • ${job.employee.firstName} ${job.employee.lastName}`}
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className="font-bold text-white">${job.totalPrice}</div>
                                            <div className="text-xs text-muted-foreground">
                                                {new Date(job.updatedAt).toLocaleDateString()}
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </>
            ) : null}
        </div>
    );
};

export default Reports;
