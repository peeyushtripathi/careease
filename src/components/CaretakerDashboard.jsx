import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Bell,
  BellRing,
  CalendarClock,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  Eye,
  FileText,
  HeartPulse,
  Lock,
  Pill,
  Plus,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Trash2,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import { getTodayKey } from '../utils/chime';
import { getCountryByCode, getPeriodTimeLabel } from '../utils/countries';
import {
  linkElderToCaretaker,
  loadAlertsDb,
  loadCaretakersDb,
  loadEldersDb,
  markAlertRead,
  markAllAlertsRead,
  saveEldersDb,
  syncSafetyAlertsForElders,
  unlinkElderFromCaretaker,
} from '../utils/careStore';

export default function CaretakerDashboard({
  profile,
  caretakerId,
  onOpenProfile,
  langMeta,
}) {
  const [eldersDb, setEldersDb] = useState(() => loadEldersDb());
  const [caretakersDb, setCaretakersDb] = useState(() => loadCaretakersDb());
  const [alertsDb, setAlertsDb] = useState(() => loadAlertsDb());
  const [selectedElderId, setSelectedElderId] = useState('');

  const [showQrModal, setShowQrModal] = useState(false);
  const [qrInput, setQrInput] = useState('');
  const [qrError, setQrError] = useState('');
  const [viewingReport, setViewingReport] = useState(null);

  const [newTodoText, setNewTodoText] = useState('');
  const [editingVisit, setEditingVisit] = useState(false);
  const [visitDraft, setVisitDraft] = useState({
    date: '',
    time: '',
    doctorName: '',
    clinic: '',
  });

  const [notifPermission, setNotifPermission] = useState(() =>
    typeof window !== 'undefined' && 'Notification' in window
      ? Notification.permission
      : 'unsupported'
  );

  const caretakerRecord = caretakersDb[caretakerId] || {
    caretakerId,
    name: profile.name,
    monitoredElderIds: [],
  };

  const monitoredIdsKey = caretakerRecord.monitoredElderIds.join(',');

  useEffect(() => {
    if (caretakerRecord.monitoredElderIds.length > 0) {
      const updated = syncSafetyAlertsForElders(
        caretakerRecord.monitoredElderIds,
        false
      );
      setAlertsDb(updated);
    }
  }, [monitoredIdsKey]);

  const monitoredElders = caretakerRecord.monitoredElderIds
    .map((id) => eldersDb[id])
    .filter(Boolean);

  const activeElder =
    monitoredElders.find((e) => e.elderId === selectedElderId) || monitoredElders[0] || null;

  const relevantAlerts = alertsDb.filter((a) =>
    caretakerRecord.monitoredElderIds.includes(a.elderId)
  );
  const unreadAlerts = relevantAlerts.filter(
    (a) => !a.readByCaretakerIds?.includes(caretakerId)
  );

  const refreshFromStore = () => {
    const nextElders = loadEldersDb();
    const nextCaretakers = loadCaretakersDb();
    setEldersDb(nextElders);
    setCaretakersDb(nextCaretakers);
    const ids = nextCaretakers[caretakerId]?.monitoredElderIds || [];
    setAlertsDb(syncSafetyAlertsForElders(ids, false));
  };

  const updateActiveElder = (updater) => {
    if (!activeElder) return;
    const latest = loadEldersDb();
    const current = latest[activeElder.elderId] || activeElder;
    const updated = updater(current);
    const nextDb = { ...latest, [activeElder.elderId]: updated };
    saveEldersDb(nextDb);
    setEldersDb(nextDb);
  };

  const handleRunSafetyChecks = () => {
    const updated = syncSafetyAlertsForElders(
      caretakerRecord.monitoredElderIds,
      true
    );
    setAlertsDb(updated);
  };

  const handleRequestBrowserNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    try {
      const res = await Notification.requestPermission();
      setNotifPermission(res);
    } catch {
      // Ignore
    }
  };

  const handleMarkRead = (alertId) => {
    setAlertsDb(markAlertRead(alertId, caretakerId, profile.name));
  };

  const handleMarkAllRead = () => {
    setAlertsDb(
      markAllAlertsRead(caretakerId, caretakerRecord.monitoredElderIds, profile.name)
    );
  };

  const handleRefillMedicine = (medId) => {
    updateActiveElder((elder) => ({
      ...elder,
      medicines: (elder.medicines || []).map((m) =>
        m.id === medId ? { ...m, pillsRemaining: (m.pillsRemaining || 0) + 30 } : m
      ),
    }));
  };

  const handleAddTodo = (e) => {
    e.preventDefault();
    const text = newTodoText.trim();
    if (!text) return;
    updateActiveElder((elder) => ({
      ...elder,
      caregiverTodos: [
        ...(elder.caregiverTodos || []),
        { id: `todo-${Date.now()}`, text, done: false },
      ],
    }));
    setNewTodoText('');
  };

  const handleToggleTodo = (todoId) => {
    updateActiveElder((elder) => ({
      ...elder,
      caregiverTodos: (elder.caregiverTodos || []).map((td) =>
        td.id === todoId ? { ...td, done: !td.done } : td
      ),
    }));
  };

  const handleSaveDoctorVisit = (e) => {
    e.preventDefault();
    updateActiveElder((elder) => ({
      ...elder,
      nextDoctorVisit: visitDraft,
    }));
    setEditingVisit(false);
  };

  const handleTogglePinLock = () => {
    updateActiveElder((elder) => {
      const cur = elder.caregiverPin || { enabled: false, pin: '1234' };
      return {
        ...elder,
        caregiverPin: { ...cur, enabled: !cur.enabled },
      };
    });
  };

  const handleDeadlineChange = (newDeadline) => {
    updateActiveElder((elder) => ({
      ...elder,
      checkInDeadline: newDeadline,
    }));
  };

  const handleLinkSubmit = (e) => {
    e.preventDefault();
    setQrError('');
    const result = linkElderToCaretaker(caretakerId, qrInput);
    if (!result.ok) {
      setQrError(result.error);
      return;
    }
    refreshFromStore();
    setSelectedElderId(result.elder.elderId);
    setQrInput('');
    setShowQrModal(false);
  };

  const handleQuickLink = (code) => {
    setQrError('');
    const result = linkElderToCaretaker(caretakerId, code);
    if (result.ok) {
      refreshFromStore();
      setSelectedElderId(result.elder.elderId);
      setShowQrModal(false);
    } else {
      setQrError(result.error);
    }
  };

  const handleUnlink = (elderId) => {
    unlinkElderFromCaretaker(caretakerId, elderId);
    refreshFromStore();
    if (selectedElderId === elderId) {
      setSelectedElderId('');
    }
  };

  const todayKey = getTodayKey();
  const activeCountry = activeElder ? getCountryByCode(activeElder.countryCode) : null;
  const activeTakenIds = activeElder?.takenByDate?.[todayKey] || [];
  const activeMeds = activeElder?.medicines || [];
  const takenCount = activeMeds.filter((m) => activeTakenIds.includes(m.id)).length;
  const checkedInToday = activeElder?.checkInDates?.includes(todayKey);

  const getAlertStyle = (type, isRead) => {
    if (isRead) return { card: 'bg-white/70 border-slate-300 text-slate-700', badge: 'bg-slate-600 text-white', label: 'Alert' };
    if (type === 'sos_triggered') return { card: 'bg-red-100 border-red-900 text-red-950', badge: 'bg-red-800 text-white', label: 'EMERGENCY SOS' };
    if (type === 'not_feeling_well') return { card: 'bg-red-50 border-red-800 text-slate-900', badge: 'bg-red-700 text-white', label: 'Not Feeling Well' };
    if (type === 'missed_checkin') return { card: 'bg-orange-50 border-orange-800 text-slate-900', badge: 'bg-orange-800 text-white', label: 'Missed Check-in' };
    if (type === 'low_refill') return { card: 'bg-purple-50 border-purple-800 text-slate-900', badge: 'bg-purple-900 text-white', label: 'Low Refill' };
    return { card: 'bg-white border-amber-800 text-slate-900', badge: 'bg-amber-800 text-white', label: 'Missed Medicine' };
  };

  return (
    <div dir={langMeta.dir} className="min-h-dvh bg-[#F7F5F0] text-slate-900">
      <div className="max-w-lg mx-auto px-4 py-6 sm:py-8">
        <header className="mb-6 pb-5 border-b-2 border-slate-300">
          <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-800 text-white text-[16px] font-bold mb-1.5">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>Care Taker &bull; Monitor</span>
              </span>
              <h1 className="text-[32px] font-bold tracking-tight text-slate-900 leading-tight">
                {profile.name}
              </h1>
            </div>

            <button
              id="btn-open-profile"
              type="button"
              onClick={onOpenProfile}
              className="min-h-[56px] px-4 py-2.5 rounded-2xl border-2 border-slate-800 bg-white hover:bg-slate-100 text-slate-900 font-bold text-[18px] flex items-center gap-2 cursor-pointer"
            >
              <UserCog className="w-6 h-6 shrink-0" aria-hidden="true" />
              <span>Profile / Mode</span>
            </button>
          </div>

          <button
            id="btn-link-elder-qr"
            type="button"
            onClick={() => {
              setQrError('');
              setShowQrModal(true);
            }}
            className="w-full min-h-[60px] px-5 py-3 rounded-2xl bg-emerald-800 hover:bg-emerald-900 border-2 border-emerald-950 text-white font-bold text-[20px] flex items-center justify-center gap-2.5 cursor-pointer shadow-xs"
          >
            <QrCode className="w-6 h-6 shrink-0" aria-hidden="true" />
            <span>Scan QR / Link Elder</span>
          </button>
        </header>

        {monitoredElders.length === 0 ? (
          <section
            id="caretaker-empty-state"
            className="bg-white border-2 border-slate-900 rounded-3xl p-6 text-center space-y-4 shadow-sm"
          >
            <Users className="w-12 h-12 text-emerald-800 mx-auto" aria-hidden="true" />
            <h2 className="text-[24px] font-bold text-slate-900">No Elders Linked Yet</h2>
            <p className="text-[20px] text-slate-800">
              Tap <strong>Scan QR / Link Elder</strong> above and scan an Elder&apos;s QR code (or
              link a demo Elder) to monitor their medicines, check-ins, and medical reports.
            </p>
          </section>
        ) : (
          <main className="space-y-6">
            {/* Caregiver Notifications Panel */}
            <section
              id="monitor-alerts-card"
              aria-labelledby="heading-monitor-alerts"
              className={`border-2 rounded-3xl p-5 sm:p-6 shadow-sm ${
                unreadAlerts.length > 0
                  ? 'bg-amber-50 border-amber-800'
                  : 'bg-white border-slate-900'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2.5">
                  <BellRing
                    className={`w-7 h-7 ${
                      unreadAlerts.length > 0 ? 'text-red-700' : 'text-slate-800'
                    }`}
                    aria-hidden="true"
                  />
                  <h2 id="heading-monitor-alerts" className="text-[24px] font-bold text-slate-900">
                    Notifications ({unreadAlerts.length} new)
                  </h2>
                </div>

                {unreadAlerts.length > 0 && (
                  <button
                    id="btn-mark-all-alerts-read"
                    type="button"
                    onClick={handleMarkAllRead}
                    className="min-h-[44px] px-3.5 rounded-xl border-2 border-slate-800 bg-white hover:bg-slate-100 text-[16px] font-bold text-slate-900 cursor-pointer"
                  >
                    Mark All Read
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-2 mb-4">
                <button
                  id="btn-check-missed-doses"
                  type="button"
                  onClick={handleRunSafetyChecks}
                  className="min-h-[48px] px-4 rounded-xl border-2 border-slate-800 bg-white hover:bg-slate-100 text-[17px] font-bold text-slate-900 flex items-center gap-2 cursor-pointer"
                >
                  <Clock className="w-5 h-5 text-amber-800" aria-hidden="true" />
                  <span>Run Safety Checks</span>
                </button>

                {notifPermission === 'default' && (
                  <button
                    id="btn-enable-browser-notifs"
                    type="button"
                    onClick={handleRequestBrowserNotifications}
                    className="min-h-[48px] px-4 rounded-xl border-2 border-blue-900 bg-blue-900 hover:bg-blue-950 text-[17px] font-bold text-white flex items-center gap-2 cursor-pointer"
                  >
                    <Bell className="w-5 h-5" aria-hidden="true" />
                    <span>Enable Browser Alerts</span>
                  </button>
                )}
              </div>

              {relevantAlerts.length === 0 ? (
                <p className="text-[19px] text-slate-800">
                  No alerts right now. You&apos;ll be notified for SOS, missed medicines, low refills,
                  missed check-ins, or &ldquo;Not feeling well&rdquo;.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {relevantAlerts.slice(0, 8).map((alert) => {
                    const isRead = alert.readByCaretakerIds?.includes(caretakerId);
                    const style = getAlertStyle(alert.type, isRead);
                    const acks = alert.acknowledgedBy || [];
                    return (
                      <div
                        key={alert.id}
                        className={`p-4 rounded-2xl border-2 flex flex-col gap-2 ${style.card}`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <span
                              className={`inline-block px-2.5 py-0.5 rounded-lg text-[15px] font-bold mb-1 ${style.badge}`}
                            >
                              {style.label}
                            </span>
                            <p className="text-[19px] font-bold leading-snug">{alert.title}</p>
                            <p className="text-[17px] mt-0.5">{alert.message}</p>
                          </div>

                          {!isRead && (
                            <button
                              type="button"
                              onClick={() => handleMarkRead(alert.id)}
                              className="min-h-[44px] px-3 rounded-xl border-2 border-slate-800 bg-white hover:bg-slate-100 text-[16px] font-bold text-slate-900 shrink-0 cursor-pointer"
                            >
                              Acknowledge
                            </button>
                          )}
                        </div>

                        {acks.length > 0 && (
                          <p className="text-[15px] font-bold text-emerald-900">
                            Acknowledged by {acks.map((a) => `${a.caretakerName} (${a.at})`).join(', ')}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Elder Switcher */}
            <section className="bg-white border-2 border-slate-900 rounded-3xl p-5 shadow-sm">
              <label
                htmlFor="select-monitored-elder"
                className="block text-[20px] font-bold text-slate-900 mb-2"
              >
                Monitoring Elder ({monitoredElders.length} linked)
              </label>
              <select
                id="select-monitored-elder"
                value={activeElder?.elderId || ''}
                onChange={(e) => setSelectedElderId(e.target.value)}
                className="w-full min-h-[60px] px-4 rounded-2xl border-2 border-slate-900 bg-slate-50 text-[20px] font-bold text-slate-900 cursor-pointer"
              >
                {monitoredElders.map((elder) => {
                  const c = getCountryByCode(elder.countryCode);
                  return (
                    <option key={elder.elderId} value={elder.elderId}>
                      {c.flag} {elder.name} ({elder.elderId})
                    </option>
                  );
                })}
              </select>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[17px] font-bold text-slate-700">
                <span>
                  Caregivers monitoring {activeElder.name}:{' '}
                  {activeElder.caregiverIds ? activeElder.caregiverIds.length : 1}
                </span>
                <button
                  id="btn-unlink-elder"
                  type="button"
                  onClick={() => handleUnlink(activeElder.elderId)}
                  className="min-h-[44px] px-3 rounded-xl border-2 border-red-800 bg-red-50 hover:bg-red-100 text-red-900 flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                  <span>Unlink</span>
                </button>
              </div>
            </section>

            {/* Elder Safety Settings (Deadline & PIN) */}
            <section className="bg-white border-2 border-slate-900 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
              <h2 className="text-[22px] font-bold text-slate-900 flex items-center gap-2">
                <Lock className="w-6 h-6 text-blue-900" aria-hidden="true" />
                <span>Safety Settings for {activeElder.name}</span>
              </h2>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <label htmlFor="select-checkin-deadline" className="text-[18px] font-bold text-slate-900">
                  Daily Check-in Deadline
                </label>
                <input
                  id="select-checkin-deadline"
                  type="time"
                  value={activeElder.checkInDeadline || '11:00'}
                  onChange={(e) => handleDeadlineChange(e.target.value)}
                  className="min-h-[48px] px-3 rounded-xl border-2 border-slate-800 bg-slate-50 text-[18px] font-bold text-slate-900"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[18px] font-bold text-slate-900">4-Digit Caregiver PIN Lock</p>
                  <p className="text-[16px] text-slate-700">Protects Elder Edit buttons (PIN: 1234)</p>
                </div>
                <button
                  id="btn-toggle-elder-pin"
                  type="button"
                  onClick={handleTogglePinLock}
                  className={`min-h-[48px] px-4 rounded-xl border-2 font-bold text-[17px] cursor-pointer ${
                    activeElder.caregiverPin?.enabled
                      ? 'bg-blue-900 border-blue-950 text-white'
                      : 'bg-slate-100 border-slate-800 text-slate-900'
                  }`}
                >
                  {activeElder.caregiverPin?.enabled ? 'PIN: ON' : 'PIN: OFF'}
                </button>
              </div>
            </section>

            {/* Read-Only Check-in Status */}
            <section
              id="monitor-checkin-card"
              className="bg-white border-2 border-slate-900 rounded-3xl p-5 sm:p-6 shadow-sm"
            >
              <h2 className="text-[24px] font-bold text-slate-900 mb-3">
                Daily Check-in (Read-Only)
              </h2>
              {checkedInToday ? (
                <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-800 flex items-center gap-3 text-emerald-950">
                  <CheckCircle2 className="w-8 h-8 text-emerald-800 shrink-0" aria-hidden="true" />
                  <p className="text-[20px] font-bold">
                    {activeElder.name} checked in today!
                  </p>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-amber-50 border-2 border-amber-800 flex items-center gap-3 text-amber-950">
                  <Clock className="w-8 h-8 text-amber-800 shrink-0" aria-hidden="true" />
                  <p className="text-[20px] font-bold">
                    {activeElder.name} has not checked in yet today (Deadline:{' '}
                    {activeElder.checkInDeadline || '11:00'}).
                  </p>
                </div>
              )}
            </section>

            {/* Read-Only Medicines + Refill Action */}
            <section
              id="monitor-medicines-card"
              className="bg-white border-2 border-slate-900 rounded-3xl p-5 sm:p-6 shadow-sm"
            >
              <div className="flex items-center gap-3 mb-3">
                <Pill className="w-7 h-7 text-blue-900" aria-hidden="true" />
                <div>
                  <h2 className="text-[24px] font-bold text-slate-900">
                    Today&apos;s Medicines (Read-Only)
                  </h2>
                  <p className="text-[19px] font-bold text-blue-900">
                    {takenCount} of {activeMeds.length} taken
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                {activeMeds.map((med) => {
                  const taken = activeTakenIds.includes(med.id);
                  const timeLabel = getPeriodTimeLabel(med.period, activeCountry?.hour12 ?? true);
                  const remaining = typeof med.pillsRemaining === 'number' ? med.pillsRemaining : null;
                  const doseQty = Number(med.tabletsPerDose) || 1;
                  return (
                    <div
                      key={med.id}
                      className={`p-3.5 rounded-2xl border-2 flex flex-wrap items-center justify-between gap-3 ${
                        taken
                          ? 'bg-emerald-50 border-emerald-800'
                          : 'bg-slate-50 border-slate-300'
                      }`}
                    >
                      <div>
                        <p className="text-[19px] font-bold text-slate-900">{med.name}</p>
                        <p className="text-[17px] text-slate-700">
                          {med.period} &bull; {timeLabel} &bull; {doseQty}{' '}
                          {doseQty === 1 ? 'tablet' : 'tablets'} {med.dosage}
                          {remaining !== null ? ` • ${remaining} pills left` : ''}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {remaining !== null && remaining <= 5 && (
                          <button
                            type="button"
                            onClick={() => handleRefillMedicine(med.id)}
                            className="min-h-[44px] px-3 rounded-xl border-2 border-purple-900 bg-purple-900 text-white text-[15px] font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <RefreshCw className="w-4 h-4" aria-hidden="true" />
                            <span>Refill +30</span>
                          </button>
                        )}
                        <span
                          className={`px-3 py-1 rounded-xl text-[17px] font-bold flex items-center gap-1 ${
                            taken
                              ? 'bg-emerald-800 text-white'
                              : 'bg-slate-200 text-slate-800'
                          }`}
                        >
                          {taken && <Check className="w-4 h-4" aria-hidden="true" />}
                          {taken ? 'Taken' : 'Pending'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Shared Caregiver To-Do & Next Doctor Visit */}
            <section
              id="monitor-coordination-card"
              className="bg-white border-2 border-slate-900 rounded-3xl p-5 sm:p-6 shadow-sm space-y-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h2 className="text-[22px] font-bold text-slate-900 flex items-center gap-2">
                    <CalendarClock className="w-6 h-6 text-blue-900" aria-hidden="true" />
                    <span>Next Doctor Visit</span>
                  </h2>
                  <button
                    id="btn-edit-doctor-visit"
                    type="button"
                    onClick={() => {
                      setVisitDraft(
                        activeElder.nextDoctorVisit || {
                          date: '',
                          time: '',
                          doctorName: '',
                          clinic: '',
                        }
                      );
                      setEditingVisit((v) => !v);
                    }}
                    className="min-h-[44px] px-3.5 rounded-xl border-2 border-slate-700 bg-slate-50 text-[16px] font-bold text-slate-900 cursor-pointer"
                  >
                    {editingVisit ? 'Cancel' : 'Edit'}
                  </button>
                </div>

                {editingVisit ? (
                  <form onSubmit={handleSaveDoctorVisit} className="space-y-2.5">
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="date"
                        required
                        value={visitDraft.date}
                        onChange={(e) => setVisitDraft({ ...visitDraft, date: e.target.value })}
                        className="min-h-[48px] px-3 rounded-xl border-2 border-slate-700 bg-white text-[17px]"
                      />
                      <input
                        type="time"
                        value={visitDraft.time}
                        onChange={(e) => setVisitDraft({ ...visitDraft, time: e.target.value })}
                        className="min-h-[48px] px-3 rounded-xl border-2 border-slate-700 bg-white text-[17px]"
                      />
                    </div>
                    <input
                      type="text"
                      required
                      placeholder="Doctor Name"
                      value={visitDraft.doctorName}
                      onChange={(e) => setVisitDraft({ ...visitDraft, doctorName: e.target.value })}
                      className="w-full min-h-[48px] px-3 rounded-xl border-2 border-slate-700 bg-white text-[18px]"
                    />
                    <input
                      type="text"
                      placeholder="Clinic / Hospital"
                      value={visitDraft.clinic}
                      onChange={(e) => setVisitDraft({ ...visitDraft, clinic: e.target.value })}
                      className="w-full min-h-[48px] px-3 rounded-xl border-2 border-slate-700 bg-white text-[18px]"
                    />
                    <button
                      type="submit"
                      className="w-full min-h-[52px] rounded-xl bg-blue-900 text-white font-bold text-[18px] cursor-pointer"
                    >
                      Save Appointment
                    </button>
                  </form>
                ) : activeElder.nextDoctorVisit?.date ? (
                  <div className="p-3.5 rounded-2xl bg-blue-50 border-2 border-blue-900 text-[18px]">
                    <p className="font-bold">
                      {activeElder.nextDoctorVisit.date}{' '}
                      {activeElder.nextDoctorVisit.time ? `at ${activeElder.nextDoctorVisit.time}` : ''} &mdash;{' '}
                      {activeElder.nextDoctorVisit.doctorName}
                    </p>
                    {activeElder.nextDoctorVisit.clinic && (
                      <p className="text-slate-800">{activeElder.nextDoctorVisit.clinic}</p>
                    )}
                  </div>
                ) : (
                  <p className="text-[18px] text-slate-700">No upcoming visit scheduled.</p>
                )}
              </div>

              <div className="pt-4 border-t-2 border-slate-200">
                <h3 className="text-[22px] font-bold text-slate-900 flex items-center gap-2 mb-3">
                  <ClipboardList className="w-6 h-6 text-emerald-800" aria-hidden="true" />
                  <span>Caregiver To-Do List</span>
                </h3>

                <div className="space-y-2 mb-3">
                  {(activeElder.caregiverTodos || []).map((td) => (
                    <button
                      key={td.id}
                      type="button"
                      onClick={() => handleToggleTodo(td.id)}
                      className={`w-full min-h-[52px] px-4 py-2.5 rounded-xl border-2 text-left flex items-center gap-3 cursor-pointer ${
                        td.done
                          ? 'bg-emerald-50 border-emerald-800 text-slate-600 line-through'
                          : 'bg-slate-50 border-slate-700 text-slate-900'
                      }`}
                    >
                      <span
                        className={`w-6 h-6 rounded-md border-2 flex items-center justify-center shrink-0 ${
                          td.done ? 'bg-emerald-800 border-emerald-900 text-white' : 'bg-white border-slate-800'
                        }`}
                      >
                        {td.done && <Check className="w-4 h-4 stroke-[3]" />}
                      </span>
                      <span className="text-[18px] font-bold">{td.text}</span>
                    </button>
                  ))}
                </div>

                <form onSubmit={handleAddTodo} className="flex gap-2">
                  <input
                    id="input-caregiver-todo"
                    type="text"
                    value={newTodoText}
                    onChange={(e) => setNewTodoText(e.target.value)}
                    placeholder="Add caregiver task..."
                    className="flex-1 min-h-[52px] px-4 rounded-xl border-2 border-slate-700 bg-white text-[18px]"
                  />
                  <button
                    id="btn-add-caregiver-todo"
                    type="submit"
                    className="min-h-[52px] px-4 rounded-xl bg-emerald-800 text-white font-bold text-[18px] flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-5 h-5" aria-hidden="true" />
                    <span>Add</span>
                  </button>
                </form>
              </div>
            </section>

            {/* Read-Only Vitals History */}
            <section
              id="monitor-vitals-card"
              className="bg-white border-2 border-slate-900 rounded-3xl p-5 sm:p-6 shadow-sm"
            >
              <div className="flex items-center gap-3 mb-3">
                <Activity className="w-7 h-7 text-sky-900" aria-hidden="true" />
                <h2 className="text-[24px] font-bold text-slate-900">Vitals History (Read-Only)</h2>
              </div>
              {!activeElder.vitals || activeElder.vitals.length === 0 ? (
                <p className="text-[18px] text-slate-700">No vitals recorded yet.</p>
              ) : (
                <div className="space-y-2">
                  {activeElder.vitals.slice(0, 5).map((v) => (
                    <div
                      key={v.id}
                      className="p-3.5 rounded-2xl bg-sky-50 border-2 border-sky-900 text-[18px] font-bold text-slate-900"
                    >
                      {v.date} ({v.time}): BP {v.bpSystolic}/{v.bpDiastolic} mmHg &bull; Sugar{' '}
                      {v.bloodSugar} mg/dL
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Read-Only Medical ID */}
            <section
              id="monitor-medical-id-card"
              className="bg-white border-2 border-slate-900 rounded-3xl p-5 sm:p-6 shadow-sm"
            >
              <div className="flex items-center gap-3 mb-3">
                <HeartPulse className="w-7 h-7 text-red-700" aria-hidden="true" />
                <h2 className="text-[24px] font-bold text-slate-900">Medical ID &amp; Emergency</h2>
              </div>
              <dl className="space-y-1.5 text-[19px] text-slate-900">
                <div>
                  <dt className="inline font-bold">Name: </dt>
                  <dd className="inline">{activeElder.medicalId?.fullName || activeElder.name}</dd>
                </div>
                <div>
                  <dt className="inline font-bold">Blood Type: </dt>
                  <dd className="inline">{activeElder.medicalId?.bloodType || '—'}</dd>
                </div>
                <div>
                  <dt className="inline font-bold">Allergies: </dt>
                  <dd className="inline">{activeElder.medicalId?.allergies || '—'}</dd>
                </div>
                <div>
                  <dt className="inline font-bold">Conditions: </dt>
                  <dd className="inline">{activeElder.medicalId?.conditions || '—'}</dd>
                </div>
                <div>
                  <dt className="inline font-bold">Local Emergency: </dt>
                  <dd className="inline font-bold text-red-800">
                    {activeCountry?.flag} {activeCountry?.name} ({activeCountry?.emergencyNumber})
                  </dd>
                </div>
              </dl>
            </section>

            {/* Read-Only Reports & Prescriptions */}
            <section
              id="monitor-reports-card"
              className="bg-white border-2 border-slate-900 rounded-3xl p-5 sm:p-6 shadow-sm"
            >
              <div className="flex items-center gap-3 mb-4">
                <FileText className="w-7 h-7 text-teal-900" aria-hidden="true" />
                <h2 className="text-[24px] font-bold text-slate-900">
                  Shared Reports &amp; Prescriptions
                </h2>
              </div>

              {!activeElder.reports || activeElder.reports.length === 0 ? (
                <p className="text-[19px] text-slate-700">No shared reports yet.</p>
              ) : (
                <div className="space-y-3">
                  {activeElder.reports.map((rep) => (
                    <div
                      key={rep.id}
                      className="p-4 rounded-2xl bg-slate-50 border-2 border-slate-700 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-lg text-[16px] font-bold mb-1 ${
                            rep.type === 'prescription'
                              ? 'bg-purple-900 text-white'
                              : 'bg-teal-900 text-white'
                          }`}
                        >
                          {rep.type === 'prescription' ? 'Prescription' : 'Test Report'}
                        </span>
                        <p className="text-[20px] font-bold text-slate-900">{rep.title}</p>
                        <p className="text-[17px] text-slate-700">{rep.date}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setViewingReport(rep)}
                        className="min-h-[56px] px-4 rounded-xl border-2 border-slate-900 bg-white hover:bg-slate-100 text-slate-900 font-bold text-[18px] flex items-center gap-1.5 cursor-pointer shrink-0"
                      >
                        <Eye className="w-5 h-5" aria-hidden="true" />
                        <span>View</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </main>
        )}
      </div>

      {/* QR Pairing Modal */}
      {showQrModal && (
        <div
          id="modal-link-elder-qr"
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="w-full max-w-md bg-white border-4 border-emerald-800 rounded-3xl p-6 shadow-2xl my-auto">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h2 className="text-[24px] font-bold text-slate-900 flex items-center gap-2">
                <QrCode className="w-7 h-7 text-emerald-800" aria-hidden="true" />
                <span>Link Elder via QR</span>
              </h2>
              <button
                id="btn-close-link-qr"
                type="button"
                aria-label="Close"
                onClick={() => setShowQrModal(false)}
                className="min-w-[56px] min-h-[56px] rounded-2xl border-2 border-slate-900 bg-slate-100 text-slate-900 flex items-center justify-center cursor-pointer"
              >
                <X className="w-7 h-7" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleLinkSubmit} className="space-y-3 mb-5">
              <label
                htmlFor="input-qr-code"
                className="block text-[19px] font-bold text-slate-900"
              >
                Paste QR Data or Enter Elder Code
              </label>
              <input
                id="input-qr-code"
                type="text"
                dir="ltr"
                value={qrInput}
                onChange={(e) => setQrInput(e.target.value)}
                placeholder="e.g. ELDER-1001"
                className="w-full min-h-[56px] px-4 rounded-xl border-2 border-slate-800 bg-white text-[20px] text-slate-900"
              />
              {qrError && (
                <p className="text-[18px] font-bold text-red-800 flex items-center gap-1.5">
                  <AlertTriangle className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>{qrError}</span>
                </p>
              )}
              <button
                id="btn-submit-qr-link"
                type="submit"
                className="w-full min-h-[58px] rounded-2xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-[20px] cursor-pointer"
              >
                Link Elder Profile
              </button>
            </form>

            <div className="pt-4 border-t-2 border-slate-200 space-y-2.5">
              <p className="text-[17px] font-bold text-slate-700">
                Quick Test — Link Demo Elders:
              </p>
              <button
                id="btn-demo-link-1001"
                type="button"
                onClick={() => handleQuickLink('ELDER-1001')}
                className="w-full min-h-[56px] px-4 rounded-xl border-2 border-slate-800 bg-slate-50 hover:bg-slate-100 text-slate-900 font-bold text-[18px] text-left cursor-pointer"
              >
                🇺🇸 Link Margaret Johnson (ELDER-1001)
              </button>
              <button
                id="btn-demo-link-1002"
                type="button"
                onClick={() => handleQuickLink('ELDER-1002')}
                className="w-full min-h-[56px] px-4 rounded-xl border-2 border-slate-800 bg-slate-50 hover:bg-slate-100 text-slate-900 font-bold text-[18px] text-left cursor-pointer"
              >
                🇮🇳 Link Rajesh Sharma (ELDER-1002)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Report Viewer Modal */}
      {viewingReport && (
        <div
          id="caretaker-report-modal"
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="w-full max-w-md bg-white border-4 border-teal-900 rounded-3xl p-6 shadow-2xl my-auto">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h3 className="text-[24px] font-bold text-slate-900">{viewingReport.title}</h3>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setViewingReport(null)}
                className="min-w-[56px] min-h-[56px] rounded-2xl border-2 border-slate-900 bg-slate-100 text-slate-900 flex items-center justify-center cursor-pointer"
              >
                <X className="w-7 h-7" aria-hidden="true" />
              </button>
            </div>
            <p className="text-[18px] font-bold text-slate-700 mb-2">
              {viewingReport.type === 'prescription' ? 'Prescription' : 'Test Report'} &bull;{' '}
              {viewingReport.date}
            </p>
            {viewingReport.notes && (
              <p className="text-[20px] text-slate-900 mb-4">{viewingReport.notes}</p>
            )}
            {viewingReport.fileDataUrl && viewingReport.fileDataUrl.startsWith('data:image') && (
              <img
                src={viewingReport.fileDataUrl}
                alt={viewingReport.title}
                className="w-full rounded-2xl border-2 border-slate-300 mb-4"
              />
            )}
            <button
              type="button"
              onClick={() => setViewingReport(null)}
              className="w-full min-h-[56px] rounded-2xl bg-slate-900 text-white font-bold text-[20px] cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
