import { useState, useRef, useEffect } from 'react';
import { X, Send } from 'lucide-react';
import GlassSurface from '@/components/GlassSurface';
import GlassButton from '@/components/GlassButton';
import { useChat } from '../hooks/useChat';
import { cn } from '@/lib/utils';

interface ChatPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ChatPanel({ isOpen, onClose }: ChatPanelProps) {
  const { messages, sendMessage } = useChat();
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    await sendMessage(inputValue);
    setInputValue('');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed right-0 top-16 bottom-0 w-96 z-40 p-4 pb-28">
      <GlassSurface
        blur="xl"
        opacity="heavy"
        border
        rounded="2xl"
        shadow
        className="h-full flex flex-col"
      >
        {/* Header */}
        <div className="p-4 border-b border-secondary/10">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-obsidian">Chat</h3>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-secondary/10 transition-colors text-obsidian/70 hover:text-obsidian"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.length === 0 ? (
            <div className="h-full flex items-center justify-center">
              <p className="text-obsidian/50 text-sm text-center">
                No messages yet.<br />Start the conversation!
              </p>
            </div>
          ) : (
            <>
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={cn(
                    "flex flex-col gap-1",
                    message.sender && "animate-fade-in"
                  )}
                >
                  <div className="flex items-baseline gap-2">
                    <span className="text-xs font-medium text-primary">
                      {message.senderName}
                    </span>
                    <span className="text-xs text-obsidian/40">
                      {new Date(message.time).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  <div className="glass-morphism neo-blur rounded-lg px-3 py-2 border border-secondary/10">
                    <p className="text-sm text-obsidian/90 break-words">
                      {message.message}
                    </p>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* Input */}
        <div className="p-4 border-t border-secondary/10">
          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 px-4 py-2.5 rounded-lg glass-morphism neo-blur border border-secondary/20 text-obsidian placeholder-obsidian/40 focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm"
            />
            <button
              type="submit"
              disabled={!inputValue.trim()}
              className={cn(
                "w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-200",
                inputValue.trim()
                  ? "bg-primary hover:bg-primary/80 text-obsidian"
                  : "glass-morphism neo-blur text-obsidian/40 cursor-not-allowed"
              )}
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </GlassSurface>
    </div>
  );
}
