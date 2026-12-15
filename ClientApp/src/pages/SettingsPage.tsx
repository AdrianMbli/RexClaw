import { useState, useEffect } from 'react';
import {
  Save, Key, TestTube,
  Shield, Palette, Monitor, Database,
  RefreshCw, CheckCircle, AlertCircle,
  Loader2, Eye, EyeOff, Copy, Trash2
} from 'lucide-react';
import { useAuth } from '../App';

interface LLMSettings {
  provider: string;
  apiKey: string;
  baseUrl: string;
  model: string;
  temperature: number;
  maxTokens: number;
}

interface SettingsState {
  llm: LLMSettings;
  notifications: boolean;
  theme: string;
  autoSave: boolean;
  language: string;
}

const defaultLLMSettings: LLMSettings = {
  provider: 'anthropic',
  apiKey: '',
  baseUrl: 'https://api.anthropic.com',
  model: 'claude-3-5-sonnet-20240620',
  temperature: 0.7,
  maxTokens: 4096
};

const providers = [
  { id: 'anthropic', name: 'Anthropic (Claude)', defaultUrl: 'https://api.anthropic.com', models: ['claude-3-5-sonnet-20240620', 'claude-3-5-haiku-20241022', 'claude-3-opus-20240229'] },
  { id: 'openai', name: 'OpenAI', defaultUrl: 'https://api.openai.com/v1', models: ['gpt-4o', 'gpt-4o-mini', 'gpt-4-turbo', 'gpt-3.5-turbo'] },
  { id: 'google', name: 'Google (Gemini)', defaultUrl: 'https://generativelanguage.googleapis.com/v1beta', models: ['gemini-1.5-pro', 'gemini-1.5-flash', 'gemini-1.0-pro'] },
  { id: 'custom', name: 'Custom / Local', defaultUrl: 'http://localhost:11434/v1', models: ['llama3.1', 'llama3.2', 'mistral', 'codellama', 'custom-model'] }
];

