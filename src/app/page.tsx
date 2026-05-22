'use client';

import { useState, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import HashRing from '../components/HashRing';
import ControlPanel from '../components/ControlPanel';
import DistributionChart from '../components/DistributionChart';
import ExplanationPanel from '../components/ExplanationPanel';
import SimulationMode from '../components/SimulationMode';
import EventLog, { LogEntry } from '../components/EventLog';
import { HashNode, DataKey, Mode } from '../types';
import { simpleHash, findAssignedNode } from '../lib/hash';
import { getNextColor, resetColorIndex } from '../lib/colors';
import { realWorldExamples } from '../lib/examples';

export default function Home() {
  const [nodes, setNodes] = useState<HashNode[]>([]);
  const [keys, setKeys] = useState<DataKey[]>([]);
  const [vnodeCount, setVnodeCount] = useState(3);
  const [showVnodes, setShowVnodes] = useState(true);
  const [showHashValues, setShowHashValues] = useState(false);
  const [mode, setMode] = useState<Mode>('beginner');
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [logEntries, setLogEntries] = useState<LogEntry[]>([]);
  const [activeExample, setActiveExample] = useState<string | null>(null);
  const [exampleDescription, setExampleDescription] = useState<string | null>(null);
  const pendingTimers = useRef<NodeJS.Timeout[]>([]);

  const addLog = useCallback((type: LogEntry['type'], message: string, color?: string) => {
    setLogEntries((prev) => [
      ...prev,
      { id: `${Date.now()}-${Math.random()}`, timestamp: Date.now(), type, message, color },
    ]);
  }, []);

  const getAllNodeAngles = useCallback(
    (currentNodes: HashNode[]) => {
      const angles: { id: string; angle: number }[] = [];
      currentNodes.forEach((node) => {
        angles.push({ id: node.id, angle: node.angle });
        node.vnodes.forEach((vn) => {
          angles.push({ id: node.id, angle: vn.angle });
        });
      });
      return angles;
    },
    []
  );

  const reassignKeys = useCallback(
    (currentKeys: DataKey[], currentNodes: HashNode[]) => {
      const nodeAngles = getAllNodeAngles(currentNodes);
      return currentKeys.map((key) => ({
        ...key,
        assignedTo: findAssignedNode(key.angle, nodeAngles),
      }));
    },
    [getAllNodeAngles]
  );

  const addNode = useCallback(
    (name: string) => {
      const id = `node-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const hash = simpleHash(name);
      const color = getNextColor();

      const vnodes = Array.from({ length: vnodeCount }, (_, i) => ({
        id: `${id}-vnode-${i}`,
        parentId: id,
        hash: simpleHash(`${name}#vnode${i}`),
        angle: simpleHash(`${name}#vnode${i}`),
        index: i,
      }));

      const newNode: HashNode = {
        id,
        name,
        hash,
        angle: hash,
        color,
        vnodes,
      };

      setNodes((prev) => {
        const updated = [...prev, newNode];
        setKeys((prevKeys) => {
          const reassigned = reassignKeys(prevKeys, updated);
          const moved = reassigned.filter(
            (k, idx) => prevKeys[idx] && prevKeys[idx].assignedTo !== k.assignedTo
          );
          moved.forEach((k) => {
            addLog('key-move', `"${k.name}" moved to ${newNode.name}`);
          });
          return reassigned;
        });
        return updated;
      });

      addLog('node-add', `Added server "${name}" at ${hash.toFixed(1)}°`, color);
    },
    [vnodeCount, reassignKeys, addLog]
  );

  const removeNode = useCallback(
    (id: string) => {
      setNodes((prev) => {
        const node = prev.find((n) => n.id === id);
        if (!node) return prev;

        const updated = prev.filter((n) => n.id !== id);
        addLog('node-remove', `Removed server "${node.name}"`);

        setKeys((prevKeys) => {
          const reassigned = reassignKeys(prevKeys, updated);
          const moved = reassigned.filter(
            (k, idx) => prevKeys[idx] && prevKeys[idx].assignedTo !== k.assignedTo
          );
          moved.forEach((k) => {
            const newOwner = updated.find((n) => n.id === k.assignedTo);
            addLog('key-move', `"${k.name}" reassigned to ${newOwner?.name || 'none'}`);
          });
          return reassigned;
        });

        return updated;
      });
    },
    [reassignKeys, addLog]
  );

  const addKey = useCallback(
    (name: string) => {
      const hash = simpleHash(name);

      setNodes((currentNodes) => {
        const nodeAngles = getAllNodeAngles(currentNodes);
        const assignedTo = findAssignedNode(hash, nodeAngles);
        const assignedNode = currentNodes.find((n) => n.id === assignedTo);

        const newKey: DataKey = {
          id: `key-${Date.now()}-${Math.random().toString(36).slice(2)}`,
          name,
          hash,
          angle: hash,
          assignedTo,
        };

        setKeys((prev) => [...prev, newKey]);
        addLog('key-add', `"${name}" → ${assignedNode?.name || 'unassigned'} (${hash.toFixed(1)}°)`);

        return currentNodes;
      });
    },
    [getAllNodeAngles, addLog]
  );

  const removeKey = useCallback(
    (id: string) => {
      setKeys((prev) => {
        const key = prev.find((k) => k.id === id);
        if (key) addLog('key-remove', `Removed key "${key.name}"`);
        return prev.filter((k) => k.id !== id);
      });
    },
    [addLog]
  );

  const handleVnodeCountChange = useCallback(
    (count: number) => {
      setVnodeCount(count);
      setNodes((prev) => {
        const updated = prev.map((node) => ({
          ...node,
          vnodes: Array.from({ length: count }, (_, i) => ({
            id: `${node.id}-vnode-${i}`,
            parentId: node.id,
            hash: simpleHash(`${node.name}#vnode${i}`),
            angle: simpleHash(`${node.name}#vnode${i}`),
            index: i,
          })),
        }));
        setKeys((prevKeys) => reassignKeys(prevKeys, updated));
        return updated;
      });
    },
    [reassignKeys]
  );

  const handleReset = useCallback(() => {
    pendingTimers.current.forEach(clearTimeout);
    pendingTimers.current = [];
    setNodes([]);
    setKeys([]);
    setLogEntries([]);
    setActiveExample(null);
    setExampleDescription(null);
    resetColorIndex();
  }, []);

  const handleLoadExample = useCallback(
    (index: number) => {
      handleReset();
      const example = realWorldExamples[index];
      setActiveExample(example.name);
      setExampleDescription(example.description);
      setVnodeCount(example.vnodeCount);

      const timers: NodeJS.Timeout[] = [];

      const outerTimer = setTimeout(() => {
        example.nodes.forEach((name, i) => {
          const t = setTimeout(() => addNode(name), i * 300);
          timers.push(t);
        });
        const keyTimer = setTimeout(
          () => {
            example.keys.forEach((name, i) => {
              const t = setTimeout(() => addKey(name), i * 200);
              timers.push(t);
            });
          },
          example.nodes.length * 300 + 300
        );
        timers.push(keyTimer);
      }, 200);

      timers.push(outerTimer);
      pendingTimers.current = timers;
    },
    [handleReset, addNode, addKey]
  );

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <header className="border-b border-gray-800/50 bg-gray-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-[1400px] mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
              Consistent Hashing Visualizer
            </h1>
            <p className="text-xs text-gray-500 mt-0.5">
              Interactive exploration of distributed hash rings
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Interactive
            </div>
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <main className="max-w-[1400px] mx-auto px-6 py-6">
        <div className="grid grid-cols-12 gap-6">
          {/* Left Panel - Controls */}
          <motion.aside
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="col-span-3 space-y-4"
          >
            <ControlPanel
              onAddNode={addNode}
              onAddKey={addKey}
              vnodeCount={vnodeCount}
              onVnodeCountChange={handleVnodeCountChange}
              showVnodes={showVnodes}
              onToggleVnodes={() => setShowVnodes(!showVnodes)}
              showHashValues={showHashValues}
              onToggleHashValues={() => setShowHashValues(!showHashValues)}
              onReset={handleReset}
              onLoadExample={handleLoadExample}
            />
          </motion.aside>

          {/* Center - Hash Ring */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="col-span-5 flex flex-col items-center"
          >
            <HashRing
              nodes={nodes}
              keys={keys}
              showVnodes={showVnodes}
              showHashValues={showHashValues}
              hoveredNode={hoveredNode}
              hoveredKey={hoveredKey}
              onHoverNode={setHoveredNode}
              onHoverKey={setHoveredKey}
              onRemoveNode={removeNode}
              onRemoveKey={removeKey}
            />

            {/* Hint */}
            <p className="text-xs text-gray-600 mt-2 text-center">
              Click nodes/keys to remove them. Hover to highlight ownership.
            </p>

            {/* Distribution */}
            <div className="w-full mt-6">
              <DistributionChart nodes={nodes} keys={keys} />
            </div>
          </motion.div>

          {/* Right Panel - Explanation & Events */}
          <motion.aside
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="col-span-4 space-y-4"
          >
            <SimulationMode
              mode={mode}
              onAddNode={addNode}
              onAddKey={addKey}
              onRemoveNode={removeNode}
              onReset={handleReset}
              nodeIds={nodes.map((n) => n.id)}
            />

            <ExplanationPanel
              mode={mode}
              onModeChange={setMode}
              activeExample={activeExample}
              exampleDescription={exampleDescription}
            />

            <EventLog entries={logEntries} />
          </motion.aside>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-800/50 mt-12">
        <div className="max-w-[1400px] mx-auto px-6 py-4 text-center text-xs text-gray-600">
          Built to make distributed systems intuitive. Explore, experiment, learn.
        </div>
      </footer>
    </div>
  );
}
