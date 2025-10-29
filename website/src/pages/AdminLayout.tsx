import { useState, useEffect } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LogOut, Shield, User, Clock, Home, Settings, Briefcase, Mail, Navigation, FileText, Menu, X } from "lucide-react";
import { logout, getCurrentSession, refreshSession } from "@/utils/auth";

const AdminLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState<boolean>(() => {
    return localStorage.getItem('admin.editMode') === 'true';
  });
  const [sessionInfo, setSessionInfo] = useState<any>(null);
  const [timeRemaining, setTimeRemaining] = useState(0);

  useEffect(() => {
    const handleEditModeChange = (event: CustomEvent) => {
      setIsEditMode(event.detail.isEditMode);
    };

    window.addEventListener('adminEditModeChanged', handleEditModeChange as EventListener);
    
    loadSessionInfo();
    
    const interval = setInterval(() => {
      loadSessionInfo();
      refreshSession();
    }, 30000);

    const timeInterval = setInterval(updateTimeRemaining, 1000);
    
    return () => {
      window.removeEventListener('adminEditModeChanged', handleEditModeChange as EventListener);
      clearInterval(interval);
      clearInterval(timeInterval);
    };
  }, []);

  const loadSessionInfo = () => {
    const session = getCurrentSession();
    setSessionInfo(session);
  };

  const updateTimeRemaining = () => {
    const session = getCurrentSession();
    if (session) {
      const remaining = Math.max(0, session.expiresAt - Date.now());
      setTimeRemaining(remaining);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const formatTimeRemaining = (ms: number): string => {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);

    if (hours > 0) {
      return hours + 'h ' + minutes + 'm';
    } else if (minutes > 0) {
      return minutes + 'm';
    } else {
      return '<1m';
    }
  };

  const isActive = (path: string) => location.pathname === path;
  const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);
  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Compact Sidebar */}
      <aside className="hidden lg:flex w-64 bg-white border-r border-gray-200 flex-col fixed h-full shadow-sm overflow-hidden">
        {/* Compact Sidebar Header */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">SynapsLogic</h1>
              <p className="text-xs text-gray-500">Admin Panel</p>
            </div>
          </div>
          
          {/* Compact User Session Info */}
          {sessionInfo && (
            <div className="p-3 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-100">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                    <User className="w-3 h-3 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-900">{sessionInfo.user.username}</p>
                  </div>
                </div>
                <Badge variant="outline" className="text-xs border-blue-200 text-blue-700 px-1 py-0">
                  Admin
                </Badge>
              </div>
              
              {timeRemaining > 0 && (
                <div className="flex items-center gap-1 text-xs text-gray-600 mb-2">
                  <Clock className="w-3 h-3 text-blue-500" />
                  <span>{formatTimeRemaining(timeRemaining)}</span>
                </div>
              )}
              
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                className="w-full h-7 bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700 border border-red-200 text-xs"
              >
                <LogOut className="w-3 h-3 mr-1" />
                Logout
              </Button>
            </div>
          )}
        </div>
        
        {/* Compact Navigation Menu */}
        <nav className="flex-1 p-3 overflow-hidden">
          <div className="mb-3">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Main</p>
            <Link to="/admin" className={"flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors " + (isActive("/admin") ? "bg-blue-100 text-blue-700 border border-blue-200" : "text-gray-600 hover:bg-gray-100 hover:text-gray-900")}>
              <Home className="w-4 h-4" />
              Dashboard
            </Link>
          </div>

          {isEditMode && (
            <div className="mb-3">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Content</p>
              <div className="space-y-1">
                <Link to="/admin/home" className={"flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors " + (isActive("/admin/home") ? "bg-blue-100 text-blue-700 border border-blue-200" : "text-gray-600 hover:bg-gray-100 hover:text-gray-900")}>
                  <Home className="w-4 h-4" />
                  Home
                </Link>
                <Link to="/admin/services" className={"flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors " + (isActive("/admin/services") ? "bg-blue-100 text-blue-700 border border-blue-200" : "text-gray-600 hover:bg-gray-100 hover:text-gray-900")}>
                  <Briefcase className="w-4 h-4" />
                  Services
                </Link>
                <Link to="/admin/contact" className={"flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors " + (isActive("/admin/contact") ? "bg-blue-100 text-blue-700 border border-blue-200" : "text-gray-600 hover:bg-gray-100 hover:text-gray-900")}>
                  <Mail className="w-4 h-4" />
                  Contact
                </Link>
                <Link to="/admin/careers" className={"flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors " + (isActive("/admin/careers") ? "bg-blue-100 text-blue-700 border border-blue-200" : "text-gray-600 hover:bg-gray-100 hover:text-gray-900")}>
                  <Briefcase className="w-4 h-4" />
                  Careers
                </Link>
                <Link to="/admin/navigation" className={"flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors " + (isActive("/admin/navigation") ? "bg-blue-100 text-blue-700 border border-blue-200" : "text-gray-600 hover:bg-gray-100 hover:text-gray-900")}>
                  <Navigation className="w-4 h-4" />
                  Navigation
                </Link>
              </div>
            </div>
          )}

          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Management</p>
            <Link to="/admin/applications" className={"flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors " + (isActive("/admin/applications") ? "bg-blue-100 text-blue-700 border border-blue-200" : "text-gray-600 hover:bg-gray-100 hover:text-gray-900")}>
              <FileText className="w-4 h-4" />
              Applications
            </Link>
          </div>
        </nav>
      </aside>

      {/* Compact Mobile Sidebar */}
      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black bg-opacity-50" onClick={closeMobileMenu} />
          
          <aside className="relative w-64 bg-white shadow-xl flex flex-col h-full overflow-hidden">
            {/* Mobile Header */}
            <div className="p-3 border-b border-gray-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                  <Shield className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-gray-900">SynapsLogic</h2>
                  <p className="text-xs text-gray-500">Admin Panel</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={closeMobileMenu}
                className="p-1"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>

            {/* Mobile User Info */}
            {sessionInfo && (
              <div className="p-3 border-b border-gray-200">
                <div className="p-2 bg-gradient-to-r from-blue-50 to-purple-50 rounded-md border border-blue-100">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <User className="w-3 h-3 text-blue-600" />
                      <div>
                        <p className="text-xs font-medium">{sessionInfo.user.username}</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="text-xs px-1">
                      Admin
                    </Badge>
                  </div>
                  {timeRemaining > 0 && (
                    <div className="flex items-center gap-1 text-xs text-gray-600 mb-1">
                      <Clock className="w-3 h-3" />
                      <span>{formatTimeRemaining(timeRemaining)}</span>
                    </div>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleLogout}
                    className="w-full h-6 bg-red-50 text-red-600 hover:bg-red-100 text-xs"
                  >
                    <LogOut className="w-3 h-3 mr-1" />
                    Logout
                  </Button>
                </div>
              </div>
            )}
            
            {/* Mobile Navigation */}
            <nav className="flex-1 p-3 overflow-hidden">
              <div className="mb-2">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Main</p>
                <Link to="/admin" onClick={closeMobileMenu} className={"flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors " + (isActive("/admin") ? "bg-blue-100 text-blue-700" : "text-gray-600 hover:bg-gray-100")}>
                  <Home className="w-4 h-4" />
                  Dashboard
                </Link>
              </div>

              {isEditMode && (
                <div className="mb-2">
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Content</p>
                  <div className="space-y-1">
                    <Link to="/admin/home" onClick={closeMobileMenu} className={"flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors " + (isActive("/admin/home") ? "bg-blue-100 text-blue-700" : "text-gray-600 hover:bg-gray-100")}>
                      <Home className="w-4 h-4" />
                      Home
                    </Link>
                    <Link to="/admin/services" onClick={closeMobileMenu} className={"flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors " + (isActive("/admin/services") ? "bg-blue-100 text-blue-700" : "text-gray-600 hover:bg-gray-100")}>
                      <Briefcase className="w-4 h-4" />
                      Services
                    </Link>
                    <Link to="/admin/contact" onClick={closeMobileMenu} className={"flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors " + (isActive("/admin/contact") ? "bg-blue-100 text-blue-700" : "text-gray-600 hover:bg-gray-100")}>
                      <Mail className="w-4 h-4" />
                      Contact
                    </Link>
                    <Link to="/admin/careers" onClick={closeMobileMenu} className={"flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors " + (isActive("/admin/careers") ? "bg-blue-100 text-blue-700" : "text-gray-600 hover:bg-gray-100")}>
                      <Briefcase className="w-4 h-4" />
                      Careers
                    </Link>
                    <Link to="/admin/navigation" onClick={closeMobileMenu} className={"flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors " + (isActive("/admin/navigation") ? "bg-blue-100 text-blue-700" : "text-gray-600 hover:bg-gray-100")}>
                      <Navigation className="w-4 h-4" />
                      Navigation
                    </Link>
                  </div>
                </div>
              )}

              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Management</p>
                <Link to="/admin/applications" onClick={closeMobileMenu} className={"flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors " + (isActive("/admin/applications") ? "bg-blue-100 text-blue-700" : "text-gray-600 hover:bg-gray-100")}>
                  <FileText className="w-4 h-4" />
                  Applications
                </Link>
              </div>
            </nav>
          </aside>
        </div>
      )}

      {/* Mobile Menu Toggle Button - Fixed Position */}
      <div className="lg:hidden fixed top-4 left-4 z-40">
        <Button
          variant="outline"
          size="sm"
          onClick={toggleMobileMenu}
          className="bg-white shadow-lg border-gray-200"
        >
          <Menu className="w-5 h-5" />
        </Button>
      </div>

      {/* Main Content */}
      <main className="flex-1 lg:ml-64">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;