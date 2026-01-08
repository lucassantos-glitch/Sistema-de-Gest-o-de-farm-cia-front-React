
import React from 'react';

interface CardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  colorClass: string;
  children?: React.ReactNode;
}

const Card: React.FC<CardProps> = ({ title, value, icon, colorClass, children }) => {
  return (
    <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-6 flex flex-col justify-between hover:shadow-lg transition-shadow duration-300">
        <div>
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase">{title}</p>
                    <p className="text-3xl font-bold text-gray-800 dark:text-white">{value}</p>
                </div>
                <div className={`p-3 rounded-full ${colorClass}`}>
                    {icon}
                </div>
            </div>
        </div>
        {children && <div className="mt-4">{children}</div>}
    </div>
  );
};

export default Card;
