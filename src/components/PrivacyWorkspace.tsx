import { useState } from 'react';
import { ShieldCheck, Download, Trash2, Flag } from 'lucide-react';
import { FIELD_LIMITS, type UserProfile } from '../types/app';

interface PrivacyWorkspaceProps {
  profile: UserProfile;
  isSignedIn: boolean;
  onUpdateConsents: (patch: Partial<Pick<UserProfile, 'consentLocation' | 'consentMic' | 'consentPhotos' | 'dpdpAccepted'>>) => Promise<void>;
  onExportData: () => void;
  onDeleteAllUserData: () => Promise<void>;
  onSubmitReport: (reason: string) => Promise<void>;
}

export function PrivacyWorkspace({
  profile,
  isSignedIn,
  onUpdateConsents,
  onExportData,
  onDeleteAllUserData,
  onSubmitReport,
}: PrivacyWorkspaceProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [reportText, setReportText] = useState('');
  const [reportNotice, setReportNotice] = useState('');

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await onDeleteAllUserData();
      setConfirmDelete(false);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="widget-3d bg-gradient-to-br from-white via-teal-50/55 to-emerald-50/45 dark:from-slate-900 dark:via-slate-900 dark:to-teal-950/25 border border-teal-200/80 dark:border-slate-700 rounded-2xl p-6 space-y-4">
        <div className="flex items-start gap-3">
          <span className="btn-3d p-2.5 rounded-xl bg-gradient-to-br from-teal-600 to-emerald-600 text-white shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </span>
          <div>
            <h1 className="text-2xl font-semibold text-stone-900 dark:text-slate-100">
              Privacy, Consent &amp; Data Control (DPDP Ready)
            </h1>
            <p className="text-sm text-stone-600 dark:text-slate-400">
              Your faith, beliefs, voice, location, and diary belong strictly to you. We never sell personal, religious, or diary data.
            </p>
          </div>
        </div>

        <div className="divide-y divide-stone-200 dark:divide-slate-800 pt-2">
          <label className="py-3.5 flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <p className="text-sm font-medium text-stone-900 dark:text-slate-100">
                Microphone Permission (Voice Commands &amp; Chanting)
              </p>
              <p className="text-xs text-stone-500 dark:text-slate-400">
                Used only when you tap Voice Input, Voice Dictate, or Voice Chant Counter.
              </p>
            </div>
            <input
              type="checkbox"
              checked={profile.consentMic}
              onChange={(e) => onUpdateConsents({ consentMic: e.target.checked })}
              className="w-4 h-4 rounded border-stone-300 text-teal-700 focus:ring-teal-600"
            />
          </label>

          <label className="py-3.5 flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <p className="text-sm font-medium text-stone-900 dark:text-slate-100">
                Location Permission (Nearby Sacred Places)
              </p>
              <p className="text-xs text-stone-500 dark:text-slate-400">
                Used only when you click Find Nearby Places to show temples, mosques, or heritage sites around you.
              </p>
            </div>
            <input
              type="checkbox"
              checked={profile.consentLocation}
              onChange={(e) => onUpdateConsents({ consentLocation: e.target.checked })}
              className="w-4 h-4 rounded border-stone-300 text-teal-700 focus:ring-teal-600"
            />
          </label>

          <label className="py-3.5 flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <p className="text-sm font-medium text-stone-900 dark:text-slate-100">
                Photos &amp; Handwriting Permission
              </p>
              <p className="text-xs text-stone-500 dark:text-slate-400">
                Used when uploading a custom deity/guide artwork or handwritten diary page.
              </p>
            </div>
            <input
              type="checkbox"
              checked={profile.consentPhotos}
              onChange={(e) => onUpdateConsents({ consentPhotos: e.target.checked })}
              className="w-4 h-4 rounded border-stone-300 text-teal-700 focus:ring-teal-600"
            />
          </label>
        </div>
      </section>

      {/* Export & Delete Data */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="widget-3d-tile bg-gradient-to-br from-white via-sky-50/55 to-teal-50/45 dark:from-slate-900 dark:to-slate-900 border border-sky-200/80 dark:border-slate-700 rounded-2xl p-6 space-y-3">
          <h2 className="text-base font-semibold text-stone-900 dark:text-slate-100">
            Download Your Data
          </h2>
          <p className="text-xs text-stone-600 dark:text-slate-400">
            Export a readable JSON copy of your profile preferences, diary entries, tasks, custom guides, and chanting logs anytime.
          </p>
          <button
            type="button"
            onClick={onExportData}
            className="btn-3d inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl bg-gradient-to-r from-teal-600 to-cyan-600 text-white"
          >
            <Download className="w-4 h-4" />
            <span>Download My Data (JSON)</span>
          </button>
        </div>

        <div className="widget-3d-tile bg-gradient-to-br from-white via-rose-50/50 to-orange-50/40 dark:from-slate-900 dark:to-slate-900 border border-rose-200/80 dark:border-slate-700 rounded-2xl p-6 space-y-3">
          <h2 className="text-base font-semibold text-stone-900 dark:text-slate-100">
            Delete All Personal Records
          </h2>
          <p className="text-xs text-stone-600 dark:text-slate-400">
            Permanently erase your saved diary entries, custom guides, tasks, chanting logs, and profile records.
          </p>
          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="btn-3d inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl border border-red-300 dark:border-red-800 bg-white dark:bg-slate-800 text-red-700 dark:text-red-300"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete My Data</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={deleting}
                onClick={handleDelete}
                className="btn-3d px-4 py-2 text-xs font-semibold rounded-xl bg-gradient-to-r from-red-600 to-rose-600 text-white disabled:opacity-50"
              >
                {deleting ? 'Deleting...' : 'Confirm Permanent Delete'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="btn-3d px-3 py-2 text-xs font-semibold rounded-xl border border-stone-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-stone-700 dark:text-slate-300"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Safety & Content Moderation Report */}
      <section className="widget-3d bg-gradient-to-br from-white via-amber-50/40 to-teal-50/40 dark:from-slate-900 dark:to-slate-900 border border-amber-200/80 dark:border-slate-700 rounded-2xl p-6 space-y-3">
        <div className="flex items-center gap-2">
          <Flag className="w-4 h-4 text-teal-700 dark:text-teal-300" />
          <h2 className="text-base font-semibold text-stone-900 dark:text-slate-100">
            Safety &amp; Content Moderation Report
          </h2>
        </div>
        <p className="text-xs text-stone-600 dark:text-slate-400">
          {isSignedIn
            ? 'Flag any inaccurate verse, unsafe advice, or disrespectful content for scholar and moderator review.'
            : 'Sign in with Google to submit a tracked moderation report to reviewers.'}
        </p>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            maxLength={FIELD_LIMITS.REPORT_REASON}
            value={reportText}
            onChange={(e) => setReportText(e.target.value)}
            placeholder="Describe the issue clearly..."
            className="widget-3d-tile flex-1 px-3.5 py-2 text-sm rounded-xl border border-amber-200 dark:border-slate-700 bg-white/95 dark:bg-slate-800 text-stone-900 dark:text-slate-100"
          />
          <button
            type="button"
            disabled={!isSignedIn || reportText.trim().length < 3}
            onClick={async () => {
              await onSubmitReport(reportText.trim());
              setReportText('');
              setReportNotice('Thank you. Your safety report was submitted for review.');
            }}
            className="btn-3d px-4 py-2 text-xs font-semibold rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 text-white disabled:opacity-40 whitespace-nowrap"
          >
            Submit Report
          </button>
        </div>
        {reportNotice && (
          <p className="text-xs font-medium text-teal-700 dark:text-teal-300">{reportNotice}</p>
        )}
      </section>
    </div>
  );
}
