import { useEffect, useState, useRef } from 'react';
import { Search, X } from 'lucide-react';
import axios from 'axios';
import { calculateExpiryDate } from '../utils/shelfLife';
import { detectCategory } from '../utils/categoryMapping';

const Inventory = () => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All Categories');
    const [selectedStatus, setSelectedStatus] = useState('All');
    const [categories, setCategories] = useState([]);
    const [newItem, setNewItem] = useState({
        barcode: '',
        name: '',
        quantity: 1,
        manufacturingDate: new Date().toISOString().split('T')[0], // Default to today
        expiryDate: '',
        category: 'Uncategorized',
        unit: 'pcs'
    });
    const [manualExpiry, setManualExpiry] = useState(false);
    const [autoExpiry, setAutoExpiry] = useState('');
    const [manualCategory, setManualCategory] = useState(false);
    const [autoCategory, setAutoCategory] = useState('Uncategorized');
    const [barcodeError, setBarcodeError] = useState('');

    const submitButtonRef = useRef(null);

    // Auto-calculate expiry date
    useEffect(() => {
        const calc = calculateExpiryDate(newItem.name, newItem.manufacturingDate);
        setAutoExpiry(calc);
        if (!manualExpiry) {
            setNewItem(prev => ({ ...prev, expiryDate: calc }));
        }
    }, [newItem.name, newItem.manufacturingDate, manualExpiry]);

    // Auto-detect category
    useEffect(() => {
        const detected = detectCategory(newItem.name);
        setAutoCategory(detected);
        if (!manualCategory) {
            setNewItem(prev => ({ ...prev, category: detected }));
        }
    }, [newItem.name, manualCategory]);

    // Auto-submit once all fields are filled
    useEffect(() => {
        const allFilled = newItem.name.trim() && newItem.quantity && newItem.manufacturingDate && newItem.expiryDate;
        if (allFilled && submitButtonRef.current && showModal) {
            const timer = setTimeout(() => {
                if (submitButtonRef.current) submitButtonRef.current.click();
            }, 500);
            return () => clearTimeout(timer);
        }
    }, [newItem.name, newItem.quantity, newItem.manufacturingDate, newItem.expiryDate, showModal]);

    useEffect(() => {
        fetchItems();
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/categories');
            const uniqueCategories = Array.from(new Set(items.map(item => item.category || 'Uncategorized')));
            setCategories(uniqueCategories);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchItems = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('http://localhost:5000/api/items', {
                headers: { 'x-auth-token': token }
            });
            const sortedItems = res.data
                .slice()
                .sort((a, b) => new Date(b.addedDate || b.createdAt || b._id) - new Date(a.addedDate || a.createdAt || a._id));
            setItems(sortedItems);
            
            // Extract unique categories from items
            const uniqueCategories = Array.from(new Set(sortedItems.map(item => item.category || 'Uncategorized')));
            setCategories(uniqueCategories);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const formatDateForServer = (dateStr) => {
        if (!dateStr) return null;
        const ddmmyyyy = /^\s*(\d{2})[-\/](\d{2})[-\/](\d{4})\s*$/;
        const match = dateStr.match(ddmmyyyy);
        if (match) {
            const [, dd, mm, yyyy] = match;
            return `${yyyy}-${mm}-${dd}`;
        }
        return dateStr;
    };

    const handleSendDemoEmails = async () => {
        try {
            const token = localStorage.getItem('token');
            const user = JSON.parse(localStorage.getItem('user')) || {};
            const email = user.email || 'namasteduniya001@gmail.com';

            const res = await axios.post('http://localhost:5000/api/items/demo-email', {
                email,
                itemName: 'Demo Item',
                quantity: 1,
                unit: 'pcs',
                category: 'Uncategorized',
                mode: 'all'
            }, {
                headers: token ? { 'x-auth-token': token } : {}
            });
            alert(`✅ Demo emails sent to ${res.data.email}`);
        } catch (err) {
            console.error('Demo email API error', err);
            if (err.response?.status === 404) {
                try {
                    const token = localStorage.getItem('token');
                    const user = JSON.parse(localStorage.getItem('user')) || {};
                    const email = user.email || 'namasteduniya001@gmail.com';
                    const res = await axios.post('http://localhost:5000/api/items/demo-email-all', {
                        email,
                        itemName: 'Demo Item',
                        quantity: 1,
                        unit: 'pcs',
                        category: 'Uncategorized'
                    }, {
                        headers: token ? { 'x-auth-token': token } : {}
                    });
                    alert(`✅ Demo emails sent to ${res.data.email} (fallback endpoint)`);
                    return;
                } catch (fallbackErr) {
                    console.error('Fallback demo-email-all error', fallbackErr);
                }
            }
            const message = err.response?.data?.message || err.message || 'Unknown error';
            alert(`❌ Failed to send demo emails: ${message}`);
        }
    };

    const handleAddItem = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            const user = JSON.parse(localStorage.getItem('user'));

            const purchaseDate = formatDateForServer(newItem.manufacturingDate);
            const expiryDate = formatDateForServer(newItem.expiryDate);

            await axios.post('http://localhost:5000/api/items', {
                ...newItem,
                userId: user.id || user._id,
                purchaseDate,
                expiryDate
            }, {
                headers: { 'x-auth-token': token }
            });

            setShowModal(false);
            setNewItem({ barcode: '', name: '', quantity: 1, unit: 'pcs', expiryDate: '', category: 'Uncategorized', manufacturingDate: new Date().toISOString().split('T')[0] });
            fetchItems();
        } catch (err) {
            console.error(err);
            alert('Error adding item');
        }
    };

    const handleBarcodeChange = async (barcode) => {
        setNewItem(prev => ({ ...prev, barcode }));
        setBarcodeError('');

        if (!barcode.trim()) return;

        try {
            const res = await axios.get(`http://localhost:5000/api/items/barcode/${encodeURIComponent(barcode)}`);
            const data = res.data;

            if (data.items && data.items.length > 0) {
                // Populate the form with the first item from this barcode
                const firstItem = data.items[0];
                
                // Convert manufacturing date from DD-MM-YYYY to YYYY-MM-DD for the date input
                let mfgDateForInput = firstItem.manufacturingDate;
                const ddmmyyyy = /^\s*(\d{2})-(\d{2})-(\d{4})\s*$/;
                const match = firstItem.manufacturingDate.match(ddmmyyyy);
                if (match) {
                    const [, dd, mm, yyyy] = match;
                    mfgDateForInput = `${yyyy}-${mm}-${dd}`;
                }

                const expiryDate = calculateExpiryDate(firstItem.name, firstItem.manufacturingDate);

                setNewItem(prev => ({
                    ...prev,
                    barcode: barcode,
                    name: firstItem.name,
                    quantity: firstItem.quantity,
                    unit: firstItem.unit,
                    manufacturingDate: mfgDateForInput,
                    expiryDate: expiryDate,
                    category: data.category
                }));
                setManualExpiry(false);
                setManualCategory(false);
            } else {
                setBarcodeError('No items found for this barcode.');
            }
        } catch (err) {
            console.error(err);
            setBarcodeError('Barcode not found. Please enter a valid barcode.');
        }
    };

    const getFilteredItems = () => {
        return items
            .filter(item => {
                // Filter by search query
                const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
                
                // Filter by category
                const itemCategory = item.category || 'Uncategorized';
                const matchesCategory = selectedCategory === 'All Categories' || itemCategory === selectedCategory;
                
                // Filter by status
                const matchesStatus = selectedStatus === 'All' || item.status === selectedStatus;
                
                return matchesSearch && matchesCategory && matchesStatus;
            })
            .sort((a, b) => new Date(b.addedDate || b.createdAt || b._id) - new Date(a.addedDate || a.createdAt || a._id));
    };

    return (
        <div className="page-container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 className="page-title">Inventory</h1>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <button
                        className="btn btn-primary"
                        onClick={() => {
                            console.log('Add Item Clicked');
                            setShowModal(true);
                            setManualExpiry(false);
                            setNewItem({ barcode: '', name: '', quantity: 1, unit: 'pcs', expiryDate: '', category: 'Uncategorized', manufacturingDate: new Date().toISOString().split('T')[0] });
                        }}
                        style={{ position: 'relative', zIndex: 10, height: 'fit-content', width: 'auto' }}
                    >
                        + Add Item
                    </button>
                    <button
                        className="btn btn-secondary"
                        onClick={handleSendDemoEmails}
                        style={{ position: 'relative', zIndex: 10, height: 'fit-content', width: 'auto' }}
                    >
                        Send Demo Emails
                    </button>
                </div>
            </div>
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
                <div style={{ position: 'relative', flex: 1 }}>
                    <Search size={20} style={{ position: 'absolute', left: '12px', top: '12px', color: '#999' }} />
                    <input
                        type="text"
                        placeholder="Search items..."
                        className="input-field"
                        style={{ paddingLeft: '2.5rem' }}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <select 
                    className="input-field" 
                    style={{ width: 'auto' }}
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                >
                    <option>All Categories</option>
                    {categories.sort().map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                    ))}
                </select>
                <select 
                    className="input-field" 
                    style={{ width: 'auto' }}
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                >
                    <option value="All">All</option>
                    <option value="active">Active</option>
                    <option value="expired">Expired</option>
                    <option value="used">Used</option>
                </select>
            </div>

            {items.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', color: '#666', padding: '4rem 2rem' }}>
                    <p>No items found. Add your first food item!</p>
                </div>
            ) : getFilteredItems().length === 0 ? (
                <div className="card" style={{ textAlign: 'center', color: '#666', padding: '4rem 2rem' }}>
                    <p>No items match your filters. Try adjusting your search or filters.</p>
                </div>
            ) : (
                <div className="card">
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ textAlign: 'left', borderBottom: '1px solid #eee', lineHeight: '1.2' }}>
                                <th style={{ padding: '0.35rem 0.5rem' }}>Name</th>
                                <th style={{ padding: '0.35rem 0.5rem' }}>Quantity</th>
                                <th style={{ padding: '0.35rem 0.5rem' }}>Expiry</th>
                                <th style={{ padding: '0.35rem 0.5rem' }}>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {getFilteredItems().map(item => (
                                <tr key={item._id} style={{ borderBottom: '1px solid #eee', lineHeight: '1.2' }}>
                                    <td style={{ padding: '0.35rem 0.5rem' }}>{item.name}</td>
                                    <td style={{ padding: '0.35rem 0.5rem' }}>{item.quantity} {item.unit}</td>
                                    <td style={{ padding: '0.35rem 0.5rem' }}>{new Date(item.expiryDate).toLocaleDateString()}</td>
                                    <td style={{ padding: '0.35rem 0.5rem' }}>
                                        <span style={{
                                            padding: '0.25rem 0.5rem',
                                            borderRadius: '4px',
                                            fontSize: '0.875rem',
                                            backgroundColor: item.status === 'active' ? '#e8f5e9' : '#ffebee',
                                            color: item.status === 'active' ? '#2e7d32' : '#c62828'
                                        }}>
                                            {item.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Scanned Results Modal */}
            {/* Add Item Modal */}
            {showModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center',
                    zIndex: 1000
                }}>
                    <div className="card" style={{ width: '90%', maxWidth: '500px', backgroundColor: 'white', maxHeight: '90vh', overflowY: 'auto' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                            <h2 style={{ margin: 0 }}>Add New Item</h2>
                            <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                                <X size={24} />
                            </button>
                        </div>

                        <div style={{
                            display: 'flex',
                            justifyContent: 'center',
                            padding: '1rem 0 1.5rem',
                            borderBottom: '1px solid #eee',
                            marginBottom: '1.5rem'
                        }}>
                            <div style={{ width: '100%', maxWidth: '420px', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                <div className="input-group">
                                    <label>Barcode</label>
                                    <input
                                        type="text"
                                        className="input-field"
                                        placeholder="Enter barcode number"
                                        value={newItem.barcode}
                                        onChange={(e) => handleBarcodeChange(e.target.value)}
                                    />
                                    {barcodeError && (
                                        <div style={{ color: '#c62828', fontSize: '0.8rem' }}>
                                            {barcodeError}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        <form onSubmit={handleAddItem}>
                            <div className="input-group">
                                <label>Item Name</label>
                                <input
                                    type="text"
                                    className="input-field"
                                    value={newItem.name}
                                    onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                                    placeholder="e.g. Milk"
                                    required
                                />
                            </div>

                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <div className="input-group" style={{ flex: 1 }}>
                                    <label>Quantity</label>
                                    <input
                                        type="number"
                                        className="input-field"
                                        value={newItem.quantity}
                                        onChange={(e) => setNewItem({ ...newItem, quantity: parseInt(e.target.value) || 0 })}
                                        required
                                    />
                                </div>

                                <div className="input-group" style={{ flex: 1 }}>
                                    <label>Manufacturing Date</label>
                                    <input
                                        type="date"
                                        className="input-field"
                                        value={newItem.manufacturingDate}
                                        onChange={(e) => { setManualExpiry(false); setNewItem({ ...newItem, manufacturingDate: e.target.value }); }}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="input-group">
                                <label>Expiry Date</label>
                                <input
                                    type="date"
                                    className="input-field"
                                    value={newItem.expiryDate}
                                    onChange={(e) => { setManualExpiry(true); setNewItem({ ...newItem, expiryDate: e.target.value }); }}
                                    placeholder="dd - mm - yyyy"
                                    required
                                />
                            </div>

                            <div className="input-group">
                                <label>Category</label>
                                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                    <input
                                        type="text"
                                        className="input-field"
                                        value={newItem.category}
                                        onChange={(e) => { setManualCategory(true); setNewItem({ ...newItem, category: e.target.value }); }}
                                        placeholder="e.g. Dairy"
                                        style={{ flex: 1 }}
                                    />
                                    {!manualCategory && autoCategory !== 'Uncategorized' && (
                                        <span style={{ fontSize: '0.75rem', color: '#2e7d32', fontWeight: 500, whiteSpace: 'nowrap' }}>
                                            Auto: {autoCategory}
                                        </span>
                                    )}
                                </div>
                            </div>

                            <button
                                ref={submitButtonRef}
                                type="submit"
                                className="btn btn-primary"
                                style={{ width: '100%', marginTop: '1rem' }}
                            >
                                Add Item
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Inventory;
