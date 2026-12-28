/** The words inside a Mermaid flowchart's boxes, for search and screen readers. */
export const diagramLabels = (source: string): string[] =>
  [...source.matchAll(/"([^"]*)"/g)].map((match) =>
    (match[1] ?? '').replaceAll(/<br\s*\/?>/g, ' '),
  );
