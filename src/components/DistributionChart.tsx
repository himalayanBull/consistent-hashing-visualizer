'use client';

import { motion } from 'framer-motion';
import { HashNode, DataKey } from '../types';

interface DistributionChartProps {
  nodes: HashNode[];
  keys: DataKey[];
}

export default function DistributionChart({ nodes, keys }: DistributionChartProps) {
  const distribution = nodes.map((node) => ({
    node,
    count: keys.filter((k) => k.assignedTo === node.id).length,
    keys: keys.filter((k) => k.assignedTo === node.id),
  }));

  const maxCount = Math.max(...distribution.map((d) => d.count), 1);

  if (nodes.length === 0) {
    return (
      <div className="text-center text-gray-500 text-sm py-8">
        Add nodes to see distribution
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">
        Key Distribution
      </h3>
      {distribution.map(({ node, count, keys: nodeKeys }) => {
        const percentage = keys.length > 0 ? ((count / keys.length) * 100).toFixed(1) : '0';
        return (
          <div key={node.id} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: node.color }}
                />
                <span className="text-gray-300 font-medium">{node.name}</span>
              </div>
              <span className="text-gray-400 font-mono">
                {count} keys ({percentage}%)
              </span>
            </div>
            <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{ backgroundColor: node.color }}
                initial={{ width: 0 }}
                animate={{ width: `${(count / maxCount) * 100}%` }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
              />
            </div>
            {nodeKeys.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-1">
                {nodeKeys.map((k) => (
                  <span
                    key={k.id}
                    className="text-[10px] px-1.5 py-0.5 rounded bg-gray-800 text-gray-400 border border-gray-700"
                  >
                    {k.name}
                  </span>
                ))}
              </div>
            )}
          </div>
        );
      })}
      {keys.length > 0 && (
        <div className="pt-2 border-t border-gray-700/50">
          <div className="flex justify-between text-xs text-gray-500">
            <span>Total keys: {keys.length}</span>
            <span>Ideal: {(100 / nodes.length).toFixed(1)}% each</span>
          </div>
        </div>
      )}
    </div>
  );
}
