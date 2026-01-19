import { GraphNode, GraphEdge, GraphData, SkillNodeData, WorkNodeData } from '@/types/graph';
import { mapTechnologiesToSkills } from './techNameMapper';

interface ProfileData {
  experience: Array<{
    company: string;
    role: string;
    duration: string;
    description: string;
    technologies: string[];
    achievements: string[];
  }>;
  projects?: Array<{
    name: string;
    title: string;
    duration: string;
    description: string;
    technologies: string[];
    highlights: string[];
  }>;
  skills: Array<{
    category: string;
    items: string[];
  }>;
}

/**
 * Transforms profile data into graph nodes and edges
 */
export function transformProfileToGraph(profile: ProfileData): GraphData {
  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];

  // Step 1: Extract all unique skills from profile.skills
  const skillsByCategory = new Map<string, string[]>();
  const allSkillNames: string[] = [];

  profile.skills.forEach(skillGroup => {
    skillGroup.items.forEach(skill => {
      allSkillNames.push(skill);
      if (!skillsByCategory.has(skillGroup.category)) {
        skillsByCategory.set(skillGroup.category, []);
      }
      skillsByCategory.get(skillGroup.category)!.push(skill);
    });
  });

  // Track connections per skill for sizing
  const skillConnections = new Map<string, number>();
  allSkillNames.forEach(skill => skillConnections.set(skill, 0));

  // Step 2: Create work nodes from experience
  const workNodes: GraphNode[] = [];
  profile.experience.forEach((exp, index) => {
    const workId = `work-exp-${index}`;

    const workNode: GraphNode = {
      id: workId,
      type: 'work',
      position: { x: 0, y: 0 }, // Will be positioned by layout engine
      data: {
        label: exp.company,
        company: exp.company,
        role: exp.role,
        duration: exp.duration,
        description: exp.description,
        technologies: exp.technologies,
        achievements: exp.achievements,
        type: 'experience',
      } as WorkNodeData,
    };

    workNodes.push(workNode);

    // Create edges to skills
    const matchedSkills = mapTechnologiesToSkills(exp.technologies, allSkillNames);
    matchedSkills.forEach(skillName => {
      edges.push({
        id: `edge-${workId}-${skillName}`,
        source: workId,
        target: `skill-${skillName}`,
        type: 'default',
        animated: false,
        style: {
          stroke: '#94a3b8',
          strokeWidth: 2,
        },
      });

      // Increment connection count
      skillConnections.set(skillName, (skillConnections.get(skillName) || 0) + 1);
    });
  });

  // Step 3: Create work nodes from projects (if they exist)
  if (profile.projects) {
    profile.projects.forEach((project, index) => {
      const workId = `work-proj-${index}`;

      const workNode: GraphNode = {
        id: workId,
        type: 'work',
        position: { x: 0, y: 0 },
        data: {
          label: project.name,
          company: project.name,
          role: project.title,
          duration: project.duration,
          description: project.description,
          technologies: project.technologies,
          achievements: project.highlights,
          type: 'project',
        } as WorkNodeData,
      };

      workNodes.push(workNode);

      // Create edges to skills
      const matchedSkills = mapTechnologiesToSkills(project.technologies, allSkillNames);
      matchedSkills.forEach(skillName => {
        edges.push({
          id: `edge-${workId}-${skillName}`,
          source: workId,
          target: `skill-${skillName}`,
          type: 'default',
          animated: false,
          style: {
            stroke: '#94a3b8',
            strokeWidth: 2,
          },
        });

        skillConnections.set(skillName, (skillConnections.get(skillName) || 0) + 1);
      });
    });
  }

  // Step 4: Create skill nodes
  const skillNodes: GraphNode[] = [];
  profile.skills.forEach(skillGroup => {
    skillGroup.items.forEach(skill => {
      const skillNode: GraphNode = {
        id: `skill-${skill}`,
        type: 'skill',
        position: { x: 0, y: 0 }, // Will be positioned by layout engine
        data: {
          label: skill,
          category: skillGroup.category,
          connectionCount: skillConnections.get(skill) || 0,
        } as SkillNodeData,
      };

      skillNodes.push(skillNode);
    });
  });

  // Combine all nodes
  nodes.push(...skillNodes, ...workNodes);

  return { nodes, edges };
}

/**
 * Gets category information for styling
 */
export function getCategoryStyles(category: string): {
  color: string;
  bgColor: string;
  borderColor: string;
} {
  const categoryMap: Record<string, { color: string; bgColor: string; borderColor: string }> = {
    'Backend & Data': {
      color: '#0ea5e9',
      bgColor: 'bg-sky-500',
      borderColor: 'border-sky-500',
    },
    'Frontend': {
      color: '#a855f7',
      bgColor: 'bg-purple-500',
      borderColor: 'border-purple-500',
    },
    'Data & AI': {
      color: '#8b5cf6',
      bgColor: 'bg-gradient-to-br from-sky-500 to-purple-500',
      borderColor: 'border-purple-500',
    },
    'Tools': {
      color: '#6b7280',
      bgColor: 'bg-gray-500',
      borderColor: 'border-gray-500',
    },
  };

  return categoryMap[category] || {
    color: '#6b7280',
    bgColor: 'bg-gray-500',
    borderColor: 'border-gray-500',
  };
}
