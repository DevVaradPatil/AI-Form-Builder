"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/DynamicNavbar";
import Footer from "@/components/Footer";
import Loading from "@/components/Loading";
import { supabase } from "@/lib/supabase/client";
import { motion } from "framer-motion";
import {
  Sparkles,
  Zap,
  BarChart3,
  Shield,
  Users,
  Download,
  CheckCircle,
  ArrowRight,
  Star,
  Rocket,
} from "lucide-react";

export default function HomePage() {
  const router = useRouter();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const checkAuthAndRedirect = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (session?.user) {
          router.push("/dashboard");
          return;
        }
      } catch (error) {
        console.error("Error checking auth:", error);
      } finally {
        setIsChecking(false);
      }
    };

    checkAuthAndRedirect();

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        router.push("/dashboard");
      } else {
        setIsChecking(false);
      }
    });

    return () => subscription.unsubscribe();
  }, [router]);

  // Show loading state while checking authentication
  if (isChecking) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <Loading />
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-white pt-16">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 min-h-screen flex items-center">
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden">
          <motion.div
            className="absolute -top-4 -right-4 w-72 h-72 bg-blue-400 rounded-full mix-blend-multiply filter blur-xl opacity-30"
            animate={{
              x: [0, 100, 0],
              y: [0, -100, 0],
            }}
            transition={{
              duration: 20,
              repeat: Infinity,
              repeatType: "reverse",
            }}
          />
          <motion.div
            className="absolute top-1/3 -left-4 w-72 h-72 bg-purple-400 rounded-full mix-blend-multiply filter blur-xl opacity-30"
            animate={{
              x: [0, -50, 0],
              y: [0, 50, 0],
            }}
            transition={{
              duration: 15,
              repeat: Infinity,
              repeatType: "reverse",
            }}
          />
          <motion.div
            className="absolute -bottom-8 left-1/3 w-72 h-72 bg-pink-400 rounded-full mix-blend-multiply filter blur-xl opacity-30"
            animate={{
              x: [0, -100, 0],
              y: [0, -50, 0],
            }}
            transition={{
              duration: 25,
              repeat: Infinity,
              repeatType: "reverse",
            }}
          />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                type: "spring",
                stiffness: 80,
                damping: 18,
                mass: 0.7,
              }}
              className="mb-6"
            >
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{
                  delay: 0.2,
                  duration: 0.6,
                  ease: "easeOut",
                }}
                className="inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-blue-100 to-purple-100 text-blue-700 text-sm font-medium mb-6"
              >
                <Star className="w-4 h-4 mr-2" />
                AI-Powered Form Builder
                <Sparkles className="w-4 h-4 ml-2" />
              </motion.div>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                type: "spring",
                stiffness: 90,
                damping: 16,
                mass: 0.7,
                delay: 0.1,
              }}
              className="text-5xl md:text-7xl font-bold text-gray-900 mb-6 leading-tight"
            >
              Build Smarter Forms with{" "}
              <motion.span
                className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600"
                animate={{
                  backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
                }}
                transition={{
                  duration: 8,
                  repeat: Infinity,
                  ease: "linear",
                }}
                style={{
                  backgroundSize: "200% 200%",
                }}
              >
                AI Power
              </motion.span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                type: "spring",
                stiffness: 80,
                damping: 18,
                mass: 0.7,
                delay: 0.2,
              }}
              className="text-xl md:text-2xl text-gray-600 mb-8 max-w-4xl mx-auto leading-relaxed"
            >
              Generate intelligent forms and surveys in seconds. Let AI create
              the perfect questions while you focus on collecting insights that
              matter.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                type: "spring",
                stiffness: 80,
                damping: 18,
                mass: 0.7,
                delay: 0.3,
              }}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <motion.div
                whileHover={{
                  scale: 1.05,
                  transition: { duration: 0.2, ease: "easeOut" },
                }}
                whileTap={{
                  scale: 0.95,
                  transition: { duration: 0.1 },
                }}
              >
                <Link
                  href="/auth/signup"
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-4 px-8 rounded-xl flex items-center justify-center space-x-2 shadow-lg hover:shadow-xl"
                >
                  <Rocket className="w-5 h-5" />
                  <span>Start Building for Free</span>
                </Link>
              </motion.div>
              <motion.div
                whileHover={{
                  scale: 1.05,
                  transition: { duration: 0.2, ease: "easeOut" },
                }}
                whileTap={{
                  scale: 0.95,
                  transition: { duration: 0.1 },
                }}
              >
                <Link
                  href="#demo"
                  className="border-2 border-gray-300 hover:border-gray-400 text-gray-700 font-semibold py-4 px-8 rounded-xl flex items-center justify-center space-x-2 bg-white/80 backdrop-blur-sm hover:bg-white"
                >
                  <span>See How It Works</span>
                  <ArrowRight className="w-5 h-5" />
                </Link>
              </motion.div>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                type: "spring",
                stiffness: 80,
                damping: 18,
                mass: 0.7,
                delay: 0.4,
              }}
              className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-2xl mx-auto"
            >
              {[
                { value: "10k+", label: "Forms Created" },
                { value: "50k+", label: "Responses Collected" },
                { value: "99.9%", label: "Uptime" },
              ].map((stat, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{
                    type: "spring",
                    stiffness: 90,
                    damping: 16,
                    mass: 0.7,
                    delay: 0.6 + index * 0.1,
                  }}
                  className="text-center"
                >
                  <div className="text-3xl font-bold text-gray-900">
                    {stat.value}
                  </div>
                  <div className="text-gray-600">{stat.label}</div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 80, damping: 18, mass: 0.7 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Everything you need to create{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
                amazing forms
              </span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Powerful features that make form creation effortless and response
              collection insightful.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: Sparkles,
                title: "AI Question Generation",
                description:
                  "Describe your form's purpose and let AI generate relevant, engaging questions automatically.",
                color: "text-blue-600",
                bgColor: "bg-blue-100",
                delay: 0.1,
              },
              {
                icon: Zap,
                title: "Drag & Drop Builder",
                description:
                  "Easily customize your forms with our intuitive drag-and-drop interface. No coding required.",
                color: "text-green-600",
                bgColor: "bg-green-100",
                delay: 0.2,
              },
              {
                icon: BarChart3,
                title: "Smart Analytics",
                description:
                  "Get instant insights with beautiful charts and AI-powered response summaries.",
                color: "text-purple-600",
                bgColor: "bg-purple-100",
                delay: 0.3,
              },
              {
                icon: Shield,
                title: "Secure & Private",
                description:
                  "Your data is protected with enterprise-grade security and privacy controls.",
                color: "text-orange-600",
                bgColor: "bg-orange-100",
                delay: 0.4,
              },
              {
                icon: Users,
                title: "Easy Sharing",
                description:
                  "Share your forms with a simple link. Collect responses from anywhere, anytime.",
                color: "text-pink-600",
                bgColor: "bg-pink-100",
                delay: 0.5,
              },
              {
                icon: Download,
                title: "Export Data",
                description:
                  "Download your responses in CSV or JSON format for further analysis.",
                color: "text-indigo-600",
                bgColor: "bg-indigo-100",
                delay: 0.6,
              },
            ].map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{
                  type: "spring",
                  stiffness: 90,
                  damping: 16,
                  mass: 0.7,
                  delay: feature.delay,
                }}
                viewport={{ once: true, margin: "-50px" }}
                whileHover={{
                  y: -8,
                  scale: 1.02,
                  transition: {
                    duration: 0.3,
                    ease: [0.25, 0.46, 0.45, 0.94],
                  },
                }}
                className="p-8 border border-gray-200 rounded-2xl bg-white shadow-sm hover:shadow-xl transition-shadow duration-300"
              >
                <motion.div
                  whileHover={{
                    scale: 1.1,
                    rotate: 5,
                    transition: {
                      type: "spring",
                      stiffness: 300,
                      damping: 18,
                    },
                  }}
                  className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-6 ${feature.bgColor}`}
                >
                  <feature.icon className={`w-8 h-8 ${feature.color}`} />
                </motion.div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section
        id="demo"
        className="py-24 bg-gradient-to-br from-gray-50 to-blue-50"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              How it works
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Create professional forms in just three simple steps.
            </p>
          </motion.div>

          <div className="relative">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
              {[
                {
                  step: 1,
                  title: "Describe Your Form",
                  description:
                    'Simply tell our AI what kind of form you need. For example: "Customer feedback survey for a restaurant"',
                  delay: 0.1,
                },
                {
                  step: 2,
                  title: "AI Generates Questions",
                  description:
                    "Our AI creates relevant questions with appropriate field types, saving you time and ensuring quality.",
                  delay: 0.2,
                },
                {
                  step: 3,
                  title: "Customize & Share",
                  description:
                    "Fine-tune your form with our editor, then share it with a simple link to start collecting responses.",
                  delay: 0.3,
                },
              ].map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 50 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{
                    type: "spring",
                    stiffness: 90,
                    damping: 16,
                    mass: 0.7,
                    delay: item.delay,
                  }}
                  viewport={{ once: true, margin: "-50px" }}
                  className="text-center relative"
                >
                  <div className="relative mb-8">
                    <motion.div
                      whileHover={{
                        scale: 1.1,
                        transition: {
                          type: "spring",
                          stiffness: 300,
                          damping: 18,
                        },
                      }}
                      className="w-20 h-20 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto shadow-lg relative z-10"
                    >
                      {item.step}
                    </motion.div>
                  </div>
                  <motion.h3
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    transition={{ type: "spring", stiffness: 80, damping: 18, mass: 0.7, delay: item.delay + 0.2 }}
                    viewport={{ once: true }}
                    className="text-2xl font-semibold text-gray-900 mb-4"
                  >
                    {item.title}
                  </motion.h3>
                  <motion.p
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    transition={{ type: "spring", stiffness: 80, damping: 18, mass: 0.7, delay: item.delay + 0.3 }}
                    viewport={{ once: true }}
                    className="text-gray-600 leading-relaxed"
                  >
                    {item.description}
                  </motion.p>
                </motion.div>
              ))}
            </div>

            {/* Connecting lines - only visible on medium screens and up */}
            <div className="hidden md:block absolute top-10 left-0 w-full h-0.5 z-0">
              <motion.div
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                transition={{
                  type: "spring",
                  stiffness: 60,
                  damping: 18,
                  mass: 0.7,
                  delay: 0.8,
                }}
                viewport={{ once: true }}
                className="h-full bg-gradient-to-r from-blue-300 via-purple-300 to-pink-300 transform origin-left"
                style={{
                  marginLeft: "calc(16.666% + 2.5rem)",
                  marginRight: "calc(16.666% + 2.5rem)",
                }}
              />
            </div>
          </div>

          {/* Demo Preview */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 80, damping: 18, mass: 0.7, delay: 0.4 }}
            viewport={{ once: true }}
            className="mt-20 text-center"
          >
            <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-4xl mx-auto border border-gray-200">
              <div className="bg-gradient-to-r from-blue-100 to-purple-100 rounded-xl p-6 mb-6">
                <div className="flex items-center justify-center space-x-2 text-blue-700 font-medium">
                  <Sparkles className="w-5 h-5" />
                  <span>AI is generating your form...</span>
                </div>
                <div className="mt-4 bg-white/50 rounded-lg p-4">
                  <div className="animate-pulse space-y-3">
                    <div className="h-4 bg-blue-200 rounded w-3/4"></div>
                    <div className="h-4 bg-purple-200 rounded w-1/2"></div>
                    <div className="h-4 bg-blue-200 rounded w-5/6"></div>
                  </div>
                </div>
              </div>
              <p className="text-gray-600">
                Watch as AI transforms your description into a complete,
                professional form
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 relative overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0">
          <motion.div
            className="absolute top-0 left-0 w-full h-full opacity-30"
            animate={{
              background: [
                "linear-gradient(45deg, rgba(59, 130, 246, 0.3), rgba(147, 51, 234, 0.3))",
                "linear-gradient(45deg, rgba(147, 51, 234, 0.3), rgba(219, 39, 119, 0.3))",
                "linear-gradient(45deg, rgba(219, 39, 119, 0.3), rgba(59, 130, 246, 0.3))",
              ],
            }}
            transition={{
              duration: 12,
              repeat: Infinity,
              ease: "linear",
            }}
          />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 80, damping: 18, mass: 0.7 }}
            viewport={{ once: true, margin: "-50px" }}
          >
            <motion.h2
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 90, damping: 16, mass: 0.7 }}
              viewport={{ once: true }}
              className="text-4xl md:text-5xl font-bold text-white mb-6"
            >
              Ready to build your first{" "}
              <motion.span
                animate={{
                  textShadow: [
                    "0px 0px 20px rgba(255,255,255,0.5)",
                    "0px 0px 40px rgba(255,255,255,0.8)",
                    "0px 0px 20px rgba(255,255,255,0.5)",
                  ],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="text-yellow-200"
              >
                AI-powered form?
              </motion.span>
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 80, damping: 18, mass: 0.7, delay: 0.1 }}
              viewport={{ once: true }}
              className="text-xl text-blue-100 mb-8 max-w-3xl mx-auto"
            >
              Join thousands of users who are already creating smarter forms
              with AI.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 80, damping: 18, mass: 0.7, delay: 0.2 }}
              viewport={{ once: true }}
              whileHover={{
                scale: 1.05,
                transition: { type: "spring", stiffness: 300, damping: 18 },
              }}
              whileTap={{
                scale: 0.95,
                transition: { type: "spring", stiffness: 300, damping: 18 },
              }}
            >
              <Link
                href="/auth/signup"
                className="bg-white hover:bg-gray-100 text-blue-600 font-semibold py-4 px-8 rounded-xl inline-flex items-center space-x-2 shadow-lg hover:shadow-xl"
              >
                <Sparkles className="w-5 h-5" />
                <span>Get Started Free</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
            </motion.div>

            {/* Trust indicators */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 80, damping: 18, mass: 0.7, delay: 0.3 }}
              viewport={{ once: true }}
              className="mt-12 flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-8 text-blue-100"
            >
              {[
                "No credit card required",
                "Free forever plan",
                "Setup in 2 minutes",
              ].map((text, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{
                    type: "spring",
                    stiffness: 90,
                    damping: 16,
                    mass: 0.7,
                    delay: 0.5 + index * 0.1,
                  }}
                  viewport={{ once: true }}
                  className="flex items-center space-x-2"
                >
                  <CheckCircle className="w-5 h-5" />
                  <span>{text}</span>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
