import { Link } from "react-router-dom";
import { Mail, Phone, MapPin } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-card border-t border-border mt-7">
      <div className="container mx-auto px-4 lg:px-8 py-5">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Company Info */}
          <div className="md:col-span-2">
            <div className="flex items-center space-x-2 mb-2">
              <img 
                src="/lovable-uploads/2c794bc3-b6ce-4d79-ba05-f1033e8d500c.png" 
                alt="SynapsLogic Logo" 
                className="w-8 h-8"
              />
              <span className="font-bold text-lg leading-none noir-gradient-text">SynapsLogic</span>
            </div>
            <p className="text-muted-foreground mb-2 max-w-md text-sm">
              Professional tech solutions including Web Development, App Development & AI Services. 
              Creating innovative digital experiences since July 2025.
            </p>
            <div className="flex items-center space-x-2 text-xs text-muted-foreground">
              <MapPin className="h-3 w-3" />
              <span>Coimbatore, Tamil Nadu, India</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-foreground mb-2 text-sm">Quick Links</h3>
            <ul className="space-y-1">
              <li>
                <Link to="/" className="text-muted-foreground hover:text-primary transition-colors text-sm">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/services" className="text-muted-foreground hover:text-primary transition-colors text-sm">
                  Services
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-muted-foreground hover:text-primary transition-colors text-sm">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="font-semibold text-foreground mb-2 text-sm">Contact</h3>
            <ul className="space-y-1">
              <li className="flex items-center space-x-2 text-xs text-muted-foreground">
                <Mail className="h-3 w-3" />
                <a href="mailto:synapslogic49@gmail.com" className="hover:text-primary transition-colors">
                  synapslogic49@gmail.com
                </a>
              </li>
              <li className="flex items-center space-x-2 text-xs text-muted-foreground">
                <Phone className="h-3 w-3" />
                <a href="tel:+917810085629" className="hover:text-primary transition-colors">
                  +91 7810085629
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-border pt-3 mt-3 text-center">
          <p className="text-xs text-muted-foreground">
            © 2025 SynapsLogic. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;