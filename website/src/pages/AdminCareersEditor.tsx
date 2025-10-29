import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getCareersPageData, saveCareersPageData, resetCareersPageData, CareersPageData } from "@/utils/careersPageData";
import { useToast } from "@/hooks/use-toast";
import { Trash2, Plus } from "lucide-react";
import VersionDialog from "@/components/VersionDialog";
import { createVersion } from "@/utils/versionControl";

const AdminCareersEditor = () => {
  const [careersData, setCareersData] = useState<CareersPageData>(() => getCareersPageData());
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [showVersionDialog, setShowVersionDialog] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const data = getCareersPageData();
    setCareersData(data);
  }, []);

  // Generic handler for nested object updates
  const handleChange = (section: keyof CareersPageData, field: string, value: any) => {
    setCareersData(prev => {
      const updated = {
        ...prev,
        [section]: {
          ...(prev[section] as any),
          [field]: value
        }
      };
      setHasUnsavedChanges(true);
      return updated;
    });
  };

  // Handler for role options
  const handleRoleOptionChange = (index: number, value: string) => {
    setCareersData(prev => {
      const updated = {
        ...prev,
        application: {
          ...prev.application,
          roleOptions: prev.application.roleOptions.map((role, i) => i === index ? value : role)
        }
      };
      setHasUnsavedChanges(true);
      return updated;
    });
  };

  // Add role option
  const addRoleOption = () => {
    setCareersData(prev => {
      const updated = {
        ...prev,
        application: {
          ...prev.application,
          roleOptions: [...prev.application.roleOptions, "New Role"]
        }
      };
      setHasUnsavedChanges(true);
      return updated;
    });
  };

  // Remove role option
  const removeRoleOption = (index: number) => {
    setCareersData(prev => {
      const updated = {
        ...prev,
        application: {
          ...prev.application,
          roleOptions: prev.application.roleOptions.filter((_, i) => i !== index)
        }
      };
      setHasUnsavedChanges(true);
      return updated;
    });
  };

  const handleSave = () => {
    setShowVersionDialog(true);
  };

  const handleVersionSave = (versionName: string) => {
    try {
      saveCareersPageData(careersData);
      createVersion(versionName);
      setHasUnsavedChanges(false);
      setShowVersionDialog(false);
      toast({
        title: "Success",
        description: `Careers data saved successfully as version: ${versionName}`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save careers data",
        variant: "destructive",
      });
    }
  };

  const handleReset = () => {
    resetCareersPageData();
    const data = getCareersPageData();
    setCareersData(data);
    setHasUnsavedChanges(false);
    toast({
      title: "Reset",
      description: "Careers data reset to defaults",
    });
  };

  return (
    <div className="min-h-screen pt-20 pb-12 bg-gradient-to-br from-background via-background to-card">
      <div className="container mx-auto px-4 lg:px-8 max-w-6xl">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-4">Careers Page Editor</h1>
          <p className="text-muted-foreground text-lg">
            Manage the careers page content including hero section and application form options.
          </p>
        </div>

        <div className="mb-6 flex gap-4">
          <Button 
            onClick={handleSave}
            className="noir-glow"
            disabled={!hasUnsavedChanges}
          >
            Save Changes
          </Button>
          <Button 
            variant="outline" 
            onClick={handleReset}
          >
            Reset to Default
          </Button>
          {hasUnsavedChanges && (
            <span className="text-amber-500 flex items-center">
              • Unsaved changes
            </span>
          )}
        </div>

        <Tabs defaultValue="hero" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="hero">Hero Section</TabsTrigger>
            <TabsTrigger value="application">Application Form</TabsTrigger>
          </TabsList>

          <TabsContent value="hero">
            <Card className="noir-card">
              <CardHeader>
                <CardTitle>Hero Section</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Title</label>
                  <Input
                    value={careersData.hero.title}
                    onChange={(e) => handleChange("hero", "title", e.target.value)}
                    placeholder="Join SynapsLogic"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Description</label>
                  <Textarea
                    value={careersData.hero.description}
                    onChange={(e) => handleChange("hero", "description", e.target.value)}
                    placeholder="Apply for full-time roles or internships..."
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="application">
            <Card className="noir-card">
              <CardHeader>
                <CardTitle>Application Form Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold">Role Options</h3>
                    <Button onClick={addRoleOption} className="flex items-center gap-2">
                      <Plus className="h-4 w-4" />
                      Add Role
                    </Button>
                  </div>
                  <p className="text-sm text-muted-foreground mb-4">
                    These options will appear in the role dropdown for both job applications and internship applications.
                  </p>

                  {careersData.application.roleOptions.map((role, index) => (
                    <div key={index} className="flex items-center gap-2 mb-2">
                      <Input
                        value={role}
                        onChange={(e) => handleRoleOptionChange(index, e.target.value)}
                        placeholder="Role name"
                        className="flex-1"
                      />
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => removeRoleOption(index)}
                        disabled={careersData.application.roleOptions.length <= 1}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>

                <div className="mt-8 p-4 bg-muted/50 rounded-lg">
                  <h4 className="font-semibold mb-2">Application Form Preview</h4>
                  <p className="text-sm text-muted-foreground">
                    The careers page displays a simple application form with fields for:
                  </p>
                  <ul className="text-sm text-muted-foreground mt-2 list-disc list-inside space-y-1">
                    <li>Full Name, Email, Phone, Location</li>
                    <li>Role selection (from the options above)</li>
                    <li>Experience years (for jobs) or Availability months (for internships)</li>
                    <li>Portfolio/GitHub URL</li>
                    <li>Cover Letter</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
      
      <VersionDialog
        isOpen={showVersionDialog}
        onOpenChange={setShowVersionDialog}
        onSave={handleVersionSave}
        description="Careers Page Updates"
      />
    </div>
  );
};

export default AdminCareersEditor;