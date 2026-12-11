export interface StudioUiTheme {
  id: 'obsidian' | 'daylight' | 'editorial' | 'midnight' | 'forest' | 'velvet';
  name: string;
  thaiName: string;
  isDark: boolean;
  swatchBg: string;
  swatchAccent: string;
}

export const STUDIO_UI_THEMES: StudioUiTheme[] = [
  { id: 'obsidian', name: 'Obsidian', thaiName: 'ดาร์กซิเนมา', isDark: true, swatchBg: '#0b0c10', swatchAccent: '#e11d48' },
  { id: 'daylight', name: 'Daylight', thaiName: 'สว่างคมชัด', isDark: false, swatchBg: '#f8f9fb', swatchAccent: '#2563eb' },
  { id: 'editorial', name: 'Warm Paper', thaiName: 'กระดาษแกลเลอรี', isDark: false, swatchBg: '#f5f2ec', swatchAccent: '#b45309' },
  { id: 'midnight', name: 'Midnight', thaiName: 'มิดไนท์สเลต', isDark: true, swatchBg: '#090e1a', swatchAccent: '#0d9488' },
  { id: 'forest', name: 'Emerald', thaiName: 'ฟอเรสต์กรีน', isDark: true, swatchBg: '#08110e', swatchAccent: '#10b981' },
  { id: 'velvet', name: 'Velvet', thaiName: 'เวลเวตพลัม', isDark: true, swatchBg: '#110d18', swatchAccent: '#8b5cf6' },
];

export interface VideoStyleOption {
  id: string;
  label: string;
  thaiLabel: string;
  category: 'film' | 'animation' | 'commercial' | 'experimental';
  description: string;
  promptDirective: string;
  previewImage?: string;
  accentTone: string;
}

