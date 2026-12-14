export type ProductCategory = 'single-jars' | 'value-packs';

export interface Product {
  id: string;
  sku: string;
  name: string;
  subtitle: string;
  category: ProductCategory;
  categoryLabel: string;
  productType: 'Buffalo Ghee';
  netVolume: string;
  packDescription: string;
  price: number;
  compareAtPrice?: number;
  inStock: boolean;
  highlightNote?: string;
  primaryImage: string;
  secondaryImage?: string;
  isPackDiptych?: boolean;
  galleryImages: string[];
  shortDescription: string;
  fullDescription: string;
  ingredients: string;
  packaging: string;
  storageInstructions: string;
  culinaryNotes: string[];
  bestFor: string;
  /** Hindi text. Any empty field falls back to English. */
  hi?: ProductHindi;
  sortOrder?: number;
  active?: boolean;
}

export interface ProductHindi {
  name?: string;
  subtitle?: string;
  shortDescription?: string;
  fullDescription?: string;
  categoryLabel?: string;
  netVolume?: string;
  highlightNote?: string;
  ingredients?: string;
  packaging?: string;
  storageInstructions?: string;
  culinaryNotes?: string[];
}

export const MEDIA = {
  heroJar500: '/images/hero_mewati_buffalo_ghee_1796205493061.jpg',
  jar250: '/images/jar_250ml_buffalo_ghee_1796205492833.jpg',
  jar1000: '/images/jar_1l_family_ghee_1796205493833.jpg',
  kitchenScene: '/images/traditional_indian_kitchen_1796205499483.jpg',
  countryside: '/images/mewat_countryside_landscape_1796205497781.jpg',
} as const;

