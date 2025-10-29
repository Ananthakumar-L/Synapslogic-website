import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { listApplications, clearApplications, type CareerApplication } from "@/utils/careersData";
import { pickDirectory, exportApplicationJSON, exportAllApplicationsJSON, isFileSystemAccessSupported, exportApplicationPDF, exportAllApplicationsPDF, downloadApplicationsJson } from "@/utils/fileExport";
import { useToast } from "@/hooks/use-toast";

const CareersApplications = () => {
  const [apps, setApps] = useState<CareerApplication[]>([]);
  const [selectedApp, setSelectedApp] = useState<CareerApplication | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    setApps(listApplications());
  }, []);

  function refresh() {
    setApps(listApplications());
  }

  function handleClear() {
    clearApplications();
    refresh();
    setSelectedApp(null);
    toast({ title: "Cleared", description: "All applications removed from this browser." });
  }

  async function handleExportAll() {
    if (!isFileSystemAccessSupported()) {
      toast({ title: "Not supported", description: "Your browser doesn't support folder access. Use Chrome/Edge on desktop.", variant: "destructive" });
      return;
    }
    const dir = await pickDirectory();
    if (!dir) return;
    await exportAllApplicationsJSON(apps, dir);
    toast({ title: "Exported", description: `Saved ${apps.length} applications as JSON.` });
  }

  async function handleExportOne(app: CareerApplication) {
    if (!isFileSystemAccessSupported()) {
      toast({ title: "Not supported", description: "Your browser doesn't support folder access. Use Chrome/Edge on desktop.", variant: "destructive" });
      return;
    }
    const dir = await pickDirectory();
    if (!dir) return;
    await exportApplicationJSON(app, dir);
    toast({ title: "Exported", description: `Saved ${app.fullName}'s application.` });
  }

  async function handleExportAllPDF() {
    if (!isFileSystemAccessSupported()) {
      toast({ title: "Not supported", description: "Your browser doesn't support folder access. Use Chrome/Edge on desktop.", variant: "destructive" });
      return;
    }
    const dir = await pickDirectory();
    if (!dir) return;
    await exportAllApplicationsPDF(apps, dir);
    toast({ title: "Exported", description: `Saved ${apps.length} applications as PDF.` });
  }

  async function handleExportOnePDF(app: CareerApplication) {
    if (!isFileSystemAccessSupported()) {
      toast({ title: "Not supported", description: "Your browser doesn't support folder access. Use Chrome/Edge on desktop.", variant: "destructive" });
      return;
    }
    const dir = await pickDirectory();
    if (!dir) return;
    await exportApplicationPDF(app, dir);
    toast({ title: "Exported", description: `Saved ${app.fullName}'s application as PDF.` });
  }

  return (
    <div className="min-h-screen p-4 lg:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
        <h1 className="text-xl lg:text-2xl font-bold">Career Applications ({apps.length})</h1>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={refresh}>Refresh</Button>
          <Button size="sm" variant="outline" onClick={() => downloadApplicationsJson(apps)}>
            Download JSON
          </Button>
          <Button size="sm" variant="default" onClick={handleExportAll}>Export All</Button>
          <Button size="sm" variant="destructive" onClick={handleClear}>Clear All</Button>
        </div>
      </div>

      {apps.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-center text-muted-foreground">
            No applications found in this browser.
          </CardContent>
        </Card>
      ) : (
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Applications List */}
          <div className="space-y-3">
            <h2 className="text-base lg:text-lg font-semibold">Applications</h2>
            <div className="space-y-2 max-h-[500px] lg:max-h-[600px] overflow-y-auto">
              {apps.map((app) => (
                <Card 
                  key={app.id} 
                  className={`cursor-pointer transition-colors hover:bg-muted/50 ${
                    selectedApp?.id === app.id ? 'ring-2 ring-primary' : ''
                  }`}
                  onClick={() => setSelectedApp(app)}
                >
                  <CardContent className="p-3 lg:p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-medium text-sm truncate pr-2">{app.fullName}</h3>
                      <Badge variant={app.type === 'job' ? 'default' : 'secondary'} className="text-xs">
                        {app.type}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-1 gap-1 text-xs text-muted-foreground">
                      <div className="truncate">{app.email}</div>
                      <div>{new Date(app.createdAtIso).toLocaleDateString()}</div>
                      {app.roleOrInterest && (
                        <div className="truncate">{app.roleOrInterest}</div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Application Details */}
          <div>
            <h2 className="text-base lg:text-lg font-semibold mb-3">Application Details</h2>
            {selectedApp ? (
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex flex-col gap-3">
                    <CardTitle className="text-base lg:text-lg truncate">{selectedApp.fullName}</CardTitle>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Badge variant={selectedApp.type === 'job' ? 'default' : 'secondary'}>
                          {selectedApp.type}
                        </Badge>
                        <span className="text-sm text-muted-foreground">
                          Applied {new Date(selectedApp.createdAtIso).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => handleExportOne(selectedApp)}>
                          Export JSON
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleExportOnePDF(selectedApp)}>
                          Export PDF
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Contact Info */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="font-medium text-muted-foreground">Email:</span>
                      <div className="break-all">{selectedApp.email}</div>
                    </div>
                    {selectedApp.phone && (
                      <div>
                        <span className="font-medium text-muted-foreground">Phone:</span>
                        <div>{selectedApp.phone}</div>
                      </div>
                    )}
                    {selectedApp.location && (
                      <div>
                        <span className="font-medium text-muted-foreground">Location:</span>
                        <div>{selectedApp.location}</div>
                      </div>
                    )}
                    {selectedApp.roleOrInterest && (
                      <div>
                        <span className="font-medium text-muted-foreground">Role/Interest:</span>
                        <div>{selectedApp.roleOrInterest}</div>
                      </div>
                    )}
                  </div>

                  {/* Experience & Availability */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    {typeof selectedApp.experienceYears === 'number' && (
                      <div>
                        <span className="font-medium text-muted-foreground">Experience:</span>
                        <div>{selectedApp.experienceYears} years</div>
                      </div>
                    )}
                    {typeof selectedApp.availabilityMonths === 'number' && (
                      <div>
                        <span className="font-medium text-muted-foreground">Availability:</span>
                        <div>{selectedApp.availabilityMonths} months</div>
                      </div>
                    )}
                  </div>

                  {/* Portfolio */}
                  {selectedApp.portfolioUrl && (
                    <div className="text-sm">
                      <span className="font-medium text-muted-foreground">Portfolio:</span>
                      <div>
                        <a 
                          className="text-primary underline break-all" 
                          href={selectedApp.portfolioUrl} 
                          target="_blank" 
                          rel="noreferrer"
                        >
                          {selectedApp.portfolioUrl}
                        </a>
                      </div>
                    </div>
                  )}

                  {/* Cover Letter */}
                  {selectedApp.coverLetter && (
                    <div className="text-sm">
                      <span className="font-medium text-muted-foreground">Cover Letter:</span>
                      <div className="mt-2 p-3 bg-muted/30 rounded-md">
                        <p className="whitespace-pre-wrap text-sm">{selectedApp.coverLetter}</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="p-6 text-center text-muted-foreground">
                  Select an application from the list to view details
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CareersApplications;


