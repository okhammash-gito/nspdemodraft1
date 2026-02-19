// Client-side audit logging utility
// For events that need to be logged from the frontend (like user login)

import { supabase } from '@/integrations/supabase/client';

export interface AuditEventData {
  action_type: string;
  entity_type: string;
  entity_id: string;
  old_value?: any;
  new_value?: any;
  project_id?: string;
}

export const logAuditEvent = async (data: AuditEventData): Promise<void> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      console.warn('Cannot log audit event: No authenticated user');
      return;
    }

    const { error } = await supabase.rpc('log_audit_event', {
      p_action_type: data.action_type,
      p_entity_type: data.entity_type,
      p_entity_id: data.entity_id,
      p_user_id: user.id,
      p_old_value: data.old_value ? JSON.parse(JSON.stringify(data.old_value)) : null,
      p_new_value: data.new_value ? JSON.parse(JSON.stringify(data.new_value)) : null,
      p_project_id: data.project_id || null
    });

    if (error) {
      console.error('Failed to log audit event:', error);
    }
  } catch (error) {
    console.error('Error logging audit event:', error);
  }
};

// Specific helper functions for common audit events
export const logUserLogin = async (userId: string): Promise<void> => {
  await logAuditEvent({
    action_type: 'user_login',
    entity_type: 'user',
    entity_id: userId,
    new_value: {
      timestamp: new Date().toISOString(),
      user_agent: navigator.userAgent
    }
  });
};

export const logUserDeactivation = async (targetUserId: string, reason?: string): Promise<void> => {
  await logAuditEvent({
    action_type: 'user_deactivated',
    entity_type: 'user',
    entity_id: targetUserId,
    new_value: {
      deactivated_at: new Date().toISOString(),
      reason: reason || 'No reason provided'
    }
  });
};