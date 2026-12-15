import { useState, useEffect } from 'react';
import {
  FilePlus, FileCode, FileText, Image,
  Download, Trash2, Eye, Copy,
  Search, MoreVertical, Loader2,
  ChevronRight, Clock, Tag,
  Code2, FileJson, FileSpreadsheet, X
} from 'lucide-react';

interface Artifact {
  id: string;
  name: string;
  description: string;
  type: 'code' | 'document' | 'image' | 'json' | 'markdown' | 'csv' | 'other';
  content: string;
  language?: string;
  size: string;
  createdAt: Date;
  updatedAt: Date;
  tags: string[];
  isPinned: boolean;
}

const mockArtifacts: Artifact[] = [
  {
    id: '1',
    name: 'MainWindow.xaml.cs',
    description: 'Main WPF window code-behind with AI chat, Roblox control, and custom chrome',
    type: 'code',
    content: `// MainWindow.xaml.cs - AI Desktop WPF Application
using System;
using System.Windows;
using Anthropic.SDK;

namespace AI_Desktop_CSharp
{
    public partial class MainWindow : Window
    {
        private readonly AnthropicClient _client;

        public MainWindow()
        {
            InitializeComponent();
            _client = new AnthropicClient(Environment.GetEnvironmentVariable("ANTHROPIC_API_KEY"));
        }

        private async void SendMessage_Click(object sender, RoutedEventArgs e)
        {
            var response = await _client.Messages.CreateAsync(new MessageCreateParams
            {
                Model = "claude-3-5-sonnet-20240620",
                MaxTokens = 4096,
                Messages = new[] { new Message("user", ChatInput.Text) }
            });

            ChatHistory.Items.Add($"AI: {response.Content[0].Text}");
        }
    }
}`,
    language: 'csharp',
    size: '12.4 KB',
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-15'),
    tags: ['wpf', 'csharp', 'ai', 'main-window'],
    isPinned: true
  },
  {
    id: '2',
    name: 'ChatPage.tsx',
    description: 'React chat component with streaming responses and model selection',
    type: 'code',
    content: `import { useState, useRef, useEffect, useCallback } from 'react';
import { Send, Mic, Paperclip, Plus, Bot, User, Copy, Check, ChevronDown, Settings, Sparkles, Loader2, X, Code, Copy as CopyIcon } from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  isStreaming?: boolean;
}

const ChatPage: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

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

    // Call API endpoint
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: [...messages, userMessage] })
    });

    // Handle streaming response...
  };

  return (
    <div className="chat-page">
      {/* Chat UI */}
    </div>
  );
};

export default ChatPage;`,
    language: 'tsx',
    size: '8.7 KB',
    createdAt: new Date('2024-01-12'),
    updatedAt: new Date('2024-01-14'),
    tags: ['react', 'typescript', 'chat', 'ai'],
    isPinned: true
  },
  {
    id: '3',
    name: 'API_Specification.md',
    description: 'Complete API specification for AI Desktop web backend',
    type: 'markdown',
    content: `# AI Desktop Web API Specification

## Authentication

### POST /api/auth/register
Register a new user account.

**Request:**
\`\`\`json
{
  "email": "user@example.com",
  "password": "securePassword123",
  "username": "username"
}
\`\`\`

**Response:**
\`\`\`json
{
  "success": true,
  "token": "jwt_token_here",
  "user": { "id": "1", "email": "user@example.com", "username": "username" }
}
\`\`\`

### POST /api/auth/login
Login with email and password.

### GET /api/auth/discord
Initiate Discord OAuth2 flow.

### GET /api/auth/discord/callback
Handle Discord OAuth callback.

## Chat

### POST /api/chat
Send chat messages to AI model.

**Request:**
\`\`\`json
{
  "messages": [
    { "role": "user", "content": "Hello!" }
  ],
  "model": "claude-3-5-sonnet-20240620",
  "temperature": 0.7,
  "maxTokens": 4096
}
\`\`\`

**Response:** Streaming Server-Sent Events

## LLM Configuration

### GET /api/llm/config
Get current LLM configuration.

### POST /api/llm/config
Update LLM configuration.

### POST /api/llm/test
Test LLM connection.

## Desktop Integration

### POST /api/desktop/exchange
Exchange authorization code for desktop app.

### GET /api/desktop/status
Check desktop app connection status.`,
    language: 'markdown',
    size: '15.2 KB',
    createdAt: new Date('2024-01-08'),
    updatedAt: new Date('2024-01-13'),
    tags: ['api', 'specification', 'documentation', 'backend'],
    isPinned: false
  },
  {
    id: '4',
    name: 'theme-config.json',
    description: 'Dark theme configuration matching WPF desktop app colors',
    type: 'json',
    content: `{
  "name": "AI Desktop Dark",
  "version": "1.0.0",
  "colors": {
    "background": {
      "primary": "#1a1a2e",
      "secondary": "#16213e",
      "tertiary": "#0f3460",
      "card": "#1e1e2e",
      "hover": "#25253e"
    },
    "accent": {
      "primary": "#d94a4a",
      "secondary": "#c98b5d",
      "tertiary": "#ff6b6b",
      "muted": "#d94a4a40"
    },
    "text": {
      "primary": "#eaeaea",
      "secondary": "#b0b0b0",
      "muted": "#888888",
      "inverse": "#1a1a2e"
    },
    "border": {
      "primary": "#2a2a4a",
      "secondary": "#3a3a5a",
      "focus": "#d94a4a"
    },
    "status": {
      "success": "#4ade80",
      "warning": "#fbbf24",
      "error": "#f87171",
      "info": "#60a5fa"
    }
  },
  "spacing": {
    "xs": "4px",
    "sm": "8px",
    "md": "16px",
    "lg": "24px",
    "xl": "32px"
  },
  "borderRadius": {
    "sm": "4px",
    "md": "8px",
    "lg": "12px",
    "xl": "16px",
    "full": "9999px"
  },
  "shadows": {
    "sm": "0 1px 2px rgba(0,0,0,0.3)",
    "md": "0 4px 6px rgba(0,0,0,0.4)",
    "lg": "0 10px 15px rgba(0,0,0,0.5)",
    "xl": "0 20px 25px rgba(0,0,0,0.6)"
  },
  "transitions": {
    "fast": "150ms ease",
    "normal": "250ms ease",
    "slow": "350ms ease"
  }
}`,
    language: 'json',
    size: '3.8 KB',
    createdAt: new Date('2024-01-05'),
    updatedAt: new Date('2024-01-11'),
    tags: ['theme', 'config', 'json', 'design-system'],
    isPinned: false
  },
  {
    id: '5',
    name: 'signops-integration.cs',
    description: 'SignOps SMTP email service integration for desktop app',
    type: 'code',
    content: `using System;
using System.Net.Http;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;

namespace AI_Desktop_CSharp.Services
{
    public class SignOpsEmailService
    {
        private readonly HttpClient _httpClient;
        private readonly string _apiKey;
        private readonly string _baseUrl;

        public SignOpsEmailService(string apiKey, string baseUrl = "https://api.signops.dev")
        {
            _apiKey = apiKey;
            _baseUrl = baseUrl.TrimEnd('/');
            _httpClient = new HttpClient();
            _httpClient.DefaultRequestHeaders.Add("Authorization", $"Bearer {_apiKey}");
            _httpClient.DefaultRequestHeaders.Add("Accept", "application/json");
        }

        public async Task<bool> SendEmailAsync(string to, string subject, string htmlBody, string textBody = null)
        {
            var payload = new
            {
                to = new[] { to },
                subject = subject,
                html = htmlBody,
                text = textBody ?? StripHtml(htmlBody)
            };

            var json = JsonSerializer.Serialize(payload);
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            var response = await _httpClient.PostAsync($"{_baseUrl}/v1/email/send", content);

            if (response.IsSuccessStatusCode)
            {
                var result = await response.Content.ReadAsStringAsync();
                var data = JsonSerializer.Deserialize<SignOpsResponse>(result);
                return data?.Success == true;
            }

            return false;
        }

        public async Task<bool> SendVerificationEmailAsync(string email, string code)
        {
            var htmlBody = $@"
                <div style='font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;'>
                    <div style='background: #1a1a2e; padding: 32px; border-radius: 12px 12px 0 0;'>
                        <h1 style='color: #d94a4a; margin: 0;'>AI Desktop</h1>
                    </div>
                    <div style='background: #16213e; padding: 32px; border-radius: 0 0 12px 12px;'>
                        <h2 style='color: #eaeaea;'>Verify Your Email</h2>
                        <p style='color: #b0b0b0;'>Your verification code is:</p>
                        <div style='background: #0f3460; padding: 16px; border-radius: 8px; text-align: center; margin: 24px 0;'>
                            <span style='font-size: 32px; font-weight: bold; color: #d94a4a; letter-spacing: 4px;'>{code}</span>
                        </div>
                        <p style='color: #888; font-size: 14px;'>This code expires in 15 minutes.</p>
                    </div>
                </div>";

            return await SendEmailAsync(email, "AI Desktop - Email Verification", htmlBody);
        }

        private string StripHtml(string html)
        {
            return System.Text.RegularExpressions.Regex.Replace(html, "<.*?>", string.Empty);
        }

        private class SignOpsResponse
        {
            public bool Success { get; set; }
            public string Message { get; set; }
            public string MessageId { get; set; }
        }
    }
}`,
    language: 'csharp',
    size: '5.4 KB',
    createdAt: new Date('2024-01-11'),
    updatedAt: new Date('2024-01-15'),
    tags: ['email', 'signops', 'smtp', 'service'],
    isPinned: true
  },
  {
    id: '6',
    name: 'discord-oauth-flow.md',
    description: 'Documentation for Discord OAuth2 flow with desktop app integration',
    type: 'markdown',
    content: `# Discord OAuth2 Integration

## Overview

This document describes the OAuth2 flow for authenticating users via Discord in both the web and desktop versions of AI Desktop.

## Web Flow

1. User clicks "Login with Discord" on web
2. Redirects to Discord authorization URL
3. User authorizes application
4. Discord redirects to \`https://rexclaw.onrender.com/auth/discord/callback\`
5. Backend exchanges code for access token
6. Fetches user info from Discord API
7. Creates/updates user in database
8. Issues JWT token
9. Redirects to dashboard

## Desktop Flow

1. User clicks "Login with Discord" in desktop app
2. Desktop app opens system browser to \`https://rexclaw.onrender.com/auth/discord?desktop=true\`
3. User authorizes application
4. Discord redirects to \`https://rexclaw.onrender.com/auth/discord/callback\`
5. Backend exchanges code for access token
6. Fetches user info from Discord API
7. Creates/updates user in database
8. Generates one-time authorization code
9. Redirects to custom protocol: \`ai-desktop://auth?code={auth_code}\`
10. Desktop app (registered for protocol) receives code
11. Desktop app calls \`POST /api/desktop/exchange\` with code
12. Backend validates code, returns JWT + user data
13. Desktop app stores token, logs in user

## Configuration

### Environment Variables

\`\`\`env
DISCORD_CLIENT_ID=your_client_id
DISCORD_CLIENT_SECRET=your_client_secret
DISCORD_REDIRECT_URI=https://rexclaw.onrender.com/auth/discord/callback
WEB_API_URL=https://rexclaw.onrender.com
\`\`\`

### Discord Developer Portal Settings

- **Redirect URI:** \`https://rexclaw.onrender.com/auth/discord/callback\`
- **Scopes:** \`identify email\`
- **Permissions:** None required

## Custom Protocol Registration

### Windows (Desktop App)

Registry key: \`HKEY_CURRENT_USER\\Software\\Classes\\ai-desktop\`

\`\`\`reg
[HKEY_CURRENT_USER\Software\Classes\ai-desktop]
@="URL:AI Desktop Protocol"
"URL Protocol"=""

[HKEY_CURRENT_USER\Software\Classes\ai-desktop\shell\open\command]
@="\"C:\\\\Path\\\\To\\\\AI-Desktop-CSharp.exe\" \"%1\""
\`\`\`

## API Endpoints

### GET /api/auth/discord?desktop={bool}
Initiates Discord OAuth flow. If \`desktop=true\`, generates desktop auth code after callback.

### GET /api/auth/discord/callback
Handles Discord callback. Exchanges code for token, gets user info.

### POST /api/desktop/exchange
Exchanges desktop auth code for JWT token.

**Request:**
\`\`\`json
{ "code": "desktop_auth_code_here" }
\`\`\`

**Response:**
\`\`\`json
{
  "success": true,
  "token": "jwt_token",
  "user": { "id": "1", "username": "user", "email": "user@example.com" }
}
\`\`\`

## Security Considerations

- State parameter used to prevent CSRF
- PKCE not required for confidential client
- Desktop auth codes are single-use, expire in 5 minutes
- JWT tokens expire in 7 days (refreshable)
- All communication over HTTPS`,
    language: 'markdown',
    size: '6.2 KB',
    createdAt: new Date('2024-01-09'),
    updatedAt: new Date('2024-01-14'),
    tags: ['oauth', 'discord', 'authentication', 'desktop', 'web'],
    isPinned: false
  }
];

