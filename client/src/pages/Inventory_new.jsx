import { useEffect, useState, useRef } from 'react';
import { Search, X, Barcode, ChevronDown } from 'lucide-react';
import axios from 'axios';
import { calculateExpiryDate } from '../utils/shelfLife';
import { detectCategory, getAllCategories, predefinedItems, getItemCategory } from '../utils/categoryMapping';
import { searchItemsByBarcode } from '../utils/barcodeDatabase';
import Quagga from '@ericblade/quagga2';

const Inventory = () => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All Categories');
    const [selectedStatus, setSelectedStatus] = useState('All');
    const [categories, setCategories] = useState([]);
    const [barcode, setBarcode] = useState('');
    const [barcodeItems, setBarcodeItems] = useState([]);
    const [newItem, setNewItem] = useState({
        name: '',
        quantity: 1,
        manufacturingDate: new Date().toISOString().split('T')[0],
        expiryDate: '',
        category: 'Uncategorized',
        unit: 'pcs',
        barcode: ''
    });
    const [manualExpiry, setManualExpiry] = useState(false);
    const [autoExpiry, setAutoExpiry] = useState('');
    const [manualCategory, setManualCategory] = useState(false);
    const [autoCategory, setAutoCategory] = useState('Uncategorized');
    const [scannerActive, setScannerActive] = useState(false);
    const [scannedData, setScannedData] = useState(null);
    const [scanResult, setScanResult] = useState('');
    const submitButtonRef = useRef(null);
    const videoRef = useRef(null);
    const scannerRef = useRef(null);

    // Auto-calculate expiry date based on manufacturing date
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

    // Check if all required fields are filled and auto-submit
    useEffect(() => {
        const isValidItem = predefinedItems.some(item => item.name === newItem.name);
        const allFilled = newItem.name.trim() && newItem.quantity && newItem.manufacturingDate && newItem.expiryDate && isValidItem;
        if (allFilled && submitButtonRef.current) {
            const timer = setTimeout(() => {
                if (allFilled) {
                    submitButtonRef.current?.click();
                }
            }, 1000);
            return () => clearTimeout(timer);
        }
    }, [newItem.name, newItem.quantity, newItem.manufacturingDate, newItem.expiryDate]);

    useEffect(() => {
        fetchItems();
        fetchCategories();
    }, []);

    // Initialize barcode scanner
    useEffect(() => {
        if (scannerActive && videoRef.current) {
            initializeScanner();
        }
        return () => {
            if (scannerRef.current) {
                Quagga.stop();
            }
        };
    }, [scannerActive]);

    const initializeScanner = () => {
        Quagga.init(
            {
                inputStream: {
                    name: 'Live',
                    type: 'LiveStream',
                    target: videoRef.current,
                    constraints: {
                        facingMode: 'environment'
                    }
                },
                decoder: {
                    workers: {
                        numWorkers: 1
                    },
                    debug: {
                        showCanvas: true,
                        showPatterns: false,
                        showFrequency: false
                    }
                },
                locate: true
            },
            (err) => {
                if (err) {
                    console.error('Barcode scanner error:', err);
                    setScanResult('Error initializing scanner');
                    setScannerActive(false);
                    return;
                }
                Quagga.start();
                setScanResult('Scanning...');
            }
        );

        // On barcode detection
        Quagga.onDetected((result) => {
            if (result.codeResult && result.codeResult.code) {
                const barcode = result.codeResult.code;
                console.log('Barcode detected:', barcode);
                setScanResult(`Scanned: ${barcode}`);
                handleBarcodeScanned(barcode);
                Quagga.stop();
                setScannerActive(false);
            }
        });
    };

    const handleBarcodeScanned = (barcode) => {
        // Simple logic: Extract product info from barcode
        // In a real app, you'd query a database with the barcode
        // For now, we'll just auto-populate basic fields
        
        const manufacturingDate = new Date().toISOString().split('T')[0];
        const expiryDate = calculateExpiryDate(`Product ${barcode}`, manufacturingDate);
        const category = detectCategory(`Product ${barcode}`);

        setScannedData({
            barcode: barcode,
            name: `Product (${barcode})`,
            manufacturingDate: manufacturingDate,
            expiryDate: expiryDate,
            category: category,
            quantity: 1
        });

        setNewItem(prev => ({
            ...prev,
            name: `Product (${barcode})`,
            quantity: 1,
            manufacturingDate: manufacturingDate,
            expiryDate: expiryDate,
            category: category
        }));
    };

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
            
            const uniqueCategories = Array.from(new Set(sortedItems.map(item => item.category || 'Uncategorized')));
            setCategories(uniqueCategories);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleAddItem = async (e) => {
        e.preventDefault();

        // Validation: Check if item is from predefined list
        const isValidItem = predefinedItems.some(item => item.name === newItem.name);
        
        if (!newItem.name.trim()) {
            alert('❌ Please select an item from the dropdown list');
            return;
        }

        if (!isValidItem) {
            alert(`❌ "${newItem.name}" is not a valid item!\n\nPlease select a valid item from the dropdown list. Random values are not allowed.`);
            return;
        }

        if (!newItem.category || newItem.category === 'Uncategorized') {
            alert('❌ Item category not found. Please select a valid item from the dropdown list.');
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const user = JSON.parse(localStorage.getItem('user'));

            await axios.post('http://localhost:5000/api/items', {
                ...newItem,
                userId: user.id || user._id,
                purchaseDate: newItem.manufacturingDate // Send manufacturing date as purchase date for compatibility
            }, {
                headers: { 'x-auth-token': token }
            });

            setShowModal(false);
            setNewItem({ 
                name: '', 
                quantity: 1, 
                unit: 'pcs', 
                expiryDate: '', 
                category: 'Uncategorized', 
                manufacturingDate: new Date().toISOString().split('T')[0],
                barcode: ''
            });
            setBarcode('');
            setBarcodeItems([]);
            setScannedData(null);
            setScanResult('');
            fetchItems();
        } catch (err) {
            console.error(err);
            alert('Error adding item');
        }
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

    const getFilteredItems = () => {
        return items
            .filter(item => {
                const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
                const itemCategory = item.category || 'Uncategorized';
                const matchesCategory = selectedCategory === 'All Categories' || itemCategory === selectedCategory;
                const matchesStatus = selectedStatus === 'All' || item.status === selectedStatus;
                return matchesSearch && matchesCategory && matchesStatus;
            })
            .sort((a, b) => new Date(b.addedDate || b.createdAt || b._id) - new Date(a.addedDate || a.createdAt || a._id));
    };

    const toggleScanner = () => {
        setScannerActive(!scannerActive);
        setScanResult('');
    };

    const handleBarcodeInput = (e) => {
        const barcodeValue = e.target.value;
        setBarcode(barcodeValue);
        
        // Search for items by barcode
        if (barcodeValue.trim()) {
            const matchedItems = searchItemsByBarcode(barcodeValue);
            setBarcodeItems(matchedItems);
        } else {
            setBarcodeItems([]);
        }
    };

    const selectBarcodeItem = (item) => {
        setNewItem(prev => ({
            ...prev,
            name: item.name,
            category: item.category,
            unit: item.unit,
            barcode: barcode
        }));
        setManualCategory(false);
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
                            setShowModal(true);
                            setScannedData(null);
                            setScanResult('');
                            setScannerActive(false);
                            setManualExpiry(false);
                            setBarcode('');
                            setBarcodeItems([]);
                            setNewItem({ 
                                name: '', 
                                quantity: 1, 
                                unit: 'pcs', 
                                expiryDate: '', 
                                category: 'Uncategorized', 
                                manufacturingDate: new Date().toISOString().split('T')[0],
                                barcode: ''
                            });
                        }}
                        style={{ position: 'relative', zIndex: 10, height: 'fit-content' }}
                    >
                        + Add Item
                    </button>
                    <button
                        className="btn btn-secondary"
                        style={{ position: 'relative', zIndex: 10, height: 'fit-content', width: 'auto' }}
                        onClick={handleSendDemoEmails}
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
                            <tr style={{ textAlign: 'left', borderBottom: '1px solid #eee' }}>
                                <th style={{ padding: '0.5rem' }}>Name</th>
                                <th style={{ padding: '0.5rem' }}>Quantity</th>
                                <th style={{ padding: '0.5rem' }}>Expiry</th>
                                <th style={{ padding: '0.5rem' }}>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {getFilteredItems().map(item => (
                                <tr key={item._id} style={{ borderBottom: '1px solid #eee' }}>
                                    <td style={{ padding: '0.5rem' }}>{item.name}</td>
                                    <td style={{ padding: '0.5rem' }}>{item.quantity} {item.unit}</td>
                                    <td style={{ padding: '0.5rem' }}>{new Date(item.expiryDate).toLocaleDateString()}</td>
                                    <td style={{ padding: '0.5rem' }}>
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

                        {/* Barcode Scanner Section */}
                        <div style={{ marginBottom: '1.5rem' }}>
                            <button
                                type="button"
                                onClick={toggleScanner}
                                style={{
                                    width: '100%',
                                    padding: '1rem',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '0.5rem',
                                    backgroundColor: scannerActive ? '#ffcdd2' : '#e8f5e9',
                                    border: `2px solid ${scannerActive ? '#f44336' : '#2e7d32'}`,
                                    borderRadius: '6px',
                                    cursor: 'pointer',
                                    fontWeight: 500,
                                    color: scannerActive ? '#c62828' : '#2e7d32',
                                    transition: 'all 0.2s'
                                }}
                            >
                                <Barcode size={24} />
                                {scannerActive ? 'Stop Scanner' : 'Scan Barcode'}
                            </button>
                            {scanResult && (
                                <div style={{
                                    marginTop: '0.5rem',
                                    padding: '0.75rem',
                                    backgroundColor: '#e3f2fd',
                                    borderRadius: '4px',
                                    fontSize: '0.85rem',
                                    color: '#1565c0',
                                    textAlign: 'center'
                                }}>
                                    {scanResult}
                                </div>
                            )}
                        </div>

                        {/* Scanner Video (hidden, only shows when active) */}
                        {scannerActive && (
                            <div style={{
                                marginBottom: '1rem',
                                border: '2px solid #2e7d32',
                                borderRadius: '6px',
                                overflow: 'hidden',
                                backgroundColor: '#000'
                            }}>
                                <div ref={videoRef} style={{ width: '100%', height: '300px' }}></div>
                            </div>
                        )}

                        {/* Scanned Data Preview */}
                        {scannedData && (
                            <div style={{
                                marginBottom: '1rem',
                                padding: '1rem',
                                backgroundColor: '#f5f5f5',
                                borderRadius: '6px',
                                border: '1px solid #e0e0e0'
                            }}>
                                <h4 style={{ margin: '0 0 0.5rem 0', color: '#2e7d32' }}>✓ Scanned Data</h4>
                                <p style={{ margin: '0.25rem 0', fontSize: '0.9rem' }}>
                                    <strong>Barcode:</strong> {scannedData.barcode}
                                </p>
                                <p style={{ margin: '0.25rem 0', fontSize: '0.9rem' }}>
                                    <strong>Detected:</strong> {scannedData.name}
                                </p>
                            </div>
                        )}

                        <form onSubmit={handleAddItem}>
                            <div className="input-group">
                                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    Barcode (Optional) <Barcode size={16} style={{ color: '#2e7d32' }} />
                                </label>
                                <input
                                    type="text"
                                    className="input-field"
                                    placeholder="Enter barcode number (e.g., 8901234567001)"
                                    value={barcode}
                                    onChange={handleBarcodeInput}
                                />
                                {barcode && barcodeItems.length > 0 && (
                                    <div style={{
                                        marginTop: '0.5rem',
                                        padding: '0.5rem',
                                        backgroundColor: '#e8f5e9',
                                        borderRadius: '4px',
                                        border: '1px solid #2e7d32'
                                    }}>
                                        <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.85rem', fontWeight: 500, color: '#2e7d32' }}>
                                            ✓ Found {barcodeItems.length} item(s) for this barcode:
                                        </p>
                                        {barcodeItems.map((item, idx) => (
                                            <button
                                                key={idx}
                                                type="button"
                                                onClick={() => selectBarcodeItem(item)}
                                                style={{
                                                    display: 'block',
                                                    width: '100%',
                                                    padding: '0.5rem',
                                                    marginBottom: idx < barcodeItems.length - 1 ? '0.5rem' : 0,
                                                    background: '#fff',
                                                    border: '1px solid #2e7d32',
                                                    borderRadius: '4px',
                                                    cursor: 'pointer',
                                                    textAlign: 'left',
                                                    fontSize: '0.9rem',
                                                    transition: 'all 0.2s'
                                                }}
                                                onMouseEnter={(e) => {
                                                    e.target.style.backgroundColor = '#f0f8f4';
                                                    e.target.style.fontWeight = '500';
                                                }}
                                                onMouseLeave={(e) => {
                                                    e.target.style.backgroundColor = '#fff';
                                                    e.target.style.fontWeight = 'normal';
                                                }}
                                            >
                                                <strong>{item.name}</strong> • {item.category} • {item.unit}
                                            </button>
                                        ))}
                                    </div>
                                )}
                                {barcode && barcodeItems.length === 0 && (
                                    <div style={{
                                        marginTop: '0.5rem',
                                        padding: '0.5rem',
                                        backgroundColor: '#fff3e0',
                                        borderRadius: '4px',
                                        border: '1px solid #f57c00',
                                        fontSize: '0.85rem',
                                        color: '#e65100'
                                    }}>
                                        ⚠ No items found for this barcode. Select from predefined items below.
                                    </div>
                                )}
                            </div>

                            <div className="input-group">
                                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    Item Name <ChevronDown size={16} style={{ color: '#2e7d32' }} />
                                </label>
                                <select
                                    className="input-field"
                                    value={newItem.name}
                                    onChange={(e) => {
                                        const selectedItem = e.target.value;
                                        if (selectedItem) {
                                            const item = predefinedItems.find(i => i.name === selectedItem);
                                            setNewItem({ 
                                                ...newItem, 
                                                name: selectedItem,
                                                category: item ? item.category : newItem.category,
                                                unit: item ? item.unit : newItem.unit
                                            });
                                            setManualCategory(false);
                                        } else {
                                            setNewItem({ ...newItem, name: '' });
                                        }
                                    }}
                                    required
                                    style={{ cursor: 'pointer' }}
                                >
                                    <option value="">-- Select Item --</option>
                                    <optgroup label="Dairy">
                                        {predefinedItems.filter(i => i.category === 'Dairy').map(item => (
                                            <option key={item.name} value={item.name}>{item.name}</option>
                                        ))}
                                    </optgroup>
                                    <optgroup label="Meat & Protein">
                                        {predefinedItems.filter(i => i.category === 'Meat & Protein').map(item => (
                                            <option key={item.name} value={item.name}>{item.name}</option>
                                        ))}
                                    </optgroup>
                                    <optgroup label="Grains & Cereals">
                                        {predefinedItems.filter(i => i.category === 'Grains & Cereals').map(item => (
                                            <option key={item.name} value={item.name}>{item.name}</option>
                                        ))}
                                    </optgroup>
                                    <optgroup label="Vegetables">
                                        {predefinedItems.filter(i => i.category === 'Vegetables').map(item => (
                                            <option key={item.name} value={item.name}>{item.name}</option>
                                        ))}
                                    </optgroup>
                                    <optgroup label="Fruits">
                                        {predefinedItems.filter(i => i.category === 'Fruits').map(item => (
                                            <option key={item.name} value={item.name}>{item.name}</option>
                                        ))}
                                    </optgroup>
                                    <optgroup label="Oils & Condiments">
                                        {predefinedItems.filter(i => i.category === 'Oils & Condiments').map(item => (
                                            <option key={item.name} value={item.name}>{item.name}</option>
                                        ))}
                                    </optgroup>
                                    <optgroup label="Snacks & Bakery">
                                        {predefinedItems.filter(i => i.category === 'Snacks & Bakery').map(item => (
                                            <option key={item.name} value={item.name}>{item.name}</option>
                                        ))}
                                    </optgroup>
                                    <optgroup label="Beverages">
                                        {predefinedItems.filter(i => i.category === 'Beverages').map(item => (
                                            <option key={item.name} value={item.name}>{item.name}</option>
                                        ))}
                                    </optgroup>
                                    <optgroup label="Frozen Foods">
                                        {predefinedItems.filter(i => i.category === 'Frozen Foods').map(item => (
                                            <option key={item.name} value={item.name}>{item.name}</option>
                                        ))}
                                    </optgroup>
                                </select>
                                {newItem.name && predefinedItems.some(i => i.name === newItem.name) && (
                                    <div style={{
                                        marginTop: '0.5rem',
                                        padding: '0.5rem',
                                        backgroundColor: '#e8f5e9',
                                        borderRadius: '4px',
                                        fontSize: '0.85rem',
                                        color: '#2e7d32',
                                        fontWeight: 500,
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '0.5rem'
                                    }}>
                                        ✓ Valid item - Category: {newItem.category}
                                    </div>
                                )}
                                {newItem.name && !predefinedItems.some(i => i.name === newItem.name) && (
                                    <div style={{
                                        marginTop: '0.5rem',
                                        padding: '0.5rem',
                                        backgroundColor: '#ffebee',
                                        borderRadius: '4px',
                                        fontSize: '0.85rem',
                                        color: '#c62828',
                                        fontWeight: 500,
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '0.5rem'
                                    }}>
                                        ❌ Invalid item! Only select from the dropdown list above.
                                    </div>
                                )}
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
                                    <label>Unit</label>
                                    <select
                                        className="input-field"
                                        value={newItem.unit}
                                        onChange={(e) => setNewItem({ ...newItem, unit: e.target.value })}
                                    >
                                        <option value="pcs">Pieces</option>
                                        <option value="kg">Kg</option>
                                        <option value="g">Grams</option>
                                        <option value="L">Liters</option>
                                        <option value="ml">ml</option>
                                    </select>
                                </div>
                            </div>

                            <div className="input-group">
                                <label>Manufacturing Date</label>
                                <input
                                    type="date"
                                    className="input-field"
                                    value={newItem.manufacturingDate}
                                    onChange={(e) => { 
                                        setManualExpiry(false); 
                                        setNewItem({ ...newItem, manufacturingDate: e.target.value }); 
                                    }}
                                    required
                                />
                            </div>

                            <div className="input-group">
                                <label>Expiry Date (Auto-calculated)</label>
                                <input
                                    type="date"
                                    className="input-field"
                                    value={newItem.expiryDate}
                                    onChange={(e) => { 
                                        setManualExpiry(true); 
                                        setNewItem({ ...newItem, expiryDate: e.target.value }); 
                                    }}
                                    required
                                    style={{
                                        backgroundColor: manualExpiry ? '#fff' : '#f9f9f9',
                                        color: manualExpiry ? '#000' : '#666'
                                    }}
                                />
                                {!manualExpiry && autoExpiry && (
                                    <span style={{ fontSize: '0.75rem', color: '#2e7d32', marginTop: '0.25rem' }}>
                                        Auto-calculated based on item type
                                    </span>
                                )}
                            </div>

                            <div className="input-group">
                                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    Category <ChevronDown size={16} style={{ color: '#2e7d32' }} />
                                </label>
                                <select
                                    className="input-field"
                                    value={newItem.category}
                                    onChange={(e) => { 
                                        setManualCategory(true); 
                                        setNewItem({ ...newItem, category: e.target.value }); 
                                    }}
                                    style={{ cursor: 'pointer' }}
                                >
                                    {getAllCategories().map((cat) => (
                                        <option key={cat} value={cat}>{cat}</option>
                                    ))}
                                    <option value="Uncategorized">Uncategorized</option>
                                </select>
                                {newItem.name && !manualCategory && (
                                    <span style={{ fontSize: '0.75rem', color: '#2e7d32', marginTop: '0.25rem' }}>
                                        ✓ Auto-assigned: {newItem.category}
                                    </span>
                                )}
                            </div>

                            {newItem.name.trim() && newItem.quantity && newItem.manufacturingDate && newItem.expiryDate && (
                                <div style={{ padding: '0.75rem', backgroundColor: '#e8f5e9', border: '1px solid #2e7d32', borderRadius: '4px', marginTop: '0.75rem', textAlign: 'center' }}>
                                    <span style={{ fontSize: '0.85rem', color: '#2e7d32', fontWeight: 500 }}>✓ Ready! Auto-submitting in 1 second...</span>
                                </div>
                            )}

                            <button
                                ref={submitButtonRef}
                                type="submit"
                                className="btn btn-primary"
                                disabled={!newItem.name || !predefinedItems.some(i => i.name === newItem.name)}
                                style={{ 
                                    width: '100%', 
                                    marginTop: '1rem',
                                    opacity: !newItem.name || !predefinedItems.some(i => i.name === newItem.name) ? 0.5 : 1,
                                    cursor: !newItem.name || !predefinedItems.some(i => i.name === newItem.name) ? 'not-allowed' : 'pointer'
                                }}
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
