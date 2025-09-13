import React, { useState } from "react";
import { useScrollEffects } from "./hooks/useScrollEffects";
import { ScenarioDropdown } from "./components/ScenarioDropdown";
import {
  Stethoscope,
  Shield,
  MessageCircle,
  Brain,
  CheckCircle,
  ArrowRight,
  Users,
  Clock,
  Heart,
  Sparkles,
  Play,
  Send,
} from "lucide-react";

function App() {
  const [email, setEmail] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { scrollY, isVisible } = useScrollEffects();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setIsSubmitted(true);
      console.log("Email submitted:", email);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 relative overflow-hidden">
      {/* Background Elements */}
      <div
        className="absolute inset-0"
        style={{ transform: `translateY(${scrollY * 0.5}px)` }}
      >
        <div
          className="absolute top-20 left-20 w-72 h-72 bg-blue-500/20 rounded-full blur-3xl transition-transform duration-1000"
          style={{
            transform: `translate(${Math.sin(scrollY * 0.001) * 20}px, ${
              Math.cos(scrollY * 0.001) * 20
            }px)`,
          }}
        ></div>
        <div
          className="absolute top-40 right-20 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl transition-transform duration-1000"
          style={{
            transform: `translate(${Math.cos(scrollY * 0.0015) * 30}px, ${
              Math.sin(scrollY * 0.0015) * 30
            }px)`,
          }}
        ></div>
        <div
          className="absolute bottom-20 left-1/3 w-80 h-80 bg-indigo-500/20 rounded-full blur-3xl transition-transform duration-1000"
          style={{
            transform: `translate(${Math.sin(scrollY * 0.0008) * 25}px, ${
              Math.cos(scrollY * 0.0008) * 25
            }px)`,
          }}
        ></div>
      </div>

      {/* Header */}
      <header
        className="relative z-20 px-6 py-6 transition-all duration-500"
        style={{
          transform: `translateY(${scrollY * 0.2}px)`,
          opacity: Math.max(0.3, 1 - scrollY * 0.002),
        }}
      >
        <nav className="max-w-7xl mx-auto">
          <div className="backdrop-blur-xl bg-white/10 border border-emerald-400/30 rounded-2xl px-6 py-4 transition-all duration-300 hover:bg-white/15 hover:border-emerald-400/50">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <img
                  src="/Pea logo.png"
                  alt="Pea Logo"
                  className="w-16 h-16 transform hover:scale-110 transition-transform duration-300"
                />
              </div>
              <div className="hidden md:flex items-center space-x-8">
                <a
                  href="#benefits"
                  className="text-emerald-300 hover:text-emerald-200 transition-all duration-300 font-medium hover:scale-105"
                >
                  Benefits
                </a>
                <a
                  href="#how-it-works"
                  className="text-emerald-300 hover:text-emerald-200 transition-all duration-300 font-medium hover:scale-105"
                >
                  How it Works
                </a>
                <a
                  href="mailto:info@weatholdinghealth.com?subject=I've got questions about Pea"
                  className="bg-white/20 backdrop-blur-sm border border-white/30 text-white px-6 py-2.5 rounded-xl hover:bg-white/30 transition-all duration-300 font-medium transform hover:scale-105"
                >
                  Contact Us
                </a>
              </div>
            </div>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <section
        className="relative z-10 px-6 py-20"
        style={{ transform: `translateY(${scrollY * 0.1}px)` }}
      >
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div
              className="space-y-8 transform transition-all duration-1000"
              data-scroll-id="hero-content"
              style={{
                opacity: isVisible["hero-content"] ? 1 : 0,
                transform: `translateX(${
                  isVisible["hero-content"] ? "0" : "-50px"
                })`,
              }}
            >
              <div className="space-y-6">
                <div className="inline-flex items-center px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-white/90 text-sm font-medium transform hover:scale-105 transition-all duration-300">
                  <Sparkles className="w-4 h-4 mr-2" />
                  More power to the Patients! 🔥
                </div>
                <h1 className="text-6xl lg:text-7xl font-bold text-white leading-tight animate-fade-in">
                  The invisible AI
                  <span className="block bg-gradient-to-r from-blue-300 via-purple-300 to-indigo-300 bg-clip-text text-transparent">
                    that makes your doctor think you studied medicine too
                  </span>
                </h1>
                <p className="text-xl text-white/80 leading-relaxed max-w-lg">
                  ...Although you shouldn't need to sound like a doctor to be
                  taken seriously.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="max-w-md">
                <div className="flex flex-col sm:flex-row gap-3">
                  <a
                    href="https://t.me/peapatientadvocate_bot"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-8 py-4 rounded-2xl font-semibold hover:from-blue-600 hover:to-indigo-700 transition-all duration-300 transform hover:scale-105 shadow-2xl hover:shadow-blue-500/25 flex items-center justify-center group whitespace-nowrap backdrop-blur-sm"
                  >
                    <Send className="w-5 h-5 mr-2" />
                    Message Pea on Telegram
                    <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                  </a>
                </div>
              </form>

              <div className="flex items-center space-x-8 text-sm text-white/60">
                {/* <div className="flex items-center">
                  <Users className="w-4 h-4 mr-2" />
                  2,847 on waitlist
                </div>
                <div className="flex items-center">
                  <Shield className="w-4 h-4 mr-2" />
                  HIPAA Compliant
                </div> */}
              </div>
            </div>

            <div
              className="relative transform transition-all duration-1000"
              data-scroll-id="hero-demo"
              style={{
                opacity: isVisible["hero-demo"] ? 1 : 0,
                transform: `translateX(${
                  isVisible["hero-demo"] ? "0" : "50px"
                }) translateY(${scrollY * 0.05}px)`,
              }}
            >
              <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-8 shadow-2xl hover:bg-white/15 transition-all duration-500">
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-3 h-3 bg-red-400 rounded-full"></div>
                      <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
                      <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                    </div>
                    <div className="text-xs text-white/60 font-medium">
                      Pea AI • Live
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="backdrop-blur-sm bg-blue-500/20 border border-blue-400/30 p-4 rounded-2xl transform hover:scale-105 transition-all duration-300 hover:bg-blue-500/25">
                      <div className="flex items-start space-x-3">
                        <Brain className="w-5 h-5 text-blue-300 mt-0.5" />
                        <div>
                          <p className="text-sm font-semibold text-blue-200">
                            AI Suggestion
                          </p>
                          <p className="text-sm text-white/90 mt-1">
                            "Ask about potential side effects and drug
                            interactions with your current medications."
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="backdrop-blur-sm bg-emerald-500/20 border border-emerald-400/30 p-4 rounded-2xl transform hover:scale-105 transition-all duration-300 hover:bg-emerald-500/25">
                      <div className="flex items-start space-x-3">
                        <MessageCircle className="w-5 h-5 text-emerald-300 mt-0.5" />
                        <div>
                          <p className="text-sm font-semibold text-emerald-200">
                            Translation
                          </p>
                          <p className="text-sm text-white/90 mt-1">
                            "Hypertension" → High blood pressure affecting your
                            arteries
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="backdrop-blur-sm bg-purple-500/20 border border-purple-400/30 p-4 rounded-2xl transform hover:scale-105 transition-all duration-300 hover:bg-purple-500/25">
                      <div className="flex items-start space-x-3">
                        <Heart className="w-5 h-5 text-purple-300 mt-0.5" />
                        <div>
                          <p className="text-sm font-semibold text-purple-200">
                            Follow-up
                          </p>
                          <p className="text-sm text-white/90 mt-1">
                            "What lifestyle changes can support this treatment?"
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating orbs */}
              <div
                className="absolute -top-8 -right-8 w-24 h-24 bg-gradient-to-br from-blue-400/30 to-purple-500/30 rounded-full blur-xl animate-pulse"
                style={{
                  transform: `translateY(${scrollY * 0.03}px) rotate(${
                    scrollY * 0.1
                  }deg)`,
                }}
              ></div>
              <div
                className="absolute -bottom-8 -left-8 w-20 h-20 bg-gradient-to-br from-indigo-400/30 to-blue-500/30 rounded-full blur-xl animate-pulse delay-1000"
                style={{
                  transform: `translateY(${scrollY * -0.02}px) rotate(${
                    scrollY * -0.1
                  }deg)`,
                }}
              ></div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section
        id="benefits"
        className="relative z-10 px-6 py-24"
        data-scroll-id="benefits"
      >
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div
              className="space-y-8 transform transition-all duration-1000"
              style={{
                opacity: isVisible["benefits"] ? 1 : 0,
                transform: `translateX(${
                  isVisible["benefits"] ? "0" : "-50px"
                })`,
              }}
            >
              <h2 className="text-5xl font-bold text-white leading-tight">
                Pea is your AI-powered patient advocate
              </h2>

              <div className="space-y-6">
                {[
                  {
                    title: "Be Prepared",
                    description:
                      "Walk into appointments with confidence, knowing exactly what questions to ask and what information to share.",
                    gradient: "from-emerald-400 to-green-500",
                    delay: 0,
                  },
                  {
                    title: "Understand Everything",
                    description:
                      "Never leave confused about your diagnosis, treatment options, or next steps with clear, simple explanations.",
                    gradient: "from-blue-400 to-indigo-500",
                    delay: 100,
                  },
                  {
                    title: "Make Informed Decisions",
                    description:
                      "Get the context you need to make healthcare decisions that are right for you and your situation.",
                    gradient: "from-purple-400 to-pink-500",
                    delay: 200,
                  },
                ].map((benefit, index) => (
                  <div
                    key={index}
                    className="flex items-start space-x-4 group transform transition-all duration-700"
                    data-scroll-id={`benefit-${index}`}
                    style={{
                      opacity: isVisible[`benefit-${index}`] ? 1 : 0,
                      transform: `translateX(${
                        isVisible[`benefit-${index}`] ? "0" : "-30px"
                      })`,
                      transitionDelay: `${benefit.delay}ms`,
                    }}
                  >
                    <div
                      className={`w-8 h-8 bg-gradient-to-br ${benefit.gradient} rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300 shadow-lg`}
                    >
                      <CheckCircle className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-bold text-white text-lg">
                        {benefit.title}
                      </h3>
                      <p className="text-white/70">{benefit.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section
        id="how-it-works"
        className="relative z-10 px-6 py-24"
        data-scroll-id="features"
      >
        <div className="max-w-7xl mx-auto">
          <div
            className="text-center space-y-6 mb-20 transform transition-all duration-1000"
            style={{
              opacity: isVisible["features"] ? 1 : 0,
              transform: `translateY(${isVisible["features"] ? "0" : "50px"})`,
            }}
          >
            <h2 className="text-5xl font-bold text-white">How it works</h2>
          </div>

          <div
            className="backdrop-blur-xl bg-white/10 border-2 border-emerald-400/60 rounded-3xl p-8 hover:bg-white/15 hover:border-emerald-400/80 transition-all duration-500 transform hover:-translate-y-2 hover:shadow-2xl hover:shadow-emerald-500/30"
            data-scroll-id="unified-steps"
            style={{
              opacity: isVisible["unified-steps"] ? 1 : 0,
              transform: `translateY(${
                isVisible["unified-steps"] ? "0" : "50px"
              })`,
            }}
          >
            <div className="space-y-8">
              {[
                {
                  title:
                    "Pre-appointment preparation with personalized questions",
                  description:
                    "Get ready for your visit with tailored questions based on your symptoms and medical history.",
                  gradient: "from-blue-400 to-blue-600",
                  number: "1",
                },
                {
                  title:
                    "Post-appointment clarity with explanations of medical terms",
                  description:
                    "Understand your diagnosis, treatment options, and next steps with clear, simple explanations.",
                  gradient: "from-indigo-400 to-purple-600",
                  number: "2",
                },
                {
                  title:
                    "Listening to your appointment to suggest real time questions (coming soon)",
                  description:
                    "We are getting compliant so we can make sure your conversations always stay private.",
                  gradient: "from-emerald-400 to-green-600",
                  number: "3",
                },
              ].map((step, index) => (
                <div key={index} className="flex items-start space-x-6 group">
                  {/* Step Image */}
                  <div className="w-24 h-24 rounded-2xl overflow-hidden flex-shrink-0 group-hover:scale-105 transition-all duration-300">
                    <img
                      src={
                        index === 0
                          ? "/prompt-one.png"
                          : index === 1
                          ? "/prompt-two.png"
                          : "/prompt-three.png"
                      }
                      alt={`Step ${index + 1} illustration`}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex-1 space-y-3">
                    <div className="flex items-center space-x-4">
                      <div
                        className={`w-10 h-10 bg-gradient-to-br ${step.gradient} rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}
                      >
                        <span className="text-lg font-bold text-white">
                          {step.number}
                        </span>
                      </div>
                      <h3 className="text-xl font-bold text-white">
                        {step.title}
                      </h3>
                    </div>
                    <p className="text-sm text-white/70 leading-relaxed pl-14">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="text-center mt-12">
            <a
              href="https://t.me/peapatientadvocate_bot"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-8 py-4 rounded-2xl font-semibold hover:from-blue-600 hover:to-indigo-700 transition-all duration-300 transform hover:scale-105 shadow-2xl hover:shadow-blue-500/25 group backdrop-blur-sm"
            >
              <Send className="w-5 h-5 mr-2" />
              Message Pea on Telegram
              <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 px-6 py-16" data-scroll-id="footer">
        <div className="max-w-7xl mx-auto">
          <div
            className="backdrop-blur-xl bg-white/5 border-2 border-emerald-400/50 rounded-3xl p-8 transform transition-all duration-1000 hover:bg-white/10 hover:border-emerald-400/70 shadow-lg shadow-emerald-500/10 hover:shadow-emerald-500/20"
            style={{
              opacity: isVisible["footer"] ? 1 : 0,
              transform: `translateY(${isVisible["footer"] ? "0" : "30px"})`,
            }}
          >
            <div className="flex flex-col md:flex-row items-center justify-between">
              <div className="flex items-center space-x-3 mb-6 md:mb-0">
                <img
                  src="/Pea logo.png"
                  alt="Pea Logo"
                  className="w-16 h-16 transform hover:scale-110 transition-transform duration-300"
                />
              </div>
              <div className="flex items-center space-x-8 text-white/60 text-sm font-medium">
                <a
                  href="#"
                  className="text-emerald-300 hover:text-emerald-200 transition-colors duration-300 hover:scale-105 transform"
                >
                  Privacy Policy
                </a>
                <a
                  href="#"
                  className="text-emerald-300 hover:text-emerald-200 transition-colors duration-300 hover:scale-105 transform"
                >
                  Terms of Service
                </a>
                <a
                  href="#"
                  className="text-emerald-300 hover:text-emerald-200 transition-colors duration-300 hover:scale-105 transform"
                >
                  Contact
                </a>
              </div>
            </div>
            <div className="border-t border-white/10 mt-8 pt-8 text-center text-white/50 text-sm">
              <p>
                &copy; 2025 Pea. Empowering patients through intelligent
                advocacy.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
