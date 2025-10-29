import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getHomeData, saveHomeData, resetHomeData, HomeData } from "@/utils/homeData";
import { useToast } from "@/hooks/use-toast";
import { Trash2, Plus, Upload } from "lucide-react";
import VersionDialog from "@/components/VersionDialog";
import { createVersion } from "@/utils/versionControl";

const AdminHomeEditor = () => {
  const [homeData, setHomeData] = useState<HomeData>(getHomeData());
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [showVersionDialog, setShowVersionDialog] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    setHomeData(getHomeData());
  }, []);

  function handleChange(section: keyof HomeData, field: string, value: any) {
    setHomeData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
    setHasUnsavedChanges(true);
  }

  function handlePartnerChange(index: number, field: "name" | "logoUrl" | "altText", value: string) {
    setHomeData(prev => ({
      ...prev,
      trustedPartners: {
        ...prev.trustedPartners,
        partners: prev.trustedPartners.partners.map((partner, i) => 
          i === index ? { ...partner, [field]: value } : partner
        )
      }
    }));
    setHasUnsavedChanges(true);
  }

  function addPartner() {
    const newPartner = {
      id: Date.now().toString(),
      name: "New Partner",
      logoUrl: "",
      altText: "Partner logo"
    };
    setHomeData(prev => ({
      ...prev,
      trustedPartners: {
        ...prev.trustedPartners,
        partners: [...prev.trustedPartners.partners, newPartner]
      }
    }));
    setHasUnsavedChanges(true);
  }

  function removePartner(index: number) {
    setHomeData(prev => ({
      ...prev,
      trustedPartners: {
        ...prev.trustedPartners,
        partners: prev.trustedPartners.partners.filter((_, i) => i !== index)
      }
    }));
    setHasUnsavedChanges(true);
  }

  function handlePartnerImageUpload(index: number, file: File) {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        handlePartnerChange(index, "logoUrl", result);
      };
      reader.readAsDataURL(file);
    } else {
      toast({ 
        title: "Invalid file", 
        description: "Please select an image file (PNG, JPG, etc.)",
        variant: "destructive"
      });
    }
  }

  function handleFeatureChange(index: number, field: "title" | "description" | "icon", value: string) {
    setHomeData(prev => ({
      ...prev,
      about: {
        ...prev.about,
        features: prev.about.features.map((feature, i) => 
          i === index ? { ...feature, [field]: value } : feature
        )
      }
    }));
    setHasUnsavedChanges(true);
  }

  function addFeature() {
    const newFeature = {
      id: Date.now().toString(),
      title: "New Feature",
      description: "Feature description",
      icon: "Code"
    };
    setHomeData(prev => ({
      ...prev,
      about: {
        ...prev.about,
        features: [...prev.about.features, newFeature]
      }
    }));
    setHasUnsavedChanges(true);
  }

  function removeFeature(index: number) {
    setHomeData(prev => ({
      ...prev,
      about: {
        ...prev.about,
        features: prev.about.features.filter((_, i) => i !== index)
      }
    }));
    setHasUnsavedChanges(true);
  }

  function handleStatChange(index: number, field: "number" | "label", value: string) {
    setHomeData(prev => ({
      ...prev,
      about: {
        ...prev.about,
        stats: prev.about.stats.map((stat, i) => 
          i === index ? { ...stat, [field]: value } : stat
        )
      }
    }));
    setHasUnsavedChanges(true);
  }

  function handleSave() {
    setShowVersionDialog(true);
  }

  function handleVersionSave(versionName: string) {
    saveHomeData(homeData);
    createVersion(versionName);
    setHasUnsavedChanges(false);
    setShowVersionDialog(false);
    toast({ title: "Saved", description: `Home page content updated and saved as version: ${versionName}` });
  }

  function handleReset() {
    resetHomeData();
    setHomeData(getHomeData());
    setHasUnsavedChanges(false);
    toast({ title: "Reset", description: "Home page content restored to defaults." });
  }

  return (
    <div className="min-h-screen pt-20">
      <section className="py-12">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl md:text-4xl font-bold">Edit Home Page</h1>
            <div className="flex gap-3 items-center">
              {hasUnsavedChanges && (
                <span className="text-sm text-orange-600 font-medium">
                  • Unsaved changes
                </span>
              )}
              <Button 
                variant={hasUnsavedChanges ? "default" : "outline"} 
                onClick={handleSave}
                className={hasUnsavedChanges ? "noir-glow" : ""}
              >
                Save Changes
              </Button>
              <Button variant="destructive" onClick={handleReset}>Reset Defaults</Button>
            </div>
          </div>

          <Tabs defaultValue="hero" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="hero">Hero Section</TabsTrigger>
              <TabsTrigger value="partners">Trusted Partners</TabsTrigger>
              <TabsTrigger value="about">About Section</TabsTrigger>
              <TabsTrigger value="cta">Call to Action</TabsTrigger>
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
                      value={homeData.hero.title}
                      onChange={(e) => handleChange("hero", "title", e.target.value)}
                      placeholder="Transform Your Vision into Digital Reality"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Description</label>
                    <Textarea
                      value={homeData.hero.description}
                      onChange={(e) => handleChange("hero", "description", e.target.value)}
                      rows={4}
                    />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium">Primary Button Text</label>
                      <Input
                        value={homeData.hero.primaryButtonText}
                        onChange={(e) => handleChange("hero", "primaryButtonText", e.target.value)}
                        placeholder="Get Started"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Secondary Button Text</label>
                      <Input
                        value={homeData.hero.secondaryButtonText}
                        onChange={(e) => handleChange("hero", "secondaryButtonText", e.target.value)}
                        placeholder="View Our Work"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="partners">
              <Card className="noir-card">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Trusted Partners</CardTitle>
                    <div className="flex items-center space-x-2">
                      <Switch 
                        checked={homeData.trustedPartners.enabled}
                        onCheckedChange={(checked) => handleChange("trustedPartners", "enabled", checked)}
                      />
                      <span className="text-sm">Enable Section</span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Section Title</label>
                    <Input
                      value={homeData.trustedPartners.title}
                      onChange={(e) => handleChange("trustedPartners", "title", e.target.value)}
                      placeholder="Trusted by Industry Leaders"
                    />
                  </div>

                  {homeData.trustedPartners.enabled && (
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold">Partners</h3>
                        <Button onClick={addPartner} className="flex items-center gap-2">
                          <Plus className="h-4 w-4" />
                          Add Partner
                        </Button>
                      </div>

                      {homeData.trustedPartners.partners.map((partner, index) => (
                        <Card key={partner.id} className="p-4 space-y-4">
                          <div className="flex items-center justify-between">
                            <Input
                              value={partner.name}
                              onChange={(e) => handlePartnerChange(index, "name", e.target.value)}
                              placeholder="Partner Name"
                              className="flex-1 mr-4"
                            />
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => removePartner(index)}
                              className="flex items-center gap-2"
                            >
                              <Trash2 className="h-4 w-4" />
                              Remove
                            </Button>
                          </div>

                          <div className="grid sm:grid-cols-2 gap-4">
                            <div>
                              <label className="text-sm font-medium">Logo</label>
                              <div className="flex gap-2 items-center">
                                <Input 
                                  type="file"
                                  accept="image/*"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) handlePartnerImageUpload(index, file);
                                  }}
                                  className="hidden"
                                  id={`partner-logo-${index}`}
                                />
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => document.getElementById(`partner-logo-${index}`)?.click()}
                                  className="flex items-center gap-2"
                                >
                                  <Upload className="h-4 w-4" />
                                  Upload Logo
                                </Button>
                                {partner.logoUrl && (
                                  <img 
                                    src={partner.logoUrl} 
                                    alt={partner.altText}
                                    className="h-10 w-10 object-contain rounded border"
                                  />
                                )}
                              </div>
                            </div>
                            <div>
                              <label className="text-sm font-medium">Alt Text</label>
                              <Input
                                value={partner.altText}
                                onChange={(e) => handlePartnerChange(index, "altText", e.target.value)}
                                placeholder="Partner logo description"
                              />
                            </div>
                          </div>
                        </Card>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="about">
              <Card className="noir-card">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>About Section</CardTitle>
                    <div className="flex items-center space-x-2">
                      <Switch 
                        checked={homeData.about.enabled}
                        onCheckedChange={(checked) => handleChange("about", "enabled", checked)}
                      />
                      <span className="text-sm">Enable Section</span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Title</label>
                    <Input
                      value={homeData.about.title}
                      onChange={(e) => handleChange("about", "title", e.target.value)}
                      placeholder="Why Choose SynapsLogic?"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Description</label>
                    <Textarea
                      value={homeData.about.description}
                      onChange={(e) => handleChange("about", "description", e.target.value)}
                      rows={3}
                    />
                  </div>

                  {homeData.about.enabled && (
                    <>
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="text-lg font-semibold">Features</h3>
                          <Button onClick={addFeature} className="flex items-center gap-2">
                            <Plus className="h-4 w-4" />
                            Add Feature
                          </Button>
                        </div>

                        {homeData.about.features.map((feature, index) => (
                          <Card key={feature.id} className="p-4 space-y-4 mb-4">
                            <div className="flex items-center justify-between">
                              <Input
                                value={feature.title}
                                onChange={(e) => handleFeatureChange(index, "title", e.target.value)}
                                placeholder="Feature Title"
                                className="flex-1 mr-4"
                              />
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => removeFeature(index)}
                                className="flex items-center gap-2"
                              >
                                <Trash2 className="h-4 w-4" />
                                Remove
                              </Button>
                            </div>

                            <div className="grid sm:grid-cols-2 gap-4">
                              <div>
                                <label className="text-sm font-medium">Icon</label>
                                <Input
                                  value={feature.icon}
                                  onChange={(e) => handleFeatureChange(index, "icon", e.target.value)}
                                  placeholder="Icon name (e.g., Shield, Zap, Users)"
                                />
                              </div>
                              <div>
                                <label className="text-sm font-medium">Description</label>
                                <Textarea
                                  value={feature.description}
                                  onChange={(e) => handleFeatureChange(index, "description", e.target.value)}
                                  placeholder="Feature description"
                                  rows={2}
                                />
                              </div>
                            </div>
                          </Card>
                        ))}
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="text-lg font-semibold">Statistics</h3>
                        </div>

                        {homeData.about.stats.map((stat, index) => (
                          <Card key={stat.id} className="p-4 space-y-4 mb-4">
                            <div className="grid sm:grid-cols-2 gap-4">
                              <div>
                                <label className="text-sm font-medium">Number</label>
                                <Input
                                  value={stat.number}
                                  onChange={(e) => handleStatChange(index, "number", e.target.value)}
                                  placeholder="100+"
                                />
                              </div>
                              <div>
                                <label className="text-sm font-medium">Label</label>
                                <Input
                                  value={stat.label}
                                  onChange={(e) => handleStatChange(index, "label", e.target.value)}
                                  placeholder="Projects Completed"
                                />
                              </div>
                            </div>
                          </Card>
                        ))}
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="cta">
              <Card className="noir-card">
                <CardHeader>
                  <CardTitle>Call to Action Section</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Title</label>
                    <Input
                      value={homeData.cta.title}
                      onChange={(e) => handleChange("cta", "title", e.target.value)}
                      placeholder="Ready to Build Something Amazing?"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Description</label>
                    <Textarea
                      value={homeData.cta.description}
                      onChange={(e) => handleChange("cta", "description", e.target.value)}
                      rows={3}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Button Text</label>
                    <Input
                      value={homeData.cta.buttonText}
                      onChange={(e) => handleChange("cta", "buttonText", e.target.value)}
                      placeholder="Get Free Consultation"
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </section>
      
      <VersionDialog
        isOpen={showVersionDialog}
        onOpenChange={setShowVersionDialog}
        onSave={handleVersionSave}
        description="Home Page Updates"
      />
    </div>
  );
};

export default AdminHomeEditor;
