
import React from 'react';
import CopyButton from './CopyButton';
import Loader from './Loader';

interface ResultCardProps {
  title: string;
  content: string;
  isLoading: boolean;
}

const ResultCard: React.FC<ResultCardProps> = ({ title, content, isLoading }) => {
  return (
    <div className="bg-slate-800/60 backdrop-blur-sm rounded-2xl shadow-2xl shadow-slate-950/50 p-6 border border-slate-700">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-semibold text-white">{title}</h2>
        {content && !isLoading && <CopyButton textToCopy={content} />}
      </div>
      <div className="bg-slate-900 rounded-lg p-4 min-h-[150px] relative">
        {isLoading ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <Loader />
          </div>
        ) : (
          <pre className="text-slate-300 whitespace-pre-wrap font-mono text-sm leading-relaxed">{content}</pre>
        )}
      </div>
    </div>
  );
};

export default ResultCard;
