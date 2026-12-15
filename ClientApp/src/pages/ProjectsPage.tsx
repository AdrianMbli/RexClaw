import { useState, useEffect } from 'react';
import {
  Folder, FileCode, FileText,
  GitBranch, Search, MoreVertical, Trash2,
  Download, Share2, Star, Clock,
  ChevronRight, Loader2, X, Plus, FileText as FileTextIcon, Edit
} from 'lucide-react';

interface Project {
  id: string;
  name: string;
  description: string;
  type: 'csharp' | 'react' | 'python' | 'web' | 'other';
  language: string;
  lastModified: Date;
  createdAt: Date;
  isStarred: boolean;
  path?: string;
  gitBranch?: string;
  files?: number;
  size?: string;
}

const mockProjects: Project[] = [
  {
    id: '1',
    name: 'AI-Desktop-CSharp',
    description: 'Main WPF desktop application with AI integration, Roblox control, and custom window chrome',
    type: 'csharp',
    language: 'C#',
    lastModified: new Date('2024-01-15'),
    createdAt: new Date('2023-11-01'),
    isStarred: true,
    path: 'C:\\Projects\\AI-Desktop-CSharp',
    gitBranch: 'main',
    files: 42,
    size: '12.4 MB'
  },
  {
    id: '2',
    name: 'AI-Desktop-Web',
    description: 'React + TypeScript web version with Vite, matching desktop UI and Discord OAuth',
    type: 'react',
    language: 'TypeScript',
    lastModified: new Date('2024-01-14'),
    createdAt: new Date('2024-01-01'),
    isStarred: true,
    path: 'C:\\Projects\\AI-Desktop-Web',
    gitBranch: 'main',
    files: 28,
    size: '8.7 MB'
  },
  {
    id: '3',
    name: 'Roblox-Automation',
    description: 'Python scripts for Roblox game automation and testing',
    type: 'python',
    language: 'Python',
    lastModified: new Date('2024-01-10'),
    createdAt: new Date('2023-12-15'),
    isStarred: false,
    path: 'C:\\Projects\\Roblox-Automation',
    gitBranch: 'dev',
    files: 15,
    size: '3.2 MB'
  },
  {
    id: '4',
    name: 'Discord-Bot',
    description: 'Discord bot with slash commands for AI Desktop integration',
    type: 'csharp',
    language: 'C#',
    lastModified: new Date('2024-01-08'),
    createdAt: new Date('2023-10-20'),
    isStarred: false,
    path: 'C:\\Projects\\Discord-Bot',
    gitBranch: 'main',
    files: 22,
    size: '5.1 MB'
  },
  {
    id: '5',
    name: 'SignOps-Integration',
    description: 'SMTP email service integration using SignOps API',
    type: 'csharp',
    language: 'C#',
    lastModified: new Date('2024-01-12'),
    createdAt: new Date('2024-01-05'),
    isStarred: true,
    path: 'C:\\Projects\\SignOps-Integration',
    gitBranch: 'feature/smtp',
    files: 8,
    size: '1.8 MB'
  }
];

const typeIcons = {
  csharp: FileCode,
  react: FileCode,
  python: FileCode,
  web: FileText,
  other: FileText
};

const typeColors = {
  csharp: 'text-purple-400',
  react: 'text-blue-400',
  python: 'text-yellow-400',
  web: 'text-green-400',
  other: 'text-text-muted'
};

const TypeIconComponent: React.FC<{ type: Project['type']; size: string }> = ({ type, size }) => {
  const Icon = typeIcons[type];
  return <Icon className={`${size} ${typeColors[type]}`} />;
};

