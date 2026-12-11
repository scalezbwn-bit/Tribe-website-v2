import {
  CustomerTestimonial,
  EventEntry,
  FeaturedDish,
  MenuGroup,
  MerchItem,
  OrderableMenuItem,
  OrderVariant,
  RewardTierItem,
} from '../types';

export const BRAND_LOGO_FULL = {
  src: '/assets/aistudio/WhatsApp_Image_2026-12-05_at_11.43.42_PM_6be22d82.jpeg',
  alt: 'The Tribe Café & Dining — Eat. Vibe. Belong. logo',
};

export const BRAND_LOGO_HEADER = {
  src: '/assets/aistudio/WhatsApp_Image_2026-12-05_at_11.43.42_PM_6be22d82.jpeg',
  alt: 'The Tribe',
};

export const HERO_MEDIA = {
  src: '/src/assets/images/tribe_hero_dining_1796914990140.jpg',
  alt: 'Cozy contemporary evening interior of The Tribe with warm pendant lights, cushioned booths, and coffee bar',
};

export const CAFE_INFO = {
  name: 'The Tribe',
  tagline: 'Eat. Vibe. Belong.',
  phoneDisplay: '+91 82500 31771',
  phoneHref: 'tel:+918250031771',
  whatsappNumber: '918250031771',
  email: 'shamimkhan66051@gmail.com',
  addressLine1: 'Sundaram Building, More, Perbirhata',
  addressLine2: 'Sadharghat Road, Alisha (near Old LIC Office)',
  cityPin: 'Bardhaman, West Bengal 713103',
  hoursWeek: 'Mon – Fri & Sun: 1:00 PM – 11:00 PM',
  hoursSat: 'Saturday: 1:00 PM – 10:30 PM',
};

export const HERO_STATS = [
  {
    label: 'Opening Hours',
    value: '1:00 PM – 11:00 PM',
    detail: 'Sat: 1:00 PM – 10:30 PM · Open Daily',
  },
  {
    label: 'Location',
    value: 'Sundaram Building, Perbirhata',
    detail: 'Sadharghat Rd, Alisha, Bardhaman 713103',
  },
  {
    label: 'Order by Call',
    value: '+91 82500 31771',
    detail: 'Call & send delivery address on WhatsApp',
  },
  {
    label: 'Kitchen & Bar',
    value: 'Food & Beverages',
    detail: 'Continental, Chinese, Tandoor, Coffee & Mocktails',
  },
];

export const FEATURED_DISHES: FeaturedDish[] = [
  {
    id: 'creamy-alfredo-pasta',
    name: 'Penne Alfredo',
    category: 'Pasta, Pizza & Bites',
    originMeta: 'Pasta · Veg / Chicken',
    description:
      'Penne tossed in creamy parmesan white sauce with herbs and garlic notes (Veg ₹339 / Chicken ₹389).',
    tastingNotes: 'Aged parmesan, garlic herbs, cracked pepper',
    price: 339,
    image: '/src/assets/images/tribe_pasta_alfredo_1796914988935.jpg',
    imageAlt:
      'Creamy white sauce penne alfredo pasta with olives and herbs beside toasted garlic bread',
  },
  {
    id: 'pan-tossed-chilli-chicken',
    name: 'Chilli Chicken',
    category: 'Starters & Chinese',
    originMeta: 'Chinese Sides · Paneer / Chicken / Fish',
    description:
      'Wok-tossed chilli gravy or dry preparation with bell peppers, onions, and scallions (Paneer / Chicken ₹339 · Fish ₹459).',
    tastingNotes: 'Smoky wok sear, roasted garlic, green chilli',
    price: 339,
    image: '/src/assets/images/tribe_chilli_chicken_1796914987916.jpg',
    imageAlt:
      'Indo-Chinese pan-tossed chilli chicken with bell peppers and scallions on a dark stoneware platter',
  },
  {
    id: 'farmhouse-cheesy-pizza',
    name: 'Veg Farmhouse Pizza',
    category: 'Pasta, Pizza & Bites',
    originMeta: 'Pizza · Regular / Medium / Large',
    description:
      'Hand-stretched crust with fresh vegetables and mozzarella in Cheese Burst, Thin Crust, or Regular (₹269 / ₹379 / ₹479).',
    tastingNotes: 'Crisp crust, sweet basil, melted mozzarella',
    price: 269,
    image: '/src/assets/images/tribe_loaded_pizza_1796914991144.jpg',
    imageAlt: 'Freshly baked thin-crust cheesy farmhouse pizza on a timber serving board',
  },
];

export const LOUNGE_PILLARS = [
  {
    number: '01.',
    title: 'Multi-Cuisine Kitchen',
    body: 'From creamy continental pastas and thin-crust pizzas to wok-tossed Indo-Chinese starters and tandoor kebabs, every plate is cooked fresh to order.',
    metric: 'Veg & Non-Veg · Cooked to Order',
  },
  {
    number: '02.',
    title: 'Coffee Bar, Shakes & Coolers',
    body: 'Pair evening conversations with steaming cappuccinos, thick Belgian chocolate shakes, boba drinks, or tall mint mojito coolers muddled at the bar.',
    metric: 'Espresso · Thick Shakes · Fresh Mocktails',
  },
  {
    number: '03.',
    title: 'Eat. Vibe. Belong.',
    body: 'Situated at Sundaram Building near Old LIC Office, our warm lighting and cushioned booths welcome friends, families, and weekend gatherings.',
    metric: '1:00 PM – 11:00 PM · Sadharghat Road, Bardhaman',
  },
];

