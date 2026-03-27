import { parseMessageContent } from '@/lib/markdown-utils';

interface ChatBubbleProps {
  role: 'user' | 'ai';
  content: string;
  isLoading?: boolean;
}

export function ChatBubble({ role, content, isLoading }: ChatBubbleProps) {
  const isUser = role === 'user';
  const sections = parseMessageContent(content);

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4 animate-fadeIn`}>
      <div
        className={`max-w-xs md:max-w-md lg:max-w-lg px-4 py-3 rounded-2xl transition-all ${
          isUser
            ? 'bg-gradient-to-r from-primary to-accent text-white rounded-br-none shadow-md'
            : 'bg-neutral-100 text-text-primary rounded-bl-none border border-neutral-200 shadow-soft'
        }`}
      >
        {isLoading ? (
          <div className="flex gap-2 items-center">
            <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '100ms' }}></div>
            <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '200ms' }}></div>
          </div>
        ) : sections.length > 0 ? (
          <div className="chat-message-content">
            {sections.map((section, idx) => {
              if (section.type === 'paragraph') {
                return (
                  <p key={idx} className="chat-message-paragraph">
                    {section.content}
                  </p>
                );
              } else {
                return (
                  <div key={idx} className="chat-message-bullets">
                    {(section.content as string[]).map((bullet, bidx) => (
                      <div key={bidx} className="chat-message-bullet">
                        <span>{bullet}</span>
                      </div>
                    ))}
                  </div>
                );
              }
            })}
          </div>
        ) : (
          <p className="text-sm">{content}</p>
        )}
      </div>
    </div>
  );
}
