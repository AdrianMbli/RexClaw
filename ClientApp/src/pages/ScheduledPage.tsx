import { useState, useEffect } from 'react';
import {
  Calendar, Plus, Trash2, Edit, Play, Pause,
  Repeat, Clock, Check, X,
  Loader2, MoreVertical,
  Sun, Moon, Star, Archive
} from 'lucide-react';

interface ScheduledTask {
  id: string;
  name: string;
  description: string;
  type: 'daily' | 'weekly' | 'monthly' | 'once' | 'cron';
  schedule: string; // cron expression or time
  nextRun: Date;
  lastRun?: Date;
  isEnabled: boolean;
  action: 'prompt' | 'script' | 'webhook' | 'email';
  actionConfig: Record<string, any>;
  tags: string[];
  runCount: number;
  createdAt: Date;
}

const mockTasks: ScheduledTask[] = [
  {
    id: '1',
    name: 'Daily AI Summary',
    description: 'Generate a daily summary of AI conversations and save to artifacts',
    type: 'daily',
    schedule: '09:00',
    nextRun: new Date(Date.now() + 2 * 60 * 60 * 1000),
    lastRun: new Date(Date.now() - 22 * 60 * 60 * 1000),
    isEnabled: true,
    action: 'prompt',
    actionConfig: {
      prompt: 'Summarize all conversations from yesterday, highlighting key insights and action items.',
      model: 'claude-3-5-sonnet-20240620',
      saveAsArtifact: true
    },
    tags: ['ai', 'summary', 'daily'],
    runCount: 45,
    createdAt: new Date('2023-12-01')
  },
  {
    id: '2',
    name: 'Weekly Code Review',
    description: 'Analyze recent code changes and suggest improvements',
    type: 'weekly',
    schedule: 'monday 10:00',
    nextRun: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    lastRun: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
    isEnabled: true,
    action: 'script',
    actionConfig: {
      scriptPath: 'scripts/code-review.py',
      args: ['--last-week', '--format=markdown'],
      outputArtifact: true
    },
    tags: ['code-review', 'weekly', 'automation'],
    runCount: 12,
    createdAt: new Date('2023-11-15')
  },
  {
    id: '3',
    name: 'Monthly Backup',
    description: 'Backup all projects and artifacts to cloud storage',
    type: 'monthly',
    schedule: '1st 02:00',
    nextRun: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
    lastRun: new Date(Date.now() - 16 * 24 * 60 * 60 * 1000),
    isEnabled: true,
    action: 'webhook',
    actionConfig: {
      url: 'https://api.backup.service/trigger',
      method: 'POST',
      headers: { 'Authorization': 'Bearer {{BACKUP_TOKEN}}' },
      body: { scope: 'all', compression: true }
    },
    tags: ['backup', 'monthly', 'cloud'],
    runCount: 3,
    createdAt: new Date('2023-10-01')
  },
  {
    id: '4',
    name: 'Roblox Server Check',
    description: 'Monitor Roblox game server status and player count',
    type: 'cron',
    schedule: '*/15 * * * *',
    nextRun: new Date(Date.now() + 5 * 60 * 1000),
    lastRun: new Date(Date.now() - 10 * 60 * 1000),
    isEnabled: false,
    action: 'webhook',
    actionConfig: {
      url: 'https://api.roblox.com/v1/games/123456/servers',
      method: 'GET',
      notifyOnChange: true
    },
    tags: ['roblox', 'monitoring', 'cron'],
    runCount: 2847,
    createdAt: new Date('2024-01-01')
  },
  {
    id: '5',
    name: 'Email Verification Cleanup',
    description: 'Remove expired email verification codes from database',
    type: 'cron',
    schedule: '0 * * * *',
    nextRun: new Date(Date.now() + 30 * 60 * 1000),
    lastRun: new Date(Date.now() - 30 * 60 * 1000),
    isEnabled: true,
    action: 'script',
    actionConfig: {
      scriptPath: 'scripts/cleanup-verification-codes.sql',
      database: 'ai-desktop'
    },
    tags: ['maintenance', 'database', 'cleanup'],
    runCount: 720,
    createdAt: new Date('2023-12-20')
  },
  {
    id: '6',
    name: 'New Year Notification',
    description: 'Send New Year greeting to all users',
    type: 'once',
    schedule: '2025-01-01 00:00',
    nextRun: new Date('2025-01-01T00:00:00'),
    isEnabled: true,
    action: 'email',
    actionConfig: {
      template: 'new-year-2025',
      subject: 'Happy New Year from AI Desktop!',
      recipients: 'all-users'
    },
    tags: ['notification', 'once', 'holiday'],
    runCount: 0,
    createdAt: new Date('2024-12-15')
  }
];

