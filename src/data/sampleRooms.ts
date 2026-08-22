import { RoomType, FocusGoal, OrganizingStyle } from '../types';

export interface SampleRoom {
  id: string;
  name: string;
  roomType: RoomType;
  focusGoal: FocusGoal;
  organizingStyle: OrganizingStyle;
  description: string;
  imageUrl: string;
}

// Generate realistic clean SVG data URIs for instant previewing
function createSvgDataUrl(svgString: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svgString)}`;
}

export const SAMPLE_ROOMS: SampleRoom[] = [
  {
    id: 'sample-office',
    name: 'Home Office Desk & Workstation',
    roomType: 'home_office',
    focusGoal: 'deep_declutter',
    organizingStyle: 'practical_methodical',
    description: 'Desk piled with loose paper stacks, tangled monitor wires, coffee mugs, and scattered electronics.',
    imageUrl: createSvgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
        <defs>
          <linearGradient id="bgGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#f1ede4"/>
            <stop offset="100%" stop-color="#e3dacb"/>
          </linearGradient>
          <linearGradient id="deskGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#8d6e63"/>
            <stop offset="100%" stop-color="#6d4c41"/>
          </linearGradient>
          <linearGradient id="wallArt" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#b0bec5"/>
            <stop offset="100%" stop-color="#78909c"/>
          </linearGradient>
        </defs>
        <!-- Background Room Wall -->
        <rect width="800" height="600" fill="url(#bgGrad)"/>
        <rect x="0" y="440" width="800" height="160" fill="#c7bba8"/>
        <line x1="0" y1="440" x2="800" y2="440" stroke="#a39683" stroke-width="4"/>
        
        <!-- Window -->
        <rect x="50" y="50" width="180" height="220" rx="8" fill="#e0f2fe" stroke="#94a3b8" stroke-width="6"/>
        <line x1="140" y1="50" x2="140" y2="270" stroke="#94a3b8" stroke-width="4"/>
        <line x1="50" y1="160" x2="230" y2="160" stroke="#94a3b8" stroke-width="4"/>
        
        <!-- Wall Art -->
        <rect x="560" y="70" width="160" height="120" rx="4" fill="url(#wallArt)" stroke="#475569" stroke-width="5"/>
        <circle cx="640" cy="130" r="30" fill="#fbbf24" opacity="0.8"/>
        
        <!-- Desk -->
        <rect x="180" y="320" width="540" height="24" rx="4" fill="url(#deskGrad)"/>
        <rect x="210" y="344" width="20" height="180" fill="#4e342e"/>
        <rect x="670" y="344" width="20" height="180" fill="#4e342e"/>
        <rect x="580" y="344" width="100" height="170" fill="#5d4037"/>
        <circle cx="630" cy="380" r="4" fill="#d7ccc8"/>
        <circle cx="630" cy="430" r="4" fill="#d7ccc8"/>
        <circle cx="630" cy="480" r="4" fill="#d7ccc8"/>
        
        <!-- Computer Monitor -->
        <rect x="360" y="160" width="190" height="120" rx="6" fill="#1e293b" stroke="#334155" stroke-width="4"/>
        <rect x="370" y="170" width="170" height="100" fill="#0f172a"/>
        <rect x="445" y="280" width="20" height="40" fill="#475569"/>
        <rect x="420" y="316" width="70" height="6" rx="3" fill="#64748b"/>
        
        <!-- Laptop -->
        <polygon points="230,270 320,270 330,318 220,318" fill="#94a3b8"/>
        <rect x="235" y="220" width="80" height="52" rx="3" fill="#334155"/>
        
        <!-- Clutter: Paper Stacks -->
        <rect x="520" y="295" width="65" height="25" rx="2" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>
        <rect x="524" y="285" width="60" height="10" rx="1" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1" transform="rotate(-4 524 285)"/>
        <rect x="518" y="275" width="68" height="10" rx="1" fill="#fef08a" stroke="#cbd5e1" stroke-width="1" transform="rotate(3 518 275)"/>
        
        <!-- Clutter: Coffee Mugs & Cans -->
        <rect x="330" y="290" width="22" height="28" rx="3" fill="#f43f5e"/>
        <path d="M 352 296 Q 360 304 352 312" stroke="#f43f5e" stroke-width="3" fill="none"/>
        <rect x="290" y="292" width="18" height="26" rx="2" fill="#0284c7"/>
        
        <!-- Clutter: Tangled Cables -->
        <path d="M 450 320 Q 420 370 480 390 T 520 450" stroke="#1e293b" stroke-width="4" fill="none"/>
        <path d="M 370 320 Q 340 380 400 420 T 430 490" stroke="#475569" stroke-width="3" fill="none"/>
        <circle cx="480" cy="450" r="14" fill="#fbbf24" opacity="0.3"/>
        
        <!-- Clutter: Overflowing Floor Box -->
        <polygon points="120,440 210,440 220,530 110,530" fill="#b45309" stroke="#92400e" stroke-width="3"/>
        <rect x="130" y="420" width="30" height="25" fill="#f1f5f9" transform="rotate(-15 130 420)"/>
        <rect x="160" y="415" width="40" height="30" fill="#fed7aa" transform="rotate(10 160 415)"/>
        
        <!-- Desk Chair -->
        <rect x="375" y="270" width="90" height="100" rx="12" fill="#334155" opacity="0.4"/>
      </svg>
    `),
  },
  {
    id: 'sample-closet',
    name: 'Overflowing Bedroom Closet & Wardrobe',
    roomType: 'closet',
    focusGoal: 'minimalist_zen',
    organizingStyle: 'gentle_mindful',
    description: 'Hangers jammed tightly together, shoe pile on the floor, and tangled accessories overflowing on top shelf.',
    imageUrl: createSvgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
        <rect width="800" height="600" fill="#f5f2eb"/>
        <!-- Closet Frame -->
        <rect x="80" y="40" width="640" height="520" fill="#eae3d2" stroke="#6b5b45" stroke-width="8" rx="6"/>
        <!-- Top Shelf -->
        <rect x="84" y="140" width="632" height="16" fill="#8c775a"/>
        <!-- Hanging Rod -->
        <rect x="84" y="170" width="632" height="10" fill="#a8a29e"/>
        <!-- Clothes on Hangers -->
        <path d="M 120 175 L 140 380 L 110 380 Z" fill="#ec4899"/>
        <path d="M 145 175 L 170 390 L 135 390 Z" fill="#3b82f6"/>
        <path d="M 175 175 L 205 370 L 165 370 Z" fill="#eab308"/>
        <path d="M 210 175 L 240 400 L 195 400 Z" fill="#10b981"/>
        <path d="M 245 175 L 280 385 L 235 385 Z" fill="#8b5cf6"/>
        <path d="M 285 175 L 320 375 L 275 375 Z" fill="#f97316"/>
        <path d="M 325 175 L 360 410 L 310 410 Z" fill="#06b6d4"/>
        <path d="M 365 175 L 400 380 L 355 380 Z" fill="#64748b"/>
        <path d="M 405 175 L 440 390 L 395 390 Z" fill="#f43f5e"/>
        
        <!-- Drawer Unit Inside -->
        <rect x="470" y="240" width="230" height="310" fill="#d6c7b2" stroke="#8c775a" stroke-width="4"/>
        <rect x="480" y="260" width="210" height="60" fill="#c4b59f"/>
        <rect x="480" y="335" width="210" height="60" fill="#c4b59f"/>
        <rect x="480" y="410" width="210" height="60" fill="#c4b59f"/>
        <rect x="480" y="485" width="210" height="55" fill="#c4b59f"/>
        
        <!-- Overflowing Top Shelf items -->
        <ellipse cx="200" cy="115" rx="50" ry="22" fill="#d97706"/>
        <rect x="300" y="80" width="110" height="60" rx="4" fill="#a1a1aa" stroke="#71717a" stroke-width="2"/>
        <ellipse cx="500" cy="110" rx="60" ry="25" fill="#e2e8f0"/>
        
        <!-- Messy Shoe Pile Floor -->
        <ellipse cx="140" cy="510" rx="30" ry="14" fill="#1e293b" transform="rotate(-20 140 510)"/>
        <ellipse cx="200" cy="520" rx="32" ry="15" fill="#ef4444" transform="rotate(15 200 520)"/>
        <ellipse cx="260" cy="505" rx="28" ry="14" fill="#3b82f6" transform="rotate(-35 260 505)"/>
        <ellipse cx="320" cy="518" rx="30" ry="15" fill="#84cc16" transform="rotate(25 320 518)"/>
        <ellipse cx="390" cy="510" rx="32" ry="14" fill="#0f172a" transform="rotate(-10 390 510)"/>
      </svg>
    `),
  },
  {
    id: 'sample-kitchen',
    name: 'Messy Kitchen Counter & Pantry',
    roomType: 'kitchen',
    focusGoal: 'smart_storage',
    organizingStyle: 'family_friendly',
    description: 'Counter cluttered with spice bottles, snack boxes, small appliances, open mail, and cutting boards.',
    imageUrl: createSvgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
        <rect width="800" height="600" fill="#f8fafc"/>
        <!-- Tile Backsplash -->
        <rect x="0" y="160" width="800" height="200" fill="#f1f5f9"/>
        <line x1="0" y1="210" x2="800" y2="210" stroke="#e2e8f0" stroke-width="2"/>
        <line x1="0" y1="260" x2="800" y2="260" stroke="#e2e8f0" stroke-width="2"/>
        <line x1="0" y1="310" x2="800" y2="310" stroke="#e2e8f0" stroke-width="2"/>
        
        <!-- Upper Cabinets -->
        <rect x="50" y="20" width="700" height="140" fill="#e2e8f0" stroke="#94a3b8" stroke-width="4"/>
        <line x1="225" y1="20" x2="225" y2="160" stroke="#94a3b8" stroke-width="3"/>
        <line x1="400" y1="20" x2="400" y2="160" stroke="#94a3b8" stroke-width="3"/>
        <line x1="575" y1="20" x2="575" y2="160" stroke="#94a3b8" stroke-width="3"/>
        
        <!-- Countertop -->
        <rect x="0" y="360" width="800" height="30" fill="#334155"/>
        <rect x="0" y="390" width="800" height="210" fill="#64748b"/>
        
        <!-- Small Appliances & Clutter -->
        <!-- Coffee Maker -->
        <rect x="80" y="230" width="80" height="130" rx="6" fill="#0f172a"/>
        <rect x="90" y="290" width="50" height="60" rx="4" fill="#38bdf8" opacity="0.4"/>
        
        <!-- Toaster -->
        <rect x="180" y="270" width="75" height="90" rx="8" fill="#cbd5e1" stroke="#94a3b8" stroke-width="3"/>
        
        <!-- Blender -->
        <polygon points="280,240 320,240 310,330 290,330" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2"/>
        <rect x="280" y="330" width="40" height="30" rx="3" fill="#1e293b"/>
        
        <!-- Spice jars & seasoning bottles clutter -->
        <rect x="360" y="300" width="18" height="60" rx="3" fill="#fbbf24"/>
        <rect x="382" y="310" width="16" height="50" rx="3" fill="#f87171"/>
        <rect x="402" y="295" width="20" height="65" rx="3" fill="#34d399"/>
        <rect x="426" y="315" width="18" height="45" rx="3" fill="#a78bfa"/>
        <rect x="448" y="305" width="16" height="55" rx="3" fill="#fb923c"/>
        
        <!-- Snack boxes & grocery items -->
        <rect x="490" y="240" width="70" height="120" rx="3" fill="#f97316"/>
        <rect x="570" y="260" width="60" height="100" rx="3" fill="#ec4899"/>
        <rect x="640" y="280" width="80" height="80" rx="4" fill="#10b981"/>
        
        <!-- Loose dishes & cutting board -->
        <ellipse cx="430" cy="370" rx="60" ry="12" fill="#e2e8f0" stroke="#cbd5e1" stroke-width="2"/>
        <rect x="330" y="260" width="12" height="100" rx="2" fill="#b45309" transform="rotate(15 330 260)"/>
      </svg>
    `),
  },
  {
    id: 'sample-living',
    name: 'Scattered Living Room & Media Unit',
    roomType: 'living_room',
    focusGoal: 'aesthetic_makeover',
    organizingStyle: 'gentle_mindful',
    description: 'Living room with coffee table covered in remotes, cups, kids toys on the rug, and overflowing blanket basket.',
    imageUrl: createSvgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
        <rect width="800" height="600" fill="#fdfbf7"/>
        <!-- Flooring -->
        <rect x="0" y="380" width="800" height="220" fill="#e8dfd1"/>
        <!-- Rug -->
        <ellipse cx="400" cy="490" rx="320" ry="90" fill="#d6ccc2"/>
        
        <!-- Sofa in background -->
        <rect x="120" y="220" width="560" height="140" rx="20" fill="#78716c"/>
        <rect x="100" y="270" width="600" height="100" rx="16" fill="#a8a29e"/>
        <circle cx="200" cy="270" r="30" fill="#fde047"/>
        <circle cx="600" cy="270" r="30" fill="#38bdf8"/>
        
        <!-- Coffee Table -->
        <rect x="220" y="420" width="360" height="18" rx="4" fill="#57534e"/>
        <rect x="250" y="438" width="14" height="60" fill="#292524"/>
        <rect x="536" y="438" width="14" height="60" fill="#292524"/>
        
        <!-- Coffee table items -->
        <rect x="260" y="405" width="22" height="15" rx="2" fill="#0f172a"/>
        <rect x="290" y="408" width="25" height="12" rx="2" fill="#1e293b"/>
        <rect x="330" y="390" width="20" height="30" rx="3" fill="#f43f5e"/>
        <rect x="380" y="400" width="60" height="20" rx="2" fill="#e2e8f0"/>
        
        <!-- Scatter Toys on floor -->
        <rect x="180" y="520" width="30" height="25" rx="4" fill="#ef4444" transform="rotate(20 180 520)"/>
        <circle cx="240" cy="540" r="14" fill="#3b82f6"/>
        <polygon points="560,510 580,545 540,545" fill="#eab308"/>
        <rect x="620" y="525" width="40" height="20" rx="3" fill="#10b981" transform="rotate(-15 620 525)"/>
        
        <!-- Blanket Basket Overflowing -->
        <polygon points="660,380 740,380 730,480 670,480" fill="#d97706"/>
        <ellipse cx="700" cy="370" rx="45" ry="25" fill="#fbcfe8"/>
        <ellipse cx="690" cy="355" rx="35" ry="20" fill="#c7d2fe"/>
      </svg>
    `),
  },
];
