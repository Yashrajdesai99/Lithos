import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Gamepad2, Play, Library, Users, MessageSquare, Wallet, CheckCircle2, 
  XCircle, Laptop, Cpu, HardDrive, Sparkles, Star, ChevronLeft, ChevronRight,
  Search, SlidersHorizontal, Info, ShoppingBag, Radio, ShieldCheck, Zap,
  Download, Filter, ArrowRight, Layers, Eye, RefreshCw, AlertTriangle,
  ExternalLink, TrendingUp, Clock, Flame, ArrowUpRight
} from 'lucide-react';

interface NovaPlayStoreProps {
  onNavigateView: (view: 'geology' | 'store' | 'epoch', tab?: 'catalog' | 'builder' | 'dashboard' | 'finance') => void;
}

interface Game {
  id: string;
  title: string;
  category: 'action' | 'rpg' | 'adventure' | 'strategy' | 'indie';
  categoryLabel: string;
  price: number; // 0 for free-to-play
  rating: number;
  friendsPlaying: number;
  thumbnail: string;
  banner: string;
  tags: string[];
  specs: {
    cpu: string;
    gpu: string;
    ram: string;
    storage: string;
    ramGb: number;
  };
  description: string;
  isOwned?: boolean;
  shopUrl?: string;
  platformName?: string;
}

const TRENDING_GAMES: Game[] = [
  // Action / Shooter
  {
    id: 'cs2',
    title: 'Counter-Strike 2',
    category: 'action',
    categoryLabel: 'Action & Shooter',
    price: 0,
    rating: 4.6,
    friendsPlaying: 8,
    thumbnail: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=400&q=80',
    banner: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80',
    tags: ['FPS', 'Tactical', 'Competitive'],
    specs: { cpu: 'Intel i5-7500 / AMD Ryzen 5 1600', gpu: 'NVIDIA GTX 1060', ram: '12 GB', storage: '85 GB SSD', ramGb: 12 },
    description: 'The next era of tactical competitive gaming. Counter-Strike 2 is the largest technical leap in Counter-Strike history, powering game-changing smoke physics and server architectures.',
    isOwned: true,
    shopUrl: 'https://store.steampowered.com/app/730/CounterStrike_2/',
    platformName: 'Steam'
  },
  {
    id: 'valorant',
    title: 'Valorant',
    category: 'action',
    categoryLabel: 'Action & Shooter',
    price: 0,
    rating: 4.5,
    friendsPlaying: 12,
    thumbnail: 'https://images.unsplash.com/photo-1553481187-be93c21490a9?auto=format&fit=crop&w=400&q=80',
    banner: 'https://images.unsplash.com/photo-1553481187-be93c21490a9?auto=format&fit=crop&w=1200&q=80',
    tags: ['Tactical', 'Hero Shooter', 'F2P'],
    specs: { cpu: 'Intel i3-4150', gpu: 'NVIDIA GT 730', ram: '8 GB', storage: '40 GB', ramGb: 8 },
    description: 'A 5v5 character-based tactical shooter where precise gunplay meets unique agent abilities. Overcome adversaries with strategic skill, precise map control, and rapid response times.',
    isOwned: false,
    shopUrl: 'https://playvalorant.com/',
    platformName: 'Riot Games'
  },
  {
    id: 'apex',
    title: 'Apex Legends',
    category: 'action',
    categoryLabel: 'Action & Shooter',
    price: 0,
    rating: 4.4,
    friendsPlaying: 4,
    thumbnail: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=400&q=80',
    banner: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1200&q=80',
    tags: ['Battle Royale', 'Hero Shooter', 'Fast-paced'],
    specs: { cpu: 'Intel i5-3570K', gpu: 'NVIDIA GTX 970', ram: '8 GB', storage: '75 GB', ramGb: 8 },
    description: 'Conquer with character in Apex Legends, a free-to-play Hero shooter where legendary characters with powerful abilities team up to battle for fame and fortune on the fringes of the Frontier.',
    isOwned: true,
    shopUrl: 'https://store.steampowered.com/app/1172470/Apex_Legends/',
    platformName: 'Steam'
  },
  {
    id: 'thefinals',
    title: 'The Finals',
    category: 'action',
    categoryLabel: 'Action & Shooter',
    price: 0,
    rating: 4.7,
    friendsPlaying: 6,
    thumbnail: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=400&q=80',
    banner: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=1200&q=80',
    tags: ['Destructible', 'Team Shooter', 'High Chaos'],
    specs: { cpu: 'Intel i5-9600K', gpu: 'NVIDIA RTX 2060', ram: '16 GB', storage: '45 GB SSD', ramGb: 16 },
    description: 'Join the world\'s ultimate combat entertainment game show! Destruction-centric mechanics in dynamic arena maps where strategy and firepower dictate champion status.',
    isOwned: false,
    shopUrl: 'https://store.steampowered.com/app/2073850/THE_FINALS/',
    platformName: 'Steam'
  },
  {
    id: 'helldivers2',
    title: 'Helldivers 2',
    category: 'action',
    categoryLabel: 'Action & Shooter',
    price: 39.99,
    rating: 4.8,
    friendsPlaying: 15,
    thumbnail: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=400&q=80',
    banner: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1200&q=80',
    tags: ['Co-op', 'Sci-Fi', 'PvE'],
    specs: { cpu: 'Intel i7-9700K', gpu: 'NVIDIA RTX 2070', ram: '16 GB', storage: '100 GB SSD', ramGb: 16 },
    description: 'Enlist in the Helldivers and join the fight for freedom across a hostile galaxy in a fast, frantic, and ferocious third-person cooperative shooter game.',
    isOwned: false,
    shopUrl: 'https://store.steampowered.com/app/553850/HELLDIVERS_2/',
    platformName: 'Steam'
  },
  {
    id: 'warzone',
    title: 'Call of Duty: Warzone',
    category: 'action',
    categoryLabel: 'Action & Shooter',
    price: 0,
    rating: 4.3,
    friendsPlaying: 10,
    thumbnail: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=400&q=80',
    banner: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=1200&q=80',
    tags: ['Battle Royale', 'FPS', 'Realistic'],
    specs: { cpu: 'Intel i5-2500K', gpu: 'NVIDIA GTX 1660', ram: '12 GB', storage: '120 GB SSD', ramGb: 12 },
    description: 'Welcome to Warzone, the massive free-to-play combat arena that features battle royale survival, custom contracts, loot drops, and tactical teamwork.',
    isOwned: false,
    shopUrl: 'https://store.steampowered.com/app/1938090/Call_of_Duty_Modern_Warfare_II__Warzone/',
    platformName: 'Steam'
  },
  {
    id: 'highguard',
    title: 'Highguard',
    category: 'action',
    categoryLabel: 'Action & Shooter',
    price: 29.99,
    rating: 4.6,
    friendsPlaying: 3,
    thumbnail: 'https://images.unsplash.com/photo-1552820728-8b83bb6b773f?auto=format&fit=crop&w=400&q=80',
    banner: 'https://images.unsplash.com/photo-1552820728-8b83bb6b773f?auto=format&fit=crop&w=1200&q=80',
    tags: ['Tactical', 'Aerial Mech', 'Sci-Fi'],
    specs: { cpu: 'Intel i7-10700K', gpu: 'NVIDIA RTX 3060', ram: '16 GB', storage: '60 GB SSD', ramGb: 16 },
    description: 'Engage in devastating aerial tactical combat. Control heavy rocket gunships in futuristic cities while managing complex electrical and structural system heat.',
    isOwned: false,
    shopUrl: 'https://store.steampowered.com/app/1128920/HighFleet/',
    platformName: 'Steam'
  },
  {
    id: 'deadlock',
    title: 'Deadlock',
    category: 'action',
    categoryLabel: 'Action & Shooter',
    price: 0,
    rating: 4.9,
    friendsPlaying: 18,
    thumbnail: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=400&q=80',
    banner: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80',
    tags: ['MOBA', 'Hero Shooter', 'Third-person'],
    specs: { cpu: 'Intel i5-11400', gpu: 'NVIDIA RTX 2060', ram: '16 GB', storage: '50 GB SSD', ramGb: 16 },
    description: 'The revolutionary blend of competitive third-person hero shooters and classic lanes-and-minions strategic depth. Command distinct powers in a mythic retro-modern metropolis.',
    isOwned: true,
    shopUrl: 'https://store.steampowered.com/app/1422450/Deadlock/',
    platformName: 'Steam'
  },
  // RPG & Blockbuster Catalog
  {
    id: 'bg3',
    title: 'Baldur\'s Gate 3',
    category: 'rpg',
    categoryLabel: 'RPG & Strategy',
    price: 59.99,
    rating: 4.95,
    friendsPlaying: 14,
    thumbnail: 'https://images.unsplash.com/photo-1612287230202-1bf1d85d1bdf?auto=format&fit=crop&w=400&q=80',
    banner: 'https://images.unsplash.com/photo-1612287230202-1bf1d85d1bdf?auto=format&fit=crop&w=1200&q=80',
    tags: ['RPG', 'Turn-Based', 'Rich Story'],
    specs: { cpu: 'Intel i5-4690', gpu: 'NVIDIA GTX 970', ram: '8 GB', storage: '150 GB SSD', ramGb: 8 },
    description: 'Gather your party, and return to the Forgotten Realms in a tale of fellowship and betrayal, sacrifice and survival, and the lure of absolute power.',
    isOwned: false,
    shopUrl: 'https://store.steampowered.com/app/1086940/Baldurs_Gate_3/',
    platformName: 'Steam'
  },
  {
    id: 'eldenring',
    title: 'Elden Ring',
    category: 'rpg',
    categoryLabel: 'RPG & Strategy',
    price: 59.99,
    rating: 4.9,
    friendsPlaying: 16,
    thumbnail: 'https://images.unsplash.com/photo-1655821888788-6107699e173b?auto=format&fit=crop&w=400&q=80',
    banner: 'https://images.unsplash.com/photo-1655821888788-6107699e173b?auto=format&fit=crop&w=1200&q=80',
    tags: ['Open World', 'Soulslike', 'Dark Fantasy'],
    specs: { cpu: 'Intel i5-8400', gpu: 'NVIDIA GTX 1060', ram: '12 GB', storage: '60 GB SSD', ramGb: 12 },
    description: 'Rise, Tarnished, and be guided by grace to brandish the power of the Elden Ring and become an Elden Lord in the Lands Between.',
    isOwned: true,
    shopUrl: 'https://store.steampowered.com/app/1245620/ELDEN_RING/',
    platformName: 'Steam'
  },
  {
    id: 'cyberpunk',
    title: 'Cyberpunk 2077',
    category: 'rpg',
    categoryLabel: 'RPG & Action',
    price: 59.99,
    rating: 4.8,
    friendsPlaying: 9,
    thumbnail: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=400&q=80',
    banner: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=1200&q=80',
    tags: ['Sci-Fi', 'Cyberpunk', 'Open World'],
    specs: { cpu: 'Intel i7-6700', gpu: 'NVIDIA GTX 1060', ram: '12 GB', storage: '70 GB SSD', ramGb: 12 },
    description: 'An open-world, action-adventure RPG set in the megalopolis of Night City, where you play as a cyberpunk mercenary wrapped in a fight for survival.',
    isOwned: false,
    shopUrl: 'https://store.steampowered.com/app/1091500/Cyberpunk_2077/',
    platformName: 'Steam'
  },
  {
    id: 'wukong',
    title: 'Black Myth: Wukong',
    category: 'rpg',
    categoryLabel: 'RPG & Action',
    price: 59.99,
    rating: 4.9,
    friendsPlaying: 21,
    thumbnail: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=400&q=80',
    banner: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1200&q=80',
    tags: ['Action', 'Soulslike', 'Mythology'],
    specs: { cpu: 'Intel i7-9700', gpu: 'NVIDIA RTX 2060', ram: '16 GB', storage: '130 GB SSD', ramGb: 16 },
    description: 'An action RPG rooted in Chinese mythology. You shall set out as the Destined One to venture into the challenges ahead, to uncover the obscured truth.',
    isOwned: false,
    shopUrl: 'https://store.steampowered.com/app/2358720/Black_Myth_Wukong/',
    platformName: 'Steam'
  },
  {
    id: 'gtav',
    title: 'Grand Theft Auto V',
    category: 'adventure',
    categoryLabel: 'Adventure & Open World',
    price: 29.99,
    rating: 4.8,
    friendsPlaying: 19,
    thumbnail: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=400&q=80',
    banner: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80',
    tags: ['Open World', 'Action', 'Co-op'],
    specs: { cpu: 'Intel i5-3470', gpu: 'NVIDIA GTX 660', ram: '8 GB', storage: '120 GB SSD', ramGb: 8 },
    description: 'When a young street hustler, a retired bank robber and a terrifying psychopath find themselves entangled, they must pull off a series of dangerous heists.',
    isOwned: true,
    shopUrl: 'https://store.steampowered.com/app/271590/Grand_Theft_Auto_V/',
    platformName: 'Steam'
  },
  {
    id: 'rdr2',
    title: 'Red Dead Redemption 2',
    category: 'adventure',
    categoryLabel: 'Adventure & Open World',
    price: 59.99,
    rating: 4.95,
    friendsPlaying: 11,
    thumbnail: 'https://images.unsplash.com/photo-1500964757637-c85e8a162699?auto=format&fit=crop&w=400&q=80',
    banner: 'https://images.unsplash.com/photo-1500964757637-c85e8a162699?auto=format&fit=crop&w=1200&q=80',
    tags: ['Story Rich', 'Open World', 'Western'],
    specs: { cpu: 'Intel i7-4770K', gpu: 'NVIDIA GTX 1060', ram: '12 GB', storage: '150 GB SSD', ramGb: 12 },
    description: 'America, 1899. Arthur Morgan and the Van der Linde gang are outlaws on the run. With federal agents and bounty hunters massing, they must rob, steal and fight.',
    isOwned: false,
    shopUrl: 'https://store.steampowered.com/app/1174180/Red_Dead_Redemption_2/',
    platformName: 'Steam'
  },
  {
    id: 'gtavi',
    title: 'Grand Theft Auto VI',
    category: 'adventure',
    categoryLabel: 'Adventure & Open World',
    price: 79.99,
    rating: 4.98,
    friendsPlaying: 32,
    thumbnail: 'https://images.unsplash.com/photo-1547119957-637f8679db1e?auto=format&fit=crop&w=400&q=80',
    banner: 'https://images.unsplash.com/photo-1547119957-637f8679db1e?auto=format&fit=crop&w=1200&q=80',
    tags: ['Open World', 'Action', 'Cinematic'],
    specs: { cpu: 'Intel i7-12700K', gpu: 'NVIDIA RTX 3080', ram: '16 GB', storage: '200 GB SSD', ramGb: 16 },
    description: 'The highly anticipated epic return to Vice City. Experience an unparalleled, state-of-the-art open world sandbox with incredible dynamic lighting, simulation, and drama.',
    isOwned: false,
    shopUrl: 'https://www.rockstargames.com/VI',
    platformName: 'Rockstar Games'
  },
  {
    id: 'silksong',
    title: 'Hollow Knight: Silksong',
    category: 'indie',
    categoryLabel: 'Casual & Simulation',
    price: 29.99,
    rating: 4.99,
    friendsPlaying: 45,
    thumbnail: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=400&q=80',
    banner: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1200&q=80',
    tags: ['Metroidvania', 'Souls-like', 'Aesthetic'],
    specs: { cpu: 'Intel i5-4590', gpu: 'NVIDIA GTX 960', ram: '8 GB', storage: '20 GB SSD', ramGb: 8 },
    description: 'Play as Hornet, princess protector of Hallownest, and adventure through a whole new kingdom ruled by silk and song! Scale high gilded towers and battle fierce insects.',
    isOwned: false,
    shopUrl: 'https://store.steampowered.com/app/1030300/Hollow_Knight_Silksong/',
    platformName: 'Steam'
  }
];

