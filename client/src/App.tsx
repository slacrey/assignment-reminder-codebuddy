import { useState, useEffect } from 'react';
import type { Child, Assignment, ReminderConfig, ReminderLog } from './types';
import {
  getChildren, createChild, updateChild, deleteChild,
  getAssignments, createAssignment, completeAssignment, reopenAssignment, deleteAssignment,
  getReminderConfigs, createReminderConfig, updateReminderConfig, deleteReminderConfig,
  getReminderLogs,
} from './api';
import ChildList from './components/ChildList';
import AssignmentList from './components/AssignmentList';
import ReminderPanel from './components/ReminderPanel';
import ReminderLogPanel from './components/ReminderLogPanel';
import './App.css';

function App() {
  const [children, setChildren] = useState<Child[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [configs, setConfigs] = useState<ReminderConfig[]>([]);
  const [logs, setLogs] = useState<ReminderLog[]>([]);
  const [selectedChildId, setSelectedChildId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [c, a, cfg, l] = await Promise.all([
        getChildren(),
        getAssignments(),
        getReminderConfigs(),
        getReminderLogs(),
      ]);
      setChildren(c);
      setAssignments(a);
      setConfigs(cfg);
      setLogs(l);
      if (c.length > 0 && !selectedChildId) {
        setSelectedChildId(c[0].id);
      }
    } catch (err) {
      console.error('Failed to load data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Refresh logs periodically
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const l = await getReminderLogs();
        setLogs(l);
      } catch { /* ignore */ }
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleAddChild = async (data: Partial<Child>) => {
    const child = await createChild(data);
    setChildren(prev => [child, ...prev]);
    setSelectedChildId(child.id);
  };

  const handleUpdateChild = async (id: number, data: Partial<Child>) => {
    const updated = await updateChild(id, data);
    setChildren(prev => prev.map(c => c.id === id ? updated : c));
  };

  const handleDeleteChild = async (id: number) => {
    await deleteChild(id);
    setChildren(prev => prev.filter(c => c.id !== id));
    if (selectedChildId === id) {
      setSelectedChildId(children.length > 1 ? children.find(c => c.id !== id)?.id ?? null : null);
    }
    const [a, cfg] = await Promise.all([getAssignments(), getReminderConfigs()]);
    setAssignments(a);
    setConfigs(cfg);
  };

  const handleAddAssignment = async (data: Partial<Assignment>) => {
    const assignment = await createAssignment(data);
    setAssignments(prev => [assignment, ...prev]);
  };

  const handleCompleteAssignment = async (id: number) => {
    const updated = await completeAssignment(id);
    setAssignments(prev => prev.map(a => a.id === id ? updated : a));
  };

  const handleReopenAssignment = async (id: number) => {
    const updated = await reopenAssignment(id);
    setAssignments(prev => prev.map(a => a.id === id ? updated : a));
  };

  const handleDeleteAssignment = async (id: number) => {
    await deleteAssignment(id);
    setAssignments(prev => prev.filter(a => a.id !== id));
  };

  const handleAddConfig = async (data: Partial<ReminderConfig>) => {
    const config = await createReminderConfig(data);
    setConfigs(prev => [...prev, config]);
  };

  const handleUpdateConfig = async (id: number, data: Partial<ReminderConfig>) => {
    const updated = await updateReminderConfig(id, data);
    setConfigs(prev => prev.map(c => c.id === id ? updated : c));
  };

  const handleDeleteConfig = async (id: number) => {
    await deleteReminderConfig(id);
    setConfigs(prev => prev.filter(c => c.id !== id));
  };

  if (loading) {
    return <div className="loading">加载中...</div>;
  }

  const selectedChild = children.find(c => c.id === selectedChildId);
  const childAssignments = assignments.filter(a => a.child_id === selectedChildId);
  const childConfigs = configs.filter(c => c.child_id === selectedChildId);
  const childLogs = logs.filter(l => l.child_id === selectedChildId);

  return (
    <div className="app">
      <header className="app-header">
        <h1>📚 作业提醒小助手</h1>
        <p className="subtitle">帮孩子养成按时写作业的好习惯</p>
      </header>

      <main className="app-main">
        <div className="left-panel">
          <ChildList
            children={children}
            selectedId={selectedChildId}
            onSelect={setSelectedChildId}
            onAdd={handleAddChild}
            onUpdate={handleUpdateChild}
            onDelete={handleDeleteChild}
          />
        </div>

        <div className="center-panel">
          <AssignmentList
            assignments={childAssignments}
            childName={selectedChild?.name}
            childId={selectedChildId}
            onAdd={handleAddAssignment}
            onComplete={handleCompleteAssignment}
            onReopen={handleReopenAssignment}
            onDelete={handleDeleteAssignment}
          />
        </div>

        <div className="right-panel">
          <ReminderPanel
            configs={childConfigs}
            childId={selectedChildId}
            onAdd={handleAddConfig}
            onUpdate={handleUpdateConfig}
            onDelete={handleDeleteConfig}
            onRefresh={loadData}
          />
          <ReminderLogPanel logs={childLogs} />
        </div>
      </main>
    </div>
  );
}

export default App;
