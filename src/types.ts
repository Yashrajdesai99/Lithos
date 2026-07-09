export type Category =
  | 'Processors'
  | 'Graphics Cards'
  | 'RAM'
  | 'Motherboards'
  | 'Storage'
  | 'Monitors'
  | 'Keyboards'
  | 'Mouse'
  | 'Cabinets'
  | 'CPU Coolers'
  | 'Power Supplies'
  | 'Headsets'
  | 'Routers'
  | 'Consoles'
  | 'Printers'
  | 'Combos'
  | 'Accessories';

export interface Review {
  id: string;
  user: string;
  rating: number;
  comment: string;
  date: string;
}

export interface QuestionAnswer {
  id: string;
  question: string;
  answer: string;
}

export interface Product {
  id: string;
  name: string;
  category: Category;
  brand: string;
  price: number;
  originalPrice: number;
  lowestPrice: number;
  discountPercentage: number;
  image: string;
  stockAvailability: boolean;
  rating: number;
  reviewsCount: number;
  specifications: Record<string, string | number | boolean>;
  benchmarks?: Record<string, number>;
  reviews: Review[];
  qnas: QuestionAnswer[];
  lastPrice?: number;
  lastChange?: number;
  lastChangeDirection?: 'up' | 'down';
  lastChangeTime?: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface SavedBuild {
  id: string;
  name: string;
  purpose: string;
  budget: number;
  components: Record<string, Product>;
  createdAt: string;
}

export interface CompatibilityError {
  type: 'error' | 'warning';
  message: string;
}

export interface CompatibilityResult {
  compatible: boolean;
  issues: CompatibilityError[];
}
