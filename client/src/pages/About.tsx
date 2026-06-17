import { Award, Shield, CheckCircle2, Wrench } from 'lucide-react';
import { motion } from 'framer-motion';

const About = () => {
    return (
        <div className="space-y-24 pb-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Hero Section */}
            <section className="text-center max-w-4xl mx-auto pt-12">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                >
                    <h1 className="text-5xl md:text-7xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent mb-6">
                        More Than Just a Garage
                    </h1>
                    <p className="text-xl text-muted-foreground leading-relaxed">
                        We are an elite team of automotive engineers and enthusiasts dedicated to pushing the boundaries of vehicle performance and care.
                    </p>
                </motion.div>
            </section>

            {/* The Journey Section */}
            <section className="space-y-32">
                <div className="text-center mb-16">
                    <h2 className="text-4xl font-bold text-white mb-4">Our Journey</h2>
                    <div className="w-24 h-1 bg-primary mx-auto rounded-full" />
                </div>

                {/* 2010: The Beginning */}
                <div className="grid md:grid-cols-2 gap-12 items-center">
                    <motion.div
                        initial={{ opacity: 0, x: -50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                    >
                        <div className="relative group">
                            <div className="absolute -inset-4 bg-gradient-to-r from-primary/20 to-transparent rounded-xl opacity-0 group-hover:opacity-100 transition-opacity blur-lg" />
                            <img
                                src="https://images.unsplash.com/photo-1487754180451-c456f719a1fc?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                                alt="Classic Garage"
                                className="relative rounded-2xl shadow-2xl border border-white/10 grayscale group-hover:grayscale-0 transition-all duration-500"
                            />
                            <div className="absolute bottom-4 left-4 bg-black/80 px-4 py-2 rounded-lg border border-white/10">
                                <span className="text-primary font-bold">Est. 2010</span>
                            </div>
                        </div>
                    </motion.div>
                    <motion.div
                        initial={{ opacity: 0, x: 50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                    >
                        <h3 className="text-3xl font-bold text-white mb-6">Humble Beginnings</h3>
                        <p className="text-lg text-muted-foreground leading-relaxed mb-6">
                            MT GARAGE started with a single lift, a borrowed set of tools, and a simple promise: <span className="text-white font-medium">honesty above all else</span>.
                            In an industry clouded by up-selling and confusion, we wanted to be the clear alternative. We didn't just fix engines; we built trust, one customer at a time.
                        </p>
                    </motion.div>
                </div>

                {/* The Evolution */}
                <div className="grid md:grid-cols-2 gap-12 items-center">
                    <motion.div
                        initial={{ opacity: 0, x: -50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                        className="md:order-2"
                    >
                        <div className="relative group">
                            <div className="absolute -inset-4 bg-gradient-to-l from-accent/20 to-transparent rounded-xl opacity-0 group-hover:opacity-100 transition-opacity blur-lg" />
                            <img
                                src="https://images.unsplash.com/photo-1551522435-a13afa10f103?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                                alt="Modern Diagnostics"
                                className="relative rounded-2xl shadow-2xl border border-white/10 grayscale group-hover:grayscale-0 transition-all duration-500"
                            />
                        </div>
                    </motion.div>
                    <motion.div
                        initial={{ opacity: 0, x: 50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        className="md:order-1"
                    >
                        <h3 className="text-3xl font-bold text-white mb-6">A Tech-Driven Evolution</h3>
                        <p className="text-lg text-muted-foreground leading-relaxed mb-6">
                            As cars became computers on wheels, we adapted. We invested heavily in factory-grade diagnostic equipment and specialized training.
                            We moved from "guessing and checking" to laser-precise problem solving, reducing repair times and saving our clients thousands in unnecessary parts.
                        </p>
                    </motion.div>
                </div>

                {/* The Future */}
                <div className="grid md:grid-cols-2 gap-12 items-center">
                    <motion.div
                        initial={{ opacity: 0, x: -50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                    >
                        <div className="relative group">
                            <div className="absolute -inset-4 bg-gradient-to-t from-purple-500/20 to-transparent rounded-xl opacity-0 group-hover:opacity-100 transition-opacity blur-lg" />
                            <img
                                src="https://images.unsplash.com/photo-1593941707882-a5bba14938c7?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                                alt="Future Technology"
                                className="relative rounded-2xl shadow-2xl border border-white/10 grayscale group-hover:grayscale-0 transition-all duration-500"
                            />
                        </div>
                    </motion.div>
                    <motion.div
                        initial={{ opacity: 0, x: 50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                    >
                        <h3 className="text-3xl font-bold text-white mb-6">Driving the Future</h3>
                        <p className="text-lg text-muted-foreground leading-relaxed mb-6">
                            Today, MT GARAGE is more than a repair shop—it's a comprehensive auto care center ready for the electric revolution.
                            With certified EV technicians and sustainable practices, we are committed to keeping you on the road for the next decade and beyond.
                        </p>
                    </motion.div>
                </div>
            </section>

            {/* Certifications & Awards */}
            <section>
                <div className="text-center mb-16">
                    <h2 className="text-3xl font-bold text-white mb-4">Certified Excellence</h2>
                    <p className="text-muted-foreground">Recognized by the industry's leading organizations.</p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                    {[
                        { title: "ASE Master Certified", icon: Award, color: "text-blue-400", bg: "bg-blue-500/10" },
                        { title: "Bosch Authorized", icon: Shield, color: "text-red-400", bg: "bg-red-500/10" },
                        { title: "Tesla Approved", icon: CheckCircle2, color: "text-green-400", bg: "bg-green-500/10" },
                        { title: "Top Shop 2024", icon: Wrench, color: "text-yellow-400", bg: "bg-yellow-500/10" }
                    ].map((cert, idx) => (
                        <motion.div
                            key={idx}
                            whileHover={{ y: -5 }}
                            className="glass p-8 rounded-2xl flex flex-col items-center justify-center text-center border border-white/5 hover:border-white/10 transition-colors"
                        >
                            <div className={`w-16 h-16 ${cert.bg} rounded-full flex items-center justify-center mb-4`}>
                                <cert.icon className={`w-8 h-8 ${cert.color}`} />
                            </div>
                            <h3 className="text-white font-semibold">{cert.title}</h3>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* Stats / Facts */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="glass p-10 rounded-3xl text-center border-t-4 border-t-primary">
                    <div className="text-5xl font-bold text-white mb-2">15+</div>
                    <div className="text-muted-foreground uppercase tracking-wider text-sm">Years Experience</div>
                </div>
                <div className="glass p-10 rounded-3xl text-center border-t-4 border-t-accent">
                    <div className="text-5xl font-bold text-white mb-2">10k+</div>
                    <div className="text-muted-foreground uppercase tracking-wider text-sm">Vehicles Serviced</div>
                </div>
                <div className="glass p-10 rounded-3xl text-center border-t-4 border-t-purple-500">
                    <div className="text-5xl font-bold text-white mb-2">100%</div>
                    <div className="text-muted-foreground uppercase tracking-wider text-sm">Satisfaction Guarantee</div>
                </div>
            </section>
        </div>
    );
};

export default About;
