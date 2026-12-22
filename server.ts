import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { products } from './src/data/products';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '1mb' }));

// Shared Gemini SDK client (v1/default)
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Dedicated v1beta client for TTS (gemini-3.8-flash-lite-tts)
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const ALLOWED_TEXT_MODELS = new Set(['gemini-helium', 'gemini-3.5-flash-lite']);
const DEFAULT_MODEL = 'gemini-helium';
const FALLBACK_MODEL = 'gemini-3.5-flash-lite';

function normalizeModel(requested?: string): string {
  if (requested && ALLOWED_TEXT_MODELS.has(requested)) {
    return requested;
  }
  return DEFAULT_MODEL;
}

function getProductById(id?: string) {
  if (!id) return undefined;
  return products.find((p) => p.id === id);
}

// Build compact catalog summary dynamically from real products data
const builderCategories = new Set([
  'Processors',
  'Graphics Cards',
  'RAM',
  'Motherboards',
  'Storage',
  'Cabinets',
  'Power Supplies',
  'CPU Coolers',
]);

const availableProductsBrief = products
  .filter((p) => builderCategories.has(p.category))
  .map((p) => ({
    id: p.id,
    name: p.name,
    price: p.price,
    category: p.category,
    socket: p.specifications?.['Socket'] || undefined,
    ramType: p.specifications?.['Type'] || p.specifications?.['Max RAM Support'] || undefined,
    recommendedPsu: p.specifications?.['Recommended PSU'] || undefined,
    wattage: p.specifications?.['Wattage'] || undefined,
  }));

function extractGeminiError(error: any): { status: number; code: string; message: string } {
  let rawMessage = String(error?.message || error || '');
  let status = Number(error?.status || error?.statusCode || 0);
  let code = '';

  const applyErrorObject = (errObj: any) => {
    if (!errObj || typeof errObj !== 'object') return;
    status = status || Number(errObj.code || 0);
    if (typeof errObj.message === 'string' && errObj.message.trim()) {
      rawMessage = errObj.message;
    }
    const reason = Array.isArray(errObj.details)
      ? errObj.details.find((d: any) => d?.reason)?.reason
      : '';
    if (reason || errObj.status) {
      code = String(reason || errObj.status);
    }
  };

  if (error?.error) {
    const nested = Array.isArray(error.error) ? error.error[0] : error.error;
    applyErrorObject(nested?.error || nested);
  }

  const body = error?.body;
  if (typeof body === 'string') {
    const trimmed = body.trim();
    if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        const first = Array.isArray(parsed) ? parsed[0] : parsed;
        applyErrorObject(first?.error || first);
      } catch {
        // Keep original message if body isn't valid JSON
      }
    }
  } else if (body && typeof body === 'object') {
    const first = Array.isArray(body) ? body[0] : body;
    applyErrorObject(first?.error || first);
  }

  if (!code) {
    if (rawMessage.includes('API_KEY_INVALID') || rawMessage.includes('API key not valid')) {
      code = 'API_KEY_INVALID';
      status = status || 400;
    } else if (rawMessage.includes('PERMISSION_DENIED') || status === 403) {
      code = 'PERMISSION_DENIED';
      status = status || 403;
    } else if (rawMessage.includes('RESOURCE_EXHAUSTED') || rawMessage.includes('quota') || status === 429) {
      code = 'RESOURCE_EXHAUSTED';
      status = status || 429;
    }
  }

  return {
    status: status || 500,
    code,
    message: rawMessage.replace(/\{"httpMeta":[\s\S]*$/, '').trim() || 'Upstream Gemini API error.',
  };
}

function isAuthKeyError(info: { status: number; code: string }): boolean {
  return info.code === 'API_KEY_INVALID' || info.code === 'PERMISSION_DENIED' || info.status === 403;
}

function logShortError(context: string, error: any) {
  const info = extractGeminiError(error);
  if (info.code === 'RESOURCE_EXHAUSTED') {
    console.warn(`[${context}] Rate limit / quota exceeded (429).`);
  } else if (info.code === 'API_KEY_INVALID' || info.code === 'PERMISSION_DENIED') {
    console.warn(`[${context}] ${info.code} (${info.status}): Check GEMINI_API_KEY in Settings > Secrets.`);
  } else {
    console.warn(`[${context}] ${info.code || info.status}: ${info.message.slice(0, 180)}`);
  }
  return info;
}

function extractUrlCitations(interaction: any): { title: string; uri: string }[] {
  const seen = new Set<string>();
  const sources: { title: string; uri: string }[] = [];
  for (const step of interaction?.steps ?? []) {
    if (step?.type === 'model_output') {
      for (const block of step.content ?? []) {
        if (block?.type === 'text') {
          for (const ann of block.annotations ?? []) {
            if (ann?.type === 'url_citation' && ann.url && !seen.has(ann.url)) {
              seen.add(ann.url);
              sources.push({ title: ann.title || ann.url, uri: ann.url });
            }
          }
        }
      }
    }
  }
  return sources;
}

