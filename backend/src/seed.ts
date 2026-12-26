import bcrypt from 'bcryptjs';
import { env } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { Category } from './models/Category.js';
import { MenuItem } from './models/MenuItem.js';
import { RestaurantInfo } from './models/RestaurantInfo.js';
import { User } from './models/User.js';
import { Reservation } from './models/Reservation.js';
import { Order } from './models/Order.js';
import { AuditLog } from './models/AuditLog.js';

export const SEED_CATEGORIES = [
  {
    name: 'Chicken Mandi',
    slug: 'chicken-mandi',
    description: 'Slow-cooked saffron basmati rice platters topped with spiced Arabian roasted chicken and toasted nuts.',
    image: '/images/chicken-mandi.jpg',
    sortOrder: 1,
  },
  {
    name: 'Mutton Mandi',
    slug: 'mutton-mandi',
    description: 'Tender braised mutton served over aromatic whole-spice rice with traditional accompaniments.',
    image: '/images/mutton-mandi.jpg',
    sortOrder: 2,
  },
  {
    name: 'Al Faham',
    slug: 'al-faham',
    description: 'Charcoal-grilled chicken steeped in Arabian spices, citrus, and garlic, finished over live embers.',
    image: '/images/al-faham.jpg',
    sortOrder: 3,
  },
  {
    name: 'BBQ Chicken',
    slug: 'bbq-chicken',
    description: 'Smoky skewered and flame-charred chicken cuts served with house-style dips and warm flatbread.',
    image: '/images/bbq-chicken.jpg',
    sortOrder: 4,
  },
  {
    name: 'Grilled Chicken',
    slug: 'grilled-chicken',
    description: 'Juicy herb-and-sumac grilled preparations plated with charred vegetables and yogurt sauces.',
    image: '/images/grilled-chicken.jpg',
    sortOrder: 5,
  },
  {
    name: 'Starters',
    slug: 'starters',
    description: 'Warm and chilled mezze classics crafted for sharing around the table before the main platter.',
    image: '/images/starters.jpg',
    sortOrder: 6,
  },
  {
    name: 'Rice Dishes',
    slug: 'rice-dishes',
    description: 'Fragrant Arabian and Indo-Arabic spiced rice bowls infused with cardamom, loomi, and saffron.',
    image: '/images/rice-dishes.jpg',
    sortOrder: 7,
  },
  {
    name: 'Desserts',
    slug: 'desserts',
    description: 'Golden pastry and nut-crowned sweets designed to close the evening on a warm, aromatic note.',
    image: '/images/desserts.jpg',
    sortOrder: 8,
  },
];

