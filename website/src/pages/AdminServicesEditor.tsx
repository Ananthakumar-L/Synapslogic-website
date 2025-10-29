import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getServicesPageData, saveServicesPageData, resetServicesPageData, ServicesPageData, ServiceItem, ProcessStep } from "@/utils/serviceData";
import { useToast } from "@/hooks/use-toast";
import { Upload, Plus, Trash2 } from "lucide-react";
import VersionDialog from "@/components/VersionDialog";
import { createVersion } from "@/utils/versionControl";

const AdminServicesEditor = () => {
  const [data, setData] = useState<ServicesPageData | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [showVersionDialog, setShowVersionDialog] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    setData(getServicesPageData());
  }, []);

  if (!data) return <div>Loading...</div>;

  function handleHeroChange(field: keyof typeof data.hero, value: string) {
    setData((prev: any) => ({
      ...prev,
      hero: { ...prev.hero, [field]: value }
    }));
    setHasUnsavedChanges(true);
  }

  function handleServiceChange(index: number, field: keyof ServiceItem, value: any) {
    setData((prev: any) => {
      const newServices = [...prev.services];
      // @ts-ignore
      newServices[index][field] = value;
      return { ...prev, services: newServices };
    });
    setHasUnsavedChanges(true);
  }

  function handleServiceFeaturesChange(index: number, value: string) {
    const features = value.split("\n").map((s) => s.trim()).filter(Boolean);
    handleServiceChange(index, "features", features);
  }

  function handleServiceImageUpload(index: number, file: File) {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        handleServiceChange(index, "image", result);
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

  function addService() {
    setData((prev: any) => ({
      ...prev,
      services: [...prev.services, { 
        id: crypto.randomUUID(), 
        title: "New Service", 
        description: "", 
        features: [], 
        price: "", 
        image: undefined 
      }]
    }));
    setHasUnsavedChanges(true);
  }

  function removeService(index: number) {
    setData((prev: any) => {
      const newServices = [...prev.services];
      newServices.splice(index, 1);
      return { ...prev, services: newServices };
    });
    setHasUnsavedChanges(true);
  }

  function handleProcessChange(field: keyof typeof data.process, value: string) {
    setData((prev: any) => ({
      ...prev,
      process: { ...prev.process, [field]: value }
    }));
    setHasUnsavedChanges(true);
  }

  function handleProcessStepChange(index: number, field: keyof ProcessStep, value: string) {
    setData((prev: any) => {
      const newSteps = [...prev.process.steps];
      newSteps[index][field] = value;
      return { ...prev, process: { ...prev.process, steps: newSteps } };
    });
    setHasUnsavedChanges(true);
  }

  function addProcessStep() {
    const stepNumber = String(data.process.steps.length + 1).padStart(2, '0');
    setData((prev: any) => ({
      ...prev,
      process: {
        ...prev.process,
        steps: [...prev.process.steps, {
          id: crypto.randomUUID(),
          step: stepNumber,
          title: "New Step",
          description: "Step description"
        }]
      }
    }));
    setHasUnsavedChanges(true);
  }

  function removeProcessStep(index: number) {
    setData((prev: any) => {
      const newSteps = [...prev.process.steps];
      newSteps.splice(index, 1);
      // Renumber remaining steps
      newSteps.forEach((step, idx) => {
        step.step = String(idx + 1).padStart(2, '0');
      });
      return { ...prev, process: { ...prev.process, steps: newSteps } };
    });
    setHasUnsavedChanges(true);
  }

  function handleCtaChange(field: keyof typeof data.cta, value: string) {
    setData((prev: any) => ({
      ...prev,
      cta: { ...prev.cta, [field]: value }
    }));
    setHasUnsavedChanges(true);
  }

  function handleSave() {
    setShowVersionDialog(true);
  }

  function handleVersionSave(versionName: string) {
    saveServicesPageData(data);
    createVersion(versionName);
    setHasUnsavedChanges(false);
    setShowVersionDialog(false);
    toast({ title: "Saved", description: `Services page updated and saved as version: ${versionName}` });
  }

  function handleReset() {
    resetServicesPageData();
    setData(getServicesPageData());
    setHasUnsavedChanges(false);
    toast({ title: "Reset", description: "Services page restored to defaults." });
  }

  return (
    <div className="min-h-screen pt-20">
      <section className="py-12">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl md:text-4xl font-bold">Edit Services Page</h1>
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
              <TabsTrigger value="services">Services</TabsTrigger>
              <TabsTrigger value="process">Process</TabsTrigger>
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
                      value={data.hero.title}
                      onChange={(e) => handleHeroChange("title", e.target.value)}
                      placeholder="Services"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Subtitle (appears before title)</label>
                    <Input
                      value={data.hero.subtitle}
                      onChange={(e) => handleHeroChange("subtitle", e.target.value)}
                      placeholder="Our"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Description</label>
                    <Textarea
                      value={data.hero.description}
                      onChange={(e) => handleHeroChange("description", e.target.value)}
                      rows={3}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="services">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold">Services</h3>
                  <Button onClick={addService} className="flex items-center gap-2">
                    <Plus className="h-4 w-4" />
                    Add Service
                  </Button>
                </div>
                
                {data.services.map((service, idx) => (
                  <Card key={service.id} className="noir-card">
                    <CardContent className="p-6 space-y-4">
                      <div className="flex items-center justify-between">
                        <Input 
                          value={service.title} 
                          onChange={(e) => handleServiceChange(idx, "title", e.target.value)} 
                          className="text-lg font-semibold flex-1 mr-4" 
                        />
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => removeService(idx)}
                          className="flex items-center gap-2"
                        >
                          <Trash2 className="h-4 w-4" />
                          Remove
                        </Button>
                      </div>

                      <div>
                        <label className="text-sm font-medium">Description</label>
                        <Textarea 
                          value={service.description} 
                          onChange={(e) => handleServiceChange(idx, "description", e.target.value)} 
                          rows={3} 
                        />
                      </div>

                      <div>
                        <label className="text-sm font-medium">Features (one per line)</label>
                        <Textarea 
                          value={service.features.join("\n")} 
                          onChange={(e) => handleServiceFeaturesChange(idx, e.target.value)} 
                          rows={4} 
                        />
                      </div>

                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-medium">Price</label>
                          <Input 
                            value={service.price ?? ""} 
                            onChange={(e) => handleServiceChange(idx, "price", e.target.value)} 
                            placeholder="Starting from ₹25,000" 
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium">Image</label>
                          <div className="flex gap-2 items-center">
                            <Input 
                              type="file"
                              accept="image/*"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) handleServiceImageUpload(idx, file);
                              }}
                              className="hidden"
                              id={`service-image-${idx}`}
                            />
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => document.getElementById(`service-image-${idx}`)?.click()}
                              className="flex items-center gap-2"
                            >
                              <Upload className="h-4 w-4" />
                              Upload Image
                            </Button>
                            {service.image && (
                              <img 
                                src={service.image} 
                                alt={service.title}
                                className="h-10 w-10 object-cover rounded border"
                              />
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="process">
              <div className="space-y-4">
                <Card className="noir-card">
                  <CardHeader>
                    <CardTitle>Process Section Header</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="text-sm font-medium">Title</label>
                      <Input
                        value={data.process.title}
                        onChange={(e) => handleProcessChange("title", e.target.value)}
                        placeholder="Process"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Subtitle (appears before title)</label>
                      <Input
                        value={data.process.subtitle}
                        onChange={(e) => handleProcessChange("subtitle", e.target.value)}
                        placeholder="Our"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Description</label>
                      <Textarea
                        value={data.process.description}
                        onChange={(e) => handleProcessChange("description", e.target.value)}
                        rows={2}
                      />
                    </div>
                  </CardContent>
                </Card>

                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold">Process Steps</h3>
                  <Button onClick={addProcessStep} className="flex items-center gap-2">
                    <Plus className="h-4 w-4" />
                    Add Step
                  </Button>
                </div>

                {data.process.steps.map((step, idx) => (
                  <Card key={step.id} className="noir-card">
                    <CardContent className="p-6 space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4 flex-1">
                          <div className="w-12 h-12 bg-gradient-to-r from-primary to-secondary rounded-xl flex items-center justify-center text-white font-bold">
                            {step.step}
                          </div>
                          <Input 
                            value={step.title} 
                            onChange={(e) => handleProcessStepChange(idx, "title", e.target.value)} 
                            className="font-semibold flex-1" 
                            placeholder="Step Title"
                          />
                        </div>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => removeProcessStep(idx)}
                          className="flex items-center gap-2"
                        >
                          <Trash2 className="h-4 w-4" />
                          Remove
                        </Button>
                      </div>

                      <div>
                        <label className="text-sm font-medium">Description</label>
                        <Textarea 
                          value={step.description} 
                          onChange={(e) => handleProcessStepChange(idx, "description", e.target.value)} 
                          rows={2}
                          placeholder="Step description"
                        />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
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
                      value={data.cta.title}
                      onChange={(e) => handleCtaChange("title", e.target.value)}
                      placeholder="Ready to Start Your Project?"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Description</label>
                    <Textarea
                      value={data.cta.description}
                      onChange={(e) => handleCtaChange("description", e.target.value)}
                      rows={3}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Button Text</label>
                    <Input
                      value={data.cta.buttonText}
                      onChange={(e) => handleCtaChange("buttonText", e.target.value)}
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
        description="Services Page Updates"
      />
    </div>
  );
};

export default AdminServicesEditor;
