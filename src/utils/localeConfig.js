// Worldwide ISO 3166-1 alpha-2 country/territory codes (249 officially assigned entries)
export const ALL_COUNTRY_CODES = (
  'AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ ' +
  'BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ ' +
  'CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ ' +
  'DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR ' +
  'GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY ' +
  'HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP ' +
  'KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY ' +
  'MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ ' +
  'NA NC NE NF NG NI NL NO NP NR NU NZ OM ' +
  'PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW ' +
  'SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ ' +
  'TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ ' +
  'UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW'
).split(' ');

// Shared currency groups (ISO 4217)
const SHARED_CURRENCY_GROUPS = {
  EUR: 'AD AT AX BE BL CY DE EE ES FI FR GF GP GR HR IE IT LT LU LV MC ME MF MQ MT NL PM PT RE SI SK SM TF VA YT',
  USD: 'AS BQ EC FM GU IO MH MP PR PW SV TC TL UM US VG VI',
  XOF: 'BF BJ CI GW ML NE SN TG',
  XAF: 'CF CG CM GA GQ TD',
  XCD: 'AG AI DM GD KN LC MS VC',
  XPF: 'NC PF WF',
  AUD: 'AU CC CX HM KI NF NR TV',
  NZD: 'CK NU NZ PN TK',
  GBP: 'GB GG IM JE GS',
  DKK: 'DK FO GL',
  NOK: 'BV NO SJ',
  CHF: 'CH LI',
  MAD: 'EH MA',
  ZAR: 'LS NA ZA',
  ILS: 'IL PS',
  SHP: 'SH',
  FKP: 'FK',
  GIP: 'GI',
};

const UNIQUE_COUNTRY_CURRENCIES = {
  AE: 'AED', AF: 'AFN', AL: 'ALL', AM: 'AMD', AO: 'AOA', AQ: 'USD', AR: 'ARS', AW: 'AWG', AZ: 'AZN',
  BA: 'BAM', BB: 'BBD', BD: 'BDT', BG: 'BGN', BH: 'BHD', BI: 'BIF', BM: 'BMD', BN: 'BND', BO: 'BOB',
  BR: 'BRL', BS: 'BSD', BT: 'BTN', BW: 'BWP', BY: 'BYN', BZ: 'BZD',
  CA: 'CAD', CD: 'CDF', CL: 'CLP', CN: 'CNY', CO: 'COP', CR: 'CRC', CU: 'CUP', CV: 'CVE', CW: 'ANG', CZ: 'CZK',
  DJ: 'DJF', DO: 'DOP', DZ: 'DZD', EG: 'EGP', ER: 'ERN', ET: 'ETB',
  FJ: 'FJD', GE: 'GEL', GH: 'GHS', GM: 'GMD', GN: 'GNF', GT: 'GTQ', GY: 'GYD',
  HK: 'HKD', HN: 'HNL', HT: 'HTG', HU: 'HUF',
  ID: 'IDR', IN: 'INR', IQ: 'IQD', IR: 'IRR', IS: 'ISK',
  JM: 'JMD', JO: 'JOD', JP: 'JPY',
  KE: 'KES', KG: 'KGS', KH: 'KHR', KM: 'KMF', KP: 'KPW', KR: 'KRW', KW: 'KWD', KY: 'KYD', KZ: 'KZT',
  LA: 'LAK', LB: 'LBP', LK: 'LKR', LR: 'LRD', LY: 'LYD',
  MD: 'MDL', MG: 'MGA', MK: 'MKD', MM: 'MMK', MN: 'MNT', MO: 'MOP', MR: 'MRU', MU: 'MUR', MV: 'MVR', MW: 'MWK', MX: 'MXN', MY: 'MYR', MZ: 'MZN',
  NG: 'NGN', NI: 'NIO', NP: 'NPR',
  OM: 'OMR', PA: 'PAB', PE: 'PEN', PG: 'PGK', PH: 'PHP', PK: 'PKR', PL: 'PLN', PY: 'PYG',
  QA: 'QAR', RO: 'RON', RS: 'RSD', RU: 'RUB', RW: 'RWF',
  SA: 'SAR', SB: 'SBD', SC: 'SCR', SD: 'SDG', SE: 'SEK', SG: 'SGD', SL: 'SLL', SO: 'SOS', SR: 'SRD', SS: 'SSP', ST: 'STN', SX: 'ANG', SY: 'SYP', SZ: 'SZL',
  TH: 'THB', TJ: 'TJS', TM: 'TMT', TN: 'TND', TO: 'TOP', TR: 'TRY', TT: 'TTD', TW: 'TWD', TZ: 'TZS',
  UA: 'UAH', UG: 'UGX', UY: 'UYU', UZ: 'UZS',
  VE: 'VES', VN: 'VND', VU: 'VUV', WS: 'WST', YE: 'YER', ZM: 'ZMW', ZW: 'ZWG',
};