const typeIcons = {
  code: Code2,
  document: FileText,
  image: Image,
  json: FileJson,
  markdown: FileText,
  csv: FileSpreadsheet,
  other: FileText
};

const typeColors = {
  code: 'text-purple-400',
  document: 'text-green-400',
  image: 'text-pink-400',
  json: 'text-yellow-400',
  markdown: 'text-blue-400',
  csv: 'text-orange-400',
  other: 'text-text-muted'
};

const TypeIconComponent: React.FC<{ type: Artifact['type']; size: string }> = ({ type, size }) => {
  const Icon = typeIcons[type];
  return <Icon className={`${size} ${typeColors[type]}`} />;
};

const ArtifactsPage: React.FC = () => {
  const [artifacts, setArtifacts] = useState<Artifact[]>(mockArtifacts);
  const [filteredArtifacts, setFilteredArtifacts] = useState<Artifact[]>(mockArtifacts);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTypeFilter, setActiveTypeFilter] = useState<string>('all');
  const [selectedArtifact, setSelectedArtifact] = useState<Artifact | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newArtifact, setNewArtifact] = useState({
    name: '',
    description: '',
    type: 'code' as Artifact['type'],
    content: '',
    language: '',
    tags: '' as string
  });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('ai-desktop-web-artifacts');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setArtifacts(parsed);
        setFilteredArtifacts(parsed);
      } catch (e) {
        console.error('Failed to parse artifacts:', e);
      }
    }
  }, []);

  const saveArtifacts = (updatedArtifacts: Artifact[]) => {
    setArtifacts(updatedArtifacts);
    setFilteredArtifacts(updatedArtifacts);
    localStorage.setItem('ai-desktop-web-artifacts', JSON.stringify(updatedArtifacts));
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    applyFilters();
  };

  const applyFilters = () => {
    let filtered = artifacts;

    if (searchQuery) {
      filtered = filtered.filter(a =>
        a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    if (activeTypeFilter !== 'all') {
      filtered = filtered.filter(a => a.type === activeTypeFilter);
    }

    setFilteredArtifacts(filtered);
  };

  const createArtifact = async () => {
    if (!newArtifact.name.trim() || !newArtifact.content.trim()) return;

    setCreating(true);
    await new Promise(resolve => setTimeout(resolve, 300));

    const artifact: Artifact = {
      id: Date.now().toString(),
      name: newArtifact.name,
      description: newArtifact.description,
      type: newArtifact.type,
      content: newArtifact.content,
      language: newArtifact.language,
      size: `${Math.round(new Blob([newArtifact.content]).size / 1024)} KB`,
      createdAt: new Date(),
      updatedAt: new Date(),
      tags: newArtifact.tags.split(',').map(t => t.trim()).filter(Boolean),
      isPinned: false
    };

    saveArtifacts([artifact, ...artifacts]);
    setShowCreateModal(false);
    setNewArtifact({ name: '', description: '', type: 'code', content: '', language: '', tags: '' });
    setCreating(false);
  };

  const deleteArtifact = (id: string) => {
    if (!confirm('Are you sure you want to delete this artifact?')) return;
    saveArtifacts(artifacts.filter(a => a.id !== id));
    if (selectedArtifact?.id === id) setSelectedArtifact(null);
  };

  const togglePin = (id: string) => {
    saveArtifacts(artifacts.map(a =>
      a.id === id ? { ...a, isPinned: !a.isPinned } : a
    ));
  };

  const copyContent = (content: string) => {
    navigator.clipboard.writeText(content);
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }).format(new Date(date));
  };

  const types = ['all', 'code', 'document', 'image', 'json', 'markdown', 'csv', 'other'] as const;

  return (
    <div className="artifacts-page">
      <div className="artifacts-header">
        <div className="artifacts-header-left">
          <h1 className="artifacts-title">
            <FileCode className="w-6 h-6 inline-block mr-2 text-accent" />
            Artifacts
          </h1>
          <p className="artifacts-subtitle">Code snippets, documents, and reusable assets</p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => setShowCreateModal(true)}
        >
          <FilePlus className="w-4 h-4 mr-2" />
          New Artifact
        </button>
      </div>

      {/* Search & Filters */}
      <div className="artifacts-toolbar">
        <div className="search-wrapper">
          <Search className="search-icon w-5 h-5" />
          <input
            type="text"
            className="search-input"
            placeholder="Search artifacts..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
          />
        </div>

        <div className="filter-chips">
          {types.map(type => (
            <button
              key={type}
              className={`filter-chip ${activeTypeFilter === type ? 'active' : ''}`}
              onClick={() => { setActiveTypeFilter(type); applyFilters(); }}
            >
              {type !== 'all' && <TypeIconComponent type={type} size="w-3 h-3" />}
              <span>{type === 'all' ? 'All' : type.charAt(0).toUpperCase() + type.slice(1)}</span>
              <span className="filter-count">
                {artifacts.filter(a => type === 'all' || a.type === type).length}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Artifacts Grid */}
      <div className="artifacts-grid">
        {filteredArtifacts.length === 0 ? (
          <div className="artifacts-empty">
            <FileCode className="w-16 h-16 text-text-muted" />
            <h3>{searchQuery || activeTypeFilter !== 'all' ? 'No artifacts found' : 'No artifacts yet'}</h3>
            <p>{searchQuery || activeTypeFilter !== 'all' ? 'Try adjusting your search or filters' : 'Create your first artifact to get started'}</p>
            {!searchQuery && activeTypeFilter === 'all' && (
              <button className="btn btn-primary mt-4" onClick={() => setShowCreateModal(true)}>
                <FilePlus className="w-4 h-4 mr-2" />
                Create Artifact
              </button>
            )}
          </div>
        ) : (
          filteredArtifacts.map(artifact => (
            <article key={artifact.id} className={`artifact-card ${artifact.isPinned ? 'pinned' : ''}`}>
              <div className="artifact-card-header">
                <div className="artifact-icon">
                  <TypeIconComponent type={artifact.type} size="w-6 h-6" />
                </div>
                <div className="artifact-actions">
                  <button
                    className={`artifact-pin ${artifact.isPinned ? 'pinned' : ''}`}
                    onClick={(e) => { e.stopPropagation(); togglePin(artifact.id); }}
                    aria-label={artifact.isPinned ? 'Unpin' : 'Pin'}
                  >
                    <span className="pin-icon" />
                  </button>
                  <div className="dropdown">
                    <button className="btn btn-ghost btn-icon" aria-label="More options">
                      <MoreVertical className="w-4 h-4" />
                    </button>
                    <div className="dropdown-menu">
                      <button className="dropdown-item" onClick={() => setSelectedArtifact(artifact)}>
                        <Eye className="w-4 h-4 mr-2" />
                        View
                      </button>
                      <button className="dropdown-item" onClick={() => { copyContent(artifact.content); }}>
                        <Copy className="w-4 h-4 mr-2" />
                        Copy Content
                      </button>
                      <button className="dropdown-item" onClick={() => {}}>
                        <Download className="w-4 h-4 mr-2" />
                        Download
                      </button>
                      <button className="dropdown-item danger" onClick={() => deleteArtifact(artifact.id)}>
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="artifact-content">
                <h3 className="artifact-name">{artifact.name}</h3>
                <p className="artifact-description">{artifact.description}</p>

                <div className="artifact-meta">
                  <span className="artifact-language">
                    <TypeIconComponent type={artifact.type} size="w-3 h-3 inline-block mr-1" />
                    {artifact.type.charAt(0).toUpperCase() + artifact.type.slice(1)}
                    {artifact.language && ` • ${artifact.language}`}
                  </span>
                  <span className="artifact-size">{artifact.size}</span>
                </div>

                <div className="artifact-tags">
                  {artifact.tags.slice(0, 4).map(tag => (
                    <span key={tag} className="artifact-tag">
                      <Tag className="w-3 h-3 inline-block mr-1" />
                      {tag}
                    </span>
                  ))}
                  {artifact.tags.length > 4 && (
                    <span className="artifact-tag more">+{artifact.tags.length - 4}</span>
                  )}
                </div>
              </div>

              <div className="artifact-footer">
                <span className="artifact-date">
                  <Clock className="w-3 h-3 inline-block mr-1" />
                  Updated {formatDate(artifact.updatedAt)}
                </span>
                <ChevronRight className="w-4 h-4 text-text-muted" />
              </div>
            </article>
          ))
        )}
      </div>

      {/* Create Artifact Modal */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Create New Artifact</h2>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowCreateModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={e => { e.preventDefault(); createArtifact(); }}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Name *</label>
                  <input
                    type="text"
                    className="form-input"
                    value={newArtifact.name}
                    onChange={e => setNewArtifact({ ...newArtifact, name: e.target.value })}
                    placeholder="My Useful Snippet"
                    required
                    autoFocus
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea
                    className="form-input"
                    value={newArtifact.description}
                    onChange={e => setNewArtifact({ ...newArtifact, description: e.target.value })}
                    placeholder="What does this artifact do?"
                    rows={2}
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Type *</label>
                    <select
                      className="form-select"
                      value={newArtifact.type}
                      onChange={e => setNewArtifact({ ...newArtifact, type: e.target.value as Artifact['type'] })}
                    >
                      <option value="code">Code</option>
                      <option value="document">Document</option>
                      <option value="json">JSON</option>
                      <option value="markdown">Markdown</option>
                      <option value="csv">CSV</option>
                      <option value="image">Image (Base64)</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Language (for code)</label>
                    <input
                      type="text"
                      className="form-input"
                      value={newArtifact.language}
                      onChange={e => setNewArtifact({ ...newArtifact, language: e.target.value })}
                      placeholder="csharp, typescript, python..."
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Tags (comma separated)</label>
                  <input
                    type="text"
                    className="form-input"
                    value={newArtifact.tags}
                    onChange={e => setNewArtifact({ ...newArtifact, tags: e.target.value })}
                    placeholder="wpf, ai, chat, csharp"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Content *</label>
                  <textarea
                    className="form-input font-mono"
                    value={newArtifact.content}
                    onChange={e => setNewArtifact({ ...newArtifact, content: e.target.value })}
                    placeholder="Paste your code, JSON, or document content here..."
                    rows={15}
                    style={{ minHeight: '300px' }}
                    required
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowCreateModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={creating || !newArtifact.name.trim() || !newArtifact.content.trim()}>
                  {creating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <FilePlus className="w-4 h-4 mr-2" />
                      Create Artifact
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Artifact Modal */}
      {selectedArtifact && (
        <div className="modal-overlay" onClick={() => setSelectedArtifact(null)}>
          <div className="modal modal-xl" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-group">
                <TypeIconComponent type={selectedArtifact.type} size="w-6 h-6" />
                <h2>{selectedArtifact.name}</h2>
              </div>
              <div className="modal-header-actions">
                <button className="btn btn-ghost btn-icon" onClick={() => copyContent(selectedArtifact.content)}>
                  <Copy className="w-5 h-5" />
                </button>
                <button className="btn btn-ghost btn-icon" onClick={() => {}}>
                  <Download className="w-5 h-5" />
                </button>
                <button className="btn btn-ghost btn-icon" onClick={() => setSelectedArtifact(null)}>
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="modal-body artifact-viewer">
              <pre className="artifact-content-display"><code>{selectedArtifact.content}</code></pre>
            </div>

            <div className="modal-footer">
              <span className="artifact-info">
                {selectedArtifact.type} • {selectedArtifact.size} • {formatDate(selectedArtifact.updatedAt)}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ArtifactsPage;