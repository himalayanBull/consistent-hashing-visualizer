'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';

interface ControlPanelProps {
  onAddNode: (name: string) => void;
  onAddKey: (name: string) => void;
  vnodeCount: number;
  onVnodeCountChange: (count: number) => void;
  showVnodes: boolean;
  onToggleVnodes: () => void;
  showHashValues: boolean;
  onToggleHashValues: () => void;
  onReset: () => void;
  onLoadExample: (index: number) => void;
}

export default function ControlPanel({
  onAddNode,
  onAddKey,
  vnodeCount,
  onVnodeCountChange,
  showVnodes,
  onToggleVnodes,
  showHashValues,
  onToggleHashValues,
  onReset,
  onLoadExample,
}: ControlPanelProps) {
  const [nodeName, setNodeName] = useState('');
  const [keyName, setKeyName] = useState('');

  const handleAddNode = () => {
    if (nodeName.trim()) {
      onAddNode(nodeName.trim());
      setNodeName('');
    }
  };

  const handleAddKey = () => {
    if (keyName.trim()) {
      onAddKey(keyName.trim());
      setKeyName('');
    }
  };

  return (
    <div className="space-y-6">
      {/* Add Node */}
      <div className="bg-gray-800/50 rounded-xl p-4 border border-gray-700/50">
        <h3 className="text-sm font-semibold text-gray-300 mb-3 uppercase tracking-wider">
          Add Server Node
        </h3>
        <div className="flex gap-2">
          <input
            type="text"
            value={nodeName}
            onChange={(e) => setNodeName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAddNode()}
            placeholder="e.g., server-A"
            className="flex-1 bg-gray-900/50 border border-gray-600 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
          />
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleAddNode}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-lg transition-colors"
          >
            Add
          </motion.button>
        </div>
      </div>

      {/* Add Key */}
      <div className="bg-gray-800/50 rounded-xl p-4 border border-gray-700/50">
        <h3 className="text-sm font-semibold text-gray-300 mb-3 uppercase tracking-wider">
          Add Data Key
        </h3>
        <div className="flex gap-2">
          <input
            type="text"
            value={keyName}
            onChange={(e) => setKeyName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAddKey()}
            placeholder="e.g., user:1234"
            className="flex-1 bg-gray-900/50 border border-gray-600 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
          />
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleAddKey}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium rounded-lg transition-colors"
          >
            Add
          </motion.button>
        </div>
      </div>

      {/* Virtual Nodes */}
      <div className="bg-gray-800/50 rounded-xl p-4 border border-gray-700/50">
        <h3 className="text-sm font-semibold text-gray-300 mb-3 uppercase tracking-wider">
          Virtual Nodes
        </h3>
        <div className="flex items-center gap-3 mb-3">
          <label className="text-sm text-gray-400">Replicas per node:</label>
          <input
            type="range"
            min="0"
            max="8"
            value={vnodeCount}
            onChange={(e) => onVnodeCountChange(parseInt(e.target.value))}
            className="flex-1 accent-indigo-500"
          />
          <span className="text-sm font-mono text-indigo-400 w-6 text-right">{vnodeCount}</span>
        </div>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={showVnodes}
            onChange={onToggleVnodes}
            className="w-4 h-4 rounded border-gray-600 bg-gray-900 text-indigo-500 focus:ring-indigo-500"
          />
          <span className="text-sm text-gray-400">Show virtual nodes on ring</span>
        </label>
      </div>

      {/* Display Options */}
      <div className="bg-gray-800/50 rounded-xl p-4 border border-gray-700/50">
        <h3 className="text-sm font-semibold text-gray-300 mb-3 uppercase tracking-wider">
          Display
        </h3>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={showHashValues}
            onChange={onToggleHashValues}
            className="w-4 h-4 rounded border-gray-600 bg-gray-900 text-indigo-500 focus:ring-indigo-500"
          />
          <span className="text-sm text-gray-400">Show hash values</span>
        </label>
      </div>

      {/* Examples */}
      <div className="bg-gray-800/50 rounded-xl p-4 border border-gray-700/50">
        <h3 className="text-sm font-semibold text-gray-300 mb-3 uppercase tracking-wider">
          Real-World Examples
        </h3>
        <div className="grid grid-cols-2 gap-2">
          {['Cassandra', 'DynamoDB', 'Redis', 'Kafka'].map((name, i) => (
            <motion.button
              key={name}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onLoadExample(i)}
              className="px-3 py-2 bg-gray-700/50 hover:bg-gray-600/50 text-gray-300 text-xs font-medium rounded-lg border border-gray-600/50 transition-colors"
            >
              {name}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Reset */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={onReset}
        className="w-full px-4 py-2 bg-red-900/30 hover:bg-red-900/50 text-red-400 text-sm font-medium rounded-lg border border-red-800/30 transition-colors"
      >
        Reset All
      </motion.button>
    </div>
  );
}