/** First-run data. After that the products live in MongoDB. */
export const PRODUCTS: Product[] = [
  {
    id: 'mewati-buffalo-ghee-250ml',
    sku: 'MG-BG-250',
    name: 'Mewati Buffalo Ghee — 250 ml',
    subtitle: 'Tasting & Everyday Table Jar',
    category: 'single-jars',
    categoryLabel: 'Single Glass Jar',
    productType: 'Buffalo Ghee',
    netVolume: '250 ml',
    packDescription: '1 × 250 ml Transparent Glass Jar',
    price: 340,
    inStock: true,
    primaryImage: MEDIA.jar250,
    galleryImages: [MEDIA.jar250, MEDIA.kitchenScene, MEDIA.heroJar500],
    shortDescription:
      'Pure buffalo milk ghee sealed in a compact transparent glass jar—ideal for trying Mewati Buffalo Ghee or keeping at the dining table.',
    fullDescription:
      'Packed in a clear 250 ml glass jar with a cream and forest-green label, Mewati Buffalo Ghee brings the rich aroma and characteristic granular texture of buffalo milk ghee to everyday meals. Its compact size fits comfortably beside your spice box or on the dining table for finishing hot rotis, khichdi, and steamed rice.',
    ingredients: 'Clarified Butter (Buffalo Milk Fat)',
    packaging: 'Transparent food-grade glass jar with airtight metal lid',
    storageInstructions:
      'Store in a cool, dry place away from direct sunlight. Always use a clean, dry wooden or metal spoon.',
    culinaryNotes: [
      'Warm rotis, phulkas, and bajra flatbreads',
      'Finishing tadka for yellow moong or toor dal',
      'Drizzling over steaming khichdi and plain rice',
    ],
    bestFor: 'First-time buyers & table serving',
    hi: {
      "name": "मेवाती भैंस का घी — 250 मि.ली.",
      "subtitle": "छोटा जार, खाने की मेज़ के लिए",
      "categoryLabel": "एक काँच का जार",
      "netVolume": "250 मि.ली.",
      "shortDescription": "साफ़ काँच के छोटे जार में भैंस के दूध का शुद्ध घी। पहली बार चखने के लिए बढ़िया।",
      "fullDescription": "250 मि.ली. के साफ़ काँच के जार में भैंस के दूध का घी, वही ख़ुशबू और वही दाना। छोटा जार है, खाने की मेज़ पर आराम से रखिए और गरम रोटी, खिचड़ी या चावल पर डालिए।",
      "packaging": "साफ़ काँच का जार, कसकर बंद होने वाला ढक्कन",
      "storageInstructions": "ठंडी, सूखी जगह पर रखें, धूप से दूर। हमेशा सूखा और साफ़ चम्मच डालें।",
      "culinaryNotes": [
        "गरम रोटी, फुल्का और बाजरे की रोटी",
        "मूंग या अरहर की दाल का तड़का",
        "गरम खिचड़ी और सादे चावल"
      ],
      "ingredients": "भैंस के दूध की चिकनाई से बना घी"
    },
  },
  {
    id: 'mewati-buffalo-ghee-500ml',
    sku: 'MG-BG-500',
    name: 'Mewati Buffalo Ghee — 500 ml',
    subtitle: 'Signature Kitchen Jar',
    category: 'single-jars',
    categoryLabel: 'Single Glass Jar',
    productType: 'Buffalo Ghee',
    netVolume: '500 ml',
    packDescription: '1 × 500 ml Transparent Glass Jar',
    price: 640,
    inStock: true,
    highlightNote: 'Most Chosen',
    primaryImage: MEDIA.heroJar500,
    galleryImages: [MEDIA.heroJar500, MEDIA.kitchenScene, MEDIA.jar250],
    shortDescription:
      'Our signature 500 ml transparent glass jar of golden buffalo ghee—crafted for daily Indian cooking, tempering, and parathas.',
    fullDescription:
      'Our most-ordered kitchen jar holds 500 ml of golden Mewati Buffalo Ghee in clear, reusable glass so you can see its natural color and fine danedar grain before you even open the lid. Prepared exclusively from buffalo milk fat, it lends depth and classic warmth to everyday sabzis, dal tempering, stuffed parathas, and homemade sweets.',
    ingredients: 'Clarified Butter (Buffalo Milk Fat)',
    packaging: 'Transparent food-grade glass jar with brushed gold airtight lid',
    storageInstructions:
      'Keep tightly closed in a cool, dry cupboard. Natural consistency shifts from granular semi-solid in cool weather to clear golden liquid in warm summers.',
    culinaryNotes: [
      'Everyday dal tadka with cumin, garlic, and dried red chillies',
      'Crisp tawa parathas and layered lachha parathas',
      'Slow-roasted suji halwa, besan laddoo, and kheer',
    ],
    bestFor: 'Daily family cooking',
    hi: {
      "name": "मेवाती भैंस का घी — 500 मि.ली.",
      "subtitle": "रोज़ की रसोई का जार",
      "categoryLabel": "एक काँच का जार",
      "netVolume": "500 मि.ली.",
      "highlightNote": "सबसे पसंदीदा",
      "shortDescription": "500 मि.ली. काँच के जार में सुनहरा भैंस का घी। रोज़ की दाल, तड़के और पराठों के लिए।",
      "fullDescription": "साफ़ काँच का जार है, तो ढक्कन खोलने से पहले ही घी का रंग और दाना दिख जाता है। सिर्फ़ भैंस के दूध की चिकनाई से बना। सब्ज़ी, दाल तड़का, भरवाँ पराठे और घर की मिठाई सबमें अच्छा लगता है।",
      "packaging": "साफ़ काँच का जार, सुनहरा ढक्कन",
      "storageInstructions": "ढक्कन कसकर बंद रखें, ठंडी सूखी अलमारी में। सर्दी में घी जमकर दानेदार होता है और गर्मी में पिघल जाता है।",
      "culinaryNotes": [
        "जीरा, लहसुन और लाल मिर्च वाला दाल तड़का",
        "करारे तवा पराठे और लच्छा पराठे",
        "सूजी हलवा, बेसन लड्डू और खीर"
      ],
      "ingredients": "भैंस के दूध की चिकनाई से बना घी"
    },
  },
  {
    id: 'mewati-buffalo-ghee-1l',
    sku: 'MG-BG-1000',
    name: 'Mewati Buffalo Ghee — 1 Litre',
    subtitle: 'Family Pantry Jar',
    category: 'single-jars',
    categoryLabel: 'Single Glass Jar',
    productType: 'Buffalo Ghee',
    netVolume: '1 Litre',
    packDescription: '1 × 1 Litre Transparent Glass Jar',
    price: 1220,
    inStock: true,
    primaryImage: MEDIA.jar1000,
    galleryImages: [MEDIA.jar1000, MEDIA.kitchenScene, MEDIA.heroJar500],
    shortDescription:
      'A generous 1-litre transparent glass jar of pure buffalo ghee suited for households that cook with ghee morning and evening.',
    fullDescription:
      'Designed for busy Indian kitchens, the 1-litre Mewati Buffalo Ghee jar offers ample supply in a sturdy transparent glass vessel with a wide mouth for easy ladling. Its clean, rich buffalo milk aroma holds up well across medium-to-high-heat sautéing, whole-spice tempering, and festive sweet preparation.',
    ingredients: 'Clarified Butter (Buffalo Milk Fat)',
    packaging: 'Heavy-gauge 1-litre transparent glass jar with airtight seal',
    storageInstructions:
      'Store away from stovetop heat and moisture. Close lid firmly after each use to preserve aroma.',
    culinaryNotes: [
      'Slow-cooked curries, pulao, and biryani layering',
      'Festive mithai such as gajar halwa, gond laddoo, and barfi',
      'Regular household roti brushing and tempering',
    ],
    bestFor: 'Full-family kitchens',
    hi: {
      "name": "मेवाती भैंस का घी — 1 लीटर",
      "subtitle": "पूरे परिवार का जार",
      "categoryLabel": "एक काँच का जार",
      "netVolume": "1 लीटर",
      "shortDescription": "1 लीटर काँच का जार, उन घरों के लिए जहाँ सुबह-शाम घी में खाना बनता है।",
      "fullDescription": "पूरे परिवार के लिए 1 लीटर घी, मज़बूत साफ़ काँच के जार में। चौड़ा मुँह है, तो निकालना आसान। खड़े मसाले का तड़का हो या त्योहार की मिठाई, ख़ुशबू बनी रहती है।",
      "packaging": "मज़बूत 1 लीटर काँच का जार, हवाबंद",
      "storageInstructions": "चूल्हे की गर्मी और नमी से दूर रखें। हर बार ढक्कन कसकर बंद करें।",
      "culinaryNotes": [
        "सब्ज़ी, पुलाव और बिरयानी",
        "गाजर हलवा, गोंद के लड्डू और बर्फ़ी",
        "रोज़ की रोटी और तड़का"
      ],
      "ingredients": "भैंस के दूध की चिकनाई से बना घी"
    },
  },
  {
    id: 'mewati-buffalo-ghee-duo-500ml',
    sku: 'MG-BG-DUO500',
    name: 'Mewati Buffalo Ghee — Kitchen Duo',
    subtitle: 'Two 500 ml Transparent Glass Jars',
    category: 'value-packs',
    categoryLabel: 'Value Pack',
    productType: 'Buffalo Ghee',
    netVolume: '1 Litre (2 × 500 ml)',
    packDescription: '2 × 500 ml Transparent Glass Jars',
    price: 1240,
    compareAtPrice: 1280,
    inStock: true,
    primaryImage: MEDIA.heroJar500,
    secondaryImage: MEDIA.heroJar500,
    isPackDiptych: true,
    galleryImages: [MEDIA.heroJar500, MEDIA.kitchenScene],
    shortDescription:
      'Two sealed 500 ml glass jars of Mewati Buffalo Ghee—keep one by the stove and keep the second sealed until needed.',
    fullDescription:
      'Many home cooks prefer opening one 500 ml jar at a time to keep the second jar sealed at peak aroma. The Kitchen Duo pairs two signature 500 ml glass jars of Mewati Buffalo Ghee with cream and forest-green heritage labels, neatly packed for safe transit.',
    ingredients: 'Clarified Butter (Buffalo Milk Fat)',
    packaging: 'Two individual 500 ml transparent glass jars in cushioned transit box',
    storageInstructions:
      'Store the unopened jar in a cool, dry pantry and transfer to your kitchen counter once your active jar finishes.',
    culinaryNotes: [
      'Convenient two-jar rotation for regular home cooking',
      'Ideal for sharing one jar with family or neighbors',
      'Suitable for tempering, shallow frying, and traditional sweets',
    ],
    bestFor: 'Keeping a sealed backup jar',
    hi: {
      "name": "मेवाती भैंस का घी — 2 जार की जोड़ी",
      "subtitle": "500 मि.ली. के दो जार",
      "categoryLabel": "बचत पैक",
      "netVolume": "1 लीटर (2 × 500 मि.ली.)",
      "shortDescription": "500 मि.ली. के दो बंद जार। एक चूल्हे के पास रखिए, दूसरा ज़रूरत पर खोलिए।",
      "fullDescription": "एक जार खोलिए, दूसरा बंद रहने दीजिए, तो उसकी ख़ुशबू बनी रहेगी। 500 मि.ली. के दो जार सुरक्षित डिब्बे में पैक होकर आते हैं।",
      "packaging": "500 मि.ली. के दो काँच के जार, गद्देदार डिब्बे में",
      "storageInstructions": "बंद जार ठंडी सूखी जगह पर रखें और पहला ख़त्म होने पर खोलें।",
      "culinaryNotes": [
        "रोज़ के खाने के लिए दो जार",
        "एक जार परिवार या पड़ोसी के लिए",
        "तड़का, तलना और देसी मिठाई"
      ],
      "ingredients": "भैंस के दूध की चिकनाई से बना घी"
    },
  },
  {
    id: 'mewati-buffalo-ghee-table-pantry-pair',
    sku: 'MG-BG-PAIR1250',
    name: 'Mewati Buffalo Ghee — Table & Pantry Set',
    subtitle: '1 Litre Pantry Jar + 250 ml Table Jar',
    category: 'value-packs',
    categoryLabel: 'Value Pack',
    productType: 'Buffalo Ghee',
    netVolume: '1.25 Litre (1 L + 250 ml)',
    packDescription: '1 × 1 Litre + 1 × 250 ml Glass Jars',
    price: 1510,
    compareAtPrice: 1560,
    inStock: true,
    primaryImage: MEDIA.jar1000,
    secondaryImage: MEDIA.jar250,
    isPackDiptych: true,
    galleryImages: [MEDIA.jar1000, MEDIA.jar250, MEDIA.kitchenScene],
    shortDescription:
      'Pairs our 1-litre kitchen cooking jar with a neat 250 ml glass jar meant for serving warm ghee right at the dining table.',
    fullDescription:
      'Keep the 1-litre jar beside your cooking range for daily tadkas and parathas, and place the compact 250 ml jar directly on the dining table for finishing dal, khichdi, and rotis. Both glass jars contain pure Mewati Buffalo Ghee.',
    ingredients: 'Clarified Butter (Buffalo Milk Fat)',
    packaging: '1-litre glass jar and 250 ml glass jar packed in protective corrugated sleeves',
    storageInstructions:
      'Keep lids tightly sealed and always scoop with a clean, moisture-free spoon.',
    culinaryNotes: [
      'Dedicated table jar prevents kitchen spills during meals',
      'Full 1-litre reserve for everyday Indian cooking',
      'Clear glass makes it easy to refill the 250 ml jar when empty',
    ],
    bestFor: 'Organized stove-to-table kitchens',
    hi: {
      "name": "मेवाती भैंस का घी — रसोई और मेज़ का सेट",
      "subtitle": "1 लीटर + 250 मि.ली. जार",
      "categoryLabel": "बचत पैक",
      "netVolume": "1.25 लीटर (1 ली. + 250 मि.ली.)",
      "shortDescription": "1 लीटर का जार रसोई के लिए और 250 मि.ली. का जार खाने की मेज़ के लिए।",
      "fullDescription": "1 लीटर वाला जार चूल्हे के पास रखिए, तड़के और पराठों के लिए। 250 मि.ली. वाला सीधे खाने की मेज़ पर, दाल और रोटी के लिए। दोनों में शुद्ध भैंस का घी।",
      "packaging": "दोनों काँच के जार सुरक्षित गत्ते में पैक",
      "storageInstructions": "ढक्कन कसकर बंद रखें, हमेशा सूखा चम्मच डालें।",
      "culinaryNotes": [
        "मेज़ के लिए अलग जार",
        "रोज़ के खाने के लिए पूरा 1 लीटर",
        "छोटा जार ख़ाली हो तो फिर भर लीजिए"
      ],
      "ingredients": "भैंस के दूध की चिकनाई से बना घी"
    },
  },
  {
    id: 'mewati-buffalo-ghee-reserve-2l',
    sku: 'MG-BG-RES2000',
    name: 'Mewati Buffalo Ghee — 2 Litre Reserve',
    subtitle: 'Two 1-Litre Transparent Glass Jars',
    category: 'value-packs',
    categoryLabel: 'Value Pack',
    productType: 'Buffalo Ghee',
    netVolume: '2 Litres (2 × 1 Litre)',
    packDescription: '2 × 1 Litre Transparent Glass Jars',
    price: 2380,
    compareAtPrice: 2440,
    inStock: true,
    highlightNote: 'Best Value',
    primaryImage: MEDIA.jar1000,
    secondaryImage: MEDIA.jar1000,
    isPackDiptych: true,
    galleryImages: [MEDIA.jar1000, MEDIA.countryside, MEDIA.kitchenScene],
    shortDescription:
      'Two full 1-litre glass jars of Mewati Buffalo Ghee for large households, seasonal sweet making, and festive hosting.',
    fullDescription:
      'Built for joint families and festive cooking seasons when halwa, laddoo, parathas, and rich curries are prepared generously. You receive two separate 1-litre transparent glass jars of pure buffalo ghee, qualifying automatically for complimentary delivery.',
    ingredients: 'Clarified Butter (Buffalo Milk Fat)',
    packaging: 'Two 1-litre heavy-gauge transparent glass jars with cushioned dividers',
    storageInstructions:
      'Store in a cool, dry pantry away from heat sources. Keep unopened jar sealed until required.',
    culinaryNotes: [
      'Festive sweet batches—besan laddoo, atta pinni, and halwa',
      'Monthly supply for joint families',
      'Qualifies automatically for free doorstep shipping',
    ],
    bestFor: 'Joint families & festive cooking',
    hi: {
      "name": "मेवाती भैंस का घी — 2 लीटर",
      "subtitle": "1 लीटर के दो जार",
      "categoryLabel": "बचत पैक",
      "netVolume": "2 लीटर (2 × 1 लीटर)",
      "highlightNote": "सबसे ज़्यादा बचत",
      "shortDescription": "1 लीटर के दो जार। बड़े परिवार, त्योहार और मिठाई बनाने के लिए।",
      "fullDescription": "संयुक्त परिवार और त्योहारों के लिए, जब हलवा, लड्डू और पराठे खूब बनते हैं। शुद्ध भैंस के घी के 1 लीटर वाले दो जार मिलेंगे।",
      "packaging": "1 लीटर के दो मज़बूत काँच के जार, गद्देदार डिब्बे में",
      "storageInstructions": "गर्मी से दूर ठंडी सूखी जगह पर रखें। दूसरा जार ज़रूरत तक बंद रखें।",
      "culinaryNotes": [
        "बेसन लड्डू, पिन्नी और हलवा",
        "संयुक्त परिवार का महीने भर का घी",
        "त्योहार और मेहमानों के लिए"
      ],
      "ingredients": "भैंस के दूध की चिकनाई से बना घी"
    },
  },
];

export const FREE_SHIPPING_THRESHOLD = 999;
export const STANDARD_SHIPPING_FEE = 70;

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}
