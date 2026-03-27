import { parseBulletPoints, cleanMarkdown } from '@/lib/markdown-utils';

interface AnalysisCardProps {
  title: string;
  content: string;
}

export function AnalysisCard({ title, content }: AnalysisCardProps) {
  // Clean the title and content
  const cleanTitle = cleanMarkdown(title);
  
  // Check if content has bullet points
  const lines = content.split('\n').map(line => line.trim()).filter(l => l.length > 0);
  const hasBullets = lines.some(line => line.match(/^[-•*]/));
  
  let contentElements: React.ReactNode;
  
  if (hasBullets) {
    const bullets = parseBulletPoints(content);
    contentElements = (
      <div className="clean-content-bullets">
        {bullets.map((bullet, idx) => (
          <div key={idx} className="clean-content-bullet">
            <span>{bullet}</span>
          </div>
        ))}
      </div>
    );
  } else {
    // Parse as paragraphs
    const paragraphs = content
      .split('\n\n')
      .map(p => cleanMarkdown(p.trim()))
      .filter(p => p.length > 0);
    
    contentElements = (
      <div className="clean-content-section">
        {paragraphs.map((para, idx) => (
          <p key={idx} className="clean-content-paragraph">
            {para}
          </p>
        ))}
      </div>
    );
  }

  return (
    <div className="card mb-4 hover:shadow-md transition-all">
      <div className="flex items-start gap-3 mb-4 pb-4 border-b border-neutral-200">
        <div className="w-1 h-7 bg-gradient-to-b from-primary to-accent rounded-full flex-shrink-0"></div>
        <h3 className="clean-content-title">{cleanTitle}</h3>
      </div>
      <div className="clean-content">
        {contentElements}
      </div>
    </div>
  );
}
