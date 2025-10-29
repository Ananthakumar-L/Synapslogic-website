// Secure authentication utility for admin access
// Implements multiple security layers including rate limiting, IP tracking, and secure token management

import CryptoJS from 'crypto-js';

// Security configuration
const AUTH_CONFIG = {
  MAX_LOGIN_ATTEMPTS: 3,
  LOCKOUT_DURATION: 15 * 60 * 1000, // 15 minutes
  SESSION_TIMEOUT: 2 * 60 * 60 * 1000, // 2 hours
  TOKEN_REFRESH_THRESHOLD: 30 * 60 * 1000, // 30 minutes
  SECURE_KEY: 'SynapsLogic_Admin_2025_SecureKey_#$@!',
};

// Authorized admin credentials (In production, this should be in a secure backend)
const ADMIN_CREDENTIALS = {
  username: 'synapslogic_admin',
  // Password: "SynapsLogic@2025!" (pre-hashed for security)
  passwordHash: '12f5795b14da3ebe9987bf6d24b6458c946f2ed7b3a971dca3ee3a821d793e99',
  email: 'admin@synapslogic.com',
  role: 'admin',
  permissions: ['dashboard', 'edit', 'analytics', 'applications', 'settings'],
};

interface LoginAttempt {
  ip: string;
  timestamp: number;
  success: boolean;
  userAgent: string;
}

interface AuthSession {
  token: string;
  user: {
    username: string;
    email: string;
    role: string;
    permissions: string[];
  };
  createdAt: number;
  expiresAt: number;
  lastActivity: number;
  ip: string;
  userAgent: string;
}

// Storage keys
const STORAGE_KEYS = {
  AUTH_SESSION: 'synapslogic.auth.session',
  LOGIN_ATTEMPTS: 'synapslogic.auth.attempts',
  SECURITY_LOG: 'synapslogic.auth.security_log',
  FAILED_IPS: 'synapslogic.auth.failed_ips',
};

// Utility functions
function hashPassword(password: string): string {
  return CryptoJS.SHA256(password + AUTH_CONFIG.SECURE_KEY).toString();
}

function generateSecureToken(): string {
  const timestamp = Date.now().toString();
  const random = Math.random().toString(36).substring(2);
  const combined = timestamp + random + AUTH_CONFIG.SECURE_KEY;
  return CryptoJS.SHA256(combined).toString();
}

function getCurrentIP(): Promise<string> {
  return new Promise(async (resolve) => {
    try {
      const response = await fetch('https://api.ipify.org?format=json');
      const data = await response.json();
      resolve(data.ip);
    } catch {
      resolve('unknown');
    }
  });
}

function logSecurityEvent(event: string, details: any): void {
  try {
    const logs = JSON.parse(localStorage.getItem(STORAGE_KEYS.SECURITY_LOG) || '[]');
    logs.push({
      timestamp: Date.now(),
      event,
      details,
      userAgent: navigator.userAgent,
    });
    
    // Keep only last 100 security events
    if (logs.length > 100) {
      logs.splice(0, logs.length - 100);
    }
    
    localStorage.setItem(STORAGE_KEYS.SECURITY_LOG, JSON.stringify(logs));
  } catch (error) {
    console.error('Failed to log security event:', error);
  }
}

function getLoginAttempts(): LoginAttempt[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.LOGIN_ATTEMPTS) || '[]');
  } catch {
    return [];
  }
}

function addLoginAttempt(ip: string, success: boolean): void {
  const attempts = getLoginAttempts();
  attempts.push({
    ip,
    timestamp: Date.now(),
    success,
    userAgent: navigator.userAgent,
  });
  
  // Keep only last 50 attempts
  if (attempts.length > 50) {
    attempts.splice(0, attempts.length - 50);
  }
  
  localStorage.setItem(STORAGE_KEYS.LOGIN_ATTEMPTS, JSON.stringify(attempts));
}

function isIPLocked(ip: string): boolean {
  const attempts = getLoginAttempts();
  const recentFailures = attempts.filter(
    attempt => 
      attempt.ip === ip && 
      !attempt.success && 
      Date.now() - attempt.timestamp < AUTH_CONFIG.LOCKOUT_DURATION
  );
  
  return recentFailures.length >= AUTH_CONFIG.MAX_LOGIN_ATTEMPTS;
}

function validateCredentials(username: string, password: string): boolean {
  const passwordHash = hashPassword(password);
  return username === ADMIN_CREDENTIALS.username && passwordHash === ADMIN_CREDENTIALS.passwordHash;
}

