import { useState, useEffect } from 'react';
import { Search, Plus, Loader2, Play, Pause, Save, Edit2, Trash2, Mail, Phone, Shield } from 'lucide-react';
import { Loader } from '../components/Loader';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-toastify';
import Modal from '../components/Modal';
import { getUserRole, isAdmin, isSuperAdmin, isManager } from '../utils/roles';
import { Navigate } from 'react-router-dom';

interface Employee {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    role: 'Admin' | 'Manager' | 'Employee';
    active: boolean;
    availability?: 'Available' | 'Busy';
}

const Employees = () => {
    const { token, user } = useAuth();
    
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    const role = getUserRole(user?.role);
    const superAdmin = isSuperAdmin(role);
    const admin = isAdmin(role);
    const canEdit = isManager(role) || superAdmin;
    const canDelete = admin;

    // Form State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);

    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        role: 'Employee' as 'Admin' | 'Manager' | 'Employee' | 'Super Admin',
        phone: '',
        password: ''
    });

    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

    const fetchEmployees = async () => {
        try {
            const res = await fetch(`${apiUrl}/employees`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setEmployees(data);
            }
        } catch (error) {
            console.error("Error fetching employees:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEmployees();
    }, [token]);

    const handleOpenCreate = () => {
        setEditingId(null);
        setFormData({ firstName: '', lastName: '', email: '', role: 'Employee', phone: '', password: '' });
        setIsModalOpen(true);
    };

    const handleOpenEdit = (employee: Employee) => {
        setEditingId(employee._id);
        setFormData({
            firstName: employee.firstName,
            lastName: employee.lastName,
            email: employee.email,
            role: employee.role,
            phone: employee.phone || '',
            password: ''
        });
        setIsModalOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            const url = editingId ? `${apiUrl}/employees/${editingId}` : `${apiUrl}/employees`;
            const method = editingId ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });

            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.message || 'Failed to save employee');
            }

            toast.success(editingId ? "Employee updated!" : "Employee created!");
            setIsModalOpen(false);
            fetchEmployees();
        } catch (error: any) {
            console.error("Save Error:", error);
            toast.error(error.message || "Failed to save employee");
        } finally {
            setSubmitting(false);
        }
    };

    const toggleStatus = async (id: string, currentStatus: boolean) => {
        try {
            const res = await fetch(`${apiUrl}/employees/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ active: !currentStatus })
            });
            if (res.ok) {
                toast.success(`Employee ${currentStatus ? 'deactivated' : 'activated'}`);
                fetchEmployees();
            } else {
                toast.error("Failed to update status");
            }
        } catch (error) {
            console.error(error);
            toast.error("Error updating status");
        }
    };

    const changeRole = async (id: string, newRole: string) => {
        try {
            const res = await fetch(`${apiUrl}/employees/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ role: newRole })
            });
            if (res.ok) {
                toast.success("Role updated");
                fetchEmployees();
            } else {
                toast.error("Failed to update role");
            }
        } catch (error) {
            console.error(error);
            toast.error("Error updating role");
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this employee? This cannot be undone.")) return;

        try {
            const res = await fetch(`${apiUrl}/employees/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` }
            });

            if (res.ok) {
                toast.success("Employee deleted");
                fetchEmployees();
            } else {
                toast.error("Failed to delete employee");
            }
        } catch (error) {
            console.error(error);
            toast.error("Error deleting employee");
        }
    };

    // Filter Employees
    const filteredEmployees = employees.filter(emp =>
        emp.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (!admin) {
        return <Navigate to="/dashboard" replace />;
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white">Employees</h1>
                    <p className="text-muted-foreground mt-1">Manage staff access and roles</p>
                </div>
                <div className="flex gap-3">
                    {canEdit && (
                        <button
                            onClick={handleOpenCreate}
                            className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-white px-5 py-2.5 rounded-xl font-medium transition-all shadow-lg shadow-primary/25"
                        >
                            <Plus className="w-5 h-5" />
                            Add Employee
                        </button>
                    )}
                </div>
            </div>

            {/* Search Bar */}
            <div className="flex gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <input
                        type="text"
                        placeholder="Search employees by name, email..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 transition-colors"
                    />
                </div>
            </div>

            <div className="glass rounded-2xl overflow-hidden min-h-[400px]">
                {loading ? (
                    <div className="flex items-center justify-center h-64">
                        <Loader />
                    </div>
                ) : filteredEmployees.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
                        <p>{searchTerm ? 'No matching employees found.' : 'No employees found.'}</p>
                    </div>
                ) : (
                    <table className="w-full text-left">
                        <thead className="bg-white/5 text-muted-foreground text-sm uppercase tracking-wider">
                            <tr>
                                <th className="px-6 py-4 font-medium">Employee</th>
                                <th className="px-6 py-4 font-medium">Role</th>
                                <th className="px-6 py-4 font-medium">Status</th>
                                <th className="px-6 py-4 font-medium">Availability</th>
                                <th className="px-6 py-4 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10">
                            {filteredEmployees.map((employee) => (
                                <tr key={employee._id} className="hover:bg-white/5 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white font-bold">
                                                {employee.firstName[0]}
                                            </div>
                                            <div>
                                                <div className="font-medium text-white">{employee.firstName} {employee.lastName}</div>
                                                <div className="text-sm text-muted-foreground">{employee.email}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <select
                                            disabled={!canEdit}
                                            value={employee.role}
                                            onChange={(e) => changeRole(employee._id, e.target.value)}
                                            className="bg-black/20 border border-white/10 rounded-lg text-sm text-white px-2 py-1 focus:outline-none focus:border-primary disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            <option value="Employee" className="bg-slate-800">Employee</option>
                                            <option value="Manager" className="bg-slate-800">Manager</option>
                                            <option value="Admin" className="bg-slate-800">Admin</option>
                                            {superAdmin && <option value="Super Admin" className="bg-slate-800">Super Admin</option>}
                                        </select>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${employee.active
                                            ? 'bg-green-500/10 text-green-400 border-green-500/20'
                                            : 'bg-red-500/10 text-red-400 border-red-500/20'
                                            }`}>
                                            {employee.active ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${(employee.availability === 'Busy')
                                            ? 'bg-orange-500/10 text-orange-400 border-orange-500/20'
                                            : 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                                            }`}>
                                            {employee.availability || 'Available'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            {canEdit && (
                                                <>
                                                    <button
                                                        onClick={() => handleOpenEdit(employee)}
                                                        className="p-2 hover:bg-white/10 rounded-lg transition-colors text-muted-foreground hover:text-white"
                                                        title="Edit Details"
                                                    >
                                                        <Edit2 className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => toggleStatus(employee._id, employee.active)}
                                                        className="p-2 hover:bg-white/10 rounded-lg transition-colors text-muted-foreground hover:text-white"
                                                        title={employee.active ? "Deactivate" : "Activate"}
                                                    >
                                                        {employee.active ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                                                    </button>
                                                </>
                                            )}
                                            {canDelete && (
                                                <button
                                                    onClick={() => handleDelete(employee._id)}
                                                    className="p-2 hover:bg-red-500/10 rounded-lg transition-colors text-muted-foreground hover:text-red-400"
                                                    title="Delete Employee"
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

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingId ? "Edit Employee" : "Add New Employee"}>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-muted-foreground mb-1">First Name</label>
                            <input
                                required
                                type="text"
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white focus:border-primary focus:outline-none"
                                value={formData.firstName}
                                onChange={e => setFormData({ ...formData, firstName: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-muted-foreground mb-1">Last Name</label>
                            <input
                                required
                                type="text"
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white focus:border-primary focus:outline-none"
                                value={formData.lastName}
                                onChange={e => setFormData({ ...formData, lastName: e.target.value })}
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-muted-foreground mb-1">Email</label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
                            <input
                                required
                                type="email"
                                className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-white focus:border-primary focus:outline-none"
                                value={formData.email}
                                onChange={e => setFormData({ ...formData, email: e.target.value })}
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-muted-foreground mb-1">Phone</label>
                        <div className="relative">
                            <Phone className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
                            <input
                                type="tel"
                                className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-white focus:border-primary focus:outline-none"
                                value={formData.phone}
                                onChange={e => setFormData({ ...formData, phone: e.target.value })}
                            />
                        </div>
                    </div>
                    {!editingId && (
                        <div>
                            <label className="block text-sm font-medium text-muted-foreground mb-1">Temporary Password</label>
                            <input
                                required
                                type="text"
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white focus:border-primary focus:outline-none"
                                value={formData.password}
                                onChange={e => setFormData({ ...formData, password: e.target.value })}
                                placeholder="Enter an initial password"
                            />
                        </div>
                    )}
                    <div>
                        <label className="block text-sm font-medium text-muted-foreground mb-1">Role</label>
                        <div className="relative">
                            <Shield className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
                            <select
                                className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-white focus:border-primary focus:outline-none appearance-none"
                                value={formData.role}
                                onChange={e => setFormData({ ...formData, role: e.target.value as any })}
                            >
                                <option value="Employee" className="bg-slate-800">Employee</option>
                                <option value="Manager" className="bg-slate-800">Manager</option>
                                <option value="Admin" className="bg-slate-800">Admin</option>
                            </select>
                        </div>
                    </div>

                    <div className="pt-4">
                        <button
                            type="submit"
                            disabled={submitting}
                            className="w-full bg-primary hover:bg-primary/90 text-white py-3 rounded-xl font-medium transition-all flex items-center justify-center gap-2"
                        >
                            {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                            {editingId ? "Save Changes" : "Create Employee"}
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default Employees;
