/**
 * Utility functions to clean and format AI-generated markdown responses
 * Removes markdown syntax and structures content into readable UI sections
 */

/**
 * Removes markdown syntax from text
 * @param text - Text possibly containing markdown
 * @returns Cleaned text without markdown symbols
 */
export function cleanMarkdown(text: string): string {
  return text
    // Remove bold markers (**)
    .replace(/\*\*/g, '')
    // Remove italic markers (*)
    .replace(/\*/g, '')
    // Remove backslashes used for escaping
    .replace(/\\/g, '')
    // Remove code backticks
    .replace(/`/g, '')
    // Clean up multiple spaces
    .replace(/  +/g, ' ')
    .trim();
}

/**
 * Converts bullet points with dashes to clean line array
 * @param text - Text with dash-based bullets
 * @returns Array of clean bullet points
 */
export function parseBulletPoints(text: string): string[] {
  return text
    .split('\n')
    .map(line => {
      // Remove leading dashes and asterisks used as bullets
      line = line.replace(/^[\s\-*•]+/, '').trim();
      // Clean markdown from the line
      return cleanMarkdown(line);
    })
    .filter(line => line.length > 0);
}

/**
 * Parses a response into structured sections
 * Looks for section headers and organizes content
 */
export function parseStructuredResponse(text: string) {
  const sections: Record<string, string[]> = {};
  let currentSection = 'general';
  let currentContent: string[] = [];

  const lines = text.split('\n');

  for (const line of lines) {
    const trimmedLine = line.trim();

    // Skip empty lines
    if (!trimmedLine) continue;

    // Check if this is a section header
    const headerMatch = trimmedLine.match(
      /^(?:\d+\.|###|##|#)?\s*(.+?)(?::)?$/
    );
    const isLikelyHeader =
      trimmedLine.length < 50 &&
      !trimmedLine.startsWith('-') &&
      !trimmedLine.startsWith('*');

    // Common section keywords
    const sectionKeywords = [
      'performance',
      'summary',
      'strength',
      'weak',
      'area',
      'recommendation',
      'reading',
      'plan',
      'study',
      'focus',
      'priority',
      'action',
      'improve',
      'day',
      'hour',
      'session',
      'topic',
      'goal',
      'objective'
    ];

    if (
      isLikelyHeader &&
      sectionKeywords.some(keyword =>
        trimmedLine.toLowerCase().includes(keyword)
      )
    ) {
      // Save current section
      if (currentContent.length > 0) {
        sections[currentSection] = currentContent;
        currentContent = [];
      }
      // Start new section
      currentSection = cleanMarkdown(trimmedLine);
    } else {
      // Add to current content
      if (
        trimmedLine.startsWith('-') ||
        trimmedLine.startsWith('*') ||
        trimmedLine.startsWith('•')
      ) {
        // It's a bullet point
        currentContent.push(
          cleanMarkdown(trimmedLine.replace(/^[\-*•]+\s*/, ''))
        );
      } else {
        // Regular content
        currentContent.push(cleanMarkdown(trimmedLine));
      }
    }
  }

  // Save last section
  if (currentContent.length > 0) {
    sections[currentSection] = currentContent;
  }

  return sections;
}

/**
 * Highlights important values in text (scores, GPAs, times)
 * Returns JSX-ready text with highlighted spans
 */
export function highlightValues(text: string): Array<string | { type: 'highlight'; value: string }> {
  const parts: Array<string | { type: 'highlight'; value: string }> = [];
  const regex = /(\d+\.?\d*(?:\/\d+)?|\d+\s*(?:hours?|hrs?|days?|weeks?))/gi;

  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    // Add text before match
    if (match.index > lastIndex) {
      parts.push(text.substring(lastIndex, match.index));
    }
    // Add highlighted match
    parts.push({
      type: 'highlight',
      value: match[0]
    });
    lastIndex = regex.lastIndex;
  }

  // Add remaining text
  if (lastIndex < text.length) {
    parts.push(text.substring(lastIndex));
  }

  return parts;
}

/**
 * Formats a complete AI response into a clean, structured format
 * Used for results page analysis cards
 */
export function formatAnalysisResponse(response: string) {
  const sections = parseStructuredResponse(response);
  const formatted: Record<string, { title: string; points: string[] }> = {};

  for (const [key, content] of Object.entries(sections)) {
    // Normalize key to title
    const title = key
      .replace(/^[\d.]+\s*/, '') // Remove numbering
      .replace(/:/g, '') // Remove colons
      .replace(/^#+ /, '') // Remove markdown headers
      .split(/(?=[A-Z])|_|-/)
      .join(' ')
      .trim();

    formatted[key] = {
      title,
      points: content
    };
  }

  return formatted;
}

/**
 * Cleans chat message content
 * Removes markdown and returns clean text
 */
export function cleanChatMessage(message: string): string {
  let cleaned = cleanMarkdown(message);

  // Convert dash bullets to proper format (just remove them, content will be styled)
  cleaned = cleaned
    .split('\n')
    .map(line => {
      return line.replace(/^\s*-\s*/, '').trim();
    })
    .join('\n')
    .trim();

  return cleaned;
}

/**
 * Splits a message into paragraphs and bullet sections
 * Returns structured data for rendering
 */
export function parseMessageContent(
  message: string
): Array<{ type: 'paragraph' | 'bullets'; content: string | string[] }> {
  const cleaned = cleanChatMessage(message);
  const sections: Array<{ type: 'paragraph' | 'bullets'; content: string | string[] }> = [];

  const paragraphs = cleaned.split('\n\n');

  for (const para of paragraphs) {
    // Check if this paragraph contains bullets
    const lines = para.split('\n');
    const hasBullets = lines.some(line => line.trim().match(/^[-•*]/));

    if (hasBullets) {
      // Parse as bullets
      const bullets = lines
        .map(line => line.replace(/^[\s-•*]+/, '').trim())
        .filter(line => line.length > 0);
      if (bullets.length > 0) {
        sections.push({
          type: 'bullets',
          content: bullets
        });
      }
    } else {
      // Parse as paragraph
      const text = para.trim();
      if (text.length > 0) {
        sections.push({
          type: 'paragraph',
          content: text
        });
      }
    }
  }

  return sections;
}