export const VIDEO_STYLES: VideoStyleOption[] = [
  {
    id: 'cinematic',
    label: 'Cinematic 35mm',
    thaiLabel: 'ภาพยนตร์ 35mm',
    category: 'film',
    description: 'Anamorphic widescreen bokeh, organic film grain, theatrical lighting.',
    promptDirective: 'Shot on 35mm anamorphic cinema lens, theatrical depth of field, natural film grain, 4K master color grade',
    previewImage: '/src/assets/images/style_cinema_noir_1796976729509.jpg',
    accentTone: '#cbd5e1',
  },
  {
    id: 'aerial',
    label: 'Aerial Drone 4K',
    thaiLabel: 'โดรนมุมสูง 4K',
    category: 'film',
    description: 'Sweeping panoramic camera flight, atmospheric haze, crisp horizon.',
    promptDirective: 'Sweeping cinema drone aerial shot, smooth stabilized flight, crisp atmospheric depth, ultra-sharp 4K landscape detail',
    previewImage: '/src/assets/images/style_nature_golden_1796976728390.jpg',
    accentTone: '#d97706',
  },
  {
    id: 'anime',
    label: 'Anime Feature',
    thaiLabel: 'อนิเมะภาพยนตร์',
    category: 'animation',
    description: 'Hand-painted cel shading, luminous clouds, expressive motion.',
    promptDirective: 'High-budget Japanese theatrical anime feature style, hand-painted gouache backgrounds, fluid cel-shaded character and sky motion',
    previewImage: '/src/assets/images/style_anime_cel_1796976728400.jpg',
    accentTone: '#0ea5e9',
  },
  {
    id: 'cgi-3d',
    label: '3D Photoreal CGI',
    thaiLabel: '3D สมจริงระดับสตูดิโอ',
    category: 'commercial',
    description: 'Physically accurate ray-traced glass, metal, and soft studio caustics.',
    promptDirective: 'Hyper-detailed photorealistic 3D CGI studio render, physically based ray-traced reflections, optical caustics, crisp commercial lighting',
    previewImage: '/src/assets/images/style_3d_sculptural_1796976728529.jpg',
    accentTone: '#94a3b8',
  },
  {
    id: 'fashion-editorial',
    label: 'Editorial Luxury',
    thaiLabel: 'แฟชั่นระดับไฮเอนด์',
    category: 'commercial',
    description: 'Architectural shadows, flowing fabric physics, magazine color grade.',
    promptDirective: 'High-fashion editorial cinema look, sculptural skylight shadows, fluid slow-motion fabric dynamics, rich medium-format tone',
    previewImage: '/src/assets/images/style_editorial_crimson_1796976731195.jpg',
    accentTone: '#e11d48',
  },
  {
    id: 'documentary',
    label: 'Documentary Realism',
    thaiLabel: 'สารคดีสมจริง',
    category: 'film',
    description: 'Authentic handheld energy, natural window light, unscripted realism.',
    promptDirective: 'Raw documentary cinema style, Leica 35mm natural lighting, authentic textures, subtle organic handheld motion',
    accentTone: '#64748b',
  },
  {
    id: 'noir',
    label: 'Film Noir',
    thaiLabel: 'ฟิล์มนัวร์ขาวดำ',
    category: 'film',
    description: 'High-contrast chiaroscuro shadows, silver-halide monochrome, rain reflections.',
    promptDirective: 'Classic high-contrast film noir black and white cinematography, chiaroscuro lighting, wet cobblestone reflections, silver gelatin look',
    accentTone: '#52525b',
  },
  {
    id: 'stop-motion',
    label: 'Clay & Stop-Motion',
    thaiLabel: 'สต็อปโมชันดินปั้น',
    category: 'animation',
    description: 'Tactile handcrafted miniatures, miniature depth of field, warm studio lamps.',
    promptDirective: 'Handcrafted tactile stop-motion miniature animation, visible clay and felt textures, tilt-shift macro lens look, warm practical lighting',
    accentTone: '#ea580c',
  },
  {
    id: 'watercolor',
    label: 'Living Watercolor',
    thaiLabel: 'สีน้ำเคลื่อนไหว',
    category: 'experimental',
    description: 'Fluid ink and pigment washes bleeding across cold-press cotton paper.',
    promptDirective: 'Animated fine-art watercolor and ink wash painting, translucent pigment blooms, subtle cold-press paper texture in motion',
    accentTone: '#0284c7',
  },
  {
    id: 'retro-vhs',
    label: '90s Analog VHS',
    thaiLabel: 'ฟิล์มย้อนยุค 90s',
    category: 'experimental',
    description: 'Warm analog halation, nostalgic magnetic tape bloom, vintage camcorder feel.',
    promptDirective: 'Authentic 1990s analog VHS and 16mm camcorder aesthetic, warm highlight halation, organic tape texture, nostalgic color drift',
    accentTone: '#c026d3',
  },
  {
    id: 'sci-fi-architectural',
    label: 'Architectural Sci-Fi',
    thaiLabel: 'ไซไฟสถาปัตยกรรม',
    category: 'commercial',
    description: 'Monumental brutalist scale, volumetric sun shafts, clean futuristic lines.',
    promptDirective: 'Monumental architectural sci-fi cinematography, sleek brutalist concrete and glass geometry, volumetric atmospheric light beams',
    accentTone: '#14b8a6',
  },
  {
    id: 'macro-nature',
    label: '120fps Ultra-Macro',
    thaiLabel: 'มาโครสโลว์โมชัน',
    category: 'experimental',
    description: 'Extreme close-up droplets, microscopic botanical detail, silky slow motion.',
    promptDirective: 'Extreme 120fps ultra-macro slow-motion cinematography, razor-thin shallow depth of field, crystal clear droplet and surface textures',
    accentTone: '#16a34a',
  },
];

export interface ColorPreset {
  id: string;
  name: string;
  thaiName: string;
  hex: string;
  secondaryHex: string;
  gradingDirective: string;
}

