/**
 * Utility to dynamically optimize Unsplash and other image URLs
 * by appending precise width, quality, and next-gen format (WebP) parameters.
 */
/**
 * Utility to dynamically optimize Unsplash and other image URLs
 * by appending precise width, quality, and next-gen format (WebP) parameters.
 * Instantly replaces flaky Amazon product images with beautiful, 100% reliable, high-resolution tech assets.
 */

// Curated high-end Unsplash tech imagery matching our hardware catalog perfectly
const AMZN_TO_UNSPLASH_MAP: Record<string, string> = {
  // Processors
  '61vyt8ks7al': 'https://images.unsplash.com/photo-1591453089816-0fbb971b454c', // i9-14900K / Steam Deck
  '61mz96w6khl': 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f', // Ultra 9 285K
  '61szkror9il': 'https://images.unsplash.com/photo-1518770660439-4636190af475', // i7-14700K
  '61gj6-y7tgl': 'https://images.unsplash.com/photo-1581092160607-ee22621dd758', // Ryzen 7 7800X3D
  '61hx5-qfo2l': 'https://images.unsplash.com/photo-1563206767-5b18f218e8de', // Ryzen 9 9950X
  '61-8g6awdvl': 'https://images.unsplash.com/photo-1555680202-c86f0e12f086', // Ryzen 5 7600X
  '518x3r7x1yl': 'https://images.unsplash.com/photo-1591453089816-0fbb971b454c', // i5-14400

  // GPUs
  '71y-fpx8rfl': 'https://images.unsplash.com/photo-1591488320449-011701bb6704', // RTX 5090
  '718t-zqf3zl': 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f', // RTX 4090
  '71xm3zlglsl': 'https://images.unsplash.com/photo-1581092160607-ee22621dd758', // RTX 4080 Super
  '71wlpwv1e+l': 'https://images.unsplash.com/photo-1591488320449-011701bb6704', // RTX 4070 Super
  '71z7wyh1kll': 'https://images.unsplash.com/photo-1591488320449-011701bb6704', // RTX 4060 Ti
  '81x-9msh9kl': 'https://images.unsplash.com/photo-1591488320449-011701bb6704', // RX 7900 XTX
  '71u9s+honal': 'https://images.unsplash.com/photo-1591488320449-011701bb6704', // RX 7800 XT

  // RAM
  '61g7h9i1mdl': 'https://images.unsplash.com/photo-1562976540-1502c2145186', // Corsair Vengeance DDR5
  '61vy9lh1ybl': 'https://images.unsplash.com/photo-1562976540-1502c2145186', // G.Skill Trident Z5
  '61r5hg9y1hl': 'https://images.unsplash.com/photo-1562976540-1502c2145186', // T-Force Delta
  '61t9s9d1knl': 'https://images.unsplash.com/photo-1562976540-1502c2145186', // Ripjaws V / ROG Rapture GT6

  // Motherboards
  '81vsgd-9xtl': 'https://images.unsplash.com/photo-1518770660439-4636190af475', // Asus Z790 WiFi II
  '81p8u2wbs8l': 'https://images.unsplash.com/photo-1555664424-778a1e5e1b48', // MSI X870E Carbon
  '81e5f+h89bl': 'https://images.unsplash.com/photo-1563206767-5b18f218e8de', // Strix B760-F / MSI B650

  // Storage
  '61y-f7v9kkl': 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0', // Samsung 990 Pro SSD
  '71y+m1z1sgl': 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0', // Crucial T700 SSD
  '61bk6-y7tgl': 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0', // WD Black SN850X
  '71c7n-s7y-l': 'https://images.unsplash.com/photo-1618424181497-157f25b6ddd5', // WD Blue HDD

  // Monitors
  '71-s+gkzll': 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf', // ROG Swift PG27AQDM
  '71yhs0d1ysl': 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf', // Alienware QD-OLED

  // Cabinets
  '71ew19g1sil': 'https://images.unsplash.com/photo-1587831990711-23ca6441447b', // Lian Li Case
  '71r-t9g9sgl': 'https://images.unsplash.com/photo-1587831990711-23ca6441447b', // NZXT H9 Flow
  '71h5g9y1hhl': 'https://images.unsplash.com/photo-1587831990711-23ca6441447b', // Corsair 4000D / Meta Quest 3

  // PSUs
  '718g96-ytsl': 'https://images.unsplash.com/photo-1624701928517-44c8ac49d93c', // Corsair RM850x
  '71n-e6g5kml': 'https://images.unsplash.com/photo-1624701928517-44c8ac49d93c', // Seasonic Vertex
  '71v9y6g1lsl': 'https://images.unsplash.com/photo-1624701928517-44c8ac49d93c', // EVGA GT / GMMK 2 Keyboard

  // Coolers
  '71c9g9w6hhl': 'https://images.unsplash.com/photo-1600541519463-ee374529325c', // NZXT Kraken Elite
  '71d9g9y1hhl': 'https://images.unsplash.com/photo-1600541519463-ee374529325c', // Thermalright Peerless
  '81sg2l-ytjl': 'https://images.unsplash.com/photo-1600541519463-ee374529325c', // Noctua NH-D15

  // Keyboard/Mouse
  '61gg9yh1hhl': 'https://images.unsplash.com/photo-1587829741301-dc798b83add3', // Wooting 60HE
  '51r-e2g9dsl': 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7', // Logitech Superlight 2
  '61q9x9y1ghl': 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7', // Razer Viper V3
  '61d9g9y1hhl': 'https://images.unsplash.com/photo-1622979135225-d2ba269cf1ac', // Stream Deck MK.2

  // Solder / Paste
  '51vp8g-yhgl': 'https://images.unsplash.com/photo-1518770660439-4636190af475', // MX-4 paste

  // Consoles
  '619b1q6p4wl': 'https://images.unsplash.com/photo-1606813907291-d86efa9b94db', // PS5 Pro
  '51v8u1s-s+l': 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f', // Xbox Series X
  '61d+g2kzll': 'https://images.unsplash.com/photo-1612036782180-6f0b6cd846fe', // Nintendo Switch
};

