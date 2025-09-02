import React from 'react';

interface MetricCardProps {
  title: string;
  value: string;
  unit?: string;
  change?: string;
  changeType?: 'increase' | 'decrease' | 'neutral';
  color?: 'blue' | 'green' | 'yellow' | 'red';
}

export default function MetricCard({ 
  title, 
  value, 
  unit = '', 
  change, 
  changeType = 'neutral',
  color = 'blue' 
}: MetricCardProps) {
  const getColorClasses = () => {
    switch (color) {
      case 'green':
        return 'bg-green-50 text-green-700 border-green-200';
      case 'yellow':
        return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      case 'red':
        return 'bg-red-50 text-red-700 border-red-200';
      default:
        return 'bg-blue-50 text-blue-700 border-blue-200';
    }
  };

  const getChangeColor = () => {
    switch (changeType) {
      case 'increase':
        return 'text-green-600';
      case 'decrease':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-medium text-gray-500">{title}</h3>
        <div className={`px-2 py-1 rounded-full border text-xs font-medium ${getColorClasses()}`}>
          Live
        </div>
      </div>
      
      <div className="flex items-baseline">
        <p className="text-3xl font-bold text-gray-900">{value}</p>
        {unit && <p className="ml-2 text-sm text-gray-500">{unit}</p>}
      </div>
      
      {change && (
        <p className={`text-sm mt-2 ${getChangeColor()}`}>
          {changeType === 'increase' && '↗ '}
          {changeType === 'decrease' && '↘ '}
          {change}
        </p>
      )}
    </div>
  );
}