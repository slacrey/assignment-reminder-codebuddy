import { Router, Request, Response } from 'express';
import { getDatabase } from '../models/database';

const router = Router();

// GET /api/assignments?child_id=1 - 获取作业列表
router.get('/', (req: Request, res: Response) => {
  const db = getDatabase();
  const { child_id } = req.query;
  let assignments;
  if (child_id) {
    assignments = db.prepare(
      'SELECT a.*, c.name as child_name FROM assignments a JOIN children c ON a.child_id = c.id WHERE a.child_id = ? ORDER BY a.created_at DESC'
    ).all(child_id);
  } else {
    assignments = db.prepare(
      'SELECT a.*, c.name as child_name FROM assignments a JOIN children c ON a.child_id = c.id ORDER BY a.created_at DESC'
    ).all();
  }
  res.json(assignments);
});

// POST /api/assignments - 创建作业
router.post('/', (req: Request, res: Response) => {
  const { child_id, title, description } = req.body;
  if (!child_id || !title || !title.trim()) {
    return res.status(400).json({ error: '孩子ID和作业标题不能为空' });
  }
  const db = getDatabase();
  const child = db.prepare('SELECT id FROM children WHERE id = ?').get(child_id);
  if (!child) {
    return res.status(404).json({ error: '孩子不存在' });
  }
  const result = db.prepare(
    'INSERT INTO assignments (child_id, title, description) VALUES (?, ?, ?)'
  ).run(child_id, title.trim(), description || '');
  const assignment = db.prepare(
    'SELECT a.*, c.name as child_name FROM assignments a JOIN children c ON a.child_id = c.id WHERE a.id = ?'
  ).get(result.lastInsertRowid);
  res.status(201).json(assignment);
});

// PATCH /api/assignments/:id/complete - 完成作业
router.patch('/:id/complete', (req: Request, res: Response) => {
  const db = getDatabase();
  const existing = db.prepare('SELECT * FROM assignments WHERE id = ?').get(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: '作业不存在' });
  }
  db.prepare(
    "UPDATE assignments SET status = 'completed', completed_at = datetime('now', 'localtime') WHERE id = ?"
  ).run(req.params.id);
  const updated = db.prepare(
    'SELECT a.*, c.name as child_name FROM assignments a JOIN children c ON a.child_id = c.id WHERE a.id = ?'
  ).get(req.params.id);
  res.json(updated);
});

// PATCH /api/assignments/:id/reopen - 重新打开作业
router.patch('/:id/reopen', (req: Request, res: Response) => {
  const db = getDatabase();
  const existing = db.prepare('SELECT * FROM assignments WHERE id = ?').get(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: '作业不存在' });
  }
  db.prepare(
    "UPDATE assignments SET status = 'pending', completed_at = NULL WHERE id = ?"
  ).run(req.params.id);
  const updated = db.prepare(
    'SELECT a.*, c.name as child_name FROM assignments a JOIN children c ON a.child_id = c.id WHERE a.id = ?'
  ).get(req.params.id);
  res.json(updated);
});

// DELETE /api/assignments/:id - 删除作业
router.delete('/:id', (req: Request, res: Response) => {
  const db = getDatabase();
  const existing = db.prepare('SELECT * FROM assignments WHERE id = ?').get(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: '作业不存在' });
  }
  db.prepare('DELETE FROM assignments WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

export default router;
