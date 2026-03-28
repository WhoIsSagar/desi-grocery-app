export const theme = {
  colors: {
    primary: '#FF6B35',       // Saffron orange - desi identity
    primaryDark: '#E05520',
    primaryLight: '#FFB38A',
    secondary: '#2E7D32',     // Deep green - fresh produce
    secondaryLight: '#4CAF50',
    accent: '#FFC107',        // Turmeric yellow
    background: '#FFF8F5',    // Warm white
    surface: '#FFFFFF',
    card: '#FFFFFF',
    border: '#E8E0DB',
    text: '#1A1A1A',
    textSecondary: '#6B6B6B',
    textLight: '#9E9E9E',
    success: '#2E7D32',
    error: '#C62828',
    warning: '#F57F17',
    info: '#1565C0',
    white: '#FFFFFF',
    black: '#000000',
    grey: '#9E9E9E',
    lightGrey: '#F5F5F5',
  },
  fonts: {
    regular: 'System',
    medium: 'System',
    bold: 'System',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  borderRadius: {
    sm: 6,
    md: 12,
    lg: 20,
    full: 999,
  },
  shadows: {
    sm: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.08,
      shadowRadius: 4,
      elevation: 2,
    },
    md: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.12,
      shadowRadius: 8,
      elevation: 4,
    },
    lg: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.16,
      shadowRadius: 16,
      elevation: 8,
    },
  },
};

export const CATEGORIES = [
  { id: 'all', label: 'All', icon: '🛒' },
  { id: 'atta-rice', label: 'Atta & Rice', icon: '🌾' },
  { id: 'spices', label: 'Spices', icon: '🌶️' },
  { id: 'dal-lentils', label: 'Dal & Lentils', icon: '🫘' },
  { id: 'snacks', label: 'Snacks', icon: '🍿' },
  { id: 'dairy', label: 'Paneer & Dairy', icon: '🧀' },
  { id: 'frozen', label: 'Frozen Foods', icon: '🧊' },
  { id: 'beverages', label: 'Chai & Drinks', icon: '🍵' },
  { id: 'puja', label: 'Puja Items', icon: '🪔' },
  { id: 'fresh', label: 'Fresh Veggies', icon: '🥦' },
  { id: 'pickles', label: 'Pickles & Achaar', icon: '🫙' },
  { id: 'sweets', label: 'Mithai & Sweets', icon: '🍮' },
];

export const ORDER_STATUSES = {
  PLACED: 'placed',
  CONFIRMED: 'confirmed',
  PREPARING: 'preparing',
  OUT_FOR_DELIVERY: 'out_for_delivery',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
};

export const DELIVERY_AREAS = [
  'Brampton',
  'Mississauga',
  'Etobicoke',
  'Vaughan',
  'Malton',
  'Rexdale',
];

export const STORE_INFO = {
  name: 'Desi Grocer Brampton',
  phone: '+1 (905) 555-0100',
  email: 'orders@desigrocer.ca',
  address: '123 Bramalea Rd, Brampton, ON L6T 2W4',
  hours: 'Mon–Sun: 8am – 10pm',
  deliveryFee: 4.99,
  freeDeliveryAbove: 50,
  minOrderAmount: 20,
};
