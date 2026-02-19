import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { AppShell } from '@/components/layout/AppShell';
import {
  NspCard,
  NspButton,
  NspBadge,
} from '@/components/ui/nsp-components';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Plus, Edit3, Trash2, Settings, ArrowLeft, Save } from 'lucide-react';
import { toast } from 'sonner';

interface TaskTemplate {
  id: string;
  name: string;
  description: string;
  phase: string;
  default_assignee_role: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  estimated_duration_days: number;
  trigger_type: 'manual' | 'on_phase_entry' | 'on_doc_upload';
  trigger_doc_type?: string;
  depends_on_template_id?: string;
  created_at: string;
}

interface Project {
  id: string;
  project_name: string;
  current_phase: string;
}

export default function WorkflowConfig() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [project, setProject] = useState<Project | null>(null);
  const [templates, setTemplates] = useState<TaskTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [selectedPhase, setSelectedPhase] = useState<string>('intake');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<TaskTemplate | null>(null);
  
  const [newTemplate, setNewTemplate] = useState({
    name: '',
    description: '',
    phase: 'intake',
    default_assignee_role: 'project_member',
    priority: 'medium' as 'low' | 'medium' | 'high' | 'critical',
    estimated_duration_days: 7,
    trigger_type: 'manual' as 'manual' | 'on_phase_entry' | 'on_doc_upload',
    trigger_doc_type: '',
    depends_on_template_id: '',
  });

  const phases = [
    { value: 'intake', label: 'PSE Intake Review' },
    { value: 'design', label: 'Engineering/Design Review' },
    { value: 'permits', label: 'Permits & Site Readiness' },
    { value: 'construction', label: 'Construction' },
    { value: 'commissioning', label: 'Commissioning' },
    { value: 'complete', label: 'Complete' }
  ];

  const roles = [
    { value: 'project_manager', label: 'Project Manager' },
    { value: 'account_manager', label: 'Account Manager' },
    { value: 'project_member', label: 'Project Member' },
    { value: 'viewer', label: 'Viewer' }
  ];

  const docTypes = [
    { value: 'plans', label: 'Plans' },
    { value: 'permits', label: 'Permits' },
    { value: 'certificates', label: 'Certificates' },
    { value: 'quotes', label: 'Quotes' },
    { value: 'reports', label: 'Reports' },
    { value: 'other', label: 'Other' }
  ];

  useEffect(() => {
    checkPermissions();
  }, []);

  useEffect(() => {
    if (currentUser) {
      loadProject();
      loadTaskTemplates();
    }
  }, [currentUser, id]);

  const checkPermissions = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate('/login');
        return;
      }

      const { data: profile, error } = await supabase
        .from('nsp_user_profiles')
        .select('*')
        .eq('id', session.user.id)
        .single();

      if (error) throw error;

      // Only allow PMs to access workflow config
      if (profile.user_type !== 'internal' || profile.portal_role !== 'project_manager') {
        toast.error('Access denied. Only Project Managers can configure workflows.');
        navigate(`/projects/${id}`);
        return;
      }

      setCurrentUser(profile);
    } catch (error) {
      console.error('Error checking permissions:', error);
      navigate('/login');
    }
  };

  const loadProject = async () => {
    try {
      const { data, error } = await supabase
        .from('projects')
        .select('id, project_name, current_phase')
        .eq('id', id)
        .single();

      if (error) throw error;
      setProject(data);
    } catch (error) {
      console.error('Error loading project:', error);
      toast.error('Failed to load project');
    }
  };

  const loadTaskTemplates = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('task_templates')
        .select('*')
        .order('phase', { ascending: true })
        .order('created_at', { ascending: true });

      if (error) throw error;
      setTemplates(data || []);
    } catch (error) {
      console.error('Error loading task templates:', error);
      toast.error('Failed to load task templates');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveTemplate = async () => {
    try {
      const templateData = {
        ...newTemplate,
        trigger_doc_type: newTemplate.trigger_type === 'on_doc_upload' ? newTemplate.trigger_doc_type : null,
        depends_on_template_id: newTemplate.depends_on_template_id || null,
        created_by: currentUser.id,
      };

      let error;
      if (editingTemplate) {
        // Update existing template
        const { error: updateError } = await supabase
          .from('task_templates')
          .update(templateData)
          .eq('id', editingTemplate.id);
        error = updateError;
      } else {
        // Create new template
        const { error: insertError } = await supabase
          .from('task_templates')
          .insert([templateData]);
        error = insertError;
      }

      if (error) throw error;

      toast.success(editingTemplate ? 'Template updated successfully' : 'Template created successfully');
      setShowAddForm(false);
      setEditingTemplate(null);
      setNewTemplate({
        name: '',
        description: '',
        phase: 'intake',
        default_assignee_role: 'project_member',
        priority: 'medium',
        estimated_duration_days: 7,
        trigger_type: 'manual',
        trigger_doc_type: '',
        depends_on_template_id: '',
      });
      loadTaskTemplates();
    } catch (error) {
      console.error('Error saving template:', error);
      toast.error('Failed to save template');
    }
  };

  const handleEditTemplate = (template: TaskTemplate) => {
    setEditingTemplate(template);
    setNewTemplate({
      name: template.name,
      description: template.description || '',
      phase: template.phase,
      default_assignee_role: template.default_assignee_role,
      priority: template.priority,
      estimated_duration_days: template.estimated_duration_days,
      trigger_type: template.trigger_type,
      trigger_doc_type: template.trigger_doc_type || '',
      depends_on_template_id: template.depends_on_template_id || '',
    });
    setShowAddForm(true);
  };

  const handleDeleteTemplate = async (templateId: string) => {
    if (!confirm('Are you sure you want to delete this template?')) return;

    try {
      const { error } = await supabase
        .from('task_templates')
        .delete()
        .eq('id', templateId);

      if (error) throw error;

      toast.success('Template deleted successfully');
      loadTaskTemplates();
    } catch (error) {
      console.error('Error deleting template:', error);
      toast.error('Failed to delete template');
    }
  };

  const getTemplatesForPhase = (phase: string) => {
    return templates.filter(t => t.phase === phase);
  };

  const getDependentTemplateName = (templateId: string) => {
    const template = templates.find(t => t.id === templateId);
    return template ? template.name : 'Unknown template';
  };

  if (loading) {
    return (
      <AppShell>
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-nsp-blue"></div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="container mx-auto px-4 py-6 max-w-6xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <NspButton
              variant="outline"
              size="sm"
              onClick={() => navigate(`/projects/${id}`)}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Project
            </NspButton>
            <div>
              <h1 className="text-2xl font-bold text-nsp-gray-dark flex items-center gap-2">
                <Settings className="h-6 w-6" />
                Workflow Configuration
              </h1>
              <p className="text-nsp-gray-medium">
                Configure task templates for {project?.project_name}
              </p>
            </div>
          </div>
          <NspButton
            onClick={() => setShowAddForm(true)}
            className="bg-nsp-blue hover:bg-blue-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Template
          </NspButton>
        </div>

        {/* Phase Selector */}
        <div className="mb-6">
          <div className="flex gap-2 flex-wrap">
            {phases.map(phase => (
              <NspButton
                key={phase.value}
                variant={selectedPhase === phase.value ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedPhase(phase.value)}
              >
                {phase.label} ({getTemplatesForPhase(phase.value).length})
              </NspButton>
            ))}
          </div>
        </div>

        {/* Add/Edit Template Form */}
        {showAddForm && (
          <NspCard className="mb-6 p-6">
            <h3 className="text-lg font-semibold mb-4">
              {editingTemplate ? 'Edit Template' : 'Add New Template'}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Template Name</label>
                <Input
                  value={newTemplate.name}
                  onChange={(e) => setNewTemplate({...newTemplate, name: e.target.value})}
                  placeholder="e.g., Initial Site Assessment"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Phase</label>
                <Select value={newTemplate.phase} onValueChange={(value) => setNewTemplate({...newTemplate, phase: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {phases.map(phase => (
                      <SelectItem key={phase.value} value={phase.value}>
                        {phase.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-1">Description</label>
                <Textarea
                  value={newTemplate.description}
                  onChange={(e) => setNewTemplate({...newTemplate, description: e.target.value})}
                  placeholder="Brief description of the task..."
                  rows={3}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Default Assignee Role</label>
                <Select value={newTemplate.default_assignee_role} onValueChange={(value) => setNewTemplate({...newTemplate, default_assignee_role: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {roles.map(role => (
                      <SelectItem key={role.value} value={role.value}>
                        {role.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Priority</label>
                <Select value={newTemplate.priority} onValueChange={(value) => setNewTemplate({...newTemplate, priority: value as 'low' | 'medium' | 'high' | 'critical'})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Estimated Duration (days)</label>
                <Input
                  type="number"
                  value={newTemplate.estimated_duration_days}
                  onChange={(e) => setNewTemplate({...newTemplate, estimated_duration_days: parseInt(e.target.value) || 7})}
                  min="1"
                  max="365"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Trigger Type</label>
                <Select value={newTemplate.trigger_type} onValueChange={(value) => setNewTemplate({...newTemplate, trigger_type: value as 'manual' | 'on_phase_entry' | 'on_doc_upload'})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="manual">Manual</SelectItem>
                    <SelectItem value="on_phase_entry">On Phase Entry</SelectItem>
                    <SelectItem value="on_doc_upload">On Document Upload</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {newTemplate.trigger_type === 'on_doc_upload' && (
                <div>
                  <label className="block text-sm font-medium mb-1">Document Type</label>
                  <Select value={newTemplate.trigger_doc_type} onValueChange={(value) => setNewTemplate({...newTemplate, trigger_doc_type: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select document type" />
                    </SelectTrigger>
                    <SelectContent>
                      {docTypes.map(docType => (
                        <SelectItem key={docType.value} value={docType.value}>
                          {docType.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-1">Depends on Template (optional)</label>
                <Select value={newTemplate.depends_on_template_id} onValueChange={(value) => setNewTemplate({...newTemplate, depends_on_template_id: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select dependency template" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">None</SelectItem>
                    {templates.filter(t => t.id !== editingTemplate?.id).map(template => (
                      <SelectItem key={template.id} value={template.id}>
                        {template.name} ({phases.find(p => p.value === template.phase)?.label})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex gap-2 mt-6">
              <NspButton onClick={handleSaveTemplate} className="bg-nsp-blue hover:bg-blue-700">
                <Save className="h-4 w-4 mr-2" />
                {editingTemplate ? 'Update Template' : 'Create Template'}
              </NspButton>
              <NspButton
                variant="outline"
                onClick={() => {
                  setShowAddForm(false);
                  setEditingTemplate(null);
                  setNewTemplate({
                    name: '',
                    description: '',
                    phase: 'intake',
                    default_assignee_role: 'project_member',
                    priority: 'medium',
                    estimated_duration_days: 7,
                    trigger_type: 'manual',
                    trigger_doc_type: '',
                    depends_on_template_id: '',
                  });
                }}
              >
                Cancel
              </NspButton>
            </div>
          </NspCard>
        )}

        {/* Templates List */}
        <div className="space-y-4">
          {getTemplatesForPhase(selectedPhase).length === 0 ? (
            <NspCard className="p-6 text-center">
              <p className="text-nsp-gray-medium">
                No templates configured for {phases.find(p => p.value === selectedPhase)?.label} phase
              </p>
            </NspCard>
          ) : (
            getTemplatesForPhase(selectedPhase).map(template => (
              <NspCard key={template.id} className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-medium text-nsp-gray-dark">{template.name}</h3>
                      <NspBadge variant="secondary" size="sm">
                        {template.priority}
                      </NspBadge>
                      <NspBadge variant="outline" size="sm">
                        {roles.find(r => r.value === template.default_assignee_role)?.label}
                      </NspBadge>
                    </div>
                    
                    <p className="text-sm text-nsp-gray-medium mb-2">{template.description}</p>
                    
                    <div className="flex items-center gap-4 text-xs text-nsp-gray-medium">
                      <span>Duration: {template.estimated_duration_days} days</span>
                      <span>Trigger: {template.trigger_type.replace('_', ' ')}</span>
                      {template.trigger_doc_type && (
                        <span>Doc type: {template.trigger_doc_type}</span>
                      )}
                      {template.depends_on_template_id && (
                        <span>Depends on: {getDependentTemplateName(template.depends_on_template_id)}</span>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex gap-2 ml-4">
                    <NspButton
                      variant="outline"
                      size="sm"
                      onClick={() => handleEditTemplate(template)}
                    >
                      <Edit3 className="h-3 w-3" />
                    </NspButton>
                    <NspButton
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDeleteTemplate(template.id)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </NspButton>
                  </div>
                </div>
              </NspCard>
            ))
          )}
        </div>
      </div>
    </AppShell>
  );
}