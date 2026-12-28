// What lscs-docs-api answers with.

export type Me = { name: string; isHead: boolean };
export type Access = 'tech' | 'heads';
export type NavItem = { href: string; label: string; access: Access };
export type Heading = { id: string; text: string; depth: number };
export type Doc = {
  title: string;
  description: string;
  version?: string;
  edition?: string;
  owner?: string;
  original?: string;
  access: Access;
  /** Path inside docs/, such as "manuals/backend.md". */
  file: string;
  /** Address on the site, such as "/manuals/backend". */
  href: string;
  body: string;
  headings: Heading[];
};
/** One section of a page. */
export type SearchResult = { href: string; page: string; heading: string; excerpt: string };

export type Project = {
  slug: string;
  name: string;
  status: string;
  type: string;
  description: string;
  owner: string | null;
  link: string | null;
  repos: string[];
  privateRepos: string[];
  notes: string | null;
  changedBy: string | null;
  changedAt: string | null;
};
