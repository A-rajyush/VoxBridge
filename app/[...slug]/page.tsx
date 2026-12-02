import { WorkspaceShell } from '../page';

export default async function CatchAllRoutePage({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const resolved = await params;
  const segments = resolved?.slug || [];
  const lastSegment = (segments[segments.length - 1] || '').toLowerCase();

  if (lastSegment.includes('sandbox')) {
    return <WorkspaceShell initialTab="sandbox" />;
  }
  if (lastSegment.includes('matrix')) {
    return <WorkspaceShell initialTab="matrix" />;
  }
  return <WorkspaceShell initialTab="roadmap" />;
}