export const FULL_SPECTRUM_COLORS: ColorPreset[] = [
  { id: 'crimson', name: 'Crimson Velvet', thaiName: 'แดงคริมสัน', hex: '#DC2626', secondaryHex: '#450A0A', gradingDirective: 'Deep crimson red dominant palette with rich shadow contrast' },
  { id: 'coral', name: 'Coral Sunset', thaiName: 'ส้มปะการัง', hex: '#F97316', secondaryHex: '#7C2D12', gradingDirective: 'Warm coral and tangerine sunset color grading' },
  { id: 'amber', name: 'Golden Amber', thaiName: 'ทองอำพัน', hex: '#F59E0B', secondaryHex: '#78350F', gradingDirective: 'Luminous golden hour amber warmth and glowing highlights' },
  { id: 'chartreuse', name: 'Citron Lime', thaiName: 'เขียวมะนาว', hex: '#84CC16', secondaryHex: '#365314', gradingDirective: 'Fresh botanical lime and sunlit foliage accents' },
  { id: 'emerald', name: 'Emerald Jade', thaiName: 'เขียวมรกต', hex: '#10B981', secondaryHex: '#064E3B', gradingDirective: 'Rich emerald jade and lush forest midtones' },
  { id: 'teal-orange', name: 'Teal & Orange', thaiName: 'ทีล & ออเรนจ์', hex: '#0D9488', secondaryHex: '#EA580C', gradingDirective: 'Classic Hollywood cinema teal shadows and warm skin-tone highlights' },
  { id: 'cyan', name: 'Arctic Cyan', thaiName: 'ฟ้าอาร์กติก', hex: '#06B6D4', secondaryHex: '#164E63', gradingDirective: 'Crisp glacial cyan highlights and cool atmospheric mist' },
  { id: 'cobalt', name: 'Cobalt Electric', thaiName: 'น้ำเงินโคบอลต์', hex: '#2563EB', secondaryHex: '#1E3A8A', gradingDirective: 'Deep electric cobalt blue mood with crisp specular highlights' },
  { id: 'indigo', name: 'Indigo Twilight', thaiName: 'ครามทไวไลท์', hex: '#4F46E5', secondaryHex: '#1E1B4B', gradingDirective: 'Dusk indigo twilight shadows with cool atmospheric depth' },
  { id: 'violet', name: 'Violet Prism', thaiName: 'ม่วงไวโอเลต', hex: '#8B5CF6', secondaryHex: '#4C1D95', gradingDirective: 'Atmospheric violet and lavender prism reflections' },
  { id: 'magenta', name: 'Magenta Rose', thaiName: 'บานเย็นมาเจนตา', hex: '#DB2777', secondaryHex: '#831843', gradingDirective: 'Vibrant magenta and rose silk tonal accents' },
  { id: 'pastel-blossom', name: 'Pastel Blossom', thaiName: 'พาสเทลซากุระ', hex: '#F472B6', secondaryHex: '#FDE68A', gradingDirective: 'Soft airy pastel pink, cream, and diffused morning light' },
  { id: 'pastel-mint', name: 'Pastel Mint', thaiName: 'พาสเทลมินต์', hex: '#6EE7B7', secondaryHex: '#BFDBFE', gradingDirective: 'Gentle pastel mint and sky blue low-contrast airy palette' },
  { id: 'earthy', name: 'Earthy Terracotta', thaiName: 'เอิร์ธโทนธรรมชาติ', hex: '#B45309', secondaryHex: '#57534E', gradingDirective: 'Organic earthy clay, olive, and warm travertine stone tones' },
  { id: 'sepia', name: 'Vintage Sepia', thaiName: 'ซีเปียวินเทจ', hex: '#92400E', secondaryHex: '#FEF3C7', gradingDirective: 'Nostalgic warm sepia archival film tint' },
  { id: 'monochrome', name: 'Silver Monochrome', thaiName: 'ขาวดำซิลเวอร์', hex: '#D4D4D8', secondaryHex: '#18181B', gradingDirective: 'Pure monochrome silver gelatin black and white grading' },
  { id: 'obsidian-gold', name: 'Obsidian & Gold', thaiName: 'ดำทองหรูหรา', hex: '#CA8A04', secondaryHex: '#09090B', gradingDirective: 'Deep obsidian black backdrop with metallic 24k gold highlights' },
  { id: 'spectrum', name: 'Full Prismatic', thaiName: 'ครบทุกสีรุ้ง', hex: '#EC4899', secondaryHex: '#3B82F6', gradingDirective: 'Vibrant full-spectrum prismatic dispersion across every hue' },
];

export interface ContentThemeOption {
  id: string;
  label: string;
  thaiLabel: string;
  directive: string;
}

