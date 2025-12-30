
export interface Team {
  name: string;
  badge: string;
}

export interface APIMatch {
  id: string;
  title: string;
  category: string;
  date: number;
  popular: boolean;
  teams?: {
    home?: Team;
    away?: Team;
  };
}

export interface Stream {
  id: string;
  streamNo: number;
  language: string;
  hd: boolean;
  embedUrl: string;
  source: string;
}

export interface MatchDetail extends APIMatch {
  sources: Stream[];
}

export interface Sport {
  id: string;
  name: string;
}

export type ViewMode = 'all' | 'popular' | 'live' | 'today';

export type AppRoute = 'dashboard' | 'schedules' | 'live-tv' | 'news' | 'match-detail' | 'control-panel';
