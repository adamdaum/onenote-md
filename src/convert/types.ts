export interface OneNotePageMetadata {
  title: string;
  notebook?: string;
  section?: string;
  sectionPath?: string;
  created?: string;
  modified?: string;
  oneNotePageId?: string;
  oneNoteSelfUrl?: string;
  oneNoteWebUrl?: string;
  sourceHtmlPath?: string;
}

export interface ConvertOptions {
  metadata: OneNotePageMetadata;
  preset?: 'generic' | 'gbrain';
}

export interface ConvertedPage {
  markdown: string;
  frontmatter: Record<string, unknown>;
  body: string;
}
