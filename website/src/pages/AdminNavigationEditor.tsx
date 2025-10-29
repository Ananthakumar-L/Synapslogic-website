import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getNavigationFooterData, saveNavigationFooterData, resetNavigationFooterData, NavigationFooterData, NavigationItem } from "@/utils/navigationData";
import { useToast } from "@/hooks/use-toast";
import { Trash2, Plus, Upload } from "lucide-react";
import VersionDialog from "@/components/VersionDialog";
import { createVersion } from "@/utils/versionControl";

const AdminNavigationEditor = () => {
  const [navFooterData, setNavFooterData] = useState<NavigationFooterData>(() => getNavigationFooterData());
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [showVersionDialog, setShowVersionDialog] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const data = getNavigationFooterData();
    setNavFooterData(data);
  }, []);

  // File upload handler for navigation logo
  const handleNavigationLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        toast({
          title: "Error",
          description: "File size must be less than 5MB",
          variant: "destructive",
        });
        return;
      }

      if (!file.type.startsWith('image/')) {
        toast({
          title: "Error",
          description: "Please select an image file",
          variant: "destructive",
        });
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        handleChange("navigation", "logo", "src", result);
        toast({
          title: "Success",
          description: "Logo uploaded successfully",
        });
      };
      reader.readAsDataURL(file);
    }
  };

  // File upload handler for footer logo
  const handleFooterLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        toast({
          title: "Error",
          description: "File size must be less than 5MB",
          variant: "destructive",
        });
        return;
      }

      if (!file.type.startsWith('image/')) {
        toast({
          title: "Error",
          description: "Please select an image file",
          variant: "destructive",
        });
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        const currentLogo = navFooterData.footer.companyInfo.logo;
        handleChange("footer", "companyInfo", "logo", {...currentLogo, src: result});
        toast({
          title: "Success",
          description: "Footer logo uploaded successfully",
        });
      };
      reader.readAsDataURL(file);
    }
  };

  // Generic handler for nested object updates
  const handleChange = (section: keyof NavigationFooterData, subsection: string, field: string, value: any) => {
    setNavFooterData(prev => {
      const updated = {
        ...prev,
        [section]: {
          ...(prev[section] as any),
          [subsection]: {
            ...(prev[section] as any)[subsection],
            [field]: value
          }
        }
      };
      setHasUnsavedChanges(true);
      return updated;
    });
  };

  // Handler for direct section updates
  const handleDirectChange = (section: keyof NavigationFooterData, field: string, value: any) => {
    setNavFooterData(prev => {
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

  // Handler for navigation items
  const handleNavItemChange = (index: number, field: keyof NavigationItem, value: string) => {
    setNavFooterData(prev => {
      const updated = {
        ...prev,
        navigation: {
          ...prev.navigation,
          navItems: prev.navigation.navItems.map((item, i) => 
            i === index ? { ...item, [field]: value } : item
          )
        }
      };
      setHasUnsavedChanges(true);
      return updated;
    });
  };

  // Add navigation item
  const addNavItem = () => {
    setNavFooterData(prev => {
      const updated = {
        ...prev,
        navigation: {
          ...prev.navigation,
          navItems: [...prev.navigation.navItems, { name: "New Page", path: "/new-page" }]
        }
      };
      setHasUnsavedChanges(true);
      return updated;
    });
  };

  // Remove navigation item
  const removeNavItem = (index: number) => {
    setNavFooterData(prev => {
      const updated = {
        ...prev,
        navigation: {
          ...prev.navigation,
          navItems: prev.navigation.navItems.filter((_, i) => i !== index)
        }
      };
      setHasUnsavedChanges(true);
      return updated;
    });
  };

  // Handler for footer quick links
  const handleFooterLinkChange = (index: number, field: keyof NavigationItem, value: string) => {
    setNavFooterData(prev => {
      const updated = {
        ...prev,
        footer: {
          ...prev.footer,
          quickLinks: {
            ...prev.footer.quickLinks,
            links: prev.footer.quickLinks.links.map((link, i) => 
              i === index ? { ...link, [field]: value } : link
            )
          }
        }
      };
      setHasUnsavedChanges(true);
      return updated;
    });
  };

  // Add footer link
  const addFooterLink = () => {
    setNavFooterData(prev => {
      const updated = {
        ...prev,
        footer: {
          ...prev.footer,
          quickLinks: {
            ...prev.footer.quickLinks,
            links: [...prev.footer.quickLinks.links, { name: "New Link", path: "/new-link" }]
          }
        }
      };
      setHasUnsavedChanges(true);
      return updated;
    });
  };

  // Remove footer link
  const removeFooterLink = (index: number) => {
    setNavFooterData(prev => {
      const updated = {
        ...prev,
        footer: {
          ...prev.footer,
          quickLinks: {
            ...prev.footer.quickLinks,
            links: prev.footer.quickLinks.links.filter((_, i) => i !== index)
          }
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
      saveNavigationFooterData(navFooterData);
      createVersion(versionName);
      setHasUnsavedChanges(false);
      setShowVersionDialog(false);
      toast({
        title: "Success",
        description: `Navigation and footer data saved successfully as version: ${versionName}`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save navigation and footer data",
        variant: "destructive",
      });
    }
  };

  const handleReset = () => {
    resetNavigationFooterData();
    const data = getNavigationFooterData();
    setNavFooterData(data);
    setHasUnsavedChanges(false);
    toast({
      title: "Reset",
      description: "Navigation and footer data reset to defaults",
    });
  };

  return (
    <div className="min-h-screen pt-20 pb-12 bg-gradient-to-br from-background via-background to-card">
      <div className="container mx-auto px-4 lg:px-8 max-w-6xl">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-4">Navigation & Footer Editor</h1>
          <p className="text-muted-foreground text-lg">
            Manage navigation menu, footer content, and all site-wide navigation elements.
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

        <Tabs defaultValue="navigation" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="navigation">Navigation</TabsTrigger>
            <TabsTrigger value="footer">Footer</TabsTrigger>
          </TabsList>

          <TabsContent value="navigation">
            <div className="space-y-6">
              {/* Logo Section */}
              <Card className="noir-card">
                <CardHeader>
                  <CardTitle>Logo & Branding</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Logo Image</label>
                    <div className="space-y-3">
                      <div className="flex items-center gap-4">
                        {navFooterData.navigation.logo.src && (
                          <img 
                            src={navFooterData.navigation.logo.src} 
                            alt={navFooterData.navigation.logo.alt}
                            className="w-16 h-16 object-contain border rounded"
                          />
                        )}
                        <div className="flex-1 space-y-2">
                          <Input
                            value={navFooterData.navigation.logo.src}
                            onChange={(e) => handleChange("navigation", "logo", "src", e.target.value)}
                            placeholder="/lovable-uploads/logo.png or data:image/..."
                          />
                          <div className="flex items-center gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => document.getElementById('nav-logo-upload')?.click()}
                              className="flex items-center gap-2"
                            >
                              <Upload className="h-4 w-4" />
                              Upload Image
                            </Button>
                            <input
                              id="nav-logo-upload"
                              type="file"
                              accept="image/*"
                              onChange={handleNavigationLogoUpload}
                              className="hidden"
                            />
                            <span className="text-xs text-muted-foreground">Max 5MB</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Logo Alt Text</label>
                    <Input
                      value={navFooterData.navigation.logo.alt}
                      onChange={(e) => handleChange("navigation", "logo", "alt", e.target.value)}
                      placeholder="Company Logo"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Company Name</label>
                    <Input
                      value={navFooterData.navigation.logo.text}
                      onChange={(e) => handleChange("navigation", "logo", "text", e.target.value)}
                      placeholder="SynapsLogic"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Navigation Menu */}
              <Card className="noir-card">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Navigation Menu Items</CardTitle>
                    <Button onClick={addNavItem} className="flex items-center gap-2">
                      <Plus className="h-4 w-4" />
                      Add Menu Item
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {navFooterData.navigation.navItems.map((item, index) => (
                    <Card key={index} className="p-4">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="text-md font-semibold">Menu Item {index + 1}</h4>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => removeNavItem(index)}
                          disabled={navFooterData.navigation.navItems.length <= 1}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-medium">Name</label>
                          <Input
                            value={item.name}
                            onChange={(e) => handleNavItemChange(index, "name", e.target.value)}
                            placeholder="Home"
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium">Path</label>
                          <Input
                            value={item.path}
                            onChange={(e) => handleNavItemChange(index, "path", e.target.value)}
                            placeholder="/"
                          />
                        </div>
                      </div>
                    </Card>
                  ))}
                </CardContent>
              </Card>

              {/* Get Started Button */}
              <Card className="noir-card">
                <CardHeader>
                  <CardTitle>Get Started Button</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Button Text</label>
                    <Input
                      value={navFooterData.navigation.getStartedButton.text}
                      onChange={(e) => handleChange("navigation", "getStartedButton", "text", e.target.value)}
                      placeholder="Get Started"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Button Link</label>
                    <Input
                      value={navFooterData.navigation.getStartedButton.path}
                      onChange={(e) => handleChange("navigation", "getStartedButton", "path", e.target.value)}
                      placeholder="/contact"
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="footer">
            <div className="space-y-6">
              {/* Company Info */}
              <Card className="noir-card">
                <CardHeader>
                  <CardTitle>Company Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Company Name</label>
                    <Input
                      value={navFooterData.footer.companyInfo.name}
                      onChange={(e) => handleChange("footer", "companyInfo", "name", e.target.value)}
                      placeholder="SynapsLogic"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Description</label>
                    <Textarea
                      value={navFooterData.footer.companyInfo.description}
                      onChange={(e) => handleChange("footer", "companyInfo", "description", e.target.value)}
                      placeholder="Professional tech solutions..."
                      rows={3}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Location</label>
                    <Input
                      value={navFooterData.footer.companyInfo.location}
                      onChange={(e) => handleChange("footer", "companyInfo", "location", e.target.value)}
                      placeholder="Coimbatore, Tamil Nadu, India"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Footer Logo</label>
                    <div className="space-y-3">
                      <div className="flex items-center gap-4">
                        {navFooterData.footer.companyInfo.logo.src && (
                          <img 
                            src={navFooterData.footer.companyInfo.logo.src} 
                            alt={navFooterData.footer.companyInfo.logo.alt}
                            className="w-16 h-16 object-contain border rounded"
                          />
                        )}
                        <div className="flex-1 space-y-2">
                          <Input
                            value={navFooterData.footer.companyInfo.logo.src}
                            onChange={(e) => handleChange("footer", "companyInfo", "logo", {...navFooterData.footer.companyInfo.logo, src: e.target.value})}
                            placeholder="/lovable-uploads/logo.png or data:image/..."
                          />
                          <div className="flex items-center gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => document.getElementById('footer-logo-upload')?.click()}
                              className="flex items-center gap-2"
                            >
                              <Upload className="h-4 w-4" />
                              Upload Image
                            </Button>
                            <input
                              id="footer-logo-upload"
                              type="file"
                              accept="image/*"
                              onChange={handleFooterLogoUpload}
                              className="hidden"
                            />
                            <span className="text-xs text-muted-foreground">Max 5MB</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Quick Links */}
              <Card className="noir-card">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Quick Links</CardTitle>
                    <Button onClick={addFooterLink} className="flex items-center gap-2">
                      <Plus className="h-4 w-4" />
                      Add Link
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Section Title</label>
                    <Input
                      value={navFooterData.footer.quickLinks.title}
                      onChange={(e) => handleDirectChange("footer", "quickLinks", {...navFooterData.footer.quickLinks, title: e.target.value})}
                      placeholder="Quick Links"
                    />
                  </div>
                  
                  {navFooterData.footer.quickLinks.links.map((link, index) => (
                    <Card key={index} className="p-4">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="text-md font-semibold">Link {index + 1}</h4>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => removeFooterLink(index)}
                          disabled={navFooterData.footer.quickLinks.links.length <= 1}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-medium">Name</label>
                          <Input
                            value={link.name}
                            onChange={(e) => handleFooterLinkChange(index, "name", e.target.value)}
                            placeholder="Home"
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium">Path</label>
                          <Input
                            value={link.path}
                            onChange={(e) => handleFooterLinkChange(index, "path", e.target.value)}
                            placeholder="/"
                          />
                        </div>
                      </div>
                    </Card>
                  ))}
                </CardContent>
              </Card>

              {/* Contact Info */}
              <Card className="noir-card">
                <CardHeader>
                  <CardTitle>Contact Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Contact Section Title</label>
                    <Input
                      value={navFooterData.footer.contact.title}
                      onChange={(e) => handleChange("footer", "contact", "title", e.target.value)}
                      placeholder="Contact"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Email</label>
                    <Input
                      value={navFooterData.footer.contact.email}
                      onChange={(e) => handleChange("footer", "contact", "email", e.target.value)}
                      placeholder="contact@company.com"
                      type="email"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Phone</label>
                    <Input
                      value={navFooterData.footer.contact.phone}
                      onChange={(e) => handleChange("footer", "contact", "phone", e.target.value)}
                      placeholder="+91 1234567890"
                      type="tel"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Copyright */}
              <Card className="noir-card">
                <CardHeader>
                  <CardTitle>Copyright</CardTitle>
                </CardHeader>
                <CardContent>
                  <div>
                    <label className="text-sm font-medium">Copyright Text</label>
                    <Input
                      value={navFooterData.footer.copyright}
                      onChange={(e) => handleDirectChange("footer", "copyright", e.target.value)}
                      placeholder="© 2025 Company Name. All rights reserved."
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
      
      <VersionDialog
        isOpen={showVersionDialog}
        onOpenChange={setShowVersionDialog}
        onSave={handleVersionSave}
        description="Navigation & Footer Updates"
      />
    </div>
  );
};

export default AdminNavigationEditor;