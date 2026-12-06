export interface BrandItem {
  id: 'kingu-kongu' | 'kingu-ramen' | 'lucky-kong' | 'double-cheese-please';
  name: string;
  titleLines: string[];
  category: string;
  description: string;
  url: string;
  image: string;
  imageWidth: number;
  imageHeight: number;
  alt: string;
}

export interface NavItem {
  label: string;
  href: string;
  route?: 'home' | 'careers';
  sectionId?: 'home' | 'about' | 'brands';
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'HOME', href: '#home', route: 'home', sectionId: 'home' },
  { label: 'ABOUT', href: '#about', route: 'home', sectionId: 'about' },
  { label: 'OUR BRANDS', href: '#brands', route: 'home', sectionId: 'brands' },
  { label: 'CAREERS', href: '/careers', route: 'careers' },
];

export const BRANDS: BrandItem[] = [
  {
    id: 'kingu-kongu',
    name: 'Kingu Kongu',
    titleLines: ['KINGU', 'KONGU'],
    category: 'Japanese Izakaya',
    description: 'Modern Japanese grill & social dining experience.',
    url: 'https://kingu-kongu.vercel.app/',
    image: '/assets/brands/kingu-kongu-outlet.png',
    imageWidth: 628,
    imageHeight: 616,
    alt: 'Kingu Kongu illuminated exterior signage and dining entrance',
  },
  {
    id: 'kingu-ramen',
    name: 'Kingu Ramen',
    titleLines: ['KINGU', 'RAMEN'],
    category: 'Artisanal Ramen',
    description: 'Crafted broths and authentic Japanese noodle bowls.',
    url: 'https://kingu-ramen-mu.vercel.app',
    image: '/assets/brands/kingu-ramen-outlet.png',
    imageWidth: 628,
    imageHeight: 616,
    alt: 'Kingu Ramen storefront signboard and welcoming entrance',
  },
  {
    id: 'lucky-kong',
    name: 'Lucky Kong',
    titleLines: ['LUCKY', 'KONG'],
    category: 'Modern Asian',
    description: 'Bold Asian comfort plates served with contemporary flair.',
    url: 'https://lucky-kong.vercel.app/',
    image: '/assets/brands/lucky-kong-outlet.png',
    imageWidth: 628,
    imageHeight: 616,
    alt: 'Lucky Kong contemporary Japanese shoji dining booths and warm pendant lighting',
  },
  {
    id: 'double-cheese-please',
    name: 'Double Cheese Please',
    titleLines: ['DOUBLE', 'CHEESE', 'PLEASE'],
    category: 'Comfort Dining',
    description: 'Indulgent modern comfort classics built for everyday crowds.',
    url: 'https://double-cheese-please.vercel.app/',
    image: '/assets/brands/double-cheese-please-outlet.png',
    imageWidth: 628,
    imageHeight: 616,
    alt: 'Double Cheese Please illuminated counter signage and menu board',
  },
];

export const CAREERS_MEDIA = {
  homepageTeam: {
    src: '/assets/careers/team-kong-crew.jpg',
    width: 1264,
    height: 848,
    alt: 'The Kong Group crew member in Kingu Kongu staff uniform inside the dining room',
  },
  heroTeam: {
    src: '/assets/careers/team-kong-crew.jpg',
    width: 1264,
    height: 848,
    alt: 'The Kong Group crew member in Kingu Kongu staff uniform inside the dining room',
  },
};

export const SOCIAL_LINKS = {
  instagramUrl: 'https://www.instagram.com/thekonggroup.my/',
  instagramHandle: '@thekonggroup.my',
};

export const CRM_DASHBOARD_URL =
  'https://the-kong-group-crm.vercel.app/#dashboard';
