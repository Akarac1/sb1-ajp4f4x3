import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Bot,
  Activity,
  TestTube,
  FileText,
  Key,
  Settings,
  ChevronDown,
  ChevronRight,
  User,
} from 'lucide-react';

export default function Sidebar() {
  const location = useLocation();
  const [isAgentOpen, setIsAgentOpen] = useState(false);

  const isActivePath = (path: string) => location.pathname === path;

  return (
    <div className="fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200">
      <div className="flex flex-col h-full">
        {/* Logo */}
        <div className="flex items-center h-16 px-6 border-b border-gray-200">
          <Bot className="h-8 w-8 text-red-500" />
          <span className="ml-3 text-xl font-semibold text-gray-900">
            TDG AgentHub
          </span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-1">
          {/* Dashboard */}
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              [
                'group flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors',
                isActive
                  ? 'bg-red-50 text-red-700 border-r-2 border-red-500'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
              ].join(' ')
            }
          >
            <LayoutDashboard
              className={`mr-3 h-5 w-5 flex-shrink-0 ${
                isActivePath('/dashboard')
                  ? 'text-red-500'
                  : 'text-gray-400 group-hover:text-gray-500'
              }`}
            />
            Dashboard
          </NavLink>

          {/* Agent Management (collapsible) */}
          <button
            onClick={() => setIsAgentOpen(!isAgentOpen)}
            className="w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded-lg text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-colors"
          >
            <div className="flex items-center">
              <Bot className="mr-3 h-5 w-5 text-gray-400 group-hover:text-gray-500" />
              Agent Management
            </div>
            {isAgentOpen ? (
              <ChevronDown className="h-4 w-4 text-gray-400" />
            ) : (
              <ChevronRight className="h-4 w-4 text-gray-400" />
            )}
          </button>

          {/* Submenu */}
          {isAgentOpen && (
            <div className="ml-8 space-y-1">
              <NavLink
                to="/create-agent"
                className={({ isActive }) =>
                  [
                    'block px-3 py-2 text-sm rounded-lg transition-colors',
                    isActive
                      ? 'bg-red-50 text-red-700 border-r-2 border-red-500'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
                  ].join(' ')
                }
              >
                Create Agent
              </NavLink>
              <NavLink
                to="/modify-agent"
                className={({ isActive }) =>
                  [
                    'block px-3 py-2 text-sm rounded-lg transition-colors',
                    isActive
                      ? 'bg-red-50 text-red-700 border-r-2 border-red-500'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
                  ].join(' ')
                }
              >
                Modify Agent
              </NavLink>
              <NavLink
                to="/prompt-management"
                className={({ isActive }) =>
                  [
                    'block px-3 py-2 text-sm rounded-lg transition-colors',
                    isActive
                      ? 'bg-red-50 text-red-700 border-r-2 border-red-500'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
                  ].join(' ')
                }
              >
                Prompt Management
              </NavLink>
              <NavLink
                to="/api-keys"
                className={({ isActive }) =>
                  [
                    'block px-3 py-2 text-sm rounded-lg transition-colors',
                    isActive
                      ? 'bg-red-50 text-red-700 border-r-2 border-red-500'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
                  ].join(' ')
                }
              >
                API Keys
              </NavLink>
            </div>
          )}

          {/* Monitoring */}
          <NavLink
            to="/monitoring"
            className={({ isActive }) =>
              [
                'group flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors',
                isActive
                  ? 'bg-red-50 text-red-700 border-r-2 border-red-500'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
              ].join(' ')
            }
          >
            <Activity
              className={`mr-3 h-5 w-5 flex-shrink-0 ${
                isActivePath('/monitoring')
                  ? 'text-red-500'
                  : 'text-gray-400 group-hover:text-gray-500'
              }`}
            />
            Monitoring
          </NavLink>

          {/* Evaluation */}
          <NavLink
            to="/evaluation"
            className={({ isActive }) =>
              [
                'group flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors',
                isActive
                  ? 'bg-red-50 text-red-700 border-r-2 border-red-500'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
              ].join(' ')
            }
          >
            <TestTube
              className={`mr-3 h-5 w-5 flex-shrink-0 ${
                isActivePath('/evaluation')
                  ? 'text-red-500'
                  : 'text-gray-400 group-hover:text-gray-500'
              }`}
            />
            Evaluation
          </NavLink>

          {/* Settings */}
          <NavLink
            to="/settings"
            className={({ isActive }) =>
              [
                'group flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors',
                isActive
                  ? 'bg-red-50 text-red-700 border-r-2 border-red-500'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
              ].join(' ')
            }
          >
            <Settings
              className={`mr-3 h-5 w-5 flex-shrink-0 ${
                isActivePath('/settings')
                  ? 'text-red-500'
                  : 'text-gray-400 group-hover:text-gray-500'
              }`}
            />
            Settings
          </NavLink>
        </nav>

        {/* Profile */}
        <div className="p-4 border-t border-gray-200">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="h-10 w-10 rounded-full bg-red-500 flex items-center justify-center">
                <User className="h-6 w-6 text-white" />
              </div>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-900">Sarah Chen</p>
              <p className="text-xs text-gray-500">Admin</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
