'use client';

import React from 'react';
import KnowledgeGraph from '@/components/graph/KnowledgeGraph';

interface GraphSectionProps {
  profile: any;
}

export const GraphSection: React.FC<GraphSectionProps> = ({ profile }) => {
  // Don't render if no experience data
  if (!profile || !profile.experience || profile.experience.length === 0) {
    return null;
  }

  return (
    <section className="py-16 px-4 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
            Knowledge Graph
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Interactive visualization of skills, technologies, and work experiences.
            Explore the connections between different areas of expertise.
          </p>
        </div>

        {/* Graph container with responsive height */}
        <div className="w-full h-[400px] md:h-[500px] lg:h-[600px] rounded-xl overflow-hidden shadow-lg border border-gray-200">
          <KnowledgeGraph profile={profile} />
        </div>

        {/* Instructions */}
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-500">
            💡 Drag nodes to rearrange • Scroll to zoom • Click nodes for details
          </p>
        </div>
      </div>
    </section>
  );
};
