import React from 'react';

const StatBadge = ({ label, value, color = 'text-white' }) => (
    <div className="flex flex-col">
        <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">{label}</span>
        <span className={`text-xl font-black font-mono ${color}`}>{value}</span>
    </div>
);

export default StatBadge;