export const ABOUT_STORY = {
  headline: 'Built in Perbirhata as an everyday cafe and dining room.',
  lead: 'The Tribe started with a clear goal from its founders: give people in Bardhaman a calm, well-lit dining room where students, friends, and families can share a meal without feeling rushed.',
  pillars: [
    {
      title: 'The Founders’ Vision',
      text: 'Built at Sundaram Building, More, Perbirhata, the founders wanted a local room that pairs straightforward multi-cuisine cooking with comfortable booth seating for unhurried dining.',
    },
    {
      title: 'Why “Eat. Vibe. Belong.”',
      text: 'Food brings people to the table, warm lighting sets a relaxed pace, and attentive counter service makes every visit easy. That simple idea guides each plate and upcoming event at The Tribe.',
    },
    {
      title: 'Community & Upcoming Nights',
      text: 'Alongside daily service from 1:00 PM to 11:00 PM, the founders are planning local acoustic music evenings, open mics, and official TR!BE merchandise drops in Bardhaman.',
    },
  ],
};

export const EVENTS_DATA: EventEntry[] = [
  {
    id: 'acoustic-fridays',
    title: 'Acoustic Sessions at The Tribe',
    scheduleNote: 'Coming Soon · Friday Evenings',
    description:
      'Unplugged indie, Bengali folk-fusion, and acoustic guitar sets under warm pendant lights with special evening snack platters.',
    format: 'Live Music · Indoor Lounge',
  },
  {
    id: 'open-mic-poetry',
    title: 'Perbirhata Open Mic & Storytelling',
    scheduleNote: 'Coming Soon · Bi-Weekly Saturdays',
    description:
      'An intimate stage for local poets, storytellers, stand-up comics, and singer-songwriters across Bardhaman.',
    format: 'Community Stage · Open Entry',
  },
  {
    id: 'weekend-board-adda',
    title: 'Sunday Tabletop & Match Screenings',
    scheduleNote: 'Coming Soon · Sunday Afternoons',
    description:
      'Board game tables, group trivia, and big-screen sports nights paired with shareable fries, pizzas, and chilled mocktails.',
    format: 'Social Hangout · Group Tables',
  },
];

export const MERCH_DATA: MerchItem[] = [
  {
    id: 'tribe-heavyweight-tee',
    name: 'The TR!BE Heavyweight Crew Tee',
    category: 'Apparel · Limited Batch',
    price: 699,
    description:
      '240 GSM combed cotton relaxed-fit t-shirt featuring our espresso brown TR!BE chest mark and EAT. VIBE. BELONG. back print.',
    spec: 'Sizes S / M / L / XL · Off-White & Espresso',
    variant: 'tee',
  },
  {
    id: 'tribe-stoneware-mug',
    name: 'The Tribe Ceramic Dining Mug',
    category: 'Drinkware · In-Cafe Exclusive',
    price: 399,
    description:
      'Matte speckle stoneware 320 ml mug stamped with the TR!BE emblem, sized for morning filter coffee or evening chai.',
    spec: '320 ml · Microwave & Dishwasher Safe',
    variant: 'mug',
  },
  {
    id: 'tribe-canvas-tote',
    name: 'Eat. Vibe. Belong. Canvas Tote',
    category: 'Carry · Everyday Cotton',
    price: 349,
    description:
      'Heavy natural 12 oz canvas tote with reinforced shoulder straps built for campus books, vinyls, or daily errands around Bardhaman.',
    spec: '12 oz Natural Canvas · Espresso Screenprint',
    variant: 'tote',
  },
  {
    id: 'tribe-coaster-pack',
    name: 'The Tribe Cork Coaster & Sticker Set',
    category: 'Tabletop · Collectibles',
    price: 199,
    description:
      'Four laser-etched cork coasters paired with die-cut vinyl stickers of the TR!BE spoon-and-fork crest.',
    spec: '4 Coasters + 4 Matte Vinyl Stickers',
    variant: 'coaster',
  },
];

export const REWARD_CATALOG: RewardTierItem[] = [
  {
    id: 'merch-coaster-pack',
    title: 'The Tribe Cork Coaster & Sticker Set',
    category: 'Merchandise · Tabletop',
    tokenCost: 120,
    specLabel: '4 Coasters + 4 Matte Vinyl Stickers',
    description:
      'Claim a complimentary set of laser-etched cork coasters and die-cut TR!BE crest stickers once our first merch drop arrives.',
    comingSoon: true,
  },
  {
    id: 'merch-canvas-tote',
    title: 'Eat. Vibe. Belong. Canvas Tote',
    category: 'Merchandise · Carry',
    tokenCost: 200,
    specLabel: '12 oz Natural Canvas · Espresso Screenprint',
    description:
      'Redeem tokens for a heavy natural cotton tote with reinforced straps, launching soon at Sundaram Building.',
    comingSoon: true,
  },
  {
    id: 'merch-stoneware-mug',
    title: 'The Tribe Ceramic Dining Mug',
    category: 'Merchandise · Drinkware',
    tokenCost: 250,
    specLabel: '320 ml Matte Speckle Stoneware',
    description:
      'Bring home our matte ceramic mug stamped with the official TR!BE emblem when the merchandise counter opens.',
    comingSoon: true,
  },
  {
    id: 'merch-heavyweight-tee',
    title: 'The TR!BE Heavyweight Crew Tee',
    category: 'Merchandise · Apparel',
    tokenCost: 450,
    specLabel: '240 GSM Combed Cotton · S / M / L / XL',
    description:
      'Redeem accumulated tokens for our signature off-white and espresso relaxed-fit crew tee upon official drop.',
    comingSoon: true,
  },
];

