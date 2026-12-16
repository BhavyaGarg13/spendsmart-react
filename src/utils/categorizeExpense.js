export const CATEGORIES = [
  'Food',
  'Groceries',
  'Transport',
  'Shopping',
  'Entertainment',
  'Bills',
  'Health',
  'Education',
  'Other'
];

const KEYWORDS = {
  Food: [
    'zomato',
    'swiggy',
    'dominos',
    'mcdonald',
    'starbucks',
    'cafe',
    'restaurant'
  ],
  Groceries: [
    'blinkit',
    'zepto',
    'bigbasket',
    'dmart'
  ],
  Transport: [
    'uber',
    'ola',
    'rapido',
    'irctc',
    'metro',
    'petrol',
    'fuel'
  ],
  Shopping: [
    'amazon',
    'flipkart',
    'myntra',
    'ajio'
  ],
  Entertainment: [
    'netflix',
    'spotify',
    'hotstar',
    'bookmyshow',
    'prime'
  ],
  Bills: [
    'jio',
    'airtel',
    'electricity',
    'broadband',
    'recharge'
  ],
  Health: [
    'pharmeasy',
    'apollo',
    '1mg',
    'pharmacy'
  ],
  Education: [
    'udemy',
    'coursera',
    'unacademy',
    'tuition'
  ]
};

export const categorizeExpense = (merchant) => {
  const value = String(merchant || '').trim().toLowerCase();

  if (!value) return 'Other';

  for (const [category, words] of Object.entries(KEYWORDS)) {
    if (
      words.some((word) =>
        new RegExp(
          `\\b${word.replace(/[.*+?^${}()|[\\]\\]/g, '\\$&')}\\b`,
          'i'
        ).test(value)
      )
    ) {
      return category;
    }
  }

  return 'Other';
};

export const categoryIcon = {
  Food: 'Utensils',
  Groceries: 'ShoppingBasket',
  Transport: 'TrainFront',
  Shopping: 'ShoppingBag',
  Entertainment: 'Clapperboard',
  Bills: 'ReceiptText',
  Health: 'HeartPulse',
  Education: 'GraduationCap',
  Other: 'CircleEllipsis'
};