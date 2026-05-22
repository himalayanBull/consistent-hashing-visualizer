export interface HashNode {
  id: string;
  name: string;
  hash: number;
  angle: number;
  color: string;
  vnodes: VNode[];
}

export interface VNode {
  id: string;
  parentId: string;
  hash: number;
  angle: number;
  index: number;
}

export interface DataKey {
  id: string;
  name: string;
  hash: number;
  angle: number;
  assignedTo: string;
}

export type Mode = 'beginner' | 'advanced';
export type SimulationStep = {
  type: 'add-node' | 'remove-node' | 'add-key' | 'rebalance';
  description: string;
  eli5: string;
  detail: string;
};

export interface RealWorldExample {
  name: string;
  description: string;
  nodes: string[];
  keys: string[];
  vnodeCount: number;
}
