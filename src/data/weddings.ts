import amalfiImg from '../assets/images/wedding_amalfi_sunset_1798699218723.jpg';
import cathedralImg from '../assets/images/wedding_cathedral_veil_1798699217832.jpg';
import receptionImg from '../assets/images/wedding_candlelight_reception_1798699219795.jpg';
import firstDanceImg from '../assets/images/wedding_first_dance_color_1798703872076.jpg';
import alpineImg from '../assets/images/wedding_alpine_mist_1798699219839.jpg';
import champagneImg from '../assets/images/wedding_champagne_dusk_1798699220271.jpg';
import engagementTerraceImg from '../assets/images/engagement_terrace_proposal_1798700739855.jpg';
import engagementParisImg from '../assets/images/engagement_paris_balcony_1798700739077.jpg';
import birthdayDinnerImg from '../assets/images/birthday_candlelight_dinner_1798700742239.jpg';
import birthdayConservatoryImg from '../assets/images/birthday_conservatory_toast_1798700755136.jpg';

export type CelebrationEventType = 'Wedding' | 'Engagement' | 'Birthday Party';

export interface ExifData {
  camera: string;
  lens: string;
  aperture: string;
  shutter: string;
  iso: string;
}

export interface WeddingPhoto {
  id: string;
  index: string;
  title: string;
  couple: string;
  location: string;
  season: string;
  year: number;
  eventType: CelebrationEventType;
  category: 'Portrait' | 'Ceremony' | 'Reception' | 'Elopement' | 'Proposal' | 'Milestone';
  aspectRatio: number; // width / height
  imageUrl: string;
  alt: string;
  story: string;
  exif: ExifData;
  printSize: string;
}