interface UpcomingGame {
  id: string;
  title: string;
  edition: string;
  price: number;
  originalPrice: number;
  releaseDate: string;
  thumbnail: string;
  shopLink: string;
  platform: 'Steam' | 'Epic Games' | 'Rockstar' | 'PlayStation Store' | 'Xbox Store';
  features: string[];
}

const UPCOMING_PREORDERS: UpcomingGame[] = [
  {
    id: 'gta6_std',
    title: 'Grand Theft Auto VI',
    edition: 'Standard Pre-Order Edition',
    price: 69.99,
    originalPrice: 69.99,
    releaseDate: 'Fall 2025',
    thumbnail: 'https://images.unsplash.com/photo-1547119957-637f8679db1e?auto=format&fit=crop&w=400&q=80',
    shopLink: 'https://www.rockstargames.com/VI',
    platform: 'Rockstar',
    features: ['Base Game', 'Vice City Story Access', 'Pre-order Bonus 1M GTA$']
  },
  {
    id: 'gta6_ultimate',
    title: 'Grand Theft Auto VI',
    edition: 'Ultimate Vice City Pre-Order',
    price: 119.99,
    originalPrice: 129.99,
    releaseDate: 'Fall 2025',
    thumbnail: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=400&q=80',
    shopLink: 'https://www.rockstargames.com/VI',
    platform: 'Rockstar',
    features: ['Base Game', '7-Days Early Access', 'Vice City Elite Cosmetics', 'Bonus 15,000,000 GTA$']
  },
  {
    id: 'gta6_collectors',
    title: 'Grand Theft Auto VI',
    edition: 'Collector\'s Vice City Vault Edition',
    price: 249.99,
    originalPrice: 249.99,
    releaseDate: 'Fall 2025',
    thumbnail: 'https://images.unsplash.com/photo-1552820728-8b83bb6b773f?auto=format&fit=crop&w=400&q=80',
    shopLink: 'https://www.rockstargames.com/VI',
    platform: 'Rockstar',
    features: ['Full Base Game License', 'Exclusive Steelbook Display Case', 'Vice City Embroidered Map Poster', 'Lucia & Jason 12" Statuette', 'Bonus 50,000,000 GTA$', 'VIP Rockstar Club Premium Pass']
  },
  {
    id: 'witcher4_std',
    title: 'The Witcher 4: Polaris',
    edition: 'Standard Pre-Order',
    price: 69.99,
    originalPrice: 69.99,
    releaseDate: 'Early 2026',
    thumbnail: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=400&q=80',
    shopLink: 'https://store.steampowered.com/app/1086940/',
    platform: 'Steam',
    features: ['Base Game (Polaris)', 'Digital OST & Artbook', 'Exclusive Gwent Card Back']
  },
  {
    id: 'tes6_deluxe',
    title: 'The Elder Scrolls VI',
    edition: 'Deluxe Pre-Order Edition',
    price: 89.99,
    originalPrice: 89.99,
    releaseDate: 'TBA 2026',
    thumbnail: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=400&q=80',
    shopLink: 'https://store.steampowered.com/',
    platform: 'Steam',
    features: ['Base Game', 'Hammerfell Premium Armour Pack', 'Interactive Concept Map']
  }
];

