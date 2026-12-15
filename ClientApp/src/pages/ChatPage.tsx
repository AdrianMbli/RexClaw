import { useState, useRef, useEffect, useCallback } from 'react';
import {
  Send, Mic, Paperclip,
  Bot, User, Sparkles,
  Loader2, Copy
} from 'lucide-react';
import { useAuth } from '../App';

interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  isStreaming?: boolean;
}

interface LLMConfig {
  provider: string;
  apiKey: string;
  baseUrl: string;
  model: string;
  temperature: number;
  maxTokens: number;
}

interface ChatRequest {
  messages: { role: string; content: string }[];
  model?: string;
  baseUrl?: string;
  apiKey?: string;
  maxTokens?: number;
  temperature?: number;
  stream?: boolean;
}

const ChatPage: React.FC = () => {
  const { user: _user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [model, setModel] = useState('claude-3-5-sonnet-20240620');
  const [llmConfig, setLlmConfig] = useState<LLMConfig | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const models = [
    'claude-3-5-sonnet-20240620',
    'claude-3-5-haiku-20241022',
    'claude-3-opus-20240229',
    'gpt-4o',
    'gpt-4o-mini',
    'gemini-1.5-pro',
    'local-llm'
  ];

  // Load LLM config from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('ai-desktop-web-settings');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.llm) {
          setLlmConfig(parsed.llm);
          setModel(parsed.llm.model || 'claude-3-5-sonnet-20240620');
        }
      } catch (e) {
        console.error('Failed to parse settings:', e);
      }
    }
  }, []);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date()
    };

    setInput('');
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    const assistantMessage: Message = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: '',
      timestamp: new Date(),
      isStreaming: true
    };

    setMessages(prev => [...prev, assistantMessage]);

    try {
      // Build request payload from settings
      const requestPayload: ChatRequest = {
        messages: [...messages, userMessage].map(m => ({ role: m.role, content: m.content })),
        model: llmConfig?.model || model,
        baseUrl: llmConfig?.baseUrl,
        apiKey: llmConfig?.apiKey,
        maxTokens: llmConfig?.maxTokens,
        temperature: llmConfig?.temperature,
        stream: false
      };

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestPayload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to get AI response');
      }

      // Handle OpenAI-compatible response format
      let aiContent = '';
      if (data.choices && data.choices[0]?.message?.content) {
        aiContent = data.choices[0].message.content;
      } else if (data.content) {
        aiContent = data.content;
      } else if (typeof data === 'string') {
        aiContent = data;
      } else {
        aiContent = JSON.stringify(data);
      }

      // Update assistant message with response
      setMessages(prev => prev.map(msg =>
        msg.id === assistantMessage.id
          ? { ...msg, content: aiContent, isStreaming: false }
          : msg
      ));
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to get AI response';

      // Update assistant message with error
      setMessages(prev => prev.map(msg =>
        msg.id === assistantMessage.id
          ? { ...msg, content: `Error: ${errorMessage}`, isStreaming: false }
          : msg
      ));
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const adjustTextareaHeight = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 200) + 'px';
    }
  };

  const copyMessage = (content: string) => {
    navigator.clipboard.writeText(content);
    // Toast would be shown here
  };

  const formatMessage = (content: string) => {
    // Simple markdown-like formatting
    return content
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>')
      .replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>')
      .replace(/\n/g, '<br>');
  };

  return (
    <div className="chat-page">
      <div className="chat-header">
        <h1 className="chat-title">
          <Sparkles className="w-6 h-6 inline-block mr-2 text-accent" />
          AI Chat
        </h1>
        <div className="chat-model-selector">
          <select
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className="model-select"
            aria-label="Select AI model"
          >
            {models.map(m => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="chat-messages" role="log" aria-live="polite" aria-label="Chat messages">
        {messages.length === 0 && (
          <div className="empty-state flex-1">
            <Bot className="empty-state-icon w-20 h-20" />
            <h2 className="empty-state-title">Start a Conversation</h2>
            <p className="empty-state-description">
              Ask me anything! I can help with coding, writing, analysis,
              creative tasks, and much more.
            </p>
          </div>
        )}

        {messages.map((message) => (
          <div
            key={message.id}
            className={`message ${message.role}`}
            data-testid={`message-${message.role}`}
          >
            <div className="message-avatar" aria-hidden="true">
              {message.role === 'user' ? (
                <User className="w-5 h-5" />
              ) : (
                <Bot className="w-5 h-5" />
              )}
            </div>
            <div className="message-content">
              <div
                className="message-bubble"
                dangerouslySetInnerHTML={{ __html: formatMessage(message.content) }}
              />
              <div className="message-time">
                {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                {message.isStreaming && (
                  <Loader2 className="w-3 h-3 inline-block ml-2 animate-spin" />
                )}
              </div>
              {message.role === 'assistant' && !message.isStreaming && (
                <div className="flex items-center gap-2 mt-2">
                  <button
                    className="btn btn-ghost btn-icon text-xs"
                    onClick={() => copyMessage(message.content)}
                    aria-label="Copy message"
                  >
                    <Copy className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="chat-input-container">
        <form onSubmit={handleSend} className="chat-input-wrapper">
          <div className="chat-input-main">
            <div className="chat-input-left">
              <button
                type="button"
                className="btn btn-ghost btn-icon"
                aria-label="Attach file"
                disabled={isLoading}
              >
                <Paperclip className="w-5 h-5" />
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-icon"
                aria-label="Voice input"
                disabled={isLoading}
              >
                <Mic className="w-5 h-5" />
              </button>
            </div>

            <textarea
              ref={textareaRef}
              className="chat-input-textarea"
              placeholder="Message AI Desktop... (Shift+Enter for new line)"
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                setTimeout(adjustTextareaHeight, 0);
              }}
              onKeyDown={handleKeyDown}
              disabled={isLoading}
              rows={1}
              aria-label="Chat input"
            />

            <div className="chat-input-actions">
              <div className="chat-input-left">
                <span className="text-xs text-text-muted">
                  {model}
                </span>
              </div>
              <div className="chat-input-right">
                <button
                  type="submit"
                  className="chat-send-btn"
                  disabled={!input.trim() || isLoading}
                  aria-label="Send message"
                >
                  {isLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Send className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChatPage;