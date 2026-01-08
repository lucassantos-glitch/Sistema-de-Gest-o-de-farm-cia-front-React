
import React from 'react';

type NotificationType = 'success' | 'error' | 'info' | 'warning';

interface NotificationProps {
  message: string;
  type: NotificationType;
  onClose: () => void;
}

const typeClasses = {
  success: 'bg-green-100 border-green-400 text-green-700',
  error: 'bg-red-100 border-red-400 text-red-700',
  info: 'bg-blue-100 border-blue-400 text-blue-700',
  warning: 'bg-yellow-500 border-yellow-600 text-white',
};

const iconPaths = {
    success: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
    error: "M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z",
    info: "M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
    warning: "M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z",
}

const Notification: React.FC<NotificationProps> = ({ message, type, onClose }) => {
  return (
    <div className={`fixed top-5 right-5 z-50 p-4 border-l-4 rounded-md shadow-lg ${typeClasses[type]}`} role="alert">
      <div className="flex items-center">
        <div className="py-1">
          <svg className="fill-current h-6 w-6 mr-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
            <path d={iconPaths[type]}/>
          </svg>
        </div>
        <div>
          <p className="font-bold">{message}</p>
        </div>
        <button onClick={onClose} className="ml-4 -mt-5 -mr-2 text-2xl font-semibold leading-none bg-transparent outline-none focus:outline-none">
            <span>×</span>
        </button>
      </div>
    </div>
  );
};

export default Notification;
