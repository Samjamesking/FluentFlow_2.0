import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Request, Response, NextFunction } from 'express';

const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '';
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

export const isSupabaseServerConfigured = Boolean(supabaseUrl && serviceRoleKey);

export const supabaseAdmin: SupabaseClient | null = isSupabaseServerConfigured
  ? createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
  : null;

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: 'learner' | 'admin';
}

declare global {
  namespace Express {
    interface Request {
      authUser?: AuthenticatedUser;
      rawBody?: Buffer;
    }
  }
}

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  if (!supabaseAdmin) {
    if (process.env.ALLOW_DEMO_MODE !== 'false' && token.startsWith('demo-token:')) {
      const parts = token.split(':');
      const role = parts[2] === 'admin' ? 'admin' : 'learner';
      req.authUser = {
        id: parts[1] || 'demo-user-1',
        email: parts[3] || 'learner@fluentflow.demo',
        role,
      };
      return next();
    }
    return res.status(503).json({
      error: 'Supabase server credentials are not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.',
    });
  }

  if (!token) {
    return res.status(401).json({ error: 'Missing Authorization Bearer token.' });
  }

  const { data, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !data.user) {
    return res.status(401).json({ error: 'Invalid or expired authentication token.' });
  }

  const { data: profile } = await supabaseAdmin
    .from('profiles')
    .select('role, email')
    .eq('id', data.user.id)
    .maybeSingle();

  req.authUser = {
    id: data.user.id,
    email: profile?.email || data.user.email || '',
    role: profile?.role === 'admin' ? 'admin' : 'learner',
  };

  next();
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.authUser) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  if (req.authUser.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden: Administrator privileges required.' });
  }
  next();
}