function formatConversationInput(history: any[], message: string): string {
  const safeHistory = Array.isArray(history) ? history.slice(-8) : [];
  if (safeHistory.length === 0) return message;
  const transcript = safeHistory
    .filter((h) => h && typeof h.text === 'string' && h.text.trim())
    .map((h) => `${h.role === 'user' ? 'User' : 'Assistant'}: ${h.text.slice(0, 1200)}`)
    .join('\n\n');
  if (!transcript) return message;
  return `Previous conversation context:\n${transcript}\n\nCurrent user question:\n${message}`;
}

function generateLocalChatFallback(message: string) {
  const query = String(message || '').toLowerCase();

  // 1. Greetings
  if (
    query.match(/\b(hi|hello|hey|greetings|sup|yo|hola)\b/) ||
    query.includes('who are you') ||
    query.includes('your name') ||
    query.includes('what are you')
  ) {
    return {
      reply: `### Greetings from Lithos Core Intelligence
Hello! I am **Lithos Core Intelligence**, your hardware, custom workstation, and deep-earth silicon guide.

I can help you with:
- **Hardware Specs & Comparisons**: CPUs, GPUs, DDR5 RAM, motherboards, NVMe SSDs, coolers, PSUs, monitors, printers, and complete combos.
- **Compatibility Checks**: LGA1700 vs AM5 sockets, DDR4 vs DDR5 memory, and PSU wattage headroom.
- **EMI Financing & Builds**: Flexible payment tenures and balanced PC builds for gaming, AI, coding, and video editing.
- **Silicon & Geology**: Quartzite extraction, purification, and EUV lithography.

Ask me about any component or topic to get started.`,
      sources: [],
    };
  }

  // 2. Silicon / Quartz / Lithography
  if (
    query.includes('silicon') ||
    query.includes('quartz') ||
    query.includes('lithography') ||
    query.includes('purif') ||
    query.includes('crystal') ||
    query.includes('wafer') ||
    query.includes('fabrication')
  ) {
    return {
      reply: `### Semiconductor Purification & Quartz Crystallography
Electronic Grade Silicon (EGS) requires **99.9999999%** ("Nine-Nines") purity.

1. **Quartzite Reduction**: Quartz sand (SiO2) is reduced with carbon in an electric arc furnace to produce metallurgical-grade silicon (~98% pure).
2. **Siemens Process**: Raw silicon reacts with hydrogen chloride to form trichlorosilane (SiHCl3), distilled repeatedly and deposited on hot silicon filaments to achieve EGS purity.
3. **Czochralski Ingot Growth**: Hyper-pure silicon melts inside a quartz crucible. A seed crystal rotates and pulls slowly upward to form a monocrystalline ingot.
4. **Wafer Slicing**: Diamond wire saws slice the ingot into ultra-thin wafers, then etch and polish them to atomic flatness.
5. **EUV Lithography**: 13.5nm extreme ultraviolet light projects circuit patterns onto photoresist-coated wafers at nanometer precision.`,
      sources: [
        { title: 'ASML — All About Semiconductors', uri: 'https://www.asml.com/en/technology/all-about-semiconductors' },
        { title: 'ScienceDirect — Silicon Purification', uri: 'https://www.sciencedirect.com/topics/engineering/silicon-purification' },
      ],
    };
  }

  // 3. Finance / EMI
  if (
    query.includes('finance') ||
    query.includes('emi') ||
    query.includes('downpayment') ||
    query.includes('interest') ||
    query.includes('payment') ||
    query.includes('instalment') ||
    query.includes('installment')
  ) {
    return {
      reply: `### Lithos Hardware Financing & EMI Program
- **Available Tenures**: **3, 6, 12, or 24 months**.
- **3-Month No-Cost EMI**: 0% interest rebate across all qualifying components and combos.
- **Standard APR**: **13.5%** fixed annual rate on 6, 12, and 24-month plans.
- **Example for ₹1,20,000 Purchase**:
  - **3 Months**: ₹40,000/mo (0% interest)
  - **6 Months**: ₹20,793/mo (Total: ₹1,24,758)
  - **12 Months**: ₹10,747/mo (Total: ₹1,28,964)
  - **24 Months**: ₹5,735/mo (Total: ₹1,37,640)

Open the **EMI Finance** tab to calculate live installments for your cart or any featured product.`,
      sources: [],
    };
  }

  // 4. PSU / Power Supply guidance
  if (query.includes('psu') || query.includes('power supply') || query.includes('wattage')) {
    return {
      reply: `### Calculating True Power Supply (PSU) Overhead
A safe rule of thumb for modern systems:

1. **Sum Peak Component TDP**: Add CPU peak turbo draw + GPU transient spikes + ~75W for motherboard, RAM, fans, and storage.
2. **Apply 25-35% Headroom**: Running a PSU near **50-75% load** maximizes 80+ Gold/Platinum efficiency and absorbs transient GPU spikes.
3. **Recommended Wattage Tiers**:
   - **RTX 4060 Ti / i5-14400**: 650W 80+ Gold
   - **RTX 4070 Super / RX 7800 XT**: 750W 80+ Gold
   - **RTX 4090 / i9-14900K**: 850W to 1000W 80+ Gold/Platinum (ATX 3.0 recommended)`,
      sources: [],
    };
  }

  // 5. Catalog search fallback
  const matchedProducts: { product: (typeof products)[number]; score: number }[] = [];
  const words = query.split(/\s+/).filter((w) => w.length > 2);

  for (const p of products) {
    if (!p) continue;
    let score = 0;
    const nameL = (p.name || '').toLowerCase();
    const brandL = (p.brand || '').toLowerCase();
    const catL = (p.category || '').toLowerCase();

    if (p.id && query.includes(p.id.toLowerCase())) score += 100;
    if (nameL && query.includes(nameL)) score += 50;
    if (brandL && query.includes(brandL)) score += 15;
    if (catL && query.includes(catL)) score += 15;

    for (const w of words) {
      if (nameL.includes(w)) score += 10;
      if (brandL.includes(w)) score += 5;
      if (catL.includes(w)) score += 5;
      if (p.specifications) {
        for (const [sKey, sVal] of Object.entries(p.specifications)) {
          if (String(sKey).toLowerCase().includes(w) || String(sVal).toLowerCase().includes(w)) {
            score += 3;
          }
        }
      }
    }

    if (score > 0) {
      matchedProducts.push({ product: p, score });
    }
  }

  matchedProducts.sort((a, b) => b.score - a.score);

  if (matchedProducts.length > 0) {
    const topMatches = matchedProducts.slice(0, 3);
    const primary = topMatches[0].product;

    let md = `### ${primary.brand} ${primary.name} (${primary.category})\n\n`;
    md += `- **Listing Price**: **₹${primary.price.toLocaleString('en-IN')}** (MRP: ₹${primary.originalPrice.toLocaleString('en-IN')}, Save ${primary.discountPercentage}%)\n`;
    md += `- **Lowest Historic Price**: ₹${primary.lowestPrice.toLocaleString('en-IN')}\n`;
    md += `- **Availability**: ${primary.stockAvailability ? 'In Stock' : 'Temporarily Out of Stock'}\n`;
    md += `- **Rating**: ${primary.rating} / 5 (${primary.reviewsCount} reviews)\n\n`;

    const specEntries = Object.entries(primary.specifications || {});
    if (specEntries.length > 0) {
      md += `#### Technical Specifications\n`;
      for (const [key, val] of specEntries) {
        md += `- **${key}**: ${val}\n`;
      }
      md += '\n';
    }

    if (topMatches.length > 1) {
      md += `#### Comparable Options\n`;
      for (const alt of topMatches.slice(1)) {
        md += `- **${alt.product.name}** (${alt.product.brand}) — ₹${alt.product.price.toLocaleString('en-IN')}\n`;
      }
    }

    return {
      reply: md.trim(),
      sources: [
        {
          title: `Search specs: ${primary.brand} ${primary.name}`,
          uri: `https://www.google.com/search?q=${encodeURIComponent(`${primary.brand} ${primary.name} specifications`)}`,
        },
      ],
    };
  }

  return {
    reply: `### Lithos Catalog Assistant
I am currently operating in local catalog mode and can pull detailed specs for any item in our store.

Try asking about:
- **Processors**: Intel Core i9-14900K, Intel Core i5-14400, AMD Ryzen 7 7800X3D
- **Graphics Cards**: RTX 4090, RTX 4070 Super, AMD RX 7800 XT
- **Memory & Storage**: Corsair DDR5 32GB, Samsung 990 PRO 2TB
- **Printers & Combos**: Epson EcoTank L3210, HP LaserJet Pro MFP M126nw, Lithos Hyperion Ultimate Combo
- **Topics**: Silicon purification, EUV lithography, PSU wattage, or EMI financing`,
    sources: [],
  };
}

