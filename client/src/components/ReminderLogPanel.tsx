import type { ReminderLog } from '../types';
import './ReminderLogPanel.css';

interface Props {
  logs: ReminderLog[];
}

export default function ReminderLogPanel({ logs }: Props) {
  return (
    <div className="log-panel card">
      <div className="card-header">
        <h2>📋 提醒记录</h2>
      </div>

      {logs.length === 0 ? (
        <p className="empty-text">暂无提醒记录</p>
      ) : (
        <div className="log-items">
          {logs.slice(0, 20).map(log => (
            <div key={log.id} className="log-item">
              <div className="log-header">
                <span className="log-channel">
                  {log.channel === 'email' ? '📧' : '💬'} {log.channel}
                </span>
                <span className="log-time">{log.sent_at}</span>
              </div>
              <span className="log-content">{log.content}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
