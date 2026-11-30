import React, { useState } from 'react';
import { SAMPLE_TASK_HISTORY } from '../../data/mockData';
import { Database, RotateCw, Clock, CheckCircle2, Shield } from 'lucide-react';
import Badge from '../common/Badge';

export default function TaskListHistory() {
  const [tasks, setTasks] = useState(SAMPLE_TASK_HISTORY);
  const [loading, setLoading] = useState(false);

  const fetchTasks = () => {
    setLoading(true);
    setTimeout(() => {
      setTasks(SAMPLE_TASK_HISTORY);
      setLoading(false);
    }, 400);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center space-x-2">
          <Database className="w-4 h-4 text-indigo-600" />
          <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            Processing Task Queue & History
          </h4>
          <Badge variant="default" size="sm">{tasks.length} Tasks</Badge>
          <Badge variant="demo" size="sm">Mock Queue</Badge>
        </div>

        <button
          type="button"
          onClick={fetchTasks}
          disabled={loading}
          className="text-xs text-slate-400 hover:text-indigo-600 p-1 rounded transition-colors inline-flex items-center gap-1"
          title="Refresh task list"
        >
          <RotateCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      <div className="space-y-2">
        {tasks.map((task) => (
          <div
            key={task.task_id}
            className="p-3 rounded-xl border border-slate-200/80 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-2"
          >
            <div className="space-y-0.5">
              <div className="flex items-center space-x-2">
                <span className="font-mono font-bold text-slate-900">Task #{task.task_id}</span>
                <span className="text-slate-400">• {task.media_name}</span>
                <span className="font-semibold uppercase text-[10px] text-indigo-700 bg-indigo-50 border border-indigo-200 px-1.5 py-0.2 rounded">
                  {task.concealment_style?.toUpperCase()}
                </span>
              </div>
              <div className="text-[11px] text-slate-400 flex items-center gap-2">
                <span>Targets Concealed: {task.targets_concealed}</span>
                <span>•</span>
                <span>Intensity: {task.blur_intensity}%</span>
                <span>•</span>
                <span>{new Date(task.created_at).toLocaleTimeString()}</span>
              </div>
            </div>

            <div className="flex items-center space-x-3 self-end sm:self-auto">
              <span className="font-mono text-emerald-600 font-semibold">{task.progress}%</span>
              <Badge variant="success" size="sm">
                Completed
              </Badge>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