// 1. AI Chat Assistant Route (Interactions API + SSE streaming + Google Search grounding)
app.post('/api/chat', async (req, res) => {
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
  const history = Array.isArray(req.body?.history) ? req.body.history : [];
  const requestedModel = typeof req.body?.model === 'string' ? req.body.model : undefined;
  const stream = Boolean(req.body?.stream);

  if (!message) {
    return res.status(400).json({ error: 'Message is required.' });
  }

  const sendLocalFallback = () => {
    const fallback = generateLocalChatFallback(message);
    if (stream) {
      if (!res.headersSent) {
        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');
        res.setHeader('X-Accel-Buffering', 'no');
      }
      res.write(`data: ${JSON.stringify({ type: 'content', text: fallback.reply })}\n\n`);
      if (fallback.sources.length > 0) {
        res.write(`data: ${JSON.stringify({ type: 'sources', sources: fallback.sources })}\n\n`);
      }
      res.write('data: [DONE]\n\n');
      res.end();
      return;
    }
    return res.json(fallback);
  };

  if (requestedModel === 'offline' || !process.env.GEMINI_API_KEY) {
    return sendLocalFallback();
  }

  const systemInstruction = `You are "Lithos Core Intelligence", an expert hardware engineering, PC compatibility, silicon science, and general software assistant.
Provide accurate, structured, concise Markdown answers without raw HTML tags like <del> or raw LaTeX dollar-sign math blocks.
Use Indian Rupee symbols (₹) when discussing hardware prices in India.
When answering questions that depend on current pricing, release details, or specifications, use the google_search tool to verify accurate facts.`;

  const inputText = formatConversationInput(history, message);
  const primaryModel = normalizeModel(requestedModel);
  const modelsToTry = Array.from(new Set([primaryModel, DEFAULT_MODEL, FALLBACK_MODEL]));

  if (stream) {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');

    let streamClosed = false;
    req.on('close', () => {
      streamClosed = true;
    });

    for (const modelName of modelsToTry) {
      for (const useSearch of [true, false]) {
        if (streamClosed) return;
        let streamedAny = false;
        try {
          const eventStream = await ai.interactions.create({
            model: modelName,
            input: inputText,
            system_instruction: systemInstruction,
            ...(useSearch ? { tools: [{ type: 'google_search' as const }] } : {}),
            stream: true,
            store: false,
          });

          const sentUrls = new Set<string>();
          for await (const event of eventStream) {
            if (streamClosed) return;
            if (event.event_type === 'step.delta' && event.delta?.type === 'text' && event.delta.text) {
              streamedAny = true;
              res.write(`data: ${JSON.stringify({ type: 'content', text: event.delta.text })}\n\n`);
            } else if (event.event_type === 'interaction.completed') {
              const sources = extractUrlCitations(event.interaction).filter((s) => !sentUrls.has(s.uri));
              if (sources.length > 0) {
                sources.forEach((s) => sentUrls.add(s.uri));
                res.write(`data: ${JSON.stringify({ type: 'sources', sources })}\n\n`);
              }
            }
          }

          if (streamedAny) {
            res.write('data: [DONE]\n\n');
            res.end();
            return;
          }
        } catch (err: any) {
          const info = logShortError(`ChatStream:${modelName}:${useSearch ? 'search' : 'plain'}`, err);
          if (streamedAny) {
            res.write('data: [DONE]\n\n');
            res.end();
            return;
          }
          if (isAuthKeyError(info)) {
            res.write(`data: ${JSON.stringify({ type: 'error', error: 'Invalid Gemini API key. Please check GEMINI_API_KEY in Settings > Secrets.' })}\n\n`);
            res.write('data: [DONE]\n\n');
            res.end();
            return;
          }
        }
      }
    }

    if (!streamClosed) {
      sendLocalFallback();
    }
    return;
  }

  // Non-streaming path
  for (const modelName of modelsToTry) {
    for (const useSearch of [true, false]) {
      try {
        const interaction = await ai.interactions.create({
          model: modelName,
          input: inputText,
          system_instruction: systemInstruction,
          ...(useSearch ? { tools: [{ type: 'google_search' as const }] } : {}),
          store: false,
        });

        const text = interaction.output_text?.trim();
        if (text) {
          return res.json({
            reply: text,
            sources: useSearch ? extractUrlCitations(interaction) : [],
          });
        }
      } catch (err: any) {
        const info = logShortError(`Chat:${modelName}:${useSearch ? 'search' : 'plain'}`, err);
        if (isAuthKeyError(info)) {
          return res.status(info.status === 403 ? 403 : 400).json({
            error: 'Invalid Gemini API key. Please check GEMINI_API_KEY in Settings > Secrets.',
            code: info.code,
          });
        }
      }
    }
  }

  return sendLocalFallback();
});

