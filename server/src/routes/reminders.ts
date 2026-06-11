import { Router, Request, Response } from 'express';
import { getDatabase } from '../models/database';
import { getNotifiers } from '../notifiers';

const router = Router();

// GET /api/reminders/configs?child_id=1 - 获取提醒配置
router.get('/configs', (req: Request, res: Response) => {
  const db = getDatabase();
  const { child_id } = req.query;
  let configs;
  if (child_id) {
    configs = db.prepare(
      'SELECT rc.*, c.name as child_name FROM reminder_configs rc JOIN children c ON rc.child_id = c.id WHERE rc.child_id = ? ORDER BY rc.id'
    ).all(child_id);
  } else {
    configs = db.prepare(
      'SELECT rc.*, c.name as child_name FROM reminder_configs rc JOIN children c ON rc.child_id = c.id ORDER BY rc.id'
    ).all();
  }
  res.json(configs);
});

// POST /api/reminders/configs - 创建提醒配置
router.post('/configs', (req: Request, res: Response) => {
  const { child_id, start_time, end_time, interval_minutes } = req.body;
  if (!child_id || !start_time || !end_time || !interval_minutes) {
    return res.status(400).json({ error: '缺少必填参数' });
  }
  const db = getDatabase();
  const result = db.prepare(
    'INSERT INTO reminder_configs (child_id, start_time, end_time, interval_minutes) VALUES (?, ?, ?, ?)'
  ).run(child_id, start_time, end_time, interval_minutes);
  const config = db.prepare(
    'SELECT rc.*, c.name as child_name FROM reminder_configs rc JOIN children c ON rc.child_id = c.id WHERE rc.id = ?'
  ).get(result.lastInsertRowid);
  res.status(201).json(config);
});

// PUT /api/reminders/configs/:id - 更新提醒配置
router.put('/configs/:id', (req: Request, res: Response) => {
  const { start_time, end_time, interval_minutes, enabled } = req.body;
  const db = getDatabase();
  const existing = db.prepare('SELECT * FROM reminder_configs WHERE id = ?').get(req.params.id) as any;
  if (!existing) {
    return res.status(404).json({ error: '提醒配置不存在' });
  }
  db.prepare(
    'UPDATE reminder_configs SET start_time = ?, end_time = ?, interval_minutes = ?, enabled = ? WHERE id = ?'
  ).run(
    start_time ?? existing.start_time,
    end_time ?? existing.end_time,
    interval_minutes ?? existing.interval_minutes,
    enabled !== undefined ? (enabled ? 1 : 0) : existing.enabled,
    req.params.id
  );
  const updated = db.prepare(
    'SELECT rc.*, c.name as child_name FROM reminder_configs rc JOIN children c ON rc.child_id = c.id WHERE rc.id = ?'
  ).get(req.params.id);
  res.json(updated);
});

// DELETE /api/reminders/configs/:id - 删除提醒配置
router.delete('/configs/:id', (req: Request, res: Response) => {
  const db = getDatabase();
  db.prepare('DELETE FROM reminder_configs WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// GET /api/reminders/logs?child_id=1 - 获取提醒日志
router.get('/logs', (req: Request, res: Response) => {
  const db = getDatabase();
  const { child_id, limit } = req.query;
  let logs;
  if (child_id) {
    logs = db.prepare(
      'SELECT rl.*, c.name as child_name FROM reminder_logs rl JOIN children c ON rl.child_id = c.id WHERE rl.child_id = ? ORDER BY rl.sent_at DESC LIMIT ?'
    ).all(child_id, Number(limit) || 50);
  } else {
    logs = db.prepare(
      'SELECT rl.*, c.name as child_name FROM reminder_logs rl JOIN children c ON rl.child_id = c.id ORDER BY rl.sent_at DESC LIMIT ?'
    ).all(Number(limit) || 50);
  }
  res.json(logs);
});

// POST /api/reminders/trigger/:config_id - 手动触发一次提醒（测试用）
router.post('/trigger/:config_id', (req: Request, res: Response) => {
  const db = getDatabase();
  const config = db.prepare(
    'SELECT rc.*, c.name as child_name, c.email FROM reminder_configs rc JOIN children c ON rc.child_id = c.id WHERE rc.id = ?'
  ).get(req.params.config_id) as any;

  if (!config) {
    return res.status(404).json({ error: '提醒配置不存在' });
  }

  // 获取该孩子所有未完成作业
  const pendingAssignments = db.prepare(
    "SELECT * FROM assignments WHERE child_id = ? AND status = 'pending'"
  ).all(config.child_id) as any[];

  if (pendingAssignments.length === 0) {
    return res.json({ success: false, message: '没有待完成作业，无需提醒' });
  }

  // 构建提醒内容
  const assignmentList = pendingAssignments
    .map((a: any, i: number) => `${i + 1}. ${a.title}${a.description ? ' - ' + a.description : ''}`)
    .join('\n');

  const subject = `【作业提醒】${config.child_name}，你有 ${pendingAssignments.length} 项作业待完成`;
  const body = `${config.child_name}，该写作业啦！以下是你的待完成作业：\n\n${assignmentList}\n\n---\n来自作业提醒小助手（手动触发）`;

  // 发送通知
  const notifiers = getNotifiers();
  const results: string[] = [];
  Promise.all(
    notifiers.map(async (notifier) => {
      const success = await notifier.send({ to: config.email, subject, body });
      if (success) {
        db.prepare(
          'INSERT INTO reminder_logs (child_id, content, channel) VALUES (?, ?, ?)'
        ).run(config.child_id, subject, notifier.channel);
        db.prepare(
          "UPDATE reminder_configs SET last_sent_at = datetime('now', 'localtime') WHERE id = ?"
        ).run(config.id);
        results.push(notifier.channel);
      }
    })
  ).then(() => {
    res.json({ success: true, message: `已通过 ${results.join(', ')} 发送提醒`, channels: results });
  });
});

export default router;
