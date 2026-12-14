import { formatINR } from './products';
import type { PublicSettings } from '../lib/types';

export type T = (en: string, hi: string) => string;

export const culinaryUses = (t: T) => [
  {
    index: '01.',
    title: t('Everyday Dal & Spice Tempering', 'रोज़ की दाल और तड़का'),
    dishes: t('Dal Tadka · Kadhi · Dry Sabzis', 'दाल तड़का · कढ़ी · सूखी सब्ज़ी'),
    description: t(
      'Warm a spoonful of Mewati Buffalo Ghee in a brass or iron tadka pan until fragrant, then bloom whole cumin, hing, and dried red chillies before pouring directly over freshly simmered lentils.',
      'एक चम्मच घी गरम कीजिए, जीरा, हींग और लाल मिर्च डालिए और सीधे दाल पर तड़का लगा दीजिए।'),
  },
  {
    index: '02.',
    title: t('Flatbreads, Rice & Khichdi', 'रोटी, चावल और खिचड़ी'),
    dishes: t('Phulkas · Parathas · Moong Khichdi', 'फुल्का · पराठा · मूंग खिचड़ी'),
    description: t(
      'Brush melted buffalo ghee over hot tawa rotis or spoon it straight from the glass jar onto steaming khichdi and jeera rice for a clean, rounded finish.',
      'गरम रोटी पर चुपड़िए या सीधे जार से निकालकर गरम खिचड़ी और जीरा चावल पर डालिए।'),
  },
  {
    index: '03.',
    title: t('Traditional Indian Sweets', 'घर की देसी मिठाई'),
    dishes: t('Suji Halwa · Besan Laddoo · Gajar Halwa', 'सूजी हलवा · बेसन लड्डू · गाजर हलवा'),
    description: t(
      'Buffalo ghee has long been a staple of North Indian mithai kitchens—giving slow-roasted semolina, chickpea flour, and winter carrots a rich, nutty depth.',
      'सूजी, बेसन और गाजर को भैंस के घी में धीमी आँच पर भूनिए, हलवे और लड्डू का स्वाद खिल उठेगा।'),
  },
];

export const faqItems = (t: T, s: PublicSettings) => {
  const free = formatINR(s.freeShippingThreshold), fee = formatINR(s.shippingFee);
  return [
    {
      id: 'what-milk',
      question: t('What kind of milk is Mewati Ghee made from?', 'यह घी किस दूध से बनता है?'),
      answer: t(
        'Mewati Ghee sells pure buffalo ghee prepared exclusively from buffalo milk fat. We do not mix milk types or sell blended ghee—every transparent glass jar in our catalogue contains only buffalo ghee.',
        'सिर्फ़ भैंस के दूध से। हम कोई दूसरा दूध या मिलावटी घी नहीं बेचते। हर जार में सिर्फ़ भैंस का घी होता है।'),
    },
    {
      id: 'why-glass',
      question: t('Why do you pack Mewati Buffalo Ghee in transparent glass jars?', 'काँच के जार में क्यों देते हैं?'),
      answer: t(
        'Glass is non-reactive, does not absorb or transfer odors, and allows you to inspect the natural color and granular texture of the buffalo ghee clearly. Once finished, the heavy-gauge jars can be washed and reused across your kitchen pantry.',
        'काँच में न बदबू आती है, न स्वाद बदलता है, और घी का रंग व दाना साफ़ दिखता है। घी ख़त्म होने पर जार धोकर दाल-मसाले रख सकते हैं।'),
    },
    {
      id: 'texture-change',
      question: t('Why does the ghee look semi-solid in winter and liquid in summer?', 'घी सर्दी में जमता और गर्मी में पिघलता क्यों है?'),
      answer: t(
        'Natural buffalo ghee responds to ambient room temperature. In cooler weather it sets into a soft, granular semi-solid texture; in warm summer temperatures it gently melts into a clear golden liquid. Both states are completely normal and do not affect flavor or cooking performance.',
        'घी मौसम के हिसाब से बदलता है। ठंड में दानेदार जम जाता है और गर्मी में सुनहरा पिघल जाता है। दोनों बिल्कुल ठीक हैं, स्वाद पर कोई असर नहीं पड़ता।'),
    },
    {
      id: 'storage',
      question: t('How should I store my jar after opening?', 'जार खोलने के बाद कैसे रखें?'),
      answer: t(
        'Keep the glass jar tightly closed in a cool, dry cupboard away from direct sunlight and stovetop steam. Always scoop using a clean, completely dry wooden or metal spoon so moisture does not enter the jar.',
        'ढक्कन कसकर बंद करके ठंडी, सूखी जगह रखें। धूप और चूल्हे की भाप से दूर। हमेशा सूखा और साफ़ चम्मच डालें, पानी न जाए।'),
    },
    {
      id: 'shipping-cod',
      question: t('How can I pay, and how is the glass packed?', 'पैसे कैसे दे सकते हैं, और काँच टूटेगा तो नहीं?'),
      answer: t(
        `Every jar is wrapped in protective cushioned sleeves inside a double-walled shipping carton. Orders of ${free} or more ship free across serviceable PIN codes (smaller orders carry a flat ${fee} delivery fee).${s.codEnabled ? ' You can pay via Cash on Delivery or UPI upon delivery.' : ''}${s.onlinePayment ? ' You can also pay online with Razorpay.' : ''}`,
        `हर जार गद्देदार पैकिंग और मज़बूत डिब्बे में आता है। ${free} या ज़्यादा के order पर डिलीवरी फ़्री है, उससे कम पर ${fee}।${s.codEnabled ? ' सामान मिलने पर cash या UPI दे सकते हैं।' : ''}${s.onlinePayment ? ' चाहें तो Razorpay से online भी दे सकते हैं।' : ''}`),
    },
  ];
};