export const SEED_MENU_ITEMS = [
  // Chicken Mandi
  {
    name: 'Classic Chicken Mandi',
    slug: 'classic-chicken-mandi',
    categorySlug: 'chicken-mandi',
    shortDescription: 'Sample entry — saffron basmati rice topped with slow-roasted spiced chicken and toasted almonds.',
    description:
      'Editable sample description: Aromatic long-grain rice layered with whole cardamom, cloves, and dried lime, crowned with tender charcoal-finished chicken, crispy onions, raisins, and roasted almonds. Served with tomato chutney and garlic dip. Please confirm final recipe and price with the restaurant owner.',
    priceInr: 280,
    image: '/images/chicken-mandi.jpg',
    isVegetarian: false,
    spiceLevel: 'mild',
    servingSize: 'Quarter / Single (Sample)',
    prepTimeMinutes: 25,
    isFeatured: true,
    isSignature: true,
    tags: ['Signature', 'Sample Price'],
    allergens: ['Tree nuts', 'Dairy'],
    sortOrder: 1,
  },
  {
    name: 'Royal Half Chicken Mandi',
    slug: 'royal-half-chicken-mandi',
    categorySlug: 'chicken-mandi',
    shortDescription: 'Sample sharing platter featuring half slow-roasted chicken over spiced dual-tone rice.',
    description:
      'Editable sample description: Generous sharing platter prepared for two, featuring a whole half chicken glazed in warm Arabian spices resting atop saffron and ivory basmati rice. Final portion details and INR pricing require owner confirmation.',
    priceInr: 520,
    image: '/images/chicken-mandi.jpg',
    isVegetarian: false,
    spiceLevel: 'medium',
    servingSize: 'Serves 2 (Sample)',
    prepTimeMinutes: 30,
    isFeatured: true,
    isSignature: false,
    tags: ['Sharing Platter', 'Sample Price'],
    allergens: ['Tree nuts'],
    sortOrder: 2,
  },
  {
    name: 'Al Faham Chicken Mandi',
    slug: 'al-faham-chicken-mandi',
    categorySlug: 'chicken-mandi',
    shortDescription: 'Sample fusion platter pairing smoky charcoal Al Faham chicken with fragrant Mandi rice.',
    description:
      'Editable sample description: Char-grilled Al Faham quarter laid over slow-steamed Mandi rice with fried shallots and roasted cashews. Replace with verified restaurant specification before launch.',
    priceInr: 340,
    image: '/images/al-faham.jpg',
    isVegetarian: false,
    spiceLevel: 'medium',
    servingSize: 'Single (Sample)',
    prepTimeMinutes: 25,
    isFeatured: false,
    isSignature: false,
    tags: ['Smoky', 'Sample Price'],
    allergens: ['Tree nuts'],
    sortOrder: 3,
  },
  // Mutton Mandi
  {
    name: 'Signature Mutton Mandi',
    slug: 'signature-mutton-mandi',
    categorySlug: 'mutton-mandi',
    shortDescription: 'Sample entry — slow-braised tender mutton over aromatic saffron Mandi rice.',
    description:
      'Editable sample description: Fall-off-the-bone mutton gently simmered with bay leaf, cinnamon bark, cardamom, and black lime, served over fragrant rice garnished with pine nuts and crisp onions. Unverified sample pricing for demonstration.',
    priceInr: 440,
    image: '/images/mutton-mandi.jpg',
    isVegetarian: false,
    spiceLevel: 'mild',
    servingSize: 'Single (Sample)',
    prepTimeMinutes: 35,
    isFeatured: true,
    isSignature: true,
    tags: ['Signature', 'Sample Price'],
    allergens: ['Tree nuts'],
    sortOrder: 1,
  },
  {
    name: 'Mutton Juicy Mandi Platter',
    slug: 'mutton-juicy-mandi-platter',
    categorySlug: 'mutton-mandi',
    shortDescription: 'Sample house-style rich mutton preparation paired with spiced sharing rice.',
    description:
      'Editable sample description: Succulent braised lamb cuts glossed in warm spiced stock over long-grain Mandi rice. Confirm final dish name, meat cut, and pricing with ARABEiQ management.',
    priceInr: 790,
    image: '/images/mutton-mandi.jpg',
    isVegetarian: false,
    spiceLevel: 'medium',
    servingSize: 'Serves 2 (Sample)',
    prepTimeMinutes: 35,
    isFeatured: true,
    isSignature: false,
    tags: ['Sharing Platter', 'Sample Price'],
    allergens: ['Tree nuts', 'Dairy'],
    sortOrder: 2,
  },
  {
    name: 'Spiced Mutton Rib Mandi',
    slug: 'spiced-mutton-rib-mandi',
    categorySlug: 'mutton-mandi',
    shortDescription: 'Sample special platter — currently toggled unavailable to demonstrate live stock control.',
    description:
      'Editable sample description: Slow-roasted mutton ribs served over fragrant basmati rice. Marked unavailable by default to demonstrate how the admin dashboard toggles real-time menu availability.',
    priceInr: 920,
    image: '/images/mutton-mandi.jpg',
    isVegetarian: false,
    spiceLevel: 'medium',
    servingSize: 'Serves 2–3 (Sample)',
    prepTimeMinutes: 45,
    isAvailable: false,
    isFeatured: false,
    isSignature: false,
    tags: ['Limited', 'Sample Price'],
    allergens: ['Tree nuts'],
    sortOrder: 3,
  },
  // Al Faham
  {
    name: 'Classic Charcoal Al Faham',
    slug: 'classic-charcoal-al-faham',
    categorySlug: 'al-faham',
    shortDescription: 'Sample entry — traditional Arabian spice-rubbed chicken grilled over glowing coals.',
    description:
      'Editable sample description: Marinated with crushed garlic, black pepper, coriander, and warm citrus before being slow-grilled over charcoal. Served with kuboos flatbread, toum garlic sauce, and pickled turnips. Sample unverified price.',
    priceInr: 310,
    image: '/images/al-faham.jpg',
    isVegetarian: false,
    spiceLevel: 'medium',
    servingSize: 'Half (Sample)',
    prepTimeMinutes: 25,
    isFeatured: true,
    isSignature: true,
    tags: ['Charcoal Grill', 'Sample Price'],
    allergens: ['Gluten'],
    sortOrder: 1,
  },
  {
    name: 'Peri-Peri Al Faham',
    slug: 'peri-peri-al-faham',
    categorySlug: 'al-faham',
    shortDescription: 'Sample spicy variant finished with smoky chili glaze and charred lemon.',
    description:
      'Editable sample description: Fiery Indo-Arabic twist on classic Al Faham, basted during grilling with a tangy chili-herb marinade. Confirm availability and spice profile before launch.',
    priceInr: 340,
    image: '/images/al-faham.jpg',
    isVegetarian: false,
    spiceLevel: 'spicy',
    servingSize: 'Half (Sample)',
    prepTimeMinutes: 25,
    isFeatured: false,
    isSignature: false,
    tags: ['Spicy', 'Sample Price'],
    allergens: ['Gluten'],
    sortOrder: 2,
  },
  {
    name: 'Pepper Honey Al Faham',
    slug: 'pepper-honey-al-faham',
    categorySlug: 'al-faham',
    shortDescription: 'Sample dish glazed with cracked black pepper and warm golden blossom honey.',
    description:
      'Editable sample description: Balanced sweet-heat charcoal chicken brushed lightly with cracked peppercorn glaze, plated with warm flatbread and chilled dip. Sample content only.',
    priceInr: 350,
    image: '/images/bbq-chicken.jpg',
    isVegetarian: false,
    spiceLevel: 'medium',
    servingSize: 'Half (Sample)',
    prepTimeMinutes: 25,
    isFeatured: false,
    isSignature: false,
    tags: ['Chef Sample', 'Sample Price'],
    allergens: ['Gluten'],
    sortOrder: 3,
  },
  // BBQ Chicken
  {
    name: 'Arabian BBQ Chicken Platter',
    slug: 'arabian-bbq-chicken-platter',
    categorySlug: 'bbq-chicken',
    shortDescription: 'Sample mixed BBQ assortment with smoky skewers, peppers, and flatbread.',
    description:
      'Editable sample description: Skewered spiced chicken bites paired with flame-grilled chicken quarter, roasted shallots, charred bell peppers, and dual dips. Replace with owner-verified items.',
    priceInr: 460,
    image: '/images/bbq-chicken.jpg',
    isVegetarian: false,
    spiceLevel: 'medium',
    servingSize: 'Serves 2 (Sample)',
    prepTimeMinutes: 28,
    isFeatured: true,
    isSignature: false,
    tags: ['BBQ', 'Sample Price'],
    allergens: ['Dairy', 'Gluten'],
    sortOrder: 1,
  },
  {
    name: 'Smoky Chicken Tikka Skewers',
    slug: 'smoky-chicken-tikka-skewers',
    categorySlug: 'bbq-chicken',
    shortDescription: 'Sample Indo-Arabic marinated boneless chicken skewers seared over live heat.',
    description:
      'Editable sample description: Tender boneless chicken cubes marinated in yogurt, roasted cumin, and mild chili, skewered and grilled until charred at the edges. Sample unverified entry.',
    priceInr: 290,
    image: '/images/bbq-chicken.jpg',
    isVegetarian: false,
    spiceLevel: 'medium',
    servingSize: '6 Pieces (Sample)',
    prepTimeMinutes: 20,
    isFeatured: false,
    isSignature: false,
    tags: ['Skewers', 'Sample Price'],
    allergens: ['Dairy'],
    sortOrder: 2,
  },
  {
    name: 'Garlic Herb BBQ Wings',
    slug: 'garlic-herb-bbq-wings',
    categorySlug: 'bbq-chicken',
    shortDescription: 'Sample charred chicken wings tossed with garlic, lemon zest, and parsley.',
    description:
      'Editable sample description: Flame-kissed chicken wings served alongside cooling mint and tahini dips. Placeholder sample entry pending restaurant owner review.',
    priceInr: 240,
    image: '/images/bbq-chicken.jpg',
    isVegetarian: false,
    spiceLevel: 'mild',
    servingSize: '6 Pieces (Sample)',
    prepTimeMinutes: 18,
    isFeatured: false,
    isSignature: false,
    tags: ['Sharing', 'Sample Price'],
    allergens: ['Sesame'],
    sortOrder: 3,
  },
  // Grilled Chicken
  {
    name: 'Lemon Sumac Grilled Chicken',
    slug: 'lemon-sumac-grilled-chicken',
    categorySlug: 'grilled-chicken',
    shortDescription: 'Sample citrus-and-sumac grilled chicken plated with saffron yogurt sauce.',
    description:
      'Editable sample description: Succulent herb-crusted chicken grilled to a golden finish, served with charred greens, blistered cherry tomatoes, warm flatbread wedges, and chilled saffron yogurt. Sample unverified content.',
    priceInr: 360,
    image: '/images/grilled-chicken.jpg',
    isVegetarian: false,
    spiceLevel: 'mild',
    servingSize: 'Half (Sample)',
    prepTimeMinutes: 25,
    isFeatured: true,
    isSignature: false,
    tags: ['Grilled', 'Sample Price'],
    allergens: ['Dairy', 'Gluten'],
    sortOrder: 1,
  },
  {
    name: 'Shawaya Full Grilled Chicken',
    slug: 'shawaya-full-grilled-chicken',
    categorySlug: 'grilled-chicken',
    shortDescription: 'Sample rotisserie-style whole grilled chicken ideal for family tables.',
    description:
      'Editable sample description: Slow-turned whole chicken seasoned with subtle Arabian spices, served with kuboos and house garlic dip. Confirm exact preparation and price before launch.',
    priceInr: 580,
    image: '/images/grilled-chicken.jpg',
    isVegetarian: false,
    spiceLevel: 'mild',
    servingSize: 'Serves 3–4 (Sample)',
    prepTimeMinutes: 35,
    isFeatured: false,
    isSignature: false,
    tags: ['Family Size', 'Sample Price'],
    allergens: ['Gluten'],
    sortOrder: 2,
  },
  // Starters
  {
    name: 'Grand Arabian Mezze Platter',
    slug: 'grand-arabian-mezze-platter',
    categorySlug: 'starters',
    shortDescription: 'Sample vegetarian spread: hummus, smoky mutabbal, falafel, vine leaves, and pita.',
    description:
      'Editable sample description: A curated vegetarian starter assortment presented for sharing: olive-oil swirled hummus, roasted eggplant mutabbal garnished with pomegranate, crisp herb falafel, stuffed grape leaves, and blistered warm pita. Sample pricing only.',
    priceInr: 320,
    image: '/images/starters.jpg',
    isVegetarian: true,
    spiceLevel: 'mild',
    servingSize: 'Serves 2–3 (Sample)',
    prepTimeMinutes: 15,
    isFeatured: true,
    isSignature: true,
    tags: ['Vegetarian', 'Sharing', 'Sample Price'],
    allergens: ['Sesame', 'Gluten'],
    sortOrder: 1,
  },
  {
    name: 'Classic Hummus & Pita',
    slug: 'classic-hummus-and-pita',
    categorySlug: 'starters',
    shortDescription: 'Sample vegetarian dip — velvety chickpea puree with olive oil, paprika, and warm pita.',
    description:
      'Editable sample description: Smooth whipped chickpea and sesame tahini dip finished with extra-virgin olive oil and mild paprika, served alongside warm flatbread. Sample entry pending confirmation.',
    priceInr: 170,
    image: '/images/starters.jpg',
    isVegetarian: true,
    spiceLevel: 'mild',
    servingSize: 'Serves 2 (Sample)',
    prepTimeMinutes: 10,
    isFeatured: false,
    isSignature: false,
    tags: ['Vegetarian', 'Sample Price'],
    allergens: ['Sesame', 'Gluten'],
    sortOrder: 2,
  },
  {
    name: 'Crispy Herb Falafel Basket',
    slug: 'crispy-herb-falafel-basket',
    categorySlug: 'starters',
    shortDescription: 'Sample vegetarian fritters with sesame crust, pickled turnips, and tahini.',
    description:
      'Editable sample description: Golden crisp chickpea and fresh parsley fritters lightly dusted with sesame seeds, accompanied by tahini dip and bright pickled vegetables. Sample unverified pricing.',
    priceInr: 190,
    image: '/images/starters.jpg',
    isVegetarian: true,
    spiceLevel: 'mild',
    servingSize: '6 Pieces (Sample)',
    prepTimeMinutes: 15,
    isFeatured: false,
    isSignature: false,
    tags: ['Vegetarian', 'Sample Price'],
    allergens: ['Sesame'],
    sortOrder: 3,
  },
  {
    name: 'Smoky Eggplant Mutabbal',
    slug: 'smoky-eggplant-mutabbal',
    categorySlug: 'starters',
    shortDescription: 'Sample vegetarian roasted eggplant dip topped with ruby pomegranate and mint.',
    description:
      'Editable sample description: Fire-roasted eggplant blended with tahini, lemon, and gentle garlic, drizzled with golden olive oil and pomegranate arils. Replace with verified menu data.',
    priceInr: 185,
    image: '/images/starters.jpg',
    isVegetarian: true,
    spiceLevel: 'mild',
    servingSize: 'Serves 2 (Sample)',
    prepTimeMinutes: 12,
    isFeatured: false,
    isSignature: false,
    tags: ['Vegetarian', 'Sample Price'],
    allergens: ['Sesame'],
    sortOrder: 4,
  },
  // Rice Dishes
  {
    name: 'Saffron Arabian Kabsa Rice',
    slug: 'saffron-arabian-kabsa-rice',
    categorySlug: 'rice-dishes',
    shortDescription: 'Sample spiced rice bowl perfumed with star anise, cardamom, carrots, and raisins.',
    description:
      'Editable sample description: Fragrant basmati rice cooked in a spiced broth with cinnamon bark, dried lime, caramelized carrots, golden raisins, and toasted pine nuts. Served with tomato dakos sauce. Sample unverified price.',
    priceInr: 310,
    image: '/images/rice-dishes.jpg',
    isVegetarian: false,
    spiceLevel: 'medium',
    servingSize: 'Single (Sample)',
    prepTimeMinutes: 25,
    isFeatured: true,
    isSignature: false,
    tags: ['Aromatic', 'Sample Price'],
    allergens: ['Tree nuts'],
    sortOrder: 1,
  },
  {
    name: 'Vegetarian Bukhari Rice',
    slug: 'vegetarian-bukhari-rice',
    categorySlug: 'rice-dishes',
    shortDescription: 'Sample vegetarian spiced rice dish finished with roasted almonds and sweet carrots.',
    description:
      'Editable sample description: Comforting vegetarian rice dish gently infused with green cardamom, cloves, cumin, and saffron strands, topped with caramelized carrots and toasted almonds. Unverified sample listing.',
    priceInr: 230,
    image: '/images/rice-dishes.jpg',
    isVegetarian: true,
    spiceLevel: 'mild',
    servingSize: 'Single (Sample)',
    prepTimeMinutes: 20,
    isFeatured: false,
    isSignature: false,
    tags: ['Vegetarian', 'Sample Price'],
    allergens: ['Tree nuts'],
    sortOrder: 2,
  },
  {
    name: 'Extra Mandi Saffron Rice',
    slug: 'extra-mandi-saffron-rice',
    categorySlug: 'rice-dishes',
    shortDescription: 'Sample vegetarian side bowl of fluffy dual-tone Mandi rice for sharing platters.',
    description:
      'Editable sample description: Lightly seasoned basmati rice infused with saffron and whole spices, garnished with fried onions and raisins. Sample add-on pricing only.',
    priceInr: 150,
    image: '/images/rice-dishes.jpg',
    isVegetarian: true,
    spiceLevel: 'mild',
    servingSize: 'Side Bowl (Sample)',
    prepTimeMinutes: 12,
    isFeatured: false,
    isSignature: false,
    tags: ['Vegetarian', 'Add-on', 'Sample Price'],
    allergens: ['Tree nuts'],
    sortOrder: 3,
  },
  // Desserts
  {
    name: 'Warm Pistachio Kunafa',
    slug: 'warm-pistachio-kunafa',
    categorySlug: 'desserts',
    shortDescription: 'Sample vegetarian dessert — crisp kataifi pastry with rose syrup and crushed pistachios.',
    description:
      'Editable sample description: Golden baked shredded kataifi pastry finished in a warm hammered brass pan with fragrant orange-blossom syrup, crushed green pistachios, and dried rose petals. Sample unverified pricing.',
    priceInr: 240,
    image: '/images/desserts.jpg',
    isVegetarian: true,
    spiceLevel: 'mild',
    servingSize: 'Serves 1–2 (Sample)',
    prepTimeMinutes: 18,
    isFeatured: true,
    isSignature: true,
    tags: ['Vegetarian', 'Dessert', 'Sample Price'],
    allergens: ['Dairy', 'Gluten', 'Tree nuts'],
    sortOrder: 1,
  },
  {
    name: 'Creamy Cheese Kunafa',
    slug: 'creamy-cheese-kunafa',
    categorySlug: 'desserts',
    shortDescription: 'Sample vegetarian molten cheese kunafa crowned with golden syrup and pistachio dust.',
    description:
      'Editable sample description: Crisp buttered pastry enclosing warm mild cream cheese, lightly drizzled with aromatic sugar syrup upon serving. Replace with verified dessert menu before launch.',
    priceInr: 260,
    image: '/images/desserts.jpg',
    isVegetarian: true,
    spiceLevel: 'mild',
    servingSize: 'Serves 1–2 (Sample)',
    prepTimeMinutes: 20,
    isFeatured: false,
    isSignature: false,
    tags: ['Vegetarian', 'Dessert', 'Sample Price'],
    allergens: ['Dairy', 'Gluten', 'Tree nuts'],
    sortOrder: 2,
  },
];

