'use client';

import { useEffect, useId, useState } from 'react';
import { diagramLabels } from '@/lib/diagram';

// Drawn like the site's cards. These are the site's own colors, so diagrams follow light and dark.
const CARD_STYLE = `
  .node rect, .node polygon { fill: var(--card); stroke: var(--diagram-border); stroke-width: 1px; }
  .node rect { rx: 8px; ry: 8px; }
  .nodeLabel, .edgeLabel { color: var(--card-foreground); font-weight: 500; }
  .edgePaths .path, .flowchart-link { stroke: var(--diagram-line); stroke-width: 1.5px; }
  .marker, .marker path { fill: var(--diagram-line); stroke: var(--diagram-line); }
  .edgeLabel, .edgeLabel p, .labelBkg { background-color: var(--background); }
  .edgeLabel p { padding: 0 4px; color: var(--muted-foreground); }
`;

/** Draws a Mermaid diagram. Until it's ready, or if it can't be drawn, its source is shown. */
export function Diagram({ source }: { source: string }) {
  const id = `diagram-${useId().replaceAll(/[^a-zA-Z0-9]/g, '')}`;
  const [svg, setSvg] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let current = true;
    const draw = async () => {
      // Loaded only on pages with a diagram, because it's large.
      const { default: mermaid } = await import('mermaid');
      // Labels are measured before they're drawn, so the real font has to be ready.
      await document.fonts.ready;
      const { fontFamily } = getComputedStyle(document.body);
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: 'strict',
        theme: 'base',
        look: 'classic',
        themeVariables: { fontFamily, fontSize: '13px' },
        themeCSS: CARD_STYLE,
        flowchart: {
          // Keeps the text readable. Wide diagrams scroll sideways.
          useMaxWidth: false,
          curve: 'rounded',
          nodeSpacing: 24,
          rankSpacing: 28,
          padding: 8,
          minNodeWidth: 0,
          wrappingWidth: 130,
        },
      });
      const drawn = await mermaid.render(id, source);
      if (current) setSvg(drawn.svg);
    };
    draw().catch(() => {
      if (current) setFailed(true);
    });
    return () => {
      current = false;
    };
  }, [id, source]);

  if (svg === null) {
    return (
      <figure>
        {failed && <figcaption role="alert">This diagram couldn’t be drawn. Its steps:</figcaption>}
        <pre tabIndex={0}>
          <code>{source}</code>
        </pre>
      </figure>
    );
  }
  return (
    <div
      role="img"
      aria-label={`Diagram: ${diagramLabels(source).join(', ')}`}
      tabIndex={0}
      className="diagram"
      // Mermaid's strict mode cleans the labels, and pages are reviewed before they're merged.
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