export const FOOD_FILTER_GROUPS = [
  'All',
  'Appetizers',
  'Soup, Dimsum & Salads',
  'Tandoor',
  'Snacking & Pasta',
  'Pizza',
  'Noodles, Rice & Sides',
  'Indian Mains & Breads',
  'Chef Specials',
  'Sizzlers & Desserts',
];

export const BEVERAGE_FILTER_GROUPS = [
  'All',
  'Hot Brews',
  'Cold Beverages',
  'Boba Drinks',
  'Mocktails',
  'Cold Brew',
  'Iced Tea',
];

export const FOOD_MENU: MenuGroup[] = [
  {
    id: 'appetizers',
    title: 'Appetizers',
    filterGroup: 'Appetizers',
    layout: 'single',
    subSections: [
      {
        label: 'Non-Veg',
        dietary: 'nonveg',
        items: [
          { name: 'Chicken Popcorn', price: '259', dietary: 'nonveg' },
          { name: 'Chilli Basil Chicken', price: '289', dietary: 'nonveg' },
          { name: 'Fish Finger (6 Pcs)', price: '349', dietary: 'nonveg' },
          { name: 'Bhetki Fish Finger (4 Pcs)', price: '369', dietary: 'nonveg' },
          { name: 'Drums of Heaven (5 Pcs)', price: '299', dietary: 'nonveg' },
          { name: 'Fish & Chips', price: '359', dietary: 'nonveg' },
          { name: 'Gondhoraj Fish', price: '339', dietary: 'nonveg' },
          { name: 'Chicken Quesadilla', price: '299', dietary: 'nonveg' },
          { name: "Lemon Zaa'tar Chicken", price: '289', dietary: 'nonveg' },
          { name: 'Indonesian Chicken Skewers (5 Pcs)', price: '299', dietary: 'nonveg' },
          { name: 'Pan Fried Fish (6 Pcs)', price: '389', dietary: 'nonveg' },
          { name: 'Butter Garlic Prawns (8 Pcs)', price: '459', dietary: 'nonveg' },
        ],
      },
      {
        label: 'Veg',
        dietary: 'veg',
        items: [
          { name: 'French Fries', note: 'Salted / Peri Peri / Cheesy', price: '159 / 179 / 209', dietary: 'veg' },
          { name: 'Crispy Chilli Babycorn', price: '229', dietary: 'veg' },
          { name: 'Honey Chilli Potato', price: '209', dietary: 'veg' },
          { name: 'Cheese Garlic Bread (6 Pcs)', price: '239', dietary: 'veg' },
          { name: 'American Corn Salt & Pepper', price: '239', dietary: 'veg' },
          { name: 'Mushroom Salt & Pepper', price: '249', dietary: 'veg' },
        ],
      },
    ],
  },
  {
    id: 'soup',
    title: 'Soup',
    filterGroup: 'Soup, Dimsum & Salads',
    layout: 'matrix',
    columns: ['Veg', 'Chicken'],
    matrixRows: [
      { name: 'Hot & Sour', prices: [159, 189] },
      { name: 'Clear', prices: [139, 169] },
      { name: 'Manchow', prices: [169, 199] },
      { name: 'Cream of Mushroom', prices: [209, null] },
      { name: 'Cream of Chicken', prices: [null, 229] },
      { name: 'Tom Kha', prices: [239, 269] },
      { name: 'Miso Ramen Bowl', prices: [null, 319] },
      { name: 'Spicy Schezwan Ramen Bowl', prices: [null, 339] },
    ],
  },
  {
    id: 'dimsum',
    title: 'Dimsum',
    filterGroup: 'Soup, Dimsum & Salads',
    layout: 'single',
    subSections: [
      {
        items: [
          { name: 'Veg Crystal', price: '209', dietary: 'veg' },
          { name: 'Thai Basil Chicken', price: '229', dietary: 'nonveg' },
          { name: 'Prawn Hargao', price: '289', dietary: 'nonveg' },
          { name: 'Sriracha Chicken', price: '259', dietary: 'nonveg' },
        ],
      },
    ],
  },
  {
    id: 'salads',
    title: 'Salads',
    filterGroup: 'Soup, Dimsum & Salads',
    layout: 'single',
    subSections: [
      {
        items: [
          { name: 'Garden Fresh', price: '229', dietary: 'veg' },
          { name: 'Chicken Caesar Salad', price: '249', dietary: 'nonveg' },
          { name: 'Tribe Special', price: '259', dietary: 'nonveg' },
        ],
      },
    ],
  },
  {
    id: 'tandoor',
    title: 'Tandoor',
    filterGroup: 'Tandoor',
    layout: 'single',
    subSections: [
      {
        label: 'Non-Veg',
        dietary: 'nonveg',
        items: [
          { name: 'Chicken Tikka (6 Pcs)', price: '329', dietary: 'nonveg' },
          { name: 'Tribe Special (6 Pcs)', price: '339', dietary: 'nonveg' },
          { name: 'Chicken Reshmi (6 Pcs)', price: '359', dietary: 'nonveg' },
          { name: 'Murgh Malai Tikka (6 Pcs)', price: '419', dietary: 'nonveg' },
          { name: 'Mutton Galawati (5 Pcs)', price: '439', dietary: 'nonveg' },
          { name: 'Amritsari Fish Tikka (5 Pcs)', price: '439', dietary: 'nonveg' },
          { name: 'Chef Special Fish Tikka (5 Pcs)', price: '439', dietary: 'nonveg' },
          { name: 'Tandoori Prawns (8 Pcs)', price: '469', dietary: 'nonveg' },
          { name: 'Mutton Seekh (6 Pcs)', price: '469', dietary: 'nonveg' },
          { name: 'Chicken Seekh (6 Pcs)', price: '369', dietary: 'nonveg' },
          { name: 'Tandoori Chicken (Half / Full)', price: '369 / 579', dietary: 'nonveg' },
        ],
      },
      {
        label: 'Veg',
        dietary: 'veg',
        items: [
          { name: 'Paneer Tikka (6 Pcs)', price: '319', dietary: 'veg' },
          { name: 'Tribe Special Paneer Makhmali (6 Pcs)', price: '369', dietary: 'veg' },
          { name: 'Dahi Ke Sholey (5 Pcs)', price: '359', dietary: 'veg' },
        ],
      },
    ],
  },
  {
    id: 'snacking',
    title: 'Snacking',
    filterGroup: 'Snacking & Pasta',
    layout: 'single',
    subSections: [
      {
        items: [
          { name: 'Grilled Chicken Wrap', price: '249', dietary: 'nonveg' },
          { name: 'Chicken Kebab Wrap', price: '229', dietary: 'nonveg' },
          { name: 'Cheesy Chicken Overload Wrap', price: '289', dietary: 'nonveg' },
          { name: 'Paneer Tikka Wrap', price: '229', dietary: 'veg' },
          { name: 'Cheesy Paneer Overload Wrap', price: '289', dietary: 'veg' },
          { name: 'Paneer Tikka Sandwich', price: '229', dietary: 'veg' },
          { name: 'Grilled Chicken Sandwich', price: '229', dietary: 'nonveg' },
          { name: 'Chicken Club Sandwich', price: '269', dietary: 'nonveg' },
          { name: 'Crispy Chicken Burger', price: '229', dietary: 'nonveg' },
          { name: 'Grilled Chicken Burger', price: '239', dietary: 'nonveg' },
          { name: 'Tribe Special Burger', price: '269', dietary: 'nonveg' },
        ],
      },
    ],
  },
  {
    id: 'pasta',
    title: 'Pasta',
    filterGroup: 'Snacking & Pasta',
    layout: 'matrix',
    columns: ['Veg', 'Chicken'],
    matrixRows: [
      { name: 'Penne Alfredo', prices: [339, 389] },
      { name: 'Penne Arrabbiata', prices: [319, 369] },
      { name: 'Baked Tetrazzini', prices: [null, 479] },
      { name: 'Aglio-e-Olio', prices: [329, 379] },
      { name: 'Mac & Cheese', prices: [339, 389] },
      { name: 'Mixed Sauce', prices: [349, 399] },
      { name: 'Creamy Pesto', prices: [369, 419] },
    ],
  },
  {
    id: 'pizza',
    title: 'Pizza',
    filterGroup: 'Pizza',
    layout: 'matrix',
    columns: ['Regular', 'Medium', 'Large'],
    matrixRows: [
      { name: 'Veg Supreme', prices: [249, 359, 459], dietary: 'veg' },
      { name: 'Veg Farmhouse', prices: [269, 379, 479], dietary: 'veg' },
      { name: 'Tandoori Paneer Mania', prices: [299, 399, 499], dietary: 'veg' },
      { name: 'Peri Peri Paneer', prices: [289, 389, 499], dietary: 'veg' },
      { name: 'Paneer Makhni', prices: [299, 399, 499], dietary: 'veg' },
      { name: 'Chicken Mexicano', prices: [299, 399, 499], dietary: 'nonveg' },
      { name: 'Chicken Tikka', prices: [289, 389, 499], dietary: 'nonveg' },
      { name: 'Peri Peri Chicken', prices: [279, 379, 479], dietary: 'nonveg' },
      { name: "Meat O' Clock", prices: [339, 439, 549], dietary: 'nonveg' },
      { name: 'Fire Me Up', prices: [319, 419, 529], dietary: 'nonveg' },
      { name: 'Pollo Makhni', prices: [299, 399, 499], dietary: 'nonveg' },
      { name: 'Chicken Pepperoni', prices: [299, 399, 499], dietary: 'nonveg' },
    ],
    footerNotes: [
      { heading: 'Add Ons', items: ['Cheese', 'Chicken', 'Paneer', 'Veggies'] },
      { heading: 'Choice of Crust', items: ['Cheese Burst', 'Thin Crust', 'Regular'] },
    ],
  },
  {
    id: 'noodles',
    title: 'Noodles',
    filterGroup: 'Noodles, Rice & Sides',
    layout: 'matrix',
    columns: ['Veg', 'Non Veg', 'Mixed'],
    matrixRows: [
      { name: 'Wok Tossed Hakka', prices: [199, 249, 289] },
      { name: 'Chilli Garlic', prices: [219, 269, 319] },
      { name: 'Schezwan', prices: [209, 269, 299] },
      { name: 'Pad Thai', prices: [null, 289, null] },
    ],
  },
  {
    id: 'fried-rice',
    title: 'Fried Rice',
    filterGroup: 'Noodles, Rice & Sides',
    layout: 'matrix',
    columns: ['Veg', 'Non Veg', 'Mixed'],
    matrixRows: [
      { name: 'Kolkata Style', prices: [199, 259, 299] },
      { name: 'Thai Basil', prices: [229, 289, 339] },
      { name: 'Schezwan', prices: [209, 269, 319] },
      { name: 'Burnt Garlic', prices: [229, 299, 339] },
    ],
  },
  {
    id: 'sides',
    title: 'Sides',
    filterGroup: 'Noodles, Rice & Sides',
    layout: 'matrix',
    columns: ['Paneer', 'Chicken', 'Fish'],
    matrixRows: [
      { name: 'Schezwan', prices: [349, 349, 469] },
      { name: 'Kung Pao', prices: [369, 369, 489] },
      { name: 'Chilli', prices: [339, 339, 459] },
      { name: 'Hot Garlic', prices: [359, 359, 479] },
      { name: 'Hunan', prices: [null, 379, 499] },
      { name: 'Sweet & Sour', prices: [null, 359, 479] },
    ],
  },
  {
    id: 'indian-rice',
    title: 'Indian Rice',
    filterGroup: 'Indian Mains & Breads',
    layout: 'single',
    subSections: [
      {
        items: [
          { name: 'Steam Rice', price: '129', dietary: 'veg' },
          { name: 'Jeera Rice', price: '189', dietary: 'veg' },
          { name: 'Veg Pulao', price: '209', dietary: 'veg' },
          { name: 'Green Peas Pulao', price: '229', dietary: 'veg' },
          { name: 'Tribe Special Chicken Pulao', price: '299', dietary: 'nonveg' },
        ],
      },
    ],
  },
  {
    id: 'indian-bread',
    title: 'Indian Bread',
    filterGroup: 'Indian Mains & Breads',
    layout: 'single',
    subSections: [
      {
        items: [
          { name: 'Butter Tandoori Roti', price: '59', dietary: 'veg' },
          { name: 'Plain Naan', price: '69', dietary: 'veg' },
          { name: 'Butter Naan', price: '79', dietary: 'veg' },
          { name: 'Garlic Naan', price: '99', dietary: 'veg' },
          { name: 'Cheese Garlic Naan', price: '129', dietary: 'veg' },
          { name: 'Masala Kulcha', price: '119', dietary: 'veg' },
        ],
      },
    ],
  },
  {
    id: 'accompaniments',
    title: 'Accompaniments',
    filterGroup: 'Indian Mains & Breads',
    layout: 'single',
    subSections: [
      {
        items: [
          { name: 'Green Salad', price: '89', dietary: 'veg' },
          { name: 'Onion Salad', price: '89', dietary: 'veg' },
        ],
      },
    ],
  },
  {
    id: 'main-course',
    title: 'Main Course',
    filterGroup: 'Indian Mains & Breads',
    layout: 'single',
    subSections: [
      {
        label: 'Non-Veg',
        dietary: 'nonveg',
        items: [
          { name: 'Chicken Kosha', price: '289', dietary: 'nonveg' },
          { name: 'Cafe Special Butter Chicken', price: '419', dietary: 'nonveg' },
          { name: 'Chicken Tikka Masala', price: '399', dietary: 'nonveg' },
          { name: 'Kadai Chicken', price: '309', dietary: 'nonveg' },
          { name: 'Chicken Lababdar', price: '339', dietary: 'nonveg' },
          { name: 'Chicken Bharta', price: '289', dietary: 'nonveg' },
          { name: 'Chicken Keema Masala', price: '399', dietary: 'nonveg' },
          { name: 'Bhuna Mutton', price: '549', dietary: 'nonveg' },
          { name: 'Mutton Kosha', price: '529', dietary: 'nonveg' },
          { name: 'Golbari Style Mutton', price: '549', dietary: 'nonveg' },
        ],
      },
      {
        label: 'Veg',
        dietary: 'veg',
        items: [
          { name: 'Mixed Veg', price: '249', dietary: 'veg' },
          { name: 'Dal Makhani', price: '289', dietary: 'veg' },
          { name: 'Paneer Tikka Masala', price: '359', dietary: 'veg' },
          { name: 'Paneer Butter Masala', price: '369', dietary: 'veg' },
          { name: 'Kadai Paneer', price: '319', dietary: 'veg' },
          { name: 'Mushroom Masala', price: '339', dietary: 'veg' },
        ],
      },
    ],
  },
  {
    id: 'chef-specials',
    title: 'Chef Specials',
    filterGroup: 'Chef Specials',
    layout: 'single',
    subSections: [
      {
        items: [
          {
            name: 'Chicken Steak',
            note: 'In pepper mushroom / peri peri sauce with mashed potato / herbed rice & sautéed veggies',
            price: '419',
          },
          {
            name: 'Pan Seared Fish',
            note: 'In lemon butter / capers sauce with mashed potato / herbed rice & sautéed veggies',
            price: '529',
          },
          {
            name: 'Ala Kiev',
            note: 'Chicken Kiev stuffed with rich garlic herb butter and served with mashed veggies and sautéed peas',
            price: '349',
          },
          {
            name: 'Non Veg Chelow Kebab',
            note: 'Succulent seekh kebabs served with buttered rice, roasted tomato and fried egg; a wholesome feast',
            price: '529',
          },
          {
            name: 'Cheese Stuffed Bhetki',
            note: 'Bhetki fillet stuffed with cheese, fried to perfection & served with crispy fries & classic tartar sauce',
            price: '419',
          },
          {
            name: 'Thai Curry (Red / Green)',
            note: 'A silky, warming curry simmered in coconut cream with seasonal vegetables, and served with steamed rice',
            price: '439',
          },
          {
            name: 'Tribe Special',
            note: 'A surprise delicacy, crafted with patience, the finest ingredients, and lots of love',
            price: '519',
          },
        ],
      },
    ],
  },
  {
    id: 'sizzlers',
    title: 'Sizzlers',
    filterGroup: 'Sizzlers & Desserts',
    layout: 'single',
    subSections: [
      {
        items: [
          { name: 'Oriental Non Veg Sizzler', price: '519', dietary: 'nonveg' },
          { name: 'Chicken Steak Sizzler', price: '519', dietary: 'nonveg' },
          { name: 'Chicken Kebab Sizzler', price: '519', dietary: 'nonveg' },
          { name: 'Oriental Veg Sizzler', price: '469', dietary: 'veg' },
        ],
      },
    ],
  },
  {
    id: 'desserts',
    title: 'Desserts',
    filterGroup: 'Sizzlers & Desserts',
    layout: 'single',
    subSections: [
      {
        items: [
          { name: 'Sizzling Brownie', price: '259' },
          { name: 'Brownie', price: '129' },
          { name: 'Brownie With Ice Cream', price: '189' },
          { name: 'Blueberry Cheesecake', price: '229' },
          { name: 'Tribe Special', price: '259' },
          { name: 'Biscoff Cheesecake', price: '299' },
          { name: 'Ice Cream', price: '89' },
          { name: 'Waffle With Icecream', note: 'Classic Butter / Nutella / Chocolate', price: '199' },
        ],
      },
    ],
  },
];

