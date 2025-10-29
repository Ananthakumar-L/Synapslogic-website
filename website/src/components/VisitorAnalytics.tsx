import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getVisitorStats, checkServerHealth } from "@/utils/analyticsBackend";
import { Globe, MapPin, Users, Eye, Server, Wifi, WifiOff } from "lucide-react";

interface VisitorStats {
  totalUniqueIPs: number;
  totalPageViews: number;
  userPageViews: number;
  adminPageViews: number;
  recentVisitors: Array<{
    ip: string;
    lastVisit: string;
    visitCount: number;
    userVisits: number;
    adminVisits: number;
  }>;
  allVisitors: Array<{
    ip: string;
    firstVisit: string;
    lastVisit: string;
    visitCount: number;
    userVisits: number;
    adminVisits: number;
    userAgent: string;
  }>;
}

const VisitorAnalytics = () => {
  const [stats, setStats] = useState<VisitorStats | null>(null);
  const [isServerOnline, setIsServerOnline] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    loadVisitorStats();
    
    // Check server status and refresh data every 5 seconds for real-time updates
    const realTimeInterval = setInterval(() => {
      loadVisitorStats();
    }, 5000);
    
    return () => clearInterval(realTimeInterval);
  }, []);

  const checkHealth = async () => {
    const isOnline = await checkServerHealth();
    setIsServerOnline(isOnline);
  };

  const loadVisitorStats = async () => {
    if (!isLoading) {
      // Silent refresh for real-time updates
    } else {
      setIsLoading(true);
    }
    
    // Check server health
    await checkHealth();
    
    // Load visitor statistics only if server is online
    if (isServerOnline) {
      const visitorData = await getVisitorStats();
      setStats(visitorData);
    } else {
      // Show zero stats when server is disconnected
      setStats({
        totalUniqueIPs: 0,
        totalPageViews: 0,
        userPageViews: 0,
        adminPageViews: 0,
        allVisitors: [],
        recentVisitors: []
      });
    }
    
    setIsLoading(false);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const getTopEntries = (data: Record<string, number>, limit: number = 5) => {
    return Object.entries(data)
      .sort(([,a], [,b]) => b - a)
      .slice(0, limit);
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5" />
            Visitor Analytics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
              <p className="text-sm text-muted-foreground">Loading visitor data...</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Server Status */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-sm">
            <Server className="h-4 w-4" />
            Analytics Server Status
            {isServerOnline ? (
              <Badge variant="default" className="flex items-center gap-1">
                <Wifi className="h-3 w-3" />
                Online
              </Badge>
            ) : (
              <Badge variant="destructive" className="flex items-center gap-1">
                <WifiOff className="h-3 w-3" />
                Offline
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <p className="text-xs text-muted-foreground">
            {isServerOnline 
              ? "🔍 Real-time IP tracking active (updates every 5 seconds)"
              : "⚠️ Using fallback analytics (localStorage only)"
            }
          </p>
        </CardContent>
      </Card>

      {/* Real-time IP Tracking Overview */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm">
                <Users className="h-4 w-4" />
                Unique IP Addresses
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{isServerOnline ? stats.totalUniqueIPs : 0}</div>
              <p className="text-xs text-muted-foreground">Total unique visitors</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm">
                <Eye className="h-4 w-4" />
                User Views
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{isServerOnline ? stats.userPageViews : 0}</div>
              <p className="text-xs text-muted-foreground">Public page visits</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm">
                <Eye className="h-4 w-4" />
                Admin Views
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{isServerOnline ? stats.adminPageViews : 0}</div>
              <p className="text-xs text-muted-foreground">Admin panel visits</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm">
                <Eye className="h-4 w-4" />
                Total Views
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{isServerOnline ? stats.totalPageViews : 0}</div>
              <p className="text-xs text-muted-foreground">All page visits</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Real-time IP Address List */}
      {stats && stats.allVisitors.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <Globe className="h-4 w-4" />
              Real-time IP Addresses & Visit Counts
              <Badge variant="secondary" className="ml-2">
                Auto-refresh every 5s
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="max-h-96 overflow-y-auto space-y-3">
              {stats.allVisitors.map((visitor, index) => (
                <div key={visitor.ip} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg border">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <Badge variant="outline" className="font-mono text-sm">
                        {visitor.ip}
                      </Badge>
                      <div className="text-xs text-muted-foreground">
                        #{index + 1}
                      </div>
                    </div>
                    <div className="mt-1 text-xs text-muted-foreground">
                      <span>First: {formatDate(visitor.firstVisit)}</span>
                      <span className="mx-2">•</span>
                      <span>Last: {formatDate(visitor.lastVisit)}</span>
                    </div>
                  </div>
                  <div className="text-right space-y-1">
                    <div className="flex gap-2">
                      <Badge variant="secondary" className="text-blue-600">
                        U: {visitor.userVisits}
                      </Badge>
                      <Badge variant="secondary" className="text-red-600">
                        A: {visitor.adminVisits}
                      </Badge>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Total: {visitor.visitCount}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Visitors */}
      {stats && stats.recentVisitors.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <Users className="h-4 w-4" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats.recentVisitors.map((visitor, index) => (
                <div key={visitor.ip} className="flex items-center justify-between p-2 bg-muted/30 rounded">
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="font-mono text-xs">
                        {visitor.ip}
                      </Badge>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {formatDate(visitor.lastVisit)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex gap-1 mb-1">
                      <Badge variant="outline" className="text-xs text-blue-600">
                        U: {visitor.userVisits}
                      </Badge>
                      <Badge variant="outline" className="text-xs text-red-600">
                        A: {visitor.adminVisits}
                      </Badge>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Total: {visitor.visitCount}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* No Data Message */}
      {!isServerOnline && !stats && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center text-muted-foreground">
              <Server className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>Analytics server is offline.</p>
              <p className="text-xs">Start the server to collect visitor data with IP addresses.</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default VisitorAnalytics;