import React, { useState } from 'react';
import { Eye, FileText, Plus, Trash2, Upload, X } from 'lucide-react';
import { getTodayKey } from '../utils/chime';

export default function ReportsCard({ reports, onAddReport, onRemoveReport, t }) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [manageMode, setManageMode] = useState(false);
  const [viewingReport, setViewingReport] = useState(null);

  const [type, setType] = useState('report');
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(getTodayKey());
  const [notes, setNotes] = useState('');
  const [fileName, setFileName] = useState('');
  const [fileDataUrl, setFileDataUrl] = useState('');

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);

    if (file.size <= 1_200_000) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setFileDataUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    } else {
      setFileDataUrl('');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;

    onAddReport({
      id: `rep-${Date.now()}`,
      type,
      title: trimmed,
      date: date || getTodayKey(),
      notes: notes.trim(),
      fileName,
      fileDataUrl,
    });

    setTitle('');
    setNotes('');
    setFileName('');
    setFileDataUrl('');
    setType('report');
    setShowAddForm(false);
  };

  return (
    <section
      id="card-medical-reports"
      aria-labelledby="heading-medical-reports"
      className="bg-white border-2 border-slate-900 rounded-3xl p-5 sm:p-7 shadow-[0_8px_28px_-8px_rgba(15,23,42,0.12)]"
    >
      <div className="flex items-start justify-between gap-3 mb-5">
        <div className="flex items-center gap-3.5">
          <div className="w-14 h-14 rounded-2xl bg-teal-900 text-white flex items-center justify-center shrink-0 shadow-sm">
            <FileText className="w-7 h-7" aria-hidden="true" />
          </div>
          <div>
            <h2 id="heading-medical-reports" className="text-[26px] font-bold text-slate-900 leading-tight">
              {t ? t('reportsTitle') : 'Reports & Prescriptions'}
            </h2>
            <p className="text-[20px] text-slate-800">
              {t ? t('reportsSubtitle') : 'Saved here & shared with your Caretakers'}
            </p>
          </div>
        </div>

        {reports.length > 0 && (
          <button
            id="btn-manage-reports"
            type="button"
            onClick={() => setManageMode((v) => !v)}
            className="min-h-[56px] px-4 rounded-2xl border-2 border-slate-700 bg-slate-50 hover:bg-slate-100 text-[18px] font-bold text-slate-900 cursor-pointer shrink-0"
          >
            {manageMode ? 'Done' : 'Edit'}
          </button>
        )}
      </div>

      {reports.length === 0 ? (
        <p className="text-[20px] text-slate-700 mb-4">
          No test reports or prescriptions saved yet.
        </p>
      ) : (
        <div className="space-y-3 mb-4">
          {reports.map((rep) => (
            <div
              key={rep.id}
              className="p-4 rounded-2xl bg-slate-50 border-2 border-slate-700 flex items-center justify-between gap-3"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span
                    className={`px-3 py-0.5 rounded-lg text-[17px] font-bold ${
                      rep.type === 'prescription'
                        ? 'bg-purple-900 text-white'
                        : 'bg-teal-900 text-white'
                    }`}
                  >
                    {rep.type === 'prescription' ? 'Prescription' : 'Test Report'}
                  </span>
                  <span className="text-[17px] font-bold text-slate-700">{rep.date}</span>
                </div>
                <p className="text-[21px] font-bold text-slate-900 leading-snug">{rep.title}</p>
                {rep.notes && <p className="text-[18px] text-slate-800 mt-0.5">{rep.notes}</p>}
                {rep.fileName && (
                  <p className="text-[17px] font-bold text-teal-900 mt-1">
                    Attached: {rep.fileName}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  id={`view-report-${rep.id}`}
                  type="button"
                  onClick={() => setViewingReport(rep)}
                  className="min-h-[56px] px-4 rounded-xl border-2 border-slate-900 bg-white hover:bg-slate-100 text-slate-900 font-bold text-[18px] flex items-center gap-1.5 cursor-pointer"
                >
                  <Eye className="w-5 h-5" aria-hidden="true" />
                  <span>View</span>
                </button>

                {manageMode && (
                  <button
                    id={`remove-report-${rep.id}`}
                    type="button"
                    aria-label={`Remove ${rep.title}`}
                    onClick={() => onRemoveReport(rep.id)}
                    className="min-w-[56px] min-h-[56px] px-3 rounded-xl border-2 border-red-800 bg-red-50 hover:bg-red-100 text-red-900 flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-6 h-6" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {showAddForm ? (
        <form
          id="form-add-report"
          onSubmit={handleSubmit}
          className="p-4 rounded-2xl bg-slate-50 border-2 border-slate-900 space-y-3"
        >
          <p className="text-[20px] font-bold text-slate-900">Save Report or Prescription</p>

          <div className="grid grid-cols-2 gap-2">
            <button
              id="btn-type-report"
              type="button"
              onClick={() => setType('report')}
              className={`min-h-[56px] px-3 rounded-xl border-2 font-bold text-[19px] cursor-pointer ${
                type === 'report'
                  ? 'bg-teal-900 border-teal-950 text-white'
                  : 'bg-white border-slate-700 text-slate-900'
              }`}
            >
              Test Report
            </button>
            <button
              id="btn-type-prescription"
              type="button"
              onClick={() => setType('prescription')}
              className={`min-h-[56px] px-3 rounded-xl border-2 font-bold text-[19px] cursor-pointer ${
                type === 'prescription'
                  ? 'bg-purple-900 border-purple-950 text-white'
                  : 'bg-white border-slate-700 text-slate-900'
              }`}
            >
              Prescription
            </button>
          </div>

          <div>
            <label htmlFor="input-report-title" className="block text-[18px] font-bold text-slate-900 mb-1">
              Title
            </label>
            <input
              id="input-report-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Blood Sugar Report"
              className="w-full min-h-[56px] px-4 rounded-xl border-2 border-slate-700 bg-white text-[20px] text-slate-900"
            />
          </div>

          <div>
            <label htmlFor="input-report-date" className="block text-[18px] font-bold text-slate-900 mb-1">
              Date
            </label>
            <input
              id="input-report-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full min-h-[56px] px-4 rounded-xl border-2 border-slate-700 bg-white text-[20px] text-slate-900"
            />
          </div>

          <div>
            <label htmlFor="input-report-notes" className="block text-[18px] font-bold text-slate-900 mb-1">
              Notes (Optional)
            </label>
            <input
              id="input-report-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Fasting glucose 105 mg/dL"
              className="w-full min-h-[56px] px-4 rounded-xl border-2 border-slate-700 bg-white text-[20px] text-slate-900"
            />
          </div>

          <div>
            <label
              htmlFor="input-report-file"
              className="w-full min-h-[56px] px-4 py-3 rounded-xl border-2 border-slate-700 bg-white hover:bg-slate-100 text-[19px] font-bold text-slate-900 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Upload className="w-6 h-6 text-teal-900" aria-hidden="true" />
              <span>{fileName ? `Selected: ${fileName}` : 'Attach Photo or PDF'}</span>
            </label>
            <input
              id="input-report-file"
              type="file"
              accept="image/*,.pdf"
              onChange={handleFileChange}
              className="sr-only"
            />
          </div>

          <div className="flex gap-3 pt-1">
            <button
              id="btn-save-report"
              type="submit"
              className="flex-1 min-h-[56px] px-4 rounded-xl bg-teal-900 hover:bg-teal-950 border-2 border-teal-950 text-white font-bold text-[20px] cursor-pointer"
            >
              Save Report
            </button>
            <button
              id="btn-cancel-add-report"
              type="button"
              onClick={() => setShowAddForm(false)}
              className="min-h-[56px] px-4 rounded-xl bg-white hover:bg-slate-100 border-2 border-slate-900 text-slate-900 font-bold text-[20px] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <button
          id="btn-open-add-report"
          type="button"
          onClick={() => setShowAddForm(true)}
          className="w-full min-h-[58px] px-4 py-3 rounded-2xl border-2 border-dashed border-slate-700 bg-slate-50 hover:bg-slate-100 text-slate-900 font-bold text-[20px] flex items-center justify-center gap-2 cursor-pointer"
        >
          <Plus className="w-6 h-6" aria-hidden="true" />
          <span>Add Report or Prescription</span>
        </button>
      )}

      {viewingReport && (
        <div
          id="report-viewer-modal"
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="w-full max-w-md bg-white border-4 border-teal-900 rounded-3xl p-6 shadow-2xl my-auto">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h3 className="text-[24px] font-bold text-slate-900">{viewingReport.title}</h3>
              <button
                id="btn-close-report-viewer"
                type="button"
                aria-label="Close report"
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
    </section>
  );
}
