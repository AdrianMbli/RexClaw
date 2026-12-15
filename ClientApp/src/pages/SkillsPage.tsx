import { useState, useEffect } from 'react';
import {
  Brain, Plus, Trash2, Download,
  ToggleLeft, ToggleRight, RefreshCw,
  Settings, Loader2, X, Check,
  Github, Copy,
  Play, Sparkles,
  Menu, Code, ExternalLink
} from 'lucide-react';

interface Skill {
  id: string;
  name: string;
  description: string;
  version: string;
  author: string;
  category: 'ai' | 'utility' | 'automation' | 'development' | 'media' | 'data' | 'custom';
  isEnabled: boolean;
  isInstalled: boolean;
  isOfficial: boolean;
  source: 'local' | 'github' | 'store' | 'custom';
  repository?: string;
  homepage?: string;
  license: string;
  tags: string[];
  permissions: string[];
  config: Record<string, any>;
  entryPoint: string; // main file
  installedAt?: Date;
  updatedAt?: Date;
  size: string;
  downloads: number;
  rating: number;
  triggers: string[]; // when skill activates
  capabilities: string[]; // what skill can do
}

const mockSkills: Skill[] = [
  {
    id: '1',
    name: 'Code Generator',
    description: 'Generate boilerplate code, APIs, database schemas, and full project structures from natural language descriptions',
    version: '2.1.0',
    author: 'AI Desktop Team',
    category: 'development',
    isEnabled: true,
    isInstalled: true,
    isOfficial: true,
    source: 'store',
    repository: 'https://github.com/ai-desktop/code-generator',
    homepage: 'https://ai-desktop.com/skills/code-generator',
    license: 'MIT',
    tags: ['code-generation', 'boilerplate', 'api', 'database', 'scaffolding'],
    permissions: ['read_files', 'write_files', 'execute_commands'],
    config: {
      defaultLanguage: 'typescript',
      frameworks: ['react', 'express', 'nextjs', 'fastapi'],
      includeTests: true,
      includeDocs: true
    },
    entryPoint: 'index.ts',
    installedAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-12-01'),
    size: '8.4 MB',
    downloads: 12340,
    rating: 4.9,
    triggers: ['chat:code', 'command:generate', 'shortcut:ctrl+g'],
    capabilities: ['generate_code', 'create_files', 'modify_files', 'run_commands']
  },
  {
    id: '2',
    name: 'Data Analyzer',
    description: 'Analyze CSV, JSON, Excel, and SQL data with AI-powered insights, visualizations, and statistical analysis',
    version: '1.5.2',
    author: 'AI Desktop Team',
    category: 'data',
    isEnabled: true,
    isInstalled: true,
    isOfficial: true,
    source: 'store',
    repository: 'https://github.com/ai-desktop/data-analyzer',
    homepage: 'https://ai-desktop.com/skills/data-analyzer',
    license: 'MIT',
    tags: ['data-analysis', 'visualization', 'statistics', 'csv', 'excel', 'sql'],
    permissions: ['read_files', 'write_files', 'network'],
    config: {
      maxRows: 100000,
      autoVisualize: true,
      chartTypes: ['bar', 'line', 'scatter', 'heatmap', 'box'],
      statisticalTests: true
    },
    entryPoint: 'analyzer.py',
    installedAt: new Date('2024-02-01'),
    updatedAt: new Date('2024-11-20'),
    size: '15.6 MB',
    downloads: 8930,
    rating: 4.8,
    triggers: ['chat:analyze', 'file:csv', 'file:json', 'command:analyze'],
    capabilities: ['read_data', 'analyze_data', 'create_visualizations', 'export_reports']
  },
  {
    id: '3',
    name: 'Web Scraper',
    description: 'Extract data from websites with AI-powered selectors, pagination handling, and anti-detection measures',
    version: '3.0.1',
    author: 'Community',
    category: 'automation',
    isEnabled: false,
    isInstalled: true,
    isOfficial: false,
    source: 'github',
    repository: 'https://github.com/user/web-scraper-skill',
    homepage: '',
    license: 'GPL-3.0',
    tags: ['web-scraping', 'data-extraction', 'automation', 'crawling'],
    permissions: ['network', 'read_files', 'write_files', 'execute_commands'],
    config: {
      defaultTimeout: 30000,
      maxConcurrent: 5,
      respectRobotsTxt: true,
      userAgent: 'AI Desktop Bot 1.0',
      proxySupport: true
    },
    entryPoint: 'scraper.js',
    installedAt: new Date('2024-03-10'),
    updatedAt: new Date('2024-10-15'),
    size: '12.3 MB',
    downloads: 5420,
    rating: 4.5,
    triggers: ['chat:scrape', 'command:scrape', 'url:detected'],
    capabilities: ['fetch_pages', 'extract_data', 'handle_pagination', 'export_json']
  },
  {
    id: '4',
    name: 'Terminal Assistant',
    description: 'AI-powered terminal companion that explains commands, suggests fixes, and automates repetitive CLI tasks',
    version: '1.8.0',
    author: 'AI Desktop Team',
    category: 'utility',
    isEnabled: true,
    isInstalled: true,
    isOfficial: true,
    source: 'store',
    repository: 'https://github.com/ai-desktop/terminal-assistant',
    homepage: 'https://ai-desktop.com/skills/terminal-assistant',
    license: 'MIT',
    tags: ['terminal', 'cli', 'command-line', 'automation', 'productivity'],
    permissions: ['execute_commands', 'read_files', 'write_files'],
    config: {
      shell: 'powershell',
      autoExplain: true,
      suggestAliases: true,
      historyAnalysis: true,
      safetyMode: true
    },
    entryPoint: 'terminal.ts',
    installedAt: new Date('2024-04-01'),
    updatedAt: new Date('2024-12-10'),
    size: '6.7 MB',
    downloads: 15670,
    rating: 4.7,
    triggers: ['terminal:open', 'command:error', 'shortcut:ctrl+t', 'chat:terminal'],
    capabilities: ['explain_commands', 'suggest_fixes', 'run_commands', 'create_scripts']
  },
  {
    id: '5',
    name: 'Image Processor',
    description: 'Batch process images with AI: resize, convert, enhance, remove backgrounds, upscale, and apply filters',
    version: '2.2.0',
    author: 'Community',
    category: 'media',
    isEnabled: false,
    isInstalled: false,
    isOfficial: false,
    source: 'github',
    repository: 'https://github.com/user/image-processor-skill',
    homepage: 'https://github.com/user/image-processor-skill',
    license: 'MIT',
    tags: ['image-processing', 'batch', 'ai-enhancement', 'background-removal', 'upscaling'],
    permissions: ['read_files', 'write_files', 'network', 'execute_commands'],
    config: {
      maxFileSize: '50MB',
      supportedFormats: ['jpg', 'png', 'webp', 'tiff', 'bmp'],
      aiModels: ['rembg', 'realesrgan', 'gfpgan'],
      defaultQuality: 90
    },
    entryPoint: 'processor.py',
    size: '45.2 MB',
    downloads: 3210,
    rating: 4.6,
    triggers: ['file:image', 'chat:process-images', 'command:batch-process'],
    capabilities: ['process_images', 'ai_enhance', 'remove_background', 'batch_operations']
  },
  {
    id: '6',
    name: 'API Tester',
    description: 'Test REST, GraphQL, and gRPC APIs with AI-generated test cases, automated validation, and performance benchmarks',
    version: '1.3.0',
    author: 'AI Desktop Team',
    category: 'development',
    isEnabled: true,
    isInstalled: true,
    isOfficial: true,
    source: 'store',
    repository: 'https://github.com/ai-desktop/api-tester',
    homepage: 'https://ai-desktop.com/skills/api-tester',
    license: 'MIT',
    tags: ['api-testing', 'rest', 'graphql', 'grpc', 'performance', 'validation'],
    permissions: ['network', 'read_files', 'write_files'],
    config: {
      defaultTimeout: 10000,
      maxRetries: 3,
      generateTests: true,
      validateSchema: true,
      performanceTests: true
    },
    entryPoint: 'tester.ts',
    installedAt: new Date('2024-05-01'),
    updatedAt: new Date('2024-11-25'),
    size: '9.8 MB',
    downloads: 6780,
    rating: 4.4,
    triggers: ['chat:test-api', 'file:openapi', 'file:graphql', 'command:test-api'],
    capabilities: ['test_apis', 'generate_tests', 'validate_responses', 'benchmark_performance']
  },
  {
    id: '7',
    name: 'Document Summarizer',
    description: 'Summarize PDFs, Word docs, web pages, and long texts with customizable length, focus areas, and output formats',
    version: '1.4.0',
    author: 'Community',
    category: 'ai',
    isEnabled: false,
    isInstalled: false,
    isOfficial: false,
    source: 'github',
    repository: 'https://github.com/user/doc-summarizer',
    homepage: '',
    license: 'Apache-2.0',
    tags: ['summarization', 'pdf', 'documents', 'nlp', 'productivity'],
    permissions: ['read_files', 'write_files', 'network'],
    config: {
      maxTokens: 8192,
      defaultLength: 'medium',
      focusAreas: ['key-points', 'action-items', 'decisions', 'technical'],
      outputFormats: ['markdown', 'bullet-points', 'paragraph', 'json']
    },
    entryPoint: 'summarizer.js',
    size: '4.1 MB',
    downloads: 4560,
    rating: 4.3,
    triggers: ['file:pdf', 'file:docx', 'chat:summarize', 'url:article'],
    capabilities: ['read_documents', 'summarize_text', 'extract_key_points', 'export_summaries']
  },
  {
    id: '8',
    name: 'Custom Skill: My Automation',
    description: 'Personal automation skill created with the Skill Builder - monitors file changes and triggers actions',
    version: '1.0.0',
    author: 'You',
    category: 'custom',
    isEnabled: true,
    isInstalled: true,
    isOfficial: false,
    source: 'local',
    repository: '',
    homepage: '',
    license: 'Private',
    tags: ['automation', 'file-watcher', 'custom', 'personal'],
    permissions: ['read_files', 'write_files', 'execute_commands', 'schedule'],
    config: {
      watchPaths: ['~/Projects', '~/Documents'],
      triggers: ['file:create', 'file:modify', 'file:delete'],
      actions: ['notify', 'backup', 'process']
    },
    entryPoint: 'my-automation.ts',
    installedAt: new Date('2024-12-01'),
    updatedAt: new Date('2024-12-10'),
    size: '0.5 MB',
    downloads: 0,
    rating: 5.0,
    triggers: ['file:create', 'file:modify', 'file:delete', 'schedule:daily'],
    capabilities: ['watch_files', 'trigger_actions', 'send_notifications', 'run_scripts']
  }
];

