import React from 'react';
import { Bell, Share2, Upload, ChevronRight, User } from 'lucide-react';

interface TopNavProps {
  title?: string;
  breadcrumbs?: Array<{ name: string; href?: string }>;
  showPublishButton?: boolean;
}

export default function TopNav({ title, breadcrumbs = [], showPublishButton = false }: TopNavProps) {
  return (
    <div className="h-16 bg-white border-b border-gray-200 px-6 flex items-center justify-between">
      {/* Left side - Breadcrumbs */}
      <div className="flex items-center">
        {breadcrumbs.length > 0 ? (
          <nav className="flex items-center space-x-2 text-sm text-gray-500">
            {breadcrumbs.map((crumb, index) => (
              <React.Fragment key={crumb.name}>
                {index > 0 && <ChevronRight className="h-4 w-4" />}
                <span className={index === breadcrumbs.length - 1 ? 'text-gray-900 font-medium' : ''}>
                  {crumb.name}
                </span>
              </React.Fragment>
            ))}
          </nav>
        ) : (
          title && <h1 className="text-xl font-semibold text-gray-900">{title}</h1>
        )}
      </div>

      {/* Right side - Actions */}
      <div className="flex items-center space-x-4">
        <button className="p-2 text-gray-400 hover:text-gray-500 rounded-lg hover:bg-gray-50 transition-colors">
          <Share2 className="h-5 w-5" />
        </button>
        
        {showPublishButton && (
          <button className="flex items-center px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors">
            <Upload className="h-4 w-4 mr-2" />
            Publish Agent
          </button>
        )}

        <button className="p-2 text-gray-400 hover:text-gray-500 rounded-lg hover:bg-gray-50 transition-colors relative">
          <Bell className="h-5 w-5" />
          <span className="absolute -top-1 -right-1 h-3 w-3 bg-red-500 rounded-full"></span>
        </button>

        <div className="h-8 w-8 rounded-full bg-blue-500 flex items-center justify-center">
          <User className="h-5 w-5 text-white" />
        </div>
      </div>
    </div>
  );
}