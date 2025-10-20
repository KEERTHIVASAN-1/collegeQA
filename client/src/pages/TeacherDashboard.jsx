import React, { useEffect, useMemo, useState } from 'react';
import { api } from '../services/api';
import QuestionItem from '../components/QuestionItem.jsx';

export default function TeacherDashboard() {
  const [search, setSearch] = useState('');
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [limit] = useState(10);
  const [loading, setLoading] = useState(false);
  const [answeringId, setAnsweringId] = useState(null);
  const [answerText, setAnswerText] = useState('');

  const hasMore = useMemo(() => page * limit < total, [page, limit, total]);

  const fetchQuestions = async (resetPage = false) => {
    setLoading(true);
    try {
      const res = await api.get('/questions', {
        params: { search, status: 'unanswered', page: resetPage ? 1 : page, limit },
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
  }, []);

  useEffect(() => {
    const id = setTimeout(() => fetchQuestions(true), 300);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  useEffect(() => {
    fetchQuestions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const openAnswer = (id) => {
    setAnsweringId(id);
    setAnswerText('');
  };

  const submitAnswer = async (e) => {
    e.preventDefault();
    if (!answeringId) return;
    try {
      await api.patch(`/questions/${answeringId}/answer`, { answerText });
      setAnsweringId(null);
      setAnswerText('');
      await fetchQuestions(true);
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to submit answer');
    }
  };

  const onNext = () => setPage((p) => p + 1);
  const onPrev = () => setPage((p) => Math.max(1, p - 1));

  return (
    <div className="space-y-6">
      <section className="bg-gray-900 p-4 rounded border border-gray-800">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Unanswered Questions</h2>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..." className="px-3 py-2 bg-gray-800 rounded border border-gray-700 w-64" />
        </div>

        <div className="mt-4 grid gap-3">
          {loading ? (
            <p className="text-gray-400">Loading...</p>
          ) : items.length === 0 ? (
            <p className="text-gray-400">No questions found.</p>
          ) : (
            items.map((q) => (
              <div key={q._id} className="space-y-3">
                <QuestionItem q={q} />
                {!q.answered && (
                  <div className="bg-gray-900 rounded border border-gray-800 p-3">
                    {answeringId === q._id ? (
                      <form onSubmit={submitAnswer} className="grid gap-2">
                        <textarea value={answerText} onChange={(e) => setAnswerText(e.target.value)} rows={3} placeholder="Type your answer..." className="px-3 py-2 bg-gray-800 rounded border border-gray-700" required />
                        <div className="flex gap-2">
                          <button className="px-3 py-1 bg-green-600 rounded hover:bg-green-500">Submit Answer</button>
                          <button type="button" onClick={() => setAnsweringId(null)} className="px-3 py-1 bg-gray-700 rounded">Cancel</button>
                        </div>
                      </form>
                    ) : (
                      <button onClick={() => openAnswer(q._id)} className="px-3 py-1 bg-blue-600 rounded hover:bg-blue-500">Answer</button>
                    )}
                  </div>
                )}
              </div>
            ))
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
