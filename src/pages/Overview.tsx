import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase-client';
import { useAuth } from '@/hooks/useAuth';
import { BookOpen, Calendar, CheckCircle } from 'lucide-react';

export default function Overview() {
  const { user } = useAuth();

  const { data: stats } = useQuery({
    queryKey: ['overview-stats', user?.id],
    queryFn: async () => {
      const { count: totalLessons } = await supabase
        .from('lessons')
        .select('*', { count: 'exact', head: true });

      const { count: completedLessons } = await supabase
        .from('lesson_completions')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user!.id);

      const { data: upcomingAssignments } = await supabase
        .from('assignments')
        .select('*')
        .gte('due_at', new Date().toISOString())
        .order('due_at', { ascending: true })
        .limit(3);

      return { totalLessons, completedLessons, upcomingAssignments };
    },
    enabled: !!user,
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-foreground">
          Welcome back!
        </h2>
        <p className="text-foreground mt-2">Continue your vibe coding journey</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-[#F8F5E9]/75 border border-gray-200 p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-primary" />
            </div>
            <div>
              <div className="text-2xl font-bold text-black">{stats?.totalLessons || 0}</div>
              <div className="text-sm text-black">Total Lessons</div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-[#F8F5E9]/75 border border-gray-200 p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-secondary/20 flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-secondary" />
            </div>
            <div>
              <div className="text-2xl font-bold text-black">{stats?.completedLessons || 0}</div>
              <div className="text-sm text-black">Completed</div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-[#F8F5E9]/75 border border-gray-200 p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-accent/20 flex items-center justify-center">
              <Calendar className="w-6 h-6 text-accent" />
            </div>
            <div>
              <div className="text-2xl font-bold text-black">{stats?.upcomingAssignments?.length || 0}</div>
              <div className="text-sm text-black">Due Soon</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
