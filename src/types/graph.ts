import { Node, Edge } from 'reactflow';

export type NodeType = 'skill' | 'work';

export interface SkillNodeData {
  label: string;
  category: string;
  connectionCount: number;
}

export interface WorkNodeData {
  label: string;
  company: string;
  role: string;
  duration: string;
  description: string;
  technologies: string[];
  achievements: string[];
  type: 'experience' | 'project';
}

export type GraphNodeData = SkillNodeData | WorkNodeData;

export interface GraphNode extends Node {
  type: NodeType;
  data: GraphNodeData;
}

export type GraphEdge = Edge;

export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface SkillCategory {
  name: string;
  color: string;
  bgColor: string;
  borderColor: string;
}
