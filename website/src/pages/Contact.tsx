import { Mail, Phone, MapPin, Clock, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { getContactData } from "@/utils/contactData";

const Contact = () => {
  const contactData = getContactData();
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    projectType: "",
    budget: "",
    timeline: "",
    description: ""
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Here you would typically send the form data to your backend
      // For now, we'll simulate a successful submission
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast({
        title: "Form Submitted Successfully!",
        description: "We'll get back to you within 24 hours with a detailed proposal.",
      });
      
      // Reset form
      setFormData({
        name: "",
        email: "",
        phone: "",
        company: "",
        projectType: "",
        budget: "",
        timeline: "",
        description: ""
      });
    } catch (error) {
      toast({
        title: "Submission Failed",
        description: "Please try again or contact us directly via email.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Map icon names to components
  const iconMap: Record<string, React.ReactNode> = {
    "Email": <Mail className="h-6 w-6" />,
    "Phone": <Phone className="h-6 w-6" />,
    "Location": <MapPin className="h-6 w-6" />,
    "Business Hours": <Clock className="h-6 w-6" />
  };

  return (
    <div className="min-h-screen pt-12">
      {/* Hero Section */}
      <section className="py-8 bg-gradient-to-br from-background via-background to-card">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="max-w-2xl mx-auto text-center space-y-4">
            <h1 className="text-2xl md:text-3xl font-bold leading-tight fade-in-up">
              {contactData.hero.title}
            </h1>
            <p className="text-sm text-muted-foreground fade-in-up stagger-1">
              {contactData.hero.description}
            </p>
          </div>
        </div>
      </section>

      {/* Contact Information */}
      <section className="py-10">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
            {contactData.contactInfo.map((info, index) => (
              <Card key={index} className="noir-card text-center group">
                <CardContent className="p-3 space-y-2">
                  <div className="w-8 h-8 bg-gradient-to-r from-primary to-secondary rounded-lg flex items-center justify-center mx-auto group-hover:animate-pulse-glow transition-all duration-300">
                    {iconMap[info.title] || <Mail className="h-4 w-4" />}
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-semibold text-sm">{info.title}</h3>
                    <p className="text-muted-foreground text-xs">{info.description}</p>
                    {info.action ? (
                      <a
                        href={info.action}
                        target={info.action.startsWith('http') ? '_blank' : undefined}
                        rel={info.action.startsWith('http') ? 'noopener noreferrer' : undefined}
                        className="inline-block text-primary hover:text-secondary transition-colors font-medium text-xs"
                      >
                        {info.value}
                      </a>
                    ) : (
                      <p className="font-medium text-xs">{info.value}</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Main CTA */}
          <div className="max-w-4xl mx-auto">
            <Card className="noir-card overflow-hidden">
              <div className="grid lg:grid-cols-2 gap-0">
                <div className="p-4 lg:p-6 space-y-3">
                  <CardHeader className="p-0">
                    <CardTitle className="text-xl font-bold noir-gradient-text">
                      {contactData.projectForm.title}
                    </CardTitle>
                    <p className="text-muted-foreground text-sm">
                      {contactData.projectForm.description}
                    </p>
                  </CardHeader>
                  
                  <CardContent className="p-0 space-y-3">
                    <div className="space-y-2">
                      <h4 className="font-semibold text-sm">What happens next?</h4>
                      <div className="space-y-2">
                        {contactData.projectForm.steps.map((step, index) => (
                          <div key={index} className="flex items-start space-x-2">
                            <div className="w-4 h-4 bg-primary rounded-full flex items-center justify-center text-xs font-bold mt-0.5">
                              {step.number}
                            </div>
                            <div>
                              <p className="font-medium text-xs">{step.title}</p>
                              <p className="text-xs text-muted-foreground">{step.description}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="text-center space-y-2">
                      <div className="w-10 h-10 bg-gradient-to-r from-primary to-secondary rounded-xl flex items-center justify-center mx-auto animate-pulse-glow">
                        <Mail className="h-5 w-5" />
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-sm font-bold">{contactData.projectForm.responseInfo.title}</h3>
                        <p className="text-muted-foreground text-xs">
                          {contactData.projectForm.responseInfo.description}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </div>

                {/* Contact Form */}
                <div className="bg-gradient-to-br from-primary/5 to-secondary/5 p-4 lg:p-6">
                  <form onSubmit={handleSubmit} className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-medium">Full Name *</label>
                        <Input
                          name="name"
                          value={formData.name}
                          onChange={handleInputChange}
                          placeholder="Your full name"
                          required
                          className="h-8 text-sm"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-medium">Email *</label>
                        <Input
                          name="email"
                          type="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          placeholder="your@email.com"
                          required
                          className="h-8 text-sm"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-medium">Phone</label>
                        <Input
                          name="phone"
                          type="tel"
                          value={formData.phone}
                          onChange={handleInputChange}
                          placeholder="+91 12345 67890"
                          className="h-8 text-sm"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-medium">Company</label>
                        <Input
                          name="company"
                          value={formData.company}
                          onChange={handleInputChange}
                          placeholder="Your company name"
                          className="h-8 text-sm"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-medium">Project Type *</label>
                        <select
                          name="projectType"
                          value={formData.projectType}
                          onChange={handleInputChange}
                          className="w-full px-2 py-1 border border-input bg-background rounded-md text-xs h-8"
                          required
                        >
                          <option value="">Select project type</option>
                          {contactData.projectForm.projectTypeOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="text-xs font-medium">Budget Range</label>
                        <select
                          name="budget"
                          value={formData.budget}
                          onChange={handleInputChange}
                          className="w-full px-2 py-1 border border-input bg-background rounded-md text-xs h-8"
                        >
                          <option value="">Select budget range</option>
                          {contactData.projectForm.budgetOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-medium">Timeline</label>
                      <select
                        name="timeline"
                        value={formData.timeline}
                        onChange={handleInputChange}
                        className="w-full px-2 py-1 border border-input bg-background rounded-md text-xs h-8"
                      >
                        <option value="">Select timeline</option>
                        {contactData.projectForm.timelineOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-medium">Project Description *</label>
                      <Textarea
                        name="description"
                        value={formData.description}
                        onChange={handleInputChange}
                        placeholder="Tell us about your project requirements, goals, and any specific features you need..."
                        rows={3}
                        required
                        className="text-xs"
                      />
                    </div>

                    <Button 
                      type="submit"
                      size="sm" 
                      className="noir-glow text-xs px-4 py-2 w-full"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? "Submitting..." : "Submit Project Inquiry"}
                      <Send className="ml-1 h-3 w-3" />
                    </Button>
                  </form>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-10 bg-gradient-to-r from-primary/5 to-secondary/5">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="max-w-2xl mx-auto">
            <div className="text-center space-y-2 mb-6">
              <h2 className="text-xl md:text-2xl font-bold">
                Frequently Asked <span className="noir-gradient-text">Questions</span>
              </h2>
              <p className="text-sm text-muted-foreground">
                Common questions about our services and process
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-3">
              {contactData.faqs.map((faq, index) => (
                <Card key={index} className="noir-card">
                  <CardContent className="p-3 space-y-1">
                    <h3 className="font-semibold text-sm">{faq.question}</h3>
                    <p className="text-muted-foreground text-xs">{faq.answer}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Alternative Contact */}
      <section className="py-10">
        <div className="container mx-auto px-4 lg:px-8 text-center">
          <div className="max-w-xl mx-auto space-y-4">
            <h2 className="text-xl md:text-2xl font-bold">
              {contactData.directContact.title.split(' ').slice(0, 2).join(' ')} <span className="noir-gradient-text">{contactData.directContact.title.split(' ').slice(2).join(' ')}</span>
            </h2>
            <p className="text-sm text-muted-foreground">
              {contactData.directContact.description}
            </p>
            <div className="flex flex-col sm:flex-row gap-2 justify-center">
              <Button size="sm" className="text-sm px-4 py-2" asChild>
                <a href={`mailto:${contactData.directContact.email}`}>
                  <Mail className="mr-1 h-4 w-4" />
                  {contactData.directContact.emailText}
                </a>
              </Button>
              <Button variant="outline" size="sm" className="text-sm px-4 py-2" asChild>
                <a href={`tel:${contactData.directContact.phone.replace(/\s/g, '')}`}>
                  <Phone className="mr-1 h-4 w-4" />
                  {contactData.directContact.phoneText}
                </a>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Contact;