import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { 
  getVersions, 
  getCurrentVersion, 
  rollbackToVersion, 
  upgradeToLatestVersion, 
  deleteVersion, 
  initializeVersionControl,
  type WebsiteVersion 
} from "@/utils/versionControl";
import { RotateCcw, ArrowUp, Trash2, Clock, User, Calendar } from "lucide-react";

const VersionControl = () => {
  const [versions, setVersions] = useState<WebsiteVersion[]>([]);
  const [currentVersion, setCurrentVersion] = useState<WebsiteVersion | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    initializeVersionControl();
    loadVersions();
    
    // Listen for version updates
    const handleVersionUpdate = () => {
      loadVersions();
    };
    
    window.addEventListener('versionUpdated', handleVersionUpdate);
    
    return () => {
      window.removeEventListener('versionUpdated', handleVersionUpdate);
    };
  }, []);

  const loadVersions = () => {
    const allVersions = getVersions();
    setVersions(allVersions.slice(0, 10)); // Show last 10 versions
    setCurrentVersion(getCurrentVersion());
  };

  const handleRollback = async (versionId: string, versionNumber: string) => {
    setIsLoading(true);
    try {
      const success = rollbackToVersion(versionId);
      if (success) {
        loadVersions();
        toast({
          title: "Success",
          description: `Rolled back to ${versionNumber}`,
        });
        // Reload the page to reflect changes
        setTimeout(() => window.location.reload(), 1000);
      } else {
        throw new Error("Rollback failed");
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to rollback to version",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpgrade = async () => {
    setIsLoading(true);
    try {
      const success = upgradeToLatestVersion();
      if (success) {
        loadVersions();
        toast({
          title: "Success",
          description: "Upgraded to latest version",
        });
        // Reload the page to reflect changes
        setTimeout(() => window.location.reload(), 1000);
      } else {
        throw new Error("Upgrade failed");
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to upgrade to latest version",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteVersion = async (versionId: string, versionNumber: string) => {
    try {
      const success = deleteVersion(versionId);
      if (success) {
        loadVersions();
        toast({
          title: "Success",
          description: `Deleted ${versionNumber}`,
        });
      } else {
        toast({
          title: "Error",
          description: "Cannot delete active version",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete version",
        variant: "destructive",
      });
    }
  };

  const formatDate = (isoString: string) => {
    return new Date(isoString).toLocaleString();
  };

  const getTimeAgo = (isoString: string) => {
    const now = new Date();
    const past = new Date(isoString);
    const diffMs = now.getTime() - past.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <CardTitle className="text-base lg:text-lg">Version Control</CardTitle>
          <div className="flex gap-2">
            {!currentVersion?.isActive && (
              <Button 
                variant="default" 
                size="sm" 
                onClick={handleUpgrade}
                disabled={isLoading}
                className="flex items-center gap-2"
              >
                <ArrowUp className="h-4 w-4" />
                Upgrade to Latest
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {versions.length === 0 ? (
          <p className="text-muted-foreground text-sm">No versions found.</p>
        ) : (
          <div className="space-y-3">
            {versions.map((version, index) => (
              <div 
                key={version.id} 
                className={`flex flex-col lg:flex-row lg:items-center justify-between p-4 rounded-lg border gap-3 ${
                  version.isActive ? 'bg-primary/5 border-primary/20' : 'bg-muted/30'
                }`}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <h4 className="font-medium text-sm">{version.version}</h4>
                    {version.isActive && (
                      <Badge variant="default" className="text-xs">Current</Badge>
                    )}
                    {index === 0 && !version.isActive && (
                      <Badge variant="secondary" className="text-xs">Latest</Badge>
                    )}
                  </div>
                  
                  <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                    {version.description}
                  </p>
                  
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <User className="h-3 w-3" />
                      {version.createdBy}
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {getTimeAgo(version.timestamp)}
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {formatDate(version.timestamp)}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 flex-shrink-0">
                  {!version.isActive && (
                    <>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleRollback(version.id, version.version)}
                        disabled={isLoading}
                        className="flex items-center gap-2"
                      >
                        <RotateCcw className="h-3 w-3" />
                        Rollback
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleDeleteVersion(version.id, version.version)}
                        disabled={isLoading}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </>
                  )}
                  {version.isActive && (
                    <Badge variant="outline" className="text-xs">
                      Active Version
                    </Badge>
                  )}
                </div>
              </div>
            ))}
            
            {getVersions().length > 10 && (
              <div className="text-center pt-2">
                <p className="text-xs text-muted-foreground">
                  Showing last 10 versions • {getVersions().length} total versions stored
                </p>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default VersionControl;