export const BEVERAGE_MENU: MenuGroup[] = [
  {
    id: 'hot-brews',
    title: 'Hot Brews',
    filterGroup: 'Hot Brews',
    layout: 'single',
    subSections: [
      {
        label: 'Artisanal Teas',
        items: [
          { name: 'Blue Tea', price: '109' },
          { name: 'Green Tea', price: '99' },
          { name: 'Lemon Ginger Tea', price: '119' },
          { name: 'Darjeeling Tea', price: '129' },
          { name: 'Earl Grey', price: '149' },
        ],
      },
      {
        label: 'Espresso & Lattes',
        items: [
          { name: 'Americano', price: '99' },
          { name: 'Cappuccino', price: '149' },
          { name: 'Mocha', price: '169' },
          { name: 'Irish Coffee', price: '179' },
          { name: 'Cinnamon Latte', price: '189' },
          { name: 'Vanilla Latte', price: '189' },
          { name: 'Hazelnut Latte', price: '189' },
          { name: 'Butterscotch Latte', price: '189' },
          { name: 'Biscoff Latte', price: '249' },
          { name: 'Caramel Latte', price: '189' },
        ],
      },
      {
        label: 'Hot Chocolate',
        items: [
          { name: 'Classic Hot Chocolate', price: '269' },
          { name: 'Hazelnut Hot Chocolate', price: '289' },
        ],
      },
    ],
  },
  {
    id: 'cold-beverages',
    title: 'Cold Beverages',
    filterGroup: 'Cold Beverages',
    layout: 'single',
    subSections: [
      {
        items: [
          { name: 'Espresso Affogato', price: '149' },
          { name: 'Choco Brownie Smoothie', price: '189' },
          { name: 'Cold Coffee', price: '159' },
          { name: 'Citrus Americano', price: '169' },
          { name: 'Vietnamese Iced Coffee', price: '229' },
          { name: 'Hazelnut Cold Coffee', price: '179' },
          { name: 'Cookie Caramel Iced Coffee', price: '219' },
          { name: 'Brownie Affogato', price: '199' },
          {
            name: 'Ice Cream Shakes',
            note: 'Vanilla / Chocolate / Strawberry / Butterscotch',
            price: '189',
          },
          { name: 'Lotus Biscoff Shake', price: '269' },
          { name: 'Hazelnut Nutella Shake', price: '269' },
        ],
      },
    ],
  },
  {
    id: 'boba-drinks',
    title: 'Boba Drinks',
    filterGroup: 'Boba Drinks',
    layout: 'single',
    subSections: [
      {
        items: [
          { name: 'Cookies N Cream', price: '229' },
          { name: 'Taro Milk', price: '259' },
          { name: 'French Vanilla', price: '229' },
          { name: 'Hazelnut Cream', price: '229' },
          { name: 'Mint N Berry', price: '199' },
          { name: 'Watermelon N Lychee', price: '199' },
          { name: 'Strawberry N Lychee', price: '199' },
        ],
      },
    ],
  },
  {
    id: 'mocktails',
    title: 'Mocktails',
    filterGroup: 'Mocktails',
    layout: 'single',
    subSections: [
      {
        items: [
          { name: 'Berry Lychee Fizz', note: 'Strawberry | Lychee', price: '199' },
          { name: 'Mango Chilli', note: 'Mango | Jalapeno | Lychee', price: '229' },
          { name: 'Blue Lagoon', note: 'Blue Curacao | Mint | Lime', price: '169' },
          { name: 'Aam Panna', note: 'Raw Mango Pulp | Mint | Lime', price: '149' },
          { name: 'Mango Peach', note: 'Mango | Peach | Lime', price: '189' },
          { name: 'Virgin Mojito', note: 'Mint | Lime', price: '159' },
          { name: 'Passionfruit Picante', note: 'Passionfruit | Jalapeno | Lime', price: '179' },
          { name: 'Appletini', note: 'Green Apple | Cucumber | Lime', price: '189' },
          { name: 'Tropical Tang', note: 'Kiwi | Triple Sec | Ginger Ale', price: '199' },
          { name: 'Sparkling Blueberry', note: 'Blueberry | Blackcurrant | Lime', price: '189' },
          { name: 'Vibe Tribe', note: 'Orange | Lychee | Lime', price: '259' },
          { name: 'Lavender Blossom', note: 'Lychee | Lavender | Lime', price: '189' },
        ],
      },
    ],
  },
  {
    id: 'cold-brew',
    title: 'Cold Brew',
    filterGroup: 'Cold Brew',
    layout: 'single',
    subSections: [
      {
        items: [
          { name: 'Pistachio Iced Latte', price: '259' },
          { name: 'Mango Iced Latte', price: '199' },
          { name: 'Blueberry Iced Latte', price: '199' },
          { name: 'Strawberry Iced Latte', price: '199' },
          { name: 'Classic Iced Latte', price: '199' },
        ],
      },
    ],
  },
  {
    id: 'iced-tea',
    title: 'Iced Tea',
    filterGroup: 'Iced Tea',
    layout: 'single',
    subSections: [
      {
        items: [
          { name: 'Peach Iced Tea', price: '159' },
          { name: 'Lemon Iced Tea', price: '159' },
          { name: 'Watermelon Iced Tea', price: '159' },
          { name: 'Strawberry Iced Tea', price: '159' },
        ],
      },
    ],
  },
];

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function getMenuItemId(
  menuKind: 'food' | 'beverages',
  groupId: string,
  itemName: string
): string {
  return `${menuKind}-${groupId}-${slugify(itemName)}`;
}

