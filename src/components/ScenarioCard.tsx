import React, { useState, useEffect } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  MessageCircle,
  Brain,
  Lightbulb,
} from "lucide-react";

interface Message {
  id: number;
  speaker: "doctor" | "patient" | "pea";
  text: string;
  delay: number;
}

interface ScenarioCardProps {
  title: string;
  description: string;
  messages: Message[];
  gradient: string;
}

export const ScenarioCard: React.FC<ScenarioCardProps> = ({
  title,
  description,
  messages,
  gradient,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);
  const [displayedMessages, setDisplayedMessages] = useState<Message[]>([]);

  useEffect(() => {
    if (!isPlaying) return;

    if (currentMessageIndex >= messages.length) {
      setIsPlaying(false);
      return;
    }

    const currentMessage = messages[currentMessageIndex];
    const timer = setTimeout(() => {
      setDisplayedMessages((prev) => [...prev, currentMessage]);
      setCurrentMessageIndex((prev) => prev + 1);
    }, currentMessage.delay);

    return () => clearTimeout(timer);
  }, [isPlaying, currentMessageIndex, messages]);

  const handlePlay = () => {
    if (currentMessageIndex >= messages.length) {
      // Reset if finished
      setCurrentMessageIndex(0);
      setDisplayedMessages([]);
    }
    setIsPlaying(true);
  };

  const handlePause = () => {
    setIsPlaying(false);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentMessageIndex(0);
    setDisplayedMessages([]);
  };

  const getMessageIcon = (speaker: string) => {
    switch (speaker) {
      case "doctor":
        return (
          <div className="w-8 h-8 bg-slate-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
            Dr
          </div>
        );
      case "patient":
        return (
          <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
            You
          </div>
        );
      case "pea":
        return (
          <div
            className={`w-8 h-8 bg-gradient-to-br ${gradient} rounded-full flex items-center justify-center`}
          >
            <Brain className="w-4 h-4 text-white" />
          </div>
        );
      default:
        return null;
    }
  };

  const getMessageStyle = (speaker: string) => {
    switch (speaker) {
      case "doctor":
        return "bg-slate-500/20 border-slate-400/30 text-white/90";
      case "patient":
        return "bg-blue-500/20 border-blue-400/30 text-white/90";
      case "pea":
        return "bg-gradient-to-r from-emerald-500/20 to-teal-500/20 border-emerald-400/30 text-white/95 shadow-lg";
      default:
        return "";
    }
  };

  return (
    <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-8 hover:bg-white/15 transition-all duration-500 transform hover:-translate-y-2 hover:shadow-2xl hover:shadow-blue-500/20 h-full">
      <div className="space-y-6">
        {/* Header */}
        <div className="space-y-4">
          <h3 className="text-2xl font-bold text-white">{title}</h3>
          <p className="text-white/70 leading-relaxed">{description}</p>
        </div>

        {/* Controls */}
        <div className="flex items-center space-x-3">
          {!isPlaying ? (
            <button
              onClick={handlePlay}
              className="flex items-center space-x-2 bg-white/20 backdrop-blur-sm border border-white/30 text-white px-4 py-2 rounded-xl hover:bg-white/30 transition-all duration-300 font-medium transform hover:scale-105"
            >
              <Play className="w-4 h-4" />
              <span>Play Scenario</span>
            </button>
          ) : (
            <button
              onClick={handlePause}
              className="flex items-center space-x-2 bg-white/20 backdrop-blur-sm border border-white/30 text-white px-4 py-2 rounded-xl hover:bg-white/30 transition-all duration-300 font-medium transform hover:scale-105"
            >
              <Pause className="w-4 h-4" />
              <span>Pause</span>
            </button>
          )}

          <button
            onClick={handleReset}
            className="flex items-center space-x-2 bg-white/10 backdrop-blur-sm border border-white/20 text-white/80 px-4 py-2 rounded-xl hover:bg-white/20 hover:text-white transition-all duration-300 font-medium transform hover:scale-105"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset</span>
          </button>
        </div>

        {/* Conversation */}
        <div className="space-y-4 min-h-[300px] max-h-[400px] overflow-y-auto custom-scrollbar">
          {displayedMessages.map((message, index) => (
            <div
              key={message.id}
              className={`flex items-start space-x-3 animate-fade-in ${
                message.speaker === "pea"
                  ? "bg-gradient-to-r from-emerald-500/10 to-teal-500/10 p-3 rounded-2xl border border-emerald-400/20"
                  : ""
              }`}
              style={{ animationDelay: `${index * 100}ms` }}
            >
              {getMessageIcon(message.speaker)}
              <div
                className={`flex-1 p-3 rounded-2xl backdrop-blur-sm border transition-all duration-300 ${getMessageStyle(
                  message.speaker
                )}`}
              >
                {message.speaker === "pea" && (
                  <div className="flex items-center space-x-2 mb-2">
                    <Lightbulb className="w-4 h-4 text-emerald-300" />
                    <span className="text-xs font-semibold text-emerald-200 uppercase tracking-wide">
                      Pea Suggestion
                    </span>
                  </div>
                )}
                <p className="text-sm leading-relaxed">{message.text}</p>
              </div>
            </div>
          ))}

          {isPlaying && currentMessageIndex < messages.length && (
            <div className="flex items-center space-x-3 opacity-50">
              <div className="w-8 h-8 bg-white/20 rounded-full animate-pulse"></div>
              <div className="flex-1 h-12 bg-white/10 rounded-2xl animate-pulse"></div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
