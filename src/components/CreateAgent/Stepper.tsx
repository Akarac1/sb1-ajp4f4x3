import React from 'react';
import { Check, ChevronRight } from 'lucide-react';

interface StepperProps {
  currentStep: number;
  steps: string[];
}

export default function Stepper({ currentStep, steps }: StepperProps) {
  return (
    <div className="mb-8">
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Create Your Agent</h2>
          <div className="text-sm text-gray-500">
            Step {currentStep + 1} of {steps.length}
          </div>
        </div>
        
        {/* Progress Bar */}
        <div className="mb-6">
          <div className="flex justify-between text-xs text-gray-500 mb-2">
            <span>Progress</span>
            <span>{Math.round(((currentStep + 1) / steps.length) * 100)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-blue-500 to-blue-600 h-2 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Steps */}
        <nav aria-label="Progress" className="overflow-x-auto">
          <ol className="flex items-center space-x-2 min-w-max">
            {steps.map((step, index) => (
              <li key={step} className="flex items-center">
                {/* Step Circle */}
                <div className="relative flex items-center">
                  <div className={`
                    flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all duration-300
                    ${index < currentStep 
                      ? 'bg-green-500 border-green-500 shadow-lg shadow-green-500/25' 
                      : index === currentStep 
                        ? 'bg-blue-500 border-blue-500 shadow-lg shadow-blue-500/25 scale-110' 
                        : 'bg-white border-gray-300 hover:border-gray-400'
                    }
                  `}>
                    {index < currentStep ? (
                      <Check className="h-5 w-5 text-white animate-in fade-in duration-300" />
                    ) : (
                      <span className={`text-sm font-semibold ${
                        index === currentStep ? 'text-white' : 'text-gray-500'
                      }`}>
                        {index + 1}
                      </span>
                    )}
                  </div>
                  
                  {/* Pulse animation for current step */}
                  {index === currentStep && (
                    <div className="absolute inset-0 rounded-full bg-blue-500 animate-ping opacity-20" />
                  )}
                </div>

                {/* Step Label */}
                <div className="ml-3 min-w-0 flex-1">
                  <p className={`text-sm font-medium transition-colors duration-200 ${
                    index <= currentStep ? 'text-gray-900' : 'text-gray-500'
                  }`}>
                    {step}
                  </p>
                  {index === currentStep && (
                    <p className="text-xs text-blue-600 font-medium mt-1">Current Step</p>
                  )}
                </div>

                {/* Connector Line */}
                {index !== steps.length - 1 && (
                  <div className="flex items-center ml-4 mr-2">
                    <ChevronRight className={`h-4 w-4 transition-colors duration-200 ${
                      index < currentStep ? 'text-green-500' : 'text-gray-300'
                    }`} />
                  </div>
                )}
              </li>
            ))}
          </ol>
        </nav>

        {/* Current Step Description */}
        <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <div className="flex items-start">
            <div className="flex-shrink-0">
              <div className="h-6 w-6 bg-blue-500 rounded-full flex items-center justify-center">
                <span className="text-xs font-bold text-white">{currentStep + 1}</span>
              </div>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-blue-900">
                {steps[currentStep]}
              </h3>
              <p className="text-sm text-blue-700 mt-1">
                {getStepDescription(currentStep)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function getStepDescription(step: number): string {
  const descriptions = [
    "Choose the type of agent that best fits your use case and requirements.",
    "Set up basic information and configuration for your agent.",
    "Configure template-specific settings and integrations.",
    "Define the agent's behavior, personality, and response patterns.",
    "Select AI model and fine-tune performance parameters.",
    "Set up safety measures and content filtering rules.",
    "Preview and test your agent's interface and responses.",
    "Review all settings and deploy your agent to production."
  ];
  
  return descriptions[step] || "Complete this step to continue.";
}