function buildVariants(
  item: { name: string; price: string; note?: string },
  baseId: string
): OrderVariant[] {
  if (!item.price.includes('/')) {
    const numeric = Number(item.price.trim());
    return [
      {
        key: `${baseId}::std`,
        label: 'Regular',
        price: Number.isFinite(numeric) ? numeric : 0,
      },
    ];
  }
  const prices = item.price
    .split('/')
    .map((p) => Number(p.trim()))
    .filter((p) => Number.isFinite(p));
  let labels: string[] = [];
  if (item.note && item.note.includes('/')) {
    labels = item.note.split('/').map((l) => l.trim());
  } else if (item.name.includes('(') && item.name.includes('/')) {
    labels = item.name
      .slice(item.name.indexOf('(') + 1, item.name.indexOf(')'))
      .split('/')
      .map((l) => l.trim());
  }
  return prices.map((price, idx) => {
    const label = labels[idx] || `Option ${idx + 1}`;
    return {
      key: `${baseId}::${slugify(label)}`,
      label,
      price,
    };
  });
}

function flattenMenuGroups(
  groups: MenuGroup[],
  menuKind: 'food' | 'beverages'
): OrderableMenuItem[] {
  const list: OrderableMenuItem[] = [];
  for (const group of groups) {
    if (group.layout === 'single' && group.subSections) {
      for (const sub of group.subSections) {
        for (const item of sub.items) {
          const id = `${menuKind}-${group.id}-${slugify(item.name)}`;
          list.push({
            id,
            menuKind,
            groupTitle: group.title,
            filterGroup: group.filterGroup,
            name: item.name,
            dietary: item.dietary || sub.dietary,
            note: item.note,
            variants: buildVariants(item, id),
          });
        }
      }
    } else if (group.layout === 'matrix' && group.columns && group.matrixRows) {
      for (const row of group.matrixRows) {
        const id = `${menuKind}-${group.id}-${slugify(row.name)}`;
        const variants: OrderVariant[] = [];
        row.prices.forEach((rawPrice, idx) => {
          if (rawPrice !== null) {
            const numeric = Number(rawPrice);
            const label = group.columns?.[idx] || `Option ${idx + 1}`;
            if (Number.isFinite(numeric)) {
              variants.push({
                key: `${id}::${slugify(label)}`,
                label,
                price: numeric,
              });
            }
          }
        });
        if (variants.length > 0) {
          list.push({
            id,
            menuKind,
            groupTitle: group.title,
            filterGroup: group.filterGroup,
            name: row.name,
            dietary: row.dietary,
            note: row.note,
            variants,
          });
        }
      }
    }
  }
  return list;
}

