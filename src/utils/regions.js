export const REGIONS = {
  US: {
    id: 'US',
    label: 'USA',
    flag: '🇺🇸',
    locale: 'en-US',
    emergencyNumber: '911',
    emergencyLabel: 'Call 911 Now',
    times: {
      morning: '8:00 AM',
      afternoon: '1:00 PM',
      night: '8:00 PM',
    },
    contacts: [
      {
        id: 'son',
        role: 'Son',
        name: 'Michael',
        phoneDisplay: '+1 (555) 234-5678',
      },
      {
        id: 'daughter',
        role: 'Daughter',
        name: 'Sarah',
        phoneDisplay: '+1 (555) 876-5432',
      },
      {
        id: 'doctor',
        role: 'Doctor',
        name: 'Dr. Miller',
        phoneDisplay: '+1 (555) 345-6789',
      },
    ],
  },
  EU: {
    id: 'EU',
    label: 'Europe',
    flag: '🇪🇺',
    locale: 'en-GB',
    emergencyNumber: '112',
    emergencyLabel: 'Call 112 Now',
    times: {
      morning: '08:00',
      afternoon: '13:00',
      night: '20:00',
    },
    contacts: [
      {
        id: 'son',
        role: 'Son',
        name: 'Lukas',
        phoneDisplay: '+49 30 901820',
      },
      {
        id: 'daughter',
        role: 'Daughter',
        name: 'Emma',
        phoneDisplay: '+33 1 42 68 55 00',
      },
      {
        id: 'doctor',
        role: 'Doctor',
        name: 'Dr. Weber',
        phoneDisplay: '+44 20 7946 0192',
      },
    ],
  },
};

export const DEFAULT_MEDICINES = [
  {
    id: 'morning-bp',
    period: 'morning',
    name: 'Blood Pressure Pill',
    dosage: '1 tablet with water',
  },
  {
    id: 'afternoon-vitd',
    period: 'afternoon',
    name: 'Vitamin D',
    dosage: '1 capsule after lunch',
  },
  {
    id: 'night-chol',
    period: 'night',
    name: 'Cholesterol Pill',
    dosage: '1 tablet before bed',
  },
];

export const DEFAULT_MEDICAL_ID = {
  fullName: 'Margaret Johnson',
  bloodType: 'O+',
  allergies: 'Penicillin',
  conditions: 'High Blood Pressure',
};

export function getGreeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function formatDateForRegion(date = new Date(), locale = 'en-US') {
  return date.toLocaleDateString(locale, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function toTelHref(phoneDisplay) {
  const cleaned = String(phoneDisplay || '').replace(/[^\d+]/g, '');
  return `tel:${cleaned || '911'}`;
}
