import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Menu, X, ShoppingCart, Heart, Scale, Sparkles, Search, SlidersHorizontal,
  Bot, LayoutDashboard, ChevronRight, HelpCircle, FileText, CheckCircle2,
  Trash2, Plus, Minus, Tag, ShieldCheck, Play, ArrowRight, Mic, Moon, Sun,
  TrendingDown, TrendingUp, Bell, Linkedin, Phone, Mail, Globe
} from 'lucide-react';

import { Product, CartItem, SavedBuild } from './types';
import { products as initialProducts } from './data/products';
import { getOptimizedImageUrl } from './utils/imageOptimizer';

// Import our newly created custom modular components
import LithosHero from './components/LithosHero';
import ProductCard from './components/ProductCard';
import StaggeredMenu, { StaggeredMenuItem } from './components/StaggeredMenu';
import NovaPlayStore from './components/NovaPlayStore';

// Collapsible accordion wrapper for mobile filter categories
function CollapsibleFilterSection({ title, children, defaultOpen = false }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-neutral-900 pb-4 mt-2">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex justify-between items-center text-xs text-neutral-400 font-bold uppercase font-mono py-1 cursor-pointer"
      >
        <span>{title}</span>
        <ChevronRight className={`w-3.5 h-3.5 text-neutral-500 transition-transform ${isOpen ? 'rotate-90' : ''}`} />
      </button>
      <motion.div
        initial={false}
        animate={{ height: isOpen ? 'auto' : 0, opacity: isOpen ? 1 : 0 }}
        className="overflow-hidden"
        transition={{ duration: 0.2 }}
      >
        {children}
      </motion.div>
    </div>
  );
}

// Lazy loaded components for lightning-fast initial load speed
const AIChatBot = React.lazy(() => import('./components/AIChatBot'));
const AIPCBuilder = React.lazy(() => import('./components/AIPCBuilder'));
const ProductDetailModal = React.lazy(() => import('./components/ProductDetailModal'));
const UserDashboard = React.lazy(() => import('./components/UserDashboard'));
const ExtraFeatures = React.lazy(() => import('./components/ExtraFeatures'));

