'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { HashNode, DataKey, VNode } from '../types';
import { angleToPosition } from '../lib/hash';

interface HashRingProps {
  nodes: HashNode[];
  keys: DataKey[];
  showVnodes: boolean;
  showHashValues: boolean;
  hoveredNode: string | null;
  hoveredKey: string | null;
  onHoverNode: (id: string | null) => void;
  onHoverKey: (id: string | null) => void;
  onRemoveNode: (id: string) => void;
  onRemoveKey: (id: string) => void;
}

export default function HashRing({
  nodes,
  keys,
  showVnodes,
  showHashValues,
  hoveredNode,
  hoveredKey,
  onHoverNode,
  onHoverKey,
  onRemoveNode,
  onRemoveKey,
}: HashRingProps) {
  const size = 500;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 190;
  const nodeRadius = 14;
  const keyRadius = 8;
  const vnodeRadius = 8;

  const getAllNodeAngles = (): { id: string; angle: number; parentId: string }[] => {
    const angles: { id: string; angle: number; parentId: string }[] = [];
    nodes.forEach((node) => {
      angles.push({ id: node.id, angle: node.angle, parentId: node.id });
      if (showVnodes) {
        node.vnodes.forEach((vn) => {
          angles.push({ id: vn.id, angle: vn.angle, parentId: node.id });
        });
      }
    });
    return angles;
  };

  const getOwnershipArcs = () => {
    const allAngles = getAllNodeAngles().sort((a, b) => a.angle - b.angle);
    if (allAngles.length < 2) return [];

    const arcs: { startAngle: number; endAngle: number; color: string; nodeId: string }[] = [];
    for (let i = 0; i < allAngles.length; i++) {
      const current = allAngles[i];
      const next = allAngles[(i + 1) % allAngles.length];
      const node = nodes.find((n) => n.id === current.parentId);
      if (!node) continue;

      const startAngle = current.angle;
      const endAngle = next.angle;
      arcs.push({ startAngle, endAngle, color: node.color, nodeId: node.id });
    }
    return arcs;
  };

  const describeArc = (startAngle: number, endAngle: number, r: number) => {
    const start = angleToPosition(startAngle, r, cx, cy);
    const end = angleToPosition(endAngle, r, cx, cy);
    let sweep = endAngle - startAngle;
    if (sweep < 0) sweep += 360;
    const largeArc = sweep > 180 ? 1 : 0;
    return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y}`;
  };

  const arcs = getOwnershipArcs();

  return (
    <div className="relative flex items-center justify-center">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="drop-shadow-2xl"
      >
        <defs>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Base ring */}
        <circle
          cx={cx}
          cy={cy}
          r={radius}
          fill="none"
          stroke="#374151"
          strokeWidth="3"
          strokeDasharray="4 4"
          opacity={0.5}
        />

        {/* Ownership arcs */}
        <AnimatePresence>
          {arcs.map((arc, i) => (
            <motion.path
              key={`arc-${i}-${arc.nodeId}`}
              d={describeArc(arc.startAngle, arc.endAngle, radius)}
              fill="none"
              stroke={arc.color}
              strokeWidth={hoveredNode === arc.nodeId ? 6 : 4}
              opacity={hoveredNode ? (hoveredNode === arc.nodeId ? 0.8 : 0.2) : 0.4}
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              exit={{ pathLength: 0 }}
              transition={{ duration: 0.5 }}
            />
          ))}
        </AnimatePresence>

        {/* Connection lines from keys to their assigned nodes */}
        <AnimatePresence>
          {keys.map((key) => {
            const keyPos = angleToPosition(key.angle, radius, cx, cy);
            const assignedNode = nodes.find((n) => n.id === key.assignedTo);
            if (!assignedNode) return null;
            const nodePos = angleToPosition(assignedNode.angle, radius, cx, cy);
            const isHighlighted = hoveredKey === key.id || hoveredNode === assignedNode.id;
            return (
              <motion.line
                key={`line-${key.id}`}
                x1={keyPos.x}
                y1={keyPos.y}
                x2={nodePos.x}
                y2={nodePos.y}
                stroke={assignedNode.color}
                strokeWidth={isHighlighted ? 2 : 1}
                opacity={isHighlighted ? 0.8 : 0.15}
                strokeDasharray="3 3"
                initial={{ opacity: 0 }}
                animate={{ opacity: isHighlighted ? 0.8 : 0.15 }}
                exit={{ opacity: 0 }}
              />
            );
          })}
        </AnimatePresence>

        {/* Tick marks around ring */}
        {Array.from({ length: 36 }).map((_, i) => {
          const angle = i * 10;
          const inner = angleToPosition(angle, radius - 8, cx, cy);
          const outer = angleToPosition(angle, radius + 8, cx, cy);
          return (
            <line
              key={`tick-${i}`}
              x1={inner.x}
              y1={inner.y}
              x2={outer.x}
              y2={outer.y}
              stroke="#4b5563"
              strokeWidth={i % 9 === 0 ? 2 : 1}
              opacity={0.3}
            />
          );
        })}

        {/* Degree labels */}
        {[0, 90, 180, 270].map((angle) => {
          const pos = angleToPosition(angle, radius + 24, cx, cy);
          return (
            <text
              key={`label-${angle}`}
              x={pos.x}
              y={pos.y}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#6b7280"
              fontSize="10"
              fontFamily="monospace"
            >
              {angle}°
            </text>
          );
        })}

        {/* Virtual nodes */}
        <AnimatePresence>
          {showVnodes &&
            nodes.flatMap((node) =>
              node.vnodes.map((vn: VNode) => {
                const pos = angleToPosition(vn.angle, radius, cx, cy);
                return (
                  <motion.g key={vn.id}>
                    <motion.circle
                      cx={pos.x}
                      cy={pos.y}
                      r={vnodeRadius}
                      fill={node.color}
                      opacity={hoveredNode === node.id ? 0.9 : 0.4}
                      stroke={node.color}
                      strokeWidth="2"
                      strokeDasharray="3 2"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      transition={{ type: 'spring', stiffness: 300 }}
                    />
                    {showHashValues && (
                      <motion.text
                        x={pos.x}
                        y={pos.y - 14}
                        textAnchor="middle"
                        fill="#9ca3af"
                        fontSize="8"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                      >
                        v{vn.index}
                      </motion.text>
                    )}
                  </motion.g>
                );
              })
            )}
        </AnimatePresence>

        {/* Data keys */}
        <AnimatePresence>
          {keys.map((key) => {
            const pos = angleToPosition(key.angle, radius, cx, cy);
            const assignedNode = nodes.find((n) => n.id === key.assignedTo);
            const color = assignedNode?.color || '#9ca3af';
            const isHighlighted = hoveredKey === key.id || hoveredNode === key.assignedTo;
            return (
              <motion.g
                key={key.id}
                onMouseEnter={() => onHoverKey(key.id)}
                onMouseLeave={() => onHoverKey(null)}
                onClick={() => onRemoveKey(key.id)}
                style={{ cursor: 'pointer' }}
              >
                <motion.circle
                  cx={pos.x}
                  cy={pos.y}
                  r={isHighlighted ? keyRadius + 2 : keyRadius}
                  fill={color}
                  opacity={isHighlighted ? 1 : 0.7}
                  filter={isHighlighted ? 'url(#glow)' : undefined}
                  initial={{ scale: 0, cx: cx, cy: cy }}
                  animate={{ scale: 1, cx: pos.x, cy: pos.y }}
                  exit={{ scale: 0 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                />
                <motion.rect
                  x={pos.x - 3}
                  y={pos.y - 3}
                  width={6}
                  height={6}
                  fill="white"
                  opacity={0.8}
                  rx={1}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                />
                {(isHighlighted || showHashValues) && (
                  <motion.text
                    x={pos.x}
                    y={pos.y + 20}
                    textAnchor="middle"
                    fill="#e5e7eb"
                    fontSize="9"
                    fontWeight="500"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    {key.name}
                  </motion.text>
                )}
              </motion.g>
            );
          })}
        </AnimatePresence>

        {/* Physical nodes */}
        <AnimatePresence>
          {nodes.map((node) => {
            const pos = angleToPosition(node.angle, radius, cx, cy);
            const isHighlighted = hoveredNode === node.id;
            return (
              <motion.g
                key={node.id}
                onMouseEnter={() => onHoverNode(node.id)}
                onMouseLeave={() => onHoverNode(null)}
                onClick={() => onRemoveNode(node.id)}
                style={{ cursor: 'pointer' }}
              >
                <motion.circle
                  cx={pos.x}
                  cy={pos.y}
                  r={isHighlighted ? nodeRadius + 4 : nodeRadius}
                  fill={node.color}
                  stroke="white"
                  strokeWidth="2"
                  filter={isHighlighted ? 'url(#glow)' : undefined}
                  initial={{ scale: 0, cx: cx, cy: cy }}
                  animate={{ scale: 1, cx: pos.x, cy: pos.y }}
                  exit={{ scale: 0 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                />
                {/* Server icon */}
                <motion.rect
                  x={pos.x - 5}
                  y={pos.y - 4}
                  width={10}
                  height={8}
                  fill="white"
                  opacity={0.9}
                  rx={2}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                />
                <motion.text
                  x={pos.x}
                  y={pos.y + (isHighlighted ? 28 : 24)}
                  textAnchor="middle"
                  fill="#f3f4f6"
                  fontSize="11"
                  fontWeight="bold"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  {node.name}
                </motion.text>
                {showHashValues && (
                  <motion.text
                    x={pos.x}
                    y={pos.y - 22}
                    textAnchor="middle"
                    fill="#9ca3af"
                    fontSize="8"
                    fontFamily="monospace"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.8 }}
                  >
                    {node.angle.toFixed(0)}°
                  </motion.text>
                )}
              </motion.g>
            );
          })}
        </AnimatePresence>

        {/* Center label */}
        <text
          x={cx}
          y={cy - 10}
          textAnchor="middle"
          fill="#6b7280"
          fontSize="12"
          fontFamily="monospace"
        >
          Hash Ring
        </text>
        <text
          x={cx}
          y={cy + 10}
          textAnchor="middle"
          fill="#4b5563"
          fontSize="10"
        >
          0° — 360°
        </text>
      </svg>
    </div>
  );
}
