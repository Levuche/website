import type { Kind } from '../india/pack.ts';
import type { Group, GroupId } from '../home/niches/index.ts';

/*
 * What someone types for their work, and the page that suits it. India has
 * twelve pages (../india/pack.ts) and everyone else about 170
 * (../home/niches). Work that is close to one but not the same takes its
 * colors and pictures and none of its words (`like`), and work nobody listed
 * still gets a page: with their own word on it and a list to fill in.
 */

export type Trade = {
  /** The page it starts from, or in India its kind; null for the plain one. */
  person: string | null;
  group?: GroupId;
  /** Only its colors and pictures are right for them. */
  like: boolean;
};

/** Each page, the words that mean it, then the words for work close to it. */
const INDIA: Record<Kind, readonly [same: string, like?: string]> = {
  restaurant: [
    'restaurant, dhaba, hotel food, biryani, thali restaurant, family restaurant, mess, रेस्टोरेंट, ढाबा, बिरयानी, રેસ્ટોરન્ટ, ઢાબા, हॉटेल, খাবার হোটেল, রেস্তোরাঁ, உணவகம்',
    'fast food, chinese, pizza, burger, momos, chaat, pani puri, golgappa, vada pav, pav bhaji, dosa, idli, south indian food, street food, food truck, food stall, canteen, bar, farsan, namkeen, चाट, पानी पुरी, मोमोज, फास्ट फूड, ફાસ્ટ ફૂડ, પાણીપુરી, ફરસાણ, ચાટ, वडापाव, ফাস্ট ফুড, ফুচকা, মোমো',
  ],
  cafe: [
    'cafe, café, coffee, coffee shop, tea stall, chai, tea shop, चाय, कैफ़े, कैफे, ચા, કાફે, चहा, चहा टपरी, চা, ক্যাফে, டீ கடை, காபி',
    'juice, juice center, shake, ice cream, lassi, sugarcane juice, जूस, आइसक्रीम, જ્યૂસ, આઈસ્ક્રીમ, रस, জুস, ஜூஸ்',
  ],
  baker: [
    'baker, bakery, cake, cakes, cupcake, home baker, chocolate, cookies, केक, बेकरी, કેક, બેકરી, কেক, বেকারি, கேக், பேக்கரி',
    'sweets, mithai, sweet shop, dessert, मिठाई, મીઠાઈ, मिठाई दुकान, মিষ্টি, ஸ்வீட்ஸ், இனிப்பு',
  ],
  tiffin: [
    'tiffin, dabba, dabbawala, home food, home cooked food, lunch box, meals, टिफ़िन, टिफिन, डब्बा, घर का खाना, ટિફિન, ઘરનું જમવાનું, डबा, টিফিন, ঘরোয়া খাবার, டிபன், வீட்டு சாப்பாடு',
    'catering, caterer, cook, pickle, papad, masala, khakhra, chef, कैटरिंग, अचार, पापड़, रसोइया, કેટરિંગ, અથાણું, ખાખરા, પાપડ, केटरिंग, लोणचं, ক্যাটারিং, আচার, கேட்டரிங், ஊறுகாய்',
  ],
  shop: [
    'shop, store, kirana, grocery, general store, provision store, supermarket, mart, किराना, दुकान, जनरल स्टोर, કરિયાણું, કરિયાણા, દુકાન, किराणा, मुदिखाना, মুদি, দোকান, மளிகை, கடை',
    'medical, medical store, pharmacy, chemist, hardware, hardware shop, stationery, book shop, xerox, mobile shop, electronics, electrical shop, furniture, footwear, shoes, optician, chashma, vegetable, fruit, dairy, milk, pet shop, toys, cycle shop, paan, gift shop, flower, florist, nursery plants, petrol, tyre, auto parts, मेडिकल, हार्डवेयर, स्टेशनरी, मोबाइल, सब्ज़ी, सब्जी, फल, दूध, डेयरी, जूते, मोबाइल दुकान, મેડિકલ, હાર્ડવેર, સ્ટેશનરી, મોબાઇલ, શાકભાજી, દૂધ, ફૂલ, भाजी, दूध डेअरी, ওষুধ, সবজি, মোবাইল, மருந்து, காய்கறி, மொபைல், fish seller, fish, chicken, mutton, meat, eggs, egg seller, spices, dry fruits, snacks, pooja items, puja, organic, farmer, farm, farming, water supplier, scrap, scrap dealer, kabadi, wedding cards, diamond, tractor rent, rent, rental, tent house, मछली, चिकन, मसाले, किसान, મસાલા, ખેડૂત',
  ],
  welder: [
    'welder, welding, fabrication, fabricator, gate, grill, iron work, steel work, वेल्डर, वेल्डिंग, फैब्रिकेशन, વેલ્ડર, વેલ્ડિંગ, ફેબ્રિકેશન, वेल्डिंग काम, ওয়েল্ডিং, ওয়েল্ডার, வெல்டிங்',
    'plumber, plumbing, electrician, carpenter, mistri, painter, ac repair, fridge repair, washing machine, appliance repair, mechanic, garage, car repair, bike repair, car wash, driver, taxi, cab, tempo, transport, packers, movers, tiles, mason, contractor, builder, construction, aluminium, glass work, cctv, solar, ro service, water purifier, computer repair, mobile repair, phone repair, watch repair, tailor machine, pest control, cleaning, house cleaning, laundry, dry clean, gardener, security, key maker, printing, borewell, waterproofing, pop ceiling, false ceiling, प्लंबर, इलेक्ट्रीशियन, बढ़ई, मिस्त्री, पेंटर, मैकेनिक, गैरेज, ड्राइवर, टैक्सी, एसी रिपेयर, मोबाइल रिपेयर, सफाई, પ્લમ્બર, ઇલેક્ટ્રિશિયન, સુથાર, મિસ્ત્રી, પેઇન્ટર, મિકેનિક, ગેરેજ, ડ્રાઇવર, ટેક્સી, એસી રિપેર, મોબાઇલ રિપેર, इलेक्ट्रिशियन, सुतार, गवंडी, মিস্ত্রি, ইলেকট্রিশিয়ান, কাঠমিস্ত্রি, গ্যারেজ, பிளம்பர், எலக்ட்ரீஷியன், தச்சர், மெக்கானிக், mobile repairing, laptop repair, laptop repairing, tv repair, tv repairing, repair, repairing, tile work, tile, maid, house maid, jcb, generator, ambulance, courier, courier service, driver on call, bike rent, car rent, car rental, flex banner, banner, sign board, रिपेयर, रिपेयरिंग, રિપેર, રિપેરિંગ',
  ],
  mehendi: [
    'mehendi, mehndi, henna, मेहंदी, मेहँदी, મહેંદી, मेंदी, মেহেন্দি, মেহেদি, மெஹந்தி, மருதாணி',
    'beauty parlour, beauty parlor, parlour, parlor, salon, saloon, makeup, bridal makeup, hair, hair salon, barber, nails, nail art, spa, facial, threading, waxing, tattoo, tailor, tailoring, boutique, blouse, stitching, embroidery, bangles, rangoli, saree draping, ब्यूटी पार्लर, पार्लर, मेकअप, नाई, सैलून, दर्ज़ी, दर्जी, सिलाई, बुटीक, બ્યુટી પાર્લર, પાર્લર, મેકઅપ, સલૂન, દરજી, સિલાઈ, બુટિક, शिंपी, शिवणकाम, বিউটি পার্লার, দর্জি, মেকআপ, பியூட்டி பார்லர், தையல், மேக்கப், pet grooming, dog trainer',
  ],
  'online-seller': [
    'online seller, online shop, online store, instagram shop, instagram seller, reseller, whatsapp seller, handmade, bags, meesho, ऑनलाइन दुकान, ऑनलाइन शॉप, ઓનલાઇન દુકાન, ઓનલાઇન શોપ, ऑनलाइन विक्री, অনলাইন দোকান, ஆன்லைன் கடை',
    'clothes, clothing, cloth, garments, saree, sarees, kurti, dress, fashion, jewellery, jewelry, imitation jewellery, gold, cosmetics, perfume, candles, soap, resin, crochet, knitting, pottery, handicraft, home decor, gifts, gift hamper, rakhi, digital products, ebook, कपड़े, साड़ी, कुर्ती, ज्वेलरी, गहने, गिफ्ट, કપડાં, સાડી, કુર્તી, જ્વેલરી, ઘરેણાં, ગિફ્ટ, कपडे, साडी, दागिने, শাড়ি, কাপড়, গয়না, புடவை, துணி, நகை, candle making, soap making',
  ],
  yoga: [
    'yoga, yoga teacher, yoga class, योग, योगा, યોગ, યોગા, যোগ, যোগব্যায়াম, யோகா',
    'gym, fitness, personal trainer, zumba, aerobics, pilates, meditation, dance, dance class, garba, garba class, bharatnatyam, kathak, karate, martial arts, swimming, cricket coaching, sports, physiotherapy, physio, dietician, dietitian, nutrition, ayurveda, massage, doctor, clinic, dentist, homeopathy, जिम, फिटनेस, डांस, गरबा, डॉक्टर, क्लिनिक, જિમ, ફિટનેસ, ડાન્સ, ગરબા, ડૉક્ટર, ક્લિનિક, नृत्य, দাঁতের ডাক্তার, নাচ, জিম, ডাক্তার, நடனம், ஜிம், டாக்டர், physiotherapist, nurse, old age care, chess coach, coach',
  ],
  tuition: [
    'tuition, tution, coaching, tutor, teacher, classes, maths, science classes, coaching classes, ट्यूशन, कोचिंग, टीचर, ટ્યુશન, કોચિંગ, શિક્ષક, शिकवणी, क्लासेस, টিউশন, কোচিং, শিক্ষক, டியூஷன், ஆசிரியர்',
    'spoken english, english speaking, abacus, computer class, drawing class, art class, craft class, driving school, music class, school, playschool, preschool, day care, creche, library, ielts, upsc, career, job consultant, consultant, ca, accountant, gst, tax, lawyer, advocate, insurance, lic, loan, astrologer, jyotish, pandit, vastu, travel agent, tours, real estate, property, broker, marriage bureau, स्पोकन इंग्लिश, ड्राइविंग स्कूल, वकील, ज्योतिष, पंडित, बीमा, प्रॉपर्टी, ट्रैवल, વકીલ, જ્યોતિષ, વીમો, પ્રોપર્ટી, ટ્રાવેલ, ડ્રાઇવિંગ સ્કૂલ, वकील, विमा, উকিল, জ্যোতিষ, বীমা, வக்கீல், ஜோதிடர், notary, job placement, travel agency, travel, baby sitting, babysitting, pg, pg hostel, hostel, hotel rooms, resort, homestay, guest house, ट्रैवल एजेंसी, हॉस्टल',
  ],
  'video-editor': [
    'video editor, video editing, reels, editor, youtube editor, वीडियो एडिटर, વિડિયો એડિટર, व्हिडिओ एडिटर, ভিডিও এডিটর, வீடியோ எடிட்டர்',
    'photographer, photography, photo studio, videographer, wedding photography, drone, graphic designer, designer, logo, web designer, website, app developer, software, freelancer, social media, digital marketing, content creator, influencer, blogger, youtuber, podcast, writer, interior designer, architect, फ़ोटोग्राफ़र, फोटोग्राफर, डिज़ाइनर, यूट्यूबर, ફોટોગ્રાફર, ડિઝાઇનર, યુટ્યુબર, छायाचित्रकार, ফটোগ্রাফার, ডিজাইনার, போட்டோகிராபர், டிசைனர்',
  ],
  musician: [
    'musician, singer, band, music, guitar, tabla, harmonium, bhajan, गायक, संगीत, भजन, ગાયક, સંગીત, ભજન, गायन, গায়ক, গান, பாடகர், இசை',
    'dj, sound, anchor, emcee, magician, event, event manager, event planner, wedding planner, decoration, decorator, mandap, balloon, party, orchestra, dhol, comedian, artist, painter art, डीजे, डेकोरेशन, इवेंट, ढोल, ડીજે, ડેકોરેશન, ઇવેન્ટ, ઢોલ, मंडप, ডিজে, ডেকোরেশন, டிஜே, அலங்காரம்',
  ],
};

