import type { GraphClient } from './client.js';
import type { OneNoteNotebook, OneNotePage, OneNoteSection } from './types.js';

export async function listNotebooks(client: GraphClient): Promise<OneNoteNotebook[]> {
  return client.getAllPages<OneNoteNotebook>('/me/onenote/notebooks?$top=100&$orderby=displayName');
}

export async function listNotebookSections(client: GraphClient, notebookId: string): Promise<OneNoteSection[]> {
  return client.getAllPages<OneNoteSection>(`/me/onenote/notebooks/${encodeURIComponent(notebookId)}/sections?$top=100&$orderby=displayName`);
}

export async function listSectionPages(client: GraphClient, sectionId: string): Promise<OneNotePage[]> {
  return client.getAllPages<OneNotePage>(`/me/onenote/sections/${encodeURIComponent(sectionId)}/pages?$top=100&pagelevel=true&$orderby=lastModifiedDateTime desc`);
}
