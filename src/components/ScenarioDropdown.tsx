import React, { useState } from "react";
import {
  ChevronDown,
  Play,
  Pause,
  RotateCcw,
  Brain,
  Lightbulb,
  MessageCircle,
} from "lucide-react";
import { ScenarioCard } from "./ScenarioCard";

interface Message {
  id: number;
  speaker: "doctor" | "patient" | "pea";
  text: string;
  delay: number;
}

interface Scenario {
  id: string;
  title: string;
  description: string;
  messages: Message[];
  gradient: string;
}

const scenarios: Scenario[] = [
  {
    id: "pre-appointment",
    title: "Pre-Appointment Preparation",
    description: "Getting ready for your doctor visit with better questions",
    gradient: "from-blue-400 to-indigo-600",
    messages: [
      {
        id: 1,
        speaker: "patient",
        text: "I have chest pain and shortness of breath. I'm seeing my doctor tomorrow.",
        delay: 1000,
      },
      {
        id: 2,
        speaker: "patient",
        text: "I've been having chest pain and shortness of breath...",
        delay: 2000,
      },
      {
        id: 3,
        speaker: "pea",
        text: "Here are key questions to ask: When did symptoms start? Do they occur during activity or rest? Any family history of heart disease?",
        delay: 1500,
      },
      {
        id: 4,
        speaker: "pea",
        text: "Also mention: Current medications, stress levels, and ask 'What tests might help determine the cause?'",
        delay: 2500,
      },
      {
        id: 5,
        speaker: "pea",
        text: "Remember to ask about: Treatment options, lifestyle changes, and when to seek emergency care.",
        delay: 2000,
      },
    ],
  },
  {
    id: "post-appointment",
    title: "Post-Appointment Understanding",
    description: "Making sense of your visit summary and next steps",
    gradient: "from-purple-400 to-pink-600",
    messages: [
      {
        id: 1,
        speaker: "patient",
        text: "My doctor said I have 'elevated troponins' and 'ST-segment changes' on my ECG. What does this mean?",
        delay: 1000,
      },
      {
        id: 2,
        speaker: "pea",
        text: "Troponins are proteins released when heart muscle is damaged. Elevated levels suggest heart muscle injury.",
        delay: 1500,
      },
      {
        id: 3,
        speaker: "pea",
        text: "ST-segment changes on ECG can indicate heart problems. This combination suggests possible heart attack or heart muscle damage.",
        delay: 2000,
      },
      {
        id: 4,
        speaker: "pea",
        text: "Questions for your follow-up: 'What's my treatment plan?' 'How will we monitor my heart?' 'What lifestyle changes do I need?'",
        delay: 2500,
      },
    ],
  },
];

export const ScenarioDropdown: React.FC = () => {
  const [selectedScenario, setSelectedScenario] = useState<Scenario | null>(
    null
  );
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const handleScenarioSelect = (scenario: Scenario) => {
    setSelectedScenario(scenario);
    setIsDropdownOpen(false);
  };

  return (
    <div className="space-y-8">
      {/* Dropdown Selector */}
      <div className="relative">
        <button
          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          className="w-full backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6 text-left hover:bg-white/15 transition-all duration-300 transform hover:scale-[1.02] group"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-white mb-2">
                {selectedScenario
                  ? selectedScenario.title
                  : "Choose a Scenario to Explore"}
              </h3>
              <p className="text-white/70">
                {selectedScenario
                  ? selectedScenario.description
                  : "Select from real medical conversation examples"}
              </p>
            </div>
            <ChevronDown
              className={`w-6 h-6 text-white/60 transition-transform duration-300 ${
                isDropdownOpen ? "rotate-180" : ""
              } group-hover:text-white`}
            />
          </div>
        </button>

        {/* Dropdown Menu */}
        {isDropdownOpen && (
          <div className="absolute top-full left-0 right-0 mt-2 backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl overflow-hidden shadow-2xl z-50 animate-fade-in">
            {scenarios.map((scenario, index) => (
              <button
                key={scenario.id}
                onClick={() => handleScenarioSelect(scenario)}
                className="w-full p-6 text-left hover:bg-white/15 transition-all duration-300 border-b border-white/10 last:border-b-0 group"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex items-start space-x-4">
                  <div
                    className={`w-12 h-12 bg-gradient-to-br ${scenario.gradient} rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300`}
                  >
                    <MessageCircle className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-lg mb-1 group-hover:text-blue-200 transition-colors duration-300">
                      {scenario.title}
                    </h4>
                    <p className="text-white/70 text-sm leading-relaxed">
                      {scenario.description}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Selected Scenario Display */}
      {selectedScenario && (
        <div className="animate-fade-in">
          <ScenarioCard
            title={selectedScenario.title}
            description={selectedScenario.description}
            messages={selectedScenario.messages}
            gradient={selectedScenario.gradient}
          />
        </div>
      )}
    </div>
  );
};