const tidy = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFC')
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ')
    .trim();

/** Words in many kinds of work: "a tennis coach" is no leadership coach, and a toy shop sells no flour. Alone, they mean their own page. */
const WIDE = new Set(
  'coach teacher school studio trainer maker cleaning sports security events shop store artist repair consultant designer driver'.split(
    ' '
  )
);

type Entry = { word: string; trade: Trade };

/** The longest of the words in `typed`, or one it is the start of. */
function closest(typed: string, entries: readonly Entry[]): Trade | null {
  const text = tidy(typed);
  if (!text) return null;
  const padded = ` ${text} `;
  let best: Entry | null = null;
  for (const entry of entries) {
    if (WIDE.has(entry.word) && text !== entry.word) continue;
    if (
      padded.includes(` ${entry.word} `) ||
      // "photographers", "tailors": one letter or two more.
      padded.includes(` ${entry.word}s `)
    )
      if (!best || entry.word.length > best.word.length) best = entry;
  }
  if (best) return best.trade;
  if (text.length < 3) return null;
  return entries.find(({ word }) => word.startsWith(text))?.trade ?? null;
}

const INDIAN: readonly Entry[] = Object.entries(INDIA).flatMap(
  ([kind, [same, like = '']]) =>
    [same, like].flatMap((words, at) =>
      words
        .split(',')
        .map(tidy)
        .filter(Boolean)
        .map((word) => ({ word, trade: { person: kind, like: at === 1 } }))
    )
);

