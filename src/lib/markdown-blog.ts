export type BlogSectionBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'subheading'; text: string }
  | { type: 'bullets'; items: string[] };

export interface BlogSection {
  id: string;
  title: string;
  paragraphs: string[];
  bullets: string[];
  blocks: BlogSectionBlock[];
}

export interface ParsedBlogContent {
  intro: string;
  introParagraphs: string[];
  introBullets: string[];
  sections: BlogSection[];
}

export interface InlineSegment {
  text: string;
  bold?: boolean;
  italic?: boolean;
}

function slugifyHeading(title: string): string {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-') || 'bagian'
  );
}

/**
 * Safely parses editorial markdown without `dangerouslySetInnerHTML`,
 * supporting `## Heading` sections, `### Subheading`, `- ` / `* ` bullet lists,
 * blank-line paragraph separation, and inline `*italic*` / `**bold**`.
 */
export function parseBlogMarkdown(markdown: string): ParsedBlogContent {
  const lines = markdown.split(/\r?\n/);
  const introParagraphs: string[] = [];
  const introBullets: string[] = [];
  const sections: BlogSection[] = [];
  let currentSection: BlogSection | null = null;
  let paragraphBuffer: string[] = [];
  let pendingBullets: string[] = [];

  const flushParagraph = () => {
    const text = paragraphBuffer.join(' ').trim();
    paragraphBuffer = [];
    if (!text) return;
    if (currentSection) {
      currentSection.paragraphs.push(text);
      currentSection.blocks.push({ type: 'paragraph', text });
    } else {
      introParagraphs.push(text);
    }
  };

  const flushBullets = () => {
    if (pendingBullets.length === 0) return;
    const items = [...pendingBullets];
    pendingBullets = [];
    if (currentSection) {
      currentSection.bullets.push(...items);
      currentSection.blocks.push({ type: 'bullets', items });
    } else {
      introBullets.push(...items);
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();

    if (!line) {
      flushParagraph();
      flushBullets();
      continue;
    }

    if (line.startsWith('## ') || line.startsWith('# ')) {
      flushParagraph();
      flushBullets();
      const title = line.replace(/^#{1,2}\s+/, '').trim();
      if (!title) continue;
      currentSection = {
        id: `section-${slugifyHeading(title)}-${sections.length + 1}`,
        title,
        paragraphs: [],
        bullets: [],
        blocks: [],
      };
      sections.push(currentSection);
      continue;
    }

    if (line.startsWith('### ')) {
      flushParagraph();
      flushBullets();
      const subTitle = line.replace(/^###\s+/, '').trim();
      if (!subTitle) continue;
      if (currentSection) {
        currentSection.blocks.push({ type: 'subheading', text: subTitle });
      } else {
        currentSection = {
          id: `section-${slugifyHeading(subTitle)}-${sections.length + 1}`,
          title: subTitle,
          paragraphs: [],
          bullets: [],
          blocks: [],
        };
        sections.push(currentSection);
      }
      continue;
    }

    if (line.startsWith('- ') || line.startsWith('* ')) {
      flushParagraph();
      const bullet = line.replace(/^[-*]\s+/, '').trim();
      if (bullet) {
        pendingBullets.push(bullet);
      }
      continue;
    }

    flushBullets();
    paragraphBuffer.push(line);
  }

  flushParagraph();
  flushBullets();

  return {
    intro: introParagraphs.join('\n\n'),
    introParagraphs,
    introBullets,
    sections,
  };
}

export function parseInlineFormatting(text: string): InlineSegment[] {
  const segments: InlineSegment[] = [];
  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ text: text.slice(lastIndex, match.index) });
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      segments.push({ text: token.slice(2, -2), bold: true });
    } else if (token.startsWith('*') && token.endsWith('*')) {
      segments.push({ text: token.slice(1, -1), italic: true });
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    segments.push({ text: text.slice(lastIndex) });
  }

  return segments;
}
