import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { saveApplication, type ApplicationType } from "@/utils/careersData";
import { getCareersPageData } from "@/utils/careersPageData";

const Careers = () => {
  const [applicationType, setApplicationType] = useState<ApplicationType>("internship");
  const [selectedRole, setSelectedRole] = useState<string>("");
  const { toast } = useToast();
  const careersData = getCareersPageData();

  const roleOptions = careersData.application.roleOptions;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);

    const fullName = String(form.get("fullName") || "");
    const email = String(form.get("email") || "");
    const phone = String(form.get("phone") || "");
    const location = String(form.get("location") || "");
    const portfolioUrl = String(form.get("portfolioUrl") || "");
    const coverLetter = String(form.get("coverLetter") || "");
    const roleOrInterest = selectedRole || String(form.get("roleOrInterest") || "");
    const experienceYearsRaw = String(form.get("experienceYears") || "");
    const availabilityMonthsRaw = String(form.get("availabilityMonths") || "");

    const experienceYears = experienceYearsRaw ? Number(experienceYearsRaw) : undefined;
    const availabilityMonths = availabilityMonthsRaw ? Number(availabilityMonthsRaw) : undefined;

    saveApplication({
      type: applicationType,
      fullName,
      email,
      phone,
      location,
      roleOrInterest,
      experienceYears,
      availabilityMonths,
      portfolioUrl,
      coverLetter,
    });

    (event.currentTarget as HTMLFormElement).reset();
    toast({ title: "Application submitted", description: "Saved locally on this device." });

    // Dev-only: also append to application/applications.json via Vite middleware
    try {
      await fetch("/__dev/save-application", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: applicationType,
          fullName,
          email,
          phone,
          location,
          roleOrInterest,
          experienceYears,
          availabilityMonths,
          portfolioUrl,
          coverLetter,
          createdAtIso: new Date().toISOString(),
          id: crypto.randomUUID(),
        }),
      });
    } catch {}

    // No download requested; JSON is appended in dev via Vite middleware
  }

  return (
    <div className="min-h-screen pt-12">
      {/* Hero Section */}
      <section className="py-2 bg-gradient-to-b from-background to-card">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="max-w-2xl mx-auto text-center">
            <h1 className="text-xl md:text-2xl font-bold mb-2">
              {careersData.hero.title}
            </h1>
            <p className="text-sm text-muted-foreground">
              {careersData.hero.description}
            </p>
          </div>
        </div>
      </section>

      {/* Application Form Section */}
      <section className="py-4">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="max-w-2xl mx-auto">
            <Card className="noir-card">
              <CardContent className="p-4 space-y-4">
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant={applicationType === "internship" ? "default" : "outline"}
                    onClick={() => setApplicationType("internship")}
                  >
                    Internship Application
                  </Button>
                  <Button
                    size="sm"
                    variant={applicationType === "job" ? "default" : "outline"}
                    onClick={() => setApplicationType("job")}
                  >
                    Job Application
                  </Button>
                </div>

                <form className="grid gap-3" onSubmit={handleSubmit}>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div className="grid gap-1">
                      <label className="text-xs font-medium">Full Name</label>
                      <Input required name="fullName" placeholder="John Doe" size="sm" />
                    </div>
                    <div className="grid gap-1">
                      <label className="text-xs font-medium">Email</label>
                      <Input required name="email" type="email" placeholder="you@example.com" size="sm" />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <div className="grid gap-1">
                      <label className="text-xs font-medium">Phone</label>
                      <Input required name="phone" type="tel" placeholder="+91 98765 43210" size="sm" />
                    </div>
                    <div className="grid gap-1">
                      <label className="text-xs font-medium">Location</label>
                      <Input name="location" placeholder="City, Country" size="sm" />
                    </div>
                  </div>

                  {applicationType === "job" ? (
                    <div className="grid sm:grid-cols-2 gap-3">
                      <div className="grid gap-1">
                        <label className="text-xs font-medium">Role</label>
                        <Select value={selectedRole} onValueChange={setSelectedRole}>
                          <SelectTrigger className="h-8">
                            <SelectValue placeholder="Select a role" />
                          </SelectTrigger>
                          <SelectContent>
                            {roleOptions.map((role) => (
                              <SelectItem key={role} value={role}>
                                {role}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="grid gap-1">
                        <label className="text-xs font-medium">Experience (years)</label>
                        <Input name="experienceYears" type="number" min={0} placeholder="2" size="sm" />
                      </div>
                    </div>
                  ) : (
                    <div className="grid sm:grid-cols-2 gap-3">
                      <div className="grid gap-1">
                        <label className="text-xs font-medium">Area of Interest</label>
                        <Select value={selectedRole} onValueChange={setSelectedRole}>
                          <SelectTrigger className="h-8">
                            <SelectValue placeholder="Select area of interest" />
                          </SelectTrigger>
                          <SelectContent>
                            {roleOptions.map((role) => (
                              <SelectItem key={role} value={role}>
                                {role}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="grid gap-1">
                        <label className="text-xs font-medium">Availability (months)</label>
                        <Input name="availabilityMonths" type="number" min={1} placeholder="6" size="sm" />
                      </div>
                    </div>
                  )}

                  <div className="grid gap-1">
                    <label className="text-xs font-medium">Portfolio / GitHub</label>
                    <Input name="portfolioUrl" placeholder="https://github.com/username" size="sm" />
                  </div>

                  <div className="grid gap-1">
                    <label className="text-xs font-medium">Cover Letter</label>
                    <Textarea name="coverLetter" rows={3} placeholder="Tell us why you'd be a great fit..." className="text-sm" />
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <p className="text-xs text-muted-foreground">
                      We'll contact shortlisted candidates within 48 hours.
                    </p>
                    <Button type="submit" className="noir-glow" size="sm">
                      Submit Application
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Careers;