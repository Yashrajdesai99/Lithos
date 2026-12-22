import { Product } from '../types';

export const products: Product[] = [
  // --- PROCESSORS ---
  {
    id: 'cpu-intel-i9-14900k',
    name: 'Intel Core i9-14900K Processor',
    category: 'Processors',
    brand: 'Intel',
    price: 49999,
    originalPrice: 56999,
    lowestPrice: 47999,
    discountPercentage: 12,
    image: 'https://m.media-amazon.com/images/I/61vYt8kS7aL._AC_SL1500_.jpg',
    stockAvailability: true,
    rating: 4.8,
    reviewsCount: 342,
    specifications: {
      Generation: '14th Gen (Raptor Lake Refresh)',
      Cores: 24,
      Threads: 32,
      'Clock Speed': '3.2 GHz (Up to 6.0 GHz Turbo)',
      Cache: '36 MB Smart Cache',
      Socket: 'LGA1700',
      'Power Consumption': '125W (Max Turbo 253W)',
      'Memory Type Support': 'DDR5 / DDR4',
      'PCIe Support': 'PCIe 5.0 and 4.0'
    },
    benchmarks: {
      'Gaming Rating': 98,
      'Productivity Rating': 99,
      'Power Efficiency': 72
    },
    reviews: [
      { id: 'r1', user: 'GamerGed', rating: 5, comment: 'Absolute beast. Stays a bit hot, so get a 360mm AIO, but frames are off the charts!', date: '2026-05-15' },
      { id: 'r2', user: 'CodeMaster', rating: 4, comment: 'Compiling large projects is instantaneous. Power hungry but worth every watt.', date: '2026-06-02' }
    ],
    qnas: [
      { id: 'q1', question: 'Does this come with a stock cooler?', answer: 'No, high-end Intel K-series CPUs do not bundle coolers. You will need a strong liquid or dual-tower air cooler.' },
      { id: 'q2', question: 'Which socket is this compatible with?', answer: 'This uses the LGA1700 socket, compatible with Z790, Z690, B760, and H610 motherboards.' }
    ]
  },
  {
    id: 'cpu-intel-ultra9-285k',
    name: 'Intel Core Ultra 9 285K Processor',
    category: 'Processors',
    brand: 'Intel',
    price: 54900,
    originalPrice: 59900,
    lowestPrice: 52999,
    discountPercentage: 8,
    image: 'https://m.media-amazon.com/images/I/61mZ96w6KHL._AC_SL1500_.jpg',
    stockAvailability: true,
    rating: 4.7,
    reviewsCount: 88,
    specifications: {
      Generation: 'Core Ultra Series 2 (Arrow Lake)',
      Cores: 24,
      Threads: 24,
      'Clock Speed': '3.7 GHz (Up to 5.7 GHz Turbo)',
      Cache: '36 MB Intel Smart Cache',
      Socket: 'LGA1851',
      'Power Consumption': '125W (Base) / 250W (Max)',
      'Memory Type Support': 'DDR5 Only',
      'PCIe Support': 'PCIe 5.0 and 4.0'
    },
    benchmarks: {
      'Gaming Rating': 95,
      'Productivity Rating': 100,
      'Power Efficiency': 88
    },
    reviews: [
      { id: 'ru1', user: 'ArchitectPro', rating: 5, comment: 'Arrow Lake productivity is stellar. Exceptional temperatures under massive stress test renders compared to previous gen.', date: '2026-06-12' }
    ],
    qnas: [
      { id: 'qu1', question: 'Is this compatible with LGA1700 motherboards?', answer: 'No, Intel Core Ultra 200 series processors require the new LGA1851 socket motherboards (such as Z890).' }
    ]
  },
  {
    id: 'cpu-intel-i7-14700k',
    name: 'Intel Core i7-14700K Processor',
    category: 'Processors',
    brand: 'Intel',
    price: 35900,
    originalPrice: 39900,
    lowestPrice: 34999,
    discountPercentage: 10,
    image: 'https://m.media-amazon.com/images/I/61SzkRor9iL._AC_SL1200_.jpg',
    stockAvailability: true,
    rating: 4.8,
    reviewsCount: 194,
    specifications: {
      Generation: '14th Gen',
      Cores: 20,
      Threads: 28,
      'Clock Speed': '3.4 GHz (Up to 5.6 GHz Turbo)',
      Cache: '33 MB Smart Cache',
      Socket: 'LGA1700',
      'Power Consumption': '125W (Max 253W)',
      'Memory Type Support': 'DDR5 / DDR4',
      'PCIe Support': 'PCIe 5.0 and 4.0'
    },
    benchmarks: {
      'Gaming Rating': 94,
      'Productivity Rating': 92,
      'Power Efficiency': 75
    },
    reviews: [],
    qnas: []
  },
  {
    id: 'cpu-amd-r7-7800x3d',
    name: 'AMD Ryzen 7 7800X3D Processor',
    category: 'Processors',
    brand: 'AMD',
    price: 36500,
    originalPrice: 42000,
    lowestPrice: 34999,
    discountPercentage: 13,
    image: 'https://m.media-amazon.com/images/I/61Gj6-Y7TGL._AC_SL1200_.jpg',
    stockAvailability: true,
    rating: 4.9,
    reviewsCount: 512,
    specifications: {
      Generation: 'Ryzen 7000 Series (Zen 4)',
      Cores: 8,
      Threads: 16,
      'Clock Speed': '4.2 GHz (Up to 5.0 GHz Turbo)',
      Cache: '96 MB L3 3D V-Cache',
      Socket: 'AM5',
      'Power Consumption': '120W',
      'Memory Type Support': 'DDR5 Only',
      'PCIe Support': 'PCIe 5.0'
    },
    benchmarks: {
      'Gaming Rating': 100,
      'Productivity Rating': 82,
      'Power Efficiency': 92
    },
    reviews: [
      { id: 'r3', user: 'SlickFrames', rating: 5, comment: 'Best gaming CPU ever made, period. The 3D V-Cache makes a massive difference in 1% lows.', date: '2026-06-10' }
    ],
    qnas: [
      { id: 'q3', question: 'Does this support DDR4 RAM?', answer: 'No, AMD AM5 socket processors only support DDR5 memory.' }
    ]
  },
  {
    id: 'cpu-amd-r9-9950x',
    name: 'AMD Ryzen 9 9950X Processor',
    category: 'Processors',
    brand: 'AMD',
    price: 59900,
    originalPrice: 66000,
    lowestPrice: 57900,
    discountPercentage: 9,
    image: 'https://m.media-amazon.com/images/I/61hX5-qfO2L._AC_SL1200_.jpg',
    stockAvailability: true,
    rating: 4.9,
    reviewsCount: 145,
    specifications: {
      Generation: 'Ryzen 9000 Series (Zen 5)',
      Cores: 16,
      Threads: 32,
      'Clock Speed': '4.3 GHz (Up to 5.7 GHz Turbo)',
      Cache: '80 MB Cache',
      Socket: 'AM5',
      'Power Consumption': '170W',
      'Memory Type Support': 'DDR5 Only',
      'PCIe Support': 'PCIe 5.0'
    },
    benchmarks: {
      'Gaming Rating': 97,
      'Productivity Rating': 100,
      'Power Efficiency': 95
    },
    reviews: [
      { id: 'ru2', user: 'RenderKing', rating: 5, comment: 'Zen 5 is a technical marvel. The rendering speeds are unmatched, and it runs cooler than my old 7950X!', date: '2026-06-18' }
    ],
    qnas: [
      { id: 'qu2', question: 'Do I need a new motherboard for Zen 5?', answer: 'No, AM5 motherboard users can run Ryzen 9000 series with a simple BIOS update. It also works out of the box on X870E motherboards.' }
    ]
  },
  {
    id: 'cpu-amd-r5-7600x',
    name: 'AMD Ryzen 5 7600X Processor',
    category: 'Processors',
    brand: 'AMD',
    price: 18500,
    originalPrice: 22000,
    lowestPrice: 17500,
    discountPercentage: 16,
    image: 'https://m.media-amazon.com/images/I/61-8g6AWDVL._AC_SL1200_.jpg',
    stockAvailability: true,
    rating: 4.7,
    reviewsCount: 228,
    specifications: {
      Generation: 'Ryzen 7000 Series (Zen 4)',
      Cores: 6,
      Threads: 12,
      'Clock Speed': '4.7 GHz (Up to 5.3 GHz Turbo)',
      Cache: '32 MB L3 Cache',
      Socket: 'AM5',
      'Power Consumption': '105W',
      'Memory Type Support': 'DDR5 Only',
      'PCIe Support': 'PCIe 5.0'
    },
    benchmarks: {
      'Gaming Rating': 80,
      'Productivity Rating': 75,
      'Power Efficiency': 88
    },
    reviews: [],
    qnas: []
  },
  {
    id: 'cpu-intel-i5-14400',
    name: 'Intel Core i5-14400 Processor',
    category: 'Processors',
    brand: 'Intel',
    price: 18900,
    originalPrice: 22000,
    lowestPrice: 17800,
    discountPercentage: 14,
    image: 'https://m.media-amazon.com/images/I/518x3R7X1yL._AC_SL1500_.jpg',
    stockAvailability: true,
    rating: 4.5,
    reviewsCount: 118,
    specifications: {
      Generation: '14th Gen',
      Cores: 10,
      Threads: 16,
      'Clock Speed': '2.5 GHz (Up to 4.7 GHz Turbo)',
      Cache: '20 MB Cache',
      Socket: 'LGA1700',
      'Power Consumption': '65W',
      'Memory Type Support': 'DDR4 / DDR5',
      'PCIe Support': 'PCIe 5.0 and 4.0'
    },
    benchmarks: {
      'Gaming Rating': 75,
      'Productivity Rating': 70,
      'Power Efficiency': 85
    },
    reviews: [],
    qnas: []
  },

  // --- GRAPHICS CARDS ---
  {
    id: 'gpu-nvidia-rtx-5090',
    name: 'NVIDIA GeForce RTX 5090 Founders Edition 32GB',
    category: 'Graphics Cards',
    brand: 'NVIDIA',
    price: 245000,
    originalPrice: 275000,
    lowestPrice: 239999,
    discountPercentage: 10,
    image: 'https://m.media-amazon.com/images/I/71Y-FpX8rFL._AC_SL1500_.jpg',
    stockAvailability: true,
    rating: 4.9,
    reviewsCount: 94,
    specifications: {
      VRAM: '32 GB GDDR7',
      'Ray Tracing': '4th Gen RT Cores',
      DLSS: 'DLSS 4.0 with Neural Reconstruction',
      'Power Usage': '500W (Native PCIe 5.0 12V-2x6)',
      'Recommended PSU': '1000W minimum',
      Interface: 'PCIe 5.0 x16',
      Outputs: '3x DisplayPort 2.1, 1x HDMI 2.1a'
    },
    benchmarks: {
      '4K Gaming (Ultra)': 100,
      'Ray Tracing Performance': 100,
      'AI/ML Processing': 100
    },
    reviews: [
      { id: 'ru3', user: 'MLDevPro', rating: 5, comment: 'Unparalleled performance for LLM local fine-tuning. 32GB of ultra-fast GDDR7 is a dream.', date: '2026-06-20' }
    ],
    qnas: [
      { id: 'qu3', question: 'Does this card support DisplayPort 2.1?', answer: 'Yes! Unlike the RTX 40 series, the flagship RTX 5090 fully supports native high-bandwidth DisplayPort 2.1.' }
    ]
  },
  {
    id: 'gpu-nvidia-rtx-4090',
    name: 'ASUS ROG Strix GeForce RTX 4090 24GB',
    category: 'Graphics Cards',
    brand: 'NVIDIA',
    price: 185000,
    originalPrice: 210000,
    lowestPrice: 179999,
    discountPercentage: 11,
    image: 'https://m.media-amazon.com/images/I/718t-Zqf3ZL._AC_SL1500_.jpg',
    stockAvailability: true,
    rating: 4.9,
    reviewsCount: 220,
    specifications: {
      VRAM: '24 GB GDDR6X',
      'Ray Tracing': '3rd Gen RT Cores',
      DLSS: 'DLSS 3.0 with Frame Generation',
      'Power Usage': '450W (Requires 12VHPWR adapter)',
      'Recommended PSU': '850W minimum',
      Interface: 'PCIe 4.0 x16',
      Outputs: '3x DisplayPort 1.4a, 2x HDMI 2.1a'
    },
    benchmarks: {
      '4K Gaming (Ultra)': 92,
      'Ray Tracing Performance': 95,
      'AI/ML Processing': 94
    },
    reviews: [
      { id: 'r4', user: 'UltraRender', rating: 5, comment: 'Pure raw power. Runs everything at 4K maxed out with ray tracing, and DLSS 3 makes it look fluid as silk.', date: '2026-04-20' }
    ],
    qnas: [
      { id: 'q4', question: 'Will this fit in a mid-tower case?', answer: 'This is a huge card (357mm length, 3.5 slot width). Check your cabinet specifications carefully. We recommend a full-tower cabinet.' }
    ]
  },
  {
    id: 'gpu-nvidia-rtx-4080-super',
    name: 'ASUS ROG Strix GeForce RTX 4080 Super 16GB',
    category: 'Graphics Cards',
    brand: 'NVIDIA',
    price: 105000,
    originalPrice: 118000,
    lowestPrice: 102000,
    discountPercentage: 11,
    image: 'https://m.media-amazon.com/images/I/71Xm3zLGLSL._AC_SL1500_.jpg',
    stockAvailability: true,
    rating: 4.8,
    reviewsCount: 142,
    specifications: {
      VRAM: '16 GB GDDR6X',
      'Ray Tracing': '3rd Gen RT Cores',
      DLSS: 'DLSS 3.0 with Frame Gen',
      'Power Usage': '320W',
      'Recommended PSU': '750W minimum',
      Interface: 'PCIe 4.0 x16'
    },
    benchmarks: {
      '4K Gaming (Ultra)': 82,
      'Ray Tracing Performance': 80,
      'AI/ML Processing': 85
    },
    reviews: [],
    qnas: []
  },
  {
    id: 'gpu-nvidia-rtx-4070-super',
    name: 'NVIDIA GeForce RTX 4070 Super 12GB',
    category: 'Graphics Cards',
    brand: 'NVIDIA',
    price: 59900,
    originalPrice: 66000,
    lowestPrice: 58500,
    discountPercentage: 9,
    image: 'https://m.media-amazon.com/images/I/71wLpWv1e+L._AC_SL1500_.jpg',
    stockAvailability: true,
    rating: 4.7,
    reviewsCount: 185,
    specifications: {
      VRAM: '12 GB GDDR6X',
      'Ray Tracing': '3rd Gen RT Cores',
      DLSS: 'DLSS 3.0',
      'Power Usage': '220W',
      'Recommended PSU': '650W minimum',
      Interface: 'PCIe 4.0 x16'
    },
    benchmarks: {
      '1440p Gaming (Ultra)': 92,
      'Ray Tracing Performance': 78,
      'AI/ML Processing': 75
    },
    reviews: [],
    qnas: []
  },
  {
    id: 'gpu-nvidia-rtx-4060ti',
    name: 'NVIDIA GeForce RTX 4060 Ti 16GB',
    category: 'Graphics Cards',
    brand: 'NVIDIA',
    price: 39500,
    originalPrice: 44000,
    lowestPrice: 38000,
    discountPercentage: 10,
    image: 'https://m.media-amazon.com/images/I/71z7wYh1KLL._AC_SL1500_.jpg',
    stockAvailability: true,
    rating: 4.5,
    reviewsCount: 112,
    specifications: {
      VRAM: '16 GB GDDR6',
      'Ray Tracing': '3rd Gen RT Cores',
      DLSS: 'DLSS 3.0',
      'Power Usage': '165W',
      'Recommended PSU': '550W minimum',
      Interface: 'PCIe 4.0 x8'
    },
    benchmarks: {
      '1080p Gaming (Ultra)': 95,
      'Ray Tracing Performance': 50,
      'AI/ML Processing': 55
    },
    reviews: [],
    qnas: []
  },
  {
    id: 'gpu-amd-rx-7900xtx',
    name: 'ASUS TUF Gaming Radeon RX 7900 XTX 24GB',
    category: 'Graphics Cards',
    brand: 'AMD',
    price: 99900,
    originalPrice: 115000,
    lowestPrice: 96900,
    discountPercentage: 13,
    image: 'https://m.media-amazon.com/images/I/81x-9Msh9KL._AC_SL1500_.jpg',
    stockAvailability: true,
    rating: 4.8,
    reviewsCount: 112,
    specifications: {
      VRAM: '24 GB GDDR6',
      'Ray Tracing': '2nd Gen Ray Accelerator',
      DLSS: 'FSR 3 (AMD FidelityFX)',
      'Power Usage': '355W',
      'Recommended PSU': '800W minimum',
      Interface: 'PCIe 4.0 x16'
    },
    benchmarks: {
      '4K Gaming (Ultra)': 88,
      'Ray Tracing Performance': 62,
      'AI/ML Processing': 68
    },
    reviews: [],
    qnas: []
  },
  {
    id: 'gpu-amd-rx-7800xt',
    name: 'AMD Radeon RX 7800 XT 16GB',
    category: 'Graphics Cards',
    brand: 'AMD',
    price: 52000,
    originalPrice: 58000,
    lowestPrice: 49999,
    discountPercentage: 10,
    image: 'https://m.media-amazon.com/images/I/71u9S+HOnAL._AC_SL1500_.jpg',
    stockAvailability: true,
    rating: 4.6,
    reviewsCount: 142,
    specifications: {
      VRAM: '16 GB GDDR6',
      'Ray Tracing': '2nd Gen Ray Accelerator',
      DLSS: 'FSR 3 (AMD FidelityFX)',
      'Power Usage': '263W',
      'Recommended PSU': '700W minimum',
      Interface: 'PCIe 4.0 x16'
    },
    benchmarks: {
      '1440p Gaming (Ultra)': 94,
      'Ray Tracing Performance': 54,
      'AI/ML Processing': 58
    },
    reviews: [],
    qnas: []
  },

  // --- RAM ---
  {
    id: 'ram-corsair-ddr5-32',
    name: 'Corsair Vengeance RGB 32GB (2x16GB) DDR5 6000MHz',
    category: 'RAM',
    brand: 'Corsair',
    price: 11500,
    originalPrice: 14000,
    lowestPrice: 10999,
    discountPercentage: 17,
    image: 'https://m.media-amazon.com/images/I/61G7h9I1mDL._AC_SL1500_.jpg',
    stockAvailability: true,
    rating: 4.7,
    reviewsCount: 204,
    specifications: {
      Type: 'DDR5',
      Capacity: '32 GB (2 x 16GB)',
      Speed: '6000 MHz',
      Form: 'Desktop DIMM',
      RGB: 'Yes (Addressable)',
      ECC: 'No',
      Latency: 'CL30 (30-36-36-76)'
    },
    reviews: [],
    qnas: []
  },
  {
    id: 'ram-gskill-trident-ddr5',
    name: 'G.Skill Trident Z5 RGB 64GB (2x32GB) DDR5 6400MHz',
    category: 'RAM',
    brand: 'G.Skill',
    price: 24900,
    originalPrice: 28000,
    lowestPrice: 23500,
    discountPercentage: 11,
    image: 'https://m.media-amazon.com/images/I/61vY9Lh1YBL._AC_SL1500_.jpg',
    stockAvailability: true,
    rating: 4.9,
    reviewsCount: 167,
    specifications: {
      Type: 'DDR5',
      Capacity: '64 GB (2 x 32GB)',
      Speed: '6400 MHz',
      Form: 'Desktop DIMM',
      RGB: 'Yes (Dual-Bar Light)',
      ECC: 'On-Die ECC',
      Latency: 'CL32'
    },
    reviews: [],
    qnas: []
  },
  {
    id: 'ram-tforce-delta-32',
    name: 'TeamGroup T-Force Delta RGB 32GB (2x16GB) DDR5 6000MHz',
    category: 'RAM',
    brand: 'TeamGroup',
    price: 12500,
    originalPrice: 15000,
    lowestPrice: 11900,
    discountPercentage: 16,
    image: 'https://m.media-amazon.com/images/I/61r5hG9Y1hL._AC_SL1500_.jpg',
    stockAvailability: true,
    rating: 4.8,
    reviewsCount: 184,
    specifications: {
      Type: 'DDR5',
      Capacity: '32 GB (2 x 16GB)',
      Speed: '6000 MHz',
      Form: 'Desktop DIMM',
      RGB: 'Yes (120° Ultra-Wide RGB)',
      ECC: 'On-Die ECC',
      Latency: 'CL30'
    },
    reviews: [],
    qnas: []
  },
  {
    id: 'ram-gskill-ddr4-16',
    name: 'G.Skill Ripjaws V 16GB (2x8GB) DDR4 3200MHz',
    category: 'RAM',
    brand: 'G.Skill',
    price: 3600,
    originalPrice: 4500,
    lowestPrice: 3399,
    discountPercentage: 20,
    image: 'https://m.media-amazon.com/images/I/61t9S9D1KNL._AC_SL1500_.jpg',
    stockAvailability: true,
    rating: 4.8,
    reviewsCount: 890,
    specifications: {
      Type: 'DDR4',
      Capacity: '16 GB (2 x 8GB)',
      Speed: '3200 MHz',
      Form: 'Desktop DIMM',
      RGB: 'No',
      ECC: 'No',
      Latency: 'CL16'
    },
    reviews: [],
    qnas: []
  },

  // --- MOTHERBOARDS ---
  {
    id: 'mb-asus-z790-wifi',
    name: 'ASUS ROG Strix Z790-E Gaming WiFi II',
    category: 'Motherboards',
    brand: 'ASUS',
    price: 44500,
    originalPrice: 49999,
    lowestPrice: 42999,
    discountPercentage: 11,
    image: 'https://m.media-amazon.com/images/I/81vSgD-9XTL._AC_SL1500_.jpg',
    stockAvailability: true,
    rating: 4.7,
    reviewsCount: 88,
    specifications: {
      Platform: 'Intel',
      Socket: 'LGA1700',
      Form: 'ATX',
      'PCIe Version': 'PCIe 5.0',
      'RAM Slots': 4,
      'Max RAM Support': 'DDR5 (Up to 192GB, 7800MHz+ OC)',
      'M.2 Slots': '5x M.2 (1x PCIe 5.0, 4x PCIe 4.0)',
      WiFi: 'WiFi 7',
      Bluetooth: 'v5.4',
      'USB Ports': '12x Rear USB (including USB-C 20Gbps)'
    },
    reviews: [],
    qnas: [
      { id: 'q5', question: 'Does this board work with 14th Gen out of the box?', answer: 'Yes, this "WiFi II" revision supports 14th and 13th Gen Intel CPUs out of the box without requiring a BIOS update.' }
    ]
  },
  {
    id: 'mb-msi-x870e-carbon',
    name: 'MSI MPG X870E Carbon WiFi Motherboard',
    category: 'Motherboards',
    brand: 'MSI',
    price: 39500,
    originalPrice: 44000,
    lowestPrice: 38000,
    discountPercentage: 10,
    image: 'https://m.media-amazon.com/images/I/81P8U2WbS8L._AC_SL1500_.jpg',
    stockAvailability: true,
    rating: 4.9,
    reviewsCount: 42,
    specifications: {
      Platform: 'AMD',
      Socket: 'AM5',
      Form: 'ATX',
      'PCIe Version': 'PCIe 5.0',
      'RAM Slots': 4,
      'Max RAM Support': 'DDR5 (Up to 256GB, 8000+ MHz OC)',
      'M.2 Slots': '4x M.2 (2x PCIe 5.0, 2x PCIe 4.0)',
      WiFi: 'WiFi 7 (High-Gain Antenna)',
      Bluetooth: 'v5.4',
      'Ethernet Ports': '1x 5G LAN, 1x 2.5G LAN'
    },
    reviews: [],
    qnas: []
  },
  {
    id: 'mb-asus-b760-f',
    name: 'ASUS ROG Strix B760-F Gaming WiFi',
    category: 'Motherboards',
    brand: 'ASUS',
    price: 22500,
    originalPrice: 26000,
    lowestPrice: 21000,
    discountPercentage: 13,
    image: 'https://m.media-amazon.com/images/I/81e5f+H89bL._AC_SL1500_.jpg',
    stockAvailability: true,
    rating: 4.6,
    reviewsCount: 74,
    specifications: {
      Platform: 'Intel',
      Socket: 'LGA1700',
      Form: 'ATX',
      'PCIe Version': 'PCIe 5.0',
      'RAM Slots': 4,
      'Max RAM Support': 'DDR5 (Up to 192GB)',
      'M.2 Slots': '3x PCIe 4.0 M.2',
      WiFi: 'WiFi 6E',
      Bluetooth: 'v5.3'
    },
    reviews: [],
    qnas: []
  },
  {
    id: 'mb-msi-b650-wifi',
    name: 'MSI MAG B650 Tomahawk WiFi',
    category: 'Motherboards',
    brand: 'MSI',
    price: 21500,
    originalPrice: 24500,
    lowestPrice: 19999,
    discountPercentage: 12,
    image: 'https://m.media-amazon.com/images/I/81e5f+H89bL._AC_SL1500_.jpg',
    stockAvailability: true,
    rating: 4.5,
    reviewsCount: 154,
    specifications: {
      Platform: 'AMD',
      Socket: 'AM5',
      Form: 'ATX',
      'PCIe Version': 'PCIe 4.0',
      'RAM Slots': 4,
      'Max RAM Support': 'DDR5 (Up to 128GB)',
      'M.2 Slots': '3x PCIe 4.0 M.2',
      WiFi: 'WiFi 6E',
      Bluetooth: 'v5.3'
    },
    reviews: [],
    qnas: []
  },

  // --- STORAGE ---
  {
    id: 'ssd-samsung-990pro-2tb',
    name: 'Samsung 990 PRO NVMe M.2 SSD 2TB',
    category: 'Storage',
    brand: 'Samsung',
    price: 16900,
    originalPrice: 19500,
    lowestPrice: 15500,
    discountPercentage: 13,
    image: 'https://m.media-amazon.com/images/I/61Y-F7v9kKL._AC_SL1500_.jpg',
    stockAvailability: true,
    rating: 4.9,
    reviewsCount: 612,
    specifications: {
      Type: 'NVMe M.2 SSD',
      Capacity: '2 TB',
      Interface: 'PCIe 4.0 x4',
      'Read Speed': 'Up to 7450 MB/s',
      'Write Speed': 'Up to 6900 MB/s',
      Heatsink: 'Optional / Version available'
    },
    reviews: [],
    qnas: []
  },
  {
    id: 'ssd-crucial-t700-2tb',
    name: 'Crucial T700 PCIe 5.0 NVMe SSD 2TB with Heatsink',
    category: 'Storage',
    brand: 'Crucial',
    price: 29900,
    originalPrice: 34000,
    lowestPrice: 28500,
    discountPercentage: 12,
    image: 'https://m.media-amazon.com/images/I/71y+m1Z1SgL._AC_SL1500_.jpg',
    stockAvailability: true,
    rating: 4.8,
    reviewsCount: 156,
    specifications: {
      Type: 'NVMe M.2 SSD',
      Capacity: '2 TB',
      Interface: 'PCIe 5.0 x4',
      'Read Speed': 'Up to 12400 MB/s',
      'Write Speed': 'Up to 11800 MB/s',
      Heatsink: 'Premium Aluminum Heatsink Included'
    },
    reviews: [],
    qnas: []
  },
  {
    id: 'ssd-wd-black-sn850x',
    name: 'Western Digital WD_BLACK SN850X NVMe 2TB',
    category: 'Storage',
    brand: 'Western Digital',
    price: 15900,
    originalPrice: 18500,
    lowestPrice: 14900,
    discountPercentage: 14,
    image: 'https://m.media-amazon.com/images/I/61bK6-Y7TGL._AC_SL1200_.jpg',
    stockAvailability: true,
    rating: 4.9,
    reviewsCount: 452,
    specifications: {
      Type: 'NVMe M.2 SSD',
      Capacity: '2 TB',
      Interface: 'PCIe 4.0 x4',
      'Read Speed': 'Up to 7300 MB/s',
      'Write Speed': 'Up to 6600 MB/s',
      Heatsink: 'No Heatsink / Heavy Duty copper sticker'
    },
    reviews: [],
    qnas: []
  },
  {
    id: 'hdd-wd-blue-2tb',
    name: 'WD Blue 2TB 3.5" Desktop Hard Drive',
    category: 'Storage',
    brand: 'Western Digital',
    price: 4900,
    originalPrice: 5800,
    lowestPrice: 4500,
    discountPercentage: 15,
    image: 'https://m.media-amazon.com/images/I/71C7N-S7Y-L._AC_SL1500_.jpg',
    stockAvailability: true,
    rating: 4.3,
    reviewsCount: 1205,
    specifications: {
      Type: 'SATA HDD',
      Capacity: '2 TB',
      'Speed (RPM)': '7200 RPM',
      Interface: 'SATA III 6Gb/s',
      Form: '3.5 inch'
    },
    reviews: [],
    qnas: []
  },

  // --- MONITORS ---
  {
    id: 'mon-rog-oled-27',
    name: 'ASUS ROG Swift OLED PG27AQDM 27"',
    category: 'Monitors',
    brand: 'ASUS',
    price: 79900,
    originalPrice: 89000,
    lowestPrice: 77500,
    discountPercentage: 10,
    image: 'https://m.media-amazon.com/images/I/71-S+g2kZLL._AC_SL1500_.jpg',
    stockAvailability: true,
    rating: 4.8,
    reviewsCount: 95,
    specifications: {
      Size: '27 inch',
      Resolution: 'QHD (2560 x 1440)',
      'Refresh Rate': '240Hz',
      Panel: 'OLED',
      'Response Time': '0.03 ms',
      Brightness: '1000 nits Peak',
      HDR: 'HDR10 Support'
    },
    reviews: [],
    qnas: []
  },
  {
    id: 'mon-alienware-qd-oled',
    name: 'Alienware AW3423DWF 34" Curved QD-OLED Monitor',
    category: 'Monitors',
    brand: 'Dell',
    price: 94900,
    originalPrice: 109000,
    lowestPrice: 89900,
    discountPercentage: 12,
    image: 'https://m.media-amazon.com/images/I/71YhS0d1YSL._AC_SL1500_.jpg',
    stockAvailability: true,
    rating: 4.9,
    reviewsCount: 310,
    specifications: {
      Size: '34 inch ultrawide',
      Resolution: 'UWQHD (3440 x 1440)',
      'Refresh Rate': '165Hz',
      Panel: 'Quantum Dot OLED (QD-OLED)',
      'Response Time': '0.1 ms GtG',
      Curvature: '1800R Perfect Curve',
      Color: '99.3% DCI-P3'
    },
    reviews: [],
    qnas: []
  },

  // --- CABINETS ---
  {
    id: 'cab-lian-li-o11d',
    name: 'Lian Li O11 Dynamic EVO Mid-Tower Case',
    category: 'Cabinets',
    brand: 'Lian Li',
    price: 15500,
    originalPrice: 18000,
    lowestPrice: 14999,
    discountPercentage: 13,
    image: 'https://m.media-amazon.com/images/I/71Ew19g1sIL._AC_SL1500_.jpg',
    stockAvailability: true,
    rating: 4.8,
    reviewsCount: 412,
    specifications: {
      Type: 'Mid Tower',
      'Tempered Glass': 'Dual Tempered Glass Panels',
      'Motherboard Compatibility': 'ATX, Micro-ATX, Mini-ITX, E-ATX',
      'Max GPU Length': '422 mm',
      'Radiator Support': 'Up to 360mm on top/side/bottom',
      RGB: 'Built-in front LED strip'
    },
    reviews: [],
    qnas: []
  },
  {
    id: 'cab-nzxt-h9-flow',
    name: 'NZXT H9 Flow Dual-Chamber Mid-Tower Case',
    category: 'Cabinets',
    brand: 'NZXT',
    price: 13900,
    originalPrice: 16500,
    lowestPrice: 13500,
    discountPercentage: 15,
    image: 'https://m.media-amazon.com/images/I/71r-t9g9SgL._AC_SL1500_.jpg',
    stockAvailability: true,
    rating: 4.8,
    reviewsCount: 189,
    specifications: {
      Type: 'Dual-Chamber Mid Tower',
      'Tempered Glass': 'Seamless front and side glass panels',
      'Motherboard Compatibility': 'ATX, Micro-ATX, Mini-ITX',
      'Max GPU Length': '435 mm',
      'Radiator Support': 'Up to 360mm on top, side and bottom simultaneously',
      Fans: '4x 120mm Quiet Airflow Fans Included'
    },
    reviews: [],
    qnas: []
  },
  {
    id: 'cab-corsair-4000d',
    name: 'Corsair 4000D Airflow Mid-Tower ATX Case',
    category: 'Cabinets',
    brand: 'Corsair',
    price: 7900,
    originalPrice: 9500,
    lowestPrice: 7500,
    discountPercentage: 16,
    image: 'https://m.media-amazon.com/images/I/71H5G9Y1hHL._AC_SL1500_.jpg',
    stockAvailability: true,
    rating: 4.7,
    reviewsCount: 356,
    specifications: {
      Type: 'Mid-Tower ATX Case',
      'Tempered Glass': 'Single Side Panel',
      'Motherboard Compatibility': 'ATX, Micro-ATX, Mini-ITX',
      'Max GPU Length': '360 mm',
      'Radiator Support': 'Up to 360mm front / 240mm top',
      Fans: '2x 120mm Corsair AirGuide Fans Included'
    },
    reviews: [],
    qnas: []
  },

  // --- POWER SUPPLIES ---
  {
    id: 'psu-corsair-rm850x',
    name: 'Corsair RM850x 850W 80+ Gold Modular',
    category: 'Power Supplies',
    brand: 'Corsair',
    price: 12900,
    originalPrice: 14500,
    lowestPrice: 11999,
    discountPercentage: 11,
    image: 'https://m.media-amazon.com/images/I/718g96-YtSL._AC_SL1500_.jpg',
    stockAvailability: true,
    rating: 4.7,
    reviewsCount: 310,
    specifications: {
      Wattage: '850W',
      '80+ Rating': '80+ Gold Certified',
      Modularity: 'Full Modular',
      Fan: '135mm Magnetic Levitation Fan',
      Cables: 'PCIe 5.0 12VHPWR Compatible'
    },
    reviews: [],
    qnas: []
  },
  {
    id: 'psu-seasonic-1200w',
    name: 'Seasonic Vertex GX-1200 1200W ATX 3.0 Gold',
    category: 'Power Supplies',
    brand: 'Seasonic',
    price: 21900,
    originalPrice: 24500,
    lowestPrice: 20900,
    discountPercentage: 10,
    image: 'https://m.media-amazon.com/images/I/71N-E6G5KML._AC_SL1500_.jpg',
    stockAvailability: true,
    rating: 4.9,
    reviewsCount: 88,
    specifications: {
      Wattage: '1200W',
      '80+ Rating': '80+ Gold (Seasonic Ultra-reliable)',
      Modularity: 'Full Modular (Premium individually embossed cables)',
      'ATX Version': 'ATX 3.0 / PCIe 5.0 Native',
      Fan: '135mm Fluid Dynamic Bearing Fan'
    },
    reviews: [],
    qnas: []
  },
  {
    id: 'psu-evga-750gt',
    name: 'EVGA SuperNOVA 750 GT 750W 80+ Gold Modular',
    category: 'Power Supplies',
    brand: 'EVGA',
    price: 9500,
    originalPrice: 11000,
    lowestPrice: 8900,
    discountPercentage: 13,
    image: 'https://m.media-amazon.com/images/I/71V9y6G1LSL._AC_SL1500_.jpg',
    stockAvailability: true,
    rating: 4.6,
    reviewsCount: 154,
    specifications: {
      Wattage: '750W',
      '80+ Rating': '80+ Gold Certified',
      Modularity: 'Full Modular',
      Fan: '135mm Fluid Dynamic Bearing Auto-Eco Fan',
      Protections: 'OVP, UVP, OCP, OPP, SCP, OTP'
    },
    reviews: [],
    qnas: []
  },

  // --- CPU COOLERS ---
  {
    id: 'cool-nzxt-kraken-360',
    name: 'NZXT Kraken Elite 360 RGB Liquid Cooler',
    category: 'CPU Coolers',
    brand: 'NZXT',
    price: 24500,
    originalPrice: 28000,
    lowestPrice: 23500,
    discountPercentage: 12,
    image: 'https://m.media-amazon.com/images/I/71C9G9W6hHL._AC_SL1500_.jpg',
    stockAvailability: true,
    rating: 4.8,
    reviewsCount: 167,
    specifications: {
      Type: 'Liquid AIO Cooler',
      Size: '360 mm',
      RGB: 'Yes, with LCD Display pump cap',
      Fans: '3x 120mm RGB static pressure fans',
      Sockets: 'Intel LGA1700/1200, AMD AM5/AM4'
    },
    reviews: [],
    qnas: []
  },
  {
    id: 'cool-thermalright-peerless',
    name: 'Thermalright Peerless Assassin 120 SE CPU Cooler',
    category: 'CPU Coolers',
    brand: 'Thermalright',
    price: 3900,
    originalPrice: 4800,
    lowestPrice: 3500,
    discountPercentage: 18,
    image: 'https://m.media-amazon.com/images/I/71D9G9Y1hHL._AC_SL1500_.jpg',
    stockAvailability: true,
    rating: 4.9,
    reviewsCount: 1245,
    specifications: {
      Type: 'Dual-Tower Air Cooler',
      Size: '2x 120mm TL-C12C PWM Fans',
      RGB: 'No (Silent Performance)',
      'Heat Pipes': '6x 6mm AGHP copper pipes',
      Height: '155 mm'
    },
    reviews: [],
    qnas: []
  },
  {
    id: 'cool-noctua-nhd15',
    name: 'Noctua NH-D15 chromax.black Dual-Tower Air Cooler',
    category: 'CPU Coolers',
    brand: 'Noctua',
    price: 9900,
    originalPrice: 11000,
    lowestPrice: 9500,
    discountPercentage: 10,
    image: 'https://m.media-amazon.com/images/I/81Sg2l-YtJL._AC_SL1500_.jpg',
    stockAvailability: true,
    rating: 4.9,
    reviewsCount: 388,
    specifications: {
      Type: 'Dual-Tower Air Cooler',
      Size: '2x 140mm Premium PWM Fans',
      RGB: 'No (Anti-RGB Stealth Aesthetics)',
      'Thermal Paste': 'NT-H1 High-grade compound included',
      Height: '165 mm'
    },
    reviews: [],
    qnas: []
  },

  // --- KEYBOARDS ---
  {
    id: 'key-gmmk2-pro',
    name: 'Glorious GMMK 2 Mechanical Keyboard',
    category: 'Keyboards',
    brand: 'Glorious',
    price: 8900,
    originalPrice: 11000,
    lowestPrice: 8500,
    discountPercentage: 19,
    image: 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=800&q=80',
    stockAvailability: true,
    rating: 4.6,
    reviewsCount: 185,
    specifications: {
      Type: 'Mechanical Keyboard (65% layout)',
      Switches: 'Glorious Fox Linear (Hot Swappable)',
      Connectivity: 'USB-C Cable',
      RGB: 'Per-key and Side glow RGB',
      Profile: 'Anodized aluminum top frame'
    },
    reviews: [],
    qnas: []
  },
  {
    id: 'key-wooting-60he',
    name: 'Wooting 60HE+ Analog Magnetic Keyboard',
    category: 'Keyboards',
    brand: 'Wooting',
    price: 19900,
    originalPrice: 22000,
    lowestPrice: 18900,
    discountPercentage: 9,
    image: 'https://m.media-amazon.com/images/I/61Gg9Yh1hHL._AC_SL1500_.jpg',
    stockAvailability: true,
    rating: 5.0,
    reviewsCount: 245,
    specifications: {
      Type: '60% Ultra-compact Layout',
      Switches: 'Lekker Linear60 Magnetic Hall Effect',
      'Actuation Distance': '0.1mm to 4.0mm adjustable',
      'Rapid Trigger': 'Yes (Analog customizable)',
      RGB: 'Yes'
    },
    reviews: [
      { id: 'ru4', user: 'VeloGamer', rating: 5, comment: 'Rapid trigger completely revolutionizes counter-strafing in Tac-shooters. Incredible speed.', date: '2026-06-22' }
    ],
    qnas: []
  },

  // --- MOUSE ---
  {
    id: 'mouse-superlight-2',
    name: 'Logitech G Pro X Superlight 2 Wireless',
    category: 'Mouse',
    brand: 'Logitech',
    price: 14900,
    originalPrice: 16900,
    lowestPrice: 13999,
    discountPercentage: 11,
    image: 'https://m.media-amazon.com/images/I/51r-E2g9dSL._AC_SL1500_.jpg',
    stockAvailability: true,
    rating: 4.8,
    reviewsCount: 304,
    specifications: {
      Type: 'Gaming Wireless Mouse',
      Sensor: 'HERO 2 (32,000 DPI)',
      Weight: '60 grams (Ultra lightweight)',
      Connectivity: 'LIGHTSPEED Wireless + USB-C',
      Battery: 'Up to 95 hours of continuous motion'
    },
    reviews: [],
    qnas: []
  },
  {
    id: 'mouse-razer-viper-v3',
    name: 'Razer Viper V3 Pro Wireless Gaming Mouse',
    category: 'Mouse',
    brand: 'Razer',
    price: 15900,
    originalPrice: 17900,
    lowestPrice: 14900,
    discountPercentage: 11,
    image: 'https://m.media-amazon.com/images/I/61q9X9Y1gHL._AC_SL1500_.jpg',
    stockAvailability: true,
    rating: 4.9,
    reviewsCount: 156,
    specifications: {
      Type: 'Symmetrical Gaming Wireless',
      Sensor: 'Focus Pro 35K Optical Sensor Gen-2',
      Weight: '54 grams (Tournament grade)',
      'Polling Rate': 'True 8000Hz wireless polling rate',
      Battery: 'Up to 95 hours at 1000Hz / 17 hours at 8000Hz'
    },
    reviews: [],
    qnas: []
  },

  // --- ACCESSORIES & OTHERS ---
  {
    id: 'acc-meta-quest-3',
    name: 'Meta Quest 3 128GB VR/MR Headset',
    category: 'Accessories',
    brand: 'Meta',
    price: 48900,
    originalPrice: 54000,
    lowestPrice: 46900,
    discountPercentage: 9,
    image: 'https://images.unsplash.com/photo-1622979135225-d2ba269cf1ac?q=80&w=1000&auto=format&fit=crop',
    stockAvailability: true,
    rating: 4.7,
    reviewsCount: 198,
    specifications: {
      Display: 'Infinite Display (2064x2208 pixels per eye) 120Hz',
      Chipset: 'Snapdragon XR2 Gen 2 (Double GPU performance)',
      RAM: '8GB Unified Memory',
      'Mixed Reality': 'Dual 18 PPD Color Passthrough cameras',
      Controllers: 'Touch Plus controllers with TruTouch Haptics',
      Audio: '3D Spatial Audio built-in speakers'
    },
    reviews: [],
    qnas: []
  },
  {
    id: 'acc-stream-deck',
    name: 'Elgato Stream Deck MK.2 Content Controller',
    category: 'Accessories',
    brand: 'Elgato',
    price: 13900,
    originalPrice: 15500,
    lowestPrice: 12900,
    discountPercentage: 10,
    image: 'https://m.media-amazon.com/images/I/61D9G9Y1hHL._AC_SL1500_.jpg',
    stockAvailability: true,
    rating: 4.8,
    reviewsCount: 220,
    specifications: {
      Type: 'Programmable Macro Keys Console',
      Keys: '15 customizable LCD keys',
      Interface: 'USB 2.0 with detachable faceplate stand',
      Integration: 'OBS, Twitch, Spotify, Discord, Philips Hue'
    },
    reviews: [],
    qnas: []
  },
  {
    id: 'acc-mx4-paste',
    name: 'Arctic MX-4 Thermal Paste (4g)',
    category: 'Accessories',
    brand: 'Arctic',
    price: 499,
    originalPrice: 750,
    lowestPrice: 450,
    discountPercentage: 33,
    image: 'https://m.media-amazon.com/images/I/51Vp8G-yHGL._AC_SL1500_.jpg',
    stockAvailability: true,
    rating: 4.9,
    reviewsCount: 4205,
    specifications: {
      Type: 'Thermal Interface Compound',
      Weight: '4g',
      Conductivity: '8.5 W/(m·K)',
      Viscosity: '870 poise',
      Durability: 'Up to 8 years on CPU/GPU'
    },
    reviews: [],
    qnas: []
  },

  // --- GAMING CONSOLES ---
  {
    id: 'con-ps5-pro',
    name: 'Sony PlayStation 5 Pro Console',
    category: 'Consoles',
    brand: 'Sony',
    price: 69900,
    originalPrice: 74900,
    lowestPrice: 68900,
    discountPercentage: 6,
    image: 'https://m.media-amazon.com/images/I/619B1q6p4WL._AC_SL1500_.jpg',
    stockAvailability: true,
    rating: 4.8,
    reviewsCount: 145,
    specifications: {
      Processor: 'Custom 8-core AMD Zen 2 CPU at 3.5GHz',
      Graphics: '16.7 TFLOPs AMD RDNA Graphic Engine',
      VRAM: '16GB GDDR6 Unified Memory + 2GB DDR4',
      Storage: '2 TB Custom High-Speed SSD',
      'Video Output': 'Support of 4K 120Hz TVs, 8K TVs, VRR',
      Audio: '"Tempest" 3D AudioTech',
      Networking: 'Wi-Fi 7, Bluetooth 5.1'
    },
    reviews: [
      { id: 'con-r1', user: 'ProGamerX', rating: 5, comment: 'PSSR upscaling is black magic. Games look incredibly sharp at 60 FPS now compared to base PS5!', date: '2026-05-24' }
    ],
    qnas: [
      { id: 'con-q1', question: 'Does it include a disc drive?', answer: 'The PS5 Pro is a digital-only console out of the box, but you can purchase the official attachable Disc Drive separately.' }
    ]
  },
  {
    id: 'con-xbox-seriesx',
    name: 'Microsoft Xbox Series X Console (1TB)',
    category: 'Consoles',
    brand: 'Microsoft',
    price: 49999,
    originalPrice: 55999,
    lowestPrice: 46900,
    discountPercentage: 10,
    image: 'https://images.unsplash.com/photo-1621259182978-fbf93132d53d?q=80&w=1000&auto=format&fit=crop',
    stockAvailability: true,
    rating: 4.7,
    reviewsCount: 388,
    specifications: {
      Processor: '8-Core AMD Zen 2 CPU @ 3.8 GHz',
      Graphics: '12 TFLOPs AMD RDNA 2 GPU',
      VRAM: '16GB GDDR6 Memory',
      Storage: '1 TB Custom NVMe SSD',
      'Optical Drive': '4K UHD Blu-Ray Drive',
      'Target Resolution': 'True 4K Gaming up to 120 FPS',
      Audio: 'Dolby Atmos & DTS:X'
    },
    reviews: [],
    qnas: []
  },
  {
    id: 'con-switch-oled',
    name: 'Nintendo Switch OLED Model - Neon',
    category: 'Consoles',
    brand: 'Nintendo',
    price: 28900,
    originalPrice: 32000,
    lowestPrice: 26500,
    discountPercentage: 9,
    image: 'https://images.unsplash.com/photo-1578303512597-81e6cc155b3e?q=80&w=1000&auto=format&fit=crop',
    stockAvailability: true,
    rating: 4.9,
    reviewsCount: 520,
    specifications: {
      Screen: '7-inch OLED multi-touch capacitive screen',
      Resolution: '720p (Handheld) / 1080p (Docked via HDMI)',
      Storage: '64 GB Internal (Expandable up to 2TB via MicroSD)',
      Battery: 'Approx. 4.5 to 9 hours depending on game',
      Connectivity: 'Wi-Fi, Bluetooth 4.1, Wired LAN port in dock',
      Controllers: 'Detachable Joy-Con with HD Rumble'
    },
    reviews: [],
    qnas: []
  },
  {
    id: 'con-steam-deck',
    name: 'Steam Deck OLED Handheld 1TB',
    category: 'Consoles',
    brand: 'Valve',
    price: 58500,
    originalPrice: 65000,
    lowestPrice: 56900,
    discountPercentage: 10,
    image: 'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?q=80&w=1000&auto=format&fit=crop',
    stockAvailability: true,
    rating: 4.9,
    reviewsCount: 295,
    specifications: {
      Screen: '7.4-inch HDR OLED 90Hz Display',
      Processor: '6nm AMD APU (4-core Zen 2, 8 RDNA 2 CUs)',
      VRAM: '16GB LPDDR5 RAM',
      Storage: '1 TB NVMe SSD',
      Battery: '50Whr battery (3 to 12 hours of gameplay)',
      Weight: '640 grams',
      OS: 'SteamOS 3.0 (Arch Linux based)'
    },
    reviews: [
      { id: 'con-r2', user: 'SteamLover', rating: 5, comment: 'The OLED screen is gorgeous! Infinite contrast, 90Hz feels silky smooth, and the battery life is almost doubled.', date: '2026-06-05' }
    ],
    qnas: []
  },

  // --- ROUTERS ---
  {
    id: 'router-rog-rapture',
    name: 'ASUS ROG Rapture GT6 WiFi 6 Mesh Router',
    category: 'Routers',
    brand: 'ASUS',
    price: 32900,
    originalPrice: 38000,
    lowestPrice: 31000,
    discountPercentage: 13,
    image: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80',
    stockAvailability: true,
    rating: 4.6,
    reviewsCount: 74,
    specifications: {
      Standard: 'WiFi 6 (802.11ax) Tri-Band',
      Speed: 'AX10000 (Up to 10000 Mbps)',
      Coverage: 'Up to 5,800 sq. ft. (2-pack system)',
      Ports: '2.5G WAN Port, 3x Gigabit LAN Ports',
      Security: 'AiProtection Pro powered by Trend Micro',
      Aesthetic: 'ROG Aura RGB Aura lighting'
    },
    reviews: [],
    qnas: []
  },

  // --- PRINTERS ---
  {
    id: 'printer-epson-l3210',
    name: 'Epson EcoTank L3210 InkTank All-in-One Printer',
    category: 'Printers',
    brand: 'Epson',
    price: 13499,
    originalPrice: 15999,
    lowestPrice: 12900,
    discountPercentage: 15,
    image: 'https://images.unsplash.com/photo-1612815154858-60aa4c59eaa6?auto=format&fit=crop&w=800&q=80',
    stockAvailability: true,
    rating: 4.5,
    reviewsCount: 184,
    specifications: {
      'Print Technology': 'Inkjet (Ink Tank)',
      'Functions': 'Print, Scan, Copy',
      'Print Speed': 'Up to 33 ppm (Black), 15 ppm (Color)',
      'Resolution': '5760 x 1440 dpi',
      'Connectivity': 'USB 2.0 High Speed',
      'Page Yield': 'Up to 4,500 pages (Black), 7,500 pages (Color)'
    },
    reviews: [
      { id: 'pr-r1', user: 'OfficePro', rating: 5, comment: 'Extremely cost-effective ink cost. Sharp black text and vivid colors.', date: '2026-06-10' }
    ],
    qnas: [
      { id: 'pr-q1', question: 'Does this printer support WiFi?', answer: 'No, this specific model (L3210) is USB only. For WiFi, consider the L3250 model.' }
    ]
  },
  {
    id: 'printer-hp-laserjet',
    name: 'HP LaserJet Pro MFP M126nw Wireless Printer',
    category: 'Printers',
    brand: 'HP',
    price: 18499,
    originalPrice: 21000,
    lowestPrice: 17800,
    discountPercentage: 11,
    image: 'https://images.unsplash.com/photo-1585776245991-cf89dd7fc73a?auto=format&fit=crop&w=800&q=80',
    stockAvailability: true,
    rating: 4.6,
    reviewsCount: 142,
    specifications: {
      'Print Technology': 'Laser (Monochrome)',
      'Functions': 'Print, Scan, Copy',
      'Print Speed': 'Up to 20 ppm',
      'Resolution': '1200 x 1200 dpi',
      'Connectivity': 'WiFi, Ethernet, USB 2.0',
      'Mobile Printing': 'Apple AirPrint, HP ePrint'
    },
    reviews: [],
    qnas: []
  },

  // --- COMBOS ---
  {
    id: 'combo-lithos-ultimate',
    name: 'Lithos Hyperion Ultimate Full PC Combo',
    category: 'Combos',
    brand: 'Lithos',
    price: 245000,
    originalPrice: 285000,
    lowestPrice: 238000,
    discountPercentage: 14,
    image: 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=800&q=80',
    stockAvailability: true,
    rating: 4.9,
    reviewsCount: 63,
    specifications: {
      'Processor': 'Intel Core i9-14900K Core Module',
      'Graphics Card': 'NVIDIA RTX 4080 Super 16GB VRAM',
      'RAM': '64GB DDR5 6000MHz RGB',
      'Storage': '2TB NVMe Gen4 Extreme SSD',
      'Cabinet & Power': 'Lian Li O11 Dynamic + 1000W 80+ Gold PSU',
      'Peripherals': '2x 27" QHD 180Hz IPS Monitors, Mech KB, Gaming Mouse, RGB Mat'
    },
    reviews: [
      { id: 'cb-r1', user: 'ViperBuilds', rating: 5, comment: 'This is the absolute dream. Runs everything at Max Settings 1440p and looks breathtaking.', date: '2026-06-20' }
    ],
    qnas: [
      { id: 'cb-q1', question: 'Does this combo come pre-assembled?', answer: 'Yes! All Lithos combos are professional-grade pre-assembled, stress-tested for 48 hours, and ship in wood-reinforced crates.' }
    ]
  },
  {
    id: 'combo-creator-bundle',
    name: 'MSI Content Creator Dual Monitor Full Bundle',
    category: 'Combos',
    brand: 'MSI',
    price: 155000,
    originalPrice: 175000,
    lowestPrice: 150000,
    discountPercentage: 11,
    image: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=800&q=80',
    stockAvailability: true,
    rating: 4.8,
    reviewsCount: 41,
    specifications: {
      'Processor': 'AMD Ryzen 9 7900X (12 Cores / 24 Threads)',
      'Graphics Card': 'NVIDIA RTX 4070 Super 12GB VRAM',
      'RAM': '32GB DDR5 Dual Channel',
      'Storage': '2TB High Speed PCIe SSD',
      'Peripherals': '2x MSI 27" 4K Creator Color-Calibrated Displays, Designer Keycaps KB'
    },
    reviews: [],
    qnas: []
  }
];