export default function NovaPlayStore({ onNavigateView }: NovaPlayStoreProps) {
  const [activeTab, setActiveTab] = useState<'store' | 'library' | 'social' | 'community' | 'wallet'>('store');
  const [games, setGames] = useState<Game[]>(TRENDING_GAMES);
  const [selectedGame, setSelectedGame] = useState<Game | null>(TRENDING_GAMES[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'action' | 'rpg' | 'adventure' | 'indie'>('all');
  const [selectedPriceFilter, setSelectedPriceFilter] = useState<'all' | 'free' | 'paid'>('all');
  const [carouselIndex, setCarouselIndex] = useState(0);

  // Pre-ordered blockbuster license IDs
  const [preOrderedIds, setPreOrderedIds] = useState<string[]>([]);

  const handlePreOrderGame = (game: UpcomingGame) => {
    if (preOrderedIds.includes(game.id)) return;
    setPreOrderedIds(prev => [...prev, game.id]);
  };

  // Quick view Modal state
  const [quickViewGame, setQuickViewGame] = useState<Game | null>(null);

  // Real-time market index pricing live offset
  const [tickerOffset, setTickerOffset] = useState<number>(0);
  const [tickerTrend, setTickerTrend] = useState<'up' | 'down'>('up');

  useEffect(() => {
    const interval = setInterval(() => {
      const delta = (Math.random() - 0.5) * 0.04;
      setTickerOffset(prev => {
        const next = prev + delta;
        // Limit fluctuation to max +/- $0.20
        if (Math.abs(next) > 0.20) return prev;
        setTickerTrend(delta >= 0 ? 'up' : 'down');
        return next;
      });
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // Simulated Rig Specs - USER CAN UPGRADE THESE DYNAMICALLY!
  const [userCpu, setUserCpu] = useState<'i5' | 'i7' | 'i9'>('i7');
  const [userGpu, setUserGpu] = useState<'GTX1060' | 'RTX3070' | 'RTX5090'>('RTX3070');
  const [userRam, setUserRam] = useState<8 | 16 | 32>(16);

  // Rig Labels
  const systemSpecs = {
    cpu: userCpu === 'i5' ? 'Intel i5-10400 (Entry)' : userCpu === 'i7' ? 'Intel i7-12700K (Gaming)' : 'Intel Core i9-14900KS (Ultimate)',
    gpu: userGpu === 'GTX1060' ? 'NVIDIA GTX 1060' : userGpu === 'RTX3070' ? 'NVIDIA RTX 3070' : 'NVIDIA RTX 5090 (Next-Gen)',
    ram: `${userRam} GB DDR5 RAM`,
    storage: '450 GB Free Gen4 NVMe SSD'
  };

  // Hardware scanner verifier
  const verifySystemCompatibility = (game: Game) => {
    // Determine CPU strength
    const cpuStrength = userCpu === 'i5' ? 1 : userCpu === 'i7' ? 2 : 3;
    const gameCpuStrength = game.specs.cpu.toLowerCase().includes('i7') ? 2 : game.specs.cpu.toLowerCase().includes('i9') ? 3 : 1;
    const cpuMatch = cpuStrength >= gameCpuStrength;

    // Determine GPU strength
    const gpuStrength = userGpu === 'GTX1060' ? 1 : userGpu === 'RTX3070' ? 2 : 3;
    const gameGpuStrength = game.specs.gpu.toLowerCase().includes('3080') || game.specs.gpu.toLowerCase().includes('3070') 
      ? 2 
      : game.specs.gpu.toLowerCase().includes('rtx') 
        ? 2 
        : 1;
    const gpuMatch = gpuStrength >= gameGpuStrength;

    // RAM check
    const ramMatch = userRam >= game.specs.ramGb;

    const passed = cpuMatch && gpuMatch && ramMatch;

    return {
      passed,
      cpuMatch,
      gpuMatch,
      ramMatch,
      storageMatch: true
    };
  };

  // System check scanner animation state
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(100);
  const [scanLog, setScanLog] = useState<string[]>([]);

  // Trigger scanning sequence whenever selectedGame changes
  useEffect(() => {
    if (!selectedGame) return;
    setIsScanning(true);
    setScanProgress(0);
    setScanLog(['Initializing Nova Rig Link...', 'Checking processor registry...']);

    let progress = 0;
    const interval = setInterval(() => {
      progress += 20;
      setScanProgress(progress);
      if (progress === 40) {
        setScanLog(prev => [...prev, `Querying GPU: ${systemSpecs.gpu}`]);
      } else if (progress === 80) {
        setScanLog(prev => [...prev, `Evaluating RAM allocations against ${selectedGame.specs.ram}`]);
      } else if (progress >= 100) {
        setScanLog(prev => [...prev, 'Diagnostic scan complete. Results published!']);
        setIsScanning(false);
        clearInterval(interval);
      }
    }, 120);

    return () => clearInterval(interval);
  }, [selectedGame, userCpu, userGpu, userRam]);

  // Spotlight Carousel items
  const SPOTLIGHT_GAMES = TRENDING_GAMES.filter(g => ['gtavi', 'eldenring', 'deadlock', 'helldivers2'].includes(g.id));

  // Auto scroll Spotlight carousel with smooth slide changes
  useEffect(() => {
    const timer = setInterval(() => {
      setCarouselIndex(prev => (prev + 1) % SPOTLIGHT_GAMES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [SPOTLIGHT_GAMES.length]);

  // Handle Game launch
  const handleLaunchGame = (game: Game) => {
    window.dispatchEvent(new CustomEvent('open-lithos-chat', {
      detail: {
        message: `I would like to play and launch "${game.title}"! Please run an optimized cloud-gaming profile check and display a simulated launch log for this PC.`,
        immediate: true
      }
    }));
  };

  // Handle purchase simulation
  const handlePurchaseGame = (game: Game) => {
    setGames(prev => prev.map(g => g.id === game.id ? { ...g, isOwned: true } : g));
    if (selectedGame?.id === game.id) {
      setSelectedGame(prev => ({ ...prev!, isOwned: true }));
    }
    if (quickViewGame?.id === game.id) {
      setQuickViewGame(prev => prev ? { ...prev, isOwned: true } : null);
    }
    
    window.dispatchEvent(new CustomEvent('open-lithos-chat', {
      detail: {
        message: `I have just purchased "${game.title}" on the NovaPlay Store platform. Confirm my order transaction, deduct the ${game.price > 0 ? `$${game.price}` : 'Free'} price from my mock wallet balance, and update my gaming profile.`,
        immediate: true
      }
    }));
  };

  // Filtered games query
  const filteredGames = games.filter(game => {
    const matchesSearch = game.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          game.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = selectedCategory === 'all' ? true : game.category === selectedCategory;
    const matchesPrice = selectedPriceFilter === 'all' 
      ? true 
      : selectedPriceFilter === 'free' 
        ? game.price === 0 
        : game.price > 0;
    return matchesSearch && matchesCategory && matchesPrice;
  });

  // Recommended Smart Feed Section (Dynamic suggestion based on owned categories)
  const getSmartRecommendations = () => {
    const ownedCategories = games.filter(g => g.isOwned).map(g => g.category);
    const recs = games.filter(g => !g.isOwned && ownedCategories.includes(g.category));
    return recs.length > 0 ? recs.slice(0, 4) : games.filter(g => !g.isOwned).slice(0, 4);
  };

  const activeSpotlight = SPOTLIGHT_GAMES[carouselIndex];

  return (
    <div className="w-full min-h-screen bg-[#070709] text-neutral-100 flex flex-col pt-24 pb-12 font-sans selection:bg-indigo-500/20 selection:text-white relative">
      
      {/* Platform Banner Alert / Header Area */}
      <div className="max-w-[1440px] mx-auto px-4 md:px-8 w-full grid grid-cols-1 lg:grid-cols-12 gap-8 relative z-10">
        
        {/* LEFT BAR: Navigation Sidebar */}
        <aside className="lg:col-span-3 flex lg:flex-col gap-1.5 bg-neutral-950/80 backdrop-blur-md p-4 rounded-3xl border border-neutral-900 lg:sticky lg:top-24 h-fit">
          <div className="hidden lg:flex items-center gap-2.5 px-3 py-2 border-b border-neutral-900 mb-3">
            <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
              <Gamepad2 className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-mono font-black tracking-wider text-indigo-400">NOVAPLAY HUB</span>
              <p className="text-[9px] font-mono text-neutral-500 uppercase">2026 Ultimate client</p>
            </div>
          </div>

          <div className="flex lg:flex-col gap-1 w-full overflow-x-auto custom-scrollbar">
            {[
              { id: 'store', label: 'Store Front', icon: ShoppingBag },
              { id: 'library', label: 'My Vault', icon: Library },
              { id: 'social', label: 'Social & Lobbies', icon: Users },
              { id: 'community', label: 'Community Feed', icon: MessageSquare },
              { id: 'wallet', label: 'Platform Wallet', icon: Wallet }
            ].map((item) => {
              const IconComp = item.icon;
              const isSelected = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id as any);
                    if (item.id === 'library') {
                      setSelectedCategory('all');
                    }
                  }}
                  className={`relative flex items-center gap-3.5 px-4 py-3 rounded-2xl text-xs font-bold font-mono tracking-wider transition-all shrink-0 cursor-pointer w-full text-left overflow-hidden group`}
                >
                  {/* Sliding active pill indicator */}
                  {isSelected && (
                    <motion.div
                      layoutId="activeTabPill"
                      className="absolute inset-0 bg-indigo-600 border border-indigo-500/40 rounded-2xl -z-10 shadow-lg shadow-indigo-600/25"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                  <IconComp className={`w-4 h-4 transition-transform group-hover:scale-110 ${isSelected ? 'text-white' : 'text-neutral-500'}`} />
                  <span className={isSelected ? 'text-white' : 'text-neutral-400 group-hover:text-white transition-colors'}>
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* DYNAMIC HARDWARE BUILDER PANEL */}
          <div className="hidden lg:flex flex-col gap-3 mt-8 p-4 bg-neutral-900/30 border border-neutral-900 rounded-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-16 h-16 bg-indigo-500/5 rounded-full blur-xl pointer-events-none" />
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold text-indigo-400">
                <Zap className="w-3.5 h-3.5" />
                <span>MY GAMING PC (SIMULATED)</span>
              </div>
              <RefreshCw className="w-3 h-3 text-neutral-500 animate-spin-slow" />
            </div>

            {/* Custom Rig Selectors */}
            <div className="space-y-3 pt-1 border-t border-neutral-900">
              {/* CPU Selection */}
              <div className="space-y-1">
                <span className="text-[9px] font-mono text-neutral-500 uppercase block">RIG CPU PROCESSOR:</span>
                <div className="grid grid-cols-3 gap-1 bg-black p-0.5 rounded-lg">
                  {(['i5', 'i7', 'i9'] as const).map((cpu) => (
                    <button
                      key={cpu}
                      onClick={() => setUserCpu(cpu)}
                      className={`text-[9px] font-mono py-1 rounded-md font-bold transition-all ${
                        userCpu === cpu ? 'bg-indigo-600 text-white' : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      {cpu.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              {/* GPU Selection */}
              <div className="space-y-1">
                <span className="text-[9px] font-mono text-neutral-500 uppercase block">RIG GPU ACCELERATOR:</span>
                <div className="grid grid-cols-3 gap-1 bg-black p-0.5 rounded-lg">
                  {(['GTX1060', 'RTX3070', 'RTX5090'] as const).map((gpu) => (
                    <button
                      key={gpu}
                      onClick={() => setUserGpu(gpu)}
                      className={`text-[9px] font-mono py-1 rounded-md font-bold transition-all truncate ${
                        userGpu === gpu ? 'bg-indigo-600 text-white' : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      {gpu === 'GTX1060' ? 'GTX' : gpu === 'RTX3070' ? 'RTX 3070' : 'RTX 5090'}
                    </button>
                  ))}
                </div>
              </div>

              {/* RAM Selection */}
              <div className="space-y-1">
                <span className="text-[9px] font-mono text-neutral-500 uppercase block">SYSTEM MEMORY (RAM):</span>
                <div className="grid grid-cols-3 gap-1 bg-black p-0.5 rounded-lg">
                  {([8, 16, 32] as const).map((ram) => (
                    <button
                      key={ram}
                      onClick={() => setUserRam(ram)}
                      className={`text-[9px] font-mono py-1 rounded-md font-bold transition-all ${
                        userRam === ram ? 'bg-indigo-600 text-white' : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      {ram}GB
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-black/40 p-2.5 rounded-xl border border-neutral-900 text-[10px] font-mono text-neutral-400 space-y-1">
              <div className="flex items-center gap-1 text-indigo-400">
                <Laptop className="w-3.5 h-3.5" />
                <span className="font-bold">LIVE METRICS</span>
              </div>
              <p className="truncate text-[9px] text-neutral-500">{systemSpecs.cpu}</p>
              <p className="truncate text-[9px] text-neutral-500">{systemSpecs.gpu}</p>
            </div>
          </div>
        </aside>

        {/* RIGHT AREA: Core Dynamic Views with Motion Animation */}
        <main className="lg:col-span-9 space-y-8 flex flex-col min-w-0">

          <AnimatePresence mode="wait">
            {activeTab === 'store' && (
              <motion.div
                key="store-view"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="space-y-8"
              >
                {/* 1. CINEMATIC SPOTLIGHT CAROUSEL (AnimatePresence Crossfade) */}
                <div className="relative rounded-[32px] overflow-hidden bg-neutral-950 border border-neutral-900 shadow-2xl h-[380px] sm:h-[440px] flex items-end">
                  
                  {/* Spotlight Background Images Cross-fade */}
                  <div className="absolute inset-0 z-0">
                    <AnimatePresence mode="popLayout">
                      <motion.img
                        key={activeSpotlight.id}
                        src={activeSpotlight.banner}
                        alt={activeSpotlight.title}
                        initial={{ opacity: 0, scale: 1.08 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.8 }}
                        className="w-full h-full object-cover brightness-[0.25]"
                      />
                    </AnimatePresence>
                    {/* Atmospheric neon ambient gradients */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#070709] via-transparent to-black/30" />
                    <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-[#070709] to-transparent" />
                  </div>

                  {/* Spotlight Info Staggered Entrance */}
                  <div className="relative z-10 p-6 sm:p-12 max-w-2xl space-y-5">
                    <div className="inline-flex items-center gap-2 bg-indigo-500/10 px-3.5 py-1.5 rounded-full border border-indigo-500/20 shadow-[0_0_15px_rgba(99,102,241,0.15)]">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
                      <span className="text-[9px] font-black font-mono text-indigo-400 uppercase tracking-widest">
                        Nova Platform Spotlight
                      </span>
                    </div>

                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeSpotlight.id}
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -15 }}
                        transition={{ duration: 0.4 }}
                        className="space-y-3"
                      >
                        <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight filter drop-shadow-md">
                          {activeSpotlight.title}
                        </h2>

                        <p className="text-xs sm:text-sm text-neutral-300 font-sans leading-relaxed line-clamp-2 sm:line-clamp-3">
                          {activeSpotlight.description}
                        </p>
                      </motion.div>
                    </AnimatePresence>

                    <div className="flex flex-wrap items-center gap-4 pt-2">
                      {activeSpotlight.isOwned ? (
                        <button
                          onClick={() => handleLaunchGame(activeSpotlight)}
                          className="px-6 py-3.5 bg-emerald-500 hover:bg-emerald-600 text-white font-mono font-bold text-xs tracking-wider rounded-xl transition-all shadow-lg shadow-emerald-500/20 flex items-center gap-2 cursor-pointer transform hover:-translate-y-0.5"
                        >
                          <Play className="w-4 h-4 fill-current" />
                          LAUNCH NOW
                        </button>
                      ) : (
                        <button
                          onClick={() => handlePurchaseGame(activeSpotlight)}
                          className="px-6 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-mono font-bold text-xs tracking-wider rounded-xl transition-all shadow-lg shadow-indigo-600/20 flex items-center gap-2 cursor-pointer transform hover:-translate-y-0.5"
                        >
                          <ShoppingBag className="w-4 h-4" />
                          {activeSpotlight.price === 0 ? 'PLAY FOR FREE' : `BUY FOR $${activeSpotlight.price}`}
                        </button>
                      )}

                      <button
                        onClick={() => setSelectedGame(activeSpotlight)}
                        className="px-5 py-3.5 bg-neutral-900/80 hover:bg-neutral-800 border border-neutral-800/80 rounded-xl text-xs font-mono font-bold text-neutral-200 hover:text-white transition-all cursor-pointer flex items-center gap-2"
                      >
                        <Cpu className="w-4 h-4" />
                        RIG CHECK
                      </button>
                    </div>
                  </div>

                  {/* Carousel Page Toggles */}
                  <div className="absolute top-6 right-6 z-10 flex items-center gap-1.5 bg-black/50 backdrop-blur-md px-3.5 py-2.5 rounded-2xl border border-white/5">
                    {SPOTLIGHT_GAMES.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setCarouselIndex(idx)}
                        className={`w-2.5 h-2.5 rounded-full transition-all cursor-pointer relative ${
                          carouselIndex === idx ? 'bg-indigo-500 w-7' : 'bg-neutral-700 hover:bg-neutral-500'
                        }`}
                      >
                        {carouselIndex === idx && (
                          <motion.span
                            layoutId="carouselActiveLine"
                            className="absolute inset-0 bg-indigo-400 rounded-full"
                          />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* UPCOMING BLOCKBUSTERS PRE-ORDER ZONE */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-neutral-900 pb-3">
                    <div className="flex items-center gap-2.5">
                      <Flame className="w-5 h-5 text-rose-500 animate-pulse" />
                      <div>
                        <h3 className="text-sm font-black font-mono tracking-wider text-white uppercase flex items-center gap-2">
                          Upcoming blockbusters pre-order portal
                          <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                          </span>
                        </h3>
                        <p className="text-[10px] font-mono text-neutral-400">
                          Direct live rates from Steam, Epic, & Rockstar. Price adjusts in real-time.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 bg-neutral-900 border border-neutral-800/80 px-3 py-1.5 rounded-xl">
                      <TrendingUp className={`w-3.5 h-3.5 ${tickerTrend === 'up' ? 'text-rose-500' : 'text-emerald-500'} animate-bounce`} />
                      <span className="text-[9px] font-mono font-black text-neutral-300">
                        LIVE INDEX TICKER: {tickerTrend === 'up' ? '+' : '-'}${(Math.abs(tickerOffset)).toFixed(4)}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                    {UPCOMING_PREORDERS.map((game) => {
                      const isPreOrdered = preOrderedIds.includes(game.id);
                      const currentPrice = (game.price + (game.id.includes('gta6') ? tickerOffset * 1.5 : tickerOffset)).toFixed(2);
                      const discountPercentage = Math.round(((game.originalPrice - parseFloat(currentPrice)) / game.originalPrice) * 100);

                      return (
                        <motion.div
                          key={game.id}
                          initial={{ opacity: 0, y: 15 }}
                          animate={{ opacity: 1, y: 0 }}
                          whileHover={{ y: -8, scale: 1.01 }}
                          transition={{ type: "spring", stiffness: 350, damping: 25 }}
                          className={`group bg-neutral-950 rounded-[24px] border ${
                            isPreOrdered 
                              ? 'border-emerald-500/40 bg-neutral-950' 
                              : 'border-neutral-900/80 hover:border-indigo-500/60'
                          } overflow-hidden p-4 flex flex-col justify-between h-full relative transition-all duration-300`}
                        >
                          {/* Top decorative tags */}
                          <div className="absolute top-6 left-6 z-10 flex flex-wrap gap-1">
                            <span className="bg-black/85 backdrop-blur-md text-[8px] font-black font-mono text-rose-500 px-2 py-0.5 rounded border border-rose-500/30 uppercase tracking-wider">
                              HOT PRE-ORDER
                            </span>
                            <span className="bg-black/85 backdrop-blur-md text-[8px] font-black font-mono text-neutral-400 px-2 py-0.5 rounded border border-white/5 uppercase tracking-wider">
                              {game.platform}
                            </span>
                          </div>

                          <div className="space-y-4">
                            {/* Image with zoom effect */}
                            <div className="relative aspect-[16/10] rounded-xl overflow-hidden bg-neutral-900">
                              <img
                                src={game.thumbnail}
                                alt={game.title}
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                referrerPolicy="no-referrer"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60" />
                              
                              <div className="absolute bottom-2.5 right-2.5 bg-black/85 backdrop-blur-md px-2 py-1 rounded border border-white/5 flex items-center gap-1">
                                <Clock className="w-3 h-3 text-indigo-400" />
                                <span className="text-[8px] font-mono font-bold text-white uppercase">{game.releaseDate}</span>
                              </div>
                            </div>

                            {/* Text Info */}
                            <div className="space-y-1.5">
                              <h4 className="text-xs sm:text-sm font-black text-white group-hover:text-indigo-400 transition-colors truncate">
                                {game.title}
                              </h4>
                              <p className="text-[10px] font-mono font-bold text-indigo-400 uppercase tracking-widest">
                                {game.edition}
                              </p>
                              
                              {/* Feature perks checklist */}
                              <div className="pt-2 space-y-1">
                                {game.features.map((feature, i) => (
                                  <div key={i} className="flex items-center gap-1.5 text-[9px] font-mono text-neutral-400">
                                    <span className="text-indigo-500">✔</span>
                                    <span className="truncate">{feature}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>

                          {/* Interactive Price & Buy Actions block */}
                          <div className="pt-4 mt-4 border-t border-neutral-900 space-y-3">
                            <div className="flex items-end justify-between">
                              <div>
                                <span className="text-[8px] font-mono text-neutral-500 uppercase block">LIVE TICKER COST:</span>
                                <div className="flex items-center gap-1.5">
                                  <span className="text-xs sm:text-sm font-black font-mono text-white tracking-tight">
                                    ${currentPrice}
                                  </span>
                                  {game.originalPrice > game.price && (
                                    <span className="text-[10px] font-mono text-neutral-500 line-through">
                                      ${game.originalPrice}
                                    </span>
                                  )}
                                </div>
                              </div>

                              <div className="flex flex-col items-end">
                                <span className={`text-[8px] font-mono font-black ${tickerTrend === 'up' ? 'text-rose-500' : 'text-emerald-500'} flex items-center gap-0.5`}>
                                  {tickerTrend === 'up' ? '▲ LIVE HIGHER' : '▼ LIVE LOWER'}
                                </span>
                                <span className="text-[7px] font-mono text-neutral-500 uppercase">NOVA GUARANTEE</span>
                              </div>
                            </div>

                            <div className="flex gap-2">
                              {/* Redirect original storefront link */}
                              <a
                                href={game.shopLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-2.5 py-2.5 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-400 hover:text-white rounded-xl transition-all flex items-center justify-center cursor-pointer"
                                title={`Redirect to official ${game.platform} page`}
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>

                              {isPreOrdered ? (
                                <div className="flex-1 py-2.5 bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-mono font-bold text-[10px] tracking-wider rounded-xl flex items-center justify-center gap-1.5">
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                                  <span>PRE-ORDERED</span>
                                </div>
                              ) : (
                                <button
                                  onClick={() => handlePreOrderGame(game)}
                                  className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white font-mono font-bold text-[10px] tracking-wider rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1 shadow-md shadow-indigo-600/10"
                                >
                                  <ShoppingBag className="w-3.5 h-3.5" />
                                  <span>PRE-ORDER</span>
                                </button>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>

                {/* 2. INTERACTIVE FILTER HUB (With Layout Transitions) */}
                <div className="bg-neutral-950/80 backdrop-blur-md p-4 rounded-3xl border border-neutral-900 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  {/* Search Bar */}
                  <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                    <input
                      type="text"
                      placeholder="Search FPS, tactical shooters, RPGs..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-neutral-900 border border-neutral-800/80 rounded-2xl pl-11 pr-4 py-3 text-xs font-mono text-neutral-200 focus:outline-hidden focus:border-indigo-500 transition-colors"
                    />
                  </div>

                  {/* Pricing and Category Filters */}
                  <div className="flex flex-wrap items-center gap-3">
                    {/* Category Selector */}
                    <div className="flex gap-1 bg-neutral-900 p-1 rounded-2xl border border-neutral-800/50">
                      {[
                        { id: 'all', label: 'All' },
                        { id: 'action', label: 'Action' },
                        { id: 'rpg', label: 'RPG' },
                        { id: 'adventure', label: 'Adventure' },
                        { id: 'indie', label: 'Indie' }
                      ].map((cat) => (
                        <button
                          key={cat.id}
                          onClick={() => setSelectedCategory(cat.id as any)}
                          className="relative px-3.5 py-2 rounded-xl text-[10px] font-bold font-mono uppercase tracking-wider transition-colors cursor-pointer text-neutral-400 hover:text-neutral-200"
                        >
                          {selectedCategory === cat.id && (
                            <motion.div
                              layoutId="selectedCategoryPill"
                              className="absolute inset-0 bg-indigo-600 rounded-xl -z-10 shadow-md"
                              transition={{ type: "spring", stiffness: 350, damping: 28 }}
                            />
                          )}
                          <span className={selectedCategory === cat.id ? 'text-white' : ''}>{cat.label}</span>
                        </button>
                      ))}
                    </div>

                    {/* Price Range Filter */}
                    <div className="flex gap-1 bg-neutral-900 p-1 rounded-2xl border border-neutral-800/50">
                      {[
                        { id: 'all', label: 'All' },
                        { id: 'free', label: 'Free' },
                        { id: 'paid', label: 'Paid' }
                      ].map((pf) => (
                        <button
                          key={pf.id}
                          onClick={() => setSelectedPriceFilter(pf.id as any)}
                          className="relative px-3 py-2 rounded-xl text-[10px] font-bold font-mono uppercase tracking-wider transition-colors cursor-pointer text-neutral-400 hover:text-neutral-200"
                        >
                          {selectedPriceFilter === pf.id && (
                            <motion.div
                              layoutId="selectedPricePill"
                              className="absolute inset-0 bg-indigo-600 rounded-xl -z-10 shadow-md"
                              transition={{ type: "spring", stiffness: 350, damping: 28 }}
                            />
                          )}
                          <span className={selectedPriceFilter === pf.id ? 'text-white' : ''}>{pf.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 3. CORE SPLIT GRID */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
                  
                  {/* Left Column: Staggered Game List (8 cols) */}
                  <div className="xl:col-span-8 space-y-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Filter className="w-4 h-4 text-indigo-400" />
                        <h3 className="text-xs font-black tracking-wider font-mono uppercase text-white">
                          Trending catalog ({filteredGames.length} items)
                        </h3>
                      </div>
                      <span className="text-[10px] font-mono text-neutral-500">2026 ACTIVE SPEC INTEGRATION</span>
                    </div>

                    {filteredGames.length === 0 ? (
                      <div className="bg-neutral-950 rounded-3xl border border-neutral-900 p-12 text-center space-y-3">
                        <Gamepad2 className="w-12 h-12 text-neutral-600 mx-auto animate-bounce" />
                        <h4 className="text-white font-mono text-xs font-bold">No Match Found</h4>
                        <p className="text-xs text-neutral-500 max-w-xs mx-auto">Try refining your filter preferences or searching for another video game title.</p>
                      </div>
                    ) : (
                      <motion.div 
                        layout
                        className="grid grid-cols-1 sm:grid-cols-2 gap-5"
                      >
                        {filteredGames.map((game) => {
                          const isOwned = game.isOwned;
                          const isSelected = selectedGame?.id === game.id;
                          return (
                            <motion.div
                              layout
                              key={game.id}
                              onClick={() => setSelectedGame(game)}
                              whileHover={{ y: -6, scale: 1.01 }}
                              whileTap={{ scale: 0.99 }}
                              transition={{ type: "spring", stiffness: 350, damping: 25 }}
                              className={`group bg-neutral-950 rounded-[24px] border transition-all duration-300 overflow-hidden cursor-pointer relative will-change-transform ${
                                isSelected
                                  ? 'border-indigo-500 shadow-[0_0_25px_rgba(99,102,241,0.15)] bg-neutral-950/90'
                                  : 'border-neutral-900/80 hover:border-neutral-800 hover:shadow-lg'
                              }`}
                            >
                              {/* Glowing Active indicator pill on top of card */}
                              {isSelected && (
                                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-[3px] bg-indigo-500 rounded-b-full shadow-[0_1px_10px_rgba(99,102,241,0.8)] z-20" />
                              )}

                              {/* Card Image Area with visual zoom & actions reveal */}
                              <div className="relative aspect-[16/9] overflow-hidden bg-neutral-900">
                                <img
                                  src={game.thumbnail}
                                  alt={game.title}
                                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                  loading="lazy"
                                />

                                {/* Interactive Dark Gradient for text readability */}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60" />

                                {/* Price or Launch Tag overlay */}
                                {(() => {
                                  const livePrice = game.price === 0 ? 0 : (game.price + (tickerOffset * (game.price / 40)));
                                  return (
                                    <div className="absolute top-3.5 right-3.5 bg-black/75 backdrop-blur-md px-3 py-1 rounded-xl border border-white/5 flex items-center gap-1 shadow-md">
                                      <span className="text-[9px] font-mono font-black text-white uppercase tracking-wider">
                                        {isOwned ? 'OWNED' : game.price === 0 ? 'FREE-TO-PLAY' : `$${livePrice.toFixed(2)}`}
                                      </span>
                                      {!isOwned && game.price > 0 && (
                                        <span className={`text-[8px] font-mono font-bold ${tickerTrend === 'up' ? 'text-rose-500' : 'text-emerald-500'}`}>
                                          {tickerTrend === 'up' ? '▲' : '▼'}
                                        </span>
                                      )}
                                    </div>
                                  );
                                })()}

                                {/* Community Star rating overlay */}
                                <div className="absolute bottom-3.5 left-3.5 bg-black/70 backdrop-blur-md px-2.5 py-1.5 rounded-xl border border-white/5 flex items-center gap-1.5 shadow-md">
                                  <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                                  <span className="text-[9px] font-mono font-bold text-white">
                                    {game.rating}
                                  </span>
                                </div>

                                {/* "Quick View" Button Overlay - reveals smoothly on hover */}
                                <div className="absolute inset-0 bg-black/45 backdrop-blur-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10">
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setQuickViewGame(game);
                                    }}
                                    className="px-4 py-2 bg-white text-black font-mono font-black text-[10px] tracking-widest rounded-xl hover:scale-105 transition-all flex items-center gap-2 cursor-pointer shadow-lg"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                    QUICK VIEW
                                  </button>
                                </div>
                              </div>

                              {/* Card Details */}
                              <div className="p-5 space-y-4">
                                <div className="flex items-start justify-between gap-3">
                                  <h4 className="text-xs sm:text-sm font-bold text-white group-hover:text-indigo-400 transition-colors truncate">
                                    {game.title}
                                  </h4>
                                  <span className="text-[8px] font-mono font-bold px-2.5 py-1 bg-neutral-900 border border-neutral-800 rounded-lg text-neutral-400 uppercase tracking-widest shrink-0">
                                    {game.category}
                                  </span>
                                </div>

                                {/* Friends stats */}
                                {game.friendsPlaying > 0 && (
                                  <div className="flex items-center gap-1.5 text-[10px] text-neutral-400 font-mono">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                    <span>
                                      👥 <span className="text-indigo-400 font-bold">{game.friendsPlaying} friends</span> active this week
                                    </span>
                                  </div>
                                )}

                                {/* Tags List */}
                                <div className="flex flex-wrap gap-1">
                                  {game.tags.slice(0, 3).map((t) => (
                                    <span key={t} className="text-[9px] font-mono text-neutral-500 bg-neutral-900 border border-neutral-800/40 px-2 py-0.5 rounded">
                                      #{t}
                                    </span>
                                  ))}
                                </div>

                                {/* Dynamic micro-trigger bottom buttons */}
                                <div className="flex items-center gap-2 pt-3 border-t border-neutral-900/80">
                                  {isOwned ? (
                                    <button
                                      onClick={(e) => { e.stopPropagation(); handleLaunchGame(game); }}
                                      className="flex-1 py-2.5 bg-emerald-500/10 hover:bg-emerald-500 text-emerald-400 hover:text-white border border-emerald-500/20 rounded-xl text-[10px] font-mono font-bold tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5"
                                    >
                                      <Play className="w-3.5 h-3.5 fill-current" />
                                      LAUNCH GAME
                                    </button>
                                  ) : (
                                    <button
                                      onClick={(e) => { e.stopPropagation(); handlePurchaseGame(game); }}
                                      className="flex-1 py-2.5 bg-indigo-600/10 hover:bg-indigo-600 text-indigo-400 hover:text-white border border-indigo-500/20 rounded-xl text-[10px] font-mono font-bold tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5"
                                    >
                                      <ShoppingBag className="w-3.5 h-3.5" />
                                      {game.price === 0 ? 'CLAIM F2P' : 'PURCHASE GAME'}
                                    </button>
                                  )}
                                </div>
                              </div>

                            </motion.div>
                          );
                        })}
                      </motion.div>
                    )}
                  </div>

                  {/* Right Column: Spec Check & Spotlight Details (4 cols) */}
                  <div className="xl:col-span-4 space-y-6 lg:sticky lg:top-24">
                    
                    {selectedGame ? (
                      <div className="bg-neutral-950 border border-neutral-900 rounded-[28px] p-5 space-y-5 relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none" />

                        <div className="space-y-2.5">
                          <span className="text-[8px] font-mono px-2.5 py-1 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-lg font-black uppercase tracking-widest">
                            Realtime Rig Evaluator
                          </span>
                          <h3 className="text-base sm:text-lg font-black text-white mt-1.5 leading-tight">
                            {selectedGame.title}
                          </h3>
                          <p className="text-xs text-neutral-400 leading-relaxed font-sans line-clamp-3">
                            {selectedGame.description}
                          </p>
                        </div>

                        {/* HIGH-FIDELITY ACTIVE HARDWARE SCANNING BADGE */}
                        <div className="bg-neutral-900/40 p-4.5 rounded-2xl border border-neutral-900 space-y-4 relative">
                          
                          {/* Title / Diagnostic Header */}
                          <div className="flex items-center justify-between border-b border-neutral-900 pb-2.5">
                            <div className="flex items-center gap-2 text-xs font-bold text-neutral-200 font-mono">
                              <Cpu className="w-4 h-4 text-indigo-400" />
                              <span>LIVE RIG CAPABILITY DIAGNOSTIC</span>
                            </div>
                            <span className={`w-2 h-2 rounded-full ${isScanning ? 'bg-amber-500 animate-ping' : 'bg-emerald-500'}`}></span>
                          </div>

                          {/* Scanner Loading State overlay */}
                          {isScanning ? (
                            <div className="py-6 space-y-4">
                              <div className="flex items-center justify-between text-xs font-mono text-amber-400">
                                <span className="flex items-center gap-1.5">
                                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                  SCANNING DEVICE CORES...
                                </span>
                                <span>{scanProgress}%</span>
                              </div>
                              <div className="w-full h-1 bg-neutral-900 rounded-full overflow-hidden">
                                <motion.div 
                                  className="h-full bg-indigo-500" 
                                  initial={{ width: 0 }}
                                  animate={{ width: `${scanProgress}%` }}
                                  transition={{ ease: "easeOut" }}
                                />
                              </div>
                              <div className="bg-black/60 p-2.5 rounded-lg border border-neutral-900 text-[9px] font-mono text-neutral-500 space-y-1 h-20 overflow-y-auto">
                                {scanLog.map((log, idx) => (
                                  <p key={idx} className="truncate">🏁 [SYSTEM] {log}</p>
                                ))}
                              </div>
                            </div>
                          ) : (
                            /* Evaluated Check Results list */
                            (() => {
                              const result = verifySystemCompatibility(selectedGame);
                              return (
                                <div className="space-y-3">
                                  {/* GPU Check Row */}
                                  <div className="flex items-center justify-between text-xs font-mono">
                                    <div className="flex flex-col">
                                      <span className="text-neutral-500 text-[10px] uppercase">RIG GRAPHICS DEVICE</span>
                                      <span className="text-neutral-300 truncate max-w-[150px]">{systemSpecs.gpu}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      {result.gpuMatch ? (
                                        <div className="flex items-center gap-1 text-emerald-400 font-bold bg-emerald-500/10 px-2 py-1 rounded-lg border border-emerald-500/20 text-[10px]">
                                          <CheckCircle2 className="w-3.5 h-3.5" />
                                          <span>PASS</span>
                                        </div>
                                      ) : (
                                        <div className="flex items-center gap-1 text-rose-400 font-bold bg-rose-500/10 px-2 py-1 rounded-lg border border-rose-500/20 text-[10px]">
                                          <AlertTriangle className="w-3.5 h-3.5 animate-pulse" />
                                          <span>WARN</span>
                                        </div>
                                      )}
                                    </div>
                                  </div>

                                  {/* CPU Check Row */}
                                  <div className="flex items-center justify-between text-xs font-mono">
                                    <div className="flex flex-col">
                                      <span className="text-neutral-500 text-[10px] uppercase">RIG CORE PROCESSOR</span>
                                      <span className="text-neutral-300 truncate max-w-[150px]">{systemSpecs.cpu}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      {result.cpuMatch ? (
                                        <div className="flex items-center gap-1 text-emerald-400 font-bold bg-emerald-500/10 px-2 py-1 rounded-lg border border-emerald-500/20 text-[10px]">
                                          <CheckCircle2 className="w-3.5 h-3.5" />
                                          <span>PASS</span>
                                        </div>
                                      ) : (
                                        <div className="flex items-center gap-1 text-rose-400 font-bold bg-rose-500/10 px-2 py-1 rounded-lg border border-rose-500/20 text-[10px]">
                                          <AlertTriangle className="w-3.5 h-3.5 animate-pulse" />
                                          <span>WARN</span>
                                        </div>
                                      )}
                                    </div>
                                  </div>

                                  {/* RAM Check Row */}
                                  <div className="flex items-center justify-between text-xs font-mono">
                                    <div className="flex flex-col">
                                      <span className="text-neutral-500 text-[10px] uppercase">SYSTEM RAM BUFFER</span>
                                      <span className="text-neutral-300">{systemSpecs.ram}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      {result.ramMatch ? (
                                        <div className="flex items-center gap-1 text-emerald-400 font-bold bg-emerald-500/10 px-2 py-1 rounded-lg border border-emerald-500/20 text-[10px]">
                                          <CheckCircle2 className="w-3.5 h-3.5" />
                                          <span>PASS</span>
                                        </div>
                                      ) : (
                                        <div className="flex items-center gap-1 text-rose-400 font-bold bg-rose-500/10 px-2 py-1 rounded-lg border border-rose-500/20 text-[10px]">
                                          <AlertTriangle className="w-3.5 h-3.5 animate-pulse" />
                                          <span>WARN</span>
                                        </div>
                                      )}
                                    </div>
                                  </div>

                                  {/* Storage Check Row */}
                                  <div className="flex items-center justify-between text-xs font-mono">
                                    <div className="flex flex-col">
                                      <span className="text-neutral-500 text-[10px] uppercase">SOLID STATE SPACE</span>
                                      <span className="text-neutral-300">{systemSpecs.storage}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <div className="flex items-center gap-1 text-emerald-400 font-bold bg-emerald-500/10 px-2 py-1 rounded-lg border border-emerald-500/20 text-[10px]">
                                        <CheckCircle2 className="w-3.5 h-3.5" />
                                        <span>PASS</span>
                                      </div>
                                    </div>
                                  </div>

                                  {/* Summary Status Area */}
                                  <div className="pt-3.5 border-t border-neutral-900 flex items-center justify-between">
                                    <span className="text-[10px] font-mono text-neutral-400">Rig Suitability rating:</span>
                                    {result.passed ? (
                                      <div className="flex items-center gap-1 text-emerald-400 font-mono font-bold text-xs bg-emerald-400/10 px-2 py-1 rounded-lg">
                                        <ShieldCheck className="w-4 h-4 text-emerald-400" />
                                        <span>EXCELLENT</span>
                                      </div>
                                    ) : (
                                      <div className="flex items-center gap-1 text-amber-400 font-mono font-bold text-xs bg-amber-400/10 px-2 py-1 rounded-lg animate-pulse">
                                        <AlertTriangle className="w-4 h-4 text-amber-400" />
                                        <span>LIMITED SPEC</span>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              );
                            })()
                          )}
                        </div>

                        {/* Fast cloud latency badge */}
                        <div className="bg-indigo-600/5 border border-indigo-600/15 p-4 rounded-2xl flex gap-3">
                          <Radio className="w-5 h-5 text-indigo-400 shrink-0" />
                          <div className="text-[11px] text-neutral-400 font-mono space-y-1 leading-relaxed">
                            <span className="font-bold text-indigo-400 uppercase tracking-wide block">1-CLICK CLOUD LAUNCHER</span>
                            <p>No downloads required. Instantiate a direct gaming session in under 2 seconds across extreme low-latency cloud channels.</p>
                          </div>
                        </div>

                        <div className="pt-2 space-y-2">
                          {selectedGame.isOwned ? (
                            <button
                              onClick={() => handleLaunchGame(selectedGame)}
                              className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-600 text-white font-mono font-bold text-xs tracking-wider rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer transform hover:-translate-y-0.5"
                            >
                              <Play className="w-4 h-4 fill-current" />
                              LAUNCH GAME CLIENT
                            </button>
                          ) : (
                            <button
                              onClick={() => handlePurchaseGame(selectedGame)}
                              className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-mono font-bold text-xs tracking-wider rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer transform hover:-translate-y-0.5"
                            >
                              <ShoppingBag className="w-4 h-4" />
                              ADD TO RIG VAULT
                            </button>
                          )}

                          {selectedGame.shopUrl && (
                            <a
                              href={selectedGame.shopUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-full py-2.5 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 hover:text-white font-mono font-bold text-[10px] tracking-wider rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <ExternalLink className="w-3.5 h-3.5 text-indigo-400" />
                              <span>VIEW ORIGINAL SHOP ({selectedGame.platformName || 'STEAM'})</span>
                              <ArrowUpRight className="w-3 h-3 text-neutral-500" />
                            </a>
                          )}
                        </div>

                      </div>
                    ) : (
                      <div className="bg-neutral-950 border border-neutral-900 border-dashed rounded-3xl p-8 text-center space-y-3">
                        <Gamepad2 className="w-10 h-10 text-neutral-600 mx-auto animate-pulse" />
                        <h4 className="text-white text-xs font-bold font-mono">No Selection Active</h4>
                        <p className="text-[11px] text-neutral-500 font-mono">Select a trending digital game to run automated rig speed diagnostic scans.</p>
                      </div>
                    )}

                    {/* AI Smart Feed Recommendations */}
                    <div className="bg-neutral-950 border border-neutral-900 rounded-[28px] p-5 space-y-4">
                      <div className="flex items-center justify-between border-b border-neutral-900 pb-2.5">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-neutral-200 font-mono">
                          <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse" />
                          <span>AI SMART PREDICTOR FEED</span>
                        </div>
                        <span className="text-[9px] text-neutral-500 font-mono uppercase">2026 LOGIC</span>
                      </div>

                      <div className="space-y-3">
                        {getSmartRecommendations().map((rec) => (
                          <div
                            key={rec.id}
                            onClick={() => setSelectedGame(rec)}
                            className="flex items-center gap-3.5 p-2 rounded-2xl hover:bg-neutral-900 border border-transparent hover:border-neutral-800 transition-all cursor-pointer group"
                          >
                            <img
                              src={rec.thumbnail}
                              alt={rec.title}
                              className="w-12 h-12 rounded-xl object-cover shrink-0 bg-neutral-900"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-bold text-white truncate group-hover:text-indigo-400 transition-colors">{rec.title}</p>
                              <p className="text-[10px] text-neutral-400 font-mono mt-0.5">
                                {rec.price === 0 ? 'F2P' : `$${rec.price}`} · ★ {rec.rating}
                              </p>
                            </div>
                            <ArrowRight className="w-3.5 h-3.5 text-neutral-600 shrink-0 transform group-hover:translate-x-1 transition-transform" />
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>

                </div>

              </motion.div>
            )}

            {/* VIEW 2: MY VAULT / LIBRARY */}
            {activeTab === 'library' && (
              <motion.div
                key="library-view"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between border-b border-neutral-900 pb-4">
                  <div>
                    <h3 className="text-xl font-black text-white">My Rig Vault</h3>
                    <p className="text-xs text-neutral-400 font-mono">Your secure, synchronized PC, Console, and Cloud digital licenses.</p>
                  </div>
                  <span className="text-xs font-mono bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-3 py-1.5 rounded-xl font-bold uppercase tracking-wider">
                    {games.filter(g => g.isOwned).length} LICENSES CONFIGURED
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  {games.filter(g => g.isOwned).map((game) => (
                    <div
                      key={game.id}
                      className="bg-neutral-950 rounded-3xl border border-neutral-900 overflow-hidden group hover:border-indigo-500/80 transition-all duration-300 will-change-transform"
                    >
                      <div className="relative aspect-[16/10] overflow-hidden bg-neutral-900">
                        <img
                          src={game.thumbnail}
                          alt={game.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute top-3 right-3 bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 px-3 py-1 rounded-lg text-[9px] font-mono font-bold tracking-widest uppercase">
                          READY TO PLAY
                        </div>
                      </div>

                      <div className="p-5 space-y-4">
                        <h4 className="text-sm font-black text-white truncate">{game.title}</h4>
                        <div className="flex items-center justify-between text-[10px] text-neutral-400 font-mono">
                          <span>Genre: {game.categoryLabel}</span>
                          <span className="text-amber-400">★ {game.rating}</span>
                        </div>
                        <button
                          onClick={() => handleLaunchGame(game)}
                          className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-mono font-bold text-[10px] tracking-wider rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer transform hover:-translate-y-0.5"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          LAUNCH NOW
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {preOrderedIds.length > 0 && (
                  <div className="space-y-4 pt-8 border-t border-neutral-900/80">
                    <h4 className="text-sm font-black font-mono tracking-widest text-indigo-400 uppercase flex items-center gap-1.5">
                      <Flame className="w-4 h-4 text-rose-500 animate-pulse" />
                      PRE-ORDERED BLOCKBUSTERS (UPCOMING)
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      {UPCOMING_PREORDERS.filter(g => preOrderedIds.includes(g.id)).map((game) => (
                        <div
                          key={game.id}
                          className="bg-neutral-950/60 rounded-3xl border border-indigo-500/30 overflow-hidden group hover:border-indigo-500 transition-all duration-300 flex p-4 gap-4"
                        >
                          <div className="w-24 h-24 shrink-0 rounded-2xl overflow-hidden bg-neutral-900">
                            <img
                              src={game.thumbnail}
                              alt={game.title}
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                          </div>
                          <div className="flex-1 flex flex-col justify-between">
                            <div>
                              <h5 className="text-sm font-black text-white">{game.title}</h5>
                              <p className="text-[10px] font-mono text-indigo-400 font-bold uppercase">{game.edition}</p>
                              <p className="text-[9px] font-mono text-neutral-500 mt-1">Platform: {game.platform}</p>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-[9px] font-mono bg-indigo-500/10 text-indigo-300 px-2 py-0.5 rounded border border-indigo-500/20 uppercase tracking-wider">
                                Est: {game.releaseDate}
                              </span>
                              <a
                                href={game.shopLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[9px] font-mono text-neutral-400 hover:text-white flex items-center gap-1"
                              >
                                <span>Official Site</span>
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* VIEW 3: SOCIAL */}
            {activeTab === 'social' && (
              <motion.div
                key="social-view"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                className="bg-neutral-950 border border-neutral-900 rounded-3xl p-6 space-y-6"
              >
                <div className="border-b border-neutral-900 pb-4">
                  <h3 className="text-xl font-black text-white">Crossplay Social Sync</h3>
                  <p className="text-xs text-neutral-400 font-mono">Connect and assemble dedicated private cloud gaming rooms with steam/discord friends.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h4 className="text-xs font-bold text-neutral-400 font-mono uppercase tracking-wider">Lobby Friends</h4>
                    <div className="space-y-3">
                      {[
                        { name: 'Xenon_Rider', status: 'In Counter-Strike 2', rank: 'Global Elite', online: true },
                        { name: 'Matrix_Ghost', status: 'Compiling Shaders in GTA VI', rank: 'Lvl 99', online: true },
                        { name: 'Pixel_Lord', status: 'Idle in Deadlock', rank: 'Fighter', online: true },
                        { name: 'GamerZero', status: 'Offline (Last seen 2h ago)', rank: 'Master', online: false }
                      ].map((friend) => (
                        <div key={friend.name} className="flex items-center justify-between bg-neutral-900/40 p-4 rounded-2xl border border-neutral-900/80">
                          <div className="flex items-center gap-3">
                            <div className={`w-3 h-3 rounded-full ${friend.online ? 'bg-emerald-500 animate-pulse' : 'bg-neutral-600'}`} />
                            <div>
                              <p className="text-xs font-bold text-white">{friend.name}</p>
                              <p className="text-[10px] text-neutral-400 font-mono">{friend.status}</p>
                            </div>
                          </div>
                          <span className="text-[9px] font-mono px-2 py-0.5 bg-neutral-850 rounded border border-neutral-700 text-neutral-500 uppercase">
                            {friend.rank}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-neutral-900/40 border border-neutral-900 p-6 rounded-3xl flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-400 font-mono">
                        <Users className="w-4 h-4" />
                        <span>PRIVATE DIRECT-TUNNEL SHARING</span>
                      </div>
                      <p className="text-xs text-neutral-300 leading-relaxed font-sans">
                        NovaPlay utilizes secure direct socket protocols to instantiate private server matches. Skip standard server queues and enjoy zero congestion gameplay instantly.
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        window.dispatchEvent(new CustomEvent('open-lithos-chat', {
                          detail: {
                            message: 'Help me set up a new dedicated private game lobby for my friends on the NovaPlay gaming platform.',
                            immediate: true
                          }
                        }));
                      }}
                      className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-mono font-bold text-xs tracking-wider rounded-xl transition-all cursor-pointer transform hover:-translate-y-0.5"
                    >
                      CREATE DEDICATED PARTY LOBBY
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* VIEW 4: COMMUNITY */}
            {activeTab === 'community' && (
              <motion.div
                key="community-view"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                className="bg-neutral-950 border border-neutral-900 rounded-3xl p-6 space-y-6"
              >
                <div className="border-b border-neutral-900 pb-4 flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-black text-white">Developer Community & Updates</h3>
                    <p className="text-xs text-neutral-400 font-mono">Get official developer patch logs, structural modifications, and direct updates.</p>
                  </div>
                </div>

                <div className="space-y-4">
                  {[
                    { title: 'The Finals Patch 4.1.2 Optimization Notes', author: 'DEV-TEAM', description: 'Improved dynamic mesh rendering pipeline by 14% on RTX 30-series GPUs. Fixed rare memory leak during destructive wall explosions.' },
                    { title: 'Deadlock Champion Guide for New Hero', author: 'EliteTactician', description: 'A complete item builds sequence mapping out optimal lane push capabilities for early game domination. Recommended custom mouse macros inside.' }
                  ].map((post) => (
                    <div key={post.title} className="p-5 bg-neutral-900/60 border border-neutral-900 rounded-2xl space-y-2">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs sm:text-sm font-bold text-white hover:text-indigo-400 cursor-pointer">{post.title}</h4>
                        <span className="text-[10px] font-mono text-indigo-400 font-semibold">{post.author}</span>
                      </div>
                      <p className="text-xs text-neutral-400 leading-relaxed font-sans">{post.description}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* VIEW 5: WALLET */}
            {activeTab === 'wallet' && (
              <motion.div
                key="wallet-view"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                className="bg-neutral-950 border border-neutral-900 rounded-3xl p-6 space-y-6"
              >
                <div className="border-b border-neutral-900 pb-4">
                  <h3 className="text-xl font-black text-white">Unified Wallet Console</h3>
                  <p className="text-xs text-neutral-400 font-mono">Secure your local platform tokens and view balance transactions instantly.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-neutral-900/40 border border-neutral-900 p-6 rounded-3xl space-y-4">
                    <span className="text-xs font-mono font-bold text-neutral-400 uppercase tracking-wider block">Local Credit Balance</span>
                    <h2 className="text-3xl sm:text-4xl font-black text-indigo-400 font-mono">$154.50 USD</h2>
                    <p className="text-xs text-neutral-500 font-mono">Payments automatically map to safe multi-phase checkout channels.</p>
                  </div>

                  <div className="bg-neutral-900/40 border border-neutral-900 p-6 rounded-3xl flex flex-col justify-between">
                    <div className="space-y-2">
                      <span className="text-xs font-mono font-bold text-neutral-400 uppercase tracking-wider block">Add Platform Credit</span>
                      <p className="text-xs text-neutral-300 leading-relaxed font-sans">
                        Redeem developer promotional codes, gift tokens or coordinate simulated credit upgrades to get immediate access to premium gaming assets.
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        window.dispatchEvent(new CustomEvent('open-lithos-chat', {
                          detail: {
                            message: 'I would like to redeem a new platform coupon code on my NovaPlay Wallet account to purchase games.',
                            immediate: true
                          }
                        }));
                      }}
                      className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-mono font-bold text-xs tracking-wider rounded-xl transition-all cursor-pointer transform hover:-translate-y-0.5 mt-4"
                    >
                      ADD FUNDS / REDEEM CODE
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </main>

      </div>

      {/* 4. HIGH-FIDELITY "QUICK VIEW" DIALOG / BACKDROP-BLUR MODAL */}
      <AnimatePresence>
        {quickViewGame && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            
            {/* Modal Backdrop Blur Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setQuickViewGame(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />

            {/* Modal Glassmorphic Container */}
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0, y: 20 }}
              transition={{ type: "spring", duration: 0.5 }}
              className="relative bg-neutral-950 border border-neutral-900 rounded-[32px] w-full max-w-3xl overflow-hidden shadow-2xl z-10 grid grid-cols-1 md:grid-cols-12"
            >
              {/* Image side (5 cols) */}
              <div className="md:col-span-5 relative h-48 md:h-auto min-h-[250px] bg-neutral-900">
                <img
                  src={quickViewGame.thumbnail}
                  alt={quickViewGame.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-neutral-950 via-transparent to-transparent" />
                
                {/* Score rating badge */}
                <div className="absolute top-4 left-4 bg-black/75 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/5 flex items-center gap-1.5">
                  <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                  <span className="text-xs font-mono font-bold text-white">{quickViewGame.rating}</span>
                </div>
              </div>

              {/* Specs and Interaction (7 cols) */}
              <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6">
                
                <div className="space-y-4">
                  {/* Category and close */}
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-mono font-black text-indigo-400 uppercase tracking-widest bg-indigo-500/10 px-2.5 py-1 rounded-md border border-indigo-500/20">
                      {quickViewGame.categoryLabel}
                    </span>
                    <button
                      onClick={() => setQuickViewGame(null)}
                      className="text-neutral-400 hover:text-white font-mono text-xs font-bold uppercase cursor-pointer"
                    >
                      [ Close ]
                    </button>
                  </div>

                  {/* Title & Description */}
                  <div className="space-y-1.5">
                    <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                      {quickViewGame.title}
                    </h3>
                    <p className="text-xs text-neutral-400 leading-relaxed font-sans">
                      {quickViewGame.description}
                    </p>
                  </div>

                  {/* Quick view spec table */}
                  <div className="bg-neutral-900/50 p-3.5 rounded-2xl border border-neutral-900 text-[11px] font-mono space-y-2">
                    <div className="flex items-center gap-1.5 text-indigo-400 font-bold pb-1.5 border-b border-neutral-900">
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      <span>REQUIRED MINIMUM RIG CONFIGS</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-neutral-400">
                      <p>💻 GPU: <span className="text-white font-bold">{quickViewGame.specs.gpu}</span></p>
                      <p>🎛️ CPU: <span className="text-white font-bold">{quickViewGame.specs.cpu}</span></p>
                      <p>💾 RAM: <span className="text-white font-bold">{quickViewGame.specs.ram}</span></p>
                      <p>📦 SPACE: <span className="text-white font-bold">{quickViewGame.specs.storage}</span></p>
                    </div>
                  </div>

                  {/* Friends Playing Proof */}
                  {quickViewGame.friendsPlaying > 0 && (
                    <div className="bg-black p-3 rounded-xl border border-neutral-900/60 flex items-center justify-between text-[10px] font-mono text-neutral-400">
                      <span>👥 Active Friends playing this week:</span>
                      <span className="text-indigo-400 font-black">{quickViewGame.friendsPlaying} Players</span>
                    </div>
                  )}
                </div>

                {/* Final Checkout actions */}
                <div className="flex items-center gap-3 pt-4 border-t border-neutral-900">
                  <div className="flex-1">
                    <p className="text-[10px] font-mono text-neutral-500 uppercase flex items-center gap-1.5">
                      <span>License cost:</span>
                      {quickViewGame.price > 0 && (
                        <span className={`text-[8px] font-mono font-black ${tickerTrend === 'up' ? 'text-rose-500 animate-pulse' : 'text-emerald-500 animate-pulse'}`}>
                          ({tickerTrend === 'up' ? '▲ LIVE HIGH' : '▼ LIVE LOW'})
                        </span>
                      )}
                    </p>
                    <p className="text-base font-black text-white font-mono">
                      {(() => {
                        const livePrice = quickViewGame.price === 0 ? 0 : (quickViewGame.price + (tickerOffset * (quickViewGame.price / 40)));
                        return livePrice === 0 ? 'FREE-TO-PLAY' : `$${livePrice.toFixed(2)}`;
                      })()}
                    </p>
                  </div>

                  {quickViewGame.isOwned ? (
                    <button
                      onClick={() => {
                        handleLaunchGame(quickViewGame);
                        setQuickViewGame(null);
                      }}
                      className="px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-mono font-bold text-xs tracking-wider rounded-xl transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      LAUNCH GAME
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        handlePurchaseGame(quickViewGame);
                        setQuickViewGame(null);
                      }}
                      className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-mono font-bold text-xs tracking-wider rounded-xl transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      {quickViewGame.price === 0 ? 'CLAIM LICENSE' : 'ACQUIRE LICENSE'}
                    </button>
                  )}
                </div>

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