export const ORDERABLE_ITEMS: OrderableMenuItem[] = [
  ...flattenMenuGroups(FOOD_MENU, 'food'),
  ...flattenMenuGroups(BEVERAGE_MENU, 'beverages'),
];

export const PAYMENT_OPTIONS = [
  {
    id: 'upi-qr' as const,
    label: 'Payment QR (UPI)',
    detail: 'Pay exact billing amount via UPI QR code',
  },
  {
    id: 'upi-doorstep' as const,
    label: 'UPI Scanner at Doorstep',
    detail: 'Scan delivery rider UPI QR upon arrival',
  },
  {
    id: 'cod' as const,
    label: 'Cash on Delivery',
    detail: 'Pay total billing amount in cash at delivery',
  },
];

export function calculateTokensForBill(amount: number): number {
  if (!Number.isFinite(amount) || amount < 500) return 0;
  return Math.floor(amount / 500) * 20;
}

export function getTierDetails(lifetimeEarned: number): {
  name: string;
  nextTierName: string | null;
  tokensToNext: number;
  perkNote: string;
} {
  if (lifetimeEarned >= 500) {
    return {
      name: 'Tribe Insider',
      nextTierName: null,
      tokensToNext: 0,
      perkNote: 'First access when TR!BE Merchandise drops open for token claims.',
    };
  }
  if (lifetimeEarned >= 200) {
    return {
      name: 'Tribe Regular',
      nextTierName: 'Tribe Insider',
      tokensToNext: 500 - lifetimeEarned,
      perkNote: 'Save TR!BE Tokens from meals and feedback toward upcoming café merchandise.',
    };
  }
  return {
    name: 'Newcomer',
    nextTierName: 'Tribe Regular',
    tokensToNext: 200 - lifetimeEarned,
    perkNote:
      'Earn 20 Tokens for every ₹500 spent (₹500+ bills) and 5 Tokens per feedback toward upcoming TR!BE Merchandise.',
  };
}

