import { useEffect, useState } from "react";
import { getTotalVisits, getVisitsByPath, getTimePeriodLabel, getRecentVisitors, getVisitorCount, type TimePeriod } from "@/utils/analytics";
import { listApplications, type CareerApplication } from "@/utils/careersData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Link } from "react-router-dom";
import { Edit, Settings, Wifi } from "lucide-react";
import VersionControl from "@/components/VersionControl";
import VisitorAnalytics from "@/components/VisitorAnalytics";

const AdminPanel = () => {
  const [totalVisits, setTotalVisits] = useState<number>(0);
  const [visitsByPath, setVisitsByPath] = useState<Record<string, number>>({});
  const [totalApps, setTotalApps] = useState<number>(0);
  const [jobApps, setJobApps] = useState<number>(0);
  const [internApps, setInternApps] = useState<number>(0);
  const [consultantCount, setConsultantCount] = useState<number>(0);
  const [recentApplications, setRecentApplications] = useState<CareerApplication[]>([]);
  const [currentUserIP, setCurrentUserIP] = useState<string>("Loading...");
  const [recentVisitors, setRecentVisitors] = useState<Array<{
    ip: string;
    lastVisit: string;
    visitCount: number;
  }>>([]);
  const [isEditMode, setIsEditMode] = useState<boolean>(() => {
    return localStorage.getItem('admin.editMode') === 'true';
  });
  const [timePeriod, setTimePeriod] = useState<TimePeriod>("lifetime");

  useEffect(() => {
    loadMetrics();
    loadCurrentIP();
  }, [timePeriod]);

  const loadCurrentIP = async () => {
    try {
      // Try to get IP from a public API
      const response = await fetch('https://api.ipify.org?format=json');
      const data = await response.json();
      setCurrentUserIP(data.ip);
    } catch (error) {
      try {
        // Fallback to another service
        const response = await fetch('https://httpbin.org/ip');
        const data = await response.json();
        setCurrentUserIP(data.origin);
      } catch (fallbackError) {
        setCurrentUserIP("Unable to detect IP");
      }
    }
  };

  const loadMetrics = async () => {
    // Load metrics based on selected time period
    const totalVisits = getTotalVisits(timePeriod);
    const visitsByPath = getVisitsByPath(timePeriod);
    
    setTotalVisits(totalVisits);
    setVisitsByPath(visitsByPath);

    // Load real visitor data
    const recentVisitorsData = getRecentVisitors(10);
    const formattedVisitors = recentVisitorsData.map(visitor => ({
      ip: visitor.ip,
      lastVisit: new Date(visitor.lastVisit).toLocaleString(),
      visitCount: visitor.visitCount
    }));
    setRecentVisitors(formattedVisitors);

    const apps = listApplications();
    setTotalApps(apps.length);
    setJobApps(apps.filter((a) => a.type === "job").length);
    setInternApps(apps.filter((a) => a.type === "internship").length);
    
    // Get recent applications (last 10, sorted by date)
    const sortedApps = apps.sort((a, b) => new Date(b.createdAtIso).getTime() - new Date(a.createdAtIso).getTime());
    setRecentApplications(sortedApps.slice(0, 10));

    // Simple heuristic for "consultant" detection
    const consultantKeywords = /consult|consultant|consulting|advisor|advisory/i;
    setConsultantCount(apps.filter((a) => {
      const hay = [a.roleOrInterest ?? "", a.coverLetter ?? "", a.fullName ?? "", a.email ?? ""].join(" ");
      return consultantKeywords.test(hay);
    }).length);
  };

  const toggleEditMode = () => {
    const newEditMode = !isEditMode;
    setIsEditMode(newEditMode);
    localStorage.setItem('admin.editMode', newEditMode.toString());
    // Trigger a custom event to notify AdminLayout
    window.dispatchEvent(new CustomEvent('adminEditModeChanged', { 
      detail: { isEditMode: newEditMode } 
    }));
  };

  function handleRefreshMetrics() {
    loadMetrics();
    loadCurrentIP();
  }

  return (
    <div className="p-4 lg:p-6">
      <div className="mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-4">
          <h1 className="text-xl lg:text-2xl font-bold">Admin Dashboard</h1>
          <div className="flex gap-2">
            <Button 
              variant={isEditMode ? "default" : "outline"} 
              size="sm"
              onClick={toggleEditMode}
              className="flex items-center gap-2"
            >
              {isEditMode ? <Settings className="h-4 w-4" /> : <Edit className="h-4 w-4" />}
              {isEditMode ? "Exit Edit Mode" : "Edit Pages"}
            </Button>
            <Button variant="outline" size="sm" onClick={handleRefreshMetrics}>Refresh</Button>
            <Select
              value={timePeriod}
              onValueChange={(value: TimePeriod) => setTimePeriod(value)}
            >
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="week">This Week</SelectItem>
                <SelectItem value="month">This Month</SelectItem>
                <SelectItem value="year">This Year</SelectItem>
                <SelectItem value="lifetime">Lifetime</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4 mb-4">
          <div className="p-3 lg:p-4 bg-white shadow rounded">
            <div className="text-xs lg:text-sm text-muted-foreground">Total Page Visits</div>
            <div className="text-lg lg:text-2xl font-bold">{totalVisits}</div>
          </div>
          <div className="p-3 lg:p-4 bg-white shadow rounded">
            <div className="text-xs lg:text-sm text-muted-foreground">Total Applications</div>
            <div className="text-lg lg:text-2xl font-bold">{totalApps}</div>
          </div>
          <div className="p-3 lg:p-4 bg-white shadow rounded">
            <div className="text-xs lg:text-sm text-muted-foreground">Job Applications</div>
            <div className="text-lg lg:text-2xl font-bold">{jobApps}</div>
          </div>
          <div className="p-3 lg:p-4 bg-white shadow rounded">
            <div className="text-xs lg:text-sm text-muted-foreground">Intern Applications</div>
            <div className="text-lg lg:text-2xl font-bold">{internApps}</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
          <div className="p-3 lg:p-4 bg-white shadow rounded">
            <div className="text-xs lg:text-sm text-muted-foreground">Consultant (heuristic)</div>
            <div className="text-lg lg:text-2xl font-bold">{consultantCount}</div>
            <div className="text-xs text-muted-foreground mt-2">Detected by keyword heuristic (role/interest & cover letter). Can be replaced by AI classifier.</div>
          </div>
          <div className="p-3 lg:p-4 bg-white shadow rounded">
            <div className="text-xs lg:text-sm text-muted-foreground">Visits by path (sample)</div>
            <div className="text-sm mt-2">
              {Object.entries(visitsByPath).length === 0 ? (
                <div className="text-muted-foreground">No visit data</div>
              ) : (
                <ul className="text-xs lg:text-sm">
                  {Object.entries(visitsByPath).slice(0, 6).map(([p, c]) => (
                    <li key={p} className="flex justify-between"><span className="truncate mr-2">{p}</span><span className="font-semibold">{c}</span></li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        {/* Recent Applications Section */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <CardTitle className="text-base lg:text-lg">Recent Applications</CardTitle>
              <Link to="/admin/applications">
                <Button variant="outline" size="sm" className="w-full sm:w-auto">View All</Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {recentApplications.length === 0 ? (
              <p className="text-muted-foreground text-sm">No applications found.</p>
            ) : (
              <div className="space-y-3">
                {recentApplications.map((app) => (
                  <div key={app.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 bg-muted/30 rounded-lg gap-2">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="min-w-0 flex-1">
                        <div className="font-medium text-sm">{app.fullName}</div>
                        <div className="text-xs text-muted-foreground truncate">
                          {app.email}
                        </div>
                        {app.roleOrInterest && (
                          <div className="text-xs text-muted-foreground truncate">
                            {app.roleOrInterest}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end gap-2 flex-shrink-0">
                      <Badge variant={app.type === 'job' ? 'default' : 'secondary'} className="text-xs">
                        {app.type}
                      </Badge>
                      <div className="text-xs text-muted-foreground">
                        {new Date(app.createdAtIso).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Version Control Section */}
        <VersionControl />

        {/* Visitor Analytics Section */}
        <VisitorAnalytics />

        {/* IP Address Information Section */}
        <Card className="mt-6">
          <CardHeader className="pb-3">
            <CardTitle className="text-base lg:text-lg flex items-center gap-2">
              <Wifi className="h-5 w-5" />
              Network Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Current User IP */}
              <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-sm font-medium text-blue-900">Your Current IP Address</span>
                </div>
                <div className="text-lg font-mono font-bold text-blue-800">{currentUserIP}</div>
                <div className="text-xs text-blue-600 mt-1">
                  This is the IP address you're accessing the admin panel from
                </div>
              </div>

              {/* Recent Visitors */}
              <div className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg border border-purple-200">
                <div className="text-sm font-medium text-purple-900 mb-3">Recent Visitor IPs</div>
                {recentVisitors.length === 0 ? (
                  <div className="text-xs text-purple-600">No visitor data available</div>
                ) : (
                  <div className="space-y-2 max-h-32 overflow-y-auto">
                    {recentVisitors.map((visitor, index) => (
                      <div key={index} className="flex justify-between items-center text-xs">
                        <span className="font-mono text-purple-800">{visitor.ip}</span>
                        <div className="text-right">
                          <div className="text-purple-600">{visitor.visitCount} visits</div>
                          <div className="text-purple-500">
                            {new Date(visitor.lastVisit).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            
            <div className="mt-4 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
              <div className="text-xs text-yellow-800">
                <strong>Note:</strong> IP addresses are collected for analytics and security purposes only. 
                This information helps track website usage patterns and detect potential security issues.
              </div>
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  );
};

export default AdminPanel;
