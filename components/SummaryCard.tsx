import React from 'react';

interface SummaryCardProps {
  title: string;
  count: number;
  icon: React.ElementType;
  color: 'blue' | 'yellow' | 'purple' | 'green';
}

const colorClasses = {
  blue: {
    bg: 'from-blue-500/60 to-blue-700/60',
    shadow: 'shadow-blue-600/20',
    iconText: 'text-blue-300',
  },
  yellow: {
    bg: 'from-yellow-500/60 to-yellow-700/60',
    shadow: 'shadow-yellow-600/20',
    iconText: 'text-yellow-300',
  },
  purple: {
    bg: 'from-purple-500/60 to-purple-700/60',
    shadow: 'shadow-purple-600/20',
    iconText: 'text-purple-300',
  },
  green: {
    bg: 'from-green-500/60 to-green-700/60',
    shadow: 'shadow-green-600/20',
    iconText: 'text-green-300',
  },
};

const SummaryCard: React.FC<SummaryCardProps> = ({ title, count, icon: Icon, color }) => {
  const { bg, shadow, iconText } = colorClasses[color];

  return (
    <div className={`relative bg-gradient-to-br ${bg} p-6 rounded-2xl shadow-lg ${shadow} overflow-hidden border border-white/10 transition-transform transform hover:-translate-y-1`}>
      <Icon className={`absolute -right-4 -bottom-4 h-28 w-28 opacity-10 ${iconText}`} />
      <div className="relative z-10">
        <p className="text-sm font-medium text-gray-200">{title}</p>
        <p className="text-4xl font-extrabold text-white mt-2">{count}</p>
      </div>
    </div>
  );
};

export default SummaryCard;