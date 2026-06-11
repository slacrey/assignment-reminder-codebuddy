export interface Child {
  id: number;
  name: string;
  qq_number: string;
  email: string;
  created_at: string;
}

export interface Assignment {
  id: number;
  child_id: number;
  child_name: string;
  title: string;
  description: string;
  status: 'pending' | 'completed';
  created_at: string;
  completed_at: string | null;
}

export interface ReminderConfig {
  id: number;
  child_id: number;
  child_name: string;
  start_time: string;
  end_time: string;
  interval_minutes: number;
  enabled: number;
  last_sent_at: string | null;
}

export interface ReminderLog {
  id: number;
  child_id: number;
  child_name: string;
  sent_at: string;
  content: string;
  channel: string;
}
