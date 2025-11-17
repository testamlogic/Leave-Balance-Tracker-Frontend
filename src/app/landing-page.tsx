"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CalendarDays, BarChart, ShieldCheck } from "lucide-react";

export default function LandingPage() {
  const featureVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: i * 0.2 + 0.5, // Stagger animation after hero section
        duration: 0.5,
      },
    }),
  };

  const features = [
    // {
    //   icon: <CalendarDays className="h-8 w-8 text-blue-500" />,
    //   title: "Easy Leave Requests",
    //   description: "Employees can request time off in just a few clicks.",
    // },
    {
      icon: <BarChart className="h-8 w-8 text-green-500" />,
      title: "Real-time Tracking",
      description: "View leave balances and request statuses instantly.",
    },
    // {
    //   icon: <ShieldCheck className="h-8 w-8 text-red-500" />,
    //   title: "Admin Dashboard",
    //   description: "Powerful tools for managers to approve requests and manage balances.",
    // },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 text-gray-800 w-full">
      {/* Header */}
      <header className="container mx-auto px-6 py-4 flex justify-between items-center border-b">
        <h1 className="text-2xl font-bold text-gray-900">LeaveTracker</h1>
        <nav className="space-x-2">
          <Button asChild variant="ghost">
            <Link href="/login">Login</Link>
          </Button>
          <Button asChild>
            <Link href="/register">Get Started</Link>
          </Button>
        </nav>
      </header>

      {/* Hero Section */}
      <main className="flex-grow">
        <section className="container mx-auto px-6 text-center py-20 md:py-32">
          <motion.h2
            className="text-4xl md:text-6xl font-extrabold text-gray-900 leading-tight"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            Streamline Your Leave Management
          </motion.h2>
          <motion.p
            className="mt-4 max-w-2xl mx-auto text-lg text-gray-600"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            An intuitive and powerful leave tracker for modern teams. Say goodbye to spreadsheets and endless email chains.
          </motion.p>
        </section>

        {/* Features Section */}
        <section className="container mx-auto px-6 pb-20">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                custom={i}
                variants={featureVariants}
                initial="hidden"
                animate="visible"
              >
                <Card className="text-center shadow-lg hover:shadow-xl transition-shadow">
                  <CardHeader>
                    <div className="mx-auto bg-gray-100 rounded-full p-3 w-fit">
                      {feature.icon}
                    </div>
                    <CardTitle>{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600">{feature.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}