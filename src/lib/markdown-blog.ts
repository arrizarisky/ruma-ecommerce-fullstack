export interface BlogSection {
  id: string;
  title: string;
  paragraphs: string[];
  bullets: string[];
}

export interface ParsedBlogContent {
  intro: string;
  sections: BlogSection[];
}

export interface InlineSegment {
  text: string;
  bold?: boolean;
  italic?: boolean;
}

function slugifyHeading(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

/**
 * Safely parses editorial markdown without `dangerouslySetInnerHTML`,
 * supporting `## Heading` sections, `- ` bullet points, and inline `*italic*` / `**bold**`.
 */
export function parseBlogMarkdown(markdown: string): ParsedBlogContent {
  const lines = markdown.split(/\r?\n/);
  const introLines: string[] = [];
  const sections: BlogSection[] = [];
  let currentSection: BlogSection | null = null;
  let paragraphBuffer: string[] = [];

  const flushParagraph = () => {
    const text = paragraphBuffer.join(' ').trim();
    paragraphBuffer = [];
    if (!text) return;
    if (currentSection) {
      currentSection.paragraphs.push(text);
    } else {
      introLines.push(text);
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();

    if (!line) {
      flushParagraph();
      continue;
    }

    if (line.startsWith('## ')) {
      flushParagraph();
      const title = line.replace(/^##\s+/, '').trim();
      currentSection = {
        id: `section-${slugifyHeading(title)}`,
        title,
        paragraphs: [],
        bullets: [],
      };
      sections.push(currentSection);
      continue;
    }

    if (line.startsWith('- ')) {
      flushParagraph();
      const bullet = line.replace(/^-\s+/, '').trim();
      if (currentSection) {
        currentSection.bullets.push(bullet);
      }
      continue;
    }

    paragraphBuffer.push(line);
  }

  flushParagraph();

  return {
    intro: introLines.join(' '),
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