const COUNTRY_CURRENCY_MAP = (() => {
  const map = { ...UNIQUE_COUNTRY_CURRENCIES };
  for (const [currency, list] of Object.entries(SHARED_CURRENCY_GROUPS)) {
    for (const code of list.split(' ')) {
      map[code] = currency;
    }
  }
  return map;
})();

const SECONDARY_CURRENCY_MAP = {
  LR: 'USD',
  KH: 'USD',
  LB: 'USD',
  PA: 'USD',
  BS: 'USD',
  ZW: 'USD',
  AR: 'USD',
  VE: 'USD',
  VN: 'USD',
  EC: 'USD',
  SV: 'USD',
  TL: 'USD',
  HT: 'USD',
  BT: 'INR',
  NP: 'INR',
  LS: 'ZAR',
  NA: 'ZAR',
  SZ: 'ZAR',
  BN: 'SGD',
};

const LOCALE_MAP = {
  IN: 'en-IN',
  AU: 'en-AU',
  LR: 'en-LR',
  US: 'en-US',
  GB: 'en-GB',
  CA: 'en-CA',
  NZ: 'en-NZ',
  SG: 'en-SG',
  IE: 'en-IE',
  ZA: 'en-ZA',
  NG: 'en-NG',
  KE: 'en-KE',
  GH: 'en-GH',
  PK: 'en-PK',
  LK: 'en-LK',
  PH: 'en-PH',
  AE: 'en-AE',
  JP: 'ja-JP',
  KR: 'ko-KR',
  CN: 'zh-CN',
  TW: 'zh-TW',
  HK: 'en-HK',
  DE: 'de-DE',
  AT: 'de-AT',
  CH: 'de-CH',
  FR: 'fr-FR',
  BE: 'fr-BE',
  ES: 'es-ES',
  MX: 'es-MX',
  AR: 'es-AR',
  CO: 'es-CO',
  CL: 'es-CL',
  BR: 'pt-BR',
  PT: 'pt-PT',
  IT: 'it-IT',
  NL: 'nl-NL',
  SE: 'sv-SE',
  NO: 'nb-NO',
  DK: 'da-DK',
  FI: 'fi-FI',
  PL: 'pl-PL',
  TR: 'tr-TR',
  SA: 'ar-SA',
  EG: 'ar-EG',
  ID: 'id-ID',
  MY: 'ms-MY',
  TH: 'th-TH',
  VN: 'vi-VN',
  BD: 'bn-BD',
  IL: 'he-IL',
  RU: 'ru-RU',
  UA: 'uk-UA',
};