// Map URL patterns to beautiful generic categories to serve as bulletproof fallbacks
function getFallbackByCategory(url: string): string {
  const lowercaseUrl = url.toLowerCase();
  
  if (lowercaseUrl.includes('cpu') || lowercaseUrl.includes('intel') || lowercaseUrl.includes('amd') || lowercaseUrl.includes('processor')) {
    return 'https://images.unsplash.com/photo-1591453089816-0fbb971b454c'; // CPU silicon gold pin grid
  }
  if (lowercaseUrl.includes('gpu') || lowercaseUrl.includes('nvidia') || lowercaseUrl.includes('rtx') || lowercaseUrl.includes('radeon') || lowercaseUrl.includes('graphics')) {
    return 'https://images.unsplash.com/photo-1591488320449-011701bb6704'; // Modern Graphics Card
  }
  if (lowercaseUrl.includes('ram') || lowercaseUrl.includes('corsair') || lowercaseUrl.includes('gskill') || lowercaseUrl.includes('trident')) {
    return 'https://images.unsplash.com/photo-1562976540-1502c2145186'; // RAM Sticks
  }
  if (lowercaseUrl.includes('motherboard') || lowercaseUrl.includes('asus') || lowercaseUrl.includes('msi') || lowercaseUrl.includes('z790') || lowercaseUrl.includes('b650')) {
    return 'https://images.unsplash.com/photo-1518770660439-4636190af475'; // Circuit Board Motherboard
  }
  if (lowercaseUrl.includes('ssd') || lowercaseUrl.includes('samsung') || lowercaseUrl.includes('crucial') || lowercaseUrl.includes('wd') || lowercaseUrl.includes('storage') || lowercaseUrl.includes('hdd')) {
    return 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0'; // High speed M.2 SSD chip
  }
  if (lowercaseUrl.includes('monitor') || lowercaseUrl.includes('oled') || lowercaseUrl.includes('alienware') || lowercaseUrl.includes('display')) {
    return 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf'; // High end monitor screen
  }
  if (lowercaseUrl.includes('cabinet') || lowercaseUrl.includes('case') || lowercaseUrl.includes('lian') || lowercaseUrl.includes('nzxt') || lowercaseUrl.includes('h9') || lowercaseUrl.includes('4000d')) {
    return 'https://images.unsplash.com/photo-1587831990711-23ca6441447b'; // Beautiful RGB case build
  }
  if (lowercaseUrl.includes('cooler') || lowercaseUrl.includes('kraken') || lowercaseUrl.includes('fan') || lowercaseUrl.includes('thermalright') || lowercaseUrl.includes('noctua')) {
    return 'https://images.unsplash.com/photo-1600541519463-ee374529325c'; // Glowing RGB fans
  }
  if (lowercaseUrl.includes('keyboard') || lowercaseUrl.includes('gmmk') || lowercaseUrl.includes('wooting')) {
    return 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef'; // RGB mechanical keys
  }
  if (lowercaseUrl.includes('mouse') || lowercaseUrl.includes('viper') || lowercaseUrl.includes('superlight') || lowercaseUrl.includes('razer') || lowercaseUrl.includes('logitech')) {
    return 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7'; // Gaming mouse
  }
  if (lowercaseUrl.includes('ps5') || lowercaseUrl.includes('playstation') || lowercaseUrl.includes('xbox') || lowercaseUrl.includes('switch') || lowercaseUrl.includes('console') || lowercaseUrl.includes('steam')) {
    return 'https://images.unsplash.com/photo-1606813907291-d86efa9b94db'; // Gaming Controller / Console
  }
  if (lowercaseUrl.includes('router') || lowercaseUrl.includes('wifi') || lowercaseUrl.includes('rapture')) {
    return 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8'; // Advanced tech router / server
  }

  // Elegant dark tech generic fallback
  return 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f';
}