/** The kind of page for work someone in India typed, in any language. */
export const indiaTrade = (typed: string): Trade =>
  closest(typed, INDIAN) ?? { person: null, like: true };

let world: readonly Entry[] | null = null;

/** Close to one of the world's pages, for work without one of its own. */
const NEAR: Record<string, string> = {
  tutor: 'math-tutor',
  hvac: 'phone-repair',
  roofer: 'phone-repair',
  roofing: 'phone-repair',
  'home inspector': 'phone-repair',
  'lawn care': 'florist',
  'tree service': 'florist',
  'pool cleaning': 'house-cleaner',
  'carpet cleaning': 'house-cleaner',
  'window cleaning': 'house-cleaner',
  'pressure washing': 'house-cleaner',
  'junk removal': 'house-cleaner',
  brewery: 'restaurant',
  'dog walker': 'dog-trainer',
  'pet sitter': 'dog-trainer',
  'dog groomer': 'pet-groomer',
  'car detailing': 'detailer',
  veterinarian: 'pet-groomer',
  vet: 'pet-groomer',
  chiropractor: 'stretching',
  'martial arts': 'boxing',
  'nail salon': 'nails',
  'hair salon': 'hair-stylist',
  'yoga studio': 'yoga',
  'dance studio': 'dance',
  'swim school': 'swimming',
  'auto repair': 'bike-repair',
  'airport shuttle': 'detailer',
  'financial advisor': 'budgeting',
  'mortgage broker': 'real-estate',
  'graphic designer': 'web-designer',
  'interior designer': 'stylist',
  'virtual assistant': 'freelancer',
  copywriter: 'freelancer',
  boutique: 'stylist',
  'party rentals': 'party-planner',
  'bounce house': 'party-planner',
  magician: 'party-planner',
  clown: 'party-planner',
  beekeeper: 'homesteader',
  welder: 'phone-repair',
  plumber: 'phone-repair',
  electrician: 'phone-repair',
  handyman: 'phone-repair',
  carpenter: 'bike-repair',
  mechanic: 'bike-repair',
  locksmith: 'bike-repair',
  gardener: 'florist',
  landscaper: 'florist',
  caterer: 'restaurant',
  'food truck': 'restaurant',
  bar: 'restaurant',
  spa: 'lash-brow',
  tattoo: 'henna',
  lawyer: 'tax-preparer',
  attorney: 'tax-preparer',
  notary: 'tax-preparer',
  insurance: 'real-estate',
  dentist: 'nutrition',
  doctor: 'nutrition',
  therapist: 'meditation',
  massage: 'stretching',
  nanny: 'kids-activities',
  babysitter: 'kids-activities',
  daycare: 'kids-activities',
  driver: 'detailer',
  taxi: 'detailer',
  moving: 'house-cleaner',
  painter: 'house-cleaner',
  laundry: 'house-cleaner',
  shop: 'bookstore',
  store: 'bookstore',
};

/** The page for work anyone else typed. */
export function worldTrade(typed: string, groups: readonly Group[]): Trade {
  if (!world) {
    const known = groups.flatMap(({ id: group, people }) =>
      people.flatMap(({ id, who, words }): Entry[] => {
        const trade: Trade = { person: id, group, like: false };
        const name = tidy(who.replace(/^(an?|the) /, ''));
        return [
          { word: name, trade },
          { word: tidy(id.replace(/-/g, ' ')), trade },
          ...words
            .split(' ')
            .map(tidy)
            .filter((word) => word.length > 3)
            // One word of many says less than the whole name.
            .map((word) => ({ word, trade })),
        ];
      })
    );
    const near = Object.entries(NEAR).flatMap(([word, id]): Entry[] => {
      const found = known.find(({ trade }) => trade.person === id);
      return found ? [{ word, trade: { ...found.trade, like: true } }] : [];
    });
    world = [...near, ...known];
  }
  return closest(typed, world) ?? { person: null, like: true };
}