const SettingsPage: React.FC = () => {
  const { user, updateUserSettings } = useAuth();
  const [settings, setSettings] = useState<SettingsState>({
    llm: defaultLLMSettings,
    notifications: true,
    theme: 'dark',
    autoSave: true,
    language: 'en'
  });
  const [showApiKey, setShowApiKey] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');
  const [testStatus, setTestStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');
  const [testMessage, setTestMessage] = useState('');

  // Load settings from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('ai-desktop-web-settings');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setSettings(prev => ({ ...prev, ...parsed, llm: { ...defaultLLMSettings, ...parsed.llm } }));
      } catch (e) {
        console.error('Failed to parse settings:', e);
      }
    }

    // Also load from user settings if available
    if (user?.settings) {
      setSettings(prev => ({ ...prev, ...user.settings, llm: { ...defaultLLMSettings, ...user.settings.llm } }));
    }
  }, [user]);

  // Save settings to localStorage
  const saveSettings = async () => {
    setIsSaving(true);
    setSaveStatus('saving');

    try {
      localStorage.setItem('ai-desktop-web-settings', JSON.stringify(settings));

      // Also save to backend if user is authenticated
      if (user) {
        await updateUserSettings(settings);
      }

      setSaveStatus('success');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } catch (error) {
      console.error('Failed to save settings:', error);
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } finally {
      setIsSaving(false);
    }
  };

  const handleLLMChange = (field: keyof LLMSettings, value: string | number) => {
    setSettings(prev => ({
      ...prev,
      llm: { ...prev.llm, [field]: value }
    }));

    // Auto-update base URL when provider changes
    if (field === 'provider') {
      const provider = providers.find(p => p.id === value);
      if (provider) {
        setSettings(prev => ({
          ...prev,
          llm: { ...prev.llm, baseUrl: provider.defaultUrl, model: provider.models[0] }
        }));
      }
    }
  };

  const testConnection = async () => {
    if (!settings.llm.apiKey.trim()) {
      setTestStatus('error');
      setTestMessage('Please enter an API key first');
      return;
    }

    setTestStatus('testing');
    setTestMessage('Testing connection...');

    try {
      const response = await fetch('/api/llm/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings.llm)
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setTestStatus('success');
        setTestMessage('Connection successful! Model is responding correctly.');
      } else {
        setTestStatus('error');
        setTestMessage(data.error || 'Connection failed. Check your API key and base URL.');
      }
    } catch (error) {
      setTestStatus('error');
      setTestMessage('Network error. Check your base URL and internet connection.');
    }
  };

  const copyApiKey = () => {
    navigator.clipboard.writeText(settings.llm.apiKey);
    // Toast notification would go here
  };

  const currentProvider = providers.find(p => p.id === settings.llm.provider) || providers[0];

  return (
    <div className="settings-page">
      <div className="settings-header">
        <h1 className="settings-title">
          <Shield className="w-6 h-6 inline-block mr-2 text-accent" />
          Settings
        </h1>
        <p className="settings-subtitle">Configure your AI Desktop experience</p>
      </div>

      <div className="settings-grid">
        {/* LLM Configuration */}
        <section className="settings-section">
          <div className="section-header">
            <h2 className="section-title">
              <Key className="w-5 h-5 inline-block mr-2" />
              LLM Configuration
            </h2>
            <p className="section-description">
              Configure your AI model provider, API key, and connection settings
            </p>
          </div>

          <div className="settings-form">
            <div className="form-group">
              <label className="form-label">Provider</label>
              <select
                className="form-select"
                value={settings.llm.provider}
                onChange={(e) => handleLLMChange('provider', e.target.value)}
              >
                {providers.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">API Key</label>
              <div className="input-with-toggle">
                <input
                  type={showApiKey ? 'text' : 'password'}
                  className="form-input"
                  value={settings.llm.apiKey}
                  onChange={(e) => handleLLMChange('apiKey', e.target.value)}
                  placeholder="Enter your API key"
                  aria-label="API Key"
                />
                <button
                  type="button"
                  className="btn btn-ghost btn-icon"
                  onClick={() => setShowApiKey(!showApiKey)}
                  aria-label={showApiKey ? 'Hide API key' : 'Show API key'}
                >
                  {showApiKey ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
                {settings.llm.apiKey && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-icon"
                    onClick={copyApiKey}
                    aria-label="Copy API key"
                  >
                    <Copy className="w-5 h-5" />
                  </button>
                )}
              </div>
              <p className="form-hint">Your API key is stored locally and never shared</p>
            </div>

            <div className="form-group">
              <label className="form-label">Base URL</label>
              <input
                type="url"
                className="form-input"
                value={settings.llm.baseUrl}
                onChange={(e) => handleLLMChange('baseUrl', e.target.value)}
                placeholder="https://api.anthropic.com"
                aria-label="Base URL"
              />
              <p className="form-hint">API endpoint URL (use default for standard providers)</p>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Model</label>
                <select
                  className="form-select"
                  value={settings.llm.model}
                  onChange={(e) => handleLLMChange('model', e.target.value)}
                >
                  {currentProvider.models.map(m => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Temperature</label>
                <div className="slider-container">
                  <input
                    type="range"
                    className="form-slider"
                    min="0"
                    max="2"
                    step="0.1"
                    value={settings.llm.temperature}
                    onChange={(e) => handleLLMChange('temperature', parseFloat(e.target.value))}
                    aria-label="Temperature"
                  />
                  <span className="slider-value">{settings.llm.temperature.toFixed(1)}</span>
                </div>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Max Tokens</label>
              <input
                type="number"
                className="form-input"
                value={settings.llm.maxTokens}
                onChange={(e) => handleLLMChange('maxTokens', parseInt(e.target.value) || 4096)}
                min="1"
                max="128000"
                aria-label="Max tokens"
              />
            </div>

            {/* Test Connection Button */}
            <div className="form-group">
              <button
                type="button"
                className="btn btn-outline"
                onClick={testConnection}
                disabled={testStatus === 'testing' || !settings.llm.apiKey.trim()}
              >
                {testStatus === 'testing' ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    Testing...
                  </>
                ) : (
                  <>
                    <TestTube className="w-4 h-4 mr-2" />
                    Test Connection
                  </>
                )}
              </button>
              {testStatus === 'success' && (
                <div className="test-result success">
                  <CheckCircle className="w-4 h-4 mr-2" />
                  {testMessage}
                </div>
              )}
              {testStatus === 'error' && (
                <div className="test-result error">
                  <AlertCircle className="w-4 h-4 mr-2" />
                  {testMessage}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* General Settings */}
        <section className="settings-section">
          <div className="section-header">
            <h2 className="section-title">
              <Monitor className="w-5 h-5 inline-block mr-2" />
              General
            </h2>
          </div>

          <div className="settings-form">
            <div className="form-group checkbox-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  className="form-checkbox"
                  checked={settings.notifications}
                  onChange={(e) => setSettings(prev => ({ ...prev, notifications: e.target.checked }))}
                />
                <span className="checkbox-text">Enable notifications</span>
              </label>
            </div>

            <div className="form-group checkbox-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  className="form-checkbox"
                  checked={settings.autoSave}
                  onChange={(e) => setSettings(prev => ({ ...prev, autoSave: e.target.checked }))}
                />
                <span className="checkbox-text">Auto-save conversations</span>
              </label>
            </div>

            <div className="form-group">
              <label className="form-label">Language</label>
              <select
                className="form-select"
                value={settings.language}
                onChange={(e) => setSettings(prev => ({ ...prev, language: e.target.value }))}
              >
                <option value="en">English</option>
                <option value="es">Spanish</option>
                <option value="fr">French</option>
                <option value="de">German</option>
                <option value="ja">Japanese</option>
                <option value="ko">Korean</option>
                <option value="zh">Chinese</option>
              </select>
            </div>
          </div>
        </section>

        {/* Appearance */}
        <section className="settings-section">
          <div className="section-header">
            <h2 className="section-title">
              <Palette className="w-5 h-5 inline-block mr-2" />
              Appearance
            </h2>
          </div>

          <div className="settings-form">
            <div className="form-group">
              <label className="form-label">Theme</label>
              <select
                className="form-select"
                value={settings.theme}
                onChange={(e) => setSettings(prev => ({ ...prev, theme: e.target.value }))}
                disabled
              >
                <option value="dark">Dark (Only)</option>
              </select>
              <p className="form-hint">Dark theme is the only option - matches the desktop app</p>
            </div>
          </div>
        </section>

        {/* Data & Storage */}
        <section className="settings-section">
          <div className="section-header">
            <h2 className="section-title">
              <Database className="w-5 h-5 inline-block mr-2" />
              Data & Storage
            </h2>
          </div>

          <div className="settings-form">
            <div className="form-group">
              <button type="button" className="btn btn-outline" onClick={() => {}}>
                <RefreshCw className="w-4 h-4 mr-2" />
                Clear Local Storage
              </button>
              <p className="form-hint">Removes all locally stored conversations and settings</p>
            </div>

            <div className="form-group">
              <button type="button" className="btn btn-outline btn-danger" onClick={() => {}}>
                <Trash2 className="w-4 h-4 mr-2" />
                Delete Account Data
              </button>
              <p className="form-hint">Permanently deletes all your data from the server</p>
            </div>
          </div>
        </section>

        {/* Save Button */}
        <div className="settings-save-bar">
          <button
            className="btn btn-primary"
            onClick={saveSettings}
            disabled={isSaving}
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Save Settings
              </>
            )}
          </button>

          {saveStatus === 'success' && (
            <div className="save-success">
              <CheckCircle className="w-4 h-4 mr-2" />
              Settings saved successfully!
            </div>
          )}

          {saveStatus === 'error' && (
            <div className="save-error">
              <AlertCircle className="w-4 h-4 mr-2" />
              Failed to save settings. Please try again.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;