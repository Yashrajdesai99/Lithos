import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence, MotionConfig, useScroll, useSpring } from 'motion/react';
import {
  Menu, X, ShoppingCart, Scale, Sparkles, SlidersHorizontal,
  Trash2, Plus, Minus, ArrowRight, ArrowUp, Mic, Phone, Mail, Linkedin,
  Cpu, HardDrive, Layers, Info, Wallet, User, Compass, Store,
  LayoutGrid, List, ChevronLeft, ChevronRight,
} from 'lucide-react';

import { Product, CartItem, SavedBuild } from './types';
import { products as initialProducts } from './data/products';
import { getOptimizedImageUrl, FALLBACK_TECH_IMAGE } from './utils/imageOptimizer';
import {
  GlassActionButton,
  GlassButton,
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassButtonGroupSeparator,
  GlassCounter,
  GlassTabs,
  setGlassTempo,
} from './components/liquid-glass';
import { GlassSearch, type GlassSearchLayer } from './components/liquid-glass/glass-search';
import { GlassSelect } from './components/liquid-glass/glass-select';
import { GlassInput } from './components/liquid-glass/glass-input';
import {
  GlassDropdownMenu,
  GlassDropdownMenuContent,
  GlassDropdownMenuItem,
  GlassDropdownMenuSeparator,
  GlassDropdownMenuTrigger,
} from './components/liquid-glass/glass-dropdown-menu';
import {
  GlassAccordion,
  GlassAccordionItem,
  GlassAccordionTrigger,
  GlassAccordionContent,
} from './components/liquid-glass/glass-accordion';
import { GlassToaster, toast } from './components/liquid-glass/glass-toast';
import { Checkbox } from './components/liquid-glass/controls/Checkbox';
import type { DashboardOrder } from './components/UserDashboard';

import LithosHero from './components/LithosHero';
import LithosShowcase from './components/LithosShowcase';
import ProductCard from './components/ProductCard';
import SpotlightTilt from './components/SpotlightTilt';
import LithosFooter from './components/LithosFooter';

// Crisp spring timing across every liquid-glass control
setGlassTempo('quick');

const AIChatBot = React.lazy(() => import('./components/AIChatBot'));
const AIPCBuilder = React.lazy(() => import('./components/AIPCBuilder'));
const ProductDetailModal = React.lazy(() => import('./components/ProductDetailModal'));
const UserDashboard = React.lazy(() => import('./components/UserDashboard'));
const ExtraFeatures = React.lazy(() => import('./components/ExtraFeatures'));
const LoginPage = React.lazy(() => import('./components/LoginPage'));

type AppView = 'geology' | 'catalog' | 'builder' | 'finance' | 'dashboard';
type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating';

const VIEW_META: Record<Exclude<AppView, 'geology'>, { kicker: string; title: string; subtitle: string }> = {
  catalog: {
    kicker: 'Silicon Layers',
    title: 'Hardware Catalog',
    subtitle: 'Curated processors, graphics cards, memory, and storage indexed in INR.',
  },
  builder: {
    kicker: 'Compatibility Engine',
    title: 'AI Rig Builder',
    subtitle: 'Socket-verified workstation and gaming builds balanced for your budget.',
  },
  finance: {
    kicker: 'Flexible Checkout',
    title: 'EMI Finance & UPI',
    subtitle: 'Calculate monthly installments, apply promo codes, and confirm orders.',
  },
  dashboard: {
    kicker: 'Member Workspace',
    title: 'Account & Saved Rigs',
    subtitle: 'Track orders, compare saved configurations, and manage your wishlist.',
  },
};

