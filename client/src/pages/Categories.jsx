import { useState, useEffect } from 'react';
import axios from 'axios';
import { getAllCategories } from '../utils/categoryMapping';
import '../index.css';

const Categories = () => {
    const [categories, setCategories] = useState([]);
    const [userCategories, setUserCategories] = useState([]);
    const [items, setItems] = useState([]);
    const [itemCounts, setItemCounts] = useState({});
    const [newCategory, setNewCategory] = useState({ name: '', description: '' });
    const [showForm, setShowForm] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [categoryItems, setCategoryItems] = useState([]);

    const fetchItems = async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) return;
            const res = await axios.get('http://localhost:5000/api/items', {
                headers: { 'x-auth-token': token }
            });
            setItems(res.data);
            
            // Calculate item counts per category
            const counts = {};
            res.data.forEach(item => {
                const cat = item.category || 'Uncategorized';
                counts[cat] = (counts[cat] || 0) + 1;
            });
            setItemCounts(counts);
        } catch (err) {
            console.error('Error fetching items', err);
        }
    };

    const fetchCategories = async () => {
        try {
            // Get user-created categories from server
            const res = await axios.get('http://localhost:5000/api/categories');
            setUserCategories(res.data);

            // Get smart categories from mapping
            const smartCategories = getAllCategories().map(name => ({
                _id: `smart-${name}`,
                name,
                description: 'Smart category for auto-detection',
                userDefined: false,
                isSmartCategory: true
            }));

            // Merge: user categories + smart categories (avoid duplicates)
            const userCategoryNames = res.data.map(c => c.name.toLowerCase());
            const filtered = smartCategories.filter(
                sc => !userCategoryNames.includes(sc.name.toLowerCase())
            );

            setCategories([...res.data, ...filtered]);
        } catch (err) {
            console.error('Error fetching categories', err);
            // Fallback: Show just smart categories
            const smartCategories = getAllCategories().map(name => ({
                _id: `smart-${name}`,
                name,
                description: 'Smart category for auto-detection',
                userDefined: false,
                isSmartCategory: true
            }));
            setCategories(smartCategories);
        }
    };

    useEffect(() => {
        fetchCategories();
        fetchItems();
    }, []);


    const handleChange = (e) => {
        setNewCategory({ ...newCategory, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const user = JSON.parse(localStorage.getItem('user'));
            const payload = { ...newCategory, createdBy: user ? user.id : null };
            await axios.post('http://localhost:5000/api/categories', payload);
            setNewCategory({ name: '', description: '' });
            setShowForm(false);
            fetchCategories();
            fetchItems();
        } catch (err) {
            console.error('Error adding category', err);
            alert('Error adding category');
        }
    };

    const handleItemListClick = (categoryName) => {
        setSelectedCategory(categoryName);
        const itemsInCategory = items.filter(item => (item.category || 'Uncategorized') === categoryName);
        setCategoryItems(itemsInCategory);
    };

    return (
        <div className="page-container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
                <div>
                    <h1 className="page-title">Categories</h1>
                    <p className="page-subtitle">Organize your food items</p>
                    <p style={{ fontSize: '0.9rem', color: '#666', marginTop: '0.5rem' }}>🤖 Smart categories auto-detect items (e.g., milk → Dairy). 👤 Create custom ones below.</p>
                </div>
                <button 
                    onClick={() => setShowForm(!showForm)}
                    className="btn btn-primary" 
                    style={{ height: 'fit-content' }}
                >
                    + Add Category
                </button>
            </div>

            {showForm && (
                <div className="card" style={{ marginBottom: '2rem' }}>
                    <h3 className="section-title">Add New Custom Category</h3>
                    <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '1rem', alignItems: 'end' }}>
                        <div className="input-group" style={{ flex: 1 }}>
                            <label>Name</label>
                            <input
                                type="text"
                                name="name"
                                className="input-field"
                                value={newCategory.name}
                                onChange={handleChange}
                                placeholder="e.g. Organic"
                                required
                            />
                        </div>
                        <div className="input-group" style={{ flex: 2 }}>
                            <label>Description</label>
                            <input
                                type="text"
                                name="description"
                                className="input-field"
                                value={newCategory.description}
                                onChange={handleChange}
                                placeholder="Optional description"
                            />
                        </div>
                        <button type="submit" className="btn btn-primary" style={{ marginBottom: '1rem' }}>
                            Add
                        </button>
                    </form>
                </div>
            )}

            {categories.length > 0 && (
                <div style={{ marginBottom: '1.5rem', padding: '1rem', backgroundColor: '#f0f7f4', borderRadius: '6px', borderLeft: '4px solid #2e7d32' }}>
                    <span style={{ fontSize: '0.9rem', color: '#1b5e20' }}>
                        📊 <strong>{categories.filter(c => c.isSmartCategory).length}</strong> smart categories | <strong>{categories.filter(c => !c.isSmartCategory).length}</strong> custom categories
                    </span>
                </div>
            )}

            <div className="grid">
                {categories.length === 0 ? (
                    <div className="card full-width" style={{ textAlign: 'center', padding: '3rem' }}>
                        <p style={{ color: '#666' }}>Loading categories...</p>
                    </div>
                ) : (
                    categories.map((cat) => {
                        const count = itemCounts[cat.name] || 0;
                        return (
                            <div key={cat._id} className="card">
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                                    <div style={{ flex: 1 }}>
                                        <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>{cat.name}</h3>
                                        <p style={{ color: '#666', fontSize: '0.9rem' }}>{cat.description || 'No description'}</p>
                                    </div>
                                    <div style={{ textAlign: 'right', marginLeft: '1rem' }}>
                                        <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#2e7d32' }}>{count}</div>
                                        <span style={{ fontSize: '0.8rem', color: '#666' }}>item{count !== 1 ? 's' : ''}</span>
                                    </div>
                                </div>
                                <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                    <button
                                        onClick={() => handleItemListClick(cat.name)}
                                        className="badge"
                                        style={{
                                            display: 'inline-block',
                                            padding: '0.25rem 0.75rem',
                                            borderRadius: '4px',
                                            fontSize: '0.75rem',
                                            backgroundColor: cat.isSmartCategory ? '#e3f2fd' : '#e8f5e9',
                                            color: cat.isSmartCategory ? '#1976d2' : '#2e7d32',
                                            fontWeight: 500,
                                            border: 'none',
                                            cursor: 'pointer',
                                            transition: 'all 0.2s'
                                        }}
                                        onMouseOver={(e) => {
                                            e.target.style.opacity = '0.8';
                                            e.target.style.transform = 'scale(1.05)';
                                        }}
                                        onMouseOut={(e) => {
                                            e.target.style.opacity = '1';
                                            e.target.style.transform = 'scale(1)';
                                        }}
                                    >
                                        📋 ItemList
                                    </button>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            {/* ItemList Modal */}
            {selectedCategory && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center',
                    zIndex: 1000
                }}>
                    <div className="card" style={{ width: '90%', maxWidth: '600px', backgroundColor: 'white', maxHeight: '80vh', overflowY: 'auto' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                            <h2 style={{ margin: 0 }}>📋 {selectedCategory}</h2>
                            <button onClick={() => setSelectedCategory(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.5rem' }}>
                                ✕
                            </button>
                        </div>

                        {categoryItems.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '2rem', color: '#666' }}>
                                <p>No items in this category yet.</p>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                {categoryItems.map((item) => (
                                    <div key={item._id} style={{
                                        padding: '1rem',
                                        border: '1px solid #eee',
                                        borderRadius: '6px',
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        backgroundColor: item.status === 'active' ? '#f8fdf6' : '#ffe8e8'
                                    }}>
                                        <div>
                                            <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '1rem' }}>{item.name}</h4>
                                            <p style={{ margin: '0.25rem 0', fontSize: '0.85rem', color: '#666' }}>
                                                <strong>Qty:</strong> {item.quantity} {item.unit}
                                            </p>
                                            <p style={{ margin: '0.25rem 0', fontSize: '0.85rem', color: '#666' }}>
                                                <strong>Expiry:</strong> {new Date(item.expiryDate).toLocaleDateString()}
                                            </p>
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <span style={{
                                                padding: '0.25rem 0.75rem',
                                                borderRadius: '4px',
                                                fontSize: '0.75rem',
                                                backgroundColor: item.status === 'active' ? '#e8f5e9' : '#ffebee',
                                                color: item.status === 'active' ? '#2e7d32' : '#c62828',
                                                fontWeight: 500,
                                                display: 'inline-block'
                                            }}>
                                                {item.status}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Categories;