export const CONTENT_THEMES: ContentThemeOption[] = [
  { id: 'nature', label: 'Nature & Wild', thaiLabel: 'ธรรมชาติและทิวทัศน์', directive: 'Untamed natural wilderness, organic weather and living ecosystems' },
  { id: 'urban', label: 'Urban & Street', thaiLabel: 'เมืองและสตรีท', directive: 'Bustling modern metropolis streets, architecture, and human rhythm' },
  { id: 'luxury', label: 'Luxury & Fashion', thaiLabel: 'หรูหราและแฟชั่น', directive: 'Haute couture, refined craftsmanship, architectural luxury setting' },
  { id: 'futuristic', label: 'Sci-Fi & Future', thaiLabel: 'โลกอนาคตและไซไฟ', directive: 'Advanced futuristic technology, sleek orbital habitats, kinetic energy' },
  { id: 'fantasy', label: 'Fantasy & Myth', thaiLabel: 'แฟนตาซีและเทพนิยาย', directive: 'Enchanted mythical world, ancient monoliths, ethereal atmosphere' },
  { id: 'cosmos', label: 'Space & Cosmos', thaiLabel: 'อวกาศและจักรวาล', directive: 'Deep space nebulae, planetary horizons, zero-gravity cosmic scale' },
  { id: 'minimal', label: 'Minimalist Studio', thaiLabel: 'มินิมอลสตูดิโอ', directive: 'Clean gallery minimalism, pure geometric negative space, calm poise' },
  { id: 'vintage', label: 'Vintage Heritage', thaiLabel: 'ย้อนยุคคลาสสิก', directive: 'Timeless mid-century heritage aesthetics, tactile analog props' },
  { id: 'culinary', label: 'Culinary & Food', thaiLabel: 'อาหารและเครื่องดื่ม', directive: 'Mouthwatering gourmet culinary craft, steam, glistening textures' },
  { id: 'lofi', label: 'Cozy & Lo-Fi', thaiLabel: 'อบอุ่นสบายตา', directive: 'Cozy rainy window evening, warm lamp glow, peaceful indoor calm' },
  { id: 'thriller', label: 'Mystery & Thriller', thaiLabel: 'ลึกลับระทึกขวัญ', directive: 'Tense atmospheric suspense, misty silhouettes, dramatic chiaroscuro' },
  { id: 'abstract', label: 'Abstract Kinetic', thaiLabel: 'ศิลปะนามธรรม', directive: 'Fluid abstract sculpture, silk waves, kinetic light choreography' },
];

export const CAMERA_MOTIONS = [
  { id: 'dolly-in', label: 'Smooth Dolly In', thaiLabel: 'ดอลลี่ซูมเข้าช้าๆ' },
  { id: 'aerial-orbit', label: 'Aerial Orbit', thaiLabel: 'บินวนมุมสูง' },
  { id: 'tracking', label: 'Tracking Follow', thaiLabel: 'กล้องเคลื่อนตามตัวแบบ' },
  { id: 'crane-reveal', label: 'Crane Up Reveal', thaiLabel: 'เครนยกเปิดฉากกว้าง' },
  { id: 'handheld', label: 'Organic Handheld', thaiLabel: 'แฮนด์เฮลด์สมจริง' },
  { id: 'locked', label: 'Static Tripod', thaiLabel: 'ตั้งกล้องนิ่งคมชัด' },
  { id: 'slow-mo', label: '120fps Slow Motion', thaiLabel: 'สโลว์โมชันลื่นไหล' },
] as const;

export const RESOLUTION_OPTIONS = [
  { id: '4k', label: '4K UHD', spec: '3840×2160', note: 'Ultra HD Cinema' },
  { id: '1080p', label: '1080p FHD', spec: '1920×1080', note: 'Full HD Master' },
  { id: '720p', label: '720p HD', spec: '1280×720', note: 'Fast Preview' },
  { id: '360p', label: '360p Draft', spec: '640×360', note: 'Rapid Concept' },
] as const;

export const SAMPLE_PROMPTS = [
  {
    title: 'วัดร่องขุ่นยามรุ่งอรุณ',
    prompt: 'โดรนบินผ่านวัดสีขาววิจิตรตระการตากลางสายหมอกยามเช้า แสงอาทิตย์สีทองส่องกระทบสระน้ำสะท้อนเงาอย่างสงบงาม ระดับภาพยนตร์ 4K',
  },
  {
    title: 'รถสปอร์ตบนถนนสายฝน',
    prompt: 'A sleek silver sports coupe gliding along a rain-slicked mountain coastal highway at twilight, crisp water spray from tires, dynamic low-angle tracking shot',
  },
  {
    title: 'กาแฟดริปสโลว์โมชัน',
    prompt: 'Extreme macro close-up of hot golden water pouring smoothly over freshly roasted espresso grounds in a glass carafe, delicate aromatic steam rising in morning sunbeams',
  },
];
