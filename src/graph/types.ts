export interface GraphCollection<T> {
  value: T[];
  '@odata.nextLink'?: string;
}

export interface OneNoteNotebook {
  id: string;
  displayName: string;
  createdDateTime?: string;
  lastModifiedDateTime?: string;
  isDefault?: boolean;
  self?: string;
  links?: {
    oneNoteClientUrl?: { href?: string };
    oneNoteWebUrl?: { href?: string };
  };
}

export interface OneNoteSection {
  id: string;
  displayName: string;
  createdDateTime?: string;
  lastModifiedDateTime?: string;
  self?: string;
}

export interface OneNotePage {
  id: string;
  title: string;
  createdDateTime?: string;
  lastModifiedDateTime?: string;
  level?: number;
  order?: number;
  self?: string;
  links?: {
    oneNoteClientUrl?: { href?: string };
    oneNoteWebUrl?: { href?: string };
  };
}
