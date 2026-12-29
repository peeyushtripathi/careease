import { DEFAULT_MEDICAL_ID, DEFAULT_MEDICINES, getCountryByCode } from './countries';
import { getTodayKey } from './chime';

const ELDERS_DB_KEY = 'careease_elders_db_v1';
const CARETAKERS_DB_KEY = 'careease_caretakers_db_v1';
const ALERTS_DB_KEY = 'careease_alerts_db_v1';

function getSeedElders() {
  const today = getTodayKey();
  return {
    'ELDER-1001': {
      elderId: 'ELDER-1001',
      name: 'Margaret Johnson',
      countryCode: 'US',
      languageCode: 'en',
      checkInDeadline: '11:00',
      caregiverPin: { enabled: false, pin: '1234' },
      medicines: DEFAULT_MEDICINES,
      takenByDate: { [today]: ['morning-bp'] },
      checkInDates: [today],
      vitals: [
        {
          id: 'vit-seed-1',
          date: today,
          time: '08:30',
          bpSystolic: 124,
          bpDiastolic: 78,
          bloodSugar: 102,
        },
      ],
      nextDoctorVisit: {
        date: '2026-01-08',
        time: '10:30',
        doctorName: 'Dr. Miller',
        clinic: 'Oakwood Senior Clinic',
      },
      caregiverTodos: [
        { id: 'todo-1', text: 'Pick up Vitamin D refill', done: false },
        { id: 'todo-2', text: 'Confirm ride for Jan 8 clinic visit', done: true },
      ],
      familyNote: {
        text: 'Love you Mom! Calling you at 6 PM tonight.',
        author: 'Sarah',
        updatedAt: today,
      },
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
      checkInDeadline: '11:00',
      caregiverPin: { enabled: false, pin: '1234' },
      medicines: DEFAULT_MEDICINES,
      takenByDate: { [today]: ['morning-bp', 'afternoon-vitd'] },
      checkInDates: [],
      vitals: [
        {
          id: 'vit-seed-2',
          date: today,
          time: '09:00',
          bpSystolic: 132,
          bpDiastolic: 84,
          bloodSugar: 112,
        },
      ],
      nextDoctorVisit: {
        date: '2026-01-12',
        time: '11:00',
        doctorName: 'Dr. Verma',
        clinic: 'Apollo Care Center',
      },
      caregiverTodos: [
        { id: 'todo-3', text: 'Book fasting sugar lab test', done: false },
      ],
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
    // Ignore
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
    checkInDeadline: '11:00',
    caregiverPin: { enabled: false, pin: '1234' },
    medicines: DEFAULT_MEDICINES,
    takenByDate: {},
    checkInDates: [],
    vitals: [],
    nextDoctorVisit: null,
    caregiverTodos: [],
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

  const match = trimmed.match(/elderId=([A-Za-z0-9-]+)/i);
  if (match) {
    return { elderId: match[1].toUpperCase(), meta: null };
  }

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

export function loadAlertsDb() {
  try {
    const raw = localStorage.getItem(ALERTS_DB_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveAlertsDb(alerts) {
  try {
    localStorage.setItem(ALERTS_DB_KEY, JSON.stringify(alerts));
  } catch {
    // Ignore
  }
}

function triggerBrowserNotification(title, body) {
  try {
    if (
      typeof window !== 'undefined' &&
      'Notification' in window &&
      Notification.permission === 'granted'
    ) {
      new Notification(title, { body });
    }
  } catch {
    // Ignore
  }
}

export function addCaregiverAlert({
  elderId,
  elderName,
  type,
  title,
  message,
  locationText,
  dedupeKey,
}) {
  const alerts = loadAlertsDb();
  if (dedupeKey && alerts.some((a) => a.dedupeKey === dedupeKey)) {
    return alerts;
  }

  const newAlert = {
    id: `alert-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    dedupeKey: dedupeKey || null,
    elderId,
    elderName,
    type,
    title,
    message,
    locationText: locationText || '',
    createdAt: new Date().toISOString(),
    readByCaretakerIds: [],
    acknowledgedBy: [],
  };

  const next = [newAlert, ...alerts].slice(0, 60);
  saveAlertsDb(next);
  triggerBrowserNotification(title, message);
  return next;
}

const PERIOD_CUTOFF_HOUR = {
  morning: 10,
  afternoon: 15,
  night: 22,
};

function isPastDeadlineTime(deadlineStr = '11:00') {
  const [hStr, mStr] = String(deadlineStr).split(':');
  const targetMins = (parseInt(hStr, 10) || 11) * 60 + (parseInt(mStr, 10) || 0);
  const now = new Date();
  const currentMins = now.getHours() * 60 + now.getMinutes();
  return currentMins >= targetMins;
}

export function syncSafetyAlertsForElders(elderIds, forceCheckAll = false) {
  const eldersDb = loadEldersDb();
  const today = getTodayKey();
  const currentHour = new Date().getHours();
  let alerts = loadAlertsDb();

  elderIds.forEach((elderId) => {
    const elder = eldersDb[elderId];
    if (!elder) return;

    const takenIds = elder.takenByDate?.[today] || [];
    const meds = elder.medicines || DEFAULT_MEDICINES;

    // 1. Missed medicines + Low refill alerts
    meds.forEach((med) => {
      if (typeof med.pillsRemaining === 'number' && med.pillsRemaining <= 5) {
        const refillKey = `refill-${elderId}-${today}-${med.id}`;
        if (!alerts.some((a) => a.dedupeKey === refillKey)) {
          alerts = addCaregiverAlert({
            elderId,
            elderName: elder.name,
            type: 'low_refill',
            title: `Low Refill — ${elder.name}`,
            message: `${med.name} only has ${med.pillsRemaining} pills remaining.`,
            dedupeKey: refillKey,
          });
        }
      }

      if (takenIds.includes(med.id)) return;
      const cutoff = PERIOD_CUTOFF_HOUR[med.period] ?? 10;
      if (forceCheckAll || currentHour >= cutoff) {
        const dedupeKey = `missed-${elderId}-${today}-${med.id}`;
        if (!alerts.some((a) => a.dedupeKey === dedupeKey)) {
          alerts = addCaregiverAlert({
            elderId,
            elderName: elder.name,
            type: 'missed_medicine',
            title: `Missed Medicine — ${elder.name}`,
            message: `${elder.name} has not taken their ${med.period} medicine: ${med.name} (${med.dosage}).`,
            dedupeKey,
          });
        }
      }
    });

    // 2. Missed daily check-in deadline
    const checkedInToday = (elder.checkInDates || []).includes(today);
    const deadline = elder.checkInDeadline || '11:00';
    if (!checkedInToday && (forceCheckAll || isPastDeadlineTime(deadline))) {
      const checkInKey = `missed-checkin-${elderId}-${today}`;
      if (!alerts.some((a) => a.dedupeKey === checkInKey)) {
        alerts = addCaregiverAlert({
          elderId,
          elderName: elder.name,
          type: 'missed_checkin',
          title: `Missed Check-in — ${elder.name}`,
          message: `${elder.name} has not checked in by the ${deadline} daily deadline.`,
          dedupeKey: checkInKey,
        });
      }
    }
  });

  return loadAlertsDb();
}

export function markAlertRead(alertId, caretakerId, caretakerName = 'Caregiver') {
  const alerts = loadAlertsDb();
  const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const next = alerts.map((a) => {
    if (a.id !== alertId) return a;
    const readIds = a.readByCaretakerIds.includes(caretakerId)
      ? a.readByCaretakerIds
      : [...a.readByCaretakerIds, caretakerId];
    const acks = Array.isArray(a.acknowledgedBy) ? a.acknowledgedBy : [];
    const alreadyAcked = acks.some((x) => x.caretakerId === caretakerId);
    const nextAcks = alreadyAcked
      ? acks
      : [...acks, { caretakerId, caretakerName, at: timeStr }];
    return { ...a, readByCaretakerIds: readIds, acknowledgedBy: nextAcks };
  });
  saveAlertsDb(next);
  return next;
}

export function checkVitalsThresholdAlert(elder, vital) {
  if (!elder || !vital) return;
  const sys = Number(vital.bpSystolic);
  const dia = Number(vital.bpDiastolic);
  const sugar = Number(vital.bloodSugar);

  if (sys >= 160 || dia >= 100) {
    addCaregiverAlert({
      elderId: elder.elderId,
      elderName: elder.name,
      type: 'vitals_alert',
      title: `High Blood Pressure — ${elder.name}`,
      message: `${elder.name} logged BP ${sys}/${dia} mmHg (above 160/100 threshold).`,
      dedupeKey: `vitals-bp-${elder.elderId}-${vital.id}`,
    });
  }

  if (sugar > 0 && (sugar < 70 || sugar > 250)) {
    addCaregiverAlert({
      elderId: elder.elderId,
      elderName: elder.name,
      type: 'vitals_alert',
      title: `Blood Sugar Alert — ${elder.name}`,
      message: `${elder.name} logged Blood Sugar ${sugar} mg/dL (outside 70–250 range).`,
      dedupeKey: `vitals-sugar-${elder.elderId}-${vital.id}`,
    });
  }
}

export function broadcastCareSync() {
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel('careease_sync');
      ch.postMessage({ type: 'sync', at: Date.now() });
      ch.close();
    }
  } catch {
    // Ignore
  }
}


export function markAllAlertsRead(caretakerId, elderIds, caretakerName = 'Caregiver') {
  const alerts = loadAlertsDb();
  const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const next = alerts.map((a) => {
    if (!elderIds.includes(a.elderId)) return a;
    const readIds = a.readByCaretakerIds.includes(caretakerId)
      ? a.readByCaretakerIds
      : [...a.readByCaretakerIds, caretakerId];
    const acks = Array.isArray(a.acknowledgedBy) ? a.acknowledgedBy : [];
    const alreadyAcked = acks.some((x) => x.caretakerId === caretakerId);
    const nextAcks = alreadyAcked
      ? acks
      : [...acks, { caretakerId, caretakerName, at: timeStr }];
    return { ...a, readByCaretakerIds: readIds, acknowledgedBy: nextAcks };
  });
  saveAlertsDb(next);
  return next;
}
