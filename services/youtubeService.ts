interface TranscriptSegment {
  text: string;
}

/**
 * Extracts the YouTube video ID from various URL formats.
 * @param url The YouTube URL.
 * @returns The video ID or null if not found.
 */
export function extractVideoId(url: string): string | null {
  const regex = /(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|\S*?[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
  const match = url.match(regex);
  return match ? match[1] : null;
}

// Define a type for our proxy configuration
interface ProxyConfig {
    url: string;
    headers?: Record<string, string>;
}

// Define a type for our transcript provider functions
interface TranscriptProvider {
  name: string;
  fetch: (videoId: string, proxy: ProxyConfig) => Promise<string>;
}

// Overhauled the list of CORS proxies to improve reliability. Replaced proxies that were
// inconsistent or required temporary keys with more stable alternatives. This diversification
// maximizes the chances of a successful connection.
const CORS_PROXIES: ProxyConfig[] = [
  { 
    url: 'https://corsproxy.io/?' 
  },
  { 
    url: 'https://api.allorigins.win/raw?url='
  },
  {
    url: 'https://thingproxy.freeboard.io/fetch/'
  },
  { 
    url: 'https://api.codetabs.com/v1/proxy?quest='
  },
];

// List of available transcript providers.
const providers: TranscriptProvider[] = [
  {
    name: 'transcript.lol',
    fetch: async (videoId: string, proxy: ProxyConfig) => {
      const targetUrl = `https://transcript.lol/api/transcript/${videoId}`;
      const proxiedUrl = `${proxy.url}${encodeURIComponent(targetUrl)}`;
      const response = await fetch(proxiedUrl, {
          headers: proxy.headers,
          cache: 'no-store',
          referrerPolicy: 'no-referrer'
      });

      if (!response.ok) {
        const errorText = await response.text().catch(() => 'Could not read error body');
        throw new Error(`Provider 'transcript.lol' failed with status ${response.status}: ${errorText.substring(0, 100)}`);
      }
      
      const responseText = await response.text();
      try {
        const data = JSON.parse(responseText);
        if (!data.transcript) {
          throw new Error("Invalid or empty JSON response from 'transcript.lol'. The video may not have a transcript.");
        }
        return data.transcript;
      } catch (e) {
        // The "Unexpected token 'N', 'Not Found' is not valid JSON" error happens here.
        // We throw a new error to signal that this attempt failed and the loop should continue.
        throw new Error(`Received non-JSON response from 'transcript.lol': "${responseText.substring(0, 100)}"`);
      }
    },
  },
  {
    name: 'youtube-transcript.onrender.com',
    fetch: async (videoId: string, proxy: ProxyConfig) => {
      const targetUrl = `https://youtube-transcript.onrender.com/transcript/${videoId}`;
      const proxiedUrl = `${proxy.url}${encodeURIComponent(targetUrl)}`;
      const response = await fetch(proxiedUrl, {
         headers: proxy.headers,
         cache: 'no-store',
         referrerPolicy: 'no-referrer'
      });

      if (!response.ok) {
        const errorText = await response.text().catch(() => 'Could not read error body');
        throw new Error(`Provider 'youtube-transcript.onrender.com' failed with status ${response.status}: ${errorText.substring(0, 100)}`);
      }

      const responseText = await response.text();
      try {
        const data: TranscriptSegment[] = JSON.parse(responseText);
        if (!data || data.length === 0) {
          throw new Error("Empty transcript from 'youtube-transcript.onrender.com'.");
        }
        return data.map(segment => segment.text).join(' ');
      } catch (e) {
        throw new Error(`Received non-JSON response from 'youtube-transcript.onrender.com': "${responseText.substring(0, 100)}"`);
      }
    },
  },
];

/**
 * Fetches the transcript for a given YouTube video ID by trying multiple services and proxies.
 * @param videoId The ID of the YouTube video.
 * @returns A promise that resolves to the full transcript text.
 */
export async function fetchTranscript(videoId: string): Promise<string> {
  let lastError: Error | null = null;

  for (const provider of providers) {
    for (const proxy of CORS_PROXIES) {
      try {
        console.log(`Attempting transcript fetch with provider '${provider.name}' via proxy '${proxy.url}'...`);
        const transcript = await provider.fetch(videoId, proxy);
        console.log(`Success with provider '${provider.name}' via proxy '${proxy.url}'.`);
        return transcript;
      } catch (error) {
        console.warn(`Provider '${provider.name}' with proxy '${proxy.url}' failed:`, error);
        lastError = error instanceof Error ? error : new Error(String(error));
      }
    }
  }

  // If all combinations have failed, throw a consolidated and more helpful error message.
  console.error("All transcript providers and proxies failed.", lastError);
  
  // This error message is intentionally detailed to guide the user towards solving
  // what is now very likely a client-side issue (ad-blocker, firewall, etc.).
  let finalErrorMessage = "Failed to fetch transcript. The video may not have captions, or all transcript services are temporarily down.";
  if (lastError && lastError.message.toLowerCase().includes('failed to fetch')) {
      finalErrorMessage = `Network error: Failed to fetch transcript.
The app tried multiple different services and proxies, but all of them failed to connect. This strongly suggests an issue with your local network environment.

Please try the following:
1. Check your internet connection.
2. Disable any ad-blockers or privacy-enhancing browser extensions.
3. If you are on a corporate or school network, a firewall might be blocking access.`;
  }
  
  throw new Error(finalErrorMessage);
}