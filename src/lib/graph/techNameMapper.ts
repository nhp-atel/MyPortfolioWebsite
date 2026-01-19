/**
 * Maps technology names from experience/projects to skill node names
 * Handles common mismatches and variations
 */

// Mapping rules for technologies that don't exactly match skill names
const techMappings: Record<string, string> = {
  'SQL Server': 'SQL Server',
  'ASP.NET (.ashx)': 'ASP.NET',
  'REST APIs': 'REST APIs',
  'n8n': 'Data Automation',
  'Zapier': 'Data Automation',
  'HubSpot': 'REST APIs',
  'Azure Logic Apps': 'Data Pipelines',
  'SQL': 'SQL Server',
  'Excel': 'Excel Automation',
  'Web Scraping': 'Web Scraping',
};

/**
 * Normalizes a technology name to match skill node names
 */
export function normalizeTechName(tech: string): string {
  // Check for exact mapping
  if (techMappings[tech]) {
    return techMappings[tech];
  }

  // Return as-is if no mapping needed
  return tech;
}

/**
 * Finds the best matching skill name for a given technology
 * Returns null if no match found
 */
export function findSkillMatch(tech: string, skillNames: string[]): string | null {
  const normalizedTech = normalizeTechName(tech);

  // Check for exact match
  if (skillNames.includes(normalizedTech)) {
    return normalizedTech;
  }

  // Check for partial match (case-insensitive)
  const lowerTech = normalizedTech.toLowerCase();
  const partialMatch = skillNames.find(skill =>
    skill.toLowerCase().includes(lowerTech) ||
    lowerTech.includes(skill.toLowerCase())
  );

  return partialMatch || null;
}

/**
 * Maps an array of technologies to skill node names
 * Filters out technologies that don't match any skills
 */
export function mapTechnologiesToSkills(
  technologies: string[],
  skillNames: string[]
): string[] {
  return technologies
    .map(tech => findSkillMatch(tech, skillNames))
    .filter((match): match is string => match !== null);
}
