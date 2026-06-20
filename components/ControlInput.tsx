import React from 'react';
import { ControlInputProps } from '../types/control';

const ControlInput: React.FC<ControlInputProps> = ({ 
  label, 
  value, 
  onChange, 
  placeholder, 
  type = "text",
  icon,
  rightElement,
  className = ""
}) => {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label className="text-xs font-medium text-zinc-400 uppercase tracking-wider pl-1">
        {label}
      </label>
      <div className="relative group">
        {icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-red-500 transition-colors">
            {icon}
          </div>
        )}
        <input
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`w-full bg-zinc-900 border border-zinc-800 rounded-lg py-2.5 ${icon ? 'pl-10' : 'pl-4'} ${rightElement ? 'pr-24' : 'pr-4'} text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all font-mono text-sm`}
        />
        {rightElement && (
          <div className="absolute right-2 top-1/2 -translate-y-1/2">
            {rightElement}
          </div>
        )}
      </div>
    </div>
  );
};

export default ControlInput;