export const VISITOR_TESTIMONIALS: CustomerTestimonial[] = [
  {
    id: 'anirban-chatterjee',
    guestName: 'Anirban Chatterjee',
    guestContext: 'Burdwan University Postgrad · Evening Regular',
    rating: 5,
    visitDate: 'November 2026',
    orderedItem: 'Penne Alfredo & Vietnamese Iced Coffee',
    category: 'dining',
    categoryLabel: 'Food & Kitchen',
    featured: true,
    quote:
      'Used to settle for rushed roadside snacks near Birhata More before discovering Sundaram Building. The booths here give you space to actually talk over creamy Chicken Penne Alfredo and Vietnamese Iced Coffee without anyone hurrying your table.',
  },
  {
    id: 'rituparna-sen',
    guestName: 'Rituparna Sen',
    guestContext: 'Perbirhata Resident · Family Dinner',
    rating: 5,
    visitDate: 'November 2026',
    orderedItem: 'Gondhoraj Fish & Veg Farmhouse Pizza',
    category: 'dining',
    categoryLabel: 'Food & Kitchen',
    quote:
      'Brought my parents from Sadharghat Road for an early dinner. The Gondhoraj Fish had clean citrus aroma without masking the batter crunch, and the thin-crust Veg Farmhouse arrived hot straight from the kitchen.',
  },
  {
    id: 'soumyadip-roy',
    guestName: 'Soumyadip Roy',
    guestContext: 'Alisha Architect · Coffee Bar Guest',
    rating: 5,
    visitDate: 'October 2026',
    orderedItem: 'Biscoff Latte & Taro Milk Boba',
    category: 'beverages',
    categoryLabel: 'Coffee & Bar',
    quote:
      'Hard to find balanced espresso and proper boba drinks in Bardhaman without travelling out of town. I drop into Sundaram Building around 5 PM for a Biscoff Latte—warm, smooth, and consistently poured.',
  },
  {
    id: 'shreya-banerjee',
    guestName: 'Shreya Banerjee',
    guestContext: 'Kanchannagar · Weekend Group Table',
    rating: 4,
    visitDate: 'October 2026',
    orderedItem: 'Chilli Chicken & Vibe Tribe Mocktail',
    category: 'ambience',
    categoryLabel: 'Lounge & Vibe',
    quote:
      'Booked a booth for six on a Saturday evening. Warm pendant lights make the room feel relaxed even when tables fill up, and the Vibe Tribe orange-lychee mocktail paired well with dry Chilli Chicken.',
  },
  {
    id: 'debjyoti-mukherjee',
    guestName: 'Debjyoti Mukherjee',
    guestContext: 'Golapbag · Late-Evening Diner',
    rating: 5,
    visitDate: 'September 2026',
    orderedItem: 'Oriental Non Veg Sizzler & Sizzling Brownie',
    category: 'ambience',
    categoryLabel: 'Lounge & Vibe',
    quote:
      'Having a calm dine-in spot near Old LIC Office open until 11 PM changes weeknight plans completely. Portion sizes on the Oriental Sizzler easily feed two, and finishing with the Sizzling Brownie is a ritual now.',
  },
];

