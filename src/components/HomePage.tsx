import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
} from "lucide-react";

interface HomePageProps {
  onNavigate: (section: string) => void;
}

export const HomePage = ({ onNavigate }: HomePageProps) => {
  const quickActions = [
    {
      title: "Data Entry",
      description: "Enter daily production readings and operational data",
      icon: Factory,
      action: () => onNavigate("entry"),
      color: "from-blue-600 to-indigo-600",
      bgColor: "from-blue-50 to-indigo-50",
      borderColor: "border-blue-200",
    },
    {
      title: "View Entries",
      description: "Browse and analyze historical production records",
      icon: FileText,
      action: () => onNavigate("view"),
      color: "from-emerald-600 to-teal-600",
      bgColor: "from-emerald-50 to-teal-50",
      borderColor: "border-emerald-200",
    },
    {
      title: "Dashboard",
      description: "Real-time production metrics and analytics",
      icon: BarChart3,
      action: () => onNavigate("dashboard"),
      color: "from-purple-600 to-violet-600",
      bgColor: "from-purple-50 to-violet-50",
      borderColor: "border-purple-200",
    },
    {
      title: "Reports",
      description: "Generate PDF reports and export data",
      icon: TrendingUp,
      action: () => onNavigate("reports"),
      color: "from-amber-600 to-orange-600",
      bgColor: "from-amber-50 to-orange-50",
      borderColor: "border-amber-200",
    },
  ];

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white">
        <div className="container mx-auto px-6 py-16">
          <div className="text-center max-w-4xl mx-auto">
            <div className="flex justify-center mb-6">
              <div className="p-6 bg-white/20 rounded-3xl backdrop-blur-sm">
                <Factory className="h-16 w-16" />
              </div>
            </div>
            <h1 className="text-5xl font-bold mb-6">
              Production Pulse Reports
            </h1>
            <p className="text-xl text-blue-100 mb-8 leading-relaxed">
              Comprehensive production data management system for real-time
              monitoring, intelligent calculations, and automated reporting of
              industrial operations.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                onClick={() => onNavigate("entry")}
                size="lg"
                className="bg-white text-blue-600 hover:bg-blue-50 font-semibold px-8 py-3"
              >
                <Factory className="h-5 w-5 mr-2" />
                Start Data Entry
              </Button>
              <Button
                onClick={() => onNavigate("dashboard")}
                size="lg"
                variant="outline"
                className="border-white text-white hover:bg-white/10 font-semibold px-8 py-3"
              >
                <BarChart3 className="h-5 w-5 mr-2" />
                View Dashboard
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-12">
        {/* Quick Actions */}
        <section className="mb-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Quick Actions
            </h2>
            <p className="text-lg text-gray-600">
              Choose your task to get started
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {quickActions.map((action, index) => (
              <Card
                key={index}
                className={`bg-gradient-to-br ${action.bgColor} ${action.borderColor} border-2 hover:shadow-xl transition-all duration-300 cursor-pointer group hover:scale-105`}
                onClick={action.action}
              >
                <CardHeader className="pb-3">
                  <div
                    className={`w-12 h-12 bg-gradient-to-r ${action.color} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}
                  >
                    <action.icon className="h-6 w-6 text-white" />
                  </div>
                  <CardTitle className="text-xl font-bold text-gray-900 group-hover:text-gray-700">
                    {action.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 mb-4">{action.description}</p>
                  <div className="flex items-center text-blue-600 font-semibold group-hover:text-blue-700">
                    Get Started
                    <ChevronRight className="h-4 w-4 ml-1 group-hover:translate-x-1 transition-transform" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Statistics */}
        <section className="mb-16">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, index) => (
              <Card
                key={index}
                className="text-center p-6 bg-white/80 backdrop-blur-sm border-0 shadow-lg"
              >
                <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <stat.icon className="h-6 w-6 text-white" />
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-2">
                  {stat.value}
                </div>
                <div className="text-sm text-gray-600">{stat.label}</div>
              </Card>
            ))}
          </div>
        </section>

        {/* Features */}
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
        <section>
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Data Categories
            </h2>
            <p className="text-lg text-gray-600">
              Comprehensive tracking across all operational areas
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

        {/* Call to Action */}
        <section className="mt-16 text-center">
          <Card className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-0 p-12">
            <div className="max-w-2xl mx-auto">
              <Clock className="h-16 w-16 mx-auto mb-6 opacity-90" />
              <h2 className="text-3xl font-bold mb-4">Ready to Start?</h2>
              <p className="text-lg text-blue-100 mb-8">
                Begin your production data entry now and experience intelligent
                automation, real-time calculations, and comprehensive reporting.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button
                  onClick={() => onNavigate("entry")}
                  size="lg"
                  className="bg-white text-blue-600 hover:bg-blue-50 font-semibold px-8 py-3"
                >
                  <Factory className="h-5 w-5 mr-2" />
                  Enter Production Data
                </Button>
                <Button
                  onClick={() => onNavigate("view")}
                  size="lg"
                  variant="outline"
                  className="border-white text-white hover:bg-white/10 font-semibold px-8 py-3"
                >
                  <FileText className="h-5 w-5 mr-2" />
                  View Historical Data
                </Button>
              </div>
            </div>
          </Card>
        </section>
      </div>
    </div>
  );
};