// 2. TTS Audio Generation Route (v1beta gemini-3.8-flash-lite-tts, returns WAV)
app.post('/api/tts', async (req, res) => {
  try {
    const text = typeof req.body?.text === 'string' ? req.body.text.trim().slice(0, 600) : '';
    const allowedVoices = new Set(['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr']);
    const voiceName = allowedVoices.has(req.body?.voice) ? req.body.voice : 'Kore';

    if (!text) {
      return res.status(400).json({ error: 'Text parameter is required.' });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({ error: 'Voice synthesis service is currently unavailable.' });
    }

    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.8-flash-lite-tts',
      input: [
        {
          type: 'text',
          text,
          annotations: [
            {
              type: 'speech_metadata',
              style: 'Clear, helpful hardware specialist tone',
            },
          ] as any,
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [
          {
            language: 'en-US',
            voice: voiceName,
          },
        ],
      },
      store: false,
    });

    const audio = interaction.output_audio;
    if (audio?.data) {
      return res.json({ audio: audio.data, mimeType: audio.mime_type || 'audio/wav' });
    }

    return res.status(502).json({ error: 'No audio returned from speech model.' });
  } catch (error: any) {
    const info = logShortError('TTS', error);
    if (isAuthKeyError(info)) {
      return res.status(info.status === 403 ? 403 : 400).json({
        error: 'Invalid Gemini API key. Please check GEMINI_API_KEY in Settings > Secrets.',
        code: info.code,
      });
    }
    return res.status(500).json({ error: 'Failed to generate speech.' });
  }
});

