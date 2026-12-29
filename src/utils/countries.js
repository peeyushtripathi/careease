export const COUNTRIES = [
  // North America
  {
    code: 'US',
    group: 'North America',
    name: 'United States',
    flag: '🇺🇸',
    emergencyNumber: '911',
    secondaryNumber: null,
    secondaryLabel: null,
    hour12: true,
    dateLocale: 'en-US',
    defaultLang: 'en',
    contacts: [
      { id: 'son', roleKey: 'son', name: 'Michael', phoneDisplay: '+1 (555) 234-5678' },
      { id: 'daughter', roleKey: 'daughter', name: 'Sarah', phoneDisplay: '+1 (555) 876-5432' },
      { id: 'doctor', roleKey: 'doctor', name: 'Dr. Miller', phoneDisplay: '+1 (555) 345-6789' },
    ],
  },
  // India
  {
    code: 'IN',
    group: 'South Asia',
    name: 'India',
    flag: '🇮🇳',
    emergencyNumber: '112',
    secondaryNumber: '108',
    secondaryLabel: 'Ambulance',
    hour12: true,
    dateLocale: 'en-IN',
    defaultLang: 'hi',
    contacts: [
      { id: 'son', roleKey: 'son', name: 'Aarav', phoneDisplay: '+91 98765 43210' },
      { id: 'daughter', roleKey: 'daughter', name: 'Ananya', phoneDisplay: '+91 98111 22334' },
      { id: 'doctor', roleKey: 'doctor', name: 'Dr. Verma', phoneDisplay: '+91 98222 33445' },
    ],
  },
  // Arabic Countries
  {
    code: 'AE',
    group: 'Arabic Countries',
    name: 'United Arab Emirates (UAE)',
    flag: '🇦🇪',
    emergencyNumber: '999',
    secondaryNumber: '998',
    secondaryLabel: 'Ambulance',
    hour12: true,
    dateLocale: 'ar-AE',
    defaultLang: 'ar',
    contacts: [
      { id: 'son', roleKey: 'son', name: 'Omar', phoneDisplay: '+971 50 123 4567' },
      { id: 'daughter', roleKey: 'daughter', name: 'Fatima', phoneDisplay: '+971 55 987 6543' },
      { id: 'doctor', roleKey: 'doctor', name: 'Dr. Al-Mansoor', phoneDisplay: '+971 4 345 6789' },
    ],
  },
  {
    code: 'SA',
    group: 'Arabic Countries',
    name: 'Saudi Arabia',
    flag: '🇸🇦',
    emergencyNumber: '911',
    secondaryNumber: '997',
    secondaryLabel: 'Ambulance',
    hour12: true,
    dateLocale: 'ar-SA',
    defaultLang: 'ar',
    contacts: [
      { id: 'son', roleKey: 'son', name: 'Khalid', phoneDisplay: '+966 50 234 5678' },
      { id: 'daughter', roleKey: 'daughter', name: 'Noura', phoneDisplay: '+966 55 876 5432' },
      { id: 'doctor', roleKey: 'doctor', name: 'Dr. Al-Harbi', phoneDisplay: '+966 11 345 6789' },
    ],
  },
  {
    code: 'EG',
    group: 'Arabic Countries',
    name: 'Egypt',
    flag: '🇪🇬',
    emergencyNumber: '122',
    secondaryNumber: '123',
    secondaryLabel: 'Ambulance',
    hour12: true,
    dateLocale: 'ar-EG',
    defaultLang: 'ar',
    contacts: [
      { id: 'son', roleKey: 'son', name: 'Youssef', phoneDisplay: '+20 100 234 5678' },
      { id: 'daughter', roleKey: 'daughter', name: 'Mariam', phoneDisplay: '+20 122 876 5432' },
      { id: 'doctor', roleKey: 'doctor', name: 'Dr. Hassan', phoneDisplay: '+20 2 2345 6789' },
    ],
  },
  {
    code: 'QA',
    group: 'Arabic Countries',
    name: 'Qatar',
    flag: '🇶🇦',
    emergencyNumber: '999',
    secondaryNumber: null,
    secondaryLabel: null,
    hour12: true,
    dateLocale: 'ar-QA',
    defaultLang: 'ar',
    contacts: [
      { id: 'son', roleKey: 'son', name: 'Tariq', phoneDisplay: '+974 5512 3456' },
      { id: 'daughter', roleKey: 'daughter', name: 'Aisha', phoneDisplay: '+974 6612 7890' },
      { id: 'doctor', roleKey: 'doctor', name: 'Dr. Al-Thani', phoneDisplay: '+974 4412 3456' },
    ],
  },
  {
    code: 'KW',
    group: 'Arabic Countries',
    name: 'Kuwait',
    flag: '🇰🇼',
    emergencyNumber: '112',
    secondaryNumber: null,
    secondaryLabel: null,
    hour12: true,
    dateLocale: 'ar-KW',
    defaultLang: 'ar',
    contacts: [
      { id: 'son', roleKey: 'son', name: 'Fahad', phoneDisplay: '+965 9912 3456' },
      { id: 'daughter', roleKey: 'daughter', name: 'Hessa', phoneDisplay: '+965 6612 7890' },
      { id: 'doctor', roleKey: 'doctor', name: 'Dr. Al-Sabah', phoneDisplay: '+965 2212 3456' },
    ],
  },
  {
    code: 'JO',
    group: 'Arabic Countries',
    name: 'Jordan',
    flag: '🇯🇴',
    emergencyNumber: '911',
    secondaryNumber: null,
    secondaryLabel: null,
    hour12: true,
    dateLocale: 'ar-JO',
    defaultLang: 'ar',
    contacts: [
      { id: 'son', roleKey: 'son', name: 'Zaid', phoneDisplay: '+962 79 123 4567' },
      { id: 'daughter', roleKey: 'daughter', name: 'Layla', phoneDisplay: '+962 77 987 6543' },
      { id: 'doctor', roleKey: 'doctor', name: 'Dr. Haddad', phoneDisplay: '+962 6 512 3456' },
    ],
  },
  {
    code: 'OM',
    group: 'Arabic Countries',
    name: 'Oman',
    flag: '🇴🇲',
    emergencyNumber: '9999',
    secondaryNumber: null,
    secondaryLabel: null,
    hour12: true,
    dateLocale: 'ar-OM',
    defaultLang: 'ar',
    contacts: [
      { id: 'son', roleKey: 'son', name: 'Salim', phoneDisplay: '+968 9912 3456' },
      { id: 'daughter', roleKey: 'daughter', name: 'Muna', phoneDisplay: '+968 9212 7890' },
      { id: 'doctor', roleKey: 'doctor', name: 'Dr. Al-Balushi', phoneDisplay: '+968 2412 3456' },
    ],
  },
  {
    code: 'BH',
    group: 'Arabic Countries',
    name: 'Bahrain',
    flag: '🇧🇭',
    emergencyNumber: '999',
    secondaryNumber: null,
    secondaryLabel: null,
    hour12: true,
    dateLocale: 'ar-BH',
    defaultLang: 'ar',
    contacts: [
      { id: 'son', roleKey: 'son', name: 'Ali', phoneDisplay: '+973 3912 3456' },
      { id: 'daughter', roleKey: 'daughter', name: 'Zainab', phoneDisplay: '+973 3612 7890' },
      { id: 'doctor', roleKey: 'doctor', name: 'Dr. Al-Khalifa', phoneDisplay: '+973 1712 3456' },
    ],
  },
  // Europe
  {
    code: 'GB',
    group: 'Europe',
    name: 'United Kingdom',
    flag: '🇬🇧',
    emergencyNumber: '999',
    secondaryNumber: '112',
    secondaryLabel: 'EU Emergency',
    hour12: false,
    dateLocale: 'en-GB',
    defaultLang: 'en',
    contacts: [
      { id: 'son', roleKey: 'son', name: 'Oliver', phoneDisplay: '+44 20 7946 0921' },
      { id: 'daughter', roleKey: 'daughter', name: 'Emily', phoneDisplay: '+44 20 7946 0384' },
      { id: 'doctor', roleKey: 'doctor', name: 'Dr. Davies', phoneDisplay: '+44 20 7946 0192' },
    ],
  },
  {
    code: 'EU',
    group: 'Europe',
    name: 'European Union (All EU Countries)',
    flag: '🇪🇺',
    emergencyNumber: '112',
    secondaryNumber: null,
    secondaryLabel: null,
    hour12: false,
    dateLocale: 'en-GB',
    defaultLang: 'en',
    contacts: [
      { id: 'son', roleKey: 'son', name: 'Lukas', phoneDisplay: '+49 30 901820' },
      { id: 'daughter', roleKey: 'daughter', name: 'Emma', phoneDisplay: '+33 1 42 68 55 00' },
      { id: 'doctor', roleKey: 'doctor', name: 'Dr. Weber', phoneDisplay: '+31 20 555 0192' },
    ],
  },
];

