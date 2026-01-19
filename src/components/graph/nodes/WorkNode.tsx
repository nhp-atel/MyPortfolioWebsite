import React, { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { WorkNodeData } from '@/types/graph';

const WorkNode: React.FC<NodeProps<WorkNodeData>> = ({ data, selected }) => {
  const isExperience = data.type === 'experience';

  return (
    <div className="work-node relative group">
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
          bg-white rounded-lg shadow-md
          border-2 p-4
          transition-all duration-300
          ${selected ? 'ring-4 ring-blue-400 ring-opacity-60 scale-105' : ''}
          hover:shadow-xl hover:scale-105 cursor-pointer
          min-w-[200px] max-w-[250px]
          ${isExperience
            ? 'border-gradient-to-r from-sky-400 to-purple-400'
            : 'border-purple-400'
          }
        `}
        style={{
          borderImage: isExperience
            ? 'linear-gradient(135deg, #38bdf8, #a855f7) 1'
            : undefined,
        }}
      >
        <div className="text-sm font-bold text-gray-900 mb-1 truncate">
          {data.company}
        </div>
        <div className="text-xs text-gray-600 mb-1 truncate">
          {data.role}
        </div>
        <div className="text-xs text-gray-500">
          {data.duration}
        </div>

        {/* Type badge */}
        <div className="mt-2">
          <span className={`
            text-xs px-2 py-1 rounded-full
            ${isExperience
              ? 'bg-sky-100 text-sky-700'
              : 'bg-purple-100 text-purple-700'
            }
          `}>
            {isExperience ? 'Experience' : 'Project'}
          </span>
        </div>
      </div>

      {/* Tooltip on hover with more details */}
      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-4 py-3 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none min-w-[300px] max-w-[400px] z-10">
        <div className="font-semibold text-sm mb-1">{data.company}</div>
        <div className="text-gray-300 text-xs mb-2">{data.role} • {data.duration}</div>
        <div className="text-gray-400 text-xs mb-2 line-clamp-3">{data.description}</div>
        <div className="flex flex-wrap gap-1 mt-2">
          {data.technologies.slice(0, 5).map((tech, i) => (
            <span key={i} className="bg-gray-700 text-gray-300 px-2 py-1 rounded text-xs">
              {tech}
            </span>
          ))}
          {data.technologies.length > 5 && (
            <span className="text-gray-500 text-xs px-2 py-1">
              +{data.technologies.length - 5} more
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default memo(WorkNode);
