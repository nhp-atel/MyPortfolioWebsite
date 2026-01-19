import { Profile } from '@/types/profile';
import profileData from '@/data/profile.json';

/**
 * Load profile data from JSON file
 * In production, this could be replaced with a database query
 */
export function getProfile(): Profile {
  return profileData as Profile;
}

/**
 * Extract relevant context based on user query
 * Simple keyword matching - can be enhanced with semantic search
 */
export function getRelevantContext(query: string, profile: Profile): string {
  const queryLower = query.toLowerCase();
  let context = '';

  // Always include basic info
  context += `Name: ${profile.name}\n`;
  context += `Title: ${profile.title}\n`;
  context += `Summary: ${profile.summary}\n\n`;

  // Check if query is about experience/work
  if (queryLower.includes('experience') || queryLower.includes('work') ||
      queryLower.includes('job') || queryLower.includes('role') ||
      queryLower.includes('career') || queryLower.includes('company')) {
    context += 'EXPERIENCE:\n';
    profile.experience.forEach(exp => {
      context += `- ${exp.role} at ${exp.company} (${exp.duration})\n`;
      context += `  ${exp.description}\n`;
      if (exp.achievements) {
        exp.achievements.forEach(ach => context += `  * ${ach}\n`);
      }
    });
    context += '\n';
  }

  // Check if query is about projects
  if (queryLower.includes('project') || queryLower.includes('built') ||
      queryLower.includes('portfolio') || queryLower.includes('phoenix') ||
      queryLower.includes('designops') || queryLower.includes('voiceflow')) {
    if (profile.projects) {
      context += 'PROJECTS:\n';
      profile.projects.forEach(proj => {
        context += `- ${proj.name}: ${proj.description}\n`;
        context += `  Technologies: ${proj.tech.join(', ')}\n`;
        if (proj.highlights) {
          proj.highlights.forEach(h => context += `  * ${h}\n`);
        }
      });
      context += '\n';
    }
  }

  // Check if query is about skills
  if (queryLower.includes('skill') || queryLower.includes('technology') ||
      queryLower.includes('tech stack') || queryLower.includes('tools') ||
      queryLower.includes('know') || queryLower.includes('can you')) {
    if (profile.skills) {
      context += 'SKILLS:\n';
      profile.skills.forEach(skillCat => {
        context += `${skillCat.category}: ${skillCat.items.join(', ')}\n`;
      });
      context += '\n';
    }
  }

  // Check if query is about education
  if (queryLower.includes('education') || queryLower.includes('school') ||
      queryLower.includes('university') || queryLower.includes('degree') ||
      queryLower.includes('study') || queryLower.includes('studied')) {
    if (profile.education) {
      context += 'EDUCATION:\n';
      profile.education.forEach(edu => {
        context += `- ${edu.degree} from ${edu.institution} (${edu.year})\n`;
      });
      context += '\n';
    }
  }

  // Check if query is about contact info
  if (queryLower.includes('contact') || queryLower.includes('email') ||
      queryLower.includes('reach') || queryLower.includes('linkedin') ||
      queryLower.includes('github')) {
    context += 'CONTACT:\n';
    if (profile.email) context += `Email: ${profile.email}\n`;
    if (profile.linkedin) context += `LinkedIn: ${profile.linkedin}\n`;
    if (profile.github) context += `GitHub: ${profile.github}\n`;
    context += '\n';
  }

  // If no specific context matched, provide all info
  if (context === `Name: ${profile.name}\nTitle: ${profile.title}\nSummary: ${profile.summary}\n\n`) {
    context = JSON.stringify(profile, null, 2);
  }

  return context;
}
