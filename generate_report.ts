import { jsPDF } from 'jspdf';
import * as fs from 'fs';
import * as path from 'path';
import { products } from './src/data/products';

function generatePDFReport() {
  console.log('Initiating Lithos Core PDF report generation compiler...');

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  let pageNumber = 1;

  // Helper for drawing standard header and footer on subsequent pages
  const drawHeaderFooter = (title: string) => {
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    
    // Header
    doc.text('LITHOS CORPORATION — MASTER CATALOG & SPECIFICATION REPORT', 15, 12);
    doc.text(title.toUpperCase(), pageWidth - 15 - doc.getTextWidth(title), 12);
    doc.setDrawColor(230, 230, 230);
    doc.setLineWidth(0.2);
    doc.line(15, 14, pageWidth - 15, 14);

    // Footer
    doc.line(15, pageHeight - 15, pageWidth - 15, pageHeight - 15);
    doc.text('CONFIDENTIAL / FOR INTERNAL USE ONLY', 15, pageHeight - 10);
    doc.text(`Page ${pageNumber}`, pageWidth - 15 - doc.getTextWidth(`Page ${pageNumber}`), pageHeight - 10);
  };

  // --- PAGE 1: COVER PAGE (Premium Editorial Theme) ---
  // Background
  doc.setFillColor(15, 15, 18);
  doc.rect(0, 0, pageWidth, pageHeight, 'F');

  // Geometric red accents
  doc.setDrawColor(255, 7, 58);
  doc.setLineWidth(1.5);
  doc.line(25, 45, 110, 45);
  doc.line(25, 45, 25, 130);

  // Logo Wordmark
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(36);
  doc.setTextColor(255, 255, 255);
  doc.text('LITHOS', 30, 75);

  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(14);
  doc.setTextColor(160, 160, 160);
  doc.text('CORE INTELLIGENCE SYSTEMS', 30, 84);

  // Divider
  doc.setDrawColor(255, 7, 58);
  doc.setLineWidth(2);
  doc.line(30, 92, 90, 92);

  // Document Title
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(24);
  doc.setTextColor(255, 255, 255);
  doc.text('Detailed Website Information\n& Master Catalog Report', 30, 120);

  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(180, 180, 180);
  const description = [
    'A multi-disciplinary compilation of Lithos Core operations, spanning silica mining,',
    'high-purity silicon fabrication, client e-commerce infrastructure, gaming systems,',
    'and live hardware specifications. Integrated with real-time budget compatibility models.'
  ];
  doc.text(description.join('\n'), 30, 145);

  // Technical Metadata box
  doc.setFillColor(25, 25, 30);
  doc.rect(30, 180, pageWidth - 60, 50, 'F');
  doc.setDrawColor(45, 45, 50);
  doc.setLineWidth(0.5);
  doc.rect(30, 180, pageWidth - 60, 50, 'S');

  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(255, 7, 58);
  doc.text('REPORT METADATA & COMPILATION ARTIFACTS', 35, 190);

  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(200, 200, 200);
  doc.text(`System Version: Lithos Intelligence v4.0.5`, 35, 199);
  doc.text(`Generated On: ${new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}`, 35, 205);
  doc.text(`Local Server Context: Asia-Pacific Cloud Container Node`, 35, 211);
  doc.text(`Access Security Cleared for: yashrajdesai044@gmail.com`, 35, 217);

  // Accent footer
  doc.setFontSize(8);
  doc.setTextColor(110, 110, 110);
  doc.text('© 2026 LITHOS CORPORATION. ALL RIGHTS RESERVED WORLDWIDE.', 30, pageHeight - 20);

  // --- PAGE 2: GENESIS & GEOLOGY ---
  pageNumber++;
  doc.addPage();
  doc.setTextColor(20, 20, 22);
  drawHeaderFooter('Section 1: Genesis & Geology');

  let y = 30;
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('1. EARTH GEOLOGY & GENESIS', 15, y);
  y += 10;

  // Intro paragraph
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(60, 60, 60);
  const geoIntro = [
    'Lithos takes its name from the ancient Greek word for stone. Our operational paradigm begins deep within',
    'the crust of the Earth. We study specific quartz formations, silica mines, and tectonic pressures that',
    'culminate in high-density crystal structures.',
    '',
    'Our mission is to track silicon from its organic lithic roots to the highly structured, ultra-conductive microchips',
    'powering the worlds greatest computer systems.'
  ];
  doc.text(geoIntro.join('\n'), 15, y);
  y += 40;

  // Feature cards
  const geoFeatures = [
    { title: 'Quartz Crystal Exploration', desc: 'Sourcing raw silicon dioxide (SiO2) of up to 99.999% purity from high-yield geological beds globally.' },
    { title: 'Chemical Silicon Ingot Smelting', desc: 'Smelting raw quartzite in specialized arc furnaces at 1900°C to fabricate pure metallurgical silicon.' },
    { title: 'Czochralski Monocrystalline Wafers', desc: 'Pulling pure monocrystalline silicon crystals to form perfect electronic cylinders for precise micro-lithography.' }
  ];

  for (const feat of geoFeatures) {
    doc.setFillColor(248, 249, 250);
    doc.rect(15, y, pageWidth - 30, 22, 'F');
    doc.setDrawColor(235, 236, 238);
    doc.rect(15, y, pageWidth - 30, 22, 'S');

    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(255, 7, 58);
    doc.text(feat.title.toUpperCase(), 20, y + 7);

    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(80, 80, 80);
    doc.text(feat.desc, 20, y + 14);
    
    y += 28;
  }

  // Visual summary quote box
  doc.setFillColor(254, 242, 242);
  doc.rect(15, y + 5, pageWidth - 30, 20, 'F');
  doc.setDrawColor(254, 202, 202);
  doc.setLineWidth(0.5);
  doc.rect(15, y + 5, pageWidth - 30, 20, 'S');

  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(185, 28, 28);
  doc.text('CORPORATE GENESIS DIRECTIVE', 20, y + 12);
  doc.setFont('Helvetica', 'italic');
  doc.setFontSize(9);
  doc.setTextColor(153, 27, 27);
  doc.text('"From deep planetary stone to cutting-edge cognitive models. Lithos bridges the lithosphere and the artificial."', 20, y + 18);

  // --- PAGE 3: SILICON STORE CATALOG ---
  pageNumber++;
  doc.addPage();
  drawHeaderFooter('Section 2: Silicon E-Commerce Store');

  y = 30;
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(20, 20, 22);
  doc.text('2. SILICON CATALOG INVENTORY', 15, y);
  y += 10;

  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(80, 80, 80);
  doc.text('Our silicon hardware repository lists verified, top-tier computational units. All prices are dynamically updated.', 15, y);
  y += 10;

  // Draw Table Header
  doc.setFillColor(30, 30, 35);
  doc.rect(15, y, pageWidth - 30, 8, 'F');
  
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(255, 255, 255);
  doc.text('PRODUCT NAME', 18, y + 5.5);
  doc.text('CATEGORY', 105, y + 5.5);
  doc.text('BRAND', 145, y + 5.5);
  doc.text('PRICE (INR)', 170, y + 5.5);

  y += 8;

  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(60, 60, 60);

  let count = 0;
  // Let's print a clean, high-quality subset of the store inventory to keep the PDF structured and legible
  const displaySubset = products.slice(0, 28);

  for (const prod of displaySubset) {
    if (y > 255) {
      pageNumber++;
      doc.addPage();
      drawHeaderFooter('Section 2: Silicon E-Commerce Store (Contd.)');
      y = 25;
      
      // Re-draw table header
      doc.setFillColor(30, 30, 35);
      doc.rect(15, y, pageWidth - 30, 8, 'F');
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(255, 255, 255);
      doc.text('PRODUCT NAME', 18, y + 5.5);
      doc.text('CATEGORY', 105, y + 5.5);
      doc.text('BRAND', 145, y + 5.5);
      doc.text('PRICE (INR)', 170, y + 5.5);
      y += 8;
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(60, 60, 60);
    }

    // Alternate row backgrounds
    if (count % 2 === 1) {
      doc.setFillColor(248, 249, 250);
      doc.rect(15, y, pageWidth - 30, 7.5, 'F');
    }
    doc.setDrawColor(240, 240, 240);
    doc.line(15, y + 7.5, pageWidth - 15, y + 7.5);

    doc.setFont('Helvetica', 'bold');
    doc.setTextColor(20, 20, 22);
    const displayName = prod.name.length > 50 ? prod.name.substring(0, 47) + '...' : prod.name;
    doc.text(displayName, 18, y + 5);

    doc.setFont('Helvetica', 'normal');
    doc.setTextColor(80, 80, 80);
    doc.text(prod.category, 105, y + 5);
    doc.text(prod.brand, 145, y + 5);
    
    doc.setFont('Helvetica', 'bold');
    doc.setTextColor(255, 7, 58);
    doc.text(`Rs. ${prod.price.toLocaleString('en-IN')}`, 170, y + 5);

    y += 7.5;
    count++;
  }

  // --- PAGE 4: NOVAPLAY GAMING ECOSYSTEM ---
  pageNumber++;
  doc.addPage();
  drawHeaderFooter('Section 3: NovaPlay Gaming Ecosystem');

  y = 30;
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(20, 20, 22);
  doc.text('3. NOVAPLAY ENTERTAINMENT & RUNTIMES', 15, y);
  y += 10;

  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(80, 80, 80);
  doc.text('NovaPlay serves as our high-performance interactive entertainment sandbox, featuring blockbuster catalogs.', 15, y);
  y += 15;

  const liveGames = [
    { title: "Baldur's Gate 3", platform: "Steam", price: "Rs. 2,999", specs: "i7-9700K / 16GB RAM / RTX 2060" },
    { title: "Cyberpunk 2077", platform: "Steam", price: "Rs. 3,499", specs: "i7-6700K / 12GB RAM / GTX 1060" },
    { title: "Black Myth: Wukong", platform: "Steam", price: "Rs. 3,599", specs: "i7-9700K / 16GB RAM / RTX 2060" },
    { title: "Red Dead Redemption 2", platform: "Steam", price: "Rs. 3,299", specs: "i7-4770K / 12GB RAM / GTX 1060" },
    { title: "Deadlock", platform: "Steam", price: "FREE-TO-PLAY", specs: "i5-4590 / 8GB RAM / GTX 960" }
  ];

  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(255, 7, 58);
  doc.text('ACTIVE ECOSYSTEM CATALOG', 15, y);
  y += 7;

  for (const game of liveGames) {
    doc.setFillColor(250, 250, 252);
    doc.rect(15, y, pageWidth - 30, 16, 'F');
    doc.setDrawColor(230, 230, 235);
    doc.rect(15, y, pageWidth - 30, 16, 'S');

    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(20, 20, 22);
    doc.text(game.title, 20, y + 6);

    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(110, 110, 110);
    doc.text(`Platform: ${game.platform}   |   Min Specs: ${game.specs}`, 20, y + 11);

    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(255, 7, 58);
    doc.text(game.price, pageWidth - 20 - doc.getTextWidth(game.price), y + 9.5);

    y += 20;
  }

  y += 5;
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(255, 7, 58);
  doc.text('UPCOMING PRE-ORDER EDITIONS', 15, y);
  y += 7;

  const preOrders = [
    { title: "Grand Theft Auto VI", edition: "Vice City Vault Collector Edition", date: "Fall 2025", price: "$249.99" },
    { title: "The Witcher 4: Polaris", edition: "Standard Pre-Order", date: "Early 2026", price: "$69.99" }
  ];

  for (const po of preOrders) {
    doc.setFillColor(240, 240, 245);
    doc.rect(15, y, pageWidth - 30, 14, 'F');
    doc.setDrawColor(220, 220, 225);
    doc.rect(15, y, pageWidth - 30, 14, 'S');

    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(20, 20, 22);
    doc.text(`${po.title} (${po.edition})`, 20, y + 5.5);

    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(110, 110, 110);
    doc.text(`Expected Release: ${po.date}`, 20, y + 10.5);

    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(20, 20, 22);
    doc.text(po.price, pageWidth - 20 - doc.getTextWidth(po.price), y + 8.5);

    y += 18;
  }

  // --- PAGE 5: AI COMPATIBILITY RULES & SPECS ---
  pageNumber++;
  doc.addPage();
  drawHeaderFooter('Section 4: Technical Specifications & AI');

  y = 30;
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(20, 20, 22);
  doc.text('4. INTELLIGENCE DECOUPLED SYSTEMS', 15, y);
  y += 10;

  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(80, 80, 80);
  doc.text('Lithos is deeply integrated with next-generation AI model builders and smart interfaces.', 15, y);
  y += 15;

  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(255, 7, 58);
  doc.text('COMPATIBILITY CRITERIA & RULES ENGINE', 15, y);
  y += 8;

  const rules = [
    { title: "Power Supply Thresholds", text: "Total CPU Max Power + GPU Power must remain under 80% of rated PSU wattage for electrical safety." },
    { title: "DDR5 Memory Pairings", text: "Arrow Lake processors demand DDR5-only Motherboard lanes. Hybrid sockets are strictly prohibited." },
    { title: "Heatsink / Thermal Junction Tolerances", text: "Processors running at >200W boost demand multi-phase liquid cooling elements to prevent thermal throttling." },
    { title: "Physical Clearances", text: "NVIDIA RTX 4090 GPUs require cabinets with a minimum 340mm horizontal expansion gap to avoid structural damage." }
  ];

  for (const r of rules) {
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(20, 20, 22);
    doc.text(`• ${r.title}`, 15, y);
    y += 4.5;

    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(100, 100, 100);
    doc.text(r.text, 18, y);
    y += 9;
  }

  // Contact info block
  y += 10;
  doc.setFillColor(245, 245, 247);
  doc.rect(15, y, pageWidth - 30, 42, 'F');
  doc.setDrawColor(220, 220, 225);
  doc.rect(15, y, pageWidth - 30, 42, 'S');

  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(20, 20, 22);
  doc.text('LITHOS HEADQUARTERS & TECHNICAL INQUIRIES', 20, y + 8);

  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(80, 80, 80);
  doc.text('Corporate Address: Bangalore Silicon Corridor, Phase II, Tech Park East', 20, y + 15);
  doc.text('Global Technical Line: +91 (80) 4900-LITHOS', 20, y + 21);
  doc.text('Primary Network Node: https://ais-dev-s545qcoen5pbxzz6djalfj-104445952540.asia-southeast1.run.app', 20, y + 27);
  doc.text('Administrative Contact: yashrajdesai044@gmail.com', 20, y + 33);

  // Compile PDF report buffer and write to the filesystem
  const buffer = Buffer.from(doc.output('arraybuffer'));
  const outputPath = path.join(process.cwd(), 'Lithos_Website_Specification.pdf');
  fs.writeFileSync(outputPath, buffer);
  
  console.log(`Success! PDF compiled and saved to: ${outputPath}`);
}

generatePDFReport();
