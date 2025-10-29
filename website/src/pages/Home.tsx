import { ArrowRight, Code, Smartphone, Brain, Users, Zap, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { getHomeData } from "@/utils/homeData";

const Home = () => {
  const homeData = getHomeData();
  
  // Map icon names to components
  const iconMap: Record<string, React.ReactNode> = {
    "Code": <Code className="h-6 w-6" />,
    "Users": <Users className="h-6 w-6" />,
    "Zap": <Zap className="h-6 w-6" />,
    "Shield": <Shield className="h-6 w-6" />,
    "Smartphone": <Smartphone className="h-6 w-6" />,
    "Brain": <Brain className="h-6 w-6" />
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-background via-background to-card min-h-[60vh] flex items-center">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-secondary/10" />
        <div className="container mx-auto px-4 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-2 gap-6 items-center">
            <div className="space-y-4">
              <div className="space-y-2">
                <h1 className="text-2xl md:text-3xl font-bold leading-tight">
                  {homeData.hero.title}
                </h1>
                <p className="text-sm text-muted-foreground max-w-lg">
                  {homeData.hero.description}
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-2">
                <Button asChild size="sm" className="noir-glow text-sm px-4 py-2">
                  <Link to="/contact">
                    {homeData.hero.primaryButtonText}
                    <ArrowRight className="ml-1 h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="sm" className="text-sm px-4 py-2">
                  <Link to="/services">{homeData.hero.secondaryButtonText}</Link>
                </Button>
              </div>

              <div className="pt-4">
                <div>
                  <h3 className="text-xl font-bold noir-gradient-text">100%</h3>
                  <p className="text-muted-foreground text-sm">Client Satisfaction</p>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="relative">
                <img 
                  src={homeData.hero.backgroundImage} 
                  alt="Futuristic technology visualization" 
                  className="w-full h-auto rounded-xl noir-card"
                />
                <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-secondary/20 rounded-xl" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trusted Brands Section */}
      {homeData.trustedPartners.enabled && (
        <section className="py-8 bg-card/50">
          <div className="container mx-auto px-4 lg:px-8">
            <div className="text-center space-y-4">
              <h2 className="text-lg md:text-xl font-semibold text-muted-foreground">
                {homeData.trustedPartners.title}
              </h2>
              <div className="relative overflow-hidden">
                <div className="flex animate-scroll space-x-8 items-center">
                  {/* First set of logos */}
                  {(homeData.trustedPartners?.partners || []).map((partner) => (
                    <div key={partner.id} className="flex items-center justify-center h-12 w-24 flex-shrink-0">
                      <img 
                        src={partner.logoUrl} 
                        alt={partner.altText} 
                        className="max-h-6 w-auto filter grayscale hover:grayscale-0 transition-all" 
                      />
                    </div>
                  ))}
                  {/* Duplicate set for seamless loop */}
                  {(homeData.trustedPartners?.partners || []).map((partner) => (
                    <div key={`${partner.id}-duplicate`} className="flex items-center justify-center h-12 w-24 flex-shrink-0">
                      <img 
                        src={partner.logoUrl} 
                        alt={partner.altText} 
                        className="max-h-6 w-auto filter grayscale hover:grayscale-0 transition-all" 
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* About Section */}
      <section className="py-10 bg-gradient-to-b from-background to-card">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="max-w-2xl mx-auto text-center space-y-4">
            <div className="space-y-2">
              <h2 className="text-xl md:text-2xl font-bold">
                {homeData.about.title}
              </h2>
              <p className="text-sm text-muted-foreground">
                {homeData.about.description}
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-3 mt-8">
              {(homeData.about.features || []).map((feature, index) => (
                <Card key={feature.id} className="noir-card text-center group">
                  <CardContent className="p-3 space-y-2">
                    <div className="w-8 h-8 bg-gradient-to-r from-primary to-secondary rounded-lg flex items-center justify-center mx-auto">
                      {iconMap[feature.icon] || <Code className="h-4 w-4" />}
                    </div>
                    <h3 className="font-semibold text-sm">{feature.title}</h3>
                    <p className="text-muted-foreground text-xs">{feature.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Statistics Section */}
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-3 mt-8">
              {(homeData.about.stats || []).map((stat, index) => (
                <div key={index} className="text-center">
                  <h3 className="text-xl font-bold noir-gradient-text">{stat.number}</h3>
                  <p className="text-muted-foreground text-xs">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-10 bg-gradient-to-r from-primary/10 to-secondary/10">
        <div className="container mx-auto px-4 lg:px-8 text-center">
          <div className="max-w-xl mx-auto space-y-4">
            <h2 className="text-xl md:text-2xl font-bold">
              {homeData.cta.title}
            </h2>
            <p className="text-sm text-muted-foreground">
              {homeData.cta.description}
            </p>
            <Button asChild size="sm" className="noir-glow text-sm px-6 py-2">
              <Link to="/contact">
                {homeData.cta.buttonText}
                <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;