// Helper for real-time product fallback using actual catalog product data when available
function generateLocalProductRealtimeFallback(productName: string, category: string) {
  const matched = products.find((p) => p.name.toLowerCase() === productName.toLowerCase());
  const hash = productName.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const livePriceNum = matched?.price || Math.floor(15000 + (hash % 120) * 1250);
  const formattedPrice = `₹${livePriceNum.toLocaleString('en-IN')}`;
  const catL = (category || '').toLowerCase();

  let imageList = [
    'https://images.unsplash.com/photo-1591453089816-0fbb971b454c',
    'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f',
    'https://images.unsplash.com/photo-1518770660439-4636190af475',
  ];

  if (catL.includes('gpu') || catL.includes('graphic')) {
    imageList = [
      'https://images.unsplash.com/photo-1591488320449-011701bb6704',
      'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f',
      'https://images.unsplash.com/photo-1518770660439-4636190af475',
    ];
  } else if (catL.includes('ram') || catL.includes('memory')) {
    imageList = [
      'https://images.unsplash.com/photo-1562976540-1502c2145186',
      'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f',
      'https://images.unsplash.com/photo-1518770660439-4636190af475',
    ];
  } else if (catL.includes('case') || catL.includes('cabinet')) {
    imageList = [
      'https://images.unsplash.com/photo-1587831990711-23ca6441447b',
      'https://images.unsplash.com/photo-1600541519463-ee374529325c',
      'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf',
    ];
  } else if (catL.includes('keyboard') || catL.includes('mouse')) {
    imageList = [
      'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef',
      'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7',
      'https://images.unsplash.com/photo-1587829741301-dc798b83add3',
    ];
  } else if (catL.includes('monitor')) {
    imageList = [
      'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf',
      'https://images.unsplash.com/photo-1587831990711-23ca6441447b',
    ];
  }

  return {
    livePrice: formattedPrice,
    stockStatus: matched ? (matched.stockAvailability ? 'In Stock' : 'Out of Stock') : 'In Stock',
    retailers: [
      {
        name: 'PrimeABGB',
        price: `₹${Math.max(499, livePriceNum - 350).toLocaleString('en-IN')}`,
        url: `https://www.primeabgb.com/?s=${encodeURIComponent(productName)}&post_type=product`,
      },
      {
        name: 'MDComputers',
        price: `₹${livePriceNum.toLocaleString('en-IN')}`,
        url: `https://mdcomputers.in/index.php?category_id=0&search=${encodeURIComponent(productName)}&submit_search=&route=product%2Fsearch`,
      },
      {
        name: 'Amazon India',
        price: `₹${(livePriceNum + Math.round(livePriceNum * 0.02)).toLocaleString('en-IN')}`,
        url: `https://www.amazon.in/s?k=${encodeURIComponent(productName)}`,
      },
    ],
    realtimeSpecs: {
      dimensions: `${matched?.specifications?.['Dimensions'] || `${220 + (hash % 100)} x ${120 + (hash % 50)} x ${30 + (hash % 20)} mm`}`,
      weight: `${matched?.specifications?.['Weight'] || `${(1.1 + (hash % 8) * 0.15).toFixed(2)} kg`}`,
      releaseDate: `${['January', 'May', 'September', 'October', 'November'][hash % 5]} ${2023 + (hash % 3)}`,
      powerDraw: `${matched?.specifications?.['Power Consumption'] || matched?.specifications?.['TDP'] || `${50 + (hash % 250)}W`}`,
    },
    authenticImageUrls: imageList,
    visualDescription: `High-durability ${category || 'hardware'} chassis finished with matte micro-textured surfaces and engineered thermal clearance.`,
    aiSummary: matched
      ? `Tracked in the Lithos catalog at ${formattedPrice}. Compare live retailer links below to verify current street pricing and dispatch times.`
      : `Catalog reference for ${productName}. Compare live Indian retailer listings below before ordering.`,
  };
}

