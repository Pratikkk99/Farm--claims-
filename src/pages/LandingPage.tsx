import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Shield, Sprout, CloudRain, CheckCircle, ArrowRight, TrendingUp, Zap } from 'lucide-react';

const LandingPage = () => {
    return (
        <div className="min-h-screen bg-background flex flex-col">
            {/* Hero Section */}
            <section className="relative pt-20 pb-32 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 dark:from-green-950 dark:via-emerald-950 dark:to-teal-950 -z-10" />

                {/* Animated Blobs */}
                <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-green-300/30 rounded-full blur-3xl animate-blob" />
                <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-96 h-96 bg-emerald-300/30 rounded-full blur-3xl animate-blob animation-delay-2000" />

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
                    <div className="text-center max-w-3xl mx-auto space-y-8">
                        <div className="inline-flex items-center px-4 py-2 rounded-full bg-green-100 text-green-800 text-sm font-medium mb-4 animate-in fade-in slide-in-from-bottom-4 duration-1000">
                            <Shield className="w-4 h-4 mr-2" />
                            Trusted by 50,000+ Farmers
                        </div>

                        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-foreground animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-200">
                            Protect Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-emerald-600">Harvest</span>,<br />
                            Secure Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-600">Future</span>
                        </h1>

                        <p className="text-xl text-muted-foreground leading-relaxed animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-300">
                            The most advanced AI-powered crop insurance platform.
                            Instant claims, fair payouts, and complete peace of mind for every farmer.
                        </p>

                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-400">
                            <Link to="/register">
                                <Button size="lg" className="h-14 px-8 text-lg rounded-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 shadow-lg hover:shadow-xl transition-all hover:scale-105">
                                    Get Insured Now <ArrowRight className="ml-2 h-5 w-5" />
                                </Button>
                            </Link>
                            <Link to="/login">
                                <Button variant="outline" size="lg" className="h-14 px-8 text-lg rounded-full border-2 hover:bg-muted/50 transition-all hover:scale-105">
                                    Farmer Login
                                </Button>
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Grid */}
            <section className="py-24 bg-white dark:bg-gray-900">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-bold mb-4">Why Choose CropGuard?</h2>
                        <p className="text-muted-foreground max-w-2xl mx-auto">
                            We combine cutting-edge technology with deep agricultural understanding to serve you better.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {[
                            {
                                icon: <Zap className="h-8 w-8 text-yellow-500" />,
                                title: "Instant AI Claims",
                                desc: "Upload a photo and let our AI assess damage instantly. No more waiting for weeks."
                            },
                            {
                                icon: <TrendingUp className="h-8 w-8 text-green-500" />,
                                title: "Fair Payouts",
                                desc: "Transparent calculation based on satellite data and market rates. Get what you deserve."
                            },
                            {
                                icon: <CloudRain className="h-8 w-8 text-blue-500" />,
                                title: "Weather Alerts",
                                desc: "Get advance warnings for storms and floods to protect your crops before disaster strikes."
                            }
                        ].map((feature, i) => (
                            <div key={i} className="p-8 rounded-2xl bg-gray-50 dark:bg-gray-800 hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors duration-300 group cursor-pointer border border-transparent hover:border-green-200">
                                <div className="mb-6 p-4 rounded-xl bg-white dark:bg-gray-700 shadow-sm w-fit group-hover:scale-110 transition-transform duration-300">
                                    {feature.icon}
                                </div>
                                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                                <p className="text-muted-foreground leading-relaxed">
                                    {feature.desc}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* How It Works */}
            <section className="py-24 bg-gradient-to-b from-green-50 to-white dark:from-green-950/30 dark:to-gray-900">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col lg:flex-row items-center gap-16">
                        <div className="lg:w-1/2 space-y-8">
                            <h2 className="text-4xl font-bold">Simple Process,<br />Fast Results</h2>
                            <div className="space-y-6">
                                {[
                                    "Register your farm and crops details",
                                    "Upload photos when damage occurs",
                                    "Get approved and receive payment directly"
                                ].map((step, i) => (
                                    <div key={i} className="flex items-center gap-4 p-4 rounded-xl bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm border border-green-100 dark:border-green-900">
                                        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-green-600 text-white flex items-center justify-center font-bold">
                                            {i + 1}
                                        </div>
                                        <p className="text-lg font-medium">{step}</p>
                                    </div>
                                ))}
                            </div>
                            <Button size="lg" className="mt-8 bg-green-600 hover:bg-green-700">
                                Start Your Journey
                            </Button>
                        </div>
                        <div className="lg:w-1/2">
                            <div className="relative">
                                <div className="absolute inset-0 bg-gradient-to-r from-green-400 to-emerald-400 rounded-3xl transform rotate-6 opacity-20 blur-xl"></div>
                                <div className="relative bg-white dark:bg-gray-800 rounded-3xl shadow-2xl p-8 border border-gray-100 dark:border-gray-700">
                                    <div className="flex items-center gap-4 mb-6">
                                        <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                                            <Sprout className="h-6 w-6 text-green-600" />
                                        </div>
                                        <div>
                                            <h4 className="font-bold">Claim Status</h4>
                                            <p className="text-sm text-green-600">Just now</p>
                                        </div>
                                    </div>
                                    <div className="space-y-4">
                                        <div className="h-2 bg-gray-100 rounded-full w-3/4"></div>
                                        <div className="h-2 bg-gray-100 rounded-full w-1/2"></div>
                                        <div className="p-4 bg-green-50 rounded-xl border border-green-100 mt-6">
                                            <div className="flex items-center gap-2 text-green-700 font-medium">
                                                <CheckCircle className="h-5 w-5" />
                                                Claim Approved: ₹45,000
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-gray-900 text-white py-12 mt-auto">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                        <div className="col-span-1 md:col-span-2">
                            <div className="flex items-center gap-2 mb-4">
                                <Sprout className="h-8 w-8 text-green-400" />
                                <span className="text-2xl font-bold">CropGuard</span>
                            </div>
                            <p className="text-gray-400 max-w-sm">
                                Empowering farmers with technology-driven insurance solutions for a secure tomorrow.
                            </p>
                        </div>
                        <div>
                            <h4 className="font-bold mb-4">Quick Links</h4>
                            <ul className="space-y-2 text-gray-400">
                                <li><Link to="/login" className="hover:text-green-400">Login</Link></li>
                                <li><Link to="/register" className="hover:text-green-400">Register</Link></li>
                                <li><Link to="#" className="hover:text-green-400">About Us</Link></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-bold mb-4">Contact</h4>
                            <ul className="space-y-2 text-gray-400">
                                <li>1800-FARM-HELP</li>
                                <li>support@cropguard.com</li>
                            </ul>
                        </div>
                    </div>
                    <div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-500">
                        © 2024 CropGuard Insurance. All rights reserved.
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;
