export type User = {
  id: string;
  email: string;
};

export type DirectoryTreeNode = {
  id: string;
  name: string;
  parent_id: string | null;
  children: DirectoryTreeNode[];
};

export type NoteSummary = {
  id: string;
  title: string;
  content_preview: string;
  updated_at: string;
};

export type Note = {
  id: string;
  title: string;
  content: string | null;
  directory_id: string;
  user_id: string;
  created_at: string;
  updated_at: string;
};
