'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mode } from '../types';

interface SimulationStep {
  action: () => void;
  title: string;
  beginner: string;
  advanced: string;
}

interface SimulationModeProps {
  mode: Mode;
  onAddNode: (name: string) => void;
  onAddKey: (name: string) => void;
  onRemoveNode: (id: string) => void;
  onReset: () => void;
  nodeIds: string[];
}

export default function SimulationMode({
  mode,
  onAddNode,
  onAddKey,
  onRemoveNode,
  onReset,
  nodeIds,
}: SimulationModeProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  const steps: SimulationStep[] = [
    {
      action: () => onAddNode('Node-A'),
      title: 'Add first server',
      beginner: 'We place our first server on the ring. It owns the entire ring — all data goes to it.',
      advanced: 'Node-A is hashed to a position on [0°, 360°). With one node, it owns the full ring arc.',
    },
    {
      action: () => onAddNode('Node-B'),
      title: 'Add second server',
      beginner: 'A second server joins! Now data is split between two servers based on position.',
      advanced: 'Node-B splits the ring. Keys between Node-B and Node-A (clockwise) move to Node-B. Only ~50% of keys are reassigned.',
    },
    {
      action: () => onAddKey('user:alice'),
      title: 'Store data: user:alice',
      beginner: 'We hash "user:alice" to find its spot on the ring, then walk clockwise to the first server.',
      advanced: 'hash("user:alice") maps to a ring position. The key is assigned to the next node found in clockwise traversal.',
    },
    {
      action: () => onAddKey('user:bob'),
      title: 'Store data: user:bob',
      beginner: 'Another piece of data! It lands at a different spot and gets assigned to the nearest server clockwise.',
      advanced: 'Different keys hash to different positions, providing natural load distribution across the ring.',
    },
    {
      action: () => onAddKey('session:xyz'),
      title: 'Store data: session:xyz',
      beginner: 'One more data entry — watch which server "catches" it on the ring.',
      advanced: 'Observing the assignment pattern demonstrates the consistent mapping property of the ring.',
    },
    {
      action: () => onAddNode('Node-C'),
      title: 'Add third server',
      beginner: 'A new server arrives! Notice how only SOME keys move — most stay where they are.',
      advanced: 'Node-C takes responsibility for keys in its arc. Only keys between the predecessor and Node-C migrate — O(K/N) rebalancing.',
    },
    {
      action: () => {
        if (nodeIds.length > 0) onRemoveNode(nodeIds[0]);
      },
      title: 'Server fails!',
      beginner: 'A server goes down! Its keys move to the next server clockwise — minimal disruption.',
      advanced: 'On node removal, its keys are absorbed by the successor node. Ring integrity is maintained with minimal redistribution.',
    },
  ];

  const handleStep = () => {
    if (currentStep < steps.length) {
      steps[currentStep].action();
      setCurrentStep((s) => s + 1);
    }
  };

  const handleAutoPlay = async () => {
    setIsRunning(true);
    for (let i = currentStep; i < steps.length; i++) {
      steps[i].action();
      setCurrentStep(i + 1);
      await new Promise((resolve) => setTimeout(resolve, 1500));
    }
    setIsRunning(false);
  };

  const handleReset = () => {
    setCurrentStep(0);
    onReset();
  };

  return (
    <div className="bg-gray-800/50 rounded-xl p-4 border border-gray-700/50">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">
          Step-by-Step Simulation
        </h3>
        <span className="text-xs text-gray-500 font-mono">
          {currentStep}/{steps.length}
        </span>
      </div>

      {/* Progress bar */}
      <div className="h-1 bg-gray-700 rounded-full mb-4 overflow-hidden">
        <motion.div
          className="h-full bg-indigo-500 rounded-full"
          animate={{ width: `${(currentStep / steps.length) * 100}%` }}
        />
      </div>

      {/* Current step description */}
      <AnimatePresence mode="wait">
        {currentStep > 0 && currentStep <= steps.length && (
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-gray-900/50 rounded-lg p-3 mb-3"
          >
            <p className="text-sm font-medium text-indigo-300 mb-1">
              {steps[currentStep - 1].title}
            </p>
            <p className="text-xs text-gray-400 leading-relaxed">
              {mode === 'beginner'
                ? steps[currentStep - 1].beginner
                : steps[currentStep - 1].advanced}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {currentStep === 0 && (
        <p className="text-xs text-gray-500 mb-3">
          Click &quot;Next Step&quot; to walk through how consistent hashing works, or &quot;Auto Play&quot; to watch the full demonstration.
        </p>
      )}

      {/* Controls */}
      <div className="flex gap-2">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleStep}
          disabled={currentStep >= steps.length || isRunning}
          className="flex-1 px-3 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-gray-700 disabled:text-gray-500 text-white text-xs font-medium rounded-lg transition-colors"
        >
          Next Step
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleAutoPlay}
          disabled={currentStep >= steps.length || isRunning}
          className="flex-1 px-3 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:bg-gray-700 disabled:text-gray-500 text-white text-xs font-medium rounded-lg transition-colors"
        >
          {isRunning ? 'Playing...' : 'Auto Play'}
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleReset}
          className="px-3 py-2 bg-gray-700 hover:bg-gray-600 text-gray-300 text-xs font-medium rounded-lg transition-colors"
        >
          Reset
        </motion.button>
      </div>
    </div>
  );
}
