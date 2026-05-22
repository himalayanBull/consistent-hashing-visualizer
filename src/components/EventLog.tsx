'use client';

import { motion, AnimatePresence } from 'framer-motion';

export interface LogEntry {
  id: string;
  timestamp: number;
  type: 'node-add' | 'node-remove' | 'key-add' | 'key-remove' | 'key-move';
  message: string;
  color?: string;
}

interface EventLogProps {
  entries: LogEntry[];
}

export default function EventLog({ entries }: EventLogProps) {
  const typeIcons: Record<string, string> = {
    'node-add': '+',
    'node-remove': '×',
    'key-add': '→',
    'key-remove': '←',
    'key-move': '↻',
  };

  const typeColors: Record<string, string> = {
    'node-add': 'text-emerald-400',
    'node-remove': 'text-red-400',
    'key-add': 'text-blue-400',
    'key-remove': 'text-amber-400',
    'key-move': 'text-purple-400',
  };

  return (
    <div className="bg-gray-800/50 rounded-xl border border-gray-700/50 overflow-hidden">
      <div className="px-4 py-2 border-b border-gray-700/50">
        <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">
          Event Log
        </h3>
      </div>
      <div className="max-h-48 overflow-y-auto p-2 space-y-1">
        <AnimatePresence initial={false}>
          {entries.length === 0 ? (
            <p className="text-xs text-gray-600 text-center py-4">
              Actions will appear here...
            </p>
          ) : (
            [...entries].reverse().map((entry) => (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, x: -20, height: 0 }}
                animate={{ opacity: 1, x: 0, height: 'auto' }}
                className="flex items-start gap-2 px-2 py-1 rounded bg-gray-900/30"
              >
                <span className={`text-sm font-mono ${typeColors[entry.type]}`}>
                  {typeIcons[entry.type]}
                </span>
                <span className="text-xs text-gray-400 flex-1">{entry.message}</span>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
