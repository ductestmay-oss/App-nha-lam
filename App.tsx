import React, { useState, useCallback } from 'react';
import { generateChapters, generateKeywords } from './services/geminiService';
import ResultCard from './components/ResultCard';
import YouTubeIcon from './components/icons/YouTubeIcon';

export default function App(): React.ReactElement {
  const [transcript, setTranscript] = useState<string>('');
  const [chapters, setChapters] = useState<string>('');
  const [keywords, setKeywords] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = useCallback(async () => {
    if (!transcript.trim()) {
      setError('Vui lòng dán bản chép lời video.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setChapters('');
    setKeywords('');

    try {
      const [chaptersResult, keywordsResult] = await Promise.all([
        generateChapters(transcript),
        generateKeywords(transcript)
      ]);
      setChapters(chaptersResult);
      setKeywords(keywordsResult);
    } catch (e) {
      console.error(e);
      const errorMessage = e instanceof Error ? e.message : 'Đã xảy ra lỗi không xác định.';
      setError(`Phân tích thất bại: ${errorMessage}`);
    } finally {
      setIsLoading(false);
    }
  }, [transcript]);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
        <header className="text-center mb-10">
          <div className="flex justify-center items-center gap-4 mb-4">
            <YouTubeIcon className="h-16 w-16 text-red-500" />
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white">
              Trợ lý AI cho YouTube
            </h1>
          </div>
          <p className="text-lg text-slate-400">
            Tạo chương và từ khóa SEO từ bản chép lời của video.
          </p>
        </header>

        <main>
          <div className="bg-slate-800/60 backdrop-blur-sm rounded-2xl shadow-2xl shadow-slate-950/50 p-6 mb-8 border border-slate-700">
            <h2 className="text-2xl font-semibold mb-4 text-white">1. Dán bản chép lời video</h2>
            <div className="relative">
              <textarea
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                placeholder="Dán toàn bộ bản chép lời của video vào đây..."
                className="w-full p-4 bg-slate-900 border border-slate-700 rounded-lg text-slate-300 placeholder-slate-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 min-h-[200px] font-mono"
                aria-label="Bản chép lời video"
              />
            </div>
            <button
              onClick={handleAnalyze}
              disabled={isLoading}
              className="mt-6 w-full flex justify-center items-center gap-2 bg-blue-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-blue-500 disabled:bg-slate-600 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-blue-500/50"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Đang phân tích...
                </>
              ) : (
                '✨ Phân tích bản chép lời'
              )}
            </button>
            {error && <p className="text-red-400 mt-4 text-center">{error}</p>}
          </div>

          {(chapters || keywords || isLoading) && (
             <div className="space-y-8">
                <ResultCard title="Chương được tạo" content={chapters} isLoading={isLoading && !chapters} />
                <ResultCard title="Từ khóa SEO" content={keywords} isLoading={isLoading && !keywords} />
             </div>
          )}
        </main>
      </div>
    </div>
  );
}