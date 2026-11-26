import { useState, useEffect, useCallback } from 'react';
import api from '../../api/axios';
import Spinner from '../../components/common/Spinner';
import Modal from '../../components/common/Modal';
import { useToast } from '../../context/ToastContext';

const OPTION_LABELS = ['A', 'B', 'C', 'D', 'E', 'F'];

const STATUS_STYLES = {
  pending:  'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  approved: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  rejected: 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400',
};

const DIFF_COLORS = {
  easy:   'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  medium: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  hard:   'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400',
};

export default function QuestionRequests() {
  const toast = useToast();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [filter, setFilter]     = useState('pending');
  const [preview, setPreview]   = useState(null);   // request being reviewed
  const [adminNote, setAdminNote] = useState('');
  const [acting, setActing]     = useState(false);

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/question-requests', { params: { status: filter || undefined } });
      setRequests(data.requests || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load requests');
    } finally { setLoading(false); }
  }, [filter, toast]);

  useEffect(() => { fetchRequests(); }, [fetchRequests]);

  const openPreview = (r) => { setPreview(r); setAdminNote(''); };

  const handleAction = async (action) => {
    setActing(true);
    try {
      await api.put(`/admin/question-requests/${preview._id}/${action}`, { adminNote });
      toast.success(action === 'approve' ? 'Question approved and added to bank!' : 'Request rejected');
      setPreview(null);
      fetchRequests();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    } finally { setActing(false); }
  };

  const pending  = requests.filter((r) => r.status === 'pending').length;

  return (
    <div className="space-y-6 max-w-5xl animate-fade-in">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">Question Requests</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            Student-submitted questions awaiting review
            {pending > 0 && <span className="ml-2 px-2 py-0.5 rounded-full text-xs bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 font-semibold">{pending} pending</span>}
          </p>
        </div>

        {/* Filter pills */}
        <div className="flex gap-2 flex-wrap">
          {[['pending', 'Pending'], ['approved', 'Approved'], ['rejected', 'Rejected'], ['', 'All']].map(([val, label]) => (
            <button key={val} onClick={() => setFilter(val)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                filter === val
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/30'
                  : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 hover:border-gray-300'
              }`}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      {loading ? (
        <div className="py-24"><Spinner /></div>
      ) : requests.length === 0 ? (
        <div className="card py-20 text-center">
          <p className="text-gray-500 dark:text-gray-400">No {filter} requests found.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {requests.map((r) => (
            <div key={r._id} className="card px-5 py-4 hover:shadow-md transition-shadow">
              <div className="flex items-start gap-4">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 dark:text-gray-200 leading-snug line-clamp-2">
                    {r.question}
                  </p>
                  <div className="flex flex-wrap gap-3 mt-2 text-xs text-gray-400 dark:text-gray-500">
                    <span className="font-medium text-gray-600 dark:text-gray-300">👤 {r.submittedBy?.name}</span>
                    <span>{r.submittedBy?.email}</span>
                    {r.subject && <span>📚 {r.subject}</span>}
                    <span className={`px-2 py-0.5 rounded-full capitalize ${DIFF_COLORS[r.difficulty]}`}>{r.difficulty}</span>
                    <span>🗓 {new Date(r.createdAt).toLocaleDateString()}</span>
                  </div>
                  {r.adminNote && (
                    <p className="mt-1.5 text-xs italic text-gray-400 dark:text-gray-500">Note: {r.adminNote}</p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium capitalize ${STATUS_STYLES[r.status]}`}>
                    {r.status}
                  </span>
                  {r.status === 'pending' && (
                    <button onClick={() => openPreview(r)}
                      className="btn-primary text-xs px-3 py-1.5">
                      Review
                    </button>
                  )}
                  {r.status !== 'pending' && (
                    <button onClick={() => openPreview(r)}
                      className="btn-secondary text-xs px-3 py-1.5">
                      View
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Review Modal */}
      {preview && (
        <Modal title="Review Question Request" onClose={() => setPreview(null)}>
          <div className="space-y-4">
            {/* Submitter */}
            <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
              <span>Submitted by</span>
              <span className="font-semibold text-gray-800 dark:text-gray-200">{preview.submittedBy?.name}</span>
              <span className="text-gray-400">({preview.submittedBy?.email})</span>
            </div>

            {/* Question */}
            <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4">
              <p className="text-sm font-medium text-gray-800 dark:text-gray-200 mb-3">{preview.question}</p>
              <div className="space-y-1.5">
                {preview.options.map((opt, i) => (
                  <div key={i} className={`flex items-center gap-2 text-sm px-3 py-1.5 rounded-lg ${
                    i === preview.correctAnswer
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 font-semibold'
                      : 'text-gray-600 dark:text-gray-400'
                  }`}>
                    <span className="font-bold w-5 shrink-0">{OPTION_LABELS[i]}.</span>
                    <span>{opt}</span>
                    {i === preview.correctAnswer && <span className="ml-auto text-xs">✓ Correct</span>}
                  </div>
                ))}
              </div>
              {preview.explanation && (
                <p className="mt-3 text-xs text-gray-500 dark:text-gray-400 italic">
                  Explanation: {preview.explanation}
                </p>
              )}
            </div>

            {/* Meta */}
            <div className="flex flex-wrap gap-3 text-xs text-gray-500 dark:text-gray-400">
              {preview.subject   && <span>📚 {preview.subject}</span>}
              {preview.topic     && <span>🏷 {preview.topic}</span>}
              <span className={`px-2 py-0.5 rounded-full capitalize ${DIFF_COLORS[preview.difficulty]}`}>{preview.difficulty}</span>
              <span>⭐ {preview.marks} mark{preview.marks !== 1 ? 's' : ''}</span>
            </div>

            {/* Admin note */}
            {preview.status === 'pending' && (
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5">
                  Note to student (optional)
                </label>
                <input
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  placeholder="Reason for rejection or feedback..."
                  className="input w-full"
                />
              </div>
            )}

            {preview.status !== 'pending' ? (
              <div className={`text-sm px-3 py-2 rounded-xl ${STATUS_STYLES[preview.status]}`}>
                Status: <span className="font-semibold capitalize">{preview.status}</span>
                {preview.adminNote && ` — ${preview.adminNote}`}
              </div>
            ) : (
              <div className="flex justify-end gap-3 pt-2 border-t border-gray-100 dark:border-gray-800">
                <button onClick={() => setPreview(null)} className="btn-secondary" disabled={acting}>Cancel</button>
                <button onClick={() => handleAction('reject')} disabled={acting}
                  className="px-4 py-2 rounded-xl text-sm font-semibold bg-red-500 hover:bg-red-600 text-white transition disabled:opacity-60">
                  {acting ? '…' : 'Reject'}
                </button>
                <button onClick={() => handleAction('approve')} disabled={acting}
                  className="btn-primary disabled:opacity-60">
                  {acting ? '…' : 'Approve & Add to Bank'}
                </button>
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
