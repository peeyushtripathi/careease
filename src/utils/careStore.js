import { DEFAULT_MEDICAL_ID, DEFAULT_MEDICINES, getCountryByCode } from './countries';
import { getTodayKey } from './chime';

const ELDERS_DB_KEY = 'careease_elders_db_v1';
const CARETAKERS_DB_KEY = 'careease_caretakers_db_v1';

function getSeedElders() {
  const today = getTodayKey();
  return {
    'ELDER-1001': {
      elderId: 'ELDER-1001',
      name: 'Margaret Johnson',
      countryCode: 'US',
      languageCode: 'en',
      medicines: DEFAULT_MEDICINES,
      takenByDate: { [today]: ['morning-bp'] },
      checkInDates: [today],
      medicalId: {
        fullName: 'Margaret Johnson',
        bloodType: 'O+',
        allergies: 'Penicillin',
        conditions: 'High Blood Pressure',
      },
      reports: [
        {
          id: 'rep-seed-1',
          type: 'report',
          title: 'Annual Blood Panel',
          date: today,
          notes: 'Cholesterol and blood sugar within normal range.',
          fileName: '',
          fileDataUrl: '',
        },
        {
          id: 'rep-seed-2',
          type: 'prescription',
          title: 'Dr. Miller — Blood Pressure Rx',
          date: today,
          notes: 'Take 1 tablet every morning with water.',
          fileName: '',
          fileDataUrl: '',
        },
      ],
      contacts: getCountryByCode('US').contacts,
      caregiverIds: [],
    },
    'ELDER-1002': {
      elderId: 'ELDER-1002',
      name: 'Rajesh Sharma',
      countryCode: 'IN',
      languageCode: 'hi',
      medicines: DEFAULT_MEDICINES,
      takenByDate: { [today]: ['morning-bp', 'afternoon-vitd'] },
      checkInDates: [],
      medicalId: {
        fullName: 'Rajesh Sharma',
        bloodType: 'B+',
        allergies: 'None known',
        conditions: 'Type 2 Diabetes, Mild Hypertension',
      },
      reports: [
        {
          id: 'rep-seed-3',
          type: 'report',
          title: 'HbA1c & Fasting Sugar Test',
          date: today,
          notes: 'Fasting glucose: 108 mg/dL. Continue current diet.',
          fileName: '',
          fileDataUrl: '',
        },
      ],
      contacts: getCountryByCode('IN').contacts,
      caregiverIds: [],
    },
  };
}

export function loadEldersDb() {
  try {
    const raw = localStorage.getItem(ELDERS_DB_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Object.keys(parsed).length > 0) return parsed;
    }
  } catch {
    // Ignore
  }
  const seed = getSeedElders();
  saveEldersDb(seed);
  return seed;
}

export function saveEldersDb(db) {
  try {
    localStorage.setItem(ELDERS_DB_KEY, JSON.stringify(db));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadCaretakersDb() {
  try {
    const raw = localStorage.getItem(CARETAKERS_DB_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveCaretakersDb(db) {
  try {
    localStorage.setItem(CARETAKERS_DB_KEY, JSON.stringify(db));
  } catch {
    // Ignore
  }
}

export function generateElderId() {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `ELDER-${num}`;
}

export function generateCaretakerId() {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `CARE-${num}`;
}

export function createElderRecord({ elderId, name, countryCode, languageCode }) {
  const id = elderId || generateElderId();
  return {
    elderId: id,
    name: name || 'Elder',
    countryCode: countryCode || 'IN',
    languageCode: languageCode || 'en',
    medicines: DEFAULT_MEDICINES,
    takenByDate: {},
    checkInDates: [],
    medicalId: {
      ...DEFAULT_MEDICAL_ID,
      fullName: name || DEFAULT_MEDICAL_ID.fullName,
    },
    reports: [],
    contacts: getCountryByCode(countryCode || 'IN').contacts,
    caregiverIds: [],
  };
}

export function buildQrPayload(elder) {
  return JSON.stringify({
    app: 'CareEase',
    elderId: elder.elderId,
    name: elder.name,
    countryCode: elder.countryCode,
  });
}

export function parseQrOrCodeInput(rawInput) {
  const trimmed = String(rawInput || '').trim();
  if (!trimmed) return null;

  // 1. JSON payload from QR code
  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed && parsed.elderId) {
        return { elderId: String(parsed.elderId).trim().toUpperCase(), meta: parsed };
      }
    } catch {
      // Ignore
    }
  }

  // 2. URL or careease://pair?elderId=...
  const match = trimmed.match(/elderId=([A-Za-z0-9-]+)/i);
  if (match) {
    return { elderId: match[1].toUpperCase(), meta: null };
  }

  // 3. Direct Elder ID like ELDER-1001
  return { elderId: trimmed.toUpperCase(), meta: null };
}

export function linkElderToCaretaker(caretakerId, rawInput) {
  const parsed = parseQrOrCodeInput(rawInput);
  if (!parsed) return { ok: false, error: 'Please enter or scan a valid Elder QR code.' };

  const eldersDb = loadEldersDb();
  const caretakersDb = loadCaretakersDb();

  let elder = eldersDb[parsed.elderId];
  if (!elder && parsed.meta?.name) {
    elder = createElderRecord({
      elderId: parsed.elderId,
      name: parsed.meta.name,
      countryCode: parsed.meta.countryCode || 'IN',
      languageCode: 'en',
    });
    eldersDb[parsed.elderId] = elder;
  }

  if (!elder) {
    return {
      ok: false,
      error: `No Elder profile found for code "${parsed.elderId}".`,
    };
  }

  const caretaker = caretakersDb[caretakerId] || {
    caretakerId,
    name: 'Caregiver',
    monitoredElderIds: [],
  };

  if (!caretaker.monitoredElderIds.includes(elder.elderId)) {
    caretaker.monitoredElderIds = [...caretaker.monitoredElderIds, elder.elderId];
  }
  if (!elder.caregiverIds.includes(caretakerId)) {
    elder.caregiverIds = [...elder.caregiverIds, caretakerId];
  }

  eldersDb[elder.elderId] = elder;
  caretakersDb[caretakerId] = caretaker;
  saveEldersDb(eldersDb);
  saveCaretakersDb(caretakersDb);

  return { ok: true, elder, caretaker };
}

export function unlinkElderFromCaretaker(caretakerId, elderId) {
  const eldersDb = loadEldersDb();
  const caretakersDb = loadCaretakersDb();

  if (caretakersDb[caretakerId]) {
    caretakersDb[caretakerId].monitoredElderIds = caretakersDb[
      caretakerId
    ].monitoredElderIds.filter((id) => id !== elderId);
    saveCaretakersDb(caretakersDb);
  }
  if (eldersDb[elderId]) {
    eldersDb[elderId].caregiverIds = eldersDb[elderId].caregiverIds.filter(
      (id) => id !== caretakerId
    );
    saveEldersDb(eldersDb);
  }
}