export async function seedDatabase(options: { silent?: boolean } = {}) {
  const log = (...args: unknown[]) => {
    if (!options.silent) console.log(...args);
  };

  // 1. Restaurant Info
  await RestaurantInfo.findOneAndUpdate(
    { slug: 'arabeiq-tirupati' },
    {
      $setOnInsert: {
        slug: 'arabeiq-tirupati',
        name: 'ARABEiQ RESTAURANT',
        tagline: 'A Taste of Arabia.',
        cuisine: 'Arabian / Indo-Arabic',
        description:
          'An atmospheric Arabian and Indo-Arabic dining destination in Mangalam, Tirupati — crafted around slow-cooked Mandi platters, live charcoal grills, and warm evening hospitality.',
        storyHeadline: 'Rooted in Patience, Smoke & Hospitality',
        storyParagraphs: [
          'At Arabeiq Restaurant in Mangalam, Tirupati, the dining table draws inspiration from Arabian hospitality traditions — where shared platters of fragrant saffron rice, slow-cooked meats, and glowing charcoal grills bring families and friends together.',
          'Every element of our digital preview is designed as an editable showcase. Specific heritage notes, sourcing stories, opening hours, and exact dish pricing remain marked as sample content until confirmed directly by the restaurant owner.',
          'Please verify all business details, contact numbers, and menu pricing through the protected admin dashboard prior to public launch.',
        ],
        phone: '+91 97016 23377',
        phoneVerified: false,
        email: '',
        emailVerified: false,
        location: {
          area: 'Mangalam',
          addressLine: 'Mangalam, Tirupati, Andhra Pradesh, India (Exact street address to be verified)',
          addressVerified: false,
          city: 'Tirupati',
          state: 'Andhra Pradesh',
          country: 'India',
          mapsUrl: 'https://maps.app.goo.gl/fpxs7w3a9JyhtWWq5',
        },
        openingHours: [
          { day: 'Monday', open: 'TBD', close: 'TBD', closed: false },
          { day: 'Tuesday', open: 'TBD', close: 'TBD', closed: false },
          { day: 'Wednesday', open: 'TBD', close: 'TBD', closed: false },
          { day: 'Thursday', open: 'TBD', close: 'TBD', closed: false },
          { day: 'Friday', open: 'TBD', close: 'TBD', closed: false },
          { day: 'Saturday', open: 'TBD', close: 'TBD', closed: false },
          { day: 'Sunday', open: 'TBD', close: 'TBD', closed: false },
        ],
        hoursVerified: false,
        noticeBanner:
          'Preview Mode: Menu items, prices, opening hours, and listed contact details are editable sample content awaiting owner verification before launch.',
        currency: 'INR',
        taxRatePercent: 5,
        deliveryFeeInr: 40,
        freeDeliveryThresholdInr: 999,
        socialLinks: {
          instagram: '',
          facebook: '',
          whatsapp: '',
          youtube: '',
        },
        reservationSettings: {
          maxSeatsPerSlot: 36,
          maxPartySize: 12,
          slotDurationMinutes: 90,
          timeSlots: ['12:30', '13:30', '14:30', '18:30', '19:30', '20:30', '21:30', '22:15'],
        },
        demoModeEnabled: true,
        paymentProviderStatus:
          'Demo checkout active. Live payment gateway remains disabled until authorized credentials are supplied.',
      },
    },
    { upsert: true, new: true },
  );

  // 2. Categories
  const categoryMap = new Map<string, string>();
  for (const cat of SEED_CATEGORIES) {
    const doc = await Category.findOneAndUpdate(
      { slug: cat.slug },
      { $setOnInsert: cat },
      { upsert: true, new: true },
    );
    categoryMap.set(cat.slug, doc._id.toString());
  }

  // 3. Menu Items (all explicitly marked unverified sample data)
  for (const item of SEED_MENU_ITEMS) {
    const categoryId = categoryMap.get(item.categorySlug);
    if (!categoryId) continue;
    const { categorySlug: _ignored, ...rest } = item;
    await MenuItem.findOneAndUpdate(
      { slug: item.slug },
      {
        $setOnInsert: {
          ...rest,
          category: categoryId,
          isPriceVerified: false,
          isSampleData: true,
        },
      },
      { upsert: true, new: true },
    );
  }

  // 4. Optional User Accounts (demo accounts are DISABLED in production)
  const allowAccountSeed = !env.isProd || env.ALLOW_DEMO_SEED;
  let adminUser = null;
  let customerUser = null;

  if (allowAccountSeed && env.SEED_ADMIN_EMAIL && env.SEED_ADMIN_PASSWORD) {
    const adminEmail = env.SEED_ADMIN_EMAIL.toLowerCase();
    adminUser = await User.findOne({ email: adminEmail });
    if (!adminUser) {
      adminUser = await User.create({
        name: 'ARABEiQ Owner',
        email: adminEmail,
        phone: '+91 97016 23377',
        passwordHash: await bcrypt.hash(env.SEED_ADMIN_PASSWORD, env.BCRYPT_ROUNDS),
        role: 'admin',
      });
    }
  } else if (env.isProd && !env.ALLOW_DEMO_SEED) {
    log('Production mode: skipping demo user account creation (ALLOW_DEMO_SEED is false).');
  }

  if (!env.isProd && env.ALLOW_DEMO_SEED && env.SEED_CUSTOMER_EMAIL && env.SEED_CUSTOMER_PASSWORD) {
    const customerEmail = env.SEED_CUSTOMER_EMAIL.toLowerCase();
    customerUser = await User.findOne({ email: customerEmail });
    if (!customerUser) {
      customerUser = await User.create({
        name: 'Sample Guest',
        email: customerEmail,
        phone: '+91 98765 43210',
        passwordHash: await bcrypt.hash(env.SEED_CUSTOMER_PASSWORD, env.BCRYPT_ROUNDS),
        role: 'customer',
        addresses: [
          {
            label: 'Home (Sample)',
            line1: 'Sample Street, Mangalam',
            line2: 'Near Main Road',
            landmark: 'Placeholder landmark',
            city: 'Tirupati',
            state: 'Andhra Pradesh',
            pincode: '517507',
            isDefault: true,
          },
        ],
      });
    }
  }

  // 5. Seed one sample order and reservation only in non-production demo mode when a sample guest exists
  const existingOrders = await Order.countDocuments();
  if (!env.isProd && env.ALLOW_DEMO_SEED && customerUser && existingOrders === 0) {
    const chickenMandi = await MenuItem.findOne({ slug: 'classic-chicken-mandi' });
    const kunafa = await MenuItem.findOne({ slug: 'warm-pistachio-kunafa' });
    if (chickenMandi && kunafa) {
      const subtotal = chickenMandi.priceInr * 2 + kunafa.priceInr;
      const tax = Math.round(subtotal * 0.05 * 100) / 100;
      const deliveryFee = 40;
      await Order.create({
        orderNumber: 'ARQ-DEMO-1001',
        user: customerUser._id,
        customerName: customerUser.name,
        customerEmail: customerUser.email,
        contactPhone: customerUser.phone,
        fulfillmentType: 'delivery',
        deliveryAddress: {
          label: 'Home (Sample)',
          line1: 'Sample Street, Mangalam',
          line2: '',
          landmark: 'Placeholder landmark',
          city: 'Tirupati',
          state: 'Andhra Pradesh',
          pincode: '517507',
        },
        notes: 'Demo sample order created during initial seed.',
        items: [
          {
            menuItem: chickenMandi._id,
            name: chickenMandi.name,
            unitPriceInr: chickenMandi.priceInr,
            quantity: 2,
            lineTotalInr: chickenMandi.priceInr * 2,
            isVegetarian: false,
            isPriceVerified: false,
            image: chickenMandi.image,
          },
          {
            menuItem: kunafa._id,
            name: kunafa.name,
            unitPriceInr: kunafa.priceInr,
            quantity: 1,
            lineTotalInr: kunafa.priceInr,
            isVegetarian: true,
            isPriceVerified: false,
            image: kunafa.image,
          },
        ],
        pricing: {
          currency: 'INR',
          subtotalInr: subtotal,
          taxRatePercent: 5,
          taxInr: tax,
          deliveryFeeInr: deliveryFee,
          totalInr: subtotal + tax + deliveryFee,
          containsUnverifiedSamplePrices: true,
        },
        payment: {
          mode: 'demo',
          provider: 'none',
          status: 'demo_paid',
          transactionRef: 'DEMO-SEED-1001',
          message: 'Seeded demo order — no payment collected.',
        },
        status: 'delivered',
        statusHistory: [
          { status: 'confirmed', note: 'Demo order seeded.', updatedAt: new Date(Date.now() - 86400000) },
          { status: 'delivered', note: 'Marked delivered (sample data).', updatedAt: new Date() },
        ],
      });
    }
  }

  const existingReservations = await Reservation.countDocuments();
  if (!env.isProd && env.ALLOW_DEMO_SEED && customerUser && existingReservations === 0) {
    const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
    await Reservation.create({
      reservationCode: 'RES-DEMO01',
      user: customerUser._id,
      guestName: customerUser.name,
      guestEmail: customerUser.email,
      guestPhone: customerUser.phone,
      date: tomorrow,
      timeSlot: '20:30',
      partySize: 4,
      seatingPreference: 'majlis_booth',
      specialRequests: 'Demo reservation — sample record.',
      status: 'confirmed',
    });
  }

  const existingLogs = await AuditLog.countDocuments();
  if (existingLogs === 0) {
    await AuditLog.create({
      actor: adminUser?._id,
      actorEmail: adminUser?.email || 'system',
      actorRole: adminUser ? 'admin' : 'system',
      action: 'SYSTEM_SEEDED',
      entityType: 'System',
      summary: 'Initial ARABEiQ sample catalog and unverified business metadata seeded.',
    });
  }

  log(
    `Seed complete: ${SEED_CATEGORIES.length} categories, ${SEED_MENU_ITEMS.length} sample menu items (unverified).`,
  );
}

const isDirectRun = process.argv[1]?.endsWith('seed.ts') || process.argv[1]?.endsWith('seed.js');
if (isDirectRun) {
  connectDatabase(env.MONGODB_URI)
    .then(() => seedDatabase())
    .then(() => disconnectDatabase())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}