const typeIcons = {
  daily: Sun,
  weekly: Calendar,
  monthly: Moon,
  once: Star,
  cron: Repeat
};

const actionIcons = {
  prompt: '💬',
  script: '📜',
  webhook: '🔗',
  email: '📧'
};

const TypeIconComponent: React.FC<{ type: ScheduledTask['type']; size: string }> = ({ type, size }) => {
  const Icon = typeIcons[type];
  return <Icon className={`${size} text-accent`} />;
};

const ScheduledPage: React.FC = () => {
  const [tasks, setTasks] = useState<ScheduledTask[]>(mockTasks);
  const [filteredTasks, setFilteredTasks] = useState<ScheduledTask[]>(mockTasks);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingTask, setEditingTask] = useState<ScheduledTask | null>(null);
  const [newTask, setNewTask] = useState({
    name: '',
    description: '',
    type: 'daily' as ScheduledTask['type'],
    schedule: '',
    action: 'prompt' as ScheduledTask['action'],
    actionConfig: {} as Record<string, any>,
    tags: '',
    isEnabled: true
  });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('ai-desktop-web-scheduled');
    if (saved) {
      try {
        const parsed = JSON.parse(saved).map((t: any) => ({
          ...t,
          nextRun: new Date(t.nextRun),
          lastRun: t.lastRun ? new Date(t.lastRun) : undefined,
          createdAt: new Date(t.createdAt)
        }));
        setTasks(parsed);
        setFilteredTasks(parsed);
      } catch (e) {
        console.error('Failed to parse scheduled tasks:', e);
      }
    }
  }, []);

  const saveTasks = (updatedTasks: ScheduledTask[]) => {
    setTasks(updatedTasks);
    setFilteredTasks(updatedTasks);
    localStorage.setItem('ai-desktop-web-scheduled', JSON.stringify(updatedTasks));
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    const filtered = tasks.filter(t =>
      t.name.toLowerCase().includes(query.toLowerCase()) ||
      t.description.toLowerCase().includes(query.toLowerCase()) ||
      t.tags.some(tag => tag.toLowerCase().includes(query.toLowerCase()))
    );
    setFilteredTasks(filtered);
  };

  const createTask = async () => {
    if (!newTask.name.trim() || !newTask.schedule.trim()) return;

    setCreating(true);
    await new Promise(resolve => setTimeout(resolve, 300));

    const nextRun = calculateNextRun(newTask.type, newTask.schedule);

    const task: ScheduledTask = {
      id: Date.now().toString(),
      name: newTask.name,
      description: newTask.description,
      type: newTask.type,
      schedule: newTask.schedule,
      nextRun,
      isEnabled: newTask.isEnabled,
      action: newTask.action,
      actionConfig: newTask.actionConfig,
      tags: newTask.tags.split(',').map(t => t.trim()).filter(Boolean),
      runCount: 0,
      createdAt: new Date()
    };

    saveTasks([task, ...tasks]);
    setShowCreateModal(false);
    setEditingTask(null);
    setNewTask({
      name: '', description: '', type: 'daily', schedule: '',
      action: 'prompt', actionConfig: {}, tags: '', isEnabled: true
    });
    setCreating(false);
  };

  const updateTask = async () => {
    if (!editingTask || !newTask.name.trim() || !newTask.schedule.trim()) return;

    setCreating(true);
    await new Promise(resolve => setTimeout(resolve, 300));

    const nextRun = calculateNextRun(newTask.type, newTask.schedule);

    const updated: ScheduledTask = {
      ...editingTask,
      name: newTask.name,
      description: newTask.description,
      type: newTask.type,
      schedule: newTask.schedule,
      nextRun,
      isEnabled: newTask.isEnabled,
      action: newTask.action,
      actionConfig: newTask.actionConfig,
      tags: newTask.tags.split(',').map(t => t.trim()).filter(Boolean)
    };

    saveTasks(tasks.map(t => t.id === editingTask.id ? updated : t));
    setShowCreateModal(false);
    setEditingTask(null);
    setNewTask({
      name: '', description: '', type: 'daily', schedule: '',
      action: 'prompt', actionConfig: {}, tags: '', isEnabled: true
    });
    setCreating(false);
  };

  const deleteTask = (id: string) => {
    if (!confirm('Are you sure you want to delete this scheduled task?')) return;
    saveTasks(tasks.filter(t => t.id !== id));
  };

  const toggleEnabled = (id: string) => {
    saveTasks(tasks.map(t =>
      t.id === id ? { ...t, isEnabled: !t.isEnabled } : t
    ));
  };

  const runNow = async (task: ScheduledTask) => {
    // In real app, this would trigger the task execution
    alert(`Running "${task.name}"... (This would execute the task in the real application)`);
  };

  const calculateNextRun = (type: ScheduledTask['type'], schedule: string): Date => {
    const now = new Date();
    switch (type) {
      case 'daily': {
        const [hours, minutes] = schedule.split(':').map(Number);
        const next = new Date(now);
        next.setHours(hours, minutes, 0, 0);
        if (next <= now) next.setDate(next.getDate() + 1);
        return next;
      }
      case 'weekly': {
        const [day, time] = schedule.split(' ');
        const [hours, minutes] = time.split(':').map(Number);
        const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
        const targetDay = days.indexOf(day.toLowerCase());
        const next = new Date(now);
        next.setHours(hours, minutes, 0, 0);
        let daysUntil = (targetDay - now.getDay() + 7) % 7;
        if (daysUntil === 0 && next <= now) daysUntil = 7;
        next.setDate(next.getDate() + daysUntil);
        return next;
      }
      case 'monthly': {
        const [dayStr, time] = schedule.split(' ');
        const day = parseInt(dayStr);
        const [hours, minutes] = time.split(':').map(Number);
        const next = new Date(now.getFullYear(), now.getMonth(), day, hours, minutes, 0, 0);
        if (next <= now) next.setMonth(next.getMonth() + 1);
        return next;
      }
      case 'once': {
        return new Date(schedule);
      }
      case 'cron': {
        // Simplified - just return next minute for demo
        const next = new Date(now);
        next.setMinutes(next.getMinutes() + 1, 0, 0);
        return next;
      }
      default:
        return new Date(now.getTime() + 24 * 60 * 60 * 1000);
    }
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(date));
  };

  const formatRelativeTime = (date: Date) => {
    const diff = new Date(date).getTime() - Date.now();
    if (diff < 0) return 'Overdue';

    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `in ${days}d ${hours % 24}h`;
    if (hours > 0) return `in ${hours}h ${minutes % 60}m`;
    return `in ${minutes}m`;
  };

  const getScheduleDisplay = (task: ScheduledTask) => {
    switch (task.type) {
      case 'daily': return `Daily at ${task.schedule}`;
      case 'weekly': return `Weekly on ${task.schedule}`;
      case 'monthly': return `Monthly on ${task.schedule}`;
      case 'once': return `Once on ${formatDate(new Date(task.schedule))}`;
      case 'cron': return `Cron: ${task.schedule}`;
      default: return task.schedule;
    }
  };

  const openEditModal = (task: ScheduledTask) => {
    setEditingTask(task);
    setNewTask({
      name: task.name,
      description: task.description,
      type: task.type,
      schedule: task.schedule,
      action: task.action,
      actionConfig: task.actionConfig,
      tags: task.tags.join(', '),
      isEnabled: task.isEnabled
    });
    setShowCreateModal(true);
  };

  const scheduleTypes = [
    { value: 'daily', label: 'Daily', icon: Sun },
    { value: 'weekly', label: 'Weekly', icon: Calendar },
    { value: 'monthly', label: 'Monthly', icon: Moon },
    { value: 'once', label: 'Once', icon: Star },
    { value: 'cron', label: 'Cron Expression', icon: Repeat }
  ];

  const actions = [
    { value: 'prompt', label: 'AI Prompt', icon: '💬' },
    { value: 'script', label: 'Run Script', icon: '📜' },
    { value: 'webhook', label: 'Webhook', icon: '🔗' },
    { value: 'email', label: 'Send Email', icon: '📧' }
  ];

  return (
    <div className="scheduled-page">
      <div className="scheduled-header">
        <div className="scheduled-header-left">
          <h1 className="scheduled-title">
            <Calendar className="w-6 h-6 inline-block mr-2 text-accent" />
            Scheduled Tasks
          </h1>
          <p className="scheduled-subtitle">Automate recurring tasks and workflows</p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => { setEditingTask(null); setShowCreateModal(true); }}
        >
          <Plus className="w-4 h-4 mr-2" />
          New Task
        </button>
      </div>

      {/* Search */}
      <div className="scheduled-search">
        <input
          type="text"
          className="search-input"
          placeholder="Search tasks..."
          value={searchQuery}
          onChange={(e) => handleSearch(e.target.value)}
        />
      </div>

      {/* Tasks List */}
      <div className="scheduled-list">
        {filteredTasks.length === 0 ? (
          <div className="scheduled-empty">
            <Calendar className="w-16 h-16 text-text-muted" />
            <h3>{searchQuery ? 'No tasks found' : 'No scheduled tasks yet'}</h3>
            <p>{searchQuery ? 'Try adjusting your search' : 'Create your first scheduled task to automate workflows'}</p>
            {!searchQuery && (
              <button className="btn btn-primary mt-4" onClick={() => { setEditingTask(null); setShowCreateModal(true); }}>
                <Plus className="w-4 h-4 mr-2" />
                Create Task
              </button>
            )}
          </div>
        ) : (
          filteredTasks.map(task => (
            <article key={task.id} className={`task-card ${!task.isEnabled ? 'disabled' : ''}`}>
              <div className="task-card-main">
                <div className="task-icon">
                  <TypeIconComponent type={task.type} size="w-6 h-6" />
                </div>

                <div className="task-content">
                  <div className="task-header">
                    <h3 className="task-name">{task.name}</h3>
                    <span className={`task-status ${task.isEnabled ? 'enabled' : 'disabled'}`}>
                      {task.isEnabled ? 'Active' : 'Paused'}
                    </span>
                  </div>

                  <p className="task-description">{task.description}</p>

                  <div className="task-meta">
                    <span className="task-schedule">
                      <TypeIconComponent type={task.type} size="w-3 h-3 inline-block mr-1" />
                      {getScheduleDisplay(task)}
                    </span>
                    <span className="task-action">
                      {actionIcons[task.action]} {task.action.charAt(0).toUpperCase() + task.action.slice(1)}
                    </span>
                    <span className="task-next-run">
                      <Clock className="w-3 h-3 inline-block mr-1" />
                      Next: {formatRelativeTime(task.nextRun)} ({formatDate(task.nextRun)})
                    </span>
                  </div>

                  <div className="task-tags">
                    {task.tags.slice(0, 4).map(tag => (
                      <span key={tag} className="task-tag">{tag}</span>
                    ))}
                    {task.tags.length > 4 && <span className="task-tag more">+{task.tags.length - 4}</span>}
                  </div>
                </div>
              </div>

              <div className="task-card-actions">
                <button
                  className="btn btn-ghost btn-icon"
                  onClick={() => runNow(task)}
                  disabled={!task.isEnabled}
                  title="Run now"
                >
                  <Play className="w-4 h-4" />
                </button>
                <button
                  className="btn btn-ghost btn-icon"
                  onClick={() => toggleEnabled(task.id)}
                  title={task.isEnabled ? 'Pause' : 'Enable'}
                >
                  {task.isEnabled ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                </button>
                <button
                  className="btn btn-ghost btn-icon"
                  onClick={() => openEditModal(task)}
                  title="Edit"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <div className="dropdown">
                  <button className="btn btn-ghost btn-icon" aria-label="More options">
                    <MoreVertical className="w-4 h-4" />
                  </button>
                  <div className="dropdown-menu">
                    <button className="dropdown-item" onClick={() => runNow(task)} disabled={!task.isEnabled}>
                      <Play className="w-4 h-4 mr-2" />
                      Run Now
                    </button>
                    <button className="dropdown-item" onClick={() => toggleEnabled(task.id)}>
                      {task.isEnabled ? (
                        <>
                          <Pause className="w-4 h-4 mr-2" />
                          Pause
                        </>
                      ) : (
                        <>
                          <Play className="w-4 h-4 mr-2" />
                          Enable
                        </>
                      )}
                    </button>
                    <button className="dropdown-item" onClick={() => openEditModal(task)}>
                      <Edit className="w-4 h-4 mr-2" />
                      Edit
                    </button>
                    <button className="dropdown-item" onClick={() => {}}>
                      <Archive className="w-4 h-4 mr-2" />
                      View History
                    </button>
                    <button className="dropdown-item danger" onClick={() => deleteTask(task.id)}>
                      <Trash2 className="w-4 h-4 mr-2" />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))
        )}
      </div>

      {/* Create/Edit Modal */}
      {(showCreateModal || editingTask) && (
        <div className="modal-overlay" onClick={() => { setShowCreateModal(false); setEditingTask(null); }}>
          <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingTask ? 'Edit Task' : 'Create New Task'}</h2>
              <button className="btn btn-ghost btn-icon" onClick={() => { setShowCreateModal(false); setEditingTask(null); }}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={e => { e.preventDefault(); editingTask ? updateTask() : createTask(); }}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Task Name *</label>
                  <input
                    type="text"
                    className="form-input"
                    value={newTask.name}
                    onChange={e => setNewTask({ ...newTask, name: e.target.value })}
                    placeholder="Daily AI Summary"
                    required
                    autoFocus
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea
                    className="form-input"
                    value={newTask.description}
                    onChange={e => setNewTask({ ...newTask, description: e.target.value })}
                    placeholder="What does this task do?"
                    rows={2}
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Schedule Type *</label>
                    <select
                      className="form-select"
                      value={newTask.type}
                      onChange={e => setNewTask({ ...newTask, type: e.target.value as ScheduledTask['type'], schedule: '' })}
                    >
                      {scheduleTypes.map(t => (
                        <option key={t.value} value={t.value}>{t.label}</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Schedule *</label>
                    <input
                      type="text"
                      className="form-input"
                      value={newTask.schedule}
                      onChange={e => setNewTask({ ...newTask, schedule: e.target.value })}
                      placeholder={
                        newTask.type === 'daily' ? '09:00' :
                        newTask.type === 'weekly' ? 'monday 10:00' :
                        newTask.type === 'monthly' ? '1st 02:00' :
                        newTask.type === 'once' ? '2025-01-01 00:00' :
                        '*/15 * * * *'
                      }
                      required
                    />
                    <p className="form-hint">
                      {newTask.type === 'cron' ? 'Cron expression (min hour day month weekday)' :
                       newTask.type === 'daily' ? 'Time in 24-hour format (HH:MM)' :
                       newTask.type === 'weekly' ? 'Day and time (e.g., monday 10:00)' :
                       newTask.type === 'monthly' ? 'Day of month and time (e.g., 1st 02:00)' :
                       'Date and time (YYYY-MM-DD HH:MM)'}
                    </p>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Action *</label>
                    <select
                      className="form-select"
                      value={newTask.action}
                      onChange={e => setNewTask({ ...newTask, action: e.target.value as ScheduledTask['action'], actionConfig: {} })}
                    >
                      {actions.map(a => (
                        <option key={a.value} value={a.value}>{a.icon} {a.label}</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Enabled</label>
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        className="form-checkbox"
                        checked={newTask.isEnabled}
                        onChange={e => setNewTask({ ...newTask, isEnabled: e.target.checked })}
                      />
                      <span className="checkbox-text">Active</span>
                    </label>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Tags (comma separated)</label>
                  <input
                    type="text"
                    className="form-input"
                    value={newTask.tags}
                    onChange={e => setNewTask({ ...newTask, tags: e.target.value })}
                    placeholder="ai, automation, daily"
                  />
                </div>

                {/* Action-specific config */}
                <div className="form-group">
                  <label className="form-label">Action Configuration</label>
                  {newTask.action === 'prompt' && (
                    <div className="action-config">
                      <div className="form-row">
                        <div className="form-group">
                          <label className="form-label">Prompt *</label>
                          <textarea
                            className="form-input"
                            value={newTask.actionConfig.prompt || ''}
                            onChange={e => setNewTask({ ...newTask, actionConfig: { ...newTask.actionConfig, prompt: e.target.value } })}
                            placeholder="Enter the AI prompt..."
                            rows={3}
                          />
                        </div>
                      </div>
                      <div className="form-row">
                        <div className="form-group">
                          <label className="form-label">Model</label>
                          <input
                            type="text"
                            className="form-input"
                            value={newTask.actionConfig.model || 'claude-3-5-sonnet-20240620'}
                            onChange={e => setNewTask({ ...newTask, actionConfig: { ...newTask.actionConfig, model: e.target.value } })}
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Save as Artifact</label>
                          <label className="checkbox-label">
                            <input
                              type="checkbox"
                              className="form-checkbox"
                              checked={newTask.actionConfig.saveAsArtifact || false}
                              onChange={e => setNewTask({ ...newTask, actionConfig: { ...newTask.actionConfig, saveAsArtifact: e.target.checked } })}
                            />
                            <span className="checkbox-text">Yes</span>
                          </label>
                        </div>
                      </div>
                    </div>
                  )}

                  {newTask.action === 'script' && (
                    <div className="action-config">
                      <div className="form-row">
                        <div className="form-group">
                          <label className="form-label">Script Path *</label>
                          <input
                            type="text"
                            className="form-input"
                            value={newTask.actionConfig.scriptPath || ''}
                            onChange={e => setNewTask({ ...newTask, actionConfig: { ...newTask.actionConfig, scriptPath: e.target.value } })}
                            placeholder="scripts/my-script.py"
                          />
                        </div>
                      </div>
                      <div className="form-row">
                        <div className="form-group">
                          <label className="form-label">Arguments</label>
                          <input
                            type="text"
                            className="form-input"
                            value={newTask.actionConfig.args?.join(' ') || ''}
                            onChange={e => setNewTask({ ...newTask, actionConfig: { ...newTask.actionConfig, args: e.target.value.split(' ') } })}
                            placeholder="--arg1 --arg2"
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Output to Artifact</label>
                          <label className="checkbox-label">
                            <input
                              type="checkbox"
                              className="form-checkbox"
                              checked={newTask.actionConfig.outputArtifact || false}
                              onChange={e => setNewTask({ ...newTask, actionConfig: { ...newTask.actionConfig, outputArtifact: e.target.checked } })}
                            />
                            <span className="checkbox-text">Yes</span>
                          </label>
                        </div>
                      </div>
                    </div>
                  )}

                  {newTask.action === 'webhook' && (
                    <div className="action-config">
                      <div className="form-row">
                        <div className="form-group">
                          <label className="form-label">URL *</label>
                          <input
                            type="url"
                            className="form-input"
                            value={newTask.actionConfig.url || ''}
                            onChange={e => setNewTask({ ...newTask, actionConfig: { ...newTask.actionConfig, url: e.target.value } })}
                            placeholder="https://api.example.com/webhook"
                          />
                        </div>
                      </div>
                      <div className="form-row">
                        <div className="form-group">
                          <label className="form-label">Method</label>
                          <select
                            className="form-select"
                            value={newTask.actionConfig.method || 'POST'}
                            onChange={e => setNewTask({ ...newTask, actionConfig: { ...newTask.actionConfig, method: e.target.value } })}
                          >
                            <option value="GET">GET</option>
                            <option value="POST">POST</option>
                            <option value="PUT">PUT</option>
                            <option value="DELETE">DELETE</option>
                          </select>
                        </div>
                        <div className="form-group">
                          <label className="form-label">Notify on Change</label>
                          <label className="checkbox-label">
                            <input
                              type="checkbox"
                              className="form-checkbox"
                              checked={newTask.actionConfig.notifyOnChange || false}
                              onChange={e => setNewTask({ ...newTask, actionConfig: { ...newTask.actionConfig, notifyOnChange: e.target.checked } })}
                            />
                            <span className="checkbox-text">Yes</span>
                          </label>
                        </div>
                      </div>
                    </div>
                  )}

                  {newTask.action === 'email' && (
                    <div className="action-config">
                      <div className="form-row">
                        <div className="form-group">
                          <label className="form-label">Template *</label>
                          <input
                            type="text"
                            className="form-input"
                            value={newTask.actionConfig.template || ''}
                            onChange={e => setNewTask({ ...newTask, actionConfig: { ...newTask.actionConfig, template: e.target.value } })}
                            placeholder="email-template-name"
                          />
                        </div>
                      </div>
                      <div className="form-row">
                        <div className="form-group">
                          <label className="form-label">Subject *</label>
                          <input
                            type="text"
                            className="form-input"
                            value={newTask.actionConfig.subject || ''}
                            onChange={e => setNewTask({ ...newTask, actionConfig: { ...newTask.actionConfig, subject: e.target.value } })}
                            placeholder="Email subject"
                          />
                        </div>
                      </div>
                      <div className="form-row">
                        <div className="form-group">
                          <label className="form-label">Recipients</label>
                          <select
                            className="form-select"
                            value={newTask.actionConfig.recipients || 'all-users'}
                            onChange={e => setNewTask({ ...newTask, actionConfig: { ...newTask.actionConfig, recipients: e.target.value } })}
                          >
                            <option value="all-users">All Users</option>
                            <option value="admins">Admins Only</option>
                            <option value="custom">Custom List</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => { setShowCreateModal(false); setEditingTask(null); }}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={creating || !newTask.name.trim() || !newTask.schedule.trim()}>
                  {creating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      {editingTask ? 'Updating...' : 'Creating...'}
                    </>
                  ) : (
                    editingTask ? (
                      <>
                        <Check className="w-4 h-4 mr-2" />
                        Update Task
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4 mr-2" />
                        Create Task
                      </>
                    )
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ScheduledPage;