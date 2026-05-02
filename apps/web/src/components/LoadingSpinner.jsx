
import React from 'react';
import { Loader } from 'lucide-react';

const LoadingSpinner = ({ message = 'Loading...' }) => {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <Loader className="h-12 w-12 text-primary animate-spin" />
      <p className="mt-4 text-sm text-muted-foreground">{message}</p>
    </div>
  );
};

export default LoadingSpinner;
