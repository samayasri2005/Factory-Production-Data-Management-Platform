import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Factory,
  Gauge,
  Calculator,
  TrendingUp,
  FileText,
  Users,
  BarChart3,
  Zap,
  Target,
  Clock,
  ChevronRight,
  Sparkles,
  Activity,
  LogIn,
  UserPlus,
  Shield,
  Layers,
  Database,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

export const LandingPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { signIn, signUp } = useAuth();

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await signIn(email, password);

    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Signed in successfully!");
    }

    setLoading(false);
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await signUp(email, password);

    if (error) {
      toast.error(error.message);
    } else {
      toast.success(
        "Account created successfully! Please check your email to verify your account.",
      );
    }

    setLoading(false);
  };

  const features = [
    {
      icon: Sparkles,
      title: "Smart Auto-Fill",
      description:
        "Intelligent form completion with previous day's closing balance auto-filling today's opening balance",
    },
    {
      icon: Calculator,
      title: "Real-time Calculations",
      description:
        "Automatic calculation of complex formulas including fermenter results, position levels, and material balance",
    },
    {
      icon: Gauge,
      title: "Live Monitoring",
      description:
        "Track tank levels, production metrics, and operational parameters in real-time",
    },
    {
      icon: Target,
      title: "Precision Tracking",
      description:
        "Accurate monitoring of molasses, wash feed, lagoon levels, and power consumption",
    },
    {
      icon: Activity,
      title: "Historical Analysis",
      description:
        "Comprehensive data analysis with trend visualization and performance insights",
    },
    {
      icon: Zap,
      title: "Instant PDF Export",
      description:
        "Generate professional production reports with multiple layout options instantly",
    },
  ];

  const stats = [
    { label: "Data Points Tracked", value: "50+", icon: Gauge },
    { label: "Automatic Calculations", value: "15+", icon: Calculator },
    { label: "Report Formats", value: "2", icon: FileText },
    { label: "Operational Sections", value: "12", icon: Factory },
  ];

  const benefits = [
    {
      icon: Database,
      title: "Centralized Data Management",
      description:
        "All production data in one secure, organized system with automated backups and real-time synchronization",
    },
    {
      icon: Shield,
      title: "Secure & Reliable",
      description:
        "Enterprise-grade security with user authentication, data encryption, and role-based access control",
    },
    {
      icon: Layers,
      title: "Comprehensive Coverage",
      description:
        "Track everything from position levels to material balance, power consumption to quality control",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white">
        <div className="container mx-auto px-6 py-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="flex items-center mb-6">
                <div className="p-4 bg-white/20 rounded-2xl backdrop-blur-sm mr-4">
                  <Factory className="h-12 w-12" />
                </div>
                <div>
                  <h1 className="text-4xl lg:text-5xl font-bold mb-2">
                    Production Pulse Reports
                  </h1>
                  <p className="text-xl text-blue-100">
                    Smart Industrial Data Management
                  </p>
                </div>
              </div>
              <p className="text-lg text-blue-100 mb-8 leading-relaxed">
                Comprehensive production data management system for real-time
                monitoring, intelligent calculations, and automated reporting of
                industrial operations.
              </p>
              <div className="grid grid-cols-2 gap-4 mb-8">
                {stats.map((stat, index) => (
                  <div
                    key={index}
                    className="text-center p-4 bg-white/10 rounded-lg backdrop-blur-sm"
                  >
                    <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-2">
                      <stat.icon className="h-4 w-4 text-white" />
                    </div>
                    <div className="text-2xl font-bold text-white">
                      {stat.value}
                    </div>
                    <div className="text-xs text-blue-100">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Login Form */}
            <div className="lg:max-w-md mx-auto w-full">
              <Card className="bg-white/95 backdrop-blur-sm border-0 shadow-2xl">
                <CardHeader className="text-center">
                  <CardTitle className="text-2xl font-bold text-gray-900">
                    Get Started
                  </CardTitle>
                  <p className="text-gray-600">
                    Sign in to access your production dashboard
                  </p>
                </CardHeader>
                <CardContent>
                  <Tabs defaultValue="signin" className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="signin">Sign In</TabsTrigger>
                      <TabsTrigger value="signup">Sign Up</TabsTrigger>
                    </TabsList>

                    <TabsContent value="signin">
                      <form onSubmit={handleSignIn} className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="signin-email">Email</Label>
                          <Input
                            id="signin-email"
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            className="h-12"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="signin-password">Password</Label>
                          <Input
                            id="signin-password"
                            type="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            className="h-12"
                          />
                        </div>
                        <Button
                          type="submit"
                          className="w-full h-12 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                          disabled={loading}
                        >
                          <LogIn className="w-4 h-4 mr-2" />
                          {loading ? "Signing in..." : "Sign In"}
                        </Button>
                      </form>
                    </TabsContent>

                    <TabsContent value="signup">
                      <form onSubmit={handleSignUp} className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="signup-email">Email</Label>
                          <Input
                            id="signup-email"
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            className="h-12"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="signup-password">Password</Label>
                          <Input
                            id="signup-password"
                            type="password"
                            placeholder="Choose a password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            className="h-12"
                          />
                        </div>
                        <Button
                          type="submit"
                          className="w-full h-12 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700"
                          disabled={loading}
                        >
                          <UserPlus className="w-4 h-4 mr-2" />
                          {loading ? "Creating account..." : "Create Account"}
                        </Button>
                      </form>
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-16">
        {/* Benefits Section */}
        <section className="mb-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Why Choose Production Pulse?
            </h2>
            <p className="text-lg text-gray-600">
              Streamline your industrial operations with intelligent automation
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {benefits.map((benefit, index) => (
              <Card
                key={index}
                className="p-6 bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-shadow text-center"
              >
                <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <benefit.icon className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">
                  {benefit.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {benefit.description}
                </p>
              </Card>
            ))}
          </div>
        </section>

        {/* Features Section */}
        <section className="mb-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Powerful Features
            </h2>
            <p className="text-lg text-gray-600">
              Advanced capabilities for production management
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card
                key={index}
                className="p-6 bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-shadow"
              >
                <div className="w-12 h-12 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center mb-4">
                  <feature.icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </Card>
            ))}
          </div>
        </section>

        {/* Data Categories */}
        <section className="mb-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Comprehensive Data Tracking
            </h2>
            <p className="text-lg text-gray-600">
              Monitor every aspect of your production operations
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                title: "Position Levels",
                items: [
                  "F1-F6 Fermenters",
                  "PF1-PF3 Pre-fermenters",
                  "WHT Levels",
                  "Automated Calculations",
                ],
                color: "from-blue-600 to-cyan-600",
                bgColor: "from-blue-50 to-cyan-50",
              },
              {
                title: "Production Data",
                items: [
                  "ENA Production",
                  "Ethanol Types",
                  "Molasses Processing",
                  "Yield Calculations",
                ],
                color: "from-emerald-600 to-teal-600",
                bgColor: "from-emerald-50 to-teal-50",
              },
              {
                title: "Tank Monitoring",
                items: [
                  "Molasses Tanks",
                  "Water Treatment",
                  "Lagoon Levels",
                  "Storage Tracking",
                ],
                color: "from-purple-600 to-violet-600",
                bgColor: "from-purple-50 to-violet-50",
              },
              {
                title: "Power & Utilities",
                items: [
                  "Power Generation",
                  "Steam Production",
                  "Boiler Operations",
                  "Consumption Tracking",
                ],
                color: "from-amber-600 to-orange-600",
                bgColor: "from-amber-50 to-orange-50",
              },
              {
                title: "Material Balance",
                items: [
                  "Coal Inventory",
                  "Bagasse Management",
                  "B-HY Tracking",
                  "OB/CB Auto-fill",
                ],
                color: "from-rose-600 to-pink-600",
                bgColor: "from-rose-50 to-pink-50",
              },
              {
                title: "Quality Control",
                items: [
                  "Brix Values",
                  "Wash Analysis",
                  "Fermenter Monitoring",
                  "Process Optimization",
                ],
                color: "from-indigo-600 to-blue-600",
                bgColor: "from-indigo-50 to-blue-50",
              },
            ].map((category, index) => (
              <Card
                key={index}
                className={`bg-gradient-to-br ${category.bgColor} border-0 p-6 hover:shadow-lg transition-shadow`}
              >
                <div
                  className={`w-10 h-10 bg-gradient-to-r ${category.color} rounded-lg flex items-center justify-center mb-4`}
                >
                  <Factory className="h-5 w-5 text-white" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-3">
                  {category.title}
                </h3>
                <ul className="space-y-2">
                  {category.items.map((item, itemIndex) => (
                    <li
                      key={itemIndex}
                      className="flex items-center text-sm text-gray-600"
                    >
                      <div className="w-1.5 h-1.5 bg-gray-400 rounded-full mr-2"></div>
                      {item}
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        </section>

        {/* Calculations Showcase */}
        <section className="mb-16">
          <Card className="bg-gradient-to-r from-slate-900 to-gray-800 text-white p-8">
            <div className="text-center mb-8">
              <Calculator className="h-16 w-16 mx-auto mb-4 text-blue-400" />
              <h2 className="text-3xl font-bold mb-4">
                Intelligent Calculations
              </h2>
              <p className="text-lg text-gray-300">
                Complex formulas automated for precision and efficiency
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-sm">
              <div className="bg-white/10 p-4 rounded-lg backdrop-blur-sm">
                <h4 className="font-semibold text-blue-400 mb-2">
                  Position Levels
                </h4>
                <p className="text-gray-300">
                  ((F1+F2+F3+F4+F5+F6+WHT) × 43870) ÷ 2600
                </p>
              </div>
              <div className="bg-white/10 p-4 rounded-lg backdrop-blur-sm">
                <h4 className="font-semibold text-emerald-400 mb-2">
                  Fermenter Results
                </h4>
                <p className="text-gray-300">|Today - Previous| × 1.4 × 2600</p>
              </div>
              <div className="bg-white/10 p-4 rounded-lg backdrop-blur-sm">
                <h4 className="font-semibold text-purple-400 mb-2">
                  Material Balance
                </h4>
                <p className="text-gray-300">OB + Received - Consumed = CB</p>
              </div>
              <div className="bg-white/10 p-4 rounded-lg backdrop-blur-sm">
                <h4 className="font-semibold text-amber-400 mb-2">
                  Sugar Factory
                </h4>
                <p className="text-gray-300">Base Value - To Date = Balance</p>
              </div>
              <div className="bg-white/10 p-4 rounded-lg backdrop-blur-sm">
                <h4 className="font-semibold text-rose-400 mb-2">
                  Power Consumption
                </h4>
                <p className="text-gray-300">
                  Gen + Dist→Sugar + Sugar→Dist + KEB
                </p>
              </div>
              <div className="bg-white/10 p-4 rounded-lg backdrop-blur-sm">
                <h4 className="font-semibold text-cyan-400 mb-2">
                  Lagoon & Slop
                </h4>
                <p className="text-gray-300">Slop Diff - Return Diff</p>
              </div>
            </div>
          </Card>
        </section>

        {/* Call to Action */}
        <section className="text-center">
          <Card className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-0 p-12">
            <div className="max-w-2xl mx-auto">
              <Clock className="h-16 w-16 mx-auto mb-6 opacity-90" />
              <h2 className="text-3xl font-bold mb-4">
                Ready to Transform Your Operations?
              </h2>
              <p className="text-lg text-blue-100 mb-8">
                Join the future of industrial data management with intelligent
                automation, real-time monitoring, and comprehensive reporting
                capabilities.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center mb-8">
                <div>
                  <div className="text-2xl font-bold">50+</div>
                  <div className="text-sm text-blue-200">Data Points</div>
                </div>
                <div>
                  <div className="text-2xl font-bold">15+</div>
                  <div className="text-sm text-blue-200">Auto Calculations</div>
                </div>
                <div>
                  <div className="text-2xl font-bold">24/7</div>
                  <div className="text-sm text-blue-200">Monitoring</div>
                </div>
              </div>
              <p className="text-blue-200 text-sm">
                Start tracking your production data today with intelligent
                automation and real-time insights.
              </p>
            </div>
          </Card>
        </section>
      </div>
    </div>
  );
};
