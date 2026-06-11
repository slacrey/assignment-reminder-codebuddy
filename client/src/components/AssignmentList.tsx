import { useState } from 'react';
import type { Assignment } from '../types';
import './AssignmentList.css';

interface Props {
  assignments: Assignment[];
  childName?: string;
  childId: number | null;
  onAdd: (data: Partial<Assignment>) => Promise<void>;
  onComplete: (id: number) => Promise<void>;
  onReopen: (id: number) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}

export default function AssignmentList({ assignments, childName, childId, onAdd, onComplete, onReopen, onDelete }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const pending = assignments.filter(a => a.status === 'pending');
  const completed = assignments.filter(a => a.status === 'completed');

  const handleSubmit = async () => {
    if (!title.trim() || !childId) return;
    await onAdd({ child_id: childId, title: title.trim(), description });
    setTitle('');
    setDescription('');
    setShowForm(false);
  };

  return (
    <div className="assignment-list card">
      <div className="card-header">
        <h2>📝 {childName ? `${childName}的作业` : '作业列表'}</h2>
        <button
          className="btn-primary btn-sm"
          onClick={() => setShowForm(true)}
          disabled={!childId}
        >
          + 添加作业
        </button>
      </div>

      {showForm && (
        <div className="assignment-form">
          <input
            placeholder="作业标题 *"
            value={title}
            onChange={e => setTitle(e.target.value)}
            autoFocus
          />
          <textarea
            placeholder="作业描述（可选）"
            value={description}
            onChange={e => setDescription(e.target.value)}
            rows={2}
          />
          <div className="form-actions">
            <button className="btn-primary btn-sm" onClick={handleSubmit}>添加</button>
            <button className="btn-secondary btn-sm" onClick={() => setShowForm(false)}>取消</button>
          </div>
        </div>
      )}

      {!childId ? (
        <p className="empty-text">请先选择或添加一个孩子</p>
      ) : (
        <>
          <div className="section">
            <h3 className="section-title">⏳ 待完成 ({pending.length})</h3>
            {pending.length === 0 ? (
              <p className="empty-text">暂无待完成作业 🎉</p>
            ) : (
              pending.map(a => (
                <div key={a.id} className="assignment-item pending">
                  <div className="assignment-info">
                    <span className="assignment-title">{a.title}</span>
                    {a.description && <span className="assignment-desc">{a.description}</span>}
                    <span className="assignment-time">{a.created_at}</span>
                  </div>
                  <div className="assignment-actions">
                    <button className="btn-success btn-sm" onClick={() => onComplete(a.id)}>
                      ✅ 完成
                    </button>
                    <button className="btn-icon" onClick={() => onDelete(a.id)} title="删除">
                      🗑️
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {completed.length > 0 && (
            <div className="section">
              <h3 className="section-title">✅ 已完成 ({completed.length})</h3>
              {completed.map(a => (
                <div key={a.id} className="assignment-item completed">
                  <div className="assignment-info">
                    <span className="assignment-title">{a.title}</span>
                    {a.description && <span className="assignment-desc">{a.description}</span>}
                    <span className="assignment-time">完成于 {a.completed_at}</span>
                  </div>
                  <div className="assignment-actions">
                    <button className="btn-warning btn-sm" onClick={() => onReopen(a.id)}>
                      🔄 重开
                    </button>
                    <button className="btn-icon" onClick={() => onDelete(a.id)} title="删除">
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