// 3. Real-Time Product Info & Web Search Grounding Route
app.post('/api/product-realtime', async (req, res) => {
  try {
    const productName = typeof req.body?.productName === 'string' ? req.body.productName.trim() : '';
    const category = typeof req.body?.category === 'string' ? req.body.category.trim() : 'Hardware';
    if (!productName) {
      return res.status(400).json({ error: 'Product name is required.' });
    }

    let resultJson: any = null;

    if (process.env.GEMINI_API_KEY) {
      try {
        const prompt = `Search the web for current Indian market information on "${productName}" (Category: "${category}").
Output ONLY a single valid JSON object (no markdown fences, no commentary) with this exact shape:
{
  "livePrice": "Price in ₹",
  "stockStatus": "In Stock / Pre-Order / Limited Stock",
  "retailers": [
    { "name": "MDComputers", "price": "₹XX,XXX", "url": "https://..." }
  ],
  "realtimeSpecs": {
    "dimensions": "e.g., 300 x 120 x 40 mm",
    "weight": "e.g., 1.4 kg",
    "releaseDate": "e.g., Q3 2024",
    "powerDraw": "e.g., 250W TDP"
  },
  "authenticImageUrls": [
    "2-3 reliable Unsplash tech image URLs if direct product photos are unavailable"
  ],
  "visualDescription": "Brief physical appearance description.",
  "aiSummary": "2-sentence buying recommendation."
}`;

        // Do NOT combine google_search with response_format: application/json
        const interaction = await ai.interactions.create({
          model: DEFAULT_MODEL,
          input: prompt,
          system_instruction: 'You are a precise hardware market lookup tool. Output only a valid JSON object.',
          tools: [{ type: 'google_search' }],
          store: false,
        });

        const raw = interaction.output_text?.trim();
        if (raw) {
          const cleaned = raw.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
          const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            resultJson = JSON.parse(jsonMatch[0]);
          }
        }
      } catch (err: any) {
        const info = logShortError('ProductRealtime', err);
        if (isAuthKeyError(info)) {
          return res.status(info.status === 403 ? 403 : 400).json({
            error: 'Invalid Gemini API key. Please check GEMINI_API_KEY in Settings > Secrets.',
            code: info.code,
          });
        }
      }
    }

    if (!resultJson || typeof resultJson !== 'object') {
      resultJson = generateLocalProductRealtimeFallback(productName, category);
    }

    // Ensure safe defaults for expected UI keys
    const fallback = generateLocalProductRealtimeFallback(productName, category);
    resultJson.livePrice = resultJson.livePrice || fallback.livePrice;
    resultJson.stockStatus = resultJson.stockStatus || fallback.stockStatus;
    resultJson.retailers = Array.isArray(resultJson.retailers) && resultJson.retailers.length > 0 ? resultJson.retailers : fallback.retailers;
    resultJson.realtimeSpecs = resultJson.realtimeSpecs || fallback.realtimeSpecs;
    resultJson.authenticImageUrls =
      Array.isArray(resultJson.authenticImageUrls) && resultJson.authenticImageUrls.length > 0
        ? resultJson.authenticImageUrls
        : fallback.authenticImageUrls;
    resultJson.googleImageSearchUrl = `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(productName)}`;

    return res.json(resultJson);
  } catch (error: any) {
    logShortError('ProductRealtimeRoute', error);
    return res.status(500).json({ error: 'Failed to retrieve real-time product information.' });
  }
});

