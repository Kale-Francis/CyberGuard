import React from 'react';

const LoadingSpinner = ({ message = 'Loading...' }) => (
    <div className="flex items-center justify-center py-12">
        <div className="text-center space-y-3">
            <div className="w-8 h-8 border-2 border-cyber-orange border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-[10px] font-mono text-gray-600 uppercase tracking-widest">{message}</p>
        </div>
    </div>
);

export default LoadingSpinner;
