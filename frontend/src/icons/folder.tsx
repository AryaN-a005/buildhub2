import React from 'react';

export default function FolderIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width="16" 
      height="16" 
      fill="currentColor" 
      className={className} 
      viewBox="0 0 16 16"
    >
      <path d="M9.828 3h3.982a2 2 0 0 1 1.992 2.181l-.637 7A2 2 0 0 1 13.174 14H2.825a2 2 0 0 1-1.991-1.819l-.637-7a1.99 1.99 0 0 1 .342-1.31L.542 3.512A2 2 0 0 1 2.404 2h2.246a2 2 0 0 1 1.414.586l1.758 1.758A2 2 0 0 0 9.242 5H14a2 2 0 0 0-2-2z"/>
    </svg>
  );
}
