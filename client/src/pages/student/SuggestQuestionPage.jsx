import { useState, useEffect } from 'react';
import api from '../../api/axios';
import Navbar from '../../components/layout/Navbar';
import { useDarkMode } from '../../context/DarkModeContext';

const OPTION_LABELS = ['A', 'B', 'C', 'D', 'E', 'F'];
const EMPTY_FORM = {
  question: '', options: ['', '', '', ''], correctAnswer: 0,
  explanation: '', marks: 1, subject: '', topic: '', difficulty: 'medium',
};

const STATUS_STYLES = {
  pending:  'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  approved: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  rejected: 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400',
};

export default function SuggestQuestionPage() {
  const { dark } = useDarkMode();
  const [form, setForm]         = useState(EMPTY_FORM);
  const [saving, setSaving]     = useState(false);
  const [error, setError]       = useState('');
  const [success, setSuccess]   = useState('');
  const [requests, setRequests] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [tab, setTab]           = useState('submit');

  const page  = dark ? 'bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900' : 'bg-gray-100';
  const card  = dark ? 'bg-white/10 backdrop-blur-xl border border-white/15' : 'bg-white border border-gray-100 shadow-sm';
  const title = dark ? 'text-white' : 'text-gray-900';
  const sub   = dark ? 'text-indigo-300/70' : 'text-gray-500';
  const tabBar = dark ? 'bg-white/10 border border-white/10' : 'bg-gray-100 border border-gray-200';
  const tabInactive = dark ? 'text-indigo-300/70 hover:text-indigo-200' : 'text-gray-500 hover:text-gray-700';
  const inputCls = dark
    ? 'w-full bg-white/10 border border-white/20 text-white placeholder-white/30 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-indigo-400'
    : 'w-full bg-white border border-gray-200 text-gray-800 placeholder-gray-400 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-indigo-400';
  const labelCls = `block text-xs font-semibold uppercase tracking-wide mb-1.5 ${dark ? 'text-indigo-300/70' : 'text-gray-500'}`;

  const fetchRequests = async () => {
    setLoadingList(true);
    try {
      const { data } = await api.get('/student/question-requests');
      setRequests(data.requests || []);
    } catch { /* ignore */ }
    finally { setLoadingList(false); }
  };

  useEffect(() => { fetchRequests(); }, []);

  const handleField = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleOption = (i, value) =>
    setForm((f) => { const opts = [...f.options]; opts[i] = value; return { ...f, options: opts }; });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess(''); setSaving(true);
    try {
      await api.post('/student/question-requests', {
        ...form,
        correctAnswer: Number(form.correctAnswer),
        marks: Number(form.marks),
      });
      setSuccess('Question submitted! It will appear in the bank after admin approval.');
      setForm(EMPTY_FORM);
      fetchRequests();
      setTab('history');
    } catch (err) {
      setError(err.response?.data?.message || 'Submission failed');
    } finally { setSaving(false); }
  };

  return (
    <div className={`min-h-screen transition-colors ${page}`}>
      {dark && <>
        <div className="fixed top-1/4 left-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="fixed bottom-1/4 right-1/4 w-80 h-80 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />
      </>}

      <Navbar />

      <div className="max-w-2xl mx-auto px-4 py-8 relative">
        <div className="mb-6">
          <h1 className={`text-2xl font-bold ${title}`}>Suggest a Question</h1>
          <p className={`text-sm mt-1 ${sub}`}>Submit questions for admin review — approved ones go to the question bank</p>
        </div>

        {/* Tabs */}
        <div className={`flex gap-1 rounded-xl p-1 mb-6 w-fit ${tabBar}`}>
          {[['submit', 'Submit Question'], ['history', `My Submissions${requests.length ? ` (${requests.length})` : ''}`]].map(([key, label]) => (
            <button key={key} onClick={() => setTab(key)}
              className={`px-4 py-1.5 text-sm rounded-lg font-medium transition cursor-pointer ${
                tab === key ? 'bg-indigo-600 text-white shadow-sm' : tabInactive
              }`}>
              {label}
            </button>
          ))}
        </div>

        {tab === 'submit' ? (
          <div className={`${card} rounded-2xl p-6`}>
            {error && (
              <div className="mb-4 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 px-3 py-2.5 rounded-xl">
                {error}
              </div>
            )}
            {success && (
              <div className="mb-4 text-sm text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 px-3 py-2.5 rounded-xl">
                {success}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className={labelCls}>Question *</label>
                <textarea name="question" value={form.question} onChange={handleField} required rows={3}
                  placeholder="Enter the question text..." className={`${inputCls} resize-none`} />
              </div>

              <div>
                <label className={labelCls}>Options * <span className={`normal-case font-normal ${sub}`}>(click letter to mark correct)</span></label>
                <div className="space-y-2">
                  {form.options.map((opt, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <button type="button" onClick={() => setForm((f) => ({ ...f, correctAnswer: i }))}
                        className={`w-8 h-8 rounded-full text-sm font-bold shrink-0 transition border-2 ${
                          form.correctAnswer === i
                            ? 'bg-emerald-500 border-emerald-500 text-white'
                            : 'border-gray-300 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:border-emerald-400'
                        }`}>
                        {OPTION_LABELS[i]}
                      </button>
                      <input value={opt} onChange={(e) => handleOption(i, e.target.value)} required
                        placeholder={`Option ${OPTION_LABELS[i]}`} className={inputCls} />
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className={labelCls}>Explanation</label>
                <textarea name="explanation" value={form.explanation} onChange={handleField} rows={2}
                  placeholder="Optional explanation for the correct answer..." className={`${inputCls} resize-none`} />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Subject</label>
                  <input name="subject" value={form.subject} onChange={handleField}
                    placeholder="e.g. Mathematics" className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Topic</label>
                  <input name="topic" value={form.topic} onChange={handleField}
                    placeholder="e.g. Algebra" className={inputCls} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Difficulty</label>
                  <select name="difficulty" value={form.difficulty} onChange={handleField} className={inputCls}>
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Marks</label>
                  <input name="marks" type="number" min="0" step="0.5" value={form.marks}
                    onChange={handleField} className={inputCls} />
                </div>
              </div>

              <div className="pt-2">
                <button type="submit" disabled={saving}
                  className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-60 text-white py-2.5 rounded-xl font-semibold text-sm transition cursor-pointer">
                  {saving ? 'Submitting…' : 'Submit for Review'}
                </button>
              </div>
            </form>
          </div>

        ) : (
          loadingList ? (
            <div className={`${card} rounded-2xl p-8 text-center ${sub}`}>Loading…</div>
          ) : requests.length === 0 ? (
            <div className={`${card} rounded-2xl p-8 text-center`}>
              <p className={sub}>No submissions yet.</p>
              <button onClick={() => setTab('submit')}
                className="mt-3 text-sm text-indigo-500 hover:underline cursor-pointer">
                Submit your first question →
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {requests.map((r) => (
                <div key={r._id} className={`${card} rounded-2xl px-5 py-4`}>
                  <div className="flex items-start justify-between gap-3">
                    <p className={`text-sm font-medium leading-snug flex-1 ${title}`}>{r.question}</p>
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium capitalize shrink-0 ${STATUS_STYLES[r.status]}`}>
                      {r.status}
                    </span>
                  </div>
                  <div className={`flex flex-wrap gap-3 mt-2 text-xs ${sub}`}>
                    {r.subject && <span>📚 {r.subject}</span>}
                    {r.topic   && <span>🏷 {r.topic}</span>}
                    <span className="capitalize">🎯 {r.difficulty}</span>
                    <span>🗓 {new Date(r.createdAt).toLocaleDateString()}</span>
                  </div>
                  {r.adminNote && (
                    <p className={`mt-2 text-xs italic ${r.status === 'rejected' ? 'text-red-500 dark:text-red-400' : sub}`}>
                      Admin note: {r.adminNote}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )
        )}
      </div>
    </div>
  );
}
