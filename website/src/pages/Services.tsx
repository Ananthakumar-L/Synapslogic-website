import { ArrowRight, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getServicesPageData } from "@/utils/serviceData";

const Services = () => {
  const servicesPageData = getServicesPageData();
  const { hero, services, process, cta } = servicesPageData;

  return (
    <div className="min-h-screen pt-8">
      {/* Hero Section */}
      <section className="py-2 bg-gradient-to-br from-background via-background to-card">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="max-w-2xl mx-auto text-center space-y-3">
            <h1 className="text-xl md:text-2xl font-bold leading-tight fade-in-up">
              {hero.subtitle} <span className="noir-gradient-text">{hero.title}</span>
            </h1>
            <p className="text-sm text-muted-foreground fade-in-up stagger-1">
              {hero.description}
            </p>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-20">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="grid lg:grid-cols-1 gap-6 max-w-3xl mx-auto">
            {services.map((service, index) => (
              <Card key={index} className={`noir-card overflow-hidden ${index % 2 === 0 ? 'animate-slide-in-left' : 'animate-slide-in-right'}`}>
                <div className={`grid lg:grid-cols-2 gap-4 ${index % 2 === 1 ? 'lg:grid-flow-col lg:grid-cols-2' : ''}`}>
                  {/* Content */}
                  <div className={`p-4 space-y-3 ${index % 2 === 1 ? 'lg:order-2' : ''}`}>
                    <CardHeader className="p-0">
                      <CardTitle className="text-xl font-bold noir-gradient-text">
                        {service.title}
                      </CardTitle>
                      <p className="text-muted-foreground text-sm">
                        {service.description}
                      </p>
                    </CardHeader>
                    
                    <CardContent className="p-0 space-y-3">
                      <div className="space-y-2">
                        <h4 className="font-semibold text-sm">What's Included:</h4>
                        <div className="grid sm:grid-cols-2 gap-1">
                          {service.features.map((feature, idx) => (
                            <div key={idx} className="flex items-center space-x-2">
                              <CheckCircle className="h-3 w-3 text-primary flex-shrink-0" />
                              <span className="text-xs text-muted-foreground">{feature}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        <div className="space-y-1">
                          <p className="text-xs text-muted-foreground">Pricing</p>
                          <p className="text-sm font-bold noir-gradient-text">{service.price}</p>
                        </div>
                        <Button asChild className="noir-glow" size="sm">
                          <Link to="/contact">
                            Get Quote
                            <ArrowRight className="ml-1 h-3 w-3" />
                          </Link>
                        </Button>
                      </div>
                    </CardContent>
                  </div>

                  {/* Image */}
                  <div className={`relative overflow-hidden lg:min-h-[200px] ${index % 2 === 1 ? 'lg:order-1' : ''}`}>
                    <img 
                      src={service.image} 
                      alt={`${service.title} illustration`}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-secondary/20" />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Process Section */}
      <section className="py-10 bg-gradient-to-r from-primary/5 to-secondary/5">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="max-w-2xl mx-auto text-center space-y-6">
            <div className="space-y-2">
              <h2 className="text-xl md:text-2xl font-bold">
                {process.subtitle} <span className="noir-gradient-text">{process.title}</span>
              </h2>
              <p className="text-sm text-muted-foreground">
                {process.description}
              </p>
            </div>

            <div className="grid md:grid-cols-4 gap-4">
              {process.steps.map((step, index) => (
                <div key={step.id} className="space-y-2 fade-in-up" style={{ animationDelay: `${index * 0.1}s` }}>
                  <div className="w-10 h-10 bg-gradient-to-r from-primary to-secondary rounded-xl flex items-center justify-center mx-auto text-sm font-bold">
                    {step.step}
                  </div>
                  <h3 className="text-sm font-semibold">{step.title}</h3>
                  <p className="text-muted-foreground text-xs">{step.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-10">
        <div className="container mx-auto px-4 lg:px-8 text-center">
          <div className="max-w-xl mx-auto space-y-4">
            <h2 className="text-xl md:text-2xl font-bold">
              {cta.title.includes(' ') ? (
                <>
                  {cta.title.split(' ').slice(0, -1).join(' ')}{' '}
                  <span className="noir-gradient-text">{cta.title.split(' ').slice(-1)}</span>
                </>
              ) : (
                <span className="noir-gradient-text">{cta.title}</span>
              )}
            </h2>
            <p className="text-sm text-muted-foreground">
              {cta.description}
            </p>
            <Button asChild size="sm" className="noir-glow text-sm px-6 py-2">
              <Link to="/contact">
                {cta.buttonText}
                <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Services;