// Main authentication functions
export async function login(username: string, password: string): Promise<{
  success: boolean;
  message: string;
  session?: AuthSession;
  remainingAttempts?: number;
}> {
  const ip = await getCurrentIP();
  
  // Check if IP is locked
  if (isIPLocked(ip)) {
    logSecurityEvent('LOGIN_BLOCKED_IP_LOCKED', { ip, username });
    return {
      success: false,
      message: 'Too many failed attempts. Please try again in 15 minutes.',
    };
  }
  
  // Validate credentials
  if (!validateCredentials(username, password)) {
    addLoginAttempt(ip, false);
    
    const attempts = getLoginAttempts();
    const recentFailures = attempts.filter(
      attempt => 
        attempt.ip === ip && 
        !attempt.success && 
        Date.now() - attempt.timestamp < AUTH_CONFIG.LOCKOUT_DURATION
    );
    
    const remainingAttempts = AUTH_CONFIG.MAX_LOGIN_ATTEMPTS - recentFailures.length;
    
    logSecurityEvent('LOGIN_FAILED', { ip, username, remainingAttempts });
    
    return {
      success: false,
      message: remainingAttempts > 0 
        ? `Invalid credentials. ${remainingAttempts} attempts remaining.`
        : 'Account locked due to too many failed attempts.',
      remainingAttempts,
    };
  }
  
  // Create secure session
  const now = Date.now();
  const token = generateSecureToken();
  const session: AuthSession = {
    token,
    user: {
      username: ADMIN_CREDENTIALS.username,
      email: ADMIN_CREDENTIALS.email,
      role: ADMIN_CREDENTIALS.role,
      permissions: ADMIN_CREDENTIALS.permissions,
    },
    createdAt: now,
    expiresAt: now + AUTH_CONFIG.SESSION_TIMEOUT,
    lastActivity: now,
    ip,
    userAgent: navigator.userAgent,
  };
  
  // Store session
  localStorage.setItem(STORAGE_KEYS.AUTH_SESSION, JSON.stringify(session));
  
  // Log successful login
  addLoginAttempt(ip, true);
  logSecurityEvent('LOGIN_SUCCESS', { ip, username });
  
  return {
    success: true,
    message: 'Login successful',
    session,
  };
}

export function logout(): void {
  const session = getCurrentSession();
  if (session) {
    logSecurityEvent('LOGOUT', { 
      ip: session.ip, 
      username: session.user.username,
      sessionDuration: Date.now() - session.createdAt,
    });
  }
  
  localStorage.removeItem(STORAGE_KEYS.AUTH_SESSION);
}

export function getCurrentSession(): AuthSession | null {
  try {
    const sessionData = localStorage.getItem(STORAGE_KEYS.AUTH_SESSION);
    if (!sessionData) return null;
    
    const session: AuthSession = JSON.parse(sessionData);
    
    // Check if session is expired
    if (Date.now() > session.expiresAt) {
      localStorage.removeItem(STORAGE_KEYS.AUTH_SESSION);
      logSecurityEvent('SESSION_EXPIRED', { username: session.user.username });
      return null;
    }
    
    // Update last activity
    session.lastActivity = Date.now();
    localStorage.setItem(STORAGE_KEYS.AUTH_SESSION, JSON.stringify(session));
    
    return session;
  } catch {
    return null;
  }
}

export function isAuthenticated(): boolean {
  return getCurrentSession() !== null;
}

export function hasPermission(permission: string): boolean {
  const session = getCurrentSession();
  return session?.user.permissions.includes(permission) || false;
}

export function refreshSession(): boolean {
  const session = getCurrentSession();
  if (!session) return false;
  
  // Check if session needs refresh
  const timeUntilExpiry = session.expiresAt - Date.now();
  if (timeUntilExpiry < AUTH_CONFIG.TOKEN_REFRESH_THRESHOLD) {
    session.expiresAt = Date.now() + AUTH_CONFIG.SESSION_TIMEOUT;
    session.token = generateSecureToken();
    localStorage.setItem(STORAGE_KEYS.AUTH_SESSION, JSON.stringify(session));
    
    logSecurityEvent('SESSION_REFRESHED', { username: session.user.username });
    return true;
  }
  
  return false;
}

export function getSecurityInfo(): {
  recentAttempts: LoginAttempt[];
  currentSession: AuthSession | null;
  isLocked: boolean;
  sessionTimeRemaining: number;
} {
  const session = getCurrentSession();
  const attempts = getLoginAttempts();
  
  return {
    recentAttempts: attempts.slice(-10), // Last 10 attempts
    currentSession: session,
    isLocked: session ? isIPLocked(session.ip) : false,
    sessionTimeRemaining: session ? session.expiresAt - Date.now() : 0,
  };
}

// Force logout all sessions (security measure)
export function forceLogoutAll(): void {
  localStorage.removeItem(STORAGE_KEYS.AUTH_SESSION);
  logSecurityEvent('FORCE_LOGOUT_ALL', { reason: 'Security measure' });
}

// Check for suspicious activity
export function detectSuspiciousActivity(): boolean {
  const attempts = getLoginAttempts();
  const recentAttempts = attempts.filter(
    attempt => Date.now() - attempt.timestamp < 60 * 60 * 1000 // Last hour
  );
  
  // Flag as suspicious if more than 10 attempts in the last hour
  return recentAttempts.length > 10;
}

// Clear failed login attempts (useful for debugging/admin reset)
export function clearFailedAttempts(): void {
  localStorage.removeItem(STORAGE_KEYS.LOGIN_ATTEMPTS);
  logSecurityEvent('FAILED_ATTEMPTS_CLEARED', { admin: true });
}