const ProjectsPage: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>(mockProjects);
  const [filteredProjects, setFilteredProjects] = useState<Project[]>(mockProjects);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newProject, setNewProject] = useState({
    name: '',
    description: '',
    type: 'csharp' as Project['type'],
    language: 'C#',
    path: ''
  });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('ai-desktop-web-projects');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setProjects(parsed);
        setFilteredProjects(parsed);
      } catch (e) {
        console.error('Failed to parse projects:', e);
      }
    }
  }, []);

  const saveProjects = (updatedProjects: Project[]) => {
    setProjects(updatedProjects);
    setFilteredProjects(updatedProjects);
    localStorage.setItem('ai-desktop-web-projects', JSON.stringify(updatedProjects));
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    const filtered = projects.filter(p =>
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      p.description.toLowerCase().includes(query.toLowerCase()) ||
      p.language.toLowerCase().includes(query.toLowerCase())
    );
    setFilteredProjects(filtered);
  };

  const createProject = async () => {
    if (!newProject.name.trim()) return;

    setCreating(true);
    await new Promise(resolve => setTimeout(resolve, 500));

    const project: Project = {
      id: Date.now().toString(),
      name: newProject.name,
      description: newProject.description,
      type: newProject.type,
      language: newProject.language,
      lastModified: new Date(),
      createdAt: new Date(),
      isStarred: false,
      path: newProject.path,
      gitBranch: 'main',
      files: 0,
      size: '0 KB'
    };

    saveProjects([project, ...projects]);
    setShowCreateModal(false);
    setNewProject({ name: '', description: '', type: 'csharp', language: 'C#', path: '' });
    setCreating(false);
  };

  const deleteProject = (id: string) => {
    if (!confirm('Are you sure you want to delete this project?')) return;
    saveProjects(projects.filter(p => p.id !== id));
  };

  const toggleStar = (id: string) => {
    saveProjects(projects.map(p =>
      p.id === id ? { ...p, isStarred: !p.isStarred } : p
    ));
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }).format(new Date(date));
  };

  const formatSize = (bytes: string) => bytes;

  return (
    <div className="projects-page">
      <div className="projects-header">
        <div className="projects-header-left">
          <h1 className="projects-title">
            <Folder className="w-6 h-6 inline-block mr-2 text-accent" />
            Projects
          </h1>
          <p className="projects-subtitle">Manage your development projects</p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => setShowCreateModal(true)}
        >
          <Plus className="w-4 h-4 mr-2" />
          New Project
        </button>
      </div>

      {/* Search */}
      <div className="projects-search">
        <Search className="search-icon w-5 h-5" />
        <input
          type="text"
          className="search-input"
          placeholder="Search projects..."
          value={searchQuery}
          onChange={(e) => handleSearch(e.target.value)}
        />
      </div>

      {/* Projects Grid */}
      <div className="projects-grid">
        {filteredProjects.length === 0 ? (
          <div className="projects-empty">
            <Folder className="w-16 h-16 text-text-muted" />
            <h3>{searchQuery ? 'No projects found' : 'No projects yet'}</h3>
            <p>{searchQuery ? 'Try adjusting your search' : 'Create your first project to get started'}</p>
            {!searchQuery && (
              <button className="btn btn-primary mt-4" onClick={() => setShowCreateModal(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Create Project
              </button>
            )}
          </div>
        ) : (
          filteredProjects.map(project => (
            <article key={project.id} className="project-card">
              <div className="project-card-header">
                <div className="project-icon">
                  <TypeIconComponent type={project.type} size="w-6 h-6" />
                </div>
                <div className="project-actions">
                  <button
                    className={`project-star ${project.isStarred ? 'starred' : ''}`}
                    onClick={(e) => { e.stopPropagation(); toggleStar(project.id); }}
                    aria-label={project.isStarred ? 'Unstar' : 'Star'}
                  >
                    <Star className={`w-4 h-4 ${project.isStarred ? 'fill-accent' : ''}`} />
                  </button>
                  <div className="dropdown">
                    <button className="btn btn-ghost btn-icon" aria-label="More options">
                      <MoreVertical className="w-4 h-4" />
                    </button>
                    <div className="dropdown-menu">
                      <button className="dropdown-item" onClick={() => {}}>
                        <Edit className="w-4 h-4 mr-2" />
                        Edit
                      </button>
                      <button className="dropdown-item" onClick={() => {}}>
                        <Download className="w-4 h-4 mr-2" />
                        Download
                      </button>
                      <button className="dropdown-item" onClick={() => {}}>
                        <Share2 className="w-4 h-4 mr-2" />
                        Share
                      </button>
                      <button className="dropdown-item danger" onClick={() => deleteProject(project.id)}>
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="project-content">
                <h3 className="project-name">{project.name}</h3>
                <p className="project-description">{project.description}</p>

                <div className="project-meta">
                  <span className="project-language">
                    <TypeIconComponent type={project.type} size="w-3 h-3 inline-block mr-1" />
                    {project.language}
                  </span>
                  {project.gitBranch && (
                    <span className="project-branch">
                      <GitBranch className="w-3 h-3 inline-block mr-1" />
                      {project.gitBranch}
                    </span>
                  )}
                </div>

                <div className="project-stats">
                  <span className="project-stat">
                    <FileTextIcon className="w-3 h-3 inline-block mr-1" />
                    {project.files} files
                  </span>
                  <span className="project-stat">
                    <Clock className="w-3 h-3 inline-block mr-1" />
                    {formatSize(project.size || '0 KB')}
                  </span>
                </div>
              </div>

              <div className="project-footer">
                <span className="project-date">
                  <Clock className="w-3 h-3 inline-block mr-1" />
                  Modified {formatDate(project.lastModified)}
                </span>
                <ChevronRight className="w-4 h-4 text-text-muted" />
              </div>
            </article>
          ))
        )}
      </div>

      {/* Create Project Modal */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Create New Project</h2>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowCreateModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={e => { e.preventDefault(); createProject(); }}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Project Name *</label>
                  <input
                    type="text"
                    className="form-input"
                    value={newProject.name}
                    onChange={e => setNewProject({ ...newProject, name: e.target.value })}
                    placeholder="My Awesome Project"
                    required
                    autoFocus
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea
                    className="form-input"
                    value={newProject.description}
                    onChange={e => setNewProject({ ...newProject, description: e.target.value })}
                    placeholder="Project description..."
                    rows={3}
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Type</label>
                    <select
                      className="form-select"
                      value={newProject.type}
                      onChange={e => setNewProject({ ...newProject, type: e.target.value as Project['type'] })}
                    >
                      <option value="csharp">C# / .NET</option>
                      <option value="react">React / TypeScript</option>
                      <option value="python">Python</option>
                      <option value="web">Web (HTML/CSS/JS)</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Primary Language</label>
                    <input
                      type="text"
                      className="form-input"
                      value={newProject.language}
                      onChange={e => setNewProject({ ...newProject, language: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Project Path (optional)</label>
                  <input
                    type="text"
                    className="form-input"
                    value={newProject.path}
                    onChange={e => setNewProject({ ...newProject, path: e.target.value })}
                    placeholder="C:\\Projects\\MyProject"
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowCreateModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={creating || !newProject.name.trim()}>
                  {creating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4 mr-2" />
                      Create Project
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectsPage;