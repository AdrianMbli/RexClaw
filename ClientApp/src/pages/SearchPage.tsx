import { useState, useEffect } from 'react';
import {
  Search, X, Loader2,
  Globe, FileText, Code, Image,
  Video, Music, Archive,
  ChevronRight, Clock, Tag
} from 'lucide-react';

interface SearchResult {
  id: string;
  title: string;
  description: string;
  url: string;
  type: 'web' | 'document' | 'code' | 'image' | 'video' | 'audio' | 'archive';
  source: string;
  timestamp: Date;
  tags: string[];
}

const mockResults: SearchResult[] = [
  {
    id: '1',
    title: 'AI Desktop - GitHub Repository',
    description: 'Official repository for AI Desktop application with WPF and React implementations',
    url: 'https://github.com/ai-desktop/ai-desktop',
    type: 'code',
    source: 'GitHub',
    timestamp: new Date('2024-01-15'),
    tags: ['C#', 'React', 'AI', 'Desktop']
  },
  {
    id: '2',
    title: 'Anthropic API Documentation',
    description: 'Complete API reference for Claude models including streaming, tools, and best practices',
    url: 'https://docs.anthropic.com/claude/reference',
    type: 'document',
    source: 'Anthropic',
    timestamp: new Date('2024-01-10'),
    tags: ['API', 'Claude', 'LLM', 'Documentation']
  },
  {
    id: '3',
    title: 'WPF Custom Window Chrome Tutorial',
    description: 'How to create custom window chrome with transparency and acrylic effects in WPF',
    url: 'https://docs.microsoft.com/en-us/dotnet/desktop/wpf/windows/',
    type: 'document',
    source: 'Microsoft Docs',
    timestamp: new Date('2024-01-08'),
    tags: ['WPF', 'C#', 'UI', 'Custom Chrome']
  },
  {
    id: '4',
    title: 'React 18 + Vite + TypeScript Setup',
    description: 'Modern React project setup with Vite, TypeScript, and hot module replacement',
    url: 'https://vitejs.dev/guide/',
    type: 'code',
    source: 'Vite Docs',
    timestamp: new Date('2024-01-05'),
    tags: ['React', 'TypeScript', 'Vite', 'Frontend']
  },
  {
    id: '5',
    title: 'Discord OAuth2 Implementation Guide',
    description: 'Step-by-step guide for implementing Discord OAuth2 in web and desktop applications',
    url: 'https://discord.com/developers/docs/topics/oauth2',
    type: 'document',
    source: 'Discord Developer Portal',
    timestamp: new Date('2024-01-03'),
    tags: ['OAuth2', 'Discord', 'Authentication', 'Security']
  },
  {
    id: '6',
    title: 'SignOps SMTP API Reference',
    description: 'API documentation for SignOps email delivery service with API key authentication',
    url: 'https://api.signops.dev/docs',
    type: 'document',
    source: 'SignOps',
    timestamp: new Date('2024-01-01'),
    tags: ['SMTP', 'Email', 'API', 'SignOps']
  }
];

const typeIcons = {
  web: Globe,
  document: FileText,
  code: Code,
  image: Image,
  video: Video,
  audio: Music,
  archive: Archive
};

const typeColors = {
  web: 'text-blue-400',
  document: 'text-green-400',
  code: 'text-purple-400',
  image: 'text-pink-400',
  video: 'text-red-400',
  audio: 'text-yellow-400',
  archive: 'text-orange-400'
};

const TypeIconComponent: React.FC<{ type: SearchResult['type']; size: string }> = ({ type, size }) => {
  const Icon = typeIcons[type];
  return <Icon className={`${size} ${typeColors[type]}`} />;
};

const SearchPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [filteredResults, setFilteredResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [activeFilters, setActiveFilters] = useState<string[]>([]);

  const allTypes = ['web', 'document', 'code', 'image', 'video', 'audio', 'archive'] as const;

  useEffect(() => {
    // Simulate initial load
    setResults(mockResults);
    setFilteredResults(mockResults);
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsSearching(true);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 800));

    // In real implementation, this would call a search API
    // For now, filter mock results
    const filtered = mockResults.filter(r =>
      r.title.toLowerCase().includes(query.toLowerCase()) ||
      r.description.toLowerCase().includes(query.toLowerCase()) ||
      r.tags.some(t => t.toLowerCase().includes(query.toLowerCase()))
    );

    setResults(filtered);
    applyFilters(filtered);
    setIsSearching(false);
  };

  const applyFilters = (data: SearchResult[]) => {
    if (activeFilters.length === 0) {
      setFilteredResults(data);
      return;
    }
    const filtered = data.filter(r => activeFilters.includes(r.type));
    setFilteredResults(filtered);
  };

  const toggleFilter = (type: string) => {
    setActiveFilters(prev =>
      prev.includes(type)
        ? prev.filter(f => f !== type)
        : [...prev, type]
    );
  };

  const clearFilters = () => {
    setActiveFilters([]);
    applyFilters(results);
  };

  const openResult = (result: SearchResult) => {
    // In real app, would open in new tab or navigate
    window.open(result.url, '_blank', 'noopener,noreferrer');
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }).format(date);
  };

  return (
    <div className="search-page">
      <div className="search-header">
        <h1 className="search-title">
          <Search className="w-6 h-6 inline-block mr-2 text-accent" />
          Search
        </h1>
        <p className="search-subtitle">Search the web, documents, code, and more</p>
      </div>

      <form onSubmit={handleSearch} className="search-form">
        <div className="search-input-wrapper">
          <Search className="search-icon w-5 h-5" />
          <input
            type="text"
            className="search-input"
            placeholder="Search anything... (web, docs, code, images)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
          {query && (
            <button
              type="button"
              className="search-clear"
              onClick={() => setQuery('')}
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <button
          type="submit"
          className="search-btn"
          disabled={!query.trim() || isSearching}
        >
          {isSearching ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            'Search'
          )}
        </button>
      </form>

      {/* Filters */}
      <div className="search-filters">
        <div className="filter-chips">
          {allTypes.map(type => (
            <button
              key={type}
              className={`filter-chip ${activeFilters.includes(type) ? 'active' : ''}`}
              onClick={() => toggleFilter(type)}
            >
              <TypeIconComponent type={type} size="w-3 h-3" />
              <span className="capitalize">{type}</span>
              <span className="filter-count">
                {mockResults.filter(r => r.type === type).length}
              </span>
            </button>
          ))}
        </div>
        {activeFilters.length > 0 && (
          <button className="clear-filters" onClick={clearFilters}>
            <X className="w-3 h-3 mr-1" />
            Clear filters
          </button>
        )}
      </div>

      {/* Results */}
      <div className="search-results">
        {isSearching && (
          <div className="search-loading">
            <Loader2 className="w-8 h-8 animate-spin text-accent" />
            <p>Searching...</p>
          </div>
        )}

        {!isSearching && filteredResults.length === 0 && query && (
          <div className="search-empty">
            <Search className="w-16 h-16 text-text-muted" />
            <h3>No results found</h3>
            <p>Try adjusting your search terms or filters</p>
          </div>
        )}

        {!isSearching && filteredResults.length === 0 && !query && (
          <div className="search-empty">
            <Search className="w-16 h-16 text-text-muted" />
            <h3>Start searching</h3>
            <p>Enter a query above to search across multiple sources</p>
          </div>
        )}

        <div className="results-list" role="list" aria-label="Search results">
          {filteredResults.map((result) => (
            <article
              key={result.id}
              className="result-item"
              onClick={() => openResult(result)}
              role="listitem"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && openResult(result)}
            >
              <div className="result-icon">
                <TypeIconComponent type={result.type} size="w-6 h-6" />
              </div>
              <div className="result-content">
                <div className="result-header">
                  <h3 className="result-title">{result.title}</h3>
                  <span className="result-source">{result.source}</span>
                </div>
                <p className="result-description">{result.description}</p>
                <div className="result-meta">
                  <span className="result-date">
                    <Clock className="w-3 h-3 inline-block mr-1" />
                    {formatDate(result.timestamp)}
                  </span>
                  <div className="result-tags">
                    {result.tags.slice(0, 3).map(tag => (
                      <span key={tag} className="result-tag">
                        <Tag className="w-3 h-3 inline-block mr-1" />
                        {tag}
                      </span>
                    ))}
                    {result.tags.length > 3 && (
                      <span className="result-tag more">+{result.tags.length - 3}</span>
                    )}
                  </div>
                </div>
              </div>
              <ChevronRight className="result-chevron w-5 h-5 text-text-muted" />
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SearchPage;