export default function App() {
  // Global View States
  const [currentView, setCurrentView] = useState<'geology' | 'store' | 'epoch'>('geology');
  const [storeTab, setStoreTab] = useState<'catalog' | 'builder' | 'dashboard' | 'finance'>('catalog');

  // Products Database State (Admin can add/delete components)
  const [products, setProducts] = useState<Product[]>(initialProducts);

  // Cart, Wishlist, Compare and Saved Builds State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [compareList, setCompareList] = useState<Product[]>([]);
  const [savedBuilds, setSavedBuilds] = useState<SavedBuild[]>([
    {
      id: 'build-default-1',
      name: 'Lithos Obsidian Rig v1',
      purpose: 'AI Development',
      budget: 250000,
      createdAt: '2026-06-25',
      components: {
        processors: initialProducts.find(p => p.id === 'cpu-intel-i9-14900k')!,
        'graphics cards': initialProducts.find(p => p.id === 'gpu-nvidia-rtx-4090')!,
        motherboards: initialProducts.find(p => p.id === 'mb-asus-z790-wifi')!,
        ram: initialProducts.find(p => p.id === 'ram-corsair-ddr5-32')!
      }
    }
  ]);

  // Coupons State (Admin managed)
  const [coupons, setCoupons] = useState<{ code: string; discount: number; active: boolean }[]>([
    { code: 'LITHOS10', discount: 10, active: true },
    { code: 'RIG5', discount: 5, active: true },
    { code: 'BUILDERPRO', discount: 15, active: true }
  ]);

  // Active Promo Discount State
  const [appliedDiscountPercentage, setAppliedDiscountPercentage] = useState<number>(0);
  const [couponCodeInput, setCouponCodeInput] = useState<string>('');
  const [couponStatus, setCouponStatus] = useState<string | null>(null);

  // Navigation Menu / Hamburgers / Slide-outs
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);

  // Search & Filtering State
  const [searchQuery, setSearchQuery] = useState('');
  const [searchSuggestions, setSearchSuggestions] = useState<string[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [activeBrand, setActiveBrand] = useState<string>('All');
  const [voiceSearchActive, setVoiceSearchActive] = useState(false);

  // Selected Detail Modal state
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Lithos AI Activated Popup state & auto-dismissal
  const [showAiActivatedPopup, setShowAiActivatedPopup] = useState(false);

  useEffect(() => {
    const handleAiActivated = () => {
      setShowAiActivatedPopup(true);
    };
    window.addEventListener('lithos-ai-activated', handleAiActivated);
    window.addEventListener('open-lithos-chat', handleAiActivated);
    
    // Auto-trigger on initial load to let user see it immediately
    const initialTimer = setTimeout(() => {
      setShowAiActivatedPopup(true);
    }, 1500);

    return () => {
      window.removeEventListener('lithos-ai-activated', handleAiActivated);
      window.removeEventListener('open-lithos-chat', handleAiActivated);
      clearTimeout(initialTimer);
    };
  }, []);

  useEffect(() => {
    if (showAiActivatedPopup) {
      const dismissTimer = setTimeout(() => {
        setShowAiActivatedPopup(false);
      }, 3000);
      return () => clearTimeout(dismissTimer);
    }
  }, [showAiActivatedPopup]);

  // Refs to track live currentView and storeTab inside interval callback (avoiding closures)
  const currentViewRef = React.useRef(currentView);
  const storeTabRef = React.useRef(storeTab);

  useEffect(() => {
    currentViewRef.current = currentView;
  }, [currentView]);

  useEffect(() => {
    storeTabRef.current = storeTab;
  }, [storeTab]);

  // Ref to track if 20-second threshold has passed
  const popupsAllowedRef = React.useRef(false);
  useEffect(() => {
    const timer = setTimeout(() => {
      popupsAllowedRef.current = true;
    }, 20000);
    return () => clearTimeout(timer);
  }, []);

  // Ref to track the total number of spawned toasts (maximum 4 popups only)
  const toastsSpawnedRef = React.useRef(0);

  // Market Price Toasts Alert state
  const [marketToasts, setMarketToasts] = useState<{
    id: string;
    productName: string;
    price: number;
    lastPrice: number;
    direction: 'up' | 'down';
    percentage: number;
  }[]>([]);

  // Sleek Custom Toast Notifications state
  const [toasts, setToasts] = useState<{ id: string; message: string; type: 'info' | 'success' | 'warning' }[]>([]);

  const showToast = (message: string, type: 'info' | 'success' | 'warning' = 'info') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  // Real-time Pricing Fluctuation Engine
  useEffect(() => {
    const interval = setInterval(() => {
      // Pick 1 to 2 random products to fluctuate
      const countToUpdate = Math.random() > 0.5 ? 2 : 1;
      
      setProducts(prevProducts => {
        if (prevProducts.length === 0) return prevProducts;
        
        // Make a copy of the products array
        const updated = [...prevProducts];
        
        for (let i = 0; i < countToUpdate; i++) {
          const randomIndex = Math.floor(Math.random() * updated.length);
          const p = updated[randomIndex];
          
          // -1.4% to +1.2% fluctuation
          const percent = (Math.random() * 2.6 - 1.4) / 100;
          const delta = Math.round(p.price * percent);
          
          if (delta === 0) continue;
          
          const nextPrice = p.price + delta;
          
          // Keep bounded relative to originalPrice
          const minAllowed = Math.round(p.originalPrice * 0.72);
          const maxAllowed = Math.round(p.originalPrice * 1.15);
          
          if (nextPrice < minAllowed || nextPrice > maxAllowed) {
            continue;
          }
          
          const lastChangeVal = Math.abs(delta);
          const directionVal = delta > 0 ? 'up' : 'down';
          const pct = Math.round((lastChangeVal / p.price) * 1000) / 10;
          
          // Record change on this product
          updated[randomIndex] = {
            ...p,
            lastPrice: p.price,
            price: nextPrice,
            lastChange: lastChangeVal,
            lastChangeDirection: directionVal,
            lastChangeTime: Date.now()
          };

          // Push to market toaster if it's a noteworthy change (> 0.4%)
          if (pct >= 0.4) {
            // ONLY spawn toast if 20s elapsed, under 4 spawned total, and actively on store catalog
            if (
              popupsAllowedRef.current &&
              toastsSpawnedRef.current < 4 &&
              currentViewRef.current === 'store' &&
              storeTabRef.current === 'catalog'
            ) {
              toastsSpawnedRef.current += 1;
              const toastId = `${p.id}-${Date.now()}-${i}`;
              const newToast = {
                id: toastId,
                productName: p.name,
                price: nextPrice,
                lastPrice: p.price,
                direction: directionVal,
                percentage: pct
              };
              
              setMarketToasts(prev => {
                // Limit to max 3 concurrent alerts
                const filtered = prev.filter(t => t.productName !== p.name);
                return [...filtered.slice(-2), newToast];
              });
              
              // Auto remove after 4.5 seconds
              setTimeout(() => {
                setMarketToasts(prev => prev.filter(t => t.id !== toastId));
              }, 4500);
            }
          }
        }
        
        return updated;
      });
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  // Synchronize dynamic price updates into cart, wishlist, and compareList
  useEffect(() => {
    setCart(prev => prev.map(item => {
      const latest = products.find(p => p.id === item.product.id);
      if (latest && latest.price !== item.product.price) {
        return { ...item, product: latest };
      }
      return item;
    }));
    setWishlist(prev => prev.map(item => {
      const latest = products.find(p => p.id === item.id);
      return latest || item;
    }));
    setCompareList(prev => prev.map(item => {
      const latest = products.find(p => p.id === item.id);
      return latest || item;
    }));
  }, [products]);

  // Synchronize search suggestions as user types
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchSuggestions([]);
      return;
    }
    const filtered = products
      .filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()))
      .map(p => p.name)
      .slice(0, 5);
    setSearchSuggestions(filtered);
  }, [searchQuery, products]);

  // Category and Brand lists dynamically extracted (useMemo to prevent lag)
  const categoriesList = useMemo(() => ['All', ...Array.from(new Set(products.map(p => p.category)))], [products]);
  const brandsList = useMemo(() => ['All', ...Array.from(new Set(products.map(p => p.brand)))], [products]);

  // Create category menu items for GSAP StaggeredMenu
  const categoryMenuItems = useMemo<StaggeredMenuItem[]>(() => {
    return categoriesList.map((cat) => ({
      label: cat,
      ariaLabel: `Filter by ${cat}`,
      onClick: () => {
        setActiveCategory(cat);
        showToast(`Filtered by ${cat}`, 'success');
      }
    }));
  }, [categoriesList]);

  // Create brand menu items for GSAP StaggeredMenu
  const brandMenuItems = useMemo<StaggeredMenuItem[]>(() => {
    return brandsList.map((br) => ({
      label: br,
      ariaLabel: `Filter by brand ${br}`,
      onClick: () => {
        setActiveBrand(br);
        showToast(`Filtered by brand ${br}`, 'success');
      }
    }));
  }, [brandsList]);

  // Filtered Products List based on query + selected sidebar filters (useMemo prevents lagging on keystrokes/animation)
  const filteredProducts = useMemo(() => {
    const lowerQuery = searchQuery.toLowerCase();
    return products.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(lowerQuery) ||
        p.brand.toLowerCase().includes(lowerQuery) ||
        p.category.toLowerCase().includes(lowerQuery);
      const matchesCategory = activeCategory === 'All' || p.category === activeCategory;
      const matchesBrand = activeBrand === 'All' || p.brand === activeBrand;
      return matchesSearch && matchesCategory && matchesBrand;
    });
  }, [products, searchQuery, activeCategory, activeBrand]);

  // Shopping Cart calculations
  const cartSubtotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const cartDiscountAmount = Math.round(cartSubtotal * (appliedDiscountPercentage / 100));
  const cartTotal = cartSubtotal - cartDiscountAmount;

  // Cart modifiers (useCallback to avoid changing child component props)
  const handleAddToCart = useCallback((product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item => item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { product, quantity: 1 }];
    });
    // Trigger notification or open cart brief
    setCartOpen(true);
  }, []);

  const handleUpdateQuantity = useCallback((productId: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.product.id === productId) {
        const newQty = item.quantity + delta;
        return newQty > 0 ? { ...item, quantity: newQty } : item;
      }
      return item;
    }).filter(item => item.quantity > 0));
  }, []);

  const handleRemoveFromCart = useCallback((productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  }, []);

  // Wishlist modifier (useCallback to avoid changing child component props)
  const handleToggleWishlist = useCallback((product: Product) => {
    setWishlist(prev => {
      const exists = prev.find(p => p.id === product.id);
      if (exists) {
        return prev.filter(p => p.id !== product.id);
      }
      return [...prev, product];
    });
  }, []);

  // Comparison drawer modifier (useCallback to avoid changing child component props)
  const handleToggleCompare = useCallback((product: Product) => {
    setCompareList(prev => {
      const exists = prev.find(p => p.id === product.id);
      if (exists) {
        return prev.filter(p => p.id !== product.id);
      }
      if (prev.length >= 4) {
        showToast('You can compare a maximum of 4 products side-by-side.', 'warning');
        return prev;
      }
      return [...prev, product];
    });
    setCompareOpen(true);
  }, []);

  // Apply dynamic promo coupon
  const handleApplyCouponCode = (customPercentage?: number) => {
    if (customPercentage !== undefined) {
      setAppliedDiscountPercentage(customPercentage);
      setCouponStatus('Voucher applied!');
      return;
    }

    const matched = coupons.find(c => c.code === couponCodeInput.toUpperCase() && c.active);
    if (matched) {
      setAppliedDiscountPercentage(matched.discount);
      setCouponStatus(`Success! ${matched.discount}% Discount Registered.`);
    } else {
      setCouponStatus('Incompatible or expired code.');
    }
  };

  // Save an AI Custom PC Build to dashboard
  const handleAddBuildToDashboard = (components: Record<string, Product>) => {
    const newBuild: SavedBuild = {
      id: `build-user-${Date.now()}`,
      name: `My Custom AI ${purposeToTitle(storeTab)} Rig`,
      purpose: 'Custom Hardware Allocation',
      budget: Object.values(components).reduce((sum, c) => sum + c.price, 0),
      createdAt: new Date().toISOString().split('T')[0],
      components
    };
    setSavedBuilds(prev => [newBuild, ...prev]);
    setStoreTab('dashboard');
    showToast('Build saved successfully to your Lithos Dashboard!', 'success');
  };

  const purposeToTitle = (tab: string) => {
    return 'Optimized';
  };

  // Simulated Voice search
  const handleTriggerVoiceSearch = () => {
    setVoiceSearchActive(true);
    setTimeout(() => {
      setSearchQuery('GeForce RTX');
      setVoiceSearchActive(false);
    }, 2000);
  };

  const isEpoch = currentView === 'epoch';

  return (
    <div className={`min-h-screen tracking-[-0.02em] transition-colors duration-500 ${
      isEpoch
        ? 'bg-[#0a0a0c] text-neutral-100 selection:bg-rose-500/20 selection:text-white'
        : 'bg-black text-white selection:bg-[#ff073a]/30 selection:text-white'
    }`} style={{ fontFamily: "'Inter', sans-serif" }}>
      
      {/* 1. Standard Navigation (Fixed overlay across both segments) */}
      <nav className={`fixed top-0 left-0 right-0 z-[100] flex items-center justify-between p-4 sm:p-5 transition-colors duration-300 ${
        isEpoch
          ? 'bg-[#0a0a0c]/85 backdrop-blur-md border-b border-neutral-900/60 shadow-xs'
          : 'bg-neutral-950/80 backdrop-blur-md border-b border-neutral-900/60'
      }`}>
        
        {/* Left Logo wordmark */}
        <div
          onClick={() => setCurrentView('epoch')}
          className="flex items-center gap-2.5 cursor-pointer group"
        >
          {/* Exact specified SVG Logo path */}
          <svg className="w-6.5 h-6.5 transform group-hover:rotate-12 transition-transform duration-300" viewBox="0 0 256 256" fill={isEpoch ? "#6366f1" : "#ffffff"}>
            <path d="M 256 256 L 128 256 L 0 128 L 128 128 Z M 256 128 L 128 128 L 0 0 L 128 0 Z" />
          </svg>
          <span className={`text-2xl font-playfair italic transition-colors ${isEpoch ? 'text-indigo-400' : 'text-white'}`}>Lithos</span>
        </div>

        {/* Center Pill - Geology Navigation links */}
        <div className={`hidden md:flex absolute left-1/2 -translate-x-1/2 backdrop-blur-md rounded-full px-2.5 py-1.5 items-center gap-1 border transition-colors ${
          isEpoch
            ? 'bg-neutral-950/60 border-neutral-900'
            : 'bg-white/5 border-white/10'
        }`}>
          <button
            onClick={() => { setCurrentView('geology'); setMobileMenuOpen(false); }}
            className={`px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
              currentView === 'geology'
                ? 'bg-white text-black font-semibold shadow-sm'
                : isEpoch
                  ? 'text-neutral-400 hover:bg-white/10 hover:text-white'
                  : 'text-white/80 hover:bg-white/10 hover:text-white'
            }`}
          >
            Earth Geology
          </button>
          <button
            onClick={() => { setCurrentView('store'); setStoreTab('catalog'); setMobileMenuOpen(false); }}
            className={`px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
              currentView === 'store' && storeTab === 'catalog'
                ? 'bg-[#ff073a] text-white font-semibold'
                : isEpoch
                  ? 'text-neutral-400 hover:bg-white/10 hover:text-white'
                  : 'text-white/80 hover:bg-white/10 hover:text-white'
            }`}
          >
            Silicon Store
          </button>
          <button
            onClick={() => { setCurrentView('store'); setStoreTab('builder'); setMobileMenuOpen(false); }}
            className={`px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
              currentView === 'store' && storeTab === 'builder'
                ? 'bg-neutral-800 text-white font-semibold border border-neutral-700'
                : isEpoch
                  ? 'text-neutral-400 hover:bg-white/10 hover:text-white'
                  : 'text-white/80 hover:bg-white/10 hover:text-white'
            }`}
          >
            AI Builder
          </button>
          <button
            onClick={() => { setCurrentView('epoch'); setMobileMenuOpen(false); }}
            className={`px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
              currentView === 'epoch'
                ? 'bg-indigo-600 text-white font-semibold shadow-sm shadow-indigo-500/10'
                : isEpoch
                  ? 'text-neutral-400 hover:bg-white/10 hover:text-white'
                  : 'text-white/80 hover:bg-white/10 hover:text-white'
            }`}
          >
            NovaPlay
          </button>
        </div>

        {/* Right Dashboard controls */}
        <div className="flex items-center gap-3">
          {currentView === 'store' && (
            <>
              {/* Compare drawer trigger */}
              {compareList.length > 0 && (
                <button
                  onClick={() => setCompareOpen(true)}
                  className="bg-emerald-600/10 border border-emerald-500/30 text-emerald-500 hover:bg-emerald-600 hover:text-white p-2.5 rounded-full transition-all cursor-pointer relative"
                  title="Compare Items"
                >
                  <Scale className="w-4 h-4" />
                  <span className="absolute -top-1 -right-1 bg-emerald-500 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center font-mono">
                    {compareList.length}
                  </span>
                </button>
              )}

              {/* Shopping Cart button */}
              <button
                onClick={() => setCartOpen(true)}
                className="bg-neutral-900 border border-neutral-800 text-white hover:border-neutral-700 p-2.5 rounded-full transition-all cursor-pointer relative"
              >
                <ShoppingCart className="w-4 h-4" />
                {cart.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[#ff073a] text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center font-mono">
                    {cart.reduce((sum, item) => sum + item.quantity, 0)}
                  </span>
                )}
              </button>
            </>
          )}

          {/* About & Contact buttons */}
          <button
            onClick={() => setAboutOpen(true)}
            className="hidden lg:block text-xs font-bold text-neutral-400 hover:text-[#ff073a] uppercase tracking-wider transition-colors cursor-pointer px-2"
          >
            About Us
          </button>
          <button
            onClick={() => setContactOpen(true)}
            className="hidden lg:block text-xs font-bold text-neutral-400 hover:text-[#ff073a] uppercase tracking-wider transition-colors cursor-pointer px-2 border-r border-neutral-800 pr-4"
          >
            Contact Us
          </button>

          {/* Core Desktop Action Button */}
          <button
            onClick={() => {
              setCurrentView('store');
              setStoreTab('dashboard');
            }}
            className="hidden md:block bg-white text-black hover:bg-neutral-100 text-xs font-bold px-5 py-2 rounded-full cursor-pointer transition-all uppercase tracking-wide"
          >
            My Account
          </button>

          {/* Mobile hamburger menu */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden text-white p-2 hover:bg-neutral-900 rounded-xl cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {/* 2. Mobile Nav Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-x-0 top-[60px] bg-neutral-950 border-b border-neutral-900 z-50 p-6 flex flex-col gap-4 md:hidden"
          >
            <div className="space-y-1.5">
              <span className="text-[9px] text-neutral-500 font-bold uppercase tracking-wider font-mono">PORTALS</span>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => { setCurrentView('geology'); setMobileMenuOpen(false); }}
                  className={`py-3 rounded-xl text-center text-xs font-bold uppercase tracking-wider border cursor-pointer ${
                    currentView === 'geology' ? 'bg-white text-black border-white' : 'border-neutral-800 text-neutral-400'
                  }`}
                >
                  Earth Geology
                </button>
                <button
                  onClick={() => { setCurrentView('store'); setStoreTab('catalog'); setMobileMenuOpen(false); }}
                  className={`py-3 rounded-xl text-center text-xs font-bold uppercase tracking-wider border cursor-pointer ${
                    currentView === 'store' && storeTab === 'catalog' ? 'bg-[#ff073a] text-white border-[#ff073a]' : 'border-neutral-800 text-neutral-400'
                  }`}
                >
                  Silicon Store
                </button>
                <button
                  onClick={() => { setCurrentView('epoch'); setMobileMenuOpen(false); }}
                  className={`py-3 rounded-xl text-center text-xs font-bold uppercase tracking-wider border cursor-pointer ${
                    currentView === 'epoch' ? 'bg-indigo-600 text-white border-indigo-600' : 'border-neutral-800 text-neutral-400'
                  }`}
                >
                  NovaPlay
                </button>
              </div>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-neutral-900">
              <span className="text-[9px] text-neutral-500 font-bold uppercase tracking-wider font-mono font-black">STORE SECTIONS</span>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  onClick={() => { setCurrentView('store'); setStoreTab('builder'); setMobileMenuOpen(false); }}
                  className="p-3 bg-neutral-900 hover:bg-neutral-850 rounded-xl font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-[#ff073a]" /> AI PC Builder
                </button>
                <button
                  onClick={() => { setCurrentView('store'); setStoreTab('dashboard'); setMobileMenuOpen(false); }}
                  className="p-3 bg-neutral-900 hover:bg-neutral-850 rounded-xl font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <LayoutDashboard className="w-4 h-4" /> My Dashboard
                </button>
                <button
                  onClick={() => { setCurrentView('store'); setStoreTab('finance'); setMobileMenuOpen(false); }}
                  className="p-3 bg-neutral-900 hover:bg-neutral-850 rounded-xl font-bold flex items-center justify-center gap-2 cursor-pointer col-span-2"
                >
                  Finance & EMI
                </button>
              </div>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-neutral-900">
              <span className="text-[9px] text-neutral-500 font-bold uppercase tracking-wider font-mono font-black">INFORMATION</span>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  onClick={() => { setAboutOpen(true); setMobileMenuOpen(false); }}
                  className="p-3 bg-neutral-900 hover:bg-neutral-850 text-neutral-300 rounded-xl font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  About Us
                </button>
                <button
                  onClick={() => { setContactOpen(true); setMobileMenuOpen(false); }}
                  className="p-3 bg-neutral-900 hover:bg-neutral-850 text-neutral-300 rounded-xl font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  Contact Us
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. Main Views router */}
      <div className="pt-[72px] overflow-hidden">
        <AnimatePresence mode="wait">
          {currentView === 'geology' ? (
            /* Geology Experience Hero with circular spotlight reveal layer */
            <motion.div
              key="geology"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
              <LithosHero
                onStartDigging={() => {
                  setCurrentView('store');
                  setStoreTab('catalog');
                }}
                onExploreTech={() => {
                  setCurrentView('store');
                  setStoreTab('catalog');
                }}
              />
            </motion.div>
          ) : currentView === 'epoch' ? (
            /* The NovaPlay Storefront Platform */
            <motion.div
              key="epoch"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
              <NovaPlayStore
                onNavigateView={(view, tab) => {
                  setCurrentView(view);
                  if (tab) setStoreTab(tab);
                }}
              />
            </motion.div>
          ) : (
            /* Silicon E-Commerce Store Panel */
            <motion.div
              key="store"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="px-4 sm:px-6 md:px-8 py-8 space-y-8 max-w-7xl mx-auto"
            >
              
              {/* Header Switch row */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-neutral-900 pb-5">
                <div>
                  <span className="text-neutral-500 text-xs font-bold uppercase tracking-wider font-mono">
                    Silicon Layers / Lithos Tech Store
                  </span>
                  <h1 className="text-white text-2xl sm:text-3xl font-bold tracking-tight font-playfair italic">
                    High-Performance Custom Hardware
                  </h1>
                </div>

                {/* Sub-Tabs Selector */}
                <div className="flex flex-wrap gap-1 bg-neutral-950 p-1.5 rounded-2xl border border-neutral-900">
                  {([
                    { id: 'catalog', label: 'E-Store' },
                    { id: 'builder', label: 'AI Builder' },
                    { id: 'finance', label: 'EMI Finance' },
                    { id: 'dashboard', label: 'Dashboard' }
                  ] as const).map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setStoreTab(tab.id)}
                      className={`text-xs font-bold px-4 py-2 rounded-xl transition-all cursor-pointer ${
                        storeTab === tab.id
                          ? 'bg-[#ff073a] text-white shadow-md'
                          : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sub-Tab content routing router */}
              <div className="space-y-8 min-h-[400px]">
                <AnimatePresence mode="wait">
                  {/* TAB 1: E-Store Catalog */}
                  {storeTab === 'catalog' && (
                    <motion.div
                      key="catalog"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                      className="grid grid-cols-1 lg:grid-cols-4 gap-8"
                    >
                      {/* Left Sidebar Filters - Persistently expanded on Desktop, hidden on Mobile */}
                      <div className="hidden lg:block lg:col-span-1 space-y-6">
                        {/* Search Field */}
                        <div className="space-y-2 relative">
                          <label className="text-xs text-neutral-400 font-bold uppercase font-mono">Search Hardware</label>
                          <div className="flex gap-2">
                            <div className="relative flex-1">
                              <input
                                type="text"
                                placeholder="Search processors, GPUs..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full bg-neutral-950 border border-neutral-900 focus:border-[#ff073a] text-white rounded-xl py-2.5 pl-9.5 pr-4 text-xs focus:outline-none transition-all"
                              />
                              <Search className="absolute left-3.5 top-3 w-3.5 h-3.5 text-neutral-500" />
                              
                              {/* Search suggestions box */}
                              {searchSuggestions.length > 0 && (
                                <div className="absolute left-0 right-0 top-full mt-1.5 bg-neutral-950 border border-neutral-900 rounded-xl p-2 z-50 shadow-2xl space-y-1">
                                  {searchSuggestions.map((suggestion) => (
                                    <button
                                      key={suggestion}
                                      onClick={() => { setSearchQuery(suggestion); setSearchSuggestions([]); }}
                                      className="w-full text-left text-xs text-neutral-400 hover:text-white hover:bg-neutral-900 py-1.5 px-2.5 rounded-lg transition-colors cursor-pointer"
                                    >
                                      {suggestion}
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>
                            <button
                              onClick={handleTriggerVoiceSearch}
                              className={`p-2.5 rounded-xl border cursor-pointer transition-all ${
                                voiceSearchActive
                                  ? 'bg-[#ff073a] border-[#ff073a] text-white animate-pulse'
                                  : 'bg-neutral-950 border-neutral-900 text-neutral-400 hover:text-white'
                              }`}
                              title="Simulate Voice Search"
                            >
                              <Mic className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {/* Category List Filters */}
                        <div className="space-y-2.5">
                          <label className="text-xs text-neutral-400 font-bold uppercase font-mono">Filter by Category</label>
                          <div className="bg-neutral-950 border border-neutral-900/60 p-4 rounded-2xl flex flex-col gap-3">
                            <div className="flex justify-between items-center">
                              <span className="text-xs text-neutral-400 font-medium">Selected Category:</span>
                              <span className="text-[10px] bg-[#ff073a]/10 text-[#ff073a] px-2 py-0.5 rounded font-mono font-bold uppercase tracking-wider border border-[#ff073a]/20">
                                {activeCategory}
                              </span>
                            </div>
                            
                            {/* StaggeredMenu Category Trigger Box */}
                            <div className="relative h-11 w-full bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 hover:border-[#ff073a]/40 rounded-xl overflow-hidden pointer-events-auto transition-all duration-200 shadow-inner">
                              <StaggeredMenu
                                className="category-filter-menu"
                                displayLogo={false}
                                items={categoryMenuItems}
                                displaySocials={false}
                                displayItemNumbering={true}
                                accentColor="#ff073a"
                                colors={['#101010', '#ff073a', '#080808']}
                                menuButtonColor="#ffffff"
                                openMenuButtonColor="#ff073a"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Brand List Filters */}
                        <div className="space-y-2.5">
                          <label className="text-xs text-neutral-400 font-bold uppercase font-mono">Filter by Brand</label>
                          <div className="bg-neutral-950 border border-neutral-900/60 p-4 rounded-2xl flex flex-col gap-3">
                            <div className="flex justify-between items-center">
                              <span className="text-xs text-neutral-400 font-medium">Selected Brand:</span>
                              <span className="text-[10px] bg-[#ff073a]/10 text-[#ff073a] px-2 py-0.5 rounded font-mono font-bold uppercase tracking-wider border border-[#ff073a]/20">
                                {activeBrand}
                              </span>
                            </div>
                            
                            {/* StaggeredMenu Brand Trigger Box */}
                            <div className="relative h-11 w-full bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 hover:border-[#ff073a]/40 rounded-xl overflow-hidden pointer-events-auto transition-all duration-200 shadow-inner">
                              <StaggeredMenu
                                className="category-filter-menu"
                                displayLogo={false}
                                items={brandMenuItems}
                                displaySocials={false}
                                displayItemNumbering={true}
                                accentColor="#ff073a"
                                colors={['#101010', '#ff073a', '#080808']}
                                menuButtonColor="#ffffff"
                                openMenuButtonColor="#ff073a"
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Right Products Catalog Grid */}
                      <div className="lg:col-span-3 space-y-6">
                        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 text-xs text-neutral-500 font-mono font-bold">
                          <span>SHOWING {filteredProducts.length} DISCOVERABLE MINERAL COMPILATIONS</span>
                          <div className="flex items-center gap-2 self-start sm:self-auto">
                            <button
                              onClick={() => setMobileFiltersOpen(true)}
                              className="lg:hidden flex items-center gap-1.5 px-3 py-2 bg-neutral-900 border border-neutral-800 text-neutral-200 hover:text-white rounded-xl text-xs cursor-pointer transition-colors"
                            >
                              <SlidersHorizontal className="w-3.5 h-3.5 text-[#ff073a]" />
                              <span>Filters</span>
                            </button>
                            <span className="hidden sm:inline text-neutral-800">|</span>
                            <span>ASCENDING PRIORITY INDICES</span>
                          </div>
                        </div>

                        {filteredProducts.length > 0 ? (
                          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                            {filteredProducts.map((product) => (
                              <ProductCard
                                key={product.id}
                                product={product}
                                onAddToCart={handleAddToCart}
                                onAddToWishlist={handleToggleWishlist}
                                onAddToCompare={handleToggleCompare}
                                onSelectProduct={setSelectedProduct}
                                isWishlisted={wishlist.some(p => p.id === product.id)}
                                isCompared={compareList.some(p => p.id === product.id)}
                              />
                            ))}
                          </div>
                        ) : (
                          <div className="h-64 border border-dashed border-neutral-900 rounded-3xl flex flex-col items-center justify-center text-center p-6">
                            <SlidersHorizontal className="w-8 h-8 text-neutral-600 mb-2" />
                            <h3 className="text-white font-bold text-sm">No Hardware Matches Your Filter</h3>
                            <p className="text-neutral-500 text-xs mt-1">Try broadening your search metrics or resetting filters.</p>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}

                  {/* TAB 2: AI PC Builder */}
                  {storeTab === 'builder' && (
                    <motion.div
                      key="builder"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <React.Suspense fallback={
                        <div className="flex flex-col items-center justify-center py-20">
                          <div className="w-8 h-8 border-2 border-neutral-800 border-t-[#ff073a] rounded-full animate-spin mb-4"></div>
                          <span className="text-xs text-neutral-500 font-mono uppercase tracking-widest animate-pulse">Assembling Intel-AMD Engine...</span>
                        </div>
                      }>
                        <AIPCBuilder
                          onAddToBuild={handleAddBuildToDashboard}
                          onAddToCart={handleAddToCart}
                          onShowNotification={showToast}
                        />
                      </React.Suspense>
                    </motion.div>
                  )}

                  {/* TAB 3: EMI Finance Calculator */}
                  {storeTab === 'finance' && (
                    <motion.div
                      key="finance"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <React.Suspense fallback={
                        <div className="flex flex-col items-center justify-center py-20">
                          <div className="w-8 h-8 border-2 border-neutral-800 border-t-[#ff073a] rounded-full animate-spin mb-4"></div>
                          <span className="text-xs text-neutral-500 font-mono uppercase tracking-widest animate-pulse">Preparing EMI Ledger...</span>
                        </div>
                      }>
                        <ExtraFeatures
                          cartTotal={cartTotal}
                          coupons={coupons}
                          onApplyCoupon={handleApplyCouponCode}
                          onShowNotification={showToast}
                          products={products}
                          onAddToCart={handleAddToCart}
                        />
                      </React.Suspense>
                    </motion.div>
                  )}

                  {/* TAB 4: User Profile Dashboard */}
                  {storeTab === 'dashboard' && (
                    <motion.div
                      key="dashboard"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <React.Suspense fallback={
                        <div className="flex flex-col items-center justify-center py-20">
                          <div className="w-8 h-8 border-2 border-neutral-800 border-t-[#ff073a] rounded-full animate-spin mb-4"></div>
                          <span className="text-xs text-neutral-500 font-mono uppercase tracking-widest animate-pulse">Syncing User Repositories...</span>
                        </div>
                      }>
                        <UserDashboard
                          wishlist={wishlist}
                          savedBuilds={savedBuilds}
                          onRemoveFromWishlist={handleToggleWishlist}
                          onLoadBuild={(components) => {
                            // Populate cart with all build items with 1-click
                            Object.values(components).forEach(p => handleAddToCart(p as Product));
                            showToast('Assembled rig loaded! Every compatible item has been added to your shopping cart.', 'success');
                          }}
                          onRemoveBuild={(id) => setSavedBuilds(prev => prev.filter(b => b.id !== id))}
                        />
                      </React.Suspense>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 4. Sliding Shopping Cart Panel */}
      <AnimatePresence>
        {cartOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-[150] flex justify-end">
            {/* Overlay click-away */}
            <div className="absolute inset-0" onClick={() => setCartOpen(false)} />

            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.3 }}
              className="relative w-full max-w-md h-full bg-neutral-950 border-l border-neutral-900 shadow-2xl flex flex-col z-[150]"
            >
              {/* Header */}
              <div className="p-4 border-b border-neutral-900 flex justify-between items-center bg-neutral-950">
                <div className="flex items-center gap-2">
                  <ShoppingCart className="w-5 h-5 text-[#ff073a]" />
                  <h3 className="text-white text-sm font-bold uppercase tracking-wider font-mono">Shopping Cart</h3>
                </div>
                <button
                  onClick={() => setCartOpen(false)}
                  className="text-neutral-400 hover:text-white p-2 rounded-full cursor-pointer hover:bg-neutral-900 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Items List */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                {cart.length > 0 ? (
                  cart.map((item) => (
                    <div
                      key={item.product.id}
                      className="bg-neutral-900/40 border border-neutral-900 p-3.5 rounded-xl flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={getOptimizedImageUrl(item.product.image, 80, 60)}
                          alt={item.product.name}
                          className="w-12 h-12 rounded-lg object-cover bg-neutral-950 border border-neutral-900"
                          loading="lazy"
                          referrerPolicy="no-referrer"
                        />
                        <div className="truncate">
                          <h4 className="text-white text-xs font-bold truncate max-w-[180px]">
                            {item.product.name}
                          </h4>
                          <p className="text-[#ff073a] text-[11px] font-mono font-bold mt-0.5">
                            ₹{item.product.price.toLocaleString('en-IN')}
                          </p>
                        </div>
                      </div>

                      {/* Quantity Toggles */}
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleUpdateQuantity(item.product.id, -1)}
                          className="p-1 text-neutral-400 hover:text-white bg-neutral-950 rounded border border-neutral-900 cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-white text-xs font-bold font-mono px-1">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => handleUpdateQuantity(item.product.id, 1)}
                          className="p-1 text-neutral-400 hover:text-white bg-neutral-950 rounded border border-neutral-900 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => handleRemoveFromCart(item.product.id)}
                          className="text-neutral-500 hover:text-red-400 p-1.5 ml-2 cursor-pointer transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-2 text-neutral-600">
                    <ShoppingCart className="w-12 h-12" />
                    <span className="text-xs font-bold">Your cart is empty</span>
                    <p className="text-[10px] text-neutral-500 max-w-xs">Scan our catalog and select premium components to formulate a cart.</p>
                  </div>
                )}
              </div>

              {/* Cart Footer / Checkout summaries */}
              {cart.length > 0 && (
                <div className="p-4 border-t border-neutral-900 bg-neutral-950 space-y-4">
                  {/* Promo Input */}
                  <div className="space-y-1.5">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Coupon: e.g. LITHOS10"
                        value={couponCodeInput}
                        onChange={(e) => setCouponCodeInput(e.target.value)}
                        className="flex-1 bg-neutral-900 text-white border border-neutral-800 rounded-lg p-2 text-xs focus:outline-none"
                      />
                      <button
                        onClick={() => handleApplyCouponCode()}
                        className="bg-neutral-900 border border-neutral-800 hover:border-neutral-700 text-xs px-3 rounded-lg text-neutral-300 hover:text-white font-bold cursor-pointer"
                      >
                        Apply
                      </button>
                    </div>
                    {couponStatus && (
                      <p className={`text-[10px] font-bold font-mono ${
                        couponStatus.includes('Success') ? 'text-emerald-500' : 'text-red-400'
                      }`}>
                        {couponStatus}
                      </p>
                    )}
                  </div>

                  {/* Calculations breakdown */}
                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between text-neutral-400">
                      <span>Subtotal</span>
                      <span className="font-mono">₹{cartSubtotal.toLocaleString('en-IN')}</span>
                    </div>
                    {appliedDiscountPercentage > 0 && (
                      <div className="flex justify-between text-emerald-500 font-bold">
                        <span>Voucher Discount ({appliedDiscountPercentage}%)</span>
                        <span className="font-mono">-₹{cartDiscountAmount.toLocaleString('en-IN')}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-white font-bold text-sm border-t border-neutral-900 pt-1.5">
                      <span>Grand Total</span>
                      <span className="font-mono text-[#ff073a]">₹{cartTotal.toLocaleString('en-IN')}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setCartOpen(false);
                      setStoreTab('finance');
                    }}
                    className="w-full bg-[#ff073a] hover:bg-[#cc002e] text-white py-3 rounded-full font-bold text-xs sm:text-sm cursor-pointer transition-all text-center flex items-center justify-center gap-1.5"
                  >
                    <span>Proceed to Secure UPI Payments</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 5. Product Comparison Drawer */}
      <AnimatePresence>
        {compareOpen && compareList.length > 0 && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[180] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-neutral-950 border border-neutral-800 p-6 rounded-3xl w-full max-w-5xl max-h-[90vh] overflow-y-auto custom-scrollbar space-y-6"
            >
              <div className="flex justify-between items-center border-b border-neutral-900 pb-3">
                <div className="flex items-center gap-2">
                  <Scale className="w-5 h-5 text-emerald-500" />
                  <h3 className="text-white text-sm font-bold uppercase tracking-wider font-mono">
                    Product Comparisons Matrix ({compareList.length})
                  </h3>
                </div>
                <button
                  onClick={() => setCompareOpen(false)}
                  className="text-neutral-500 hover:text-white cursor-pointer text-xs font-bold uppercase tracking-wider"
                >
                  Close Matrix
                </button>
              </div>

              {(() => {
                const allSpecKeys: string[] = Array.from(
                  new Set(
                    compareList.flatMap((prod) => Object.keys(prod.specifications || {}))
                  )
                );

                return (
                  <div className="overflow-x-auto -mx-6 px-6">
                    <table className="w-full text-left border-collapse min-w-[700px]">
                      <thead>
                        <tr className="border-b border-neutral-900">
                          <th className="py-4 pr-4 text-xs font-bold uppercase tracking-wider font-mono text-neutral-500 w-1/5 min-w-[150px]">
                            Specification
                          </th>
                          {compareList.map((prod) => (
                            <th key={prod.id} className="py-4 px-4 text-center w-1/4 min-w-[200px] relative">
                              <div className="relative pb-2">
                                <button
                                  onClick={() => handleToggleCompare(prod)}
                                  className="absolute -top-1 -right-1 bg-red-500/10 hover:bg-red-500 border border-red-500/20 hover:border-red-500 text-red-500 hover:text-white p-1 rounded-full cursor-pointer transition-all z-10"
                                  title="Remove from comparison"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                                <img
                                  src={getOptimizedImageUrl(prod.image, 120, 120)}
                                  alt={prod.name}
                                  className="w-20 h-20 mx-auto object-contain rounded-xl bg-neutral-900 p-1 mb-2 border border-neutral-800"
                                  loading="lazy"
                                  referrerPolicy="no-referrer"
                                />
                                <span className="text-[9px] text-neutral-500 font-bold uppercase font-mono block">
                                  {prod.brand}
                                </span>
                                <h4 className="text-white text-xs font-bold truncate mt-1 text-center max-w-[180px] mx-auto" title={prod.name}>
                                  {prod.name}
                                </h4>
                              </div>
                            </th>
                          ))}
                          {compareList.length < 4 && (
                            <th className="py-4 px-4 text-center w-1/4 min-w-[200px]">
                              <div className="border border-dashed border-neutral-800/60 rounded-2xl flex flex-col items-center justify-center p-6 text-neutral-600 h-28">
                                <Plus className="w-5 h-5 mb-1" />
                                <span className="text-[10px] uppercase font-mono">Add Hardware</span>
                              </div>
                            </th>
                          )}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-900 text-xs">
                        {/* Price Row */}
                        <tr className="hover:bg-neutral-900/10 transition-colors">
                          <td className="py-3 pr-4 font-mono font-bold text-neutral-400">Price</td>
                          {compareList.map((prod) => (
                            <td key={prod.id} className="py-3 px-4 text-center font-mono font-bold text-[#ff073a] text-sm">
                              ₹{prod.price.toLocaleString('en-IN')}
                            </td>
                          ))}
                          {compareList.length < 4 && <td className="py-3 px-4"></td>}
                        </tr>

                        {/* Category Row */}
                        <tr className="hover:bg-neutral-900/10 transition-colors">
                          <td className="py-3 pr-4 font-mono font-bold text-neutral-400">Category</td>
                          {compareList.map((prod) => (
                            <td key={prod.id} className="py-3 px-4 text-center text-neutral-300">
                              <span className="bg-neutral-900 px-2 py-1 rounded-md text-[11px]">
                                {prod.category}
                              </span>
                            </td>
                          ))}
                          {compareList.length < 4 && <td className="py-3 px-4"></td>}
                        </tr>

                        {/* Rating Row */}
                        <tr className="hover:bg-neutral-900/10 transition-colors">
                          <td className="py-3 pr-4 font-mono font-bold text-neutral-400">Rating</td>
                          {compareList.map((prod) => (
                            <td key={prod.id} className="py-3 px-4 text-center text-neutral-300">
                              <div className="flex items-center justify-center gap-1">
                                <span className="text-yellow-500">★</span>
                                <span className="font-bold">{prod.rating}</span>
                                <span className="text-neutral-500">({prod.reviewsCount})</span>
                              </div>
                            </td>
                          ))}
                          {compareList.length < 4 && <td className="py-3 px-4"></td>}
                        </tr>

                        {/* Stock Availability Row */}
                        <tr className="hover:bg-neutral-900/10 transition-colors">
                          <td className="py-3 pr-4 font-mono font-bold text-neutral-400">Availability</td>
                          {compareList.map((prod) => (
                            <td key={prod.id} className="py-3 px-4 text-center">
                              {prod.stockAvailability ? (
                                <span className="text-emerald-500 font-semibold bg-emerald-500/10 px-2.5 py-0.5 rounded-full text-[10px]">
                                  In Stock
                                </span>
                              ) : (
                                <span className="text-red-500 font-semibold bg-red-500/10 px-2.5 py-0.5 rounded-full text-[10px]">
                                  Out of Stock
                                </span>
                              )}
                            </td>
                          ))}
                          {compareList.length < 4 && <td className="py-3 px-4"></td>}
                        </tr>

                        {/* Dynamic Specifications Rows */}
                        {allSpecKeys.map((key: string) => (
                          <tr key={key} className="hover:bg-neutral-900/10 transition-colors">
                            <td className="py-3 pr-4 text-neutral-400 font-semibold">{key}</td>
                            {compareList.map((prod) => {
                              const specValue = prod.specifications[key];
                              return (
                                <td key={prod.id} className="py-3 px-4 text-center text-neutral-300 font-mono">
                                  {specValue !== undefined ? (
                                    typeof specValue === 'boolean' ? (
                                      specValue ? (
                                        <span className="text-emerald-400">Yes</span>
                                      ) : (
                                        <span className="text-neutral-600">No</span>
                                      )
                                    ) : (
                                      specValue.toString()
                                    )
                                  ) : (
                                    <span className="text-neutral-600">—</span>
                                  )}
                                </td>
                              );
                            })}
                            {compareList.length < 4 && <td className="py-3 px-4"></td>}
                          </tr>
                        ))}

                        {/* Action buttons Row */}
                        <tr>
                          <td className="py-4 pr-4"></td>
                          {compareList.map((prod) => (
                            <td key={prod.id} className="py-4 px-4 text-center">
                              <button
                                onClick={() => {
                                  handleAddToCart(prod);
                                  setCompareOpen(false);
                                }}
                                className="w-full bg-[#ff073a] hover:bg-[#cc002e] text-white py-2 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-lg hover:shadow-[#ff073a]/20"
                              >
                                Buy Component
                              </button>
                            </td>
                          ))}
                          {compareList.length < 4 && <td className="py-4 px-4"></td>}
                        </tr>
                      </tbody>
                    </table>
                  </div>
                );
              })()}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 6. Product Detail Spec Modal Overlay */}
      <AnimatePresence>
        {selectedProduct && (
          <React.Suspense fallback={
            <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[100] flex items-center justify-center">
              <div className="bg-neutral-950/90 border border-neutral-900 p-8 rounded-3xl flex flex-col items-center max-w-sm w-full text-center shadow-2xl">
                <div className="w-8 h-8 border-2 border-neutral-800 border-t-[#ff073a] rounded-full animate-spin mb-4"></div>
                <span className="text-xs text-neutral-500 font-mono uppercase tracking-widest animate-pulse">Retrieving Core Specs...</span>
              </div>
            </div>
          }>
            <ProductDetailModal
              product={selectedProduct}
              onClose={() => setSelectedProduct(null)}
              onAddToCart={(p) => {
                handleAddToCart(p);
                setSelectedProduct(null);
              }}
              onSelectProduct={(p) => setSelectedProduct(p)}
            />
          </React.Suspense>
        )}
      </AnimatePresence>

      {/* 6.5 Mobile Filters Slide-out Drawer */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-[180] flex justify-start lg:hidden">
            {/* Overlay click-away */}
            <div className="absolute inset-0 animate-fade-in" onClick={() => setMobileFiltersOpen(false)} />

            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.25 }}
              className="relative w-full max-w-xs h-full bg-neutral-950 border-r border-neutral-900 shadow-2xl flex flex-col z-[190]"
            >
              {/* Header */}
              <div className="p-4 border-b border-neutral-900 flex justify-between items-center bg-neutral-950">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-[#ff073a]" />
                  <h3 className="text-white text-xs sm:text-sm font-bold uppercase tracking-wider font-mono">Filter Hardware</h3>
                </div>
                <button
                  onClick={() => setMobileFiltersOpen(false)}
                  className="text-neutral-400 hover:text-white p-2 rounded-full cursor-pointer hover:bg-neutral-900 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Collapsible Accordions */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                {/* Search */}
                <div className="space-y-2 relative pb-2 border-b border-neutral-900">
                  <label className="text-xs text-neutral-400 font-bold uppercase font-mono">Search</label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-neutral-900 border border-neutral-800 focus:border-[#ff073a] text-white rounded-xl py-2 pl-8.5 pr-3 text-xs focus:outline-none transition-all"
                    />
                    <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-neutral-500" />
                  </div>
                </div>

                {/* Collapsible Category Accordion */}
                <CollapsibleFilterSection title="Categories" defaultOpen={true}>
                  <div className="pt-2 pb-1 space-y-3">
                    <div className="flex justify-between items-center px-1.5">
                      <span className="text-xs text-neutral-500">Selected Category:</span>
                      <span className="text-[10px] bg-[#ff073a]/10 text-[#ff073a] px-2 py-0.5 rounded font-mono font-bold uppercase tracking-wider border border-[#ff073a]/20">
                        {activeCategory}
                      </span>
                    </div>
                    {/* StaggeredMenu Category Trigger Box */}
                    <div className="relative h-11 w-full bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 hover:border-[#ff073a]/40 rounded-xl overflow-hidden pointer-events-auto transition-all duration-200 shadow-inner">
                      <StaggeredMenu
                        className="category-filter-menu"
                        displayLogo={false}
                        items={categoryMenuItems}
                        displaySocials={false}
                        displayItemNumbering={true}
                        accentColor="#ff073a"
                        colors={['#101010', '#ff073a', '#080808']}
                        menuButtonColor="#ffffff"
                        openMenuButtonColor="#ff073a"
                      />
                    </div>
                  </div>
                </CollapsibleFilterSection>

                {/* Collapsible Brand Accordion */}
                <CollapsibleFilterSection title="Brands" defaultOpen={true}>
                  <div className="pt-2 pb-1 space-y-3">
                    <div className="flex justify-between items-center px-1.5">
                      <span className="text-xs text-neutral-500">Selected Brand:</span>
                      <span className="text-[10px] bg-[#ff073a]/10 text-[#ff073a] px-2 py-0.5 rounded font-mono font-bold uppercase tracking-wider border border-[#ff073a]/20">
                        {activeBrand}
                      </span>
                    </div>
                    {/* StaggeredMenu Brand Trigger Box */}
                    <div className="relative h-11 w-full bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 hover:border-[#ff073a]/40 rounded-xl overflow-hidden pointer-events-auto transition-all duration-200 shadow-inner">
                      <StaggeredMenu
                        className="category-filter-menu"
                        displayLogo={false}
                        items={brandMenuItems}
                        displaySocials={false}
                        displayItemNumbering={true}
                        accentColor="#ff073a"
                        colors={['#101010', '#ff073a', '#080808']}
                        menuButtonColor="#ffffff"
                        openMenuButtonColor="#ff073a"
                      />
                    </div>
                  </div>
                </CollapsibleFilterSection>
              </div>

              {/* Footer */}
              <div className="p-4 border-t border-neutral-900 bg-neutral-950 flex gap-2">
                <button
                  onClick={() => {
                    setActiveCategory('All');
                    setActiveBrand('All');
                    setSearchQuery('');
                  }}
                  className="flex-1 py-2 bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white rounded-xl text-xs font-bold transition-all cursor-pointer text-center"
                >
                  Reset
                </button>
                <button
                  onClick={() => setMobileFiltersOpen(false)}
                  className="flex-1 py-2 bg-[#ff073a] text-white hover:bg-[#cc002e] rounded-xl text-xs font-bold transition-all cursor-pointer text-center"
                >
                  Apply
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 7. Persistent server-side AI Chatbot Assistant */}
      <React.Suspense fallback={null}>
        <AIChatBot currentView={currentView} storeTab={storeTab} onShowNotification={showToast} />
      </React.Suspense>

      {/* Real-time Hardware Market Ticker Toasts */}
      {currentView === 'store' && storeTab === 'catalog' && (
        <div className="fixed bottom-6 left-6 z-[9999] flex flex-col gap-3 max-w-sm pointer-events-none">
          <AnimatePresence>
            {marketToasts.map((toast) => (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, x: -100, y: 50, scale: 0.9 }}
                animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: -100, scale: 0.9 }}
                transition={{ type: 'spring', damping: 20, stiffness: 200 }}
                className="pointer-events-auto bg-neutral-950/95 backdrop-blur-xl border border-neutral-900 p-4 rounded-2xl shadow-2xl flex gap-3 items-start relative overflow-hidden"
              >
                {/* Subtle visual colored bar on left edge */}
                <div className={`absolute top-0 left-0 bottom-0 w-1 ${
                  toast.direction === 'down' ? 'bg-emerald-500' : 'bg-rose-500'
                }`} />

                <div className="flex-1 space-y-1 pl-1.5">
                  <div className="flex items-center gap-1.5">
                    <div className={`p-1 rounded-lg ${
                      toast.direction === 'down' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                    }`}>
                      {toast.direction === 'down' ? <TrendingDown className="w-3.5 h-3.5" /> : <TrendingUp className="w-3.5 h-3.5" />}
                    </div>
                    <span className="text-[9px] font-bold text-neutral-400 tracking-wider font-mono uppercase flex items-center gap-1">
                      <span className={`inline-block w-1.5 h-1.5 rounded-full animate-ping ${
                        toast.direction === 'down' ? 'bg-emerald-500' : 'bg-rose-500'
                      }`} />
                      LIVE TICKER
                    </span>
                  </div>
                  
                  <h4 className="text-white text-xs font-bold font-sans line-clamp-1 pt-1">
                    {toast.productName}
                  </h4>

                  <div className="flex items-center gap-2 pt-0.5">
                    <span className={`text-xs font-extrabold font-mono ${
                      toast.direction === 'down' ? 'text-emerald-400' : 'text-rose-400'
                    }`}>
                      ₹{toast.price.toLocaleString('en-IN')}
                    </span>
                    <span className="text-[10px] text-neutral-500 line-through font-mono">
                      ₹{toast.lastPrice.toLocaleString('en-IN')}
                    </span>
                    <span className={`text-[9px] font-bold px-1 py-0.5 rounded font-mono ${
                      toast.direction === 'down' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                    }`}>
                      {toast.direction === 'down' ? '-' : '+'}{toast.percentage}%
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    const matched = products.find(p => p.name === toast.productName);
                    if (matched) {
                      setSelectedProduct(matched);
                    }
                  }}
                  className="self-center bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-white p-2 rounded-xl transition-colors cursor-pointer text-xs"
                  title="View Specs"
                >
                  <Bell className="w-3.5 h-3.5 text-[#ff073a]" />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Sleek Custom Toast Notifications */}
      <div className="fixed top-24 right-6 z-[9999] flex flex-col gap-3 max-w-sm pointer-events-none">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, x: 50, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 50, scale: 0.9 }}
              className={`pointer-events-auto bg-neutral-950/95 backdrop-blur-md border p-4 rounded-2xl shadow-2xl flex items-center gap-3 relative overflow-hidden ${
                t.type === 'success'
                  ? 'border-emerald-500/40 text-emerald-400'
                  : t.type === 'warning'
                  ? 'border-rose-500/40 text-rose-400'
                  : 'border-neutral-800 text-neutral-200'
              }`}
            >
              <div className={`w-1 absolute top-0 left-0 bottom-0 ${
                t.type === 'success' ? 'bg-emerald-500' : t.type === 'warning' ? 'bg-rose-500' : 'bg-[#ff073a]'
              }`} />
              <div className="pl-2.5 pr-2 py-0.5 text-xs font-semibold leading-relaxed">
                {t.message}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Lithos AI Core Activated 3-Second Floating Popup with Timer Line */}
      <AnimatePresence>
        {showAiActivatedPopup && (
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 40 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 40 }}
            className="fixed bottom-6 right-6 z-[10000] max-w-sm bg-neutral-950/95 backdrop-blur-xl border border-indigo-500/45 rounded-2xl shadow-[0_0_50px_rgba(99,102,241,0.25)] p-5 overflow-hidden pointer-events-auto"
          >
            <div className="flex items-start gap-3.5 pb-2">
              <div className="p-2 bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 rounded-xl shrink-0">
                <Bot className="w-5 h-5 animate-pulse" />
              </div>
              <div className="space-y-1">
                <h4 className="text-white text-xs font-bold tracking-wider uppercase font-mono flex items-center gap-1.5">
                  Lithos AI Activated <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                </h4>
                <p className="text-neutral-300 text-[11px] leading-relaxed">
                  Deep Earth knowledge bases, live hardware synthesis, and predictive compilation engines are now online.
                </p>
              </div>
            </div>
            {/* 3-Second Shrinking Timer Line Progress Bar */}
            <motion.div
              initial={{ width: "100%" }}
              animate={{ width: "0%" }}
              transition={{ duration: 3, ease: "linear" }}
              className="h-1 bg-indigo-500 absolute bottom-0 left-0"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sleek Professional Global Footer */}
      <footer className="border-t border-neutral-900 bg-neutral-950/60 backdrop-blur-md py-12 px-6 mt-16 relative z-[90]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-[#ff073a]" viewBox="0 0 256 256" fill="currentColor">
                <path d="M 256 256 L 128 256 L 0 128 L 128 128 Z M 256 128 L 128 128 L 0 0 L 128 0 Z" />
              </svg>
              <span className="font-playfair italic text-lg text-white font-bold">Lithos</span>
            </div>
            <span className="text-xs text-neutral-500 font-mono hidden sm:inline">|</span>
            <span className="text-[11px] text-neutral-400 font-sans tracking-wide uppercase font-medium">Custom Hardware & Deep Earth Geology</span>
          </div>
          
          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-neutral-400">
            <button onClick={() => setAboutOpen(true)} className="hover:text-[#ff073a] transition-colors cursor-pointer font-bold uppercase tracking-wider">About Us</button>
            <button onClick={() => setContactOpen(true)} className="hover:text-[#ff073a] transition-colors cursor-pointer font-bold uppercase tracking-wider">Contact Us</button>
            <span className="text-neutral-800">|</span>
            <span className="text-neutral-500 font-mono">© 2026 Lithos Inc. All rights reserved.</span>
          </div>
        </div>
      </footer>

      {/* About Us Modern Modal */}
      <AnimatePresence>
        {aboutOpen && (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setAboutOpen(false)}
              className="absolute inset-0 bg-black/85 backdrop-blur-md"
            />

            {/* Modal Body */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl bg-neutral-950 border border-neutral-900 rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row max-h-[90vh] md:max-h-[600px] pointer-events-auto"
            >
              {/* Vertical Red Accent Side Strip */}
              <div className="absolute top-0 left-0 bottom-0 w-1.5 bg-[#ff073a]" />

              {/* Left Side Imagery panel / Branding */}
              <div className="hidden md:flex w-1/3 bg-neutral-900 p-8 flex-col justify-between border-r border-neutral-900">
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-white">
                    <svg className="w-6 h-6 text-[#ff073a]" viewBox="0 0 256 256" fill="currentColor">
                      <path d="M 256 256 L 128 256 L 0 128 L 128 128 Z M 256 128 L 128 128 L 0 0 L 128 0 Z" />
                    </svg>
                    <span className="font-playfair italic text-xl font-bold">Lithos</span>
                  </div>
                  <p className="text-[11px] text-neutral-400 uppercase tracking-widest font-mono font-bold">
                    Silicon & Stone
                  </p>
                </div>

                <div className="space-y-2">
                  <span className="text-[9px] bg-[#ff073a]/10 text-[#ff073a] px-2 py-0.5 rounded font-mono font-bold tracking-wider">
                    EST. 2026
                  </span>
                  <p className="text-[10px] text-neutral-500 font-mono leading-tight">
                    Bridging raw computational engineering with deep Earth geologic time.
                  </p>
                </div>
              </div>

              {/* Main Information Panel */}
              <div className="flex-1 p-6 md:p-8 flex flex-col justify-between overflow-y-auto custom-scrollbar">
                <div className="space-y-6">
                  {/* Title */}
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] text-[#ff073a] font-mono font-black uppercase tracking-widest">ABOUT LITHOS</span>
                      <h2 className="text-white text-2xl font-bold tracking-tight mt-1 font-playfair italic">Our Website & Business</h2>
                    </div>
                    <button
                      onClick={() => setAboutOpen(false)}
                      className="text-neutral-400 hover:text-white p-1 rounded-full hover:bg-neutral-900 transition-colors cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Body Copy */}
                  <div className="space-y-4 text-xs sm:text-sm text-neutral-300 leading-relaxed font-sans">
                    <p>
                      <strong className="text-[#ff073a]">Lithos</strong> (Greek for "Stone") is a high-performance web system designed at the crossroads of hard physical earth sciences and cutting-edge hardware design.
                    </p>
                    <p>
                      Our platform hosts dual interactive portals: the <span className="text-white font-semibold">Silicon E-Commerce Store</span> and the <span className="text-white font-semibold">Earth Geology Simulator</span>. 
                    </p>
                    <div className="bg-neutral-900/50 border border-neutral-900 rounded-2xl p-4 space-y-3">
                      <div className="flex gap-2.5 items-start">
                        <div className="mt-0.5 p-1 bg-[#ff073a]/10 text-[#ff073a] rounded flex-shrink-0">
                          <Sparkles className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-white uppercase tracking-wide font-mono">AI Custom Rig Builder</h4>
                          <p className="text-[11px] text-neutral-400 mt-0.5 leading-normal">
                            Instantly maps complete PC builds based on custom budgets and requirements, analyzing component compatibility and pricing algorithms dynamically.
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2.5 items-start">
                        <div className="mt-0.5 p-1 bg-white/10 text-white rounded flex-shrink-0">
                          <Globe className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-white uppercase tracking-wide font-mono">Geological Layers reveal</h4>
                          <p className="text-[11px] text-neutral-400 mt-0.5 leading-normal">
                            An interactive scientific spotlight simulation illustrating Earth's crust layers, enabling users to peel back deep sediment pages of deep time history.
                          </p>
                        </div>
                      </div>
                    </div>
                    <p className="text-[11px] text-neutral-400 italic">
                      Whether you are an earth scientist tracking ancient crust layers or a gamer crafting a 4K ray-tracing custom rig, Lithos supplies top-tier hardware combined with unparalleled visual depth.
                    </p>
                  </div>
                </div>

                {/* Footer Action */}
                <div className="border-t border-neutral-900 pt-5 mt-6 flex justify-end">
                  <button
                    onClick={() => setAboutOpen(false)}
                    className="bg-[#ff073a] hover:bg-[#cc002e] text-white px-5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    Explore Platform
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Contact Us Modern Modal */}
      <AnimatePresence>
        {contactOpen && (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setContactOpen(false)}
              className="absolute inset-0 bg-black/85 backdrop-blur-md"
            />

            {/* Modal Body */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md bg-neutral-950 border border-neutral-900 rounded-3xl overflow-hidden shadow-2xl flex flex-col pointer-events-auto"
            >
              {/* Vertical Red Accent Side Strip */}
              <div className="absolute top-0 left-0 bottom-0 w-1.5 bg-[#ff073a]" />

              <div className="p-6 sm:p-8 space-y-6">
                {/* Title */}
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] text-[#ff073a] font-mono font-black uppercase tracking-widest">GET IN TOUCH</span>
                    <h2 className="text-white text-2xl font-bold tracking-tight mt-1 font-playfair italic font-bold">Contact Us</h2>
                  </div>
                  <button
                    onClick={() => setContactOpen(false)}
                    className="text-neutral-400 hover:text-white p-1 rounded-full hover:bg-neutral-900 transition-colors cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <p className="text-xs text-neutral-400 leading-relaxed font-sans">
                  Have questions regarding your custom build, order tracking, geology simulation, or business inquiries? Connect with us directly.
                </p>

                {/* Contact List */}
                <div className="space-y-3.5">
                  {/* Phone */}
                  <a
                    href="tel:9016134450"
                    className="flex items-center gap-4 p-4 rounded-2xl bg-neutral-900/40 border border-neutral-900 hover:border-[#ff073a]/30 hover:bg-neutral-900/60 transition-all cursor-pointer group"
                  >
                    <div className="p-2.5 bg-[#ff073a]/10 text-[#ff073a] rounded-xl group-hover:scale-110 transition-transform flex-shrink-0">
                      <Phone className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-[10px] text-neutral-500 font-mono block uppercase">PHONE SUPPORT</span>
                      <span className="text-white text-sm font-semibold font-mono tracking-wider">9016134450</span>
                    </div>
                    <span className="text-[10px] text-neutral-500 group-hover:text-white transition-colors uppercase font-mono flex-shrink-0">CALL →</span>
                  </a>

                  {/* Email */}
                  <a
                    href="mailto:yashrajdesai044@gmail.com"
                    className="flex items-center gap-4 p-4 rounded-2xl bg-neutral-900/40 border border-neutral-900 hover:border-[#ff073a]/30 hover:bg-neutral-900/60 transition-all cursor-pointer group"
                  >
                    <div className="p-2.5 bg-[#ff073a]/10 text-[#ff073a] rounded-xl group-hover:scale-110 transition-transform flex-shrink-0">
                      <Mail className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-[10px] text-neutral-500 font-mono block uppercase">EMAIL ENQUIRIES</span>
                      <span className="text-white text-xs font-semibold truncate block max-w-full">yashrajdesai044@gmail.com</span>
                    </div>
                    <span className="text-[10px] text-neutral-500 group-hover:text-white transition-colors uppercase font-mono flex-shrink-0">MAIL →</span>
                  </a>

                  {/* LinkedIn */}
                  <a
                    href="https://www.linkedin.com/in/yashraj-desai-22aa59376?utm_source=share_via&utm_content=profile&utm_medium=member_android"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-4 p-4 rounded-2xl bg-neutral-900/40 border border-neutral-900 hover:border-[#ff073a]/30 hover:bg-neutral-900/60 transition-all cursor-pointer group"
                  >
                    <div className="p-2.5 bg-[#ff073a]/10 text-[#ff073a] rounded-xl group-hover:scale-110 transition-transform flex-shrink-0">
                      <Linkedin className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-[10px] text-neutral-500 font-mono block uppercase">LINKEDIN NETWORK</span>
                      <span className="text-white text-xs font-semibold truncate block max-w-full font-sans">Yashraj Desai</span>
                    </div>
                    <span className="text-[10px] text-neutral-500 group-hover:text-white transition-colors uppercase font-mono flex-shrink-0">LINK →</span>
                  </a>
                </div>

                {/* Footer Action */}
                <div className="border-t border-neutral-900 pt-5 mt-4 flex justify-end">
                  <button
                    onClick={() => setContactOpen(false)}
                    className="border border-neutral-800 hover:border-neutral-700 bg-neutral-900 hover:bg-neutral-850 text-neutral-300 hover:text-white px-5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
