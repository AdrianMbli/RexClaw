import { useState, useEffect } from 'react';
import {
  Plug, Plus, Trash2, Download,
  ToggleLeft, ToggleRight, RefreshCw,
  Settings, Loader2, X, Check,
  FileCode, Github, Zap,
  Menu, ExternalLink
} from 'lucide-react';

interface Plugin {
  id: string;
  name: string;
  description: string;
  version: string;
  author: string;
  category: 'ai' | 'utility' | 'integration' | 'automation' | 'media' | 'development';
  isEnabled: boolean;
  isInstalled: boolean;
  isOfficial: boolean;
  source: 'local' | 'github' | 'npm' | 'store';
  repository?: string;
  homepage?: string;
  license: string;
  tags: string[];
  permissions: string[];
  config: Record<string, any>;
  installedAt?: Date;
  updatedAt?: Date;
  size: string;
  downloads: number;
  rating: number;
}

const mockPlugins: Plugin[] = [
  {
    id: '1',
    name: 'AI Code Assistant',
    description: 'Advanced AI-powered code completion, refactoring, and generation using multiple LLM providers',
    version: '2.4.1',
    author: 'AI Desktop Team',
    category: 'ai',
    isEnabled: true,
    isInstalled: true,
    isOfficial: true,
    source: 'store',
    repository: 'https://github.com/ai-desktop/code-assistant',
    homepage: 'https://ai-desktop.com/plugins/code-assistant',
    license: 'MIT',
    tags: ['ai', 'code', 'completion', 'refactoring', 'llm'],
    permissions: ['read_files', 'write_files', 'execute_commands', 'network'],
    config: {
      defaultModel: 'claude-3-5-sonnet',
      autoComplete: true,
      inlineSuggestions: true,
      maxTokens: 4096
    },
    installedAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-12-01'),
    size: '12.4 MB',
    downloads: 15420,
    rating: 4.9
  },
  {
    id: '2',
    name: 'Roblox Studio Bridge',
    description: 'Full integration with Roblox Studio for script editing, debugging, and game management',
    version: '1.8.3',
    author: 'AI Desktop Team',
    category: 'integration',
    isEnabled: true,
    isInstalled: true,
    isOfficial: true,
    source: 'store',
    repository: 'https://github.com/ai-desktop/roblox-bridge',
    homepage: 'https://ai-desktop.com/plugins/roblox-bridge',
    license: 'MIT',
    tags: ['roblox', 'studio', 'luau', 'debugging', 'game-dev'],
    permissions: ['network', 'read_files', 'write_files', 'process_access'],
    config: {
      studioPath: 'C:\\Program Files\\Roblox\\Versions\\latest\\RobloxStudioBeta.exe',
      autoConnect: true,
      debugPort: 12345
    },
    installedAt: new Date('2024-02-01'),
    updatedAt: new Date('2024-11-20'),
    size: '8.7 MB',
    downloads: 8930,
    rating: 4.8
  },
  {
    id: '3',
    name: 'Screen Capture Pro',
    description: 'High-performance screen recording, screenshot capture, and OCR text extraction',
    version: '3.1.0',
    author: 'Community',
    category: 'media',
    isEnabled: false,
    isInstalled: true,
    isOfficial: false,
    source: 'github',
    repository: 'https://github.com/user/screen-capture-pro',
    homepage: '',
    license: 'GPL-3.0',
    tags: ['screen', 'capture', 'recording', 'ocr', 'screenshot'],
    permissions: ['screen_capture', 'read_files', 'write_files'],
    config: {
      defaultFormat: 'png',
      quality: 90,
      ocrLanguage: 'eng',
      hotkey: 'Ctrl+Shift+S'
    },
    installedAt: new Date('2024-03-10'),
    updatedAt: new Date('2024-10-15'),
    size: '5.2 MB',
    downloads: 3210,
    rating: 4.5
  },
  {
    id: '4',
    name: 'Discord Rich Presence',
    description: 'Show your current AI Desktop activity as Discord Rich Presence status',
    version: '1.2.0',
    author: 'Community',
    category: 'integration',
    isEnabled: true,
    isInstalled: true,
    isOfficial: false,
    source: 'github',
    repository: 'https://github.com/user/discord-rpc',
    homepage: 'https://github.com/user/discord-rpc',
    license: 'MIT',
    tags: ['discord', 'rich-presence', 'status', 'social'],
    permissions: ['network', 'read_files'],
    config: {
      clientId: '123456789012345678',
      showProject: true,
      showModel: true,
      updateInterval: 15000
    },
    installedAt: new Date('2024-05-01'),
    updatedAt: new Date('2024-09-10'),
    size: '1.8 MB',
    downloads: 2150,
    rating: 4.3
  },
  {
    id: '5',
    name: 'GitHub Copilot Sync',
    description: 'Sync your GitHub Copilot settings and suggestions across devices',
    version: '1.0.5',
    author: 'Community',
    category: 'development',
    isEnabled: false,
    isInstalled: false,
    isOfficial: false,
    source: 'github',
    repository: 'https://github.com/user/copilot-sync',
    homepage: '',
    license: 'Apache-2.0',
    tags: ['github', 'copilot', 'sync', 'ai', 'cloud'],
    permissions: ['network', 'read_files', 'write_files', 'auth'],
    config: {
      githubToken: '',
      syncInterval: 300000,
      conflictResolution: 'merge'
    },
    size: '3.1 MB',
    downloads: 1890,
    rating: 4.1
  },
  {
    id: '6',
    name: 'Automation Workflows',
    description: 'Create complex automation workflows with visual node-based editor',
    version: '2.0.0',
    author: 'AI Desktop Team',
    category: 'automation',
    isEnabled: true,
    isInstalled: true,
    isOfficial: true,
    source: 'store',
    repository: 'https://github.com/ai-desktop/automation',
    homepage: 'https://ai-desktop.com/plugins/automation',
    license: 'MIT',
    tags: ['automation', 'workflow', 'visual', 'nodes', 'scripts'],
    permissions: ['read_files', 'write_files', 'execute_commands', 'network', 'schedule'],
    config: {
      maxNodes: 100,
      autoSave: true,
      debugMode: false
    },
    installedAt: new Date('2024-04-01'),
    updatedAt: new Date('2024-12-10'),
    size: '15.6 MB',
    downloads: 12340,
    rating: 4.7
  },
  {
    id: '7',
    name: 'Docker Manager',
    description: 'Manage Docker containers, images, and compose files from AI Desktop',
    version: '1.3.2',
    author: 'Community',
    category: 'development',
    isEnabled: false,
    isInstalled: false,
    isOfficial: false,
    source: 'npm',
    repository: 'https://github.com/user/docker-manager',
    homepage: '',
    license: 'MIT',
    tags: ['docker', 'containers', 'devops', 'management'],
    permissions: ['execute_commands', 'network', 'read_files'],
    config: {
      dockerHost: 'unix:///var/run/docker.sock',
      autoRefresh: true,
      showStopped: false
    },
    size: '4.8 MB',
    downloads: 980,
    rating: 4.2
  },
  {
    id: '8',
    name: 'Notion Sync',
    description: 'Bidirectional sync between AI Desktop notes/artifacts and Notion workspace',
    version: '1.1.0',
    author: 'Community',
    category: 'integration',
    isEnabled: false,
    isInstalled: false,
    isOfficial: false,
    source: 'github',
    repository: 'https://github.com/user/notion-sync',
    homepage: 'https://github.com/user/notion-sync',
    license: 'MIT',
    tags: ['notion', 'sync', 'notes', 'productivity', 'cloud'],
    permissions: ['network', 'read_files', 'write_files', 'auth'],
    config: {
      notionToken: '',
      databaseId: '',
      syncDirection: 'bidirectional'
    },
    size: '2.9 MB',
    downloads: 1560,
    rating: 4.0
  }
];

