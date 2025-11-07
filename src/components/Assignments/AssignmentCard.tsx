import { useState } from 'react';
import { DateTime } from 'luxon';
import { FileText, Clock, CheckCircle, Upload, Calendar, BookOpen } from 'lucide-react';
import GlassSurface from '@/components/GlassSurface';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { supabase } from '@/lib/supabase-client';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import { cn } from '@/lib/utils';

interface AssignmentCardProps {
  assignment: any;
  submission: any;
  userId: string;
}

export default function AssignmentCard({ assignment, submission, userId }: AssignmentCardProps) {
  const [submitting, setSubmitting] = useState(false);
  const [content, setContent] = useState(submission?.content || '');
  const [file, setFile] = useState<File | null>(null);
  const queryClient = useQueryClient();

  const dueDate = DateTime.fromISO(assignment.due_at);
  const now = DateTime.now();
  const daysUntilDue = Math.ceil(dueDate.diff(now, 'days').days);
  const isOverdue = dueDate < now;
  const isSubmitted = !!submission;

  const handleSubmit = async () => {
    if (!content.trim() && !file) {
      toast.error('Please provide content or upload a file');
      return;
    }

    // Validate file size if file is present (20MB limit for assignments)
    if (file) {
      const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20MB in bytes
      if (file.size > MAX_FILE_SIZE) {
        toast.error('File size must be less than 20MB');
        return;
      }
    }

    setSubmitting(true);

    try {
      let fileUrl = null;

      // Upload file if present
      if (file) {
        const fileExt = file.name.split('.').pop();
        const fileName = `${userId}/${assignment.id}/${Date.now()}.${fileExt}`;
        
        const { error: uploadError } = await supabase.storage
          .from('uploads')
          .upload(fileName, file);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('uploads')
          .getPublicUrl(fileName);

        fileUrl = publicUrl;
      }

      // Create or update submission
      if (isSubmitted) {
        const { error } = await supabase
          .from('submissions')
          .update({
            content,
            file_url: fileUrl || submission.file_url,
            submitted_at: new Date().toISOString(),
          })
          .eq('id', submission.id);

        if (error) throw error;
        toast.success('Submission updated successfully');
      } else {
        const { error } = await supabase
          .from('submissions')
          .insert({
            assignment_id: assignment.id,
            user_id: userId,
            content,
            file_url: fileUrl,
          });

        if (error) throw error;
        toast.success('Assignment submitted successfully');
      }

      queryClient.invalidateQueries({ queryKey: ['user-submissions'] });
      setFile(null);
    } catch (error) {
      console.error('Submission error:', error);
      toast.error('Failed to submit assignment');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* Left card - Assignment Details */}
      <GlassSurface className="lg:col-span-2 p-6 space-y-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <FileText className="w-5 h-5 text-[hsl(var(--course-primary-icon))]" />
              <h3 className="text-xl font-semibold text-foreground">{assignment.title}</h3>
            </div>
            <div className="flex items-center gap-4 text-sm text-foreground/90">
              <div className="flex items-center gap-1">
                <BookOpen className="w-4 h-4" />
                <span>{assignment.lessons.modules.courses.title}</span>
              </div>
              <div className="flex items-center gap-1">
                <span>{assignment.lessons.title}</span>
              </div>
            </div>
          </div>
          <div className="px-3 py-1.5 rounded-lg text-xs font-medium backdrop-blur-sm bg-[hsl(var(--course-primary-solid))] text-foreground border-2 border-foreground">
            {assignment.type}
          </div>
        </div>

        {assignment.description_md && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-slate-700 dark:text-slate-300">Description</h4>
            <div className="prose prose-sm max-w-none text-foreground/70">
              {assignment.description_md}
            </div>
          </div>
        )}

        <div className="pt-2 border-t border-secondary/10">
          <div className="flex items-center gap-2 text-sm">
            <div className="flex items-center gap-2 text-foreground/60">
              <span className="font-medium">Points:</span>
              <span>{assignment.points || 100}</span>
            </div>
          </div>
        </div>
      </GlassSurface>

      {/* Right card - Due Date & Submission */}
      <GlassSurface className="p-6 flex flex-col">
          <div className="space-y-3 flex-1">
          <div className="flex flex-col items-center gap-4">
            <div className={cn(
              "w-14 h-14 rounded-lg flex items-center justify-center",
              isOverdue ? "bg-red-500/20" : "bg-[hsl(var(--course-primary-bg))]"
            )}>
              <Clock className={cn("w-7 h-7", isOverdue ? "text-red-400" : "text-[hsl(var(--course-primary-icon))]")} />
            </div>
            <div className="text-center space-y-2">
              <div className={cn(
                "text-2xl font-bold",
                isOverdue ? "text-red-400" : "text-foreground"
              )}>
                {isOverdue ? `Overdue by ${Math.abs(daysUntilDue)} days` : `Due In ${daysUntilDue} days`}
              </div>
              <div className="text-sm text-[hsl(220,8%,25%)]">
                {dueDate.toFormat('LLL dd, yyyy')}
              </div>
            </div>
          </div>

          {isSubmitted && (
            <div className="flex items-center gap-3 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
              <CheckCircle className="w-5 h-5 text-emerald-400" />
              <div>
                <div className="text-sm font-medium text-emerald-300">Submitted</div>
                <div className="text-xs text-foreground/60">
                  {DateTime.fromISO(submission.submitted_at).toFormat('LLL dd, HH:mm')}
                </div>
              </div>
            </div>
          )}

          {submission?.grade != null && (
            <div className="p-3 rounded-lg bg-[hsl(var(--course-primary-bg))] border border-[hsl(var(--course-primary-accent))]">
              <div className="text-xs text-foreground/60">Grade</div>
              <div className="text-2xl font-bold text-foreground">
                {submission.grade}/{assignment.points || 100}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-3 pt-4">
          <div className="w-1/2 h-0.5 mx-auto border-t-2 border-[hsl(var(--course-primary-accent))] mb-4"></div>
          <h4 className="text-sm font-medium text-foreground text-center">
            {isSubmitted ? 'Update Submission' : 'Submit Assignment'}
          </h4>
          
          <div className="flex flex-col items-center">
            <label className="block text-xs text-foreground/60 mb-1.5 text-center">
              Attach File
            </label>
            <Input
              type="file"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="cursor-pointer text-xs h-9 px-3 py-2 w-56"
            />
            {file && (
              <p className="text-xs text-foreground/60 mt-1">
                Selected: {file.name}
              </p>
            )}
            {submission?.file_url && !file && (
              <a 
                href={submission.file_url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-xs text-foreground hover:underline mt-1 block"
              >
                View submitted file
              </a>
            )}
          </div>

          <div className="flex justify-center">
            <Button
              onClick={handleSubmit}
              disabled={submitting || (!content.trim() && !file)}
              size="sm"
              className="w-56"
            >
              <Upload className="w-3.5 h-3.5 mr-2" />
              {submitting ? 'Submitting...' : isSubmitted ? 'Update Submission' : 'Submit Assignment'}
            </Button>
          </div>

          {submission?.feedback_md && (
            <div className="p-3 rounded-lg bg-secondary/5 border border-secondary/10">
              <div className="text-xs font-medium text-foreground/80 mb-1">Instructor Feedback</div>
              <div className="text-sm text-foreground/70">{submission.feedback_md}</div>
            </div>
          )}
        </div>
      </GlassSurface>
    </div>
  );
}