const categoryIcons = {
  ai: Sparkles,
  utility: Settings,
  automation: RefreshCw,
  development: Code,
  media: Sparkles,
  data: Sparkles,
  custom: Brain
};

const categoryColors = {
  ai: 'text-purple-400',
  utility: 'text-blue-400',
  automation: 'text-orange-400',
  development: 'text-cyan-400',
  media: 'text-pink-400',
  data: 'text-green-400',
  custom: 'text-accent'
};

const CategoryIcon: React.FC<{ category: string; size?: string }> = ({ category, size = 'w-4 h-4' }) => {
  const Icon = categoryIcons[category as keyof typeof categoryIcons];
  const color = categoryColors[category as keyof typeof categoryColors] || 'text-accent';
  return Icon ? <Icon className={`${size} ${color}`} /> : null;
};

const SkillsPage: React.FC = () => {
  const [skills, setSkills] = useState<Skill[]>(mockSkills);
  const [filteredSkills, setFilteredSkills] = useState<Skill[]>(mockSkills);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingSkill, setEditingSkill] = useState<Skill | null>(null);
  const [newSkill, setNewSkill] = useState({
    name: '',
    description: '',
    category: 'custom' as Skill['category'],
    entryPoint: 'index.ts',
    triggers: '',
    capabilities: '',
    config: {} as Record<string, any>,
    permissions: [] as string[],
    tags: ''
  });
  const [creating, setCreating] = useState(false);
  const [testingSkill, setTestingSkill] = useState<Skill | null>(null);
  const [testInput, setTestInput] = useState('');
  const [testOutput, setTestOutput] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('ai-desktop-web-skills');
    if (saved) {
      try {
        const parsed = JSON.parse(saved).map((s: any) => ({
          ...s,
          installedAt: s.installedAt ? new Date(s.installedAt) : undefined,
          updatedAt: s.updatedAt ? new Date(s.updatedAt) : undefined
        }));
        setSkills(parsed);
        setFilteredSkills(parsed);
      } catch (e) {
        console.error('Failed to parse skills:', e);
      }
    }
  }, []);

  const saveSkills = (updated: Skill[]) => {
    setSkills(updated);
    setFilteredSkills(updated);
    localStorage.setItem('ai-desktop-web-skills', JSON.stringify(updated));
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    applyFilters();
  };

  const applyFilters = () => {
    let filtered = skills;
    if (searchQuery) {
      filtered = filtered.filter(s =>
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }
    if (categoryFilter !== 'all') {
      filtered = filtered.filter(s => s.category === categoryFilter);
    }
    setFilteredSkills(filtered);
  };

  const toggleEnabled = (id: string) => {
    saveSkills(skills.map(s =>
      s.id === id ? { ...s, isEnabled: !s.isEnabled } : s
    ));
  };

  const uninstallSkill = (id: string) => {
    if (!confirm('Are you sure you want to uninstall this skill?')) return;
    saveSkills(skills.map(s =>
      s.id === id ? { ...s, isInstalled: false, isEnabled: false, installedAt: undefined } : s
    ));
  };

  const createSkill = async () => {
    if (!newSkill.name.trim() || !newSkill.entryPoint.trim()) return;

    setCreating(true);
    await new Promise(resolve => setTimeout(resolve, 500));

    const skill: Skill = {
      id: Date.now().toString(),
      name: newSkill.name,
      description: newSkill.description,
      version: '1.0.0',
      author: 'You',
      category: newSkill.category,
      isEnabled: true,
      isInstalled: true,
      isOfficial: false,
      source: 'custom',
      license: 'Private',
      tags: newSkill.tags.split(',').map(t => t.trim()).filter(Boolean),
      permissions: newSkill.permissions,
      config: newSkill.config,
      entryPoint: newSkill.entryPoint,
      installedAt: new Date(),
      updatedAt: new Date(),
      size: '0.1 MB',
      downloads: 0,
      rating: 0,
      triggers: newSkill.triggers.split(',').map(t => t.trim()).filter(Boolean),
      capabilities: newSkill.capabilities.split(',').map(t => t.trim()).filter(Boolean)
    };

    saveSkills([skill, ...skills]);
    setShowCreateModal(false);
    setEditingSkill(null);
    setNewSkill({
      name: '', description: '', category: 'custom', entryPoint: 'index.ts',
      triggers: '', capabilities: '', config: {}, permissions: [], tags: ''
    });
    setCreating(false);
  };

  const updateSkill = async () => {
    if (!editingSkill || !newSkill.name.trim() || !newSkill.entryPoint.trim()) return;

    setCreating(true);
    await new Promise(resolve => setTimeout(resolve, 300));

    const updated: Skill = {
      ...editingSkill,
      name: newSkill.name,
      description: newSkill.description,
      category: newSkill.category,
      entryPoint: newSkill.entryPoint,
      config: newSkill.config,
      permissions: newSkill.permissions,
      tags: newSkill.tags.split(',').map(t => t.trim()).filter(Boolean),
      triggers: newSkill.triggers.split(',').map(t => t.trim()).filter(Boolean),
      capabilities: newSkill.capabilities.split(',').map(t => t.trim()).filter(Boolean),
      updatedAt: new Date()
    };

    saveSkills(skills.map(s => s.id === editingSkill.id ? updated : s));
    setShowCreateModal(false);
    setEditingSkill(null);
    setNewSkill({
      name: '', description: '', category: 'custom', entryPoint: 'index.ts',
      triggers: '', capabilities: '', config: {}, permissions: [], tags: ''
    });
    setCreating(false);
  };

  const openEditModal = (skill: Skill) => {
    setEditingSkill(skill);
    setNewSkill({
      name: skill.name,
      description: skill.description,
      category: skill.category,
      entryPoint: skill.entryPoint,
      triggers: skill.triggers.join(', '),
      capabilities: skill.capabilities.join(', '),
      config: skill.config,
      permissions: skill.permissions,
      tags: skill.tags.join(', ')
    });
    setShowCreateModal(true);
  };

  const openTestModal = (skill: Skill) => {
    setTestingSkill(skill);
    setTestInput('');
    setTestOutput('');
  };

  const runSkillTest = async () => {
    if (!testingSkill || !testInput.trim()) return;
    setTestOutput('Running skill test... (simulated)\n\nThis would execute the skill with the provided input in the real application.');
    await new Promise(resolve => setTimeout(resolve, 1000));
    setTestOutput(`Skill: ${testingSkill.name}\nInput: ${testInput}\n\nOutput:\n[Simulated] Skill executed successfully!\n- Trigger matched: ${testingSkill.triggers[0] || 'manual'}\n- Capabilities used: ${testingSkill.capabilities.slice(0, 3).join(', ')}\n- Result: Task completed`);
  };

  const copySkillCode = (skill: Skill) => {
    const code = `// ${skill.name} - Skill Entry Point
// ${skill.description}

export const config = ${JSON.stringify(skill.config, null, 2)};
export const permissions = ${JSON.stringify(skill.permissions, null, 2)};
export const triggers = ${JSON.stringify(skill.triggers, null, 2)};
export const capabilities = ${JSON.stringify(skill.capabilities, null, 2)};

export async function execute(input: any, context: any) {
  // Skill implementation here
  console.log('Executing ${skill.name}', input);

  // Your skill logic
  return { success: true, result: 'Skill executed' };
}`;
    navigator.clipboard.writeText(code);
    alert('Skill template copied to clipboard!');
  };

  const categories = [
    { value: 'all', label: 'All', icon: null },
    { value: 'ai', label: 'AI', icon: Sparkles },
    { value: 'utility', label: 'Utility', icon: Settings },
    { value: 'automation', label: 'Automation', icon: RefreshCw },
    { value: 'development', label: 'Development', icon: Code },
    { value: 'media', label: 'Media', icon: '🎬' as any },
    { value: 'data', label: 'Data', icon: '📊' as any },
    { value: 'custom', label: 'Custom', icon: Brain }
  ];

  const allPermissions = [
    'read_files', 'write_files', 'execute_commands', 'network',
    'screen_capture', 'process_access', 'auth', 'schedule',
    'system_info', 'clipboard', 'notifications'
  ];

  const formatDate = (date?: Date) => {
    if (!date) return 'Never';
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }).format(new Date(date));
  };

  return (
    <div className="skills-page">
      <div className="skills-header">
        <div className="skills-header-left">
          <h1 className="skills-title">
            <Brain className="w-6 h-6 inline-block mr-2 text-accent" />
            Skills
          </h1>
          <p className="skills-subtitle">AI-powered skills to extend functionality and automate workflows</p>
        </div>
        <div className="skills-header-actions">
          <button className="btn btn-secondary" onClick={() => { setEditingSkill(null); setShowCreateModal(true); }}>
            <Plus className="w-4 h-4 mr-2" />
            Create Skill
          </button>
          <button className="btn btn-primary">
            <Download className="w-4 h-4 mr-2" />
            Browse Store
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="skills-toolbar">
        <div className="search-wrapper">
          <input
            type="text"
            className="search-input"
            placeholder="Search skills..."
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
              {cat.icon && <CategoryIcon category={cat.value} />}
              <span>{cat.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="skills-stats">
        <div className="stat">
          <span className="stat-value">{skills.filter(s => s.isInstalled).length}</span>
          <span className="stat-label">Installed</span>
        </div>
        <div className="stat">
          <span className="stat-value">{skills.filter(s => s.isEnabled).length}</span>
          <span className="stat-label">Enabled</span>
        </div>
        <div className="stat">
          <span className="stat-value">{skills.filter(s => s.isOfficial).length}</span>
          <span className="stat-label">Official</span>
        </div>
        <div className="stat">
          <span className="stat-value">{skills.filter(s => s.category === 'custom').length}</span>
          <span className="stat-label">Custom</span>
        </div>
      </div>

      {/* Skills Grid */}
      <div className="skills-grid">
        {filteredSkills.length === 0 ? (
          <div className="skills-empty">
            <Brain className="w-16 h-16 text-text-muted" />
            <h3>{searchQuery || categoryFilter !== 'all' ? 'No skills found' : 'No skills installed'}</h3>
            <p>{searchQuery || categoryFilter !== 'all' ? 'Try adjusting your search or filters' : 'Install or create skills to extend AI Desktop capabilities'}</p>
            <button className="btn btn-primary mt-4" onClick={() => { setEditingSkill(null); setShowCreateModal(true); }}>
              <Plus className="w-4 h-4 mr-2" />
              Create Skill
            </button>
          </div>
        ) : (
          filteredSkills.map(skill => (
            <article key={skill.id} className={`skill-card ${skill.isEnabled ? '' : 'disabled'} ${!skill.isInstalled ? 'not-installed' : ''} ${skill.category === 'custom' ? 'custom' : ''}`}>
              <div className="skill-card-header">
                <div className="skill-icon">
                  <CategoryIcon category={skill.category} />
                </div>
                <div className="skill-badges">
                  {skill.isOfficial && <span className="badge badge-official">Official</span>}
                  {skill.category === 'custom' && <span className="badge badge-custom">Custom</span>}
                  {!skill.isInstalled && <span className="badge badge-not-installed">Not Installed</span>}
                  {!skill.isEnabled && skill.isInstalled && <span className="badge badge-disabled">Disabled</span>}
                </div>
              </div>

              <div className="skill-card-body">
                <div className="skill-header-row">
                  <h3 className="skill-name">{skill.name}</h3>
                  <span className="skill-version">v{skill.version}</span>
                </div>
                <p className="skill-description">{skill.description}</p>

                <div className="skill-meta">
                  <span className="skill-author">by {skill.author}</span>
                  <span className="skill-entry">Entry: {skill.entryPoint}</span>
                </div>

                <div className="skill-triggers">
                  <span className="skill-triggers-label">Triggers:</span>
                  {skill.triggers.slice(0, 3).map((trigger, i) => (
                    <span key={i} className="skill-trigger">{trigger}</span>
                  ))}
                  {skill.triggers.length > 3 && <span className="skill-trigger more">+{skill.triggers.length - 3}</span>}
                </div>

                <div className="skill-capabilities">
                  <span className="skill-capabilities-label">Capabilities:</span>
                  {skill.capabilities.slice(0, 3).map((cap, i) => (
                    <span key={i} className="skill-capability">{cap}</span>
                  ))}
                  {skill.capabilities.length > 3 && <span className="skill-capability more">+{skill.capabilities.length - 3}</span>}
                </div>

                <div className="skill-tags">
                  {skill.tags.slice(0, 4).map(tag => (
                    <span key={tag} className="skill-tag">{tag}</span>
                  ))}
                  {skill.tags.length > 4 && <span className="skill-tag more">+{skill.tags.length - 4}</span>}
                </div>

                <div className="skill-footer">
                  <div className="skill-stats">
                    <span title="Downloads"><Download className="w-3 h-3 mr-1" /> {skill.downloads.toLocaleString()}</span>
                    <span title="Rating">★ {skill.rating}</span>
                    <span title="Size">{skill.size}</span>
                  </div>
                  {skill.isInstalled && (
                    <div className="skill-updated">
                      Updated {formatDate(skill.updatedAt)}
                    </div>
                  )}
                </div>
              </div>

              <div className="skill-card-actions">
                {!skill.isInstalled ? (
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => {
                      const installed = { ...skill, isInstalled: true, isEnabled: true, installedAt: new Date(), updatedAt: new Date() };
                      saveSkills([installed, ...skills.filter(s => s.id !== skill.id)]);
                    }}
                  >
                    <Download className="w-3 h-3 mr-1" />
                    Install
                  </button>
                ) : (
                  <>
                    <button
                      className={`btn btn-sm ${skill.isEnabled ? 'btn-secondary' : 'btn-primary'}`}
                      onClick={() => toggleEnabled(skill.id)}
                    >
                      {skill.isEnabled ? (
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
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => openTestModal(skill)}
                      title="Test Skill"
                    >
                      <Play className="w-3 h-3" />
                    </button>
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => copySkillCode(skill)}
                      title="Copy Template"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                    {Object.keys(skill.config).length > 0 && (
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => openEditModal(skill)}
                        title="Configure"
                      >
                        <Settings className="w-3 h-3" />
                      </button>
                    )}
                    {skill.repository && (
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => window.open(skill.repository!, '_blank', 'noopener,noreferrer')}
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
                        {skill.homepage && (
                          <button className="dropdown-item" onClick={() => window.open(skill.homepage!, '_blank', 'noopener,noreferrer')}>
                            <ExternalLink className="w-4 h-4 mr-2" />
                            Homepage
                          </button>
                        )}
                        <button className="dropdown-item" onClick={() => openTestModal(skill)}>
                          <Play className="w-4 h-4 mr-2" />
                          Test Skill
                        </button>
                        <button className="dropdown-item" onClick={() => copySkillCode(skill)}>
                          <Copy className="w-4 h-4 mr-2" />
                          Copy Template
                        </button>
                        <button className="dropdown-item" onClick={() => openEditModal(skill)} disabled={Object.keys(skill.config).length === 0}>
                          <Settings className="w-4 h-4 mr-2" />
                          Configure
                        </button>
                        <button className="dropdown-item" onClick={() => {
                          alert('Checking for updates... (simulated)');
                        }}>
                          <RefreshCw className="w-4 h-4 mr-2" />
                          Check Updates
                        </button>
                        <button className="dropdown-item danger" onClick={() => uninstallSkill(skill.id)}>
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

      {/* Create/Edit Modal */}
      {(showCreateModal || editingSkill) && (
        <div className="modal-overlay" onClick={() => { setShowCreateModal(false); setEditingSkill(null); }}>
          <div className="modal modal-xl" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingSkill ? 'Edit Skill' : 'Create New Skill'}</h2>
              <button className="btn btn-ghost btn-icon" onClick={() => { setShowCreateModal(false); setEditingSkill(null); }}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={e => { e.preventDefault(); editingSkill ? updateSkill() : createSkill(); }}>
              <div className="modal-body">
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Skill Name *</label>
                    <input
                      type="text"
                      className="form-input"
                      value={newSkill.name}
                      onChange={e => setNewSkill({ ...newSkill, name: e.target.value })}
                      placeholder="Code Generator"
                      required
                      autoFocus
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Category *</label>
                    <select
                      className="form-select"
                      value={newSkill.category}
                      onChange={e => setNewSkill({ ...newSkill, category: e.target.value as Skill['category'] })}
                    >
                      {categories.filter(c => c.value !== 'all').map(c => (
                        <option key={c.value} value={c.value}>{c.label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea
                    className="form-input"
                    value={newSkill.description}
                    onChange={e => setNewSkill({ ...newSkill, description: e.target.value })}
                    placeholder="What does this skill do?"
                    rows={3}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Entry Point *</label>
                  <input
                    type="text"
                    className="form-input"
                    value={newSkill.entryPoint}
                    onChange={e => setNewSkill({ ...newSkill, entryPoint: e.target.value })}
                    placeholder="index.ts / main.py / skill.js"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Triggers (comma separated)</label>
                  <input
                    type="text"
                    className="form-input"
                    value={newSkill.triggers}
                    onChange={e => setNewSkill({ ...newSkill, triggers: e.target.value })}
                    placeholder="chat:code, command:generate, file:typescript"
                  />
                  <p className="form-hint">When should this skill activate? Examples: chat:analyze, file:csv, command:test, shortcut:ctrl+g</p>
                </div>

                <div className="form-group">
                  <label className="form-label">Capabilities (comma separated)</label>
                  <input
                    type="text"
                    className="form-input"
                    value={newSkill.capabilities}
                    onChange={e => setNewSkill({ ...newSkill, capabilities: e.target.value })}
                    placeholder="generate_code, create_files, run_commands"
                  />
                  <p className="form-hint">What can this skill do? Examples: generate_code, read_data, fetch_pages, test_apis</p>
                </div>

                <div className="form-group">
                  <label className="form-label">Permissions</label>
                  <div className="permissions-grid">
                    {allPermissions.map(perm => (
                      <label key={perm} className="permission-checkbox">
                        <input
                          type="checkbox"
                          className="form-checkbox"
                          checked={newSkill.permissions.includes(perm)}
                          onChange={e => setNewSkill({
                            ...newSkill,
                            permissions: e.target.checked
                              ? [...newSkill.permissions, perm]
                              : newSkill.permissions.filter(p => p !== perm)
                          })}
                        />
                        <span>{perm}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Tags (comma separated)</label>
                  <input
                    type="text"
                    className="form-input"
                    value={newSkill.tags}
                    onChange={e => setNewSkill({ ...newSkill, tags: e.target.value })}
                    placeholder="ai, automation, code-generation"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Configuration (JSON)</label>
                  <textarea
                    className="form-input font-mono text-sm"
                    value={JSON.stringify(newSkill.config, null, 2)}
                    onChange={e => {
                      try {
                        setNewSkill({ ...newSkill, config: JSON.parse(e.target.value) });
                      } catch {}
                    }}
                    placeholder='{"defaultLanguage": "typescript", "frameworks": ["react", "nextjs"]}'
                    rows={6}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => { setShowCreateModal(false); setEditingSkill(null); }}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={creating || !newSkill.name.trim() || !newSkill.entryPoint.trim()}>
                  {creating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      {editingSkill ? 'Updating...' : 'Creating...'}
                    </>
                  ) : (
                    editingSkill ? (
                      <>
                        <Check className="w-4 h-4 mr-2" />
                        Update Skill
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4 mr-2" />
                        Create Skill
                      </>
                    )
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Test Skill Modal */}
      {testingSkill && (
        <div className="modal-overlay" onClick={() => { setTestingSkill(null); setTestInput(''); setTestOutput(''); }}>
          <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Test Skill: {testingSkill.name}</h2>
              <button className="btn btn-ghost btn-icon" onClick={() => { setTestingSkill(null); setTestInput(''); setTestOutput(''); }}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Test Input</label>
                <textarea
                  className="form-input font-mono text-sm"
                  value={testInput}
                  onChange={e => setTestInput(e.target.value)}
                  placeholder='{"action": "generate", "language": "typescript", "prompt": "Create a React component"}'
                  rows={6}
                />
              </div>
              <button className="btn btn-primary w-full mb-4" onClick={runSkillTest}>
                <Play className="w-4 h-4 mr-2" />
                Run Test
              </button>
              <div className="form-group">
                <label className="form-label">Output</label>
                <pre className="output-console">{testOutput || 'Test output will appear here...'}</pre>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => { setTestingSkill(null); setTestInput(''); setTestOutput(''); }}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SkillsPage;