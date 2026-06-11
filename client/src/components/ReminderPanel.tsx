import { useState } from 'react';
import type { ReminderConfig } from '../types';
import { triggerReminder } from '../api';
import './ReminderPanel.css';

interface Props {
  configs: ReminderConfig[];
  childId: number | null;
  onAdd: (data: Partial<ReminderConfig>) => Promise<void>;
  onUpdate: (id: number, data: Partial<ReminderConfig>) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
  onRefresh: () => void;
}

export default function ReminderPanel({ configs, childId, onAdd, onUpdate, onDelete, onRefresh }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [startTime, setStartTime] = useState('19:00');
  const [endTime, setEndTime] = useState('21:00');
  const [intervalMinutes, setIntervalMinutes] = useState(30);
  const [triggering, setTriggering] = useState<number | null>(null);

  const handleSubmit = async () => {
    if (!childId) return;
    await onAdd({ child_id: childId, start_time: startTime, end_time: endTime, interval_minutes: intervalMinutes });
    setShowForm(false);
  };

  const toggleEnabled = async (config: ReminderConfig) => {
    await onUpdate(config.id, { enabled: config.enabled ? 0 : 1 });
  };

  const handleTrigger = async (configId: number) => {
    setTriggering(configId);
    try {
      const result = await triggerReminder(configId);
      alert(result.message);
      onRefresh();
    } catch {
      alert('发送失败，请检查后端是否运行');
    } finally {
      setTriggering(null);
    }
  };

  return (
    <div className="reminder-panel card">
      <div className="card-header">
        <h2>⏰ 提醒设置</h2>
        <button
          className="btn-primary btn-sm"
          onClick={() => setShowForm(true)}
          disabled={!childId}
        >
          + 添加提醒
        </button>
      </div>

      {showForm && (
        <div className="reminder-form">
          <div className="form-row">
            <label>开始时间</label>
            <input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} />
          </div>
          <div className="form-row">
            <label>结束时间</label>
            <input type="time" value={endTime} onChange={e => setEndTime(e.target.value)} />
          </div>
          <div className="form-row">
            <label>提醒间隔(分钟)</label>
            <select value={intervalMinutes} onChange={e => setIntervalMinutes(Number(e.target.value))}>
              <option value={10}>10 分钟</option>
              <option value={15}>15 分钟</option>
              <option value={20}>20 分钟</option>
              <option value={30}>30 分钟</option>
              <option value={45}>45 分钟</option>
              <option value={60}>60 分钟</option>
            </select>
          </div>
          <div className="form-actions">
            <button className="btn-primary btn-sm" onClick={handleSubmit}>添加</button>
            <button className="btn-secondary btn-sm" onClick={() => setShowForm(false)}>取消</button>
          </div>
        </div>
      )}

      {!childId ? (
        <p className="empty-text">请先选择孩子</p>
      ) : configs.length === 0 ? (
        <p className="empty-text">还没有设置提醒规则</p>
      ) : (
        configs.map(config => (
          <div key={config.id} className={`reminder-item ${config.enabled ? '' : 'disabled'}`}>
            <div className="reminder-info">
              <span className="reminder-time">
                {config.start_time} - {config.end_time}
              </span>
              <span className="reminder-interval">每 {config.interval_minutes} 分钟</span>
              {config.last_sent_at && (
                <span className="reminder-last">上次: {config.last_sent_at}</span>
              )}
            </div>
            <div className="reminder-actions">
              <button
                className="btn-test btn-sm"
                onClick={() => handleTrigger(config.id)}
                disabled={triggering === config.id}
              >
                {triggering === config.id ? '发送中...' : '📤 测试'}
              </button>
              <button
                className={`btn-toggle ${config.enabled ? 'active' : ''}`}
                onClick={() => toggleEnabled(config)}
              >
                {config.enabled ? 'ON' : 'OFF'}
              </button>
              <button className="btn-icon" onClick={() => onDelete(config.id)} title="删除">
                🗑️
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
