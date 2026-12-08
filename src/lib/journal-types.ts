export type ProjectStatus = 'completed' | 'wip';

export interface ProjectSummary {
  slug: string;
  title: string;
  status: ProjectStatus;
  summary: string;
  tags: string[];
  hero: string | null;
  license: string;
  firmware: string | null;
  example: boolean;
  updated: string;
  url: string;
}

export interface ProjectsIndex {
  $schema: string;
  schemaVersion: 1;
  generatedFrom: string;
  projects: ProjectSummary[];
}

export interface JournalEntry {
  filename: string;
  date: string;
  title: string;
  topic: string;
  evidence: string;
  generated: boolean;
  unverified: string;
  body: string;
}

export interface JournalProject extends ProjectSummary {
  $schema: string;
  schemaVersion: 1;
  overview: string;
  bom: string;
  remixPrompts: string;
  printFiles: string;
  agentEntry: string;
  agentMarkdown: string;
  journal: JournalEntry[];
}

export function statusLabel(status: ProjectStatus): string {
  return status === 'completed' ? 'Completed' : 'Work in progress';
}
