import React from 'react';

export default function QuestionItem({ q }) {
  return (
    <div className="p-4 bg-gray-900 rounded border border-gray-800">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">{q.title}</h3>
        <span className={`text-xs px-2 py-0.5 rounded ${q.answered ? 'bg-green-700' : 'bg-yellow-700'}`}>
          {q.answered ? 'Answered' : 'Unanswered'}
        </span>
      </div>
      <p className="mt-2 text-gray-300">{q.body}</p>
      {q.tags?.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-2">
          {q.tags.map((t, i) => (
            <span key={i} className="text-xs bg-gray-800 border border-gray-700 px-2 py-0.5 rounded">#{t}</span>
          ))}
        </div>
      )}
      <p className="mt-2 text-xs text-gray-400">
        Asked by {q.askedBy?.name || 'Unknown'} on {new Date(q.createdAt).toLocaleString()}
      </p>
      {q.answered && q.answerText && (
        <div className="mt-3 p-3 bg-gray-800 rounded border border-gray-700">
          <p className="text-sm text-gray-200 whitespace-pre-wrap">{q.answerText}</p>
          <p className="text-xs text-gray-400 mt-1">Answered by {q.answeredBy?.name || 'Teacher'} on {new Date(q.answeredAt).toLocaleString()}</p>
        </div>
      )}
    </div>
  );
}
