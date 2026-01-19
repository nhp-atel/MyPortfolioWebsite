export interface Experience {
  company: string;
  role: string;
  duration: string;
  description: string;
  technologies?: string[];
  achievements?: string[];
}

export interface Project {
  name: string;
  description: string;
  tech: string[];
  url?: string;
  highlights?: string[];
}

export interface Skill {
  category: string;
  items: string[];
}

export interface Profile {
  name: string;
  title: string;
  summary: string;
  tagline: string;
  email?: string;
  linkedin?: string;
  github?: string;
  experience: Experience[];
  projects?: Project[];
  skills?: Skill[];
  education?: {
    institution: string;
    degree: string;
    year: string;
  }[];
}