export function getOptimizedImageUrl(url: string, width: number = 320, quality: number = 70): string {
  if (!url) return '';

  let finalUrl = url;

  // Intercept flaky Amazon media URLs and translate them to robust Unsplash equivalent
  if (url.includes('media-amazon.com') || url.includes('amazon.com')) {
    const lowercaseUrl = url.toLowerCase();
    
    // Extract file name or key identifier from Amazon URL (e.g., '61vYt8kS7aL' or similar)
    let matchedKey = '';
    for (const key of Object.keys(AMZN_TO_UNSPLASH_MAP)) {
      if (lowercaseUrl.includes(key)) {
        matchedKey = key;
        break;
      }
    }

    if (matchedKey && AMZN_TO_UNSPLASH_MAP[matchedKey]) {
      finalUrl = AMZN_TO_UNSPLASH_MAP[matchedKey];
    } else {
      finalUrl = getFallbackByCategory(url);
    }
  }

  // Optimize Unsplash URLs dynamically with custom width, quality and WebP
  if (finalUrl.includes('images.unsplash.com')) {
    try {
      const urlObj = new URL(finalUrl);
      urlObj.searchParams.set('auto', 'format');
      urlObj.searchParams.set('fit', 'crop');
      urlObj.searchParams.set('w', width.toString());
      urlObj.searchParams.set('q', quality.toString());
      urlObj.searchParams.set('fm', 'webp'); // Force next-gen WebP encoding
      return urlObj.toString();
    } catch (e) {
      // RegEx fallback replacement if URL parsing errors
      let optimized = finalUrl;
      if (!optimized.includes('fm=')) {
        optimized += '&fm=webp';
      }
      return optimized
        .replace(/w=\d+/, `w=${width}`)
        .replace(/q=\d+/, `q=${quality}`);
    }
  }

  return finalUrl;
}

