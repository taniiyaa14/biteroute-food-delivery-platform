import { useEffect, useState } from 'react';
import { useCart } from '../context/CartContext';
import { Search, Flame, Clock, Star, Plus, Check } from 'lucide-react';
import { deliveryApi } from '../services/api';
import './MenuPage.css';

const CATEGORIES = ['All', 'Burgers', 'Pizzas', 'Sushi', 'Desserts', 'Drinks'];

const MenuPage = () => {
  const { addToCart, cartItems } = useCart();
  const [vendors, setVendors] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [selectedVendor, setSelectedVendor] = useState('All');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('default');
  const [loading, setLoading] = useState(true);
  
  // Track temporarily added states for buttons animation
  const [addedIds, setAddedIds] = useState({});

  useEffect(() => {
    const loadMenu = async () => {
      try {
        const [vendorData, itemData] = await Promise.all([
          deliveryApi.vendors(),
          deliveryApi.menuItems(),
        ]);
        setVendors(vendorData);
        setMenuItems(itemData);
      } finally {
        setLoading(false);
      }
    };
    loadMenu();
  }, []);

  const handleAddToCart = (item) => {
    addToCart(item);
    
    // Trigger success animation
    setAddedIds(prev => ({ ...prev, [item.id]: true }));
    setTimeout(() => {
      setAddedIds(prev => ({ ...prev, [item.id]: false }));
    }, 1200);
  };

  // Filter items
  const filteredItems = menuItems.filter(item => {
    const matchesVendor = selectedVendor === 'All' || String(item.vendor) === String(selectedVendor);
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesVendor && matchesCategory && matchesSearch;
  });

  // Sort items
  const sortedItems = [...filteredItems].sort((a, b) => {
    if (sortBy === 'price-low') return a.price - b.price;
    if (sortBy === 'price-high') return b.price - a.price;
    if (sortBy === 'rating') return b.rating - a.rating;
    return 0; // default (no sorting change)
  });

  return (
    <div className="menu-page-container container animate-fade-in">
      {/* Top Banner */}
      <div className="menu-hero glass-panel mb-6">
        <div className="menu-hero-content">
          <span className="promo-badge"><Flame size={14} /> 20% OFF</span>
          <h2>First Order Special Code</h2>
          <p className="text-secondary mt-1">Use promo code <strong className="text-primary">BITESTART</strong> during your checkout details.</p>
        </div>
      </div>

      {/* Filter and Search controls */}
      <div className="menu-controls-wrapper glass-panel mb-6">
        <div className="search-bar-wrapper">
          <Search className="search-icon" size={20} />
          <input 
            type="text" 
            placeholder="Search delicious plates..." 
            className="search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="sort-wrapper">
          <select 
            className="sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="default">Sort: Recommended</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="rating">Rating: Highest First</option>
          </select>
        </div>
      </div>

      <div className="category-scroll-container mb-4">
        <button
          className={`category-badge ${selectedVendor === 'All' ? 'active' : ''}`}
          onClick={() => setSelectedVendor('All')}
        >
          All Vendors
        </button>
        {vendors.map(vendor => (
          <button
            key={vendor.id}
            className={`category-badge ${String(selectedVendor) === String(vendor.id) ? 'active' : ''}`}
            onClick={() => setSelectedVendor(vendor.id)}
          >
            {vendor.name}
          </button>
        ))}
      </div>

      {/* Category filters */}
      <div className="category-scroll-container mb-6">
        {CATEGORIES.map(category => (
          <button
            key={category}
            className={`category-badge ${selectedCategory === category ? 'active' : ''}`}
            onClick={() => setSelectedCategory(category)}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Food Grid */}
      <div className="food-grid">
        {loading ? (
          <div className="no-results glass-panel text-center mt-4">
            <h3>Loading menu...</h3>
            <p className="text-secondary mt-1">Fetching vendors and dishes from the delivery API.</p>
          </div>
        ) : sortedItems.length > 0 ? (
          sortedItems.map(item => {
            const isAdded = addedIds[item.id];
            // Check count in cart
            const cartItem = cartItems.find(i => i.id === item.id);
            const quantityInCart = cartItem ? cartItem.quantity : 0;

            return (
              <div key={item.id} className="food-card glass-panel">
                <div className="food-card-image-wrapper">
                  <img src={item.image} alt={item.name} className="food-image" loading="lazy" />
                  <div className="food-category-tag">{item.category}</div>
                  <div className="quantity-badge vendor-badge">{item.vendor_name}</div>
                  {quantityInCart > 0 && (
                    <div className="quantity-badge">{quantityInCart} in Cart</div>
                  )}
                </div>

                <div className="food-card-details">
                  <div className="food-card-meta">
                    <span className="rating-span"><Star size={14} className="star-icon" /> {item.rating}</span>
                    <span className="eta-span"><Clock size={14} className="clock-icon" /> {item.prep_minutes}-{item.prep_minutes + 5} min</span>
                  </div>
                  <h3>{item.name}</h3>
                  <p className="food-desc">{item.description}</p>
                  
                  <div className="food-card-footer mt-4">
                    <span className="food-price">${Number(item.price).toFixed(2)}</span>
                    <button 
                      onClick={() => handleAddToCart(item)}
                      className={`btn btn-primary btn-small add-cart-btn ${isAdded ? 'success' : ''}`}
                      disabled={isAdded}
                    >
                      {isAdded ? (
                        <>
                          <Check size={16} /> Added
                        </>
                      ) : (
                        <>
                          <Plus size={16} /> Add to Cart
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="no-results glass-panel text-center mt-4">
            <h3>No dishes found 🍕</h3>
            <p className="text-secondary mt-1">Try expanding your search parameters or selecting another category.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MenuPage;
