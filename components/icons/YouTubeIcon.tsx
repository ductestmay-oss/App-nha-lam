
import React from 'react';

const YouTubeIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    className={className}
    viewBox="0 0 28 20"
    fill="currentColor"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M27.3529 3.12353C27.0235 1.89412 26.0353 0.917647 24.8 0.588235C22.6118 0 14 0 14 0C14 0 5.38824 0 3.2 0.588235C1.96471 0.917647 0.976471 1.89412 0.647059 3.12353C0 5.34118 0 10 0 10C0 10 0 14.6588 0.647059 16.8765C0.976471 18.1059 1.96471 19.0824 3.2 19.4118C5.38824 20 14 20 14 20C14 20 22.6118 20 24.8 19.4118C26.0353 19.0824 27.0235 18.1059 27.3529 16.8765C28 14.6588 28 10 28 10C28 10 28 5.34118 27.3529 3.12353Z" />
    <path d="M11.2 14.2824L18.4 10L11.2 5.71765V14.2824Z" fill="white" />
  </svg>
);

export default YouTubeIcon;
