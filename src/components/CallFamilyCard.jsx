import React, { useState } from 'react';
import {
  CalendarClock,
  Heart,
  MessageCircle,
  Phone,
  Plus,
  Stethoscope,
  Trash2,
  UserRound,
  Users,
} from 'lucide-react';
import { toTelHref, toWhatsAppHref } from '../utils/countries';

const RELATIONSHIP_KEYS = [
  'son',
  'daughter',
  'wife',
  'husband',
  'brother',
  'sister',
  'grandchild',
  'caregiver',
  'bestFriend',
  'doctor',
  'neighbor',
];

function getRoleIcon(roleKey) {
  if (roleKey === 'doctor') return Stethoscope;
  if (roleKey === 'wife' || roleKey === 'husband') return Heart;
  if (roleKey === 'bestFriend' || roleKey === 'neighbor') return Users;
  return UserRound;
}

export default function CallFamilyCard({
  contacts,
  onSaveContacts,
  nextDoctorVisit,
  requestPinCheck,
  t,
}) {
  const [callingContact, setCallingContact] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [draftContacts, setDraftContacts] = useState(contacts);

  const [newRoleKey, setNewRoleKey] = useState('wife');
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');

  const handleOpenEdit = () => {
    const open = () => {
      setDraftContacts(contacts);
      setShowAddForm(false);
      setIsEditing(true);
    };
    if (requestPinCheck) {
      requestPinCheck(open);
    } else {
      open();
    }
  };

  const handleOpenAdd = () => {
    if (requestPinCheck) {
      requestPinCheck(() => setShowAddForm(true));
    } else {
      setShowAddForm(true);
    }
  };

  const handleSaveEdits = (e) => {
    e.preventDefault();
    onSaveContacts(draftContacts);
    setIsEditing(false);
  };

  const handleDraftChange = (id, field, value) => {
    setDraftContacts((prev) =>
      prev.map((c) => (c.id === id ? { ...c, [field]: value } : c))
    );
  };

  const handleRemoveDraft = (id) => {
    setDraftContacts((prev) => prev.filter((c) => c.id !== id));
  };

  const handleAddContact = (e) => {
    e.preventDefault();
    const trimmedName = newName.trim();
    const trimmedPhone = newPhone.trim();
    if (!trimmedName || !trimmedPhone) return;

    const added = {
      id: `contact-${Date.now()}`,
      roleKey: newRoleKey,
      name: trimmedName,
      phoneDisplay: trimmedPhone,
    };

    onSaveContacts([...contacts, added]);
    setNewName('');
    setNewPhone('');
    setNewRoleKey('wife');
    setShowAddForm(false);
  };

  return (
    <section
      id="card-call-family"
      aria-labelledby="heading-call-family"
      className="bg-white border-2 border-slate-900 rounded-3xl p-5 sm:p-7 shadow-[0_8px_28px_-8px_rgba(15,23,42,0.12)]"
    >
      <div className="flex items-start justify-between gap-3 mb-5">
        <div className="flex items-center gap-3.5">
          <div className="w-14 h-14 rounded-2xl bg-indigo-900 text-white flex items-center justify-center shrink-0 shadow-sm">
            <Phone className="w-7 h-7" aria-hidden="true" />
          </div>
          <div>
            <h2 id="heading-call-family" className="text-[26px] font-bold text-slate-900 leading-tight">
              {t('callFamilyTitle')}
            </h2>
            <p className="text-[20px] text-slate-800">{t('callFamilySubtitle')}</p>
          </div>
        </div>

        <button
          id="btn-edit-contacts"
          type="button"
          onClick={isEditing ? () => setIsEditing(false) : handleOpenEdit}
          className="min-h-[56px] px-4 rounded-2xl border-2 border-slate-700 bg-slate-50 hover:bg-slate-100 text-[18px] font-bold text-slate-900 cursor-pointer shrink-0"
        >
          {isEditing ? t('cancel') : t('edit')}
        </button>
      </div>

      {nextDoctorVisit && nextDoctorVisit.date && (
        <div
          id="next-doctor-visit-banner"
          className="mb-4 p-4 rounded-2xl bg-blue-50 border-2 border-blue-900 text-slate-900 flex items-start gap-3"
        >
          <CalendarClock className="w-7 h-7 text-blue-900 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="text-[18px] font-bold text-blue-950">Next Doctor Visit</p>
            <p className="text-[19px] font-bold">
              {nextDoctorVisit.date} {nextDoctorVisit.time ? `at ${nextDoctorVisit.time}` : ''} &mdash;{' '}
              {nextDoctorVisit.doctorName}
            </p>
            {nextDoctorVisit.clinic && (
              <p className="text-[17px] text-slate-800">{nextDoctorVisit.clinic}</p>
            )}
          </div>
        </div>
      )}

      {callingContact && (
        <div
          id="call-status-banner"
          role="status"
          aria-live="polite"
          className="mb-4 p-4 rounded-2xl bg-indigo-50 border-2 border-indigo-900 text-slate-900 flex items-center justify-between gap-3"
        >
          <p className="text-[20px] font-bold">
            {t('callingNow', {
              role: t(callingContact.roleKey || callingContact.id),
              name: callingContact.name,
            })}{' '}
            &bull; <span dir="ltr">{callingContact.phoneDisplay}</span>
          </p>
          <button
            id="btn-dismiss-call-banner"
            type="button"
            onClick={() => setCallingContact(null)}
            className="min-h-[56px] px-4 rounded-xl bg-white border-2 border-slate-900 text-[18px] font-bold text-slate-900 shrink-0 cursor-pointer hover:bg-slate-100"
          >
            OK
          </button>
        </div>
      )}

      {isEditing ? (
        <form id="form-edit-contacts" onSubmit={handleSaveEdits} className="space-y-4">
          {draftContacts.map((contact) => {
            const roleKey = contact.roleKey || contact.id;
            return (
              <div
                key={contact.id}
                className="p-4 rounded-2xl bg-slate-50 border-2 border-slate-700 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[20px] font-bold text-indigo-950">{t(roleKey)}</p>
                  <button
                    id={`remove-contact-${contact.id}`}
                    type="button"
                    onClick={() => handleRemoveDraft(contact.id)}
                    className="min-h-[48px] px-3.5 rounded-xl border-2 border-red-800 bg-red-50 hover:bg-red-100 text-red-900 font-bold text-[18px] flex items-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-5 h-5" aria-hidden="true" />
                    <span>{t('remove')}</span>
                  </button>
                </div>

                <div>
                  <label
                    htmlFor={`edit-role-${contact.id}`}
                    className="block text-[18px] font-bold text-slate-900 mb-1"
                  >
                    {t('relationshipLabel')}
                  </label>
                  <select
                    id={`edit-role-${contact.id}`}
                    value={roleKey}
                    onChange={(e) => handleDraftChange(contact.id, 'roleKey', e.target.value)}
                    className="w-full min-h-[56px] px-4 rounded-xl border-2 border-slate-700 bg-white text-[20px] font-bold text-slate-900"
                  >
                    {RELATIONSHIP_KEYS.map((key) => (
                      <option key={key} value={key}>
                        {t(key)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor={`edit-name-${contact.id}`}
                    className="block text-[18px] font-bold text-slate-900 mb-1"
                  >
                    {t('nameLabel')}
                  </label>
                  <input
                    id={`edit-name-${contact.id}`}
                    type="text"
                    required
                    value={contact.name}
                    onChange={(e) => handleDraftChange(contact.id, 'name', e.target.value)}
                    className="w-full min-h-[56px] px-4 rounded-xl border-2 border-slate-700 bg-white text-[20px] text-slate-900"
                  />
                </div>

                <div>
                  <label
                    htmlFor={`edit-phone-${contact.id}`}
                    className="block text-[18px] font-bold text-slate-900 mb-1"
                  >
                    {t('phoneLabel')}
                  </label>
                  <input
                    id={`edit-phone-${contact.id}`}
                    type="tel"
                    required
                    dir="ltr"
                    value={contact.phoneDisplay}
                    onChange={(e) => handleDraftChange(contact.id, 'phoneDisplay', e.target.value)}
                    className="w-full min-h-[56px] px-4 rounded-xl border-2 border-slate-700 bg-white text-[20px] text-slate-900"
                  />
                </div>
              </div>
            );
          })}

          <button
            id="btn-save-contacts"
            type="submit"
            className="w-full min-h-[60px] px-5 py-3 rounded-2xl bg-indigo-900 hover:bg-indigo-950 border-2 border-indigo-950 text-white font-bold text-[20px] cursor-pointer"
          >
            {t('saveContacts')}
          </button>
        </form>
      ) : (
        <>
          <div className="space-y-3.5">
            {contacts.map((contact) => {
              const roleKey = contact.roleKey || contact.id;
              const Icon = getRoleIcon(roleKey);
              const roleLabel = t(roleKey);
              return (
                <div key={contact.id} className="flex items-stretch gap-2">
                  <a
                    id={`call-${contact.id}`}
                    href={toTelHref(contact.phoneDisplay)}
                    onClick={() => setCallingContact(contact)}
                    className="flex-1 min-h-[76px] px-4 py-3.5 rounded-2xl border-2 border-indigo-950 bg-indigo-900 text-white hover:bg-indigo-950 transition-all duration-150 active:scale-[0.99] flex items-center justify-between gap-3 no-underline shadow-xs min-w-0"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span className="w-11 h-11 rounded-xl bg-white text-indigo-950 flex items-center justify-center shrink-0">
                        <Icon className="w-6 h-6" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[21px] font-bold leading-tight truncate">
                          {t('callRole', { role: roleLabel })} &mdash; {contact.name}
                        </p>
                        <p dir="ltr" className="text-[18px] text-indigo-100 mt-0.5 text-start">
                          {contact.phoneDisplay}
                        </p>
                      </div>
                    </div>
                    <Phone className="w-6 h-6 shrink-0" aria-hidden="true" />
                  </a>

                  <a
                    id={`whatsapp-${contact.id}`}
                    href={toWhatsAppHref(contact.phoneDisplay)}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`WhatsApp ${contact.name}`}
                    className="min-w-[64px] min-h-[76px] px-3 rounded-2xl border-2 border-emerald-900 bg-emerald-800 hover:bg-emerald-900 text-white flex flex-col items-center justify-center gap-1 no-underline shrink-0"
                  >
                    <MessageCircle className="w-6 h-6" aria-hidden="true" />
                    <span className="text-[13px] font-bold">Video</span>
                  </a>
                </div>
              );
            })}
          </div>

          {showAddForm ? (
            <form
              id="form-add-contact"
              onSubmit={handleAddContact}
              className="mt-4 p-4 rounded-2xl bg-slate-50 border-2 border-slate-900 space-y-3"
            >
              <p className="text-[20px] font-bold text-slate-900">{t('addContactTitle')}</p>

              <div>
                <label
                  htmlFor="input-contact-role"
                  className="block text-[18px] font-bold text-slate-900 mb-1"
                >
                  {t('relationshipLabel')}
                </label>
                <select
                  id="input-contact-role"
                  value={newRoleKey}
                  onChange={(e) => setNewRoleKey(e.target.value)}
                  className="w-full min-h-[56px] px-4 rounded-xl border-2 border-slate-700 bg-white text-[20px] font-bold text-slate-900"
                >
                  {RELATIONSHIP_KEYS.map((key) => (
                    <option key={key} value={key}>
                      {t(key)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="input-contact-name"
                  className="block text-[18px] font-bold text-slate-900 mb-1"
                >
                  {t('nameLabel')}
                </label>
                <input
                  id="input-contact-name"
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Sunita / David"
                  className="w-full min-h-[56px] px-4 rounded-xl border-2 border-slate-700 bg-white text-[20px] text-slate-900"
                />
              </div>

              <div>
                <label
                  htmlFor="input-contact-phone"
                  className="block text-[18px] font-bold text-slate-900 mb-1"
                >
                  {t('phoneLabel')}
                </label>
                <input
                  id="input-contact-phone"
                  type="tel"
                  required
                  dir="ltr"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full min-h-[56px] px-4 rounded-xl border-2 border-slate-700 bg-white text-[20px] text-slate-900"
                />
              </div>

              <div className="flex gap-3 pt-1">
                <button
                  id="btn-save-new-contact"
                  type="submit"
                  className="flex-1 min-h-[56px] px-4 rounded-xl bg-indigo-900 hover:bg-indigo-950 border-2 border-indigo-950 text-white font-bold text-[20px] cursor-pointer"
                >
                  {t('saveContact')}
                </button>
                <button
                  id="btn-cancel-add-contact"
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="min-h-[56px] px-4 rounded-xl bg-white hover:bg-slate-100 border-2 border-slate-900 text-slate-900 font-bold text-[20px] cursor-pointer"
                >
                  {t('cancel')}
                </button>
              </div>
            </form>
          ) : (
            <button
              id="btn-open-add-contact"
              type="button"
              onClick={handleOpenAdd}
              className="mt-4 w-full min-h-[56px] px-4 py-3 rounded-2xl border-2 border-dashed border-slate-700 bg-slate-50 hover:bg-slate-100 text-slate-900 font-bold text-[20px] flex items-center justify-center gap-2 cursor-pointer"
            >
              <Plus className="w-6 h-6" aria-hidden="true" />
              <span>{t('addContact')}</span>
            </button>
          )}
        </>
      )}
    </section>
  );
}
