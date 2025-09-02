import React from 'react';
import { DivideIcon as LucideIcon } from 'lucide-react';

interface TemplateCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  badges: string[];
  selected?: boolean;
  onClick?: () => void;
}

export default function TemplateCard({ 
  title, 
  description, 
  icon: Icon, 
  badges, 
  selected = false, 
  onClick 
}: TemplateCardProps) {
  return (
    <div 
      className={`
        relative p-6 border-2 rounded-lg cursor-pointer transition-all duration-200 hover:shadow-md
        ${selected 
          ? 'border-blue-500 bg-blue-50 shadow-md' 
          : 'border-gray-200 bg-white hover:border-gray-300'
        }
      `}
      onClick={onClick}
    >
      <div className="flex flex-col items-center text-center">
        <div className={`
          p-3 rounded-lg mb-4
          ${selected ? 'bg-blue-100' : 'bg-gray-100'}
        `}>
          <Icon className={`h-8 w-8 ${selected ? 'text-blue-600' : 'text-gray-600'}`} />
        </div>
        
        <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
        <p className="text-sm text-gray-600 mb-4">{description}</p>
        
        <div className="flex flex-wrap gap-2 justify-center">
          {badges.map((badge) => (
            <span 
              key={badge}
              className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800"
            >
              {badge}
            </span>
          ))}
        </div>
      </div>
      
      {selected && (
        <div className="absolute top-2 right-2">
          <div className="h-6 w-6 bg-blue-500 rounded-full flex items-center justify-center">
            <svg className="h-4 w-4 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </div>
        </div>
      )}
    </div>
  );
}