export const DEFAULT_MEDICINES = [
  {
    id: 'morning-bp',
    period: 'morning',
    name: 'Blood Pressure Pill',
    dosage: 'with water',
    tabletsPerDose: 1,
    pillColor: 'white',
    pillShape: 'round',
    pillsRemaining: 14,
  },
  {
    id: 'afternoon-vitd',
    period: 'afternoon',
    name: 'Vitamin D',
    dosage: 'after lunch',
    tabletsPerDose: 1,
    pillColor: 'yellow',
    pillShape: 'capsule',
    pillsRemaining: 4,
  },
  {
    id: 'night-chol',
    period: 'night',
    name: 'Cholesterol Pill',
    dosage: 'before bed',
    tabletsPerDose: 1,
    pillColor: 'blue',
    pillShape: 'oval',
    pillsRemaining: 20,
  },
];

export const DEFAULT_MEDICAL_ID = {
  fullName: 'Margaret Johnson',
  bloodType: 'O+',
  allergies: 'Penicillin',
  conditions: 'High Blood Pressure',
};

export function getCountryByCode(code) {
  return COUNTRIES.find((c) => c.code === code) || COUNTRIES[0];
}

export function getPeriodTimeLabel(period, hour12) {
  if (hour12) {
    if (period === 'morning') return '8:00 AM';
    if (period === 'afternoon') return '1:00 PM';
    return '8:00 PM';
  }
  if (period === 'morning') return '08:00';
  if (period === 'afternoon') return '13:00';
  return '20:00';
}

export function toTelHref(phoneDisplay) {
  const cleaned = String(phoneDisplay || '').replace(/[^\d+]/g, '');
  return `tel:${cleaned || '112'}`;
}

export function toWhatsAppHref(phoneDisplay) {
  const digits = String(phoneDisplay || '').replace(/\D/g, '');
  return `https://wa.me/${digits || '15552345678'}`;
}
