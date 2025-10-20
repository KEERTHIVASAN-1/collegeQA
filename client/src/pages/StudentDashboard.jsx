import React, { useEffect, useMemo, useState } from 'react';
import { api } from '../services/api';
import QuestionItem from '../components/QuestionItem.jsx';

export default function StudentDashboard() {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [tags, setTags] = useState('');
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState('unanswered');
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [limit] = useState(10);
  const [loading, setLoading] = useState(false);
  const [posting, setPosting] = useState(false);

  const hasMore = useMemo(() => page * limit < total, [page, limit, total]);

  const fetchQuestions = async (resetPage = false) => {
    setLoading(true);
    try {
      const res = await api.get('/questions', {
        params: { search, status: tab, page: resetPage ? 1 : page, limit },
      });
      setItems(res.data.items);
      setTotal(res.data.total);
      if (resetPage) setPage(1);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestions(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  useEffect(() => {
    const id = setTimeout(() => fetchQuestions(true), 300);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const onPost = async (e) => {
    e.preventDefault();
    setPosting(true);
    try {
      const payload = {
        title,
        body,
        tags: tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      };
      await api.post('/questions', payload);
      setTitle('');
      setBody('');
      setTags('');
      if (tab === 'unanswered') await fetchQuestions(true);
      else setTab('unanswered');
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to post question');
    } finally {
      setPosting(false);
    }
  };

  const onNext = () => setPage((p) => p + 1);
  const onPrev = () => setPage((p) => Math.max(1, p - 1));

  useEffect(() => {
    fetchQuestions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  return (
    <div className="space-y-6">
      <section className="bg-gray-900 p-4 rounded border border-gray-800">
        <h2 className="text-lg font-semibold mb-3">Ask a question</h2>
        <form onSubmit={onPost} className="grid gap-3">
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" className="px-3 py-2 bg-gray-800 rounded border border-gray-700" required />
          <textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder="Body" rows={4} className="px-3 py-2 bg-gray-800 rounded border border-gray-700" required />
          <input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="Tags (comma-separated)" className="px-3 py-2 bg-gray-800 rounded border border-gray-700" />
          <button disabled={posting} className="px-4 py-2 bg-blue-600 rounded hover:bg-blue-500 w-fit">{posting ? 'Posting...' : 'Post Question'}</button>
        </form>
      </section>

      <section className="bg-gray-900 p-4 rounded border border-gray-800">
        <div className="flex items-center justify-between">
          <div className="flex gap-2">
            <button onClick={() => setTab('unanswered')} className={`px-3 py-1 rounded ${tab === 'unanswered' ? 'bg-blue-600' : 'bg-gray-800 border border-gray-700'}`}>Unanswered</button>
            <button onClick={() => setTab('answered')} className={`px-3 py-1 rounded ${tab === 'answered' ? 'bg-blue-600' : 'bg-gray-800 border border-gray-700'}`}>Answered</button>
          </div>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..." className="px-3 py-2 bg-gray-800 rounded border border-gray-700 w-64" />
        </div>

        <div className="mt-4 grid gap-3">
          {loading ? (
            <p className="text-gray-400">Loading...</p>
          ) : items.length === 0 ? (
            <p className="text-gray-400">No questions found.</p>
          ) : (
            items.map((q) => <QuestionItem key={q._id} q={q} />)
          )}
        </div>

        <div className="flex items-center justify-between mt-4">
          <button onClick={onPrev} disabled={page === 1} className="px-3 py-1 bg-gray-800 rounded border border-gray-700">Prev</button>
          <span className="text-sm text-gray-400">Page {page}</span>
          <button onClick={onNext} disabled={!hasMore} className="px-3 py-1 bg-gray-800 rounded border border-gray-700">Next</button>
        </div>
      </section>
    </div>
  );
}
