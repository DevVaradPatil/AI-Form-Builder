import React, { useEffect, useState } from 'react';
import { CheckCircle, AlertCircle, XCircle, X, Sparkles } from 'lucide-react';

interface ToastProps {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message: string;
  duration?: number;
  onClose: (id: string) => void;
}

const Toast: React.FC<ToastProps> = ({ id, type, title, message, duration = 4000, onClose }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);

  useEffect(() => {
    // Trigger animation on mount
    const timer = setTimeout(() => setIsVisible(true), 50);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLeaving(true);
      setTimeout(() => onClose(id), 300);
    }, duration);

    return () => clearTimeout(timer);
  }, [id, duration, onClose]);

  const handleClose = () => {
    setIsLeaving(true);
    setTimeout(() => onClose(id), 300);
  };

  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-6 h-6 text-green-600" />;
      case 'error':
        return <XCircle className="w-6 h-6 text-red-600" />;
      case 'info':
        return <AlertCircle className="w-6 h-6 text-blue-600" />;
      default:
        return <CheckCircle className="w-6 h-6 text-green-600" />;
    }
  };

  const getColors = () => {
    switch (type) {
      case 'success':
        return 'border-green-200 bg-green-50';
      case 'error':
        return 'border-red-200 bg-red-50';
      case 'info':
        return 'border-blue-200 bg-blue-50';
      default:
        return 'border-green-200 bg-green-50';
    }
  };

  return (
    <div
      className={`
        fixed top-4 right-4 z-50 max-w-sm w-full
        transform transition-all duration-300 ease-in-out
        ${isVisible && !isLeaving 
          ? 'translate-x-0 opacity-100 scale-100' 
          : 'translate-x-full opacity-0 scale-95'
        }
      `}
    >
      <div className={`
        relative overflow-hidden rounded-2xl border-2 shadow-lg backdrop-blur-sm
        ${getColors()}
      `}>
        {/* Celebration particles for success */}
        {type === 'success' && (
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-2 left-4 animate-bounce">
              <Sparkles className="w-3 h-3 text-yellow-400" />
            </div>
            <div className="absolute top-6 right-6 animate-bounce delay-75">
              <Sparkles className="w-2 h-2 text-blue-400" />
            </div>
            <div className="absolute bottom-4 left-8 animate-bounce delay-150">
              <Sparkles className="w-2 h-2 text-purple-400" />
            </div>
            <div className="absolute bottom-2 right-4 animate-bounce delay-300">
              <Sparkles className="w-3 h-3 text-green-400" />
            </div>
          </div>
        )}

        <div className="relative p-4">
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0 mt-0.5">
              {getIcon()}
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-semibold text-slate-900">
                {title}
              </h4>
              <p className="text-sm text-slate-600 mt-1">
                {message}
              </p>
            </div>
            <button
              onClick={handleClose}
              className="flex-shrink-0 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Progress bar */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-black bg-opacity-10">
          <div 
            className="h-full bg-current opacity-50"
            style={{
              width: '100%',
              animation: `toast-shrink ${duration}ms linear forwards`,
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default Toast;
