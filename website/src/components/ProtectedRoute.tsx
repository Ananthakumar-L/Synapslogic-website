import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { Shield, AlertTriangle, Timer, Lock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { isAuthenticated, getCurrentSession, refreshSession, logout, hasPermission } from "@/utils/auth";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredPermission?: string;
}

const ProtectedRoute = ({ children, requiredPermission }: ProtectedRouteProps) => {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [sessionInfo, setSessionInfo] = useState<any>(null);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const location = useLocation();

  useEffect(() => {
    checkAuthentication();
    
    // Set up session monitoring
    const interval = setInterval(() => {
      checkAuthentication();
      updateTimeRemaining();
    }, 30000); // Check every 30 seconds

    const timeInterval = setInterval(updateTimeRemaining, 1000); // Update timer every second

    return () => {
      clearInterval(interval);
      clearInterval(timeInterval);
    };
  }, [requiredPermission]);

  const checkAuthentication = async () => {
    try {
      // Check if user is authenticated
      if (!isAuthenticated()) {
        setIsAuthorized(false);
        setIsLoading(false);
        return;
      }

      const session = getCurrentSession();
      if (!session) {
        setIsAuthorized(false);
        setIsLoading(false);
        return;
      }

      // Check specific permission if required
      if (requiredPermission && !hasPermission(requiredPermission)) {
        setIsAuthorized(false);
        setIsLoading(false);
        return;
      }

      // Try to refresh session if needed
      refreshSession();

      setSessionInfo(session);
      setIsAuthorized(true);
      setIsLoading(false);
    } catch (error) {
      console.error('Authentication check failed:', error);
      setIsAuthorized(false);
      setIsLoading(false);
    }
  };

  const updateTimeRemaining = () => {
    const session = getCurrentSession();
    if (session) {
      const remaining = Math.max(0, session.expiresAt - Date.now());
      setTimeRemaining(remaining);
      
      // Auto-logout when session expires
      if (remaining <= 0) {
        handleLogout();
      }
    }
  };

  const handleLogout = () => {
    logout();
    setIsAuthorized(false);
  };

  const formatTimeRemaining = (ms: number): string => {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    } else {
      return `${seconds}s`;
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <Card className="bg-slate-800/90 border-slate-700 backdrop-blur-sm p-8">
          <CardContent className="text-center space-y-4">
            <div className="w-16 h-16 mx-auto bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              <Shield className="h-8 w-8 text-white animate-pulse" />
            </div>
            <div className="text-white">
              <h2 className="text-xl font-bold">Verifying Access</h2>
              <p className="text-slate-400 text-sm mt-2">Checking authentication status...</p>
            </div>
            <div className="flex justify-center">
              <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Not authenticated - redirect to login
  if (!isAuthorized) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  // Permission denied
  if (requiredPermission && !hasPermission(requiredPermission)) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
        <Card className="bg-slate-800/90 border-slate-700 backdrop-blur-sm max-w-md w-full">
          <CardContent className="text-center space-y-6 p-8">
            <div className="w-16 h-16 mx-auto bg-gradient-to-r from-red-500 to-orange-600 rounded-full flex items-center justify-center">
              <Lock className="h-8 w-8 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white mb-2">Access Denied</h2>
              <p className="text-slate-400 text-sm">
                You don't have permission to access this resource.
              </p>
              <p className="text-slate-500 text-xs mt-2">
                Required permission: <code className="bg-slate-700 px-2 py-1 rounded">{requiredPermission}</code>
              </p>
            </div>
            <div className="space-y-3">
              <Button 
                onClick={() => window.history.back()} 
                variant="outline"
                className="w-full border-slate-600 text-slate-200 hover:bg-slate-700"
              >
                Go Back
              </Button>
              <Button 
                onClick={handleLogout}
                className="w-full bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700"
              >
                Logout
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Session warning when time is running low
  const showSessionWarning = timeRemaining > 0 && timeRemaining < 10 * 60 * 1000; // Less than 10 minutes

  return (
    <div className="min-h-screen">
      {/* Session Status Bar */}
      {sessionInfo && (
        <div className={`fixed top-0 left-0 right-0 z-50 p-2 text-xs transition-colors ${
          showSessionWarning 
            ? 'bg-red-600/90 text-white' 
            : 'bg-slate-800/90 text-slate-300'
        }`}>
          <div className="container mx-auto flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${
                  showSessionWarning ? 'bg-red-300 animate-pulse' : 'bg-green-500'
                }`}></div>
                <span>Admin Session Active</span>
              </div>
              <span>User: {sessionInfo.user.username}</span>
              <span>IP: {sessionInfo.ip}</span>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Timer className="h-3 w-3" />
                <span>
                  {showSessionWarning ? 'Session expires in: ' : 'Time remaining: '}
                  <strong>{formatTimeRemaining(timeRemaining)}</strong>
                </span>
              </div>
              {showSessionWarning && (
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => window.location.reload()}
                  className="h-6 px-2 text-xs border-red-400 text-red-100 hover:bg-red-700"
                >
                  Extend Session
                </Button>
              )}
              <Button 
                size="sm" 
                variant="ghost"
                onClick={handleLogout}
                className="h-6 px-2 text-xs hover:bg-slate-700"
              >
                Logout
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Warning Banner for Low Session Time */}
      {showSessionWarning && (
        <div className="fixed top-10 left-0 right-0 z-40 p-3 bg-red-600/95 border-b border-red-500">
          <div className="container mx-auto flex items-center justify-center gap-2 text-white text-sm">
            <AlertTriangle className="h-4 w-4" />
            <span>
              Your session will expire in {formatTimeRemaining(timeRemaining)}. 
              Please save your work and refresh the page to extend your session.
            </span>
          </div>
        </div>
      )}

      {/* Main Content with top padding to account for status bar */}
      <div className={sessionInfo ? 'pt-8' : ''}>
        {children}
      </div>
    </div>
  );
};

export default ProtectedRoute;