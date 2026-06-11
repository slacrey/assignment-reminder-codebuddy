import express from 'express';
import cors from 'cors';
import { initDatabase } from './models/database';
import { startScheduler } from './services/scheduler';
import childRoutes from './routes/children';
import assignmentRoutes from './routes/assignments';
import reminderRoutes from './routes/reminders';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Initialize database
initDatabase();

// Routes
app.use('/api/children', childRoutes);
app.use('/api/assignments', assignmentRoutes);
app.use('/api/reminders', reminderRoutes);

// Start scheduler
startScheduler();

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
