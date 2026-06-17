import { Link } from 'react-router-dom';
import { ArrowRight, Star, Shield, Clock, Award, Wrench, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import InfiniteScrollLoop from '../components/InfiniteScrollLoop';

const heroImages = [
    "https://images.unsplash.com/photo-1530046339160-ce3e530c7d2f?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80",
    "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?ixlib=rb-4.0.3&auto=format&fit=crop&w=2072&q=80", // Mechanic working
    "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?ixlib=rb-4.0.3&auto=format&fit=crop&w=1983&q=80", // Modern Car
    "https://images.unsplash.com/photo-1625047509168-a7026f36de04?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80"  // Workshop detail
];

const Home = () => {
    const [currentImage, setCurrentImage] = useState(0);

    const [reviews, setReviews] = useState([]);
    const [stats, setStats] = useState({ totalReviews: 0, recentReviewers: [] });

    useEffect(() => {
        // Fetch Top Reviews and Stats
        const fetchData = async () => {
            try {
                const [reviewsRes, statsRes] = await Promise.all([
                    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/reviews/top`),
                    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/reviews/stats`)
                ]);

                const reviewsData = await reviewsRes.json();
                if (Array.isArray(reviewsData) && reviewsData.length > 0) {
                    setReviews(reviewsData as any);
                } else {
                    // Fallback mock data
                    setReviews([
                        {
                            displayName: "Michael Chen",
                            carModel: "Tesla Model S Owner",
                            comment: "The transparency is unmatched. Being able to track my repair status online changed everything for me. Amazing service.",
                            rating: 5
                        },
                        {
                            displayName: "Sarah Johnson",
                            carModel: "BMW X5 Owner",
                            comment: "MT GARAGE saved me thousands compared to the dealership. The team is honest, professional, and incredibly skilled.",
                            rating: 5
                        }
                    ] as any);
                }

                if (statsRes.ok) {
                    const statsData = await statsRes.json();
                    setStats(statsData);
                }
            } catch (err) {
                console.error(err);
            }
        };

        fetchData();

        const timer = setInterval(() => {
            setCurrentImage((prev) => (prev + 1) % heroImages.length);
        }, 5000);
        return () => clearInterval(timer);
    }, []);

    return (
        <div className="space-y-24 pb-16">
            {/* Hero Section */}
            <section className="relative min-h-[90vh] flex items-center overflow-hidden">
                {/* Background Carousel */}
                <AnimatePresence mode="popLayout">
                    <motion.div
                        key={currentImage}
                        initial={{ opacity: 0, scale: 1.1 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 1.5 }}
                        className="absolute inset-0 z-0"
                    >
                        {/* Radial Gradient Mask for "Fade" effect at edges */}
                        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/60 to-background/20 z-10" />
                        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent z-10" />

                        <img
                            src={heroImages[currentImage]}
                            alt="Luxury Garage"
                            className="w-full h-full object-cover opacity-60"
                        />
                    </motion.div>
                </AnimatePresence>

                <div className="relative z-10 max-w-4xl px-6">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.5 }}
                    >
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/20 text-primary text-sm font-bold mb-8 border border-primary/20 backdrop-blur-md">
                            <Star className="w-4 h-4 fill-primary" />
                            <span>Premium Automotive Care</span>
                        </div>
                        <h1 className="text-6xl md:text-8xl font-bold text-white mb-8 leading-tight tracking-tight">
                            Elevate Your <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent relative">
                                Driving Experience
                                <svg className="absolute w-full h-3 -bottom-2 left-0 text-primary opacity-50" viewBox="0 0 200 9" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M2.00025 6.99997C29.6232 3.65757 114.346 -1.89069 198 2.50002" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>
                            </span>
                        </h1>
                        <p className="text-xl text-muted-foreground mb-10 leading-relaxed max-w-xl">
                            Experience the pinnacle of automotive maintenance. We combine cutting-edge diagnostics with master craftsmanship to keep your vehicle performing at its best.
                        </p>
                        <div className="flex flex-wrap gap-4">
                            <Link
                                to="/contact"
                                className="bg-primary hover:bg-primary/90 text-white px-8 py-4 rounded-xl font-bold text-lg transition-all shadow-lg shadow-primary/25 flex items-center gap-2 group"
                            >
                                Book Service <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                            </Link>
                            <Link
                                to="/about"
                                className="bg-white/5 hover:bg-white/10 text-white border border-white/10 px-8 py-4 rounded-xl font-bold text-lg transition-all backdrop-blur-sm"
                            >
                                Learn More
                            </Link>
                        </div>
                    </motion.div>
                </div>

                {/* Carousel Indicators */}
                <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-20 flex gap-3">
                    {heroImages.map((_, idx) => (
                        <button
                            key={idx}
                            onClick={() => setCurrentImage(idx)}
                            className={`w-3 h-3 rounded-full transition-all ${idx === currentImage ? 'bg-primary w-8' : 'bg-white/20 hover:bg-white/40'}`}
                        />
                    ))}
                </div>
            </section>

            {/* Trusted Brands Scroll */}
            <section className="py-12 border-y border-white/5 bg-white/5">
                <h3 className="text-center text-muted-foreground text-sm font-medium uppercase tracking-widest mb-8">Trusted by Top Manufacturers</h3>
                <InfiniteScrollLoop speed={40}>
                    {[
                        "https://cdn.simpleicons.org/bmw/white",
                        "https://cdn.simpleicons.org/tesla/white",
                        "https://cdn.simpleicons.org/mercedes/white",
                        "https://cdn.simpleicons.org/audi/white",
                        "https://cdn.simpleicons.org/porsche/white",
                        "https://cdn.simpleicons.org/volkswagen/white",
                        "https://cdn.simpleicons.org/ford/white",
                        "https://cdn.simpleicons.org/toyota/white"
                    ].map((logo, idx) => (
                        <div key={idx} className="w-24 h-24 mx-8 flex items-center justify-center opacity-40 hover:opacity-100 transition-all duration-300">
                            <img src={logo} alt="Brand" className="w-full h-full object-contain" />
                        </div>
                    ))}
                </InfiniteScrollLoop>
            </section>

            {/* Features / History of Innovation */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-16">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                    >
                        <h2 className="text-3xl md:text-5xl font-bold text-white mb-4">Why Choose MT GARAGE?</h2>
                        <p className="text-muted-foreground max-w-2xl mx-auto">
                            We are not just a garage; we are a technology-driven automotive care center dedicated to precision and transparency.
                        </p>
                    </motion.div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {[
                        {
                            icon: Shield,
                            title: "Certified Excellence",
                            desc: "Our mechanics are ASE certified masters, ensuring your vehicle receives the highest standard of care available."
                        },
                        {
                            icon: Clock,
                            title: "Efficient Turnaround",
                            desc: "We respect your time. Our streamlined workflow and advanced scheduling ensure you get back on the road faster."
                        },
                        {
                            icon: Award,
                            title: "Warranty Protected",
                            desc: "Drive with confidence. All our repairs are backed by a comprehensive 24-month/24,000-mile warranty."
                        }
                    ].map((feature, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: idx * 0.2 }}
                            className="glass p-8 rounded-2xl border border-white/10 hover:border-primary/50 transition-colors group"
                        >
                            <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                                <feature.icon className="w-7 h-7 text-primary" />
                            </div>
                            <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
                            <p className="text-muted-foreground leading-relaxed">
                                {feature.desc}
                            </p>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* Our Expertise / Content Section */}
            <section className="py-20 overflow-hidden max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid lg:grid-cols-2 gap-16 items-center mb-24">
                    <motion.div
                        initial={{ opacity: 0, x: -50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        className="relative"
                    >
                        <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-transparent rounded-3xl transform -rotate-3" />
                        <img
                            src="https://images.unsplash.com/photo-1487754180451-c456f719a1fc?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                            alt="Advanced Diagnostics"
                            className="relative rounded-3xl shadow-2xl border border-white/5 transform rotate-3 hover:rotate-0 transition-transform duration-500"
                        />
                    </motion.div>
                    <motion.div
                        initial={{ opacity: 0, x: 50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                    >
                        <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">Advanced Diagnostics & Repair</h2>
                        <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
                            Modern vehicles are computers on wheels. We utilize factory-grade diagnostic tools to pinpoint issues with laser precision. From simple check engine lights to complex electrical demons, we solve what others can't.
                        </p>
                        <ul className="space-y-4">
                            {[
                                "Factory-grade ODBII Scanning",
                                "Electrical System Analysis",
                                "Hybrid & EV Specialization",
                                "ADAS Calibration"
                            ].map((item, i) => (
                                <li key={i} className="flex items-center gap-3 text-white">
                                    <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                                        <CheckCircle2 className="w-4 h-4" />
                                    </div>
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </motion.div>
                </div>

                <div className="grid lg:grid-cols-2 gap-16 items-center">
                    <motion.div
                        initial={{ opacity: 0, x: -50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        className="order-2 lg:order-1"
                    >
                        <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">Performance & Customization</h2>
                        <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
                            Your car deserves to be unique. Whether it's a suspension upgrade, custom exhaust, or a full performance tune, our experts help you unlock your vehicle's true potential.
                        </p>
                        <Link to="/contact" className="text-primary font-bold hover:underline flex items-center gap-2">
                            Discuss Your Build <ArrowRight className="w-4 h-4" />
                        </Link>
                    </motion.div>
                    <motion.div
                        initial={{ opacity: 0, x: 50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        className="relative order-1 lg:order-2"
                    >
                        <div className="absolute inset-0 bg-gradient-to-tl from-accent/20 to-transparent rounded-3xl transform rotate-3" />
                        <img
                            src="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                            alt="Performance Tuning"
                            className="relative rounded-3xl shadow-2xl border border-white/5 transform -rotate-3 hover:rotate-0 transition-transform duration-500"
                        />
                    </motion.div>
                </div>
            </section>

            {/* Testimonials Carousel */}
            <section className="bg-white/5 py-24 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10" />

                <div className="max-w-7xl mx-auto relative z-10">
                    <div className="flex flex-col md:flex-row items-end justify-between mb-12 gap-6">
                        <div>
                            <h2 className="text-4xl font-bold text-white mb-2">Client Stories</h2>
                            <p className="text-muted-foreground">Don't just take our word for it.</p>
                        </div>
                        <div className="flex gap-2">
                            <div className="flex -space-x-4">
                                {(stats.recentReviewers && stats.recentReviewers.length > 0) ? (
                                    stats.recentReviewers.map((name: string, i: number) => (
                                        <div key={i} className="w-12 h-12 rounded-full border-2 border-background bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center text-white font-bold text-sm">
                                            {name[0]}
                                        </div>
                                    ))
                                ) : (
                                    // Fallback if no recent reviewers (e.g. fresh db)
                                    [1, 2, 3, 4].map(i => (
                                        <img key={i} className="w-12 h-12 rounded-full border-2 border-background" src={`https://i.pravatar.cc/100?img=${i + 10}`} alt="User" />
                                    ))
                                )}
                            </div>
                            <div className="flex flex-col justify-center ml-4">
                                <div className="flex text-yellow-500"><Star className="w-4 h-4 fill-current" /><Star className="w-4 h-4 fill-current" /><Star className="w-4 h-4 fill-current" /><Star className="w-4 h-4 fill-current" /><Star className="w-4 h-4 fill-current" /></div>
                                <div className="text-sm text-white font-bold">{stats.totalReviews > 0 ? stats.totalReviews : 0}+ Reviews</div>
                            </div>
                        </div>
                    </div>

                    <div className="mb-16">
                        {/* We need to define the reviews in component state */}
                        <InfiniteScrollLoop speed={60} pauseOnHover={true}>
                            {reviews.length > 0 ? reviews.map((review: any, idx: number) => (
                                <div key={idx} className="bg-background/80 backdrop-blur-md p-8 rounded-2xl border border-white/10 w-[400px] flex-shrink-0">
                                    <div className="flex text-yellow-500 mb-4">
                                        {[...Array(review.rating)].map((_, i) => <Star key={i} className="w-4 h-4 fill-current" />)}
                                    </div>
                                    <p className="text-white mb-6 italic leading-relaxed">"{review.comment}"</p>
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center text-white font-bold">
                                            {review.displayName ? review.displayName[0] : 'C'}
                                        </div>
                                        <div>
                                            <div className="text-white font-semibold text-sm">{review.displayName}</div>
                                            <div className="text-xs text-muted-foreground">{review.carModel}</div>
                                        </div>
                                    </div>
                                </div>
                            )) : (
                                <div className="text-center text-muted-foreground w-full">Loading reviews or be the first to review!</div>
                            )}
                        </InfiniteScrollLoop>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="text-center py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="glass p-12 rounded-3xl border border-primary/20 relative overflow-hidden max-w-5xl mx-auto">
                    <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-primary/10 to-transparent pointer-events-none" />

                    <div className="relative z-10">
                        <h2 className="text-4xl font-bold text-white mb-6">Ready to Experience the Difference?</h2>
                        <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
                            Join thousands of satisfied customers who trust MT GARAGE for their automotive needs. Schedule your appointment today.
                        </p>
                        <Link
                            to="/dashboard"
                            className="inline-flex items-center gap-2 bg-white text-background hover:bg-gray-100 px-8 py-4 rounded-xl font-bold text-lg transition-all"
                        >
                            Get Started Now <Wrench className="w-5 h-5" />
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;