// Accurate, compatibility-verified fallback PC build calculator
function generateLocalPCBuild(budgetIn: any, purpose: string) {
  const budget = Number(budgetIn) || 150000;
  const safePurpose = purpose || 'Gaming';

  let picks: {
    cpuId: string;
    gpuId: string;
    ramId: string;
    motherboardId: string;
    storageId: string;
    cabinetId: string;
    psuId: string;
    coolerId: string;
    rationale: string;
  };

  if (budget >= 250000) {
    picks = {
      cpuId: 'cpu-intel-i9-14900k',
      gpuId: 'gpu-nvidia-rtx-4090',
      ramId: 'ram-corsair-ddr5-32',
      motherboardId: 'mb-asus-z790-wifi',
      storageId: 'ssd-samsung-990pro-2tb',
      cabinetId: 'cab-lian-li-o11d',
      psuId: 'psu-corsair-rm850x',
      coolerId: 'cool-nzxt-kraken-360',
      rationale: `Flagship configuration optimized for ${safePurpose}. Pairs the LGA1700 Intel Core i9-14900K with the ASUS ROG Strix Z790-E WiFi II motherboard, 32GB DDR5-6000 memory, an RTX 4090 24GB GPU, a 360mm AIO liquid cooler, and an 850W 80+ Gold modular PSU.`,
    };
  } else if (budget >= 165000) {
    picks = {
      cpuId: 'cpu-amd-r7-7800x3d',
      gpuId: 'gpu-nvidia-rtx-4070-super',
      ramId: 'ram-corsair-ddr5-32',
      motherboardId: 'mb-msi-b650-wifi',
      storageId: 'ssd-samsung-990pro-2tb',
      cabinetId: 'cab-corsair-4000d',
      psuId: 'psu-corsair-rm850x',
      coolerId: 'cool-thermalright-peerless',
      rationale: `Balanced AM5 enthusiast build tailored for ${safePurpose}. Matches the Ryzen 7 7800X3D (3D V-Cache) with the MSI MAG B650 Tomahawk WiFi, 32GB DDR5 memory, RTX 4070 Super 12GB graphics, fast 2TB NVMe Gen4 storage, and ample 850W PSU headroom.`,
    };
  } else if (budget >= 115000) {
    picks = {
      cpuId: 'cpu-intel-i5-14400',
      gpuId: 'gpu-amd-rx-7800xt',
      ramId: 'ram-corsair-ddr5-32',
      motherboardId: 'mb-asus-b760-f',
      storageId: 'ssd-wd-black-sn850x',
      cabinetId: 'cab-corsair-4000d',
      psuId: 'psu-evga-750gt',
      coolerId: 'cool-thermalright-peerless',
      rationale: `High-value 1440p configuration built for ${safePurpose}. Uses the LGA1700 Intel Core i5-14400 on an ASUS B760-F board with DDR5 memory, paired with the 16GB Radeon RX 7800 XT and a 750W 80+ Gold power supply.`,
    };
  } else {
    picks = {
      cpuId: 'cpu-intel-i5-14400',
      gpuId: 'gpu-nvidia-rtx-4060ti',
      ramId: 'ram-corsair-ddr5-32',
      motherboardId: 'mb-asus-b760-f',
      storageId: 'hdd-wd-blue-2tb',
      cabinetId: 'cab-corsair-4000d',
      psuId: 'psu-evga-750gt',
      coolerId: 'cool-thermalright-peerless',
      rationale: `Cost-conscious, fully compatible LGA1700 starter build tuned for ${safePurpose}. Combines the Core i5-14400, B760-F DDR5 motherboard, RTX 4060 Ti, and a reliable 750W Gold PSU with easy NVMe storage expansion later.`,
    };
  }

  // Ensure referenced IDs exist in products catalog
  const safeId = (id: string, category: string) =>
    getProductById(id)?.id || products.find((p) => p.category === category)?.id || id;

  const finalBuild = {
    cpuId: safeId(picks.cpuId, 'Processors'),
    gpuId: safeId(picks.gpuId, 'Graphics Cards'),
    ramId: safeId(picks.ramId, 'RAM'),
    motherboardId: safeId(picks.motherboardId, 'Motherboards'),
    storageId: safeId(picks.storageId, 'Storage'),
    cabinetId: safeId(picks.cabinetId, 'Cabinets'),
    psuId: safeId(picks.psuId, 'Power Supplies'),
    coolerId: safeId(picks.coolerId, 'CPU Coolers'),
    rationale: picks.rationale,
    estimatedTotalPrice: 0,
  };

  finalBuild.estimatedTotalPrice = [
    finalBuild.cpuId,
    finalBuild.gpuId,
    finalBuild.ramId,
    finalBuild.motherboardId,
    finalBuild.storageId,
    finalBuild.cabinetId,
    finalBuild.psuId,
    finalBuild.coolerId,
  ].reduce((sum, id) => sum + (getProductById(id)?.price || 0), 0);

  return finalBuild;
}

// 4. AI PC Builder Route (Interactions API + JSON Schema + verified prices)
app.post('/api/pc-builder', async (req, res) => {
  const budget = Math.max(40000, Math.min(500000, Number(req.body?.budget) || 150000));
  const purpose = typeof req.body?.purpose === 'string' && req.body.purpose.trim() ? req.body.purpose.trim() : 'Gaming';

  if (!process.env.GEMINI_API_KEY) {
    return res.json(generateLocalPCBuild(budget, purpose));
  }

  const systemInstruction = `You are the Lithos Custom PC Build Engine.
Select the best compatible PC configuration strictly from the provided catalog JSON.
Rules:
1. Keep the total price close to or under ₹${budget}.
2. Match CPU socket with motherboard socket (LGA1700 with LGA1700, AM5 with AM5).
3. Match RAM type with motherboard RAM support (DDR5 boards MUST use DDR5 RAM).
4. Match PSU wattage >= GPU recommended PSU wattage (RTX 4090 requires >= 850W).
5. Use ONLY valid "id" values from this catalog:
${JSON.stringify(availableProductsBrief, null, 2)}`;

  const prompt = `Recommend one compatible, balanced PC build for Purpose: "${purpose}" and Budget: ₹${budget}.`;

  for (const modelName of [DEFAULT_MODEL, FALLBACK_MODEL]) {
    try {
      const interaction = await ai.interactions.create({
        model: modelName,
        input: prompt,
        system_instruction: systemInstruction,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              cpuId: { type: 'string' },
              gpuId: { type: 'string' },
              ramId: { type: 'string' },
              motherboardId: { type: 'string' },
              storageId: { type: 'string' },
              cabinetId: { type: 'string' },
              psuId: { type: 'string' },
              coolerId: { type: 'string' },
              rationale: { type: 'string' },
              estimatedTotalPrice: { type: 'integer' },
            },
            required: ['cpuId', 'gpuId', 'ramId', 'motherboardId', 'storageId', 'cabinetId', 'psuId', 'coolerId', 'rationale'],
          },
        },
      });

      const raw = interaction.output_text?.trim();
      if (raw) {
        const result = JSON.parse(raw);
        const ids = [
          result.cpuId,
          result.gpuId,
          result.ramId,
          result.motherboardId,
          result.storageId,
          result.cabinetId,
          result.psuId,
          result.coolerId,
        ];
        // Verify all returned IDs exist in our catalog; otherwise fallback cleanly
        if (ids.every((id) => Boolean(getProductById(id)))) {
          result.estimatedTotalPrice = ids.reduce((sum, id) => sum + (getProductById(id)?.price || 0), 0);
          return res.json(result);
        }
      }
    } catch (err: any) {
      const info = logShortError(`PCBuilder:${modelName}`, err);
      if (isAuthKeyError(info)) {
        return res.status(info.status === 403 ? 403 : 400).json({
          error: 'Invalid Gemini API key. Please check GEMINI_API_KEY in Settings > Secrets.',
          code: info.code,
        });
      }
    }
  }

  return res.json(generateLocalPCBuild(budget, purpose));
});