const PREFERRED_SYMBOL_MAP = {
  INR: '₹',
  AUD: 'A$',
  LRD: 'L$',
  USD: '$',
  CAD: 'CA$',
  NZD: 'NZ$',
  SGD: 'S$',
  HKD: 'HK$',
  GBP: '£',
  EUR: '€',
  JPY: '¥',
  CNY: '¥',
  KRW: '₩',
  NGN: '₦',
  GHS: 'GH₵',
  KES: 'KSh',
  ZAR: 'R',
  AED: 'AED ',
  SAR: 'SAR ',
  BRL: 'R$',
  CHF: 'CHF ',
  PHP: '₱',
  THB: '฿',
  VND: '₫',
  TRY: '₺',
  PLN: 'zł',
  SEK: 'kr',
  NOK: 'kr',
  DKK: 'kr',
  ILS: '₪',
  PKR: 'Rs ',
  BDT: '৳',
  LKR: 'Rs ',
  NPR: 'Rs ',
};

const MDY_COUNTRIES = new Set(['US', 'FM', 'MH', 'PW', 'PH', 'PR', 'AS', 'GU', 'MP', 'VI', 'UM', 'BZ']);
const YMD_COUNTRIES = new Set(['JP', 'CN', 'KR', 'KP', 'TW', 'HU', 'LT', 'SE', 'CA', 'MN', 'BT', 'IR']);
const DOT_DMY_COUNTRIES = new Set(['DE', 'AT', 'CH', 'CZ', 'SK', 'SI', 'HR', 'RS', 'BA', 'ME', 'NO', 'FI', 'EE', 'LV', 'PL', 'RU', 'TR', 'UA', 'BY', 'BG', 'RO', 'IS']);
const IMPERIAL_COUNTRIES = new Set(['US', 'LR', 'MM']);
const HOUR12_COUNTRIES = new Set(['US', 'CA', 'AU', 'NZ', 'IN', 'PH', 'MY', 'SA', 'EG', 'JO', 'CO', 'MX', 'PK', 'BD']);
const SUNDAY_START_COUNTRIES = new Set(['US', 'CA', 'JP', 'BR', 'MX', 'IL', 'PH', 'TH', 'TW', 'HK', 'KR', 'IN', 'ZA', 'ZW', 'SG', 'ID', 'KE', 'GH', 'NG']);
const ZERO_DECIMAL_CURRENCIES = new Set(['JPY', 'KRW', 'VND', 'CLP', 'ISK', 'PYG', 'RWF', 'UGX', 'XOF', 'XAF', 'XPF', 'BIF', 'DJF', 'GNF', 'KMF', 'MGA', 'VUV']);

const TIMEZONE_TO_COUNTRY = {
  'Asia/Kolkata': 'IN',
  'Asia/Calcutta': 'IN',
  'Australia/Sydney': 'AU',
  'Australia/Melbourne': 'AU',
  'Australia/Brisbane': 'AU',
  'Australia/Perth': 'AU',
  'Australia/Adelaide': 'AU',
  'Africa/Monrovia': 'LR',
  'America/New_York': 'US',
  'America/Chicago': 'US',
  'America/Denver': 'US',
  'America/Los_Angeles': 'US',
  'Europe/London': 'GB',
  'America/Toronto': 'CA',
  'America/Vancouver': 'CA',
  'Asia/Tokyo': 'JP',
  'Asia/Singapore': 'SG',
  'Asia/Dubai': 'AE',
  'Europe/Berlin': 'DE',
  'Europe/Paris': 'FR',
  'Africa/Lagos': 'NG',
  'America/Sao_Paulo': 'BR',
  'Pacific/Auckland': 'NZ',
};

export function getCountryFlag(countryCode) {
  const code = String(countryCode || 'US').toUpperCase();
  if (!/^[A-Z]{2}$/.test(code)) return '🏳️';
  return String.fromCodePoint(...[...code].map((ch) => 127397 + ch.charCodeAt(0)));
}

const displayNamesCache = new Map();
export function getCountryName(countryCode, uiLocale = 'en') {
  const code = String(countryCode || 'US').toUpperCase();
  try {
    if (!displayNamesCache.has(uiLocale)) {
      displayNamesCache.set(uiLocale, new Intl.DisplayNames([uiLocale, 'en'], { type: 'region' }));
    }
    return displayNamesCache.get(uiLocale).of(code) || code;
  } catch {
    return code;
  }
}

