'use client';

import { useState } from 'react';
import { HeroSection } from '@/components/hero/HeroSection';
import { ChatInterface } from '@/components/chat/ChatInterface';
import { ExperienceSection } from '@/components/sections/ExperienceSection';
import { ProjectsSection } from '@/components/sections/ProjectsSection';
import { GraphSection } from '@/components/sections/GraphSection';
import { Profile } from '@/types/profile';
import profileData from '@/data/profile.json';

export default function Home() {
  const [showChat, setShowChat] = useState(false);
  const profile = profileData as Profile;

  return (
    <main>
      <HeroSection
        name={profile.name}
        title={profile.title}
        tagline={profile.tagline}
        summary={profile.summary}
        github={profile.github}
        linkedin={profile.linkedin}
        onChatClick={() => setShowChat(true)}
      />

      <ExperienceSection experiences={profile.experience} />

      <ProjectsSection projects={profile.projects} />

      <GraphSection profile={profile} />

      {showChat && (
        <ChatInterface onClose={() => setShowChat(false)} />
      )}
    </main>
  );
}
