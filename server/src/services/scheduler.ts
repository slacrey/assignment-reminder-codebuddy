import { getDatabase } from '../models/database';
import { getNotifiers } from '../notifiers';

let lastCheckMinute = -1;

export function startScheduler(): void {
  console.log('[Scheduler] Reminder scheduler started (checking every minute)');

  // 启动时立即执行一次
  checkAndSendReminders();

  // 每秒检查一次，当分钟数变化时触发
  setInterval(() => {
    const currentMinute = new Date().getMinutes();
    if (currentMinute !== lastCheckMinute) {
      lastCheckMinute = currentMinute;
      checkAndSendReminders();
    }
  }, 1000);
}

function checkAndSendReminders(): void {
  const db = getDatabase();
  const now = new Date();
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  // 获取所有启用的提醒配置
  const configs = db.prepare(
    'SELECT rc.*, c.name as child_name, c.email FROM reminder_configs rc JOIN children c ON rc.child_id = c.id WHERE rc.enabled = 1'
  ).all() as any[];

  if (configs.length === 0) {
    // 没有启用的配置，静默跳过
    return;
  }

  console.log(`[Scheduler] ${currentTime} - checking ${configs.length} enabled config(s)...`);

  let sentCount = 0;
  for (const config of configs) {
    // 检查是否在时间段内
    if (currentTime < config.start_time || currentTime > config.end_time) {
      console.log(`  [Scheduler] config #${config.id} (${config.child_name}): outside time window (${config.start_time}-${config.end_time}), skip`);
      continue;
    }

    // 检查间隔是否到达
    if (config.last_sent_at) {
      const lastSent = new Date(config.last_sent_at);
      const minutesSinceLastSent = (now.getTime() - lastSent.getTime()) / 60000;
      if (minutesSinceLastSent < config.interval_minutes) {
        const remainingMin = Math.ceil(config.interval_minutes - minutesSinceLastSent);
        console.log(`  [Scheduler] config #${config.id} (${config.child_name}): interval not reached (${remainingMin}min remaining), skip`);
        continue;
      }
    }

    // 获取该孩子所有未完成作业
    const pendingAssignments = db.prepare(
      "SELECT * FROM assignments WHERE child_id = ? AND status = 'pending'"
    ).all(config.child_id) as any[];

    if (pendingAssignments.length === 0) {
      console.log(`  [Scheduler] config #${config.id} (${config.child_name}): no pending assignments, skip`);
      continue;
    }

    // 构建提醒内容
    const assignmentList = pendingAssignments
      .map((a: any, i: number) => `${i + 1}. ${a.title}${a.description ? ' - ' + a.description : ''}`)
      .join('\n');

    const nextReminderTime = new Date(now.getTime() + config.interval_minutes * 60000);
    const nextTimeStr = `${String(nextReminderTime.getHours()).padStart(2, '0')}:${String(nextReminderTime.getMinutes()).padStart(2, '0')}`;

    const subject = `【作业提醒】${config.child_name}，你有 ${pendingAssignments.length} 项作业待完成`;
    const body = `${config.child_name}，该写作业啦！以下是你的待完成作业：\n\n${assignmentList}\n\n⏰ 下次提醒时间：${nextTimeStr}\n\n---\n来自作业提醒小助手`;

    // 发送通知
    const notifiers = getNotifiers();
    for (const notifier of notifiers) {
      notifier.send({
        to: config.email,
        subject,
        body,
      }).then(success => {
        if (success) {
          // 记录日志
          db.prepare(
            'INSERT INTO reminder_logs (child_id, content, channel) VALUES (?, ?, ?)'
          ).run(config.child_id, subject, notifier.channel);

          // 更新最后发送时间
          db.prepare(
            "UPDATE reminder_configs SET last_sent_at = datetime('now', 'localtime') WHERE id = ?"
          ).run(config.id);

          sentCount++;
        }
      });
    }
  }

  if (sentCount > 0) {
    console.log(`[Scheduler] ${currentTime} - sent ${sentCount} reminder(s)`);
  }
}