export function getCurrencySymbol(currencyCode, locale = 'en-US') {
  const code = String(currencyCode || 'USD').toUpperCase();
  if (PREFERRED_SYMBOL_MAP[code]) {
    return PREFERRED_SYMBOL_MAP[code].trim();
  }
  try {
    const parts = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: code,
      currencyDisplay: 'narrowSymbol',
    }).formatToParts(0);
    const sym = parts.find((p) => p.type === 'currency')?.value;
    return sym || code;
  } catch {
    return code;
  }
}

export function getCountryList(uiLocale = 'en') {
  return ALL_COUNTRY_CODES.map((code) => ({
    code,
    name: getCountryName(code, uiLocale),
    flag: getCountryFlag(code),
    currency: COUNTRY_CURRENCY_MAP[code] || 'USD',
    secondaryCurrency: SECONDARY_CURRENCY_MAP[code] || null,
  })).sort((a, b) => a.name.localeCompare(b.name));
}

export function detectInitialCountryCode() {
  if (typeof navigator !== 'undefined') {
    const langs = navigator.languages?.length ? navigator.languages : [navigator.language];
    for (const lang of langs) {
      if (!lang) continue;
      const parts = lang.split(/[-_]/);
      const region = parts.find((p) => /^[A-Za-z]{2}$/.test(p) && p !== parts[0]);
      if (region && ALL_COUNTRY_CODES.includes(region.toUpperCase())) {
        return region.toUpperCase();
      }
    }
  }
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz && TIMEZONE_TO_COUNTRY[tz]) {
      return TIMEZONE_TO_COUNTRY[tz];
    }
  } catch {
    // Ignore timezone resolution error
  }
  return 'US';
}

export function getRegionConfig(countryCode = 'US', overrides = {}) {
  const code = ALL_COUNTRY_CODES.includes(String(countryCode).toUpperCase())
    ? String(countryCode).toUpperCase()
    : 'US';

  const primaryCurrency = COUNTRY_CURRENCY_MAP[code] || 'USD';
  const secondaryCurrency = SECONDARY_CURRENCY_MAP[code] || null;
  const defaultLocale = LOCALE_MAP[code] || `en-${code}`;

  const defaultDateFormat = MDY_COUNTRIES.has(code)
    ? 'MM/DD/YYYY'
    : YMD_COUNTRIES.has(code)
      ? 'YYYY-MM-DD'
      : DOT_DMY_COUNTRIES.has(code)
        ? 'DD.MM.YYYY'
        : 'DD/MM/YYYY';

  const defaultTimeFormat = HOUR12_COUNTRIES.has(code) ? '12h' : '24h';
  const defaultWeekStart = SUNDAY_START_COUNTRIES.has(code) ? 'sunday' : 'monday';
  const defaultUnits = IMPERIAL_COUNTRIES.has(code) ? 'imperial' : 'metric';

  const activeCurrency = overrides.activeCurrency || primaryCurrency;
  const locale = overrides.locale || defaultLocale;
  const currencySymbol = getCurrencySymbol(activeCurrency, locale);

  return {
    countryCode: code,
    countryName: getCountryName(code),
    flag: getCountryFlag(code),
    locale,
    currency: primaryCurrency,
    secondaryCurrency,
    activeCurrency,
    currencySymbol,
    dateFormat: overrides.dateFormat || defaultDateFormat,
    timeFormat: overrides.timeFormat || defaultTimeFormat,
    weekStart: overrides.weekStart || defaultWeekStart,
    units: overrides.units || defaultUnits,
  };
}