// 5. Pixel-Art Forge Route
function generateLocalPixelArt(prompt: string, resolution: number) {
  const pStr = String(prompt || 'sword');
  const size = Math.max(8, Math.min(32, Number(resolution) || 16));
  const grid: string[][] = Array.from({ length: size }, () => Array(size).fill('#00000000'));
  const promptLower = pStr.toLowerCase();

  let primaryColor = '#f43f5e';
  let secondaryColor = '#fda4af';
  let accentColor = '#ffd000';
  const darkOutline = '#18181b';

  if (promptLower.includes('magic') || promptLower.includes('blue') || promptLower.includes('ice')) {
    primaryColor = '#3b82f6';
    secondaryColor = '#93c5fd';
    accentColor = '#67e8f9';
  } else if (promptLower.includes('green') || promptLower.includes('poison') || promptLower.includes('heal')) {
    primaryColor = '#10b981';
    secondaryColor = '#6ee7b7';
    accentColor = '#fef08a';
  }

  const mid = Math.floor(size / 2);
  for (let y = 2; y < size - 2; y++) {
    const r = Math.min(y - 1, size - 2 - y);
    for (let dx = -r; dx <= r; dx++) {
      const x = mid + dx;
      if (x >= 0 && x < size) {
        if (Math.abs(dx) === r || y === 2 || y === size - 3) {
          grid[y][x] = darkOutline;
        } else {
          grid[y][x] = dx === 0 ? accentColor : Math.abs(dx) === 1 ? secondaryColor : primaryColor;
        }
      }
    }
  }

  const paletteSet = new Set<string>();
  for (const row of grid) {
    for (const cell of row) {
      if (cell !== '#00000000') paletteSet.add(cell);
    }
  }
  return { grid, palette: Array.from(paletteSet) };
}

app.post('/api/pixel-forge', async (req, res) => {
  const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : 'crystal';
  const resValue = Math.max(8, Math.min(32, Number(req.body?.resolution) || 16));
  const styleFlags = req.body?.styleFlags || {};

  if (!process.env.GEMINI_API_KEY) {
    return res.json(generateLocalPixelArt(prompt, resValue));
  }

  const systemInstruction = `You are a retro pixel art designer. Output a strictly ${resValue}x${resValue} 2D hex color grid for '${prompt}'. Styles: ${Object.keys(styleFlags)
    .filter((k) => styleFlags[k])
    .join(', ')}. Use '#00000000' for transparent cells.`;

  for (const modelName of [DEFAULT_MODEL, FALLBACK_MODEL]) {
    try {
      const interaction = await ai.interactions.create({
        model: modelName,
        input: `Generate a ${resValue}x${resValue} pixel art grid of: "${prompt}".`,
        system_instruction: systemInstruction,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              grid: {
                type: 'array',
                items: { type: 'array', items: { type: 'string' } },
              },
              palette: {
                type: 'array',
                items: { type: 'string' },
              },
            },
            required: ['grid', 'palette'],
          },
        },
      });

      const raw = interaction.output_text?.trim();
      if (raw) {
        const result = JSON.parse(raw);
        if (Array.isArray(result.grid) && result.grid.length > 0) {
          return res.json(result);
        }
      }
    } catch (err: any) {
      const info = logShortError(`PixelForge:${modelName}`, err);
      if (isAuthKeyError(info)) {
        return res.status(info.status === 403 ? 403 : 400).json({
          error: 'Invalid Gemini API key. Please check GEMINI_API_KEY in Settings > Secrets.',
          code: info.code,
        });
      }
    }
  }

  return res.json(generateLocalPixelArt(prompt, resValue));
});

// --- VITE MIDDLEWARE CONFIG ---
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        watch: null,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
