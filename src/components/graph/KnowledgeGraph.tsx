'use client';

import React, { useCallback, useMemo, useState } from 'react';
import ReactFlow, {
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  NodeTypes,
  BackgroundVariant,
  Panel,
} from 'reactflow';
import 'reactflow/dist/style.css';

import SkillNode from './nodes/SkillNode';
import WorkNode from './nodes/WorkNode';
import { transformProfileToGraph } from '@/lib/graph/graphDataTransformer';
import { calculateNodePositions } from '@/lib/graph/layoutEngine';

interface KnowledgeGraphProps {
  profile: any;
}

const KnowledgeGraph: React.FC<KnowledgeGraphProps> = ({ profile }) => {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Transform profile data to graph structure
  const graphData = useMemo(() => {
    const data = transformProfileToGraph(profile);
    return {
      nodes: calculateNodePositions(data.nodes),
      edges: data.edges,
    };
  }, [profile]);

  const [nodes, setNodes, onNodesChange] = useNodesState(graphData.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(graphData.edges);

  // Define custom node types
  const nodeTypes: NodeTypes = useMemo(
    () => ({
      skill: SkillNode,
      work: WorkNode,
    }),
    []
  );

  // Handle node click
  const onNodeClick = useCallback((event: React.MouseEvent, node: any) => {
    console.log('Node clicked:', node);
  }, []);

  return (
    <div className="w-full h-full bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg overflow-hidden">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={onNodeClick}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{
          padding: 0.2,
          minZoom: 0.5,
          maxZoom: 1.5,
        }}
        minZoom={0.3}
        maxZoom={2}
        defaultEdgeOptions={{
          type: 'smoothstep',
          animated: false,
          style: { stroke: '#94a3b8', strokeWidth: 2 },
        }}
        className="knowledge-graph"
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={16}
          size={1}
          color="#cbd5e1"
        />
        <Controls
          className="bg-white shadow-lg rounded-lg border border-gray-200"
          showInteractive={false}
        />
        <MiniMap
          className="bg-white shadow-lg rounded-lg border border-gray-200 hidden md:block"
          nodeColor={(node) => {
            if (node.type === 'skill') {
              return '#0ea5e9';
            }
            return '#a855f7';
          }}
          maskColor="rgba(0, 0, 0, 0.1)"
        />

        {/* Legend Panel */}
        <Panel position="top-right" className="bg-white p-4 rounded-lg shadow-lg border border-gray-200 hidden lg:block">
          <div className="text-sm font-semibold mb-2 text-gray-900">Legend</div>
          <div className="space-y-2 text-xs">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-sky-500"></div>
              <span className="text-gray-700">Backend & Data</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-purple-500"></div>
              <span className="text-gray-700">Frontend</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-gradient-to-br from-sky-500 to-purple-500"></div>
              <span className="text-gray-700">Data & AI</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-gray-500"></div>
              <span className="text-gray-700">Tools</span>
            </div>
            <div className="border-t border-gray-200 my-2"></div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded border-2 border-sky-400 bg-white"></div>
              <span className="text-gray-700">Work Experience</span>
            </div>
          </div>
        </Panel>
      </ReactFlow>
    </div>
  );
};

export default KnowledgeGraph;
