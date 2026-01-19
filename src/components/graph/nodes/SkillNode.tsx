import React, { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { SkillNodeData } from '@/types/graph';
import { getCategoryStyles } from '@/lib/graph/graphDataTransformer';

const SkillNode: React.FC<NodeProps<SkillNodeData>> = ({ data, selected }) => {
  const styles = getCategoryStyles(data.category);

  // Scale node based on connection count (min 60px, max 120px)
  const baseSize = 70;
  const sizeMultiplier = Math.min(data.connectionCount * 8, 50);
  const size = baseSize + sizeMultiplier;

  return (
    <div className="skill-node relative group">
      <Handle
        type="target"
        position={Position.Top}
        className="opacity-0"
      />
      <Handle
        type="source"
        position={Position.Bottom}
        className="opacity-0"
      />

      <div
        className={`
          flex items-center justify-center rounded-full
          transition-all duration-300
          ${selected ? 'ring-4 ring-blue-400 ring-opacity-60' : ''}
          hover:scale-110 cursor-pointer
          shadow-lg hover:shadow-xl
        `}
        style={{
          width: `${size}px`,
          height: `${size}px`,
          backgroundColor: styles.color,
        }}
      >
        <div className="text-white font-semibold text-center text-xs px-2 leading-tight">
          {data.label}
        </div>
      </div>

      {/* Tooltip on hover */}
      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
        <div className="font-semibold">{data.label}</div>
        <div className="text-gray-300 text-xs">{data.category}</div>
        <div className="text-gray-400 text-xs">{data.connectionCount} connection{data.connectionCount !== 1 ? 's' : ''}</div>
      </div>
    </div>
  );
};

export default memo(SkillNode);