export const WEDDING_PHOTOS: WeddingPhoto[] = [
  {
    id: 'amalfi-golden-hour',
    index: '01',
    title: 'Terrace Over Positano',
    couple: 'Clara & Matteo',
    location: 'Amalfi Coast, Italy',
    season: 'September',
    year: 2026,
    eventType: 'Wedding',
    category: 'Portrait',
    aspectRatio: 4 / 3,
    imageUrl: amalfiImg,
    alt: 'Bride in an ivory silk gown and groom in a black tuxedo holding hands on a limestone cliffside terrace overlooking the Amalfi Coast at golden hour',
    story:
      'Captured ten minutes before the sun slipped behind the Tyrrhenian horizon. Salt air lifted the silk veil across the stone terrace while distant ferry lights began to trace the bay below.',
    exif: {
      camera: 'Hasselblad X2D 100C',
      lens: '80mm f/1.9',
      aperture: 'f/2.2',
      shutter: '1/1250s',
      iso: '100',
    },
    printSize: '120 × 90 cm',
  },
  {
    id: 'cathedral-veil-light',
    index: '02',
    title: 'Afternoon in the Loggia',
    couple: 'Elena & Laurent',
    location: 'Florence, Italy',
    season: 'May',
    year: 2026,
    eventType: 'Wedding',
    category: 'Ceremony',
    aspectRatio: 3 / 4,
    imageUrl: cathedralImg,
    alt: 'Bride standing beside tall arched Renaissance villa windows with her cathedral-length lace veil suspended in soft afternoon light',
    story:
      'Between the quiet of getting ready and the bells of the courtyard ceremony, a sudden draft caught Elena’s lace veil in a single shaft of Florentine spring light.',
    exif: {
      camera: 'Leica SL3',
      lens: '50mm Summilux',
      aperture: 'f/1.8',
      shutter: '1/640s',
      iso: '160',
    },
    printSize: '90 × 120 cm',
  },
  {
    id: 'tuscan-candlelight-dinner',
    index: '03',
    title: 'Long Table Under Blue Hour',
    couple: 'Sofia & Julian',
    location: 'Val d’Orcia, Tuscany',
    season: 'October',
    year: 2025,
    eventType: 'Wedding',
    category: 'Reception',
    aspectRatio: 16 / 9,
    imageUrl: receptionImg,
    alt: 'Wide architectural view of a long linen wedding banquet table glowing with hundreds of taper candles inside a stone Tuscan courtyard at twilight',
    story:
      'Ninety guests gathered along a single forty-meter table framed by medieval stone arches. As dusk turned cobalt overhead, beeswax tapers and warm string bulbs became the only light.',
    exif: {
      camera: 'Hasselblad X2D 100C',
      lens: '38mm f/2.5',
      aperture: 'f/2.8',
      shutter: '1/60s',
      iso: '800',
    },
    printSize: '150 × 84 cm',
  },
  {
    id: 'silver-gelatin-waltz',
    index: '04',
    title: 'First Turn Under Chandeliers',
    couple: 'Hannah & Owen',
    location: 'London, England',
    season: 'November',
    year: 2025,
    eventType: 'Wedding',
    category: 'Reception',
    aspectRatio: 3 / 4,
    imageUrl: firstDanceImg,
    alt: 'Color fine-art wedding photograph of bride and groom laughing mid-twirl during their first dance beneath warm golden ballroom chandeliers',
    story:
      'Captured under warm crystal chandeliers to preserve the golden glow of candlelight, flowing ivory tulle, and unguarded laughter echoing between Corinthian columns.',
    exif: {
      camera: 'Leica M11',
      lens: '35mm Summicron',
      aperture: 'f/2.0',
      shutter: '1/125s',
      iso: '1600',
    },
    printSize: '90 × 120 cm',
  },
  {
    id: 'alpine-bridge-mist',
    index: '05',
    title: 'Crossing the Timber Mist',
    couple: 'Nora & Lukas',
    location: 'Engadin Valley, Switzerland',
    season: 'August',
    year: 2025,
    eventType: 'Wedding',
    category: 'Elopement',
    aspectRatio: 4 / 3,
    imageUrl: alpineImg,
    alt: 'Newlywed couple walking hand in hand across an old stone bridge framed by pine forests and misty alpine mountains at twilight',
    story:
      'After an afternoon rain cleared the valley, Nora and Lukas exchanged private vows beside the glacial river before crossing the eighteenth-century stone bridge into low cloud.',
    exif: {
      camera: 'Hasselblad X2D 100C',
      lens: '55mm f/2.5',
      aperture: 'f/3.2',
      shutter: '1/250s',
      iso: '200',
    },
    printSize: '120 × 90 cm',
  },
  {
    id: 'champagne-tower-dusk',
    index: '06',
    title: 'Sparkling Dusk Above the Skyline',
    couple: 'Maya & Daniel',
    location: 'Central London, UK',
    season: 'June',
    year: 2026,
    eventType: 'Wedding',
    category: 'Reception',
    aspectRatio: 4 / 3,
    imageUrl: champagneImg,
    alt: 'Joyful bride and groom laughing beside a glowing crystal champagne tower on a rooftop glass terrace overlooking twilight city lights',
    story:
      'The final pour hit the summit of the coupe tower just as the skyline flickered awake, wrapping the rooftop glass terrace in warm amber reflections.',
    exif: {
      camera: 'Leica SL3',
      lens: '35mm APO-Summicron',
      aperture: 'f/2.0',
      shutter: '1/160s',
      iso: '1000',
    },
    printSize: '120 × 90 cm',
  },
  {
    id: 'terrace-proposal-ravello',
    index: '07',
    title: 'Yes Above the Bay',
    couple: 'Amelia & Thomas',
    location: 'Ravello, Italy',
    season: 'July',
    year: 2026,
    eventType: 'Engagement',
    category: 'Proposal',
    aspectRatio: 4 / 3,
    imageUrl: engagementTerraceImg,
    alt: 'Newly engaged couple laughing in an embrace on a stone Mediterranean cliffside terrace just after a sunset proposal with champagne flutes nearby',
    story:
      'Moments after Thomas slipped the solitaire onto her hand, the laughter echoed off the limestone balustrade while chilled champagne caught the last blush of twilight over the bay.',
    exif: {
      camera: 'Hasselblad X2D 100C',
      lens: '55mm f/2.5',
      aperture: 'f/2.2',
      shutter: '1/800s',
      iso: '160',
    },
    printSize: '120 × 90 cm',
  },
  {
    id: 'paris-balcony-engagement',
    index: '08',
    title: 'Evening Above Paris',
    couple: 'Camille & Henrik',
    location: 'Paris, France',
    season: 'April',
    year: 2026,
    eventType: 'Engagement',
    category: 'Portrait',
    aspectRatio: 3 / 4,
    imageUrl: engagementParisImg,
    alt: 'Engaged couple embracing on a wrought-iron Haussmann balcony overlooking the illuminated Eiffel Tower at blue hour with chandelier glow behind them',
    story:
      'As the salon chandelier warmed the open French doors, the Eiffel Tower flickered on across the rooftops for their private blue-hour engagement session.',
    exif: {
      camera: 'Leica SL3',
      lens: '50mm Summilux',
      aperture: 'f/1.8',
      shutter: '1/200s',
      iso: '400',
    },
    printSize: '90 × 120 cm',
  },
  {
    id: 'candlelight-milestone-birthday',
    index: '09',
    title: 'Wishes in Candlelight',
    couple: 'Isabelle’s 30th Dinner',
    location: 'Milan, Italy',
    season: 'November',
    year: 2025,
    eventType: 'Birthday Party',
    category: 'Milestone',
    aspectRatio: 4 / 3,
    imageUrl: birthdayDinnerImg,
    alt: 'Smiling woman in a black evening gown holding a champagne coupe beside a minimal ivory cake lit by tall gold taper candles as friends toast around her',
    story:
      'An intimate candlelit supper for twenty closest friends, framed by tall gold tapers, cut-crystal coupes, and unscripted laughter around the midnight cake.',
    exif: {
      camera: 'Leica SL3',
      lens: '35mm APO-Summicron',
      aperture: 'f/2.0',
      shutter: '1/125s',
      iso: '1250',
    },
    printSize: '120 × 90 cm',
  },
  {
    id: 'conservatory-birthday-toast',
    index: '10',
    title: 'Midnight at the Conservatory',
    couple: 'Marcus’s 40th Soirée',
    location: 'Mayfair, London',
    season: 'September',
    year: 2026,
    eventType: 'Birthday Party',
    category: 'Milestone',
    aspectRatio: 16 / 9,
    imageUrl: birthdayConservatoryImg,
    alt: 'Friends clinking crystal champagne coupes on a candlelit rooftop terrace outside a glass conservatory illuminated by golden string lights overlooking London at dusk',
    story:
      'Golden lantern glow spilled out of the rooftop glass conservatory as friends raised crystal coupes beneath the cobalt London skyline to celebrate four remarkable decades.',
    exif: {
      camera: 'Hasselblad X2D 100C',
      lens: '38mm f/2.5',
      aperture: 'f/2.5',
      shutter: '1/100s',
      iso: '1000',
    },
    printSize: '150 × 84 cm',
  },
];

export const STUDIO_METRICS = [
  { label: 'Celebrations Captured', value: '180+' },
  { label: 'Countries Photographed', value: '18' },
  { label: 'Museum Print Format', value: '100 MP' },
  { label: 'Availability Remaining', value: '6 Dates' },
];
