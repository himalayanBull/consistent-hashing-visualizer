'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mode } from '../types';
import { codeSnippets } from '../lib/codeSnippets';

interface ExplanationPanelProps {
  mode: Mode;
  onModeChange: (mode: Mode) => void;
  activeExample: string | null;
  exampleDescription: string | null;
}

export default function ExplanationPanel({
  mode,
  onModeChange,
  activeExample,
  exampleDescription,
}: ExplanationPanelProps) {
  const [showCode, setShowCode] = useState(false);
  const [selectedLang, setSelectedLang] = useState<'python' | 'go' | 'java'>('python');

  const beginnerContent = [
    {
      title: 'What is Consistent Hashing?',
      content:
        'Imagine arranging servers in a circle (like a clock). When you need to store data, you spin around the circle clockwise until you find the first server — that server stores your data.',
    },
    {
      title: 'Why not just use modulo?',
      content:
        'With regular hashing (key % N servers), adding or removing one server changes where MOST keys go. With consistent hashing, only keys near the changed server move — everything else stays put!',
    },
    {
      title: 'What are Virtual Nodes?',
      content:
        'Instead of each server having one spot on the circle, we give it multiple spots (virtual nodes). This spreads data more evenly — like having multiple entrances to the same store in a mall.',
    },
  ];

  const advancedContent = [
    {
      title: 'Hash Function Properties',
      content:
        'The hash function maps both nodes and keys to positions on a [0, 2^m) ring. Good hash functions (MD5, SHA-1, MurmurHash) ensure uniform distribution. The ring position determines ownership: a key is assigned to the first node found clockwise.',
    },
    {
      title: 'Minimal Disruption Guarantee',
      content:
        'When a node joins/leaves, only O(K/N) keys are remapped (K=total keys, N=nodes). This is optimal — you can\'t do better because the new node must take responsibility for some keys. Compare to modulo hashing where O(K) keys may move.',
    },
    {
      title: 'Virtual Nodes & Load Balancing',
      content:
        'With V virtual nodes per physical node, each physical node owns V arcs on the ring. As V → ∞, the distribution approaches perfect uniformity. In practice, V=150-200 gives <10% deviation from ideal. The tradeoff is increased memory for the routing table.',
    },
  ];

  const content = mode === 'beginner' ? beginnerContent : advancedContent;

  return (
    <div className="space-y-4">
      {/* Mode Toggle */}
      <div className="flex items-center gap-2 bg-gray-800/50 rounded-lg p-1">
        <button
          onClick={() => onModeChange('beginner')}
          className={`flex-1 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
            mode === 'beginner'
              ? 'bg-indigo-600 text-white'
              : 'text-gray-400 hover:text-gray-300'
          }`}
        >
          Beginner
        </button>
        <button
          onClick={() => onModeChange('advanced')}
          className={`flex-1 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
            mode === 'advanced'
              ? 'bg-indigo-600 text-white'
              : 'text-gray-400 hover:text-gray-300'
          }`}
        >
          Advanced
        </button>
      </div>

      {/* Active Example */}
      <AnimatePresence>
        {activeExample && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-indigo-900/20 border border-indigo-700/30 rounded-lg p-3"
          >
            <h4 className="text-sm font-semibold text-indigo-300 mb-1">{activeExample}</h4>
            <p className="text-xs text-gray-400 leading-relaxed">{exampleDescription}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Explanation Cards */}
      <div className="space-y-3">
        {content.map((item, i) => (
          <motion.div
            key={`${mode}-${i}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-gray-800/30 border border-gray-700/30 rounded-lg p-3"
          >
            <h4 className="text-sm font-semibold text-gray-200 mb-1">{item.title}</h4>
            <p className="text-xs text-gray-400 leading-relaxed">{item.content}</p>
          </motion.div>
        ))}
      </div>

      {/* Code Snippets */}
      <div className="bg-gray-800/50 rounded-xl border border-gray-700/50 overflow-hidden">
        <button
          onClick={() => setShowCode(!showCode)}
          className="w-full px-4 py-2 text-left text-sm font-medium text-gray-300 hover:bg-gray-700/30 transition-colors flex items-center justify-between"
        >
          <span>Code Implementation</span>
          <motion.span
            animate={{ rotate: showCode ? 180 : 0 }}
            className="text-gray-500"
          >
            ▼
          </motion.span>
        </button>
        <AnimatePresence>
          {showCode && (
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: 'auto' }}
              exit={{ height: 0 }}
              className="overflow-hidden"
            >
              <div className="px-4 pb-3">
                <div className="flex gap-1 mb-2">
                  {(['python', 'go', 'java'] as const).map((lang) => (
                    <button
                      key={lang}
                      onClick={() => setSelectedLang(lang)}
                      className={`px-2 py-1 text-xs rounded ${
                        selectedLang === lang
                          ? 'bg-indigo-600 text-white'
                          : 'bg-gray-700 text-gray-400 hover:text-gray-300'
                      }`}
                    >
                      {lang.charAt(0).toUpperCase() + lang.slice(1)}
                    </button>
                  ))}
                </div>
                <pre className="text-[10px] leading-tight text-gray-300 bg-gray-900/50 rounded-lg p-3 overflow-x-auto max-h-64 overflow-y-auto">
                  <code>{codeSnippets[selectedLang]}</code>
                </pre>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