const PluginsPage: React.FC = () => {
  const [plugins, setPlugins] = useState<Plugin[]>(mockPlugins);
  const [filteredPlugins, setFilteredPlugins] = useState<Plugin[]>(mockPlugins);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [showInstallModal, setShowInstallModal] = useState(false);
  const [installUrl, setInstallUrl] = useState('');
  const [installing, setInstalling] = useState(false);
  const [configuringPlugin, setConfiguringPlugin] = useState<Plugin | null>(null);
  const [pluginConfig, setPluginConfig] = useState<Record<string, any>>({});

  useEffect(() => {
    const saved = localStorage.getItem('ai-desktop-web-plugins');
    if (saved) {
      try {
        const parsed = JSON.parse(saved).map((p: any) => ({
          ...p,
          installedAt: p.installedAt ? new Date(p.installedAt) : undefined,
          updatedAt: p.updatedAt ? new Date(p.updatedAt) : undefined
        }));
        setPlugins(parsed);
        setFilteredPlugins(parsed);
      } catch (e) {
        console.error('Failed to parse plugins:', e);
      }
    }
  }, []);

  const savePlugins = (updated: Plugin[]) => {
    setPlugins(updated);
    setFilteredPlugins(updated);
    localStorage.setItem('ai-desktop-web-plugins', JSON.stringify(updated));
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    applyFilters();
  };

  const applyFilters = () => {
    let filtered = plugins;
    if (searchQuery) {
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }
    if (categoryFilter !== 'all') {
      filtered = filtered.filter(p => p.category === categoryFilter);
    }
    setFilteredPlugins(filtered);
  };

  const toggleEnabled = (id: string) => {
    savePlugins(plugins.map(p =>
      p.id === id ? { ...p, isEnabled: !p.isEnabled } : p
    ));
  };

  const uninstallPlugin = (id: string) => {
    if (!confirm('Are you sure you want to uninstall this plugin?')) return;
    savePlugins(plugins.map(p =>
      p.id === id ? { ...p, isInstalled: false, isEnabled: false, installedAt: undefined } : p
    ));
  };

  const installPlugin = async () => {
    if (!installUrl.trim()) return;
    setInstalling(true);
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Simulate installation
    const newPlugin: Plugin = {
      id: Date.now().toString(),
      name: 'New Plugin',
      description: 'Installed from ' + installUrl,
      version: '1.0.0',
      author: 'Unknown',
      category: 'utility',
      isEnabled: true,
      isInstalled: true,
      isOfficial: false,
      source: installUrl.includes('github') ? 'github' : 'local',
      repository: installUrl,
      license: 'Unknown',
      tags: [],
      permissions: ['read_files'],
      config: {},
      installedAt: new Date(),
      size: '0 MB',
      downloads: 0,
      rating: 0
    };

    savePlugins([newPlugin, ...plugins]);
    setShowInstallModal(false);
    setInstallUrl('');
    setInstalling(false);
  };

  const openConfig = (plugin: Plugin) => {
    setConfiguringPlugin(plugin);
    setPluginConfig({ ...plugin.config });
  };

  const saveConfig = () => {
    if (!configuringPlugin) return;
    savePlugins(plugins.map(p =>
      p.id === configuringPlugin.id ? { ...p, config: pluginConfig, updatedAt: new Date() } : p
    ));
    setConfiguringPlugin(null);
    setPluginConfig({});
  };

  const updateConfig = (key: string, value: any) => {
    setPluginConfig(prev => ({ ...prev, [key]: value }));
  };

  const openExternal = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const categories = [
    { value: 'all', label: 'All' },
    { value: 'ai', label: 'AI' },
    { value: 'utility', label: 'Utility' },
    { value: 'integration', label: 'Integration' },
    { value: 'automation', label: 'Automation' },
    { value: 'media', label: 'Media' },
    { value: 'development', label: 'Development' }
  ];

  const CategoryIcon: React.FC<{ category: string; size?: string }> = ({ category, size = 'w-4 h-4' }) => {
    const categoryIcons: Record<string, any> = {
      ai: Zap,
      utility: Settings,
      integration: Plug,
      automation: RefreshCw,
      media: Zap,
      development: FileCode
    };
    const categoryColors: Record<string, string> = {
      ai: 'text-purple-400',
      utility: 'text-blue-400',
      integration: 'text-cyan-400',
      automation: 'text-orange-400',
      media: 'text-pink-400',
      development: 'text-green-400'
    };
    const Icon = categoryIcons[category];
    const color = categoryColors[category] || 'text-accent';
    return Icon ? <Icon className={`${size} ${color}`} /> : null;
  };

  const formatDate = (date?: Date) => {
    if (!date) return 'Never';
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }).format(new Date(date));
  };

  return (
    <div className="plugins-page">
      <div className="plugins-header">
        <div className="plugins-header-left">
          <h1 className="plugins-title">
            <Plug className="w-6 h-6 inline-block mr-2 text-accent" />
            Plugins
          </h1>
          <p className="plugins-subtitle">Extend AI Desktop with community and official plugins</p>
        </div>
        <div className="plugins-header-actions">
          <button className="btn btn-secondary" onClick={() => setShowInstallModal(true)}>
            <Download className="w-4 h-4 mr-2" />
            Install from URL
          </button>
          <button className="btn btn-primary">
            <Plus className="w-4 h-4 mr-2" />
            Browse Store
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="plugins-toolbar">
        <div className="search-wrapper">
          <input
            type="text"
            className="search-input"
            placeholder="Search plugins..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
          />
        </div>
        <div className="filter-tabs">
          {categories.map(cat => (
            <button
              key={cat.value}
              className={`filter-tab ${categoryFilter === cat.value ? 'active' : ''}`}
              onClick={() => { setCategoryFilter(cat.value); applyFilters(); }}
            >
              {cat.value !== 'all' && <CategoryIcon category={cat.value} />}
              <span>{cat.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="plugins-stats">
        <div className="stat">
          <span className="stat-value">{plugins.filter(p => p.isInstalled).length}</span>
          <span className="stat-label">Installed</span>
        </div>
        <div className="stat">
          <span className="stat-value">{plugins.filter(p => p.isEnabled).length}</span>
          <span className="stat-label">Enabled</span>
        </div>
        <div className="stat">
          <span className="stat-value">{plugins.filter(p => p.isOfficial).length}</span>
          <span className="stat-label">Official</span>
        </div>
        <div className="stat">
          <span className="stat-value">{plugins.filter(p => !p.isOfficial && p.isInstalled).length}</span>
          <span className="stat-label">Community</span>
        </div>
      </div>

      {/* Plugins Grid */}
      <div className="plugins-grid">
        {filteredPlugins.length === 0 ? (
          <div className="plugins-empty">
            <Plug className="w-16 h-16 text-text-muted" />
            <h3>{searchQuery || categoryFilter !== 'all' ? 'No plugins found' : 'No plugins installed'}</h3>
            <p>{searchQuery || categoryFilter !== 'all' ? 'Try adjusting your search or filters' : 'Install plugins to extend AI Desktop functionality'}</p>
            <button className="btn btn-primary mt-4" onClick={() => setShowInstallModal(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Install Plugin
            </button>
          </div>
        ) : (
          filteredPlugins.map(plugin => (
            <article key={plugin.id} className={`plugin-card ${plugin.isEnabled ? '' : 'disabled'} ${!plugin.isInstalled ? 'not-installed' : ''}`}>
              <div className="plugin-card-header">
                <div className="plugin-icon">
                  <CategoryIcon category={plugin.category} size="w-5 h-5" />
                </div>
                <div className="plugin-badges">
                  {plugin.isOfficial && <span className="badge badge-official">Official</span>}
                  {!plugin.isInstalled && <span className="badge badge-not-installed">Not Installed</span>}
                  {!plugin.isEnabled && plugin.isInstalled && <span className="badge badge-disabled">Disabled</span>}
                </div>
              </div>

              <div className="plugin-card-body">
                <h3 className="plugin-name">{plugin.name}</h3>
                <p className="plugin-description">{plugin.description}</p>

                <div className="plugin-meta">
                  <span className="plugin-version">v{plugin.version}</span>
                  <span className="plugin-author">by {plugin.author}</span>
                </div>

                <div className="plugin-tags">
                  {plugin.tags.slice(0, 5).map(tag => (
                    <span key={tag} className="plugin-tag">{tag}</span>
                  ))}
                  {plugin.tags.length > 5 && <span className="plugin-tag more">+{plugin.tags.length - 5}</span>}
                </div>

                <div className="plugin-footer">
                  <div className="plugin-stats">
                    <span title="Downloads"><Download className="w-3 h-3 mr-1" /> {plugin.downloads.toLocaleString()}</span>
                    <span title="Rating">★ {plugin.rating}</span>
                    <span title="Size">{plugin.size}</span>
                  </div>
                  {plugin.isInstalled && (
                    <div className="plugin-updated">
                      Updated {formatDate(plugin.updatedAt)}
                    </div>
                  )}
                </div>
              </div>

              <div className="plugin-card-actions">
                {!plugin.isInstalled ? (
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => {
                      // Simulate install
                      const installed = { ...plugin, isInstalled: true, isEnabled: true, installedAt: new Date(), updatedAt: new Date() };
                      savePlugins([installed, ...plugins.filter(p => p.id !== plugin.id)]);
                    }}
                  >
                    <Download className="w-3 h-3 mr-1" />
                    Install
                  </button>
                ) : (
                  <>
                    <button
                      className={`btn btn-sm ${plugin.isEnabled ? 'btn-secondary' : 'btn-primary'}`}
                      onClick={() => toggleEnabled(plugin.id)}
                    >
                      {plugin.isEnabled ? (
                        <>
                          <ToggleRight className="w-3 h-3 mr-1" />
                          Enabled
                        </>
                      ) : (
                        <>
                          <ToggleLeft className="w-3 h-3 mr-1" />
                          Enable
                        </>
                      )}
                    </button>
                    {Object.keys(plugin.config).length > 0 && (
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => openConfig(plugin)}
                        title="Configure"
                      >
                        <Settings className="w-3 h-3" />
                      </button>
                    )}
                    {plugin.repository && (
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => openExternal(plugin.repository!)}
                        title="Repository"
                      >
                        <Github className="w-3 h-3" />
                      </button>
                    )}
                    <div className="dropdown">
                      <button className="btn btn-ghost btn-sm" aria-label="More options">
                        <Menu className="w-3 h-3" />
                      </button>
                      <div className="dropdown-menu">
                        {plugin.homepage && (
                          <button className="dropdown-item" onClick={() => openExternal(plugin.homepage!)}>
                            <ExternalLink className="w-4 h-4 mr-2" />
                            Homepage
                          </button>
                        )}
                        <button className="dropdown-item" onClick={() => openConfig(plugin)} disabled={Object.keys(plugin.config).length === 0}>
                          <Settings className="w-4 h-4 mr-2" />
                          Configure
                        </button>
                        <button className="dropdown-item" onClick={() => {
                          // Check for updates
                          alert('Checking for updates... (simulated)');
                        }}>
                          <RefreshCw className="w-4 h-4 mr-2" />
                          Check Updates
                        </button>
                        <button className="dropdown-item danger" onClick={() => uninstallPlugin(plugin.id)}>
                          <Trash2 className="w-4 h-4 mr-2" />
                          Uninstall
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </article>
          ))
        )}
      </div>

      {/* Install Modal */}
      {showInstallModal && (
        <div className="modal-overlay" onClick={() => setShowInstallModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Install Plugin</h2>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowInstallModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={e => { e.preventDefault(); installPlugin(); }}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Plugin URL *</label>
                  <input
                    type="url"
                    className="form-input"
                    value={installUrl}
                    onChange={e => setInstallUrl(e.target.value)}
                    placeholder="https://github.com/user/plugin-repo"
                    required
                  />
                  <p className="form-hint">Enter a GitHub repository URL, NPM package name, or local plugin path</p>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowInstallModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={installing || !installUrl.trim()}>
                  {installing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      Installing...
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4 mr-2" />
                      Install
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Config Modal */}
      {configuringPlugin && (
        <div className="modal-overlay" onClick={() => { setConfiguringPlugin(null); setPluginConfig({}); }}>
          <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Configure: {configuringPlugin.name}</h2>
              <button className="btn btn-ghost btn-icon" onClick={() => { setConfiguringPlugin(null); setPluginConfig({}); }}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="modal-body">
              <p className="text-text-muted mb-4">Modify plugin configuration settings. Changes take effect immediately.</p>
              {Object.keys(pluginConfig).length === 0 ? (
                <p className="text-text-muted text-center py-8">No configuration options available for this plugin.</p>
              ) : (
                <div className="config-form">
                  {Object.entries(pluginConfig).map(([key, value]) => (
                    <div key={key} className="form-group">
                      <label className="form-label">{key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}</label>
                      {typeof value === 'boolean' ? (
                        <label className="checkbox-label">
                          <input
                            type="checkbox"
                            className="form-checkbox"
                            checked={value}
                            onChange={e => updateConfig(key, e.target.checked)}
                          />
                          <span className="checkbox-text">{value ? 'Enabled' : 'Disabled'}</span>
                        </label>
                      ) : typeof value === 'number' ? (
                        <input
                          type="number"
                          className="form-input"
                          value={value}
                          onChange={e => updateConfig(key, parseFloat(e.target.value) || 0)}
                        />
                      ) : (
                        <input
                          type="text"
                          className="form-input"
                          value={value}
                          onChange={e => updateConfig(key, e.target.value)}
                        />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => { setConfiguringPlugin(null); setPluginConfig({}); }}>Cancel</button>
              <button type="button" className="btn btn-primary" onClick={saveConfig}>
                <Check className="w-4 h-4 mr-2" />
                Save Configuration
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PluginsPage;