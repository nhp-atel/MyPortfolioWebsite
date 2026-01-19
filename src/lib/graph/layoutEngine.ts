import { GraphNode, SkillNodeData, WorkNodeData } from '@/types/graph';

/**
 * Calculates positions for graph nodes using a radial layout
 * - Skills positioned in concentric circles by category
 * - Work nodes positioned around the perimeter
 */
export function calculateNodePositions(nodes: GraphNode[]): GraphNode[] {
  const skillNodes = nodes.filter(n => n.type === 'skill');
  const workNodes = nodes.filter(n => n.type === 'work');

  const centerX = 500;
  const centerY = 400;

  // Group skills by category
  const skillsByCategory = new Map<string, GraphNode[]>();
  skillNodes.forEach(node => {
    const data = node.data as SkillNodeData;
    if (!skillsByCategory.has(data.category)) {
      skillsByCategory.set(data.category, []);
    }
    skillsByCategory.get(data.category)!.push(node);
  });

  const categories = Array.from(skillsByCategory.keys());
  const categoryRadii: Record<string, number> = {
    'Backend & Data': 200,
    'Frontend': 250,
    'Data & AI': 300,
    'Tools': 350,
  };

  // Position skill nodes in circles by category
  categories.forEach(category => {
    const categoryNodes = skillsByCategory.get(category)!;
    const radius = categoryRadii[category] || 250;
    const angleStep = (2 * Math.PI) / categoryNodes.length;

    categoryNodes.forEach((node, index) => {
      const angle = index * angleStep;
      node.position = {
        x: centerX + radius * Math.cos(angle),
        y: centerY + radius * Math.sin(angle),
      };
    });
  });

  // Position work nodes around the outer perimeter
  const workRadius = 500;
  const workAngleStep = (2 * Math.PI) / workNodes.length;

  workNodes.forEach((node, index) => {
    const angle = index * workAngleStep;
    node.position = {
      x: centerX + workRadius * Math.cos(angle),
      y: centerY + workRadius * Math.sin(angle),
    };
  });

  return nodes;
}

/**
 * Alternative grid layout for smaller screens
 */
export function calculateGridLayout(nodes: GraphNode[]): GraphNode[] {
  const skillNodes = nodes.filter(n => n.type === 'skill');
  const workNodes = nodes.filter(n => n.type === 'work');

  const columns = 4;
  const nodeSpacing = 180;
  const startX = 100;
  const startY = 100;

  // Position skills in a grid
  skillNodes.forEach((node, index) => {
    const row = Math.floor(index / columns);
    const col = index % columns;
    node.position = {
      x: startX + col * nodeSpacing,
      y: startY + row * nodeSpacing,
    };
  });

  // Position work nodes below skills
  const workStartY = startY + Math.ceil(skillNodes.length / columns) * nodeSpacing + 100;
  workNodes.forEach((node, index) => {
    const row = Math.floor(index / columns);
    const col = index % columns;
    node.position = {
      x: startX + col * nodeSpacing,
      y: workStartY + row * nodeSpacing,
    };
  });

  return nodes;
}
