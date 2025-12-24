import { Car, Facebook, Twitter, Instagram, Linkedin, Mail, Phone, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer = () => {
    return (
        <footer className="bg-background border-t border-white/10 pt-16 pb-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
                    {/* Brand Info */}
                    <div className="space-y-4">
                        <Link to="/" className="flex items-center gap-2">
                            <div className="bg-primary/20 p-2 rounded-lg overflow-hidden flex items-center justify-center">
                                <img src="/logo.png" alt="MT GARAGE Logo" className="w-8 h-8 object-contain scale-150" />
                            </div>
                            <span className="text-xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                                MT GARAGE
                            </span>
                        </Link>
                        <p className="text-muted-foreground text-sm leading-relaxed">
                            Driving excellence in automotive care. We combine advanced technology with expert craftsmanship to deliver superior service for your vehicle.
                        </p>
                        <div className="flex items-center gap-4">
                            <a href="#" className="text-muted-foreground hover:text-primary transition-colors"><Facebook className="w-5 h-5" /></a>
                            <a href="#" className="text-muted-foreground hover:text-primary transition-colors"><Twitter className="w-5 h-5" /></a>
                            <a href="#" className="text-muted-foreground hover:text-primary transition-colors"><Instagram className="w-5 h-5" /></a>
                            <a href="#" className="text-muted-foreground hover:text-primary transition-colors"><Linkedin className="w-5 h-5" /></a>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h3 className="text-white font-semibold mb-6">Quick Links</h3>
                        <ul className="space-y-3">
                            <li><Link to="/" className="text-muted-foreground hover:text-primary transition-colors text-sm">Home</Link></li>
                            <li><Link to="/about" className="text-muted-foreground hover:text-primary transition-colors text-sm">About Us</Link></li>
                            <li><Link to="/services" className="text-muted-foreground hover:text-primary transition-colors text-sm">Our Services</Link></li>
                            <li><Link to="/contact" className="text-muted-foreground hover:text-primary transition-colors text-sm">Contact</Link></li>
                            <li><Link to="/track" className="text-muted-foreground hover:text-primary transition-colors text-sm">Track Order</Link></li>
                        </ul>
                    </div>

                    {/* Services */}
                    <div>
                        <h3 className="text-white font-semibold mb-6">Our Services</h3>
                        <ul className="space-y-3">
                            <li className="text-muted-foreground text-sm">Engine Diagnostics</li>
                            <li className="text-muted-foreground text-sm">Brake Repair</li>
                            <li className="text-muted-foreground text-sm">Transmission Service</li>
                            <li className="text-muted-foreground text-sm">Tire Rotation & Balance</li>
                            <li className="text-muted-foreground text-sm">Oil Change Specials</li>
                        </ul>
                    </div>

                    {/* Contact Info */}
                    <div>
                        <h3 className="text-white font-semibold mb-6">Contact Us</h3>
                        <ul className="space-y-4">
                            <li className="flex items-start gap-3 text-sm text-muted-foreground">
                                <MapPin className="w-5 h-5 text-primary shrink-0" />
                                <span>Bole Road, Addis Ababa<br />Ethiopia</span>
                            </li>
                            <li className="flex items-center gap-3 text-sm text-muted-foreground">
                                <Phone className="w-5 h-5 text-primary shrink-0" />
                                <span>+251 91 100 0000</span>
                            </li>
                            <li className="flex items-center gap-3 text-sm text-muted-foreground">
                                <Mail className="w-5 h-5 text-primary shrink-0" />
                                <span>support@editegna.com</span>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
                    <p className="text-xs text-muted-foreground">
                        &copy; {new Date().getFullYear()} MT GARAGE. All rights reserved.
                    </p>
                    <div className="flex items-center gap-6">
                        <a href="#" className="text-xs text-muted-foreground hover:text-white transition-colors">Privacy Policy</a>
                        <a href="#" className="text-xs text-muted-foreground hover:text-white transition-colors">Terms of Service</a>
                        <a href="#" className="text-xs text-muted-foreground hover:text-white transition-colors">Cookie Policy</a>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