function SuspenseSpinner({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-3">
      <div className="w-7 h-7 border-2 border-white/10 border-t-[#ff073a] rounded-full animate-spin" />
      <span className="text-xs text-neutral-400 font-mono">{label}</span>
    </div>
  );
}

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('geology');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [storeViewMode, setStoreViewMode] = useState<'grid' | 'list'>('grid');
  const [featuredIdx, setFeaturedIdx] = useState(0);
  const [featuredPaused, setFeaturedPaused] = useState(false);
  const [visibleCatalogCount, setVisibleCatalogCount] = useState(18);
  const [navScrolled, setNavScrolled] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const { scrollYProgress: pageScroll } = useScroll();
  const scrollBarScaleX = useSpring(pageScroll, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  const readStorage = <T,>(key: string, fallback: T): T => {
    try {
      const saved = localStorage.getItem(key);
      if (!saved) return fallback;
      return JSON.parse(saved) as T;
    } catch {
      return fallback;
    }
  };

  const [currentUser, setCurrentUser] = useState<{ email: string; name: string } | null>(() =>
    readStorage<{ email: string; name: string } | null>('lithos_user', null)
  );
  const [products, setProducts] = useState<Product[]>(initialProducts);

  const defaultSavedBuilds = useMemo<SavedBuild[]>(() => {
    const components: Record<string, Product> = {};
    const cpu = initialProducts.find((p) => p.id === 'cpu-intel-i9-14900k');
    const gpu = initialProducts.find((p) => p.id === 'gpu-nvidia-rtx-4090');
    const mb = initialProducts.find((p) => p.id === 'mb-asus-z790-wifi');
    const ram = initialProducts.find((p) => p.id === 'ram-corsair-ddr5-32');
    if (cpu) components.processors = cpu;
    if (gpu) components['graphics cards'] = gpu;
    if (mb) components.motherboards = mb;
    if (ram) components.ram = ram;
    return [
      {
        id: 'build-default-1',
        name: 'Lithos Obsidian Rig',
        purpose: 'AI Development',
        budget: Object.values(components).reduce((s, p) => s + p.price, 0),
        createdAt: '2026-06-25',
        components,
      },
    ];
  }, []);

  const [cart, setCart] = useState<CartItem[]>(() => readStorage<CartItem[]>('lithos_cart', []));
  const [wishlist, setWishlist] = useState<Product[]>(() => readStorage<Product[]>('lithos_wishlist', []));
  const [compareList, setCompareList] = useState<Product[]>([]);
  const [savedBuilds, setSavedBuilds] = useState<SavedBuild[]>(() => {
    const stored = readStorage<SavedBuild[] | null>('lithos_builds', null);
    return Array.isArray(stored) && stored.length > 0 ? stored : defaultSavedBuilds;
  });
  const [orders, setOrders] = useState<DashboardOrder[]>(() => {
    const stored = readStorage<DashboardOrder[]>('lithos_orders', []);
    return Array.isArray(stored) ? stored : [];
  });
  const [checkoutFromCart, setCheckoutFromCart] = useState(false);

  const [coupons] = useState<{ code: string; discount: number; active: boolean }[]>([
    { code: 'LITHOS10', discount: 10, active: true },
    { code: 'RIG5', discount: 5, active: true },
    { code: 'BUILDERPRO', discount: 15, active: true },
  ]);
  const [appliedDiscountPercentage, setAppliedDiscountPercentage] = useState(0);
  const [appliedCouponCode, setAppliedCouponCode] = useState<string | null>(null);
  const [couponCodeInput, setCouponCodeInput] = useState('');
  const [couponStatus, setCouponStatus] = useState<string | null>(null);
  const [couponInvalid, setCouponInvalid] = useState(false);

  // Exclusive overlay states
  const [cartOpen, setCartOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Single unified filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [activeBrand, setActiveBrand] = useState('All');
  const [voiceSearchActive, setVoiceSearchActive] = useState(false);

  // Persist user collections safely
  useEffect(() => {
    try { localStorage.setItem('lithos_cart', JSON.stringify(cart)); } catch {}
  }, [cart]);
  useEffect(() => {
    try { localStorage.setItem('lithos_wishlist', JSON.stringify(wishlist)); } catch {}
  }, [wishlist]);
  useEffect(() => {
    try { localStorage.setItem('lithos_builds', JSON.stringify(savedBuilds)); } catch {}
  }, [savedBuilds]);
  useEffect(() => {
    try { localStorage.setItem('lithos_orders', JSON.stringify(orders)); } catch {}
  }, [orders]);

  // Unified liquid-glass notification helper
  const showToast = useCallback((message: string, type: 'info' | 'success' | 'warning' = 'info') => {
    if (type === 'success') {
      toast.success(message);
    } else if (type === 'warning') {
      toast.warning(message);
    } else {
      toast.info(message);
    }
  }, []);

  // Global view navigation helper (closes overlays cleanly and scrolls top)
  const navigateTo = useCallback((view: AppView) => {
    setCartOpen(false);
    setCompareOpen(false);
    setMobileFiltersOpen(false);
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Global Escape handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCartOpen(false);
        setCompareOpen(false);
        setMobileFiltersOpen(false);
        setAboutOpen(false);
        setContactOpen(false);
        setSelectedProduct(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Scroll-aware floating optical glass bar + scroll-to-top capsule (threshold-only updates)
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const nextNav = y > 36;
      const nextTop = y > 680;
      setNavScrolled((prev) => (prev === nextNav ? prev : nextNav));
      setShowScrollTop((prev) => (prev === nextTop ? prev : nextTop));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Live INR pricing index engine (routes rare price alerts into unified GlassToaster)
  const activeViewRef = React.useRef(activeView);
  const productsRef = React.useRef(products);
  const wishlistRef = React.useRef(wishlist);
  const compareListRef = React.useRef(compareList);
  const popupsAllowedRef = React.useRef(false);
  const alertsSpawnedRef = React.useRef(0);

  useEffect(() => {
    activeViewRef.current = activeView;
  }, [activeView]);
  useEffect(() => {
    productsRef.current = products;
  }, [products]);
  useEffect(() => {
    wishlistRef.current = wishlist;
  }, [wishlist]);
  useEffect(() => {
    compareListRef.current = compareList;
  }, [compareList]);

  useEffect(() => {
    const timer = setTimeout(() => { popupsAllowedRef.current = true; }, 20000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      if (activeViewRef.current !== 'catalog' || document.hidden) return;
      const current = productsRef.current;
      if (current.length === 0) return;

      const randomIndex = Math.floor(Math.random() * current.length);
      const p = current[randomIndex];
      const percent = (Math.random() * 2.4 - 1.3) / 100;
      const delta = Math.round(p.price * percent);
      if (delta === 0) return;

      const nextPrice = p.price + delta;
      if (nextPrice < Math.round(p.originalPrice * 0.72) || nextPrice > Math.round(p.originalPrice * 1.15)) {
        return;
      }

      const lastChangeVal = Math.abs(delta);
      const directionVal: 'up' | 'down' = delta > 0 ? 'up' : 'down';
      const pct = Math.round((lastChangeVal / p.price) * 1000) / 10;

      const updatedProduct: Product = {
        ...p,
        lastPrice: p.price,
        price: nextPrice,
        lastChange: lastChangeVal,
        lastChangeDirection: directionVal,
        lastChangeTime: Date.now(),
      };

      setProducts((prev) =>
        prev.map((item) => (item.id === updatedProduct.id ? updatedProduct : item))
      );

      if (
        pct >= 0.6 &&
        popupsAllowedRef.current &&
        alertsSpawnedRef.current < 3 &&
        activeViewRef.current === 'catalog'
      ) {
        alertsSpawnedRef.current += 1;
        toast.info(`${p.name} ${directionVal === 'down' ? 'dropped' : 'rose'} ${pct}%`, {
          description: `Now ₹${nextPrice.toLocaleString('en-IN')} (was ₹${p.price.toLocaleString('en-IN')})`,
          action: {
            label: 'Inspect',
            onAction: () => setSelectedProduct(updatedProduct),
          },
        });
      }
    }, 12000);
    return () => clearInterval(interval);
  }, []);

  // Keep cart, wishlist, and compare synchronized without cloning unchanged arrays
  useEffect(() => {
    const productMap = new Map(products.map((p) => [p.id, p]));
    setCart((prev) => {
      let changed = false;
      const next = prev.map((item) => {
        const latest = productMap.get(item.product.id);
        if (latest && latest.price !== item.product.price) {
          changed = true;
          return { ...item, product: latest };
        }
        return item;
      });
      return changed ? next : prev;
    });
    setWishlist((prev) => {
      let changed = false;
      const next = prev.map((item) => {
        const latest = productMap.get(item.id);
        if (latest && latest.price !== item.price) {
          changed = true;
          return latest;
        }
        return item;
      });
      return changed ? next : prev;
    });
    setCompareList((prev) => {
      let changed = false;
      const next = prev.map((item) => {
        const latest = productMap.get(item.id);
        if (latest && latest.price !== item.price) {
          changed = true;
          return latest;
        }
        return item;
      });
      return changed ? next : prev;
    });
  }, [products]);

  const wishlistIdSet = useMemo(() => new Set(wishlist.map((p) => p.id)), [wishlist]);
  const compareIdSet = useMemo(() => new Set(compareList.map((p) => p.id)), [compareList]);

  const categoriesList = useMemo(
    () => ['All', ...Array.from(new Set(products.map((p) => p.category)))],
    [products]
  );
  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = { All: products.length };
    for (const p of products) map[p.category] = (map[p.category] || 0) + 1;
    return map;
  }, [products]);

  const brandOptions = useMemo(
    () =>
      ['All', ...Array.from(new Set(products.map((p) => p.brand)))].map((brand) => ({
        value: brand,
        label: brand === 'All' ? 'All Brands' : brand,
      })),
    [products]
  );

  const sortOptions = useMemo(
    () => [
      { value: 'featured', label: 'Featured' },
      { value: 'price-asc', label: 'Price: Low to High' },
      { value: 'price-desc', label: 'Price: High to Low' },
      { value: 'rating', label: 'Highest Rated' },
    ],
    []
  );

  const filteredProducts = useMemo(() => {
    const lowerQuery = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      const matchesSearch =
        !lowerQuery ||
        p.name.toLowerCase().includes(lowerQuery) ||
        p.brand.toLowerCase().includes(lowerQuery) ||
        p.category.toLowerCase().includes(lowerQuery);
      const matchesCategory = activeCategory === 'All' || p.category === activeCategory;
      const matchesBrand = activeBrand === 'All' || p.brand === activeBrand;
      const matchesStock = !inStockOnly || p.stockAvailability;
      return matchesSearch && matchesCategory && matchesBrand && matchesStock;
    });
    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'rating') return [...list].sort((a, b) => b.rating - a.rating);
    return list;
  }, [products, searchQuery, activeCategory, activeBrand, inStockOnly, sortBy]);

  const featuredFlagships = useMemo(() => {
    const preferredIds = ['gpu-nvidia-rtx-4090', 'cpu-intel-i9-14900k', 'ssd-samsung-990pro-2tb'];
    const picked = preferredIds
      .map((id) => products.find((p) => p.id === id))
      .filter((p): p is Product => Boolean(p));
    if (picked.length > 0) return picked;
    return products.slice(0, 3);
  }, [products]);

  const safeFeaturedIdx = featuredFlagships.length > 0 ? featuredIdx % featuredFlagships.length : 0;

  useEffect(() => {
    setVisibleCatalogCount(18);
  }, [activeCategory, activeBrand, searchQuery, inStockOnly, sortBy]);

  useEffect(() => {
    if (
      activeView !== 'catalog' ||
      activeCategory !== 'All' ||
      activeBrand !== 'All' ||
      searchQuery.trim().length > 0 ||
      inStockOnly ||
      sortBy !== 'featured' ||
      featuredPaused ||
      featuredFlagships.length <= 1
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setFeaturedIdx((prev) => (prev + 1) % featuredFlagships.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [
    activeView,
    activeCategory,
    activeBrand,
    searchQuery,
    inStockOnly,
    sortBy,
    featuredPaused,
    featuredFlagships.length,
  ]);

  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const cartDiscountAmount = Math.round(cartSubtotal * (appliedDiscountPercentage / 100));
  const cartTotal = cartSubtotal - cartDiscountAmount;

  const handleAddToCart = useCallback((product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    setCartOpen(true);
    toast.success(`${product.name} added to cart`);
  }, []);

  const handleUpdateQuantity = useCallback((productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === productId ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const handleRemoveFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  }, []);

  const handleToggleWishlist = useCallback((product: Product) => {
    const exists = wishlistRef.current.some((p) => p.id === product.id);
    setWishlist((prev) =>
      exists ? prev.filter((p) => p.id !== product.id) : [...prev, product]
    );
    toast.info(exists ? 'Removed from wishlist' : `Saved ${product.name} to wishlist`);
  }, []);

  const handleToggleCompare = useCallback((product: Product) => {
    const current = compareListRef.current;
    const exists = current.some((p) => p.id === product.id);
    if (exists) {
      setCompareList((prev) => prev.filter((p) => p.id !== product.id));
      return;
    }
    if (current.length >= 4) {
      toast.warning('Compare up to 4 components at a time.');
      return;
    }
    setCompareList((prev) => [...prev, product]);
    setCompareOpen(true);
  }, []);

  const handleApplyCouponCode = (customPercentage?: number, code?: string) => {
    if (customPercentage !== undefined) {
      setAppliedDiscountPercentage(customPercentage);
      setAppliedCouponCode(code || null);
      setCouponInvalid(false);
      setCouponStatus(`${customPercentage}% discount applied.`);
      toast.success(`Applied ${code || `${customPercentage}%`} coupon`);
      return;
    }

    const normalized = couponCodeInput.trim().toUpperCase();
    const matched = coupons.find((c) => c.code === normalized && c.active);
    if (matched) {
      setAppliedDiscountPercentage(matched.discount);
      setAppliedCouponCode(matched.code);
      setCouponInvalid(false);
      setCouponStatus(`${matched.discount}% discount applied.`);
      toast.success(`Coupon ${matched.code} applied`);
    } else {
      setAppliedDiscountPercentage(0);
      setAppliedCouponCode(null);
      setCouponInvalid(true);
      setCouponStatus('Invalid or expired coupon code.');
      setTimeout(() => setCouponInvalid(false), 600);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedDiscountPercentage(0);
    setAppliedCouponCode(null);
    setCouponCodeInput('');
    setCouponStatus(null);
    setCouponInvalid(false);
  };

  const handleCheckoutComplete = (amount: number, method: string) => {
    if (cart.length === 0) return;
    const summary =
      cart.length === 1
        ? cart[0].product.name
        : `${cart[0].product.name} + ${cart.length - 1} more (${method})`;
    const newOrder: DashboardOrder = {
      id: `ORD-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      date: new Date().toISOString().split('T')[0],
      total: amount,
      status: 'Processing',
      item: summary,
    };
    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    handleRemoveCoupon();
    setCheckoutFromCart(false);
    setActiveView('dashboard');
    toast.success(`Order ${newOrder.id} confirmed`);
  };

  const handleAddBuildToDashboard = (components: Record<string, Product>, purpose = 'Custom Rig') => {
    const newBuild: SavedBuild = {
      id: `build-user-${Date.now()}`,
      name: `Custom AI ${purpose} Rig`,
      purpose,
      budget: Object.values(components).reduce((sum, c) => sum + c.price, 0),
      createdAt: new Date().toISOString().split('T')[0],
      components,
    };
    setSavedBuilds((prev) => [newBuild, ...prev]);
    setActiveView('dashboard');
    toast.success('Build saved to your account');
  };

  const handleResetFilters = () => {
    setActiveCategory('All');
    setActiveBrand('All');
    setSearchQuery('');
    setInStockOnly(false);
    setSortBy('featured');
  };

  const handleTriggerVoiceSearch = () => {
    setVoiceSearchActive(true);
    setTimeout(() => {
      setSearchQuery('GeForce RTX');
      setVoiceSearchActive(false);
      toast.info('Voice query: GeForce RTX');
    }, 900);
  };

  const hasActiveFilters =
    activeCategory !== 'All' || activeBrand !== 'All' || searchQuery.trim().length > 0 || inStockOnly;

  const searchLayers = useMemo<GlassSearchLayer[]>(() => {
    const toItems = (cat: string) =>
      products
        .filter((p) => p.category === cat)
        .map((p) => ({
          value: p.id,
          label: p.name,
          description: `${p.brand} · ₹${p.price.toLocaleString('en-IN')}`,
          keywords: [p.brand, p.category],
        }));
    return [
      { value: 'Processors', label: 'CPUs', icon: <Cpu className="w-3.5 h-3.5" />, items: toItems('Processors') },
      { value: 'Graphics Cards', label: 'GPUs', icon: <Sparkles className="w-3.5 h-3.5" />, items: toItems('Graphics Cards') },
      { value: 'RAM', label: 'RAM', icon: <Layers className="w-3.5 h-3.5" />, items: toItems('RAM') },
      { value: 'Storage', label: 'SSD', icon: <HardDrive className="w-3.5 h-3.5" />, items: toItems('Storage') },
    ];
  }, [products]);

  const anyOverlayOpen =
    cartOpen || compareOpen || mobileFiltersOpen || aboutOpen || contactOpen || Boolean(selectedProduct);

  // Shared liquid-glass filter controls used by both Desktop rail and Mobile sheet (zero duplication)
  const renderFilterControls = (idPrefix: string) => (
    <div className="space-y-5">
      <div className="space-y-2 relative z-30">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-neutral-300">Search Hardware</span>
          <button
            type="button"
            onClick={handleTriggerVoiceSearch}
            className={`p-1.5 rounded-lg border cursor-pointer transition-colors ${
              voiceSearchActive
                ? 'bg-[#ff073a] border-[#ff073a] text-white'
                : 'bg-white/[0.04] border-white/10 text-neutral-400 hover:text-white'
            }`}
            title="Voice Search"
            aria-label="Voice Search"
          >
            <Mic className="w-3.5 h-3.5" />
          </button>
        </div>
        <GlassSearch
          label="Search hardware"
          placeholder="CPUs, GPUs, RAM..."
          layers={searchLayers}
          layersAfter={400}
          tint={0.44}
          blur={4}
          className="w-full"
          onQueryChange={setSearchQuery}
          onLayerChange={(layer) => setActiveCategory(layer || 'All')}
          onAction={(item) => {
            const found = products.find((p) => p.id === item.value);
            if (found) setSelectedProduct(found);
          }}
          empty={<span className="text-xs text-neutral-400">No matching hardware</span>}
        />
      </div>

      <GlassAccordion variant="tiles" defaultValue={[`${idPrefix}-categories`]} className="w-full">
        <GlassAccordionItem value={`${idPrefix}-categories`}>
          <GlassAccordionTrigger>
            <span className="flex items-center justify-between w-full pr-2 text-xs font-semibold">
              <span>Categories</span>
              <span className="text-[11px] font-mono text-[#ff073a]">{activeCategory}</span>
            </span>
          </GlassAccordionTrigger>
          <GlassAccordionContent>
            <div className="flex flex-col gap-1 pt-1">
              {categoriesList.map((cat) => {
                const isSelected = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`relative flex items-center justify-between w-full px-3 py-2 rounded-xl text-xs font-medium cursor-pointer transition-colors duration-200 ${
                      isSelected
                        ? 'text-white'
                        : 'text-neutral-300 hover:bg-white/[0.06] hover:text-white'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId={`${idPrefix}-cat-active`}
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-xl bg-[#ff073a] shadow-[0_6px_20px_-6px_rgba(255,7,58,0.65)]"
                      />
                    )}
                    <span className="relative z-10 truncate">{cat}</span>
                    <span className={`relative z-10 font-mono text-[11px] tabular-nums ${isSelected ? 'text-white/95' : 'text-neutral-500'}`}>
                      {categoryCounts[cat] || 0}
                    </span>
                  </button>
                );
              })}
            </div>
          </GlassAccordionContent>
        </GlassAccordionItem>
      </GlassAccordion>

      <div className="relative z-20">
        <GlassSelect
          label="Brand"
          value={activeBrand}
          onValueChange={(val) => setActiveBrand(val || 'All')}
          options={brandOptions}
          placeholder="All Brands"
          className="!w-full"
        />
      </div>

      <div className="pt-1 border-t border-white/[0.08]">
        <Checkbox
          checked={inStockOnly}
          onChange={setInStockOnly}
          label="In stock only"
          description="Hide unavailable items"
          color="#ff073a"
          theme="dark"
          size="sm"
        />
      </div>

      {hasActiveFilters && (
        <GlassButton
          material="clear"
          size="sm"
          tint={0.22}
          onClick={handleResetFilters}
          className="w-full text-xs font-semibold text-white"
        >
          Reset Filters
        </GlassButton>
      )}
    </div>
  );

  return (
    <MotionConfig reducedMotion="user">
    <div className="relative z-[2] min-h-screen bg-transparent text-white selection:bg-[#ff073a]/30 selection:text-white">
      {/* Razor-thin spring-damped crimson scroll progress filament */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: scrollBarScaleX, transformOrigin: '0% 50%' }}
        className="fixed top-0 left-0 right-0 h-[2px] z-[90] pointer-events-none bg-[#ff073a] will-change-transform"
      />

      {/* Unified Liquid Glass Top-Layer Toaster */}
      <GlassToaster side="top" align="end" offset={80} />

      {/* Floating Optical Glass Navigation Capsule (z-40) */}
      <header className="fixed top-3 left-0 right-0 z-40 px-3 sm:px-6 pointer-events-none">
        <div
          className={`pointer-events-auto max-w-[1380px] mx-auto h-[58px] rounded-full px-3 sm:px-5 flex items-center justify-between gap-4 optical-glass-nav ${
            navScrolled ? 'optical-glass-nav-scrolled scale-[0.992]' : ''
          }`}
        >
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigateTo('geology')}
            className="flex items-center gap-2.5 cursor-pointer group whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff073a] rounded-lg"
          >
            <svg className="w-6 h-6 transition-transform duration-200 group-hover:rotate-12" viewBox="0 0 256 256" fill="#ff073a">
              <path d="M 256 256 L 128 256 L 0 128 L 128 128 Z M 256 128 L 128 128 L 0 0 L 128 0 Z" />
            </svg>
            <span className="text-xl font-playfair italic text-white leading-none">Lithos</span>
          </button>

          {/* Zone 2: Single Unified Liquid-Glass Navigation Lens (desktop) */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center justify-center min-w-0">
            <GlassTabs<AppView>
              aria-label="Primary sections"
              size="md"
              highlightClassName="bg-[#ff073a]"
              value={activeView}
              onValueChange={(id) => navigateTo(id)}
              options={[
                { value: 'geology', label: 'Geology' },
                { value: 'catalog', label: 'Store' },
                { value: 'builder', label: 'Builder' },
                { value: 'finance', label: 'Finance' },
                { value: 'dashboard', label: currentUser ? currentUser.name.split(' ')[0] : 'Account' },
              ]}
            />
          </nav>

          {/* Zone 3: Compact Utility Cluster */}
          <div className="flex items-center gap-2 shrink-0">
            <GlassButtonGroup
              aria-label="Store utilities"
              material="clear"
              tint={0.24}
              size="sm"
              className="text-white"
            >
              {compareList.length > 0 && (
                <>
                  <GlassButtonGroupItem
                    reveal={`Compare (${compareList.length})`}
                    aria-label="Compare items"
                    onClick={() => setCompareOpen(true)}
                    className="text-emerald-300"
                  >
                    <Scale className="w-4 h-4" />
                  </GlassButtonGroupItem>
                  <GlassButtonGroupSeparator />
                </>
              )}
              <GlassButtonGroupItem
                reveal={cartItemCount > 0 ? `Cart (${cartItemCount})` : 'Cart'}
                aria-label="Open cart"
                onClick={() => setCartOpen(true)}
              >
                <span className="relative inline-flex items-center">
                  <ShoppingCart className="w-4 h-4" />
                  {cartItemCount > 0 && (
                    <motion.span
                      key={cartItemCount}
                      initial={{ scale: 1.55, opacity: 0.6 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: 'spring', stiffness: 520, damping: 20 }}
                      className="ml-1.5 font-mono text-[11px] font-semibold text-[#ff073a] tabular-nums inline-block"
                    >
                      {cartItemCount}
                    </motion.span>
                  )}
                </span>
              </GlassButtonGroupItem>
            </GlassButtonGroup>

            {/* Elastic Glass Dropdown for Info (desktop) / Full Nav (mobile & tablet) */}
            <GlassDropdownMenu>
              <GlassDropdownMenuTrigger asChild>
                <GlassButton
                  material="clear"
                  size="sm"
                  tint={0.22}
                  className="w-9 h-9 !px-0 text-white"
                  aria-label="Open menu"
                >
                  <Menu className="w-4 h-4" />
                </GlassButton>
              </GlassDropdownMenuTrigger>
              <GlassDropdownMenuContent align="end" sideOffset={10} className="w-52">
                <div className="lg:hidden">
                  <GlassDropdownMenuItem onSelect={() => navigateTo('geology')}>
                    <Compass className="w-4 h-4 mr-2.5 text-neutral-400" />
                    <span>Geology</span>
                  </GlassDropdownMenuItem>
                  <GlassDropdownMenuItem onSelect={() => navigateTo('catalog')}>
                    <Store className="w-4 h-4 mr-2.5 text-neutral-400" />
                    <span>Store</span>
                  </GlassDropdownMenuItem>
                  <GlassDropdownMenuItem onSelect={() => navigateTo('builder')}>
                    <Sparkles className="w-4 h-4 mr-2.5 text-[#ff073a]" />
                    <span>AI Rig Builder</span>
                  </GlassDropdownMenuItem>
                  <GlassDropdownMenuItem onSelect={() => navigateTo('finance')}>
                    <Wallet className="w-4 h-4 mr-2.5 text-neutral-400" />
                    <span>EMI Finance</span>
                  </GlassDropdownMenuItem>
                  <GlassDropdownMenuItem onSelect={() => navigateTo('dashboard')}>
                    <User className="w-4 h-4 mr-2.5 text-neutral-400" />
                    <span>{currentUser ? currentUser.name : 'Account'}</span>
                  </GlassDropdownMenuItem>
                  <GlassDropdownMenuSeparator />
                </div>
                <GlassDropdownMenuItem onSelect={() => setAboutOpen(true)}>
                  <Info className="w-4 h-4 mr-2.5 text-neutral-400" />
                  <span>About Lithos</span>
                </GlassDropdownMenuItem>
                <GlassDropdownMenuItem onSelect={() => setContactOpen(true)}>
                  <Mail className="w-4 h-4 mr-2.5 text-neutral-400" />
                  <span>Contact</span>
                </GlassDropdownMenuItem>
              </GlassDropdownMenuContent>
            </GlassDropdownMenu>
          </div>
        </div>
      </header>

      {/* Main Content Stage — hero bleeds beneath floating bar; inner views clear cleanly */}
      <main className={`${activeView === 'geology' ? 'pt-0' : 'pt-[88px]'} overflow-x-clip relative z-10 min-h-[100dvh]`}>
        <AnimatePresence mode="wait">
          {activeView === 'geology' ? (
            <motion.div
              key="geology"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            >
              <LithosHero
                onStartDigging={() => navigateTo('catalog')}
                onOpenBuilder={() => navigateTo('builder')}
              />
              <LithosShowcase
                products={products}
                onExploreCatalog={(cat) => {
                  if (cat) setActiveCategory(cat);
                  navigateTo('catalog');
                }}
                onOpenBuilder={() => navigateTo('builder')}
                onSelectProduct={setSelectedProduct}
                onAddToCart={handleAddToCart}
              />
            </motion.div>
          ) : (
            <motion.div
              key={activeView}
              initial={{ opacity: 0, y: 18, scale: 0.992 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.992 }}
              transition={{ type: 'spring', stiffness: 320, damping: 32, mass: 0.8 }}
              className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-10 py-8 sm:py-10 space-y-8"
            >
              {/* Clean Editorial Page Heading (no duplicate tabs!) */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-white/[0.08]">
                <div className="space-y-1.5">
                  <p className="text-xs text-neutral-400 tracking-wide">
                    {VIEW_META[activeView].kicker}
                  </p>
                  <h1 className="font-playfair italic text-white text-3xl sm:text-5xl leading-[1.02] text-balance">
                    {VIEW_META[activeView].title}
                  </h1>
                  <p className="text-sm text-neutral-400 max-w-2xl leading-relaxed pt-1">
                    {VIEW_META[activeView].subtitle}
                  </p>
                </div>

                {activeView === 'catalog' && (
                  <div className="flex items-center gap-6 text-xs text-neutral-400 font-mono shrink-0 tabular-nums">
                    <div>
                      <span className="text-white font-semibold">{products.length}</span> SKUs
                    </div>
                    <span aria-hidden="true" className="text-white/15">·</span>
                    <div>
                      <span className="text-white font-semibold">0%</span> 3m EMI
                    </div>
                    <span aria-hidden="true" className="text-white/15">·</span>
                    <div>INR Live</div>
                  </div>
                )}
              </div>

              {/* VIEW: Catalog */}
              {activeView === 'catalog' && (
                <div className="space-y-6">
                  {/* Animated Horizontal Category Command Rail */}
                  <div className="relative optical-glass rounded-2xl p-1.5 overflow-hidden">
                    <div
                      className="flex items-center gap-1 overflow-x-auto scrollbar-none scroll-smooth"
                      role="tablist"
                      aria-label="Filter hardware by category"
                    >
                      {categoriesList.map((cat) => {
                        const isActive = activeCategory === cat;
                        return (
                          <button
                            key={cat}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            onClick={() => setActiveCategory(cat)}
                            className={`relative shrink-0 px-3.5 py-2 rounded-xl text-xs font-medium inline-flex items-center gap-2 cursor-pointer transition-colors duration-200 ${
                              isActive ? 'text-black' : 'text-neutral-400 hover:text-white'
                            }`}
                          >
                            {isActive && (
                              <motion.span
                                layoutId="store-cat-bar"
                                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                                className="absolute inset-0 rounded-xl bg-white"
                              />
                            )}
                            <span className="relative z-10 whitespace-nowrap">{cat}</span>
                            <span
                              className={`relative z-10 font-mono text-[10px] tabular-nums ${
                                isActive ? 'text-black/60' : 'text-neutral-500'
                              }`}
                            >
                              {categoryCounts[cat] ?? 0}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
                    {/* Sticky Desktop Floating Optical Glass Filter Rail */}
                    <aside className="hidden lg:block lg:col-span-1 lg:sticky lg:top-[88px] z-20 p-5 rounded-[24px] optical-glass">
                      {renderFilterControls('desktop')}
                    </aside>

                    {/* Product Grid Column */}
                    <div className="lg:col-span-3 space-y-6">
                      {/* Crisp Toolbar: Count + Mobile Filter + View Toggle + Glass Sort */}
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-2 text-xs text-neutral-400 font-mono">
                          <span className="text-white inline-flex items-center font-semibold">
                            <GlassCounter value={filteredProducts.length} follow />
                          </span>
                          <span>results</span>
                          <span aria-hidden="true" className="text-white/20">·</span>
                          <span className="text-neutral-300 truncate max-w-[200px]">
                            {activeCategory === 'All' ? 'All hardware' : activeCategory}
                            {activeBrand !== 'All' ? ` / ${activeBrand}` : ''}
                          </span>
                        </div>

                        <div className="flex items-center gap-2.5 w-full sm:w-auto">
                          <GlassButton
                            material="clear"
                            size="sm"
                            tint={0.22}
                            onClick={() => setMobileFiltersOpen(true)}
                            className="lg:hidden inline-flex items-center gap-1.5 text-xs font-semibold text-white shrink-0"
                          >
                            <SlidersHorizontal className="w-3.5 h-3.5 text-[#ff073a]" />
                            <span>Filters</span>
                          </GlassButton>

                          {/* Segmented Grid / List Toggle with spring layoutId */}
                          <div
                            className="inline-flex items-center p-1 rounded-xl bg-white/[0.04] border border-white/[0.08] shrink-0"
                            role="group"
                            aria-label="Product layout"
                          >
                            {([
                              { mode: 'grid', icon: LayoutGrid, label: 'Grid view' },
                              { mode: 'list', icon: List, label: 'List view' },
                            ] as const).map(({ mode, icon: Icon, label }) => {
                              const active = storeViewMode === mode;
                              return (
                                <button
                                  key={mode}
                                  type="button"
                                  aria-label={label}
                                  aria-pressed={active}
                                  onClick={() => setStoreViewMode(mode)}
                                  className={`relative p-1.5 rounded-lg cursor-pointer transition-colors duration-200 ${
                                    active ? 'text-black' : 'text-neutral-400 hover:text-white'
                                  }`}
                                >
                                  {active && (
                                    <motion.span
                                      layoutId="store-view-toggle"
                                      transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                                      className="absolute inset-0 rounded-lg bg-white"
                                    />
                                  )}
                                  <Icon className="relative z-10 w-3.5 h-3.5" />
                                </button>
                              );
                            })}
                          </div>

                          <div className="flex-1 sm:flex-none sm:w-52 relative z-20">
                            <GlassSelect
                              label={<span className="sr-only">Sort products</span>}
                              value={sortBy}
                              onValueChange={(val) => setSortBy((val as SortOption) || 'featured')}
                              options={sortOptions}
                              placeholder="Sort"
                              className="!w-full !gap-0"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Interactive 3-Slide Featured Flagship Spotlight Carousel */}
                      {!hasActiveFilters && sortBy === 'featured' && featuredFlagships.length > 0 && (() => {
                        const featured = featuredFlagships[safeFeaturedIdx];
                        const specsEntries = Object.entries(featured.specifications || {}).slice(0, 4);
                        const benchEntries = Object.entries(featured.benchmarks || {}).slice(0, 2);
                        return (
                          <div
                            tabIndex={0}
                            onKeyDown={(e) => {
                              if (featuredFlagships.length <= 1) return;
                              if (e.key === 'ArrowRight') {
                                setFeaturedIdx((prev) => (prev + 1) % featuredFlagships.length);
                              } else if (e.key === 'ArrowLeft') {
                                setFeaturedIdx(
                                  (prev) =>
                                    (prev - 1 + featuredFlagships.length) %
                                    featuredFlagships.length
                                );
                              }
                            }}
                            onMouseEnter={() => setFeaturedPaused(true)}
                            onMouseLeave={() => setFeaturedPaused(false)}
                            onFocus={() => setFeaturedPaused(true)}
                            onBlur={() => setFeaturedPaused(false)}
                            className="focus:outline-none focus-visible:ring-1 focus-visible:ring-white/30 rounded-[26px]"
                          >
                            <SpotlightTilt
                              maxTilt={2.2}
                              className="optical-glass optical-hover glass-sheen rounded-[26px] p-5 sm:p-7 relative overflow-hidden group"
                            >
                              {/* Slide Switch Header: Index Tabs + Arrows */}
                              <div className="flex items-center justify-between gap-4 pb-5 mb-5 border-b border-white/[0.07]">
                                <div className="flex items-center gap-4">
                                  {featuredFlagships.map((slide, i) => {
                                    const active = i === safeFeaturedIdx;
                                    return (
                                      <button
                                        key={slide.id}
                                        type="button"
                                        onClick={() => setFeaturedIdx(i)}
                                        className={`relative pb-1 text-xs font-mono cursor-pointer transition-colors duration-200 flex items-center gap-1.5 ${
                                          active ? 'text-white' : 'text-neutral-500 hover:text-neutral-300'
                                        }`}
                                      >
                                        <span className="tabular-nums">0{i + 1}</span>
                                        <span className="hidden sm:inline font-sans font-medium truncate max-w-[110px]">
                                          {slide.brand}
                                        </span>
                                        {active && (
                                          <motion.span
                                            layoutId="flagship-tab-line"
                                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                            className="absolute left-0 right-0 -bottom-[1px] h-[2px] bg-white rounded-full"
                                          />
                                        )}
                                      </button>
                                    );
                                  })}
                                </div>

                                {featuredFlagships.length > 1 && (
                                  <div className="flex items-center gap-1.5 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setFeaturedIdx(
                                          (prev) =>
                                            (prev - 1 + featuredFlagships.length) %
                                            featuredFlagships.length
                                        )
                                      }
                                      aria-label="Previous flagship"
                                      className="w-8 h-8 rounded-full bg-white/[0.04] hover:bg-white/[0.12] border border-white/[0.08] text-neutral-300 hover:text-white flex items-center justify-center cursor-pointer transition-all active:scale-90"
                                    >
                                      <ChevronLeft className="w-4 h-4" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setFeaturedIdx((prev) => (prev + 1) % featuredFlagships.length)
                                      }
                                      aria-label="Next flagship"
                                      className="w-8 h-8 rounded-full bg-white/[0.04] hover:bg-white/[0.12] border border-white/[0.08] text-neutral-300 hover:text-white flex items-center justify-center cursor-pointer transition-all active:scale-90"
                                    >
                                      <ChevronRight className="w-4 h-4" />
                                    </button>
                                  </div>
                                )}
                              </div>

                              <AnimatePresence mode="wait">
                                <motion.div
                                  key={featured.id}
                                  initial={{ opacity: 0, x: 20 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  exit={{ opacity: 0, x: -20 }}
                                  transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
                                  className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center"
                                >
                                  <button
                                    type="button"
                                    onClick={() => setSelectedProduct(featured)}
                                    className="md:col-span-5 relative aspect-[4/3] w-full rounded-2xl bg-[#08080c] border border-white/[0.08] overflow-hidden cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff073a]"
                                  >
                                    <motion.img
                                      key={featured.image}
                                      initial={{ scale: 1.07, opacity: 0.8 }}
                                      animate={{ scale: 1, opacity: 1 }}
                                      transition={{ duration: 0.58, ease: [0.16, 1, 0.3, 1] }}
                                      src={getOptimizedImageUrl(featured.image, 680, 85)}
                                      alt={featured.name}
                                      loading="eager"
                                      referrerPolicy="no-referrer"
                                      onError={(e) => {
                                        const target = e.currentTarget;
                                        if (target.src !== FALLBACK_TECH_IMAGE)
                                          target.src = FALLBACK_TECH_IMAGE;
                                      }}
                                      className="w-full h-full object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                                    />
                                    {/* Precision framing corner ticks */}
                                    <span aria-hidden="true" className="pointer-events-none absolute top-2.5 left-2.5 w-3 h-3 border-t border-l border-white/45" />
                                    <span aria-hidden="true" className="pointer-events-none absolute top-2.5 right-2.5 w-3 h-3 border-t border-r border-white/45" />
                                    <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 left-2.5 w-3 h-3 border-b border-l border-white/45" />
                                    <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 right-2.5 w-3 h-3 border-b border-r border-white/45" />
                                  </button>

                                  <div className="md:col-span-7 flex flex-col justify-between gap-4">
                                    <div className="space-y-3">
                                      <p className="text-xs font-mono text-neutral-400">
                                        Flagship · {featured.brand} · {featured.category}
                                      </p>
                                      <div className="overflow-hidden">
                                        <motion.h2
                                          initial={{ y: '100%' }}
                                          animate={{ y: '0%' }}
                                          transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                                          onClick={() => setSelectedProduct(featured)}
                                          className="font-display text-2xl sm:text-3xl font-semibold text-white leading-tight cursor-pointer hover:text-[#ff073a] transition-colors"
                                        >
                                          {featured.name}
                                        </motion.h2>
                                      </div>
                                      {specsEntries.length > 0 && (
                                        <div className="grid grid-cols-2 gap-x-6 gap-y-2.5 pt-2 border-t border-white/[0.06]">
                                          {specsEntries.map(([k, v]) => (
                                            <div key={k} className="min-w-0">
                                              <div className="text-[10px] font-mono text-neutral-500 truncate">
                                                {k}
                                              </div>
                                              <div className="text-xs font-mono text-neutral-100 truncate mt-0.5">
                                                {String(v)}
                                              </div>
                                            </div>
                                          ))}
                                        </div>
                                      )}
                                      {benchEntries.length > 0 && (
                                        <div className="grid grid-cols-2 gap-4 pt-2 border-t border-white/[0.06]">
                                          {benchEntries.map(([label, score], bi) => (
                                            <div key={label} className="space-y-1">
                                              <div className="flex justify-between text-[10px] font-mono tabular-nums">
                                                <span className="text-neutral-400 truncate pr-2">{label}</span>
                                                <span className="text-white font-semibold">{score}%</span>
                                              </div>
                                              <div className="h-[2px] w-full bg-white/[0.08] rounded-full overflow-hidden">
                                                <motion.div
                                                  initial={{ scaleX: 0 }}
                                                  animate={{ scaleX: Math.max(0.05, Math.min(1, Number(score) / 100)) }}
                                                  transition={{ duration: 0.6, delay: 0.1 + bi * 0.08, ease: [0.16, 1, 0.3, 1] }}
                                                  style={{ transformOrigin: 'left' }}
                                                  className="h-full bg-white rounded-full"
                                                />
                                              </div>
                                            </div>
                                          ))}
                                        </div>
                                      )}
                                    </div>

                                    <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/[0.08]">
                                      <div className="flex items-baseline gap-2.5">
                                        <span className="text-white text-2xl font-mono font-semibold tabular-nums">
                                          ₹{featured.price.toLocaleString('en-IN')}
                                        </span>
                                        {featured.originalPrice > featured.price && (
                                          <span className="text-neutral-500 text-xs line-through font-mono tabular-nums">
                                            ₹{featured.originalPrice.toLocaleString('en-IN')}
                                          </span>
                                        )}
                                      </div>

                                      <div className="flex items-center gap-2.5 w-full sm:w-auto">
                                        <GlassButton
                                          material="clear"
                                          size="sm"
                                          tint={0.24}
                                          onClick={() => setSelectedProduct(featured)}
                                          className="flex-1 sm:flex-none text-xs font-semibold text-white"
                                        >
                                          Quick Specs
                                        </GlassButton>
                                        <GlassButton
                                          material="tinted"
                                          size="sm"
                                          onClick={() => handleAddToCart(featured)}
                                          className="flex-1 sm:flex-none bg-[#ff073a] text-white text-xs font-semibold"
                                        >
                                          Add to Cart
                                        </GlassButton>
                                      </div>
                                    </div>
                                  </div>
                                </motion.div>
                              </AnimatePresence>

                              {/* Solid flat crimson auto-advance progress hairline (zero gradient) */}
                              {featuredFlagships.length > 1 && (
                                <div className="absolute left-0 right-0 bottom-0 h-[2px] bg-white/[0.06] overflow-hidden">
                                  <motion.div
                                    key={`${safeFeaturedIdx}-${featuredPaused ? 'p' : 'r'}`}
                                    initial={{ scaleX: 0 }}
                                    animate={{ scaleX: featuredPaused ? 0 : 1 }}
                                    transition={
                                      featuredPaused
                                        ? { duration: 0.2 }
                                        : { duration: 5.5, ease: 'linear' }
                                    }
                                    className="h-full w-full bg-[#ff073a] origin-left"
                                  />
                                </div>
                              )}
                            </SpotlightTilt>
                          </div>
                        );
                      })()}

                      {/* Fast GPU-only Grid / List Product Matrix (no 76-node FLIP layout thrashing) */}
                      {filteredProducts.length > 0 ? (() => {
                        const visibleProducts = filteredProducts.slice(0, visibleCatalogCount);
                        const remainingCount = filteredProducts.length - visibleProducts.length;
                        return (
                          <div className="space-y-8">
                            <motion.div
                              key={`${activeCategory}-${activeBrand}-${sortBy}-${storeViewMode}-${inStockOnly}`}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                              className={
                                storeViewMode === 'grid'
                                  ? 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6'
                                  : 'flex flex-col gap-3.5'
                              }
                            >
                              {visibleProducts.map((product) => (
                                <ProductCard
                                  key={product.id}
                                  product={product}
                                  variant={storeViewMode}
                                  onAddToCart={handleAddToCart}
                                  onAddToWishlist={handleToggleWishlist}
                                  onAddToCompare={handleToggleCompare}
                                  onSelectProduct={setSelectedProduct}
                                  isWishlisted={wishlistIdSet.has(product.id)}
                                  isCompared={compareIdSet.has(product.id)}
                                />
                              ))}
                            </motion.div>

                            {remainingCount > 0 && (
                              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                                <GlassButton
                                  material="clear"
                                  size="md"
                                  tint={0.26}
                                  onClick={() => setVisibleCatalogCount((c) => c + 18)}
                                  className="text-xs font-semibold text-white px-6"
                                >
                                  Show {Math.min(18, remainingCount)} more ({remainingCount} left)
                                </GlassButton>
                                <button
                                  type="button"
                                  onClick={() => setVisibleCatalogCount(filteredProducts.length)}
                                  className="text-xs text-neutral-400 hover:text-white px-3 py-2 cursor-pointer transition-colors"
                                >
                                  Show all {filteredProducts.length}
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })() : (
                        <div className="py-20 px-6 border border-dashed border-white/10 rounded-3xl flex flex-col items-center justify-center text-center gap-3">
                          <SlidersHorizontal className="w-7 h-7 text-neutral-500" />
                          <h3 className="text-white font-semibold text-base">
                            No hardware matches these filters
                          </h3>
                          <p className="text-neutral-400 text-sm max-w-md">
                            Try clearing your search term, brand selection, or availability filter.
                          </p>
                          <div className="pt-2">
                            <GlassButton
                              material="tinted"
                              size="sm"
                              onClick={handleResetFilters}
                              className="bg-[#ff073a] text-white text-xs font-semibold px-5"
                            >
                              Clear All Filters
                            </GlassButton>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* VIEW: AI Rig Builder */}
              {activeView === 'builder' && (
                <React.Suspense fallback={<SuspenseSpinner label="Loading AI Rig Builder..." />}>
                  <AIPCBuilder
                    onAddToBuild={handleAddBuildToDashboard}
                    onAddToCart={handleAddToCart}
                    onShowNotification={showToast}
                  />
                </React.Suspense>
              )}

              {/* VIEW: EMI Finance & UPI */}
              {activeView === 'finance' && (
                <React.Suspense fallback={<SuspenseSpinner label="Preparing Finance Calculator..." />}>
                  <ExtraFeatures
                    cartTotal={cartTotal}
                    coupons={coupons}
                    onApplyCoupon={handleApplyCouponCode}
                    onShowNotification={showToast}
                    products={products}
                    onAddToCart={handleAddToCart}
                    defaultCalcMode={checkoutFromCart ? 'cart' : 'hot'}
                    onCheckoutComplete={handleCheckoutComplete}
                  />
                </React.Suspense>
              )}

              {/* VIEW: Account Dashboard */}
              {activeView === 'dashboard' && (
                <React.Suspense fallback={<SuspenseSpinner label="Loading Account Workspace..." />}>
                  {currentUser ? (
                    <UserDashboard
                      wishlist={wishlist}
                      savedBuilds={savedBuilds}
                      orders={orders}
                      onRemoveFromWishlist={handleToggleWishlist}
                      onLoadBuild={(components) => {
                        Object.values(components).forEach((p) => handleAddToCart(p as Product));
                        toast.success('All build components added to cart');
                      }}
                      onRemoveBuild={(id) => {
                        setSavedBuilds((prev) => prev.filter((b) => b.id !== id));
                        toast.info('Saved build removed');
                      }}
                      currentUser={currentUser}
                      onLogout={() => {
                        localStorage.removeItem('lithos_user');
                        setCurrentUser(null);
                        toast.info('Signed out of Lithos');
                      }}
                    />
                  ) : (
                    <LoginPage
                      onLoginSuccess={(user) => {
                        setCurrentUser(user);
                        toast.success(`Welcome back, ${user.name}`);
                      }}
                    />
                  )}
                </React.Suspense>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Slide-over Cart Drawer (z-60) */}
      <AnimatePresence>
        {cartOpen && (
          <div className="fixed inset-0 z-60 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCartOpen(false)}
              className="absolute inset-0 bg-black/65 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 36, mass: 0.9 }}
              className="relative w-full max-w-md h-full optical-glass-strong !border-y-0 !border-r-0 flex flex-col"
            >
              <div className="p-5 border-b border-white/[0.08] flex justify-between items-center">
                <div className="flex items-center gap-2.5">
                  <ShoppingCart className="w-4 h-4 text-[#ff073a]" />
                  <h3 className="text-white text-sm font-semibold">Shopping Cart</h3>
                  <span className="text-xs text-neutral-500 font-mono tabular-nums">({cartItemCount})</span>
                </div>
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  className="text-neutral-400 hover:text-white p-2 rounded-full hover:bg-white/[0.06] cursor-pointer transition-colors"
                  aria-label="Close cart"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-3 custom-scrollbar">
                {cart.length > 0 ? (
                  cart.map((item) => (
                    <div
                      key={item.product.id}
                      className="flex items-center justify-between gap-3 py-3.5 border-b border-white/[0.07] last:border-0"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={getOptimizedImageUrl(item.product.image, 96, 70)}
                          alt={item.product.name}
                          className="w-12 h-12 rounded-xl object-contain bg-[#09090d] p-1 shrink-0"
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            const target = e.currentTarget;
                            if (target.src !== FALLBACK_TECH_IMAGE) target.src = FALLBACK_TECH_IMAGE;
                          }}
                        />
                        <div className="min-w-0">
                          <h4 className="text-white text-xs font-semibold truncate">{item.product.name}</h4>
                          <p className="text-[#ff073a] text-xs font-mono font-semibold mt-0.5 tabular-nums">
                            ₹{item.product.price.toLocaleString('en-IN')}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleUpdateQuantity(item.product.id, -1)}
                          className="w-7 h-7 flex items-center justify-center text-neutral-300 hover:text-white bg-white/[0.05] hover:bg-white/[0.1] rounded-lg cursor-pointer transition-colors"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-white text-xs font-mono font-semibold w-5 text-center tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleUpdateQuantity(item.product.id, 1)}
                          className="w-7 h-7 flex items-center justify-center text-neutral-300 hover:text-white bg-white/[0.05] hover:bg-white/[0.1] rounded-lg cursor-pointer transition-colors"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveFromCart(item.product.id)}
                          className="p-1.5 text-neutral-500 hover:text-rose-400 ml-1 cursor-pointer transition-colors"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center gap-3 text-neutral-500 py-12">
                    <ShoppingCart className="w-10 h-10 text-neutral-600" />
                    <p className="text-sm font-medium text-neutral-300">Your cart is empty</p>
                    <p className="text-xs max-w-[240px]">Browse the catalog or build a custom PC to add components.</p>
                    <GlassButton
                      material="clear"
                      size="sm"
                      tint={0.22}
                      onClick={() => navigateTo('catalog')}
                      className="text-xs font-semibold text-white mt-1"
                    >
                      Browse Store
                    </GlassButton>
                  </div>
                )}
              </div>

              {cart.length > 0 && (
                <div className="p-5 border-t border-white/[0.09] bg-black/40 space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <GlassInput
                        size="sm"
                        placeholder="Promo code (e.g. LITHOS10)"
                        value={couponCodeInput}
                        onValueChange={(val) => setCouponCodeInput(val)}
                        aria-invalid={couponInvalid || undefined}
                        tint={0.42}
                        className="flex-1"
                      />
                      <GlassButton
                        material="clear"
                        size="sm"
                        tint={0.26}
                        onClick={() => handleApplyCouponCode()}
                        className="text-xs font-semibold text-white shrink-0"
                      >
                        Apply
                      </GlassButton>
                    </div>
                    {couponStatus && (
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className={appliedDiscountPercentage > 0 ? 'text-emerald-400' : 'text-rose-400'}>
                          {couponStatus}
                        </span>
                        {appliedDiscountPercentage > 0 && (
                          <button
                            type="button"
                            onClick={handleRemoveCoupon}
                            className="text-neutral-400 hover:text-white underline cursor-pointer font-mono text-[11px]"
                          >
                            Remove {appliedCouponCode || ''}
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between text-neutral-400">
                      <span>Subtotal</span>
                      <span className="font-mono tabular-nums">₹{cartSubtotal.toLocaleString('en-IN')}</span>
                    </div>
                    {appliedDiscountPercentage > 0 && (
                      <div className="flex justify-between text-emerald-400">
                        <span>Discount ({appliedDiscountPercentage}%)</span>
                        <span className="font-mono tabular-nums">-₹{cartDiscountAmount.toLocaleString('en-IN')}</span>
                      </div>
                    )}
                    <div className="flex justify-between items-center text-white font-semibold text-sm border-t border-white/[0.08] pt-2.5">
                      <span>Total</span>
                      <span className="font-mono text-[#ff073a] text-base inline-flex items-center tabular-nums">
                        ₹<GlassCounter value={cartTotal} follow locales="en-IN" />
                      </span>
                    </div>
                  </div>

                  <GlassActionButton
                    material="tinted"
                    size="lg"
                    icon={<ArrowRight className="w-4 h-4" />}
                    pendingLabel="Opening"
                    successLabel="Ready"
                    resetAfter={1000}
                    onAction={() => {
                      setCartOpen(false);
                      setCheckoutFromCart(true);
                      setActiveView('finance');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                      return new Promise<void>((r) => setTimeout(r, 220));
                    }}
                    className="w-full bg-[#ff073a] text-white font-semibold text-sm"
                  >
                    Checkout & UPI
                  </GlassActionButton>
                </div>
              )}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Mobile Filter Sheet (z-60) — reuses exact same liquid-glass controls */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <div className="fixed inset-0 z-60 flex justify-start lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileFiltersOpen(false)}
              className="absolute inset-0 bg-black/65 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-xs h-full optical-glass-strong !border-y-0 !border-l-0 flex flex-col"
            >
              <div className="p-5 border-b border-white/[0.08] flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-[#ff073a]" />
                  <h3 className="text-white text-sm font-semibold">Filters</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="text-neutral-400 hover:text-white p-2 rounded-full hover:bg-white/[0.06] cursor-pointer"
                  aria-label="Close filters"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-5 custom-scrollbar">
                {renderFilterControls('mobile')}
              </div>
              <div className="p-4 border-t border-white/[0.08]">
                <GlassButton
                  material="tinted"
                  size="md"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="w-full bg-[#ff073a] text-white text-xs font-semibold"
                >
                  Show {filteredProducts.length} Results
                </GlassButton>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Product Comparison Modal (z-80) */}
      <AnimatePresence>
        {compareOpen && compareList.length > 0 && (
          <div
            className="fixed inset-0 z-80 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setCompareOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="optical-glass-strong p-6 sm:p-8 rounded-[28px] w-full max-w-5xl max-h-[88vh] overflow-y-auto custom-scrollbar space-y-6"
            >
              <div className="flex justify-between items-center border-b border-white/[0.08] pb-4">
                <div className="flex items-center gap-2.5">
                  <Scale className="w-4 h-4 text-emerald-400" />
                  <h3 className="text-white text-base font-semibold">
                    Compare Components ({compareList.length})
                  </h3>
                </div>
                <GlassButton
                  material="clear"
                  size="sm"
                  tint={0.22}
                  onClick={() => setCompareOpen(false)}
                  className="text-xs font-semibold text-white"
                >
                  Close
                </GlassButton>
              </div>

              {(() => {
                const allSpecKeys = Array.from(
                  new Set(compareList.flatMap((prod) => Object.keys(prod.specifications || {})))
                );
                return (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[640px]">
                      <thead>
                        <tr className="border-b border-white/[0.08]">
                          <th className="py-4 pr-4 text-xs font-medium text-neutral-400 w-1/5">Specification</th>
                          {compareList.map((prod) => (
                            <th key={prod.id} className="py-4 px-4 text-center w-1/4 relative">
                              <button
                                type="button"
                                onClick={() => handleToggleCompare(prod)}
                                className="absolute top-2 right-2 p-1 rounded-full text-neutral-400 hover:text-white hover:bg-white/10 cursor-pointer"
                                aria-label={`Remove ${prod.name}`}
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                              <img
                                src={getOptimizedImageUrl(prod.image, 120, 120)}
                                alt={prod.name}
                                className="w-20 h-20 mx-auto object-contain rounded-xl bg-[#08080b] p-2 mb-2"
                                loading="lazy"
                                referrerPolicy="no-referrer"
                                onError={(e) => {
                                  const target = e.currentTarget;
                                  if (target.src !== FALLBACK_TECH_IMAGE) target.src = FALLBACK_TECH_IMAGE;
                                }}
                              />
                              <span className="text-[11px] text-neutral-400 font-normal block">{prod.brand}</span>
                              <h4 className="text-white text-xs font-semibold truncate mt-0.5 max-w-[180px] mx-auto">
                                {prod.name}
                              </h4>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.06] text-xs">
                        <tr>
                          <td className="py-3 pr-4 text-neutral-400 font-medium">Price</td>
                          {compareList.map((prod) => (
                            <td key={prod.id} className="py-3 px-4 text-center font-mono font-semibold text-[#ff073a] tabular-nums">
                              ₹{prod.price.toLocaleString('en-IN')}
                            </td>
                          ))}
                        </tr>
                        <tr>
                          <td className="py-3 pr-4 text-neutral-400 font-medium">Category</td>
                          {compareList.map((prod) => (
                            <td key={prod.id} className="py-3 px-4 text-center text-neutral-200">{prod.category}</td>
                          ))}
                        </tr>
                        <tr>
                          <td className="py-3 pr-4 text-neutral-400 font-medium">Rating</td>
                          {compareList.map((prod) => (
                            <td key={prod.id} className="py-3 px-4 text-center text-neutral-200 font-mono tabular-nums">
                              ★ {prod.rating} ({prod.reviewsCount})
                            </td>
                          ))}
                        </tr>
                        <tr>
                          <td className="py-3 pr-4 text-neutral-400 font-medium">Availability</td>
                          {compareList.map((prod) => (
                            <td key={prod.id} className="py-3 px-4 text-center font-medium">
                              <span className={prod.stockAvailability ? 'text-emerald-400' : 'text-rose-400'}>
                                {prod.stockAvailability ? 'In Stock' : 'Out of Stock'}
                              </span>
                            </td>
                          ))}
                        </tr>
                        {allSpecKeys.map((key) => (
                          <tr key={key}>
                            <td className="py-3 pr-4 text-neutral-400 font-medium">{key}</td>
                            {compareList.map((prod) => {
                              const specValue = prod.specifications[key];
                              return (
                                <td key={prod.id} className="py-3 px-4 text-center text-neutral-200 font-mono">
                                  {specValue !== undefined
                                    ? typeof specValue === 'boolean'
                                      ? specValue
                                        ? 'Yes'
                                        : 'No'
                                      : specValue.toString()
                                    : '—'}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                        <tr>
                          <td className="py-4 pr-4" />
                          {compareList.map((prod) => (
                            <td key={prod.id} className="py-4 px-4 text-center">
                              <GlassButton
                                material="tinted"
                                size="sm"
                                onClick={() => {
                                  handleAddToCart(prod);
                                  setCompareOpen(false);
                                }}
                                className="w-full bg-[#ff073a] text-white text-xs font-semibold"
                              >
                                Add to Cart
                              </GlassButton>
                            </td>
                          ))}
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

      {/* Product Detail Modal (z-80) */}
      <AnimatePresence>
        {selectedProduct && (
          <React.Suspense
            fallback={
              <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-80 flex items-center justify-center">
                <SuspenseSpinner label="Loading specifications..." />
              </div>
            }
          >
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

      {/* About Modal (z-80) — clean obsidian glass, zero thick left accent stripe */}
      <AnimatePresence>
        {aboutOpen && (
          <div className="fixed inset-0 z-80 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setAboutOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-2xl optical-glass-strong rounded-[28px] overflow-hidden p-6 sm:p-8 space-y-6 max-h-[88vh] overflow-y-auto custom-scrollbar"
            >
              <div className="flex justify-between items-start gap-4">
                <div>
                  <p className="text-xs text-neutral-400">About Lithos</p>
                  <h2 className="text-white text-3xl font-playfair italic mt-1">Silicon & Stone</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setAboutOpen(false)}
                  className="text-neutral-400 hover:text-white p-2 rounded-full hover:bg-white/[0.06] cursor-pointer"
                  aria-label="Close about dialog"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="text-sm text-neutral-300 leading-relaxed">
                Lithos pairs interactive geological visualization with a custom PC hardware storefront and AI-assisted compatibility builder.
              </p>

              <GlassAccordion variant="tiles" defaultValue={['builder']} className="w-full">
                <GlassAccordionItem value="builder">
                  <GlassAccordionTrigger>AI Custom Rig Builder</GlassAccordionTrigger>
                  <GlassAccordionContent>
                    Balances CPU, GPU, motherboard socket, memory, and power headroom across gaming, rendering, and AI workloads.
                  </GlassAccordionContent>
                </GlassAccordionItem>
                <GlassAccordionItem value="geology">
                  <GlassAccordionTrigger>Geological Strata Reveal</GlassAccordionTrigger>
                  <GlassAccordionContent>
                    Interactive spotlight viewport layered with native WebGL2 optical glass surfaces and smooth compositor animations.
                  </GlassAccordionContent>
                </GlassAccordionItem>
                <GlassAccordionItem value="checkout">
                  <GlassAccordionTrigger>EMI Financing & UPI Checkout</GlassAccordionTrigger>
                  <GlassAccordionContent>
                    Live monthly installment calculations with magnifying tenure slider, down-payment toggle, and slide-to-confirm checkout.
                  </GlassAccordionContent>
                </GlassAccordionItem>
              </GlassAccordion>

              <div className="pt-2 flex justify-end border-t border-white/[0.08]">
                <GlassButton
                  material="tinted"
                  size="sm"
                  onClick={() => setAboutOpen(false)}
                  className="bg-[#ff073a] text-white text-xs font-semibold px-5"
                >
                  Continue
                </GlassButton>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Contact Modal (z-80) */}
      <AnimatePresence>
        {contactOpen && (
          <div className="fixed inset-0 z-80 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setContactOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-md optical-glass-strong rounded-[28px] p-6 sm:p-8 space-y-6"
            >
              <div className="flex justify-between items-start gap-4">
                <div>
                  <p className="text-xs text-neutral-400">Support & Enquiries</p>
                  <h2 className="text-white text-3xl font-playfair italic mt-1">Contact</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setContactOpen(false)}
                  className="text-neutral-400 hover:text-white p-2 rounded-full hover:bg-white/[0.06] cursor-pointer"
                  aria-label="Close contact dialog"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3">
                <a
                  href="tel:9016134450"
                  className="flex items-center gap-4 p-4 rounded-2xl bg-white/[0.03] border border-white/[0.07] hover:border-white/20 transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#ff073a] shrink-0" />
                  <div className="min-w-0 flex-1">
                    <span className="text-xs text-neutral-400 block">Phone</span>
                    <span className="text-white text-sm font-mono tabular-nums">9016134450</span>
                  </div>
                </a>
                <a
                  href="mailto:yashrajdesai044@gmail.com"
                  className="flex items-center gap-4 p-4 rounded-2xl bg-white/[0.03] border border-white/[0.07] hover:border-white/20 transition-colors"
                >
                  <Mail className="w-4 h-4 text-[#ff073a] shrink-0" />
                  <div className="min-w-0 flex-1">
                    <span className="text-xs text-neutral-400 block">Email</span>
                    <span className="text-white text-sm truncate block">yashrajdesai044@gmail.com</span>
                  </div>
                </a>
                <a
                  href="https://www.linkedin.com/in/yashraj-desai-22aa59376?utm_source=share_via&utm_content=profile&utm_medium=member_android"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-4 p-4 rounded-2xl bg-white/[0.03] border border-white/[0.07] hover:border-white/20 transition-colors"
                >
                  <Linkedin className="w-4 h-4 text-[#ff073a] shrink-0" />
                  <div className="min-w-0 flex-1">
                    <span className="text-xs text-neutral-400 block">LinkedIn</span>
                    <span className="text-white text-sm truncate block">Yashraj Desai</span>
                  </div>
                </a>
              </div>

              <div className="pt-2 flex justify-end border-t border-white/[0.08]">
                <GlassButton
                  material="clear"
                  size="sm"
                  tint={0.22}
                  onClick={() => setContactOpen(false)}
                  className="text-white text-xs font-semibold px-5"
                >
                  Close
                </GlassButton>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* AI Assistant — yields cleanly whenever a modal or drawer is open */}
      <React.Suspense fallback={null}>
        <AIChatBot
          currentView={activeView === 'geology' ? 'geology' : 'store'}
          storeTab={activeView === 'geology' ? 'catalog' : activeView}
          hidden={anyOverlayOpen}
          onShowNotification={showToast}
        />
      </React.Suspense>

      <LithosFooter
        productCount={products.length}
        onNavigate={navigateTo}
        onSelectCategory={setActiveCategory}
        onOpenAbout={() => setAboutOpen(true)}
        onOpenContact={() => setContactOpen(true)}
      />

      {/* Floating Glass Scroll-to-Top Capsule */}
      <AnimatePresence>
        {showScrollTop && !anyOverlayOpen && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 18, scale: 0.88 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.88 }}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.92 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Scroll to top"
            className="fixed bottom-6 left-5 sm:left-7 z-40 w-11 h-11 rounded-full optical-glass-nav flex items-center justify-center text-neutral-200 hover:text-white cursor-pointer"
          >
            <ArrowUp className="w-4 h-4 text-[#ff073a]" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
    </MotionConfig>
  );
}
