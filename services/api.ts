
import { APIMatch, MatchDetail, Stream } from '../types';
import { GoogleGenAI } from "@google/genai";

const BASE_URL = 'https://livesport.su/api';

const findArray = (data: any): any[] => {
  if (Array.isArray(data)) return data;
  if (data && typeof data === 'object') {
    for (const key in data) {
      if (Array.isArray(data[key])) return data[key];
    }
  }
  return [];
};

export const apiService = {
  async getSports(): Promise<any[]> {
    try {
      const response = await fetch(`${BASE_URL}/sports`);
      if (!response.ok) throw new Error('Failed to fetch sports');
      const data = await response.json();
      return findArray(data);
    } catch (err) {
      console.error('getSports error:', err);
      return [];
    }
  },

  async getMatches(category?: string, filter: 'all' | 'popular' | 'live' | 'today' = 'all'): Promise<APIMatch[]> {
    try {
      let url = `${BASE_URL}/matches`;
      
      // If we have a category, we fetch from category endpoint and filter client-side
      // because the API endpoints like /matches/live are global.
      if (category && category !== 'all') {
        url += `/${category}`;
      } else {
        // Only use filter endpoints if no category is selected
        if (filter === 'live') url += '/live';
        else if (filter === 'popular') url += '/popular';
        else if (filter === 'today') url += '/all-today';
      }

      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to fetch matches');
      const data = await response.json();
      let matches = findArray(data);

      // Client-side filtering enhancement if category was selected
      if (category && category !== 'all' && filter !== 'all') {
        const now = Date.now();
        if (filter === 'popular') {
          matches = matches.filter(m => m.popular);
        } else if (filter === 'live') {
          // Approximate live as today's matches or explicit flag if available
          matches = matches.filter(m => m.popular || Math.abs(m.date - now) < 7200000); // within 2 hours
        } else if (filter === 'today') {
          const today = new Date().toDateString();
          matches = matches.filter(m => new Date(m.date).toDateString() === today);
        }
      }

      return matches;
    } catch (err) {
      console.error('getMatches error:', err);
      return [];
    }
  },

  async getMatchDetail(id: string): Promise<MatchDetail> {
    try {
      const response = await fetch(`${BASE_URL}/matches/${id}/detail`);
      if (!response.ok) throw new Error('Failed to fetch match detail');
      const data = await response.json();
      
      let detail: any = data;

      if (Array.isArray(data)) {
        return { id, title: 'Broadcast Session', sources: data } as any;
      }

      if (data && typeof data === 'object') {
        if (!Array.isArray(data.sources)) {
          const possibleKeys = ['sources', 'streams', 'data', 'links', 'matches'];
          for (const key of possibleKeys) {
            if (Array.isArray(data[key])) {
              detail.sources = data[key];
              break;
            }
          }
        }

        if (!Array.isArray(detail.sources)) {
          for (const key in data) {
            if (data[key] && typeof data[key] === 'object' && Array.isArray(data[key].sources)) {
              detail = data[key];
              break;
            }
          }
        }
      }

      if (!detail.sources || !Array.isArray(detail.sources)) {
        detail.sources = findArray(data).filter(s => s && s.embedUrl);
      }
      
      return detail as MatchDetail;
    } catch (err) {
      console.error('getMatchDetail fetch error:', err);
      throw err;
    }
  },

  async getAIAnalysis(prompt: string) {
    // Correctly initialize GoogleGenAI with process.env.API_KEY directly.
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        systemInstruction: "You are a professional sports analyst. Provide concise, exciting, and factual answers grounded in search data.",
      },
    });

    return {
      text: response.text,
      // Extract grounding sources for display as per guidelines.
      sources: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
    };
  }
};