export function formatMoney(amount, regionConfig) {
  const numeric = Number(amount);
  const safeValue = Number.isFinite(numeric) ? numeric : 0;
  const cfg = regionConfig || getRegionConfig('US');
  const currency = cfg.activeCurrency || cfg.currency || 'USD';
  const locale = cfg.locale || 'en-US';
  const decimals = ZERO_DECIMAL_CURRENCIES.has(currency) ? 0 : 2;

  try {
    const formatter = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      currencyDisplay: 'narrowSymbol',
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
    const parts = formatter.formatToParts(safeValue);
    const preferredSymbol = PREFERRED_SYMBOL_MAP[currency];
    if (preferredSymbol) {
      return parts
        .map((part) => (part.type === 'currency' ? preferredSymbol : part.value))
        .join('');
    }
    return formatter.format(safeValue);
  } catch {
    const sym = cfg.currencySymbol || currency;
    return `${sym}${safeValue.toFixed(decimals)}`;
  }
}

export function formatRegionalDate(dateInput, regionConfig) {
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(date.getTime())) return String(dateInput || '');

  const cfg = regionConfig || getRegionConfig('US');
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const y = date.getFullYear();

  switch (cfg.dateFormat) {
    case 'MM/DD/YYYY':
      return `${m}/${d}/${y}`;
    case 'YYYY-MM-DD':
      return `${y}-${m}-${d}`;
    case 'DD.MM.YYYY':
      return `${d}.${m}.${y}`;
    case 'DD/MM/YYYY':
    default:
      return `${d}/${m}/${y}`;
  }
}

export function formatRegionalDateLong(dateInput, regionConfig) {
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(date.getTime())) return String(dateInput || '');
  const cfg = regionConfig || getRegionConfig('US');
  try {
    return new Intl.DateTimeFormat(cfg.locale || 'en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    }).format(date);
  } catch {
    return date.toDateString();
  }
}

export function formatRegionalTime(dateInput, regionConfig) {
  const cfg = regionConfig || getRegionConfig('US');
  const is12h = cfg.timeFormat === '12h';

  // Support "HH:MM" string directly
  if (typeof dateInput === 'string' && /^\d{1,2}:\d{2}$/.test(dateInput.trim())) {
    const [hStr, mStr] = dateInput.trim().split(':');
    const h = Number(hStr);
    const m = Number(mStr);
    if (!is12h) {
      return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    }
    const suffix = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 || 12;
    return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
  }

  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(date.getTime())) return String(dateInput || '');

  try {
    return new Intl.DateTimeFormat(cfg.locale || 'en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: is12h,
    }).format(date);
  } catch {
    return date.toLocaleTimeString();
  }
}

export function formatUnitValue(val, type, regionConfig) {
  const num = Number(val);
  if (!Number.isFinite(num)) return String(val || '');
  const cfg = regionConfig || getRegionConfig('US');
  const isImperial = cfg.units === 'imperial';

  switch (type) {
    case 'water': {
      // Base unit stored in ml
      if (isImperial) {
        const flOz = Math.round(num * 0.033814);
        return `${flOz} fl oz`;
      }
      if (num >= 1000) {
        return `${(num / 1000).toFixed(2).replace(/\.00$/, '')} L`;
      }
      return `${Math.round(num)} ml`;
    }
    case 'distance': {
      // Base unit stored in km
      if (isImperial) {
        return `${(num * 0.621371).toFixed(1)} mi`;
      }
      return `${num.toFixed(1).replace(/\.0$/, '')} km`;
    }
    case 'weight': {
      // Base unit stored in kg
      if (isImperial) {
        return `${(num * 2.20462).toFixed(1)} lb`;
      }
      return `${num.toFixed(1).replace(/\.0$/, '')} kg`;
    }
    case 'temperature': {
      // Base unit stored in C
      if (isImperial) {
        return `${Math.round((num * 9) / 5 + 32)}°F`;
      }
      return `${Math.round(num)}°C`;
    }
    default:
      return String(num);
  }
}

