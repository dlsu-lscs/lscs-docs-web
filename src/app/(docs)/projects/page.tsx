import type { Metadata } from 'next';
import { ProjectDirectory } from '@/features/projects/components/ProjectDirectory';
import { getMe, getProjects } from '@/lib/api';

export const metadata: Metadata = { title: 'Projects' };

export default async function ProjectsPage() {
  const [me, projects] = await Promise.all([getMe(), getProjects()]);
  return <ProjectDirectory projects={projects} canEdit={me.isHead} />;
}
