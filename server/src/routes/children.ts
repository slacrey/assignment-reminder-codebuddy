import { Router, Request, Response } from 'express';
import { getDatabase } from '../models/database';

const router = Router();

// GET /api/children - 获取所有孩子
router.get('/', (_req: Request, res: Response) => {
  const db = getDatabase();
  const children = db.prepare('SELECT * FROM children ORDER BY created_at DESC').all();
  res.json(children);
});

// GET /api/children/:id - 获取单个孩子
router.get('/:id', (req: Request, res: Response) => {
  const db = getDatabase();
  const child = db.prepare('SELECT * FROM children WHERE id = ?').get(req.params.id);
  if (!child) {
    return res.status(404).json({ error: '孩子不存在' });
  }
  res.json(child);
});

// POST /api/children - 添加孩子
router.post('/', (req: Request, res: Response) => {
  const { name, qq_number, email } = req.body;
  if (!name || !name.trim()) {
    return res.status(400).json({ error: '孩子姓名不能为空' });
  }
  const db = getDatabase();
  const result = db.prepare(
    'INSERT INTO children (name, qq_number, email) VALUES (?, ?, ?)'
  ).run(name.trim(), qq_number || '', email || '');
  const child = db.prepare('SELECT * FROM children WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(child);
});

// PUT /api/children/:id - 更新孩子信息
router.put('/:id', (req: Request, res: Response) => {
  const { name, qq_number, email } = req.body;
  const db = getDatabase();
  const existing = db.prepare('SELECT * FROM children WHERE id = ?').get(req.params.id) as any;
  if (!existing) {
    return res.status(404).json({ error: '孩子不存在' });
  }
  db.prepare(
    'UPDATE children SET name = ?, qq_number = ?, email = ? WHERE id = ?'
  ).run(name || existing.name, qq_number ?? existing.qq_number, email ?? existing.email, req.params.id);
  const updated = db.prepare('SELECT * FROM children WHERE id = ?').get(req.params.id);
  res.json(updated);
});

// DELETE /api/children/:id - 删除孩子
router.delete('/:id', (req: Request, res: Response) => {
  const db = getDatabase();
  const existing = db.prepare('SELECT * FROM children WHERE id = ?').get(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: '孩子不存在' });
  }
  db.prepare('DELETE FROM children WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

export default router;
