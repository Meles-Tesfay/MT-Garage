import { useState, useEffect } from 'react';
import { Search, Plus, Package, Edit2, Trash2, Loader2, AlertTriangle, Save, Wallet, ShoppingCart, ArrowUp, ArrowDown } from 'lucide-react';
import { Loader } from '../components/Loader';
import { useAuth, useUser } from '@clerk/clerk-react';
import { toast } from 'react-toastify';
import Modal from '../components/Modal';

interface InventoryItem {
    _id: string;
    name: string;
    partNumber: string;
    quantity: number;
    buyPrice: number;
    sellPrice: number;
    category: string;
    updatedAt: string;
    sold: number;
}

const Inventory = () => {
    const { getToken } = useAuth();
    const { user } = useUser();

    // Data State
    const [items, setItems] = useState<InventoryItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    // Form State (Create/Edit)
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        name: '',
        partNumber: '',
        quantity: '0',
        buyPrice: '0.00',
        sellPrice: '0.00',
        category: 'General'
    });

    // Stock Adjustment State
    const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false);
    const [adjustItem, setAdjustItem] = useState<InventoryItem | null>(null);
    const [adjustType, setAdjustType] = useState<'add' | 'remove'>('add');
    const [adjustQuantity, setAdjustQuantity] = useState('1');

    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

    // Role Check
    const role = (user?.publicMetadata?.role as string) || 'Admin';
    const canEdit = role === 'Admin' || role === 'Manager';
    const canDelete = role === 'Admin';

    const fetchInventory = async () => {
        try {
            const token = await getToken();
            const res = await fetch(`${apiUrl}/inventory`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setItems(data);
            }
        } catch (error) {
            console.error("Error fetching inventory:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInventory();
    }, [getToken]);

    // Derived Stats
    const totalItems = items.reduce((acc, item) => acc + item.quantity, 0);
    const totalValue = items.reduce((acc, item) => acc + (item.sellPrice * item.quantity), 0);
    const totalSold = items.reduce((acc, item) => acc + (item.sold || 0), 0);
    const lowStockItems = items.filter(i => i.quantity < 5);

    // Handlers
    const handleOpenCreate = () => {
        setEditingId(null);
        setFormData({ name: '', partNumber: '', quantity: '0', buyPrice: '0.00', sellPrice: '0.00', category: 'General' });
        setIsModalOpen(true);
    };

    const handleOpenEdit = (item: InventoryItem) => {
        if (!canEdit) return;
        setEditingId(item._id);
        setFormData({
            name: item.name,
            partNumber: item.partNumber,
            quantity: item.quantity.toString(),
            buyPrice: item.buyPrice.toString(),
            sellPrice: item.sellPrice.toString(),
            category: item.category
        });
        setIsModalOpen(true);
    };

    const handleOpenAdjust = (item: InventoryItem, type: 'add' | 'remove') => {
        if (!canEdit) return;
        setAdjustItem(item);
        setAdjustType(type);
        setAdjustQuantity('1');
        setIsAdjustModalOpen(true);
    };

    const handleAdjustSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!adjustItem) return;

        const qty = parseInt(adjustQuantity);
        if (isNaN(qty) || qty <= 0) {
            toast.error("Invalid quantity");
            return;
        }
        if (adjustType === 'remove' && qty > adjustItem.quantity) {
            toast.error("Cannot sell more than in stock");
            return;
        }

        const newQuantity = adjustType === 'add'
            ? adjustItem.quantity + qty
            : adjustItem.quantity - qty;

        // Calculate new sold count if removing (selling)
        const newSold = adjustType === 'remove'
            ? (adjustItem.sold || 0) + qty
            : (adjustItem.sold || 0);

        setSubmitting(true);
        try {
            const token = await getToken();
            const res = await fetch(`${apiUrl}/inventory/${adjustItem._id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ ...adjustItem, quantity: newQuantity, sold: newSold })
            });

            if (res.ok) {
                toast.success(adjustType === 'add' ? `Restocked ${qty} items` : `Sold ${qty} items`);
                fetchInventory();
                setIsAdjustModalOpen(false);
            } else {
                toast.error("Failed to update stock");
            }
        } catch (error) {
            console.error(error);
            toast.error("Error updating stock");
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!canDelete) {
            toast.error("Only Admins can delete inventory.");
            return;
        }
        if (!confirm("Are you sure? This delete is permanent.")) return;

        try {
            const token = await getToken();
            const res = await fetch(`${apiUrl}/inventory/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                toast.success("Item deleted");
                fetchInventory();
            } else {
                toast.error("Failed to delete item");
            }
        } catch (error) {
            console.error(error);
            toast.error("Error deleting item");
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const token = await getToken();
            const url = editingId ? `${apiUrl}/inventory/${editingId}` : `${apiUrl}/inventory`;
            const method = editingId ? 'PUT' : 'POST';

            const payload = {
                ...formData,
                quantity: parseInt(formData.quantity),
                buyPrice: parseFloat(formData.buyPrice),
                sellPrice: parseFloat(formData.sellPrice)
            };

            const res = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                toast.success(editingId ? "Item updated!" : "Item added!");
                fetchInventory();
                setIsModalOpen(false);
            } else {
                toast.error("Failed to save item");
            }
        } catch (error) {
            console.error(error);
            toast.error("Error saving item");
        } finally {
            setSubmitting(false);
        }
    };

    // Filter Items
    const filteredItems = items.filter(item =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.partNumber.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white">Inventory</h1>
                    <p className="text-muted-foreground mt-1">Manage parts and stock levels</p>
                </div>
                {canEdit && (
                    <button
                        onClick={handleOpenCreate}
                        className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-white px-5 py-2.5 rounded-xl font-medium transition-all shadow-lg shadow-primary/25"
                    >
                        <Plus className="w-5 h-5" />
                        Add Part
                    </button>
                )}
            </div>

            {/* Dashboard Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="glass p-5 rounded-2xl flex items-center justify-between">
                    <div>
                        <p className="text-muted-foreground text-sm font-medium">Total Value</p>
                        <h3 className="text-2xl font-bold text-white mt-1">${totalValue.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</h3>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center text-green-400">
                        <Wallet className="w-6 h-6" />
                    </div>
                </div>
                <div className="glass p-5 rounded-2xl flex items-center justify-between">
                    <div>
                        <p className="text-muted-foreground text-sm font-medium">Items in Stock</p>
                        <h3 className="text-2xl font-bold text-white mt-1">{totalItems}</h3>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center text-blue-400">
                        <Package className="w-6 h-6" />
                    </div>
                </div>
                <div className="glass p-5 rounded-2xl flex items-center justify-between">
                    <div>
                        <p className="text-muted-foreground text-sm font-medium">Total Sold</p>
                        <h3 className="text-2xl font-bold text-white mt-1">{totalSold}</h3>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-orange-500/20 flex items-center justify-center text-orange-400">
                        <ShoppingCart className="w-6 h-6" />
                    </div>
                </div>
                <div className="glass p-5 rounded-2xl flex items-center justify-between">
                    <div>
                        <p className="text-muted-foreground text-sm font-medium">Low Stock</p>
                        <h3 className="text-2xl font-bold text-white mt-1">{lowStockItems.length}</h3>
                    </div>
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${lowStockItems.length > 0 ? 'bg-red-500/20 text-red-400' : 'bg-white/10 text-white'}`}>
                        <AlertTriangle className="w-6 h-6" />
                    </div>
                </div>
            </div>

            {/* Search Bar */}
            <div className="flex gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <input
                        type="text"
                        placeholder="Search parts by name or SKU..."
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
                ) : filteredItems.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
                        <Package className="w-12 h-12 mb-4 opacity-50" />
                        <p>{searchTerm ? 'No matching parts found.' : 'No inventory items found.'}</p>
                    </div>
                ) : (
                    <table className="w-full text-left">
                        <thead className="bg-white/5 text-muted-foreground text-sm uppercase tracking-wider">
                            <tr>
                                <th className="px-6 py-4 font-medium">Part Name</th>
                                <th className="px-6 py-4 font-medium">SKU / Number</th>
                                <th className="px-6 py-4 font-medium">Quantity</th>
                                <th className="px-6 py-4 font-medium">Price (Sell)</th>
                                {canEdit && <th className="px-6 py-4 font-medium text-right">Actions</th>}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10">
                            {filteredItems.map((item) => (
                                <tr key={item._id} className="hover:bg-white/5 transition-colors group">
                                    <td className="px-6 py-4">
                                        <div className="font-semibold text-white">{item.name}</div>
                                        <div className="text-xs text-muted-foreground">{item.category}</div>
                                    </td>
                                    <td className="px-6 py-4 font-mono text-sm text-muted-foreground">
                                        {item.partNumber}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded text-xs font-bold ${item.quantity < 5 ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'}`}>
                                            {item.quantity} in stock
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-white font-medium">
                                        ${item.sellPrice.toFixed(2)}
                                    </td>
                                    {canEdit && (
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    onClick={() => handleOpenAdjust(item, 'add')}
                                                    className="p-2 hover:bg-green-500/10 rounded-lg transition-colors text-muted-foreground hover:text-green-400"
                                                    title="Restock (Add)"
                                                >
                                                    <ArrowUp className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleOpenAdjust(item, 'remove')}
                                                    className="p-2 hover:bg-orange-500/10 rounded-lg transition-colors text-muted-foreground hover:text-orange-400"
                                                    title="Sell / Use (Remove)"
                                                >
                                                    <ArrowDown className="w-4 h-4" />
                                                </button>
                                                <div className="w-px h-4 bg-white/10 mx-1" />
                                                <button
                                                    onClick={() => handleOpenEdit(item)}
                                                    className="p-2 hover:bg-white/10 rounded-lg transition-colors text-muted-foreground hover:text-white"
                                                    title="Edit Item"
                                                >
                                                    <Edit2 className="w-4 h-4" />
                                                </button>
                                                {canDelete && (
                                                    <button
                                                        onClick={() => handleDelete(item._id)}
                                                        className="p-2 hover:bg-red-500/10 rounded-lg transition-colors text-muted-foreground hover:text-red-400"
                                                        title="Delete Item"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Create/Edit Modal */}
            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingId ? "Edit Part" : "Add New Part"}>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-muted-foreground mb-1">Part Name</label>
                            <input
                                required
                                value={formData.name}
                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white focus:border-primary focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-muted-foreground mb-1">Part Number (SKU)</label>
                            <input
                                required
                                value={formData.partNumber}
                                onChange={e => setFormData({ ...formData, partNumber: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white focus:border-primary focus:outline-none"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-muted-foreground mb-1">Quantity</label>
                            <input
                                required
                                type="number"
                                value={formData.quantity}
                                onChange={e => setFormData({ ...formData, quantity: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white focus:border-primary focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-muted-foreground mb-1">Buy Price</label>
                            <input
                                required
                                type="number"
                                step="0.01"
                                value={formData.buyPrice}
                                onChange={e => setFormData({ ...formData, buyPrice: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white focus:border-primary focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-muted-foreground mb-1">Sell Price</label>
                            <input
                                required
                                type="number"
                                step="0.01"
                                value={formData.sellPrice}
                                onChange={e => setFormData({ ...formData, sellPrice: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white focus:border-primary focus:outline-none"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-muted-foreground mb-1">Category</label>
                        <input
                            value={formData.category}
                            onChange={e => setFormData({ ...formData, category: e.target.value })}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white focus:border-primary focus:outline-none"
                            placeholder="e.g. Filters, Brakes, Fluids"
                        />
                    </div>

                    <div className="pt-4">
                        <button
                            type="submit"
                            disabled={submitting}
                            className="w-full bg-primary hover:bg-primary/90 text-white py-3 rounded-xl font-medium transition-all flex items-center justify-center gap-2"
                        >
                            {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                            {editingId ? "Save Changes" : "Add to Inventory"}
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Quick Adjust Modal */}
            <Modal isOpen={isAdjustModalOpen} onClose={() => setIsAdjustModalOpen(false)} title={adjustType === 'add' ? "Restock Item" : "Sell / Use Item"}>
                <form onSubmit={handleAdjustSubmit} className="space-y-6">
                    <div className="p-4 bg-white/5 rounded-xl border border-white/10">
                        <div className="text-sm text-muted-foreground mb-1">Item</div>
                        <div className="text-lg font-bold text-white">{adjustItem?.name}</div>
                        <div className="text-sm text-muted-foreground mt-1">Current Stock: <span className="text-white font-medium">{adjustItem?.quantity}</span></div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-muted-foreground mb-1">
                            {adjustType === 'add' ? "Quantity to Add" : "Quantity to Remove"}
                        </label>
                        <input
                            required
                            type="number"
                            min="1"
                            max={adjustType === 'remove' ? adjustItem?.quantity : undefined}
                            value={adjustQuantity}
                            onChange={e => setAdjustQuantity(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-lg focus:border-primary focus:outline-none"
                        />
                    </div>

                    <div className="pt-2">
                        <button
                            type="submit"
                            disabled={submitting}
                            className={`w-full py-3 rounded-xl font-medium transition-all flex items-center justify-center gap-2 text-white ${adjustType === 'add'
                                ? 'bg-green-600 hover:bg-green-700 shadow-lg shadow-green-500/20'
                                : 'bg-orange-600 hover:bg-orange-700 shadow-lg shadow-orange-500/20'
                                }`}
                        >
                            {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : (adjustType === 'add' ? <Plus className="w-5 h-5" /> : <ShoppingCart className="w-5 h-5" />)}
                            {adjustType === 'add' ? "Confirm Restock" : "Confirm Sale"}
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default Inventory;
