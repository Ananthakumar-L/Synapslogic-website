import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getContactData, saveContactData, resetContactData, ContactData } from "@/utils/contactData";
import { useToast } from "@/hooks/use-toast";
import { Trash2, Plus } from "lucide-react";
import VersionDialog from "@/components/VersionDialog";
import { createVersion } from "@/utils/versionControl";

const AdminContactEditor = () => {
  const [contactData, setContactData] = useState<ContactData>(() => getContactData());
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [showVersionDialog, setShowVersionDialog] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const data = getContactData();
    setContactData(data);
  }, []);

  // Generic handler for nested object updates
  function handleChange(section: keyof ContactData, field: string, value: any) {
    setContactData(prev => {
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
  }

  // Handler for contact info changes
  function handleContactInfoChange(index: number, field: keyof ContactData['contactInfo'][0], value: any) {
    setContactData(prev => {
      const updated = {
        ...prev,
        contactInfo: prev.contactInfo.map((info, i) => 
          i === index ? { ...info, [field]: value } : info
        )
      };
      setHasUnsavedChanges(true);
      return updated;
    });
  }

  // Add new contact info
  function addContactInfo() {
    setContactData(prev => {
      const updated = {
        ...prev,
        contactInfo: [
          ...prev.contactInfo,
          {
            title: "New Contact",
            value: "",
            action: null,
            description: ""
          }
        ]
      };
      setHasUnsavedChanges(true);
      return updated;
    });
  }

  // Remove contact info
  function removeContactInfo(index: number) {
    setContactData(prev => {
      const updated = {
        ...prev,
        contactInfo: prev.contactInfo.filter((_, i) => i !== index)
      };
      setHasUnsavedChanges(true);
      return updated;
    });
  }

  // Handler for FAQ changes
  function handleFaqChange(index: number, field: "question" | "answer", value: string) {
    setContactData(prev => {
      const updated = {
        ...prev,
        faqs: prev.faqs.map((faq, i) => 
          i === index ? { ...faq, [field]: value } : faq
        )
      };
      setHasUnsavedChanges(true);
      return updated;
    });
  }

  // Handler for project form step changes
  function handleStepChange(index: number, field: keyof ContactData['projectForm']['steps'][0], value: string) {
    setContactData(prev => {
      const updated = {
        ...prev,
        projectForm: {
          ...prev.projectForm,
          steps: prev.projectForm.steps.map((step, i) => 
            i === index ? { ...step, [field]: value } : step
          )
        }
      };
      setHasUnsavedChanges(true);
      return updated;
    });
  }

  // Add new step
  function addStep() {
    setContactData(prev => {
      const updated = {
        ...prev,
        projectForm: {
          ...prev.projectForm,
          steps: [
            ...prev.projectForm.steps,
            {
              number: String(prev.projectForm.steps.length + 1),
              title: "New Step",
              description: "Step description..."
            }
          ]
        }
      };
      setHasUnsavedChanges(true);
      return updated;
    });
  }

  // Remove step
  function removeStep(index: number) {
    setContactData(prev => {
      const updated = {
        ...prev,
        projectForm: {
          ...prev.projectForm,
          steps: prev.projectForm.steps.filter((_, i) => i !== index).map((step, i) => ({
            ...step,
            number: String(i + 1)
          }))
        }
      };
      setHasUnsavedChanges(true);
      return updated;
    });
  }

  // Handler for form option changes
  function handleOptionChange(optionType: 'budgetOptions' | 'projectTypeOptions' | 'timelineOptions', index: number, field: 'value' | 'label', value: string) {
    setContactData(prev => {
      const updated = {
        ...prev,
        projectForm: {
          ...prev.projectForm,
          [optionType]: prev.projectForm[optionType].map((option, i) => 
            i === index ? { ...option, [field]: value } : option
          )
        }
      };
      setHasUnsavedChanges(true);
      return updated;
    });
  }

  // Add new option
  function addOption(optionType: 'budgetOptions' | 'projectTypeOptions' | 'timelineOptions') {
    setContactData(prev => {
      const updated = {
        ...prev,
        projectForm: {
          ...prev.projectForm,
          [optionType]: [
            ...prev.projectForm[optionType],
            { value: "", label: "" }
          ]
        }
      };
      setHasUnsavedChanges(true);
      return updated;
    });
  }

  // Remove option
  function removeOption(optionType: 'budgetOptions' | 'projectTypeOptions' | 'timelineOptions', index: number) {
    setContactData(prev => {
      const updated = {
        ...prev,
        projectForm: {
          ...prev.projectForm,
          [optionType]: prev.projectForm[optionType].filter((_, i) => i !== index)
        }
      };
      setHasUnsavedChanges(true);
      return updated;
    });
  }

  // Add new FAQ
  function handleAddFaq() {
    setContactData(prev => {
      const updated = {
        ...prev,
        faqs: [...prev.faqs, { question: "New Question", answer: "New Answer" }]
      };
      setHasUnsavedChanges(true);
      return updated;
    });
  }

  // Remove FAQ
  function handleRemoveFaq(index: number) {
    setContactData(prev => {
      const updated = {
        ...prev,
        faqs: prev.faqs.filter((_, i) => i !== index)
      };
      setHasUnsavedChanges(true);
      return updated;
    });
  }

  function handleSave() {
    setShowVersionDialog(true);
  }

  function handleVersionSave(versionName: string) {
    try {
      saveContactData(contactData);
      createVersion(versionName);
      setHasUnsavedChanges(false);
      setShowVersionDialog(false);
      toast({
        title: "Success",
        description: `Contact data saved successfully as version: ${versionName}`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save contact data",
        variant: "destructive",
      });
    }
  }

  function handleReset() {
    resetContactData();
    const data = getContactData();
    setContactData(data);
    setHasUnsavedChanges(false);
    toast({
      title: "Reset",
      description: "Contact data reset to defaults",
    });
  }

  return (
    <div className="min-h-screen pt-20 pb-12 bg-gradient-to-br from-background via-background to-card">
      <div className="container mx-auto px-4 lg:px-8 max-w-6xl">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-4">Contact Page Editor</h1>
          <p className="text-muted-foreground text-lg">
            Manage all contact page content including hero section, contact information, project inquiry form, FAQs, call-to-action, and direct contact sections.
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
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="hero">Hero</TabsTrigger>
            <TabsTrigger value="contact-info">Contact Info</TabsTrigger>
            <TabsTrigger value="project-form">Project Form</TabsTrigger>
            <TabsTrigger value="faqs">FAQs</TabsTrigger>
            <TabsTrigger value="cta">CTA</TabsTrigger>
            <TabsTrigger value="direct-contact">Direct Contact</TabsTrigger>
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
                    value={contactData.hero.title}
                    onChange={(e) => handleChange("hero", "title", e.target.value)}
                    placeholder="Get in Touch"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Subtitle</label>
                  <Input
                    value={contactData.hero.subtitle}
                    onChange={(e) => handleChange("hero", "subtitle", e.target.value)}
                    placeholder="Contact Us"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Description</label>
                  <Textarea
                    value={contactData.hero.description}
                    onChange={(e) => handleChange("hero", "description", e.target.value)}
                    placeholder="Ready to transform your ideas into reality?"
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="contact-info">
            <Card className="noir-card">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Contact Information</CardTitle>
                  <Button onClick={addContactInfo} className="flex items-center gap-2">
                    <Plus className="h-4 w-4" />
                    Add Contact Info
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {contactData.contactInfo.map((info, index) => (
                  <Card key={index} className="p-4 space-y-4">
                    <div className="flex items-center justify-between">
                      <Input
                        value={info.title}
                        onChange={(e) => handleContactInfoChange(index, "title", e.target.value)}
                        placeholder="Contact Title (e.g., Email, Phone)"
                        className="flex-1 mr-4"
                      />
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => removeContactInfo(index)}
                        className="flex items-center gap-2"
                      >
                        <Trash2 className="h-4 w-4" />
                        Remove
                      </Button>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium">Value</label>
                        <Input
                          value={info.value}
                          onChange={(e) => handleContactInfoChange(index, "value", e.target.value)}
                          placeholder="Contact value (email, phone, address)"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium">Action (Optional)</label>
                        <Input
                          value={info.action || ""}
                          onChange={(e) => handleContactInfoChange(index, "action", e.target.value || null)}
                          placeholder="mailto:, tel:, or URL"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-sm font-medium">Description</label>
                      <Input
                        value={info.description}
                        onChange={(e) => handleContactInfoChange(index, "description", e.target.value)}
                        placeholder="Brief description"
                      />
                    </div>
                  </Card>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="project-form">
            <Card className="noir-card">
              <CardHeader>
                <CardTitle>Project Form Section</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Form Title</label>
                    <Input
                      value={contactData.projectForm.title}
                      onChange={(e) => handleChange("projectForm", "title", e.target.value)}
                      placeholder="Start Your Project Today"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Response Info Title</label>
                    <Input
                      value={contactData.projectForm.responseInfo.title}
                      onChange={(e) => handleChange("projectForm", "responseInfo", { ...contactData.projectForm.responseInfo, title: e.target.value })}
                      placeholder="Quick Response"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium">Form Description</label>
                  <Textarea
                    value={contactData.projectForm.description}
                    onChange={(e) => handleChange("projectForm", "description", e.target.value)}
                    placeholder="Fill out our project inquiry form and we'll get back to you..."
                    rows={2}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Response Info Description</label>
                  <Textarea
                    value={contactData.projectForm.responseInfo.description}
                    onChange={(e) => handleChange("projectForm", "responseInfo", { ...contactData.projectForm.responseInfo, description: e.target.value })}
                    placeholder="We typically respond to all inquiries within 2-4 hours..."
                    rows={2}
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold">Process Steps</h3>
                    <Button onClick={addStep} className="flex items-center gap-2">
                      <Plus className="h-4 w-4" />
                      Add Step
                    </Button>
                  </div>

                  {contactData.projectForm.steps.map((step, index) => (
                    <Card key={index} className="p-4 space-y-4">
                      <div className="flex items-center justify-between">
                        <h4 className="text-md font-semibold">Step {step.number}</h4>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => removeStep(index)}
                          className="flex items-center gap-2"
                        >
                          <Trash2 className="h-4 w-4" />
                          Remove
                        </Button>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-medium">Step Title</label>
                          <Input
                            value={step.title}
                            onChange={(e) => handleStepChange(index, "title", e.target.value)}
                            placeholder="Step title"
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium">Step Description</label>
                          <Input
                            value={step.description}
                            onChange={(e) => handleStepChange(index, "description", e.target.value)}
                            placeholder="Step description"
                          />
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>

                {/* Form Options Management */}
                <div className="space-y-6 border-t pt-6">
                  <h3 className="text-lg font-semibold">Form Options Management</h3>
                  
                  {/* Budget Options */}
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-md font-semibold">Budget Range Options</h4>
                      <Button onClick={() => addOption('budgetOptions')} size="sm" className="flex items-center gap-2">
                        <Plus className="h-4 w-4" />
                        Add Budget Option
                      </Button>
                    </div>

                    {contactData.projectForm.budgetOptions.map((option, index) => (
                      <Card key={index} className="p-3 mb-3">
                        <div className="flex items-center gap-3">
                          <Input
                            value={option.value}
                            onChange={(e) => handleOptionChange('budgetOptions', index, 'value', e.target.value)}
                            placeholder="Option value (e.g., 5k-25k)"
                            className="flex-1"
                          />
                          <Input
                            value={option.label}
                            onChange={(e) => handleOptionChange('budgetOptions', index, 'label', e.target.value)}
                            placeholder="Display label (e.g., ₹5,000 - ₹25,000)"
                            className="flex-1"
                          />
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => removeOption('budgetOptions', index)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </Card>
                    ))}
                  </div>

                  {/* Project Type Options */}
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-md font-semibold">Project Type Options</h4>
                      <Button onClick={() => addOption('projectTypeOptions')} size="sm" className="flex items-center gap-2">
                        <Plus className="h-4 w-4" />
                        Add Project Type
                      </Button>
                    </div>

                    {contactData.projectForm.projectTypeOptions.map((option, index) => (
                      <Card key={index} className="p-3 mb-3">
                        <div className="flex items-center gap-3">
                          <Input
                            value={option.value}
                            onChange={(e) => handleOptionChange('projectTypeOptions', index, 'value', e.target.value)}
                            placeholder="Option value (e.g., web-development)"
                            className="flex-1"
                          />
                          <Input
                            value={option.label}
                            onChange={(e) => handleOptionChange('projectTypeOptions', index, 'label', e.target.value)}
                            placeholder="Display label (e.g., Web Development)"
                            className="flex-1"
                          />
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => removeOption('projectTypeOptions', index)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </Card>
                    ))}
                  </div>

                  {/* Timeline Options */}
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-md font-semibold">Timeline Options</h4>
                      <Button onClick={() => addOption('timelineOptions')} size="sm" className="flex items-center gap-2">
                        <Plus className="h-4 w-4" />
                        Add Timeline Option
                      </Button>
                    </div>

                    {contactData.projectForm.timelineOptions.map((option, index) => (
                      <Card key={index} className="p-3 mb-3">
                        <div className="flex items-center gap-3">
                          <Input
                            value={option.value}
                            onChange={(e) => handleOptionChange('timelineOptions', index, 'value', e.target.value)}
                            placeholder="Option value (e.g., 1-month)"
                            className="flex-1"
                          />
                          <Input
                            value={option.label}
                            onChange={(e) => handleOptionChange('timelineOptions', index, 'label', e.target.value)}
                            placeholder="Display label (e.g., Within 1 month)"
                            className="flex-1"
                          />
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => removeOption('timelineOptions', index)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="faqs">
            <Card className="noir-card">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Frequently Asked Questions</CardTitle>
                  <Button onClick={handleAddFaq} className="flex items-center gap-2">
                    <Plus className="h-4 w-4" />
                    Add FAQ
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {contactData.faqs.map((faq, index) => (
                  <Card key={index} className="p-4 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold">FAQ {index + 1}</h3>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleRemoveFaq(index)}
                        className="flex items-center gap-2"
                      >
                        <Trash2 className="h-4 w-4" />
                        Remove
                      </Button>
                    </div>

                    <div>
                      <label className="text-sm font-medium">Question</label>
                      <Input
                        value={faq.question}
                        onChange={(e) => handleFaqChange(index, "question", e.target.value)}
                        placeholder="What question are you answering?"
                      />
                    </div>

                    <div>
                      <label className="text-sm font-medium">Answer</label>
                      <Textarea
                        value={faq.answer}
                        onChange={(e) => handleFaqChange(index, "answer", e.target.value)}
                        placeholder="Provide a helpful answer..."
                        rows={3}
                      />
                    </div>
                  </Card>
                ))}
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
                    value={contactData.cta.title}
                    onChange={(e) => handleChange("cta", "title", e.target.value)}
                    placeholder="Ready to Start Your Project?"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Description</label>
                  <Textarea
                    value={contactData.cta.description}
                    onChange={(e) => handleChange("cta", "description", e.target.value)}
                    placeholder="Let's turn your vision into reality..."
                    rows={3}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Button Text</label>
                  <Input
                    value={contactData.cta.buttonText}
                    onChange={(e) => handleChange("cta", "buttonText", e.target.value)}
                    placeholder="Start Your Project"
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="direct-contact">
            <Card className="noir-card">
              <CardHeader>
                <CardTitle>Direct Contact Section</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Section Title</label>
                  <Input
                    value={contactData.directContact.title}
                    onChange={(e) => handleChange("directContact", "title", e.target.value)}
                    placeholder="Prefer Direct Contact?"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Description</label>
                  <Textarea
                    value={contactData.directContact.description}
                    onChange={(e) => handleChange("directContact", "description", e.target.value)}
                    placeholder="Reach out to us directly via email or phone for immediate assistance"
                    rows={2}
                  />
                </div>
                
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Email Button Text</label>
                    <Input
                      value={contactData.directContact.emailText}
                      onChange={(e) => handleChange("directContact", "emailText", e.target.value)}
                      placeholder="Send Email"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Phone Button Text</label>
                    <Input
                      value={contactData.directContact.phoneText}
                      onChange={(e) => handleChange("directContact", "phoneText", e.target.value)}
                      placeholder="Call Now"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Email Address</label>
                    <Input
                      type="email"
                      value={contactData.directContact.email}
                      onChange={(e) => handleChange("directContact", "email", e.target.value)}
                      placeholder="your-email@example.com"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Phone Number</label>
                    <Input
                      type="tel"
                      value={contactData.directContact.phone}
                      onChange={(e) => handleChange("directContact", "phone", e.target.value)}
                      placeholder="+91 7810085629"
                    />
                  </div>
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
        description="Contact Page Updates"
      />
    </div>
  );
};

export default AdminContactEditor;