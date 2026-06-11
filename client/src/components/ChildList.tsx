import { useState } from 'react';
import type { Child } from '../types';
import './ChildList.css';

interface Props {
  children: Child[];
  selectedId: number | null;
  onSelect: (id: number) => void;
  onAdd: (data: Partial<Child>) => Promise<void>;
  onUpdate: (id: number, data: Partial<Child>) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}

export default function ChildList({ children, selectedId, onSelect, onAdd, onUpdate, onDelete }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState('');
  const [qqNumber, setQqNumber] = useState('');
  const [email, setEmail] = useState('');

  const resetForm = () => {
    setName('');
    setQqNumber('');
    setEmail('');
    setShowForm(false);
    setEditingId(null);
  };

  const handleSubmit = async () => {
    if (!name.trim()) return;
    if (editingId) {
      await onUpdate(editingId, { name: name.trim(), qq_number: qqNumber, email });
    } else {
      await onAdd({ name: name.trim(), qq_number: qqNumber, email });
    }
    resetForm();
  };

  const startEdit = (child: Child) => {
    setEditingId(child.id);
    setName(child.name);
    setQqNumber(child.qq_number);
    setEmail(child.email);
    setShowForm(true);
  };

  return (
    <div className="child-list card">
      <div className="card-header">
        <h2>👶 我的孩子</h2>
        <button className="btn-primary btn-sm" onClick={() => { resetForm(); setShowForm(true); }}>
          + 添加
        </button>
      </div>

      {showForm && (
        <div className="child-form">
          <input
            placeholder="孩子姓名 *"
            value={name}
            onChange={e => setName(e.target.value)}
            autoFocus
          />
          <input
            placeholder="QQ号（预留）"
            value={qqNumber}
            onChange={e => setQqNumber(e.target.value)}
          />
          <input
            placeholder="邮箱地址"
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
          />
          <div className="form-actions">
            <button className="btn-primary btn-sm" onClick={handleSubmit}>
              {editingId ? '保存' : '添加'}
            </button>
            <button className="btn-secondary btn-sm" onClick={resetForm}>取消</button>
          </div>
        </div>
      )}

      <div className="child-items">
        {children.length === 0 ? (
          <p className="empty-text">还没有添加孩子</p>
        ) : (
          children.map(child => (
            <div
              key={child.id}
              className={`child-item ${child.id === selectedId ? 'active' : ''}`}
              onClick={() => onSelect(child.id)}
            >
              <div className="child-info">
                <span className="child-name">{child.name}</span>
                {child.email && <span className="child-email">{child.email}</span>}
              </div>
              <div className="child-actions">
                <button
                  className="btn-icon"
                  onClick={e => { e.stopPropagation(); startEdit(child); }}
                  title="编辑"
                >
                  ✏️
                </button>
                <button
                  className="btn-icon"
                  onClick={e => { e.stopPropagation(); onDelete(child.id); }}
                  title="删除"
                >
                  🗑️
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
