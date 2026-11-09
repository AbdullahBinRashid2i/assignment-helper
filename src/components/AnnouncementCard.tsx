import React from 'react';
import { Clock, Sparkles, BookOpen } from 'lucide-react';
import { Announcement } from '../types';

interface AnnouncementCardProps {
  announcement: Announcement;
  onOpenDigest: (announcement: Announcement) => void;
}

export const AnnouncementCard: React.FC<AnnouncementCardProps> = ({
  announcement,
  onOpenDigest,
}) => {
  const formattedDate = new Date(announcement.updateTime).toLocaleDateString([], {
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="bg-white dark:bg-slate-800 border border-stone-200 dark:border-slate-700/80 rounded-xl p-5 shadow-xs space-y-3 hover:border-stone-300 dark:hover:border-slate-600 transition-colors">
      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-700 dark:text-slate-300">
            {announcement.courseName}
          </span>
          <span>·</span>
          <span>{formattedDate}</span>
        </div>

        <button
          onClick={() => onOpenDigest(announcement)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900 border border-emerald-200 dark:border-emerald-800 rounded-lg transition-colors cursor-pointer"
        >
          <Clock className="w-3.5 h-3.5" />
          <span>60s Digest</span>
        </button>
      </div>

      <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 line-clamp-3 leading-relaxed whitespace-pre-wrap">
        {announcement.text}
      </p>
    </div>
  );
};
