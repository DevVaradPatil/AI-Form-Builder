import { Package } from 'lucide-react';

interface LoadingProps {
  message?: string;
}

export default function Loading({ message = "Loading..." }: LoadingProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <div className="relative">
        <Package className="w-12 h-12 text-blue-600 animate-bounce" />
        <div className="absolute -top-1 -right-1 w-3 h-3 bg-blue-500 rounded-full animate-ping"></div>
      </div>
      <p className="text-gray-600 mt-4 text-sm">{message}</p>
    </div>
  );
}
