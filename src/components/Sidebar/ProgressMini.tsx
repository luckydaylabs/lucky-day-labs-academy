import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase-client';
import { useAuth } from '@/hooks/useAuth';
import { TrendingUp } from 'lucide-react';

export default function ProgressMini() {
  const { user } = useAuth();

  const { data: progress } = useQuery({
    queryKey: ['user-progress', user?.id],
    queryFn: async () => {
      if (!user) return null;

      // Get total lessons
      const { count: totalLessons } = await supabase
        .from('lessons')
        .select('*', { count: 'exact', head: true });

      // Get completed lessons
      const { count: completedLessons } = await supabase
        .from('lesson_completions')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id);

      const percentage = totalLessons ? Math.round(((completedLessons || 0) / totalLessons) * 100) : 0;

      return {
        totalLessons: totalLessons || 0,
        completedLessons: completedLessons || 0,
        percentage,
      };
    },
    enabled: !!user,
  });

  if (!progress) return null;

  return (
    <div>
      <h3 className="text-sm font-semibold mb-3 text-foreground uppercase tracking-wide flex items-center gap-2">
        <TrendingUp className="w-4 h-4" />
        Course Progress
      </h3>

      <div className="p-4 rounded-lg bg-[#F8F5E9]/75 border border-gray-200 text-black">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium">Course Progress</span>
          <span className="text-sm font-bold text-primary">{progress.percentage}%</span>
        </div>

        <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-primary to-secondary transition-all duration-500"
            style={{ width: `${progress.percentage}%` }}
          />
        </div>

        <div className="mt-2 text-xs text-gray-700">
          {progress.completedLessons} of {progress.totalLessons} lessons completed
        </div>
      </div>
    </div>
  );
}