export function getLocalizedSampleData(regionConfig) {
  const cfg = regionConfig || getRegionConfig('US');
  const code = cfg.countryCode;
  const activeCurrency = cfg.activeCurrency || cfg.currency;

  const byCountry = {
    IN: {
      multiplier: 85,
      coffeeLabel: 'Filter coffee & breakfast',
      coffeeAmt: 180,
      groceryAmt: 1450,
      transportLabel: 'Metro pass top-up',
      transportAmt: 500,
      incomeLabel: 'Monthly salary deposit',
      incomeAmt: 125000,
      groceryBudget: 12000,
      foodBudget: 6000,
      transportBudget: 4000,
      goalTitle: 'Kerala backwaters trip',
      goalTarget: 75000,
      goalSaved: 32500,
      menuMeals: ['Poha & chai', 'Dal tadka, jeera rice & bhindi', 'Idli sambar', 'Paneer tikka wrap', 'Masala dosa', 'Veg pulao & raita', 'Sunday masala chai & pakora'],
      groceries: [
        { name: 'Basmati rice', quantity: '2 kg', category: 'Pantry' },
        { name: 'Fresh coriander & curry leaves', quantity: '2 bunches', category: 'Produce' },
        { name: 'A2 milk', quantity: '1 L', category: 'Dairy' },
        { name: 'Toor dal', quantity: '1 kg', category: 'Pantry' },
      ],
    },
    AU: {
      multiplier: 1.5,
      coffeeLabel: 'Morning flat white',
      coffeeAmt: 5.5,
      groceryAmt: 84.2,
      transportLabel: 'Opal / Myki card top-up',
      transportAmt: 35,
      incomeLabel: 'Fortnightly pay',
      incomeAmt: 3200,
      groceryBudget: 700,
      foodBudget: 350,
      transportBudget: 200,
      goalTitle: 'Tasmania coastal getaway',
      goalTarget: 3500,
      goalSaved: 1650,
      menuMeals: ['Avocado sourdough & poached eggs', 'Barramundi with roasted greens', 'Granola & berries', 'Chicken schnitzel salad', 'Flat white & banana bread', 'Thai green curry', 'Sunday roast lamb'],
      groceries: [
        { name: 'Oat milk', quantity: '2 L', category: 'Dairy' },
        { name: 'Sourdough loaf', quantity: '1 loaf', category: 'Bakery' },
        { name: 'Baby spinach', quantity: '250 g', category: 'Produce' },
        { name: 'Atlantic salmon', quantity: '500 g', category: 'Seafood' },
      ],
    },
    LR: {
      multiplier: activeCurrency === 'USD' ? 1 : 190,
      coffeeLabel: 'Local coffee & bread',
      coffeeAmt: activeCurrency === 'USD' ? 3.5 : 650,
      groceryAmt: activeCurrency === 'USD' ? 28 : 5300,
      transportLabel: 'Monrovia taxi fare',
      transportAmt: activeCurrency === 'USD' ? 5 : 950,
      incomeLabel: 'Monthly stipend / income',
      incomeAmt: activeCurrency === 'USD' ? 1450 : 275000,
      groceryBudget: activeCurrency === 'USD' ? 320 : 60000,
      foodBudget: activeCurrency === 'USD' ? 150 : 28500,
      transportBudget: activeCurrency === 'USD' ? 100 : 19000,
      goalTitle: 'Solar home battery fund',
      goalTarget: activeCurrency === 'USD' ? 1200 : 228000,
      goalSaved: activeCurrency === 'USD' ? 540 : 102600,
      menuMeals: ['Sweet potato & tea', 'Cassava leaf & steamed rice', 'Oatmeal & banana', 'Jollof rice with grilled fish', 'Plantain & fried egg', 'Palava sauce & rice', 'Sunday pepper soup'],
      groceries: [
        { name: 'Parboiled rice', quantity: '5 kg', category: 'Pantry' },
        { name: 'Fresh plantains', quantity: '1 bunch', category: 'Produce' },
        { name: 'Palm oil', quantity: '1 L', category: 'Pantry' },
        { name: 'Cassava greens', quantity: '2 bundles', category: 'Produce' },
      ],
    },
  };

  const preset = byCountry[code] || {
    coffeeLabel: 'Morning coffee & pastry',
    coffeeAmt: 6.5,
    groceryAmt: 64.8,
    transportLabel: 'Transit pass',
    transportAmt: 28,
    incomeLabel: 'Monthly salary',
    incomeAmt: 4200,
    groceryBudget: 550,
    foodBudget: 300,
    transportBudget: 180,
    goalTitle: 'Autumn mountain retreat',
    goalTarget: 2400,
    goalSaved: 980,
    menuMeals: ['Overnight oats & berries', 'Lemon herb chicken & quinoa', 'Yogurt parfait', 'Mediterranean grain bowl', 'Sourdough toast & eggs', 'Roasted veggie pasta', 'Sunday lentil soup'],
    groceries: [
      { name: 'Rolled oats', quantity: '1 kg', category: 'Pantry' },
      { name: 'Fresh spinach', quantity: '300 g', category: 'Produce' },
      { name: 'Olive oil', quantity: '500 ml', category: 'Pantry' },
      { name: 'Free-range eggs', quantity: '1 dozen', category: 'Dairy' },
    ],
  };

  const today = new Date().toISOString().slice(0, 10);

  return {
    schedule: [
      { id: 'sch-1', time: '08:30', title: 'Morning tea & quiet planning', category: 'Routine', completed: true },
      { id: 'sch-2', time: '10:00', title: 'Deep focus work block', category: 'Focus', completed: false },
      { id: 'sch-3', time: '13:00', title: 'Midday walk & lunch break', category: 'Wellness', completed: false },
      { id: 'sch-4', time: '16:30', title: 'Wrap up inbox & tomorrow prep', category: 'Admin', completed: false },
    ],
    tasks: [
      { id: 'tsk-1', title: 'Review weekly priorities', dueDay: 'Today', persistent: false, completed: false, focusMinutes: 25 },
      { id: 'tsk-2', title: 'Renew utility autopay details', dueDay: 'Pinned', persistent: true, completed: false, focusMinutes: 15 },
      { id: 'tsk-3', title: 'Water indoor plants', dueDay: 'Today', persistent: false, completed: true, focusMinutes: 10 },
    ],
    habits: [
      { id: 'hab-1', title: '10 min morning sunlight', streak: 6, doneToday: true },
      { id: 'hab-2', title: 'Read 15 pages before bed', streak: 4, doneToday: false },
      { id: 'hab-3', title: 'Zero screens 30m before sleep', streak: 2, doneToday: false },
    ],
    routines: {
      morning: [
        { id: 'rm-1', title: 'Splash cold water & cleanser', done: true },
        { id: 'rm-2', title: 'Hydrating serum + SPF', done: true },
        { id: 'rm-3', title: '2 minutes slow breathing', done: false },
      ],
      evening: [
        { id: 're-1', title: 'Gentle wash & moisturizer', done: false },
        { id: 're-2', title: 'Herbal tea & journal line', done: false },
        { id: 're-3', title: 'Lay out tomorrow clothes', done: false },
      ],
    },
    hydrationMl: 1250,
    hydrationGoalMl: 2500,
    supplements: [
      { id: 'sup-1', name: 'Vitamin D3', dose: '1000 IU', taken: true },
      { id: 'sup-2', name: 'Magnesium glycinate', dose: '200 mg', taken: false },
      { id: 'sup-3', name: 'Omega-3', dose: '1 capsule', taken: false },
    ],
    movements: [
      { id: 'mov-1', title: 'Brisk morning walk', distanceKm: 3.2, durationMin: 35, date: today },
    ],
    weeklyMenu: [
      { day: 'Monday', breakfast: preset.menuMeals[0], lunch: preset.menuMeals[1], dinner: preset.menuMeals[3], ingredients: ['Oats', 'Spinach', 'Lemon'] },
      { day: 'Tuesday', breakfast: preset.menuMeals[2], lunch: preset.menuMeals[3], dinner: preset.menuMeals[5], ingredients: ['Yogurt', 'Tomatoes', 'Garlic'] },
      { day: 'Wednesday', breakfast: preset.menuMeals[4], lunch: preset.menuMeals[1], dinner: preset.menuMeals[6], ingredients: ['Eggs', 'Whole-grain bread'] },
      { day: 'Thursday', breakfast: preset.menuMeals[0], lunch: preset.menuMeals[5], dinner: preset.menuMeals[3], ingredients: ['Pasta', 'Olive oil'] },
      { day: 'Friday', breakfast: preset.menuMeals[2], lunch: preset.menuMeals[3], dinner: preset.menuMeals[1], ingredients: ['Rice', 'Fresh herbs'] },
      { day: 'Saturday', breakfast: preset.menuMeals[4], lunch: preset.menuMeals[6], dinner: preset.menuMeals[5], ingredients: ['Lentils', 'Carrots'] },
      { day: 'Sunday', breakfast: preset.menuMeals[0], lunch: preset.menuMeals[6], dinner: preset.menuMeals[2], ingredients: ['Berries', 'Honey'] },
    ],
    groceries: preset.groceries.map((g, idx) => ({
      id: `gro-${idx + 1}`,
      name: g.name,
      quantity: g.quantity,
      category: g.category,
      checked: false,
    })),
    transactions: [
      { id: 'tx-1', type: 'income', title: preset.incomeLabel, amount: preset.incomeAmt, category: 'Income', date: today, currency: activeCurrency },
      { id: 'tx-2', type: 'expense', title: preset.coffeeLabel, amount: preset.coffeeAmt, category: 'Food & Drink', date: today, currency: activeCurrency },
      { id: 'tx-3', type: 'expense', title: 'Weekly produce market', amount: preset.groceryAmt, category: 'Groceries', date: today, currency: activeCurrency },
      { id: 'tx-4', type: 'expense', title: preset.transportLabel, amount: preset.transportAmt, category: 'Transport', date: today, currency: activeCurrency },
    ],
    budgets: {
      Groceries: preset.groceryBudget,
      'Food & Drink': preset.foodBudget,
      Transport: preset.transportBudget,
      Bills: Math.round(preset.groceryBudget * 0.8),
      Health: Math.round(preset.foodBudget * 0.6),
    },
    savingsGoals: [
      {
        id: 'sav-1',
        title: preset.goalTitle,
        targetAmount: preset.goalTarget,
        savedAmount: preset.goalSaved,
        targetDate: '2027-03-15',
      },
    ],
    notes: [
      {
        id: 'note-1',
        title: 'Gentle weekly reflection',
        content: 'What felt restorative this week? Keep mornings unhurried before opening messages, and batch errands on Thursday afternoon.',
        tags: ['reflection', 'calm'],
        updatedAt: today,
      },
      {
        id: 'note-2',
        title: 'Home pantry staples',
        content: 'Olive oil, sea salt, garlic, ginger, rice, lentils, and herbal teas always make weeknight cooking effortless.',
        tags: ['home', 'kitchen'],
        updatedAt: today,
      },
    ],
    visionBoard: [
      {
        id: 'vis-1',
        title: preset.goalTitle,
        subtitle: 'Unhurried mornings, good books, ocean air',
        targetDate: '2027-03-15',
        category: 'Travel',
        accent: '#4A7B82',
        imageUrl: '',
      },
      {
        id: 'vis-2',
        title: 'Consistent 8-hour sleep rhythm',
        subtitle: 'Dim lights by 21:30 and warm tea ritual',
        targetDate: '2027-01-31',
        category: 'Wellness',
        accent: '#6B7F6A',
        imageUrl: '',
      },
    ],
  };
}
