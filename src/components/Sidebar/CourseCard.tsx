import { BookOpen } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

interface CourseCardProps {
  title: string;
  heroImage?: string | null;
  progress?: number;
  themeColor: string;
  isPlaceholder?: boolean;
  className?: string;
}

export default function CourseCard({ 
  title, 
  heroImage, 
  progress = 0, 
  themeColor,
  isPlaceholder = false,
  className = ''
}: CourseCardProps) {
  const bgColor = isPlaceholder 
    ? 'bg-muted/40' 
    : `hsl(${themeColor} / 0.95)`;

  const borderColor = isPlaceholder
    ? 'border-muted/30'
    : `hsl(${themeColor} / 0.3)`;

  return (
    <div 
      className={`w-full backdrop-blur-md rounded-xl p-2.5 border transition-all ${className}`}
      style={!isPlaceholder ? {
        backgroundColor: bgColor,
        borderColor: `hsl(${themeColor} / 0.3)`
      } : undefined}
    >
      {/* Thumbnail - reduced size */}
      {isPlaceholder ? (
        <div className="w-4/5 mx-auto aspect-video rounded-lg bg-gradient-to-br from-muted/40 to-muted/20 flex items-center justify-center mb-2">
          <BookOpen className="w-5 h-5 text-muted-foreground/50" />
        </div>
      ) : heroImage ? (
        <div className="w-4/5 mx-auto aspect-video rounded-lg overflow-hidden mb-2">
          <img 
            src={heroImage} 
            alt={title}
            className="w-full h-full object-cover"
          />
        </div>
      ) : (
        <div className="w-4/5 mx-auto aspect-video rounded-lg bg-gradient-to-br from-white/10 to-white/5 flex items-center justify-center mb-2">
          <BookOpen className="w-5 h-5 text-white/80" />
        </div>
      )}

      {/* Title - reduced spacing */}
      <div className="mb-1.5 min-h-[2rem]">
        <h3 className={`text-xs font-semibold text-left line-clamp-2 ${
          isPlaceholder ? 'text-muted-foreground' : 'text-foreground'
        }`}>
          {title}
        </h3>
      </div>

      {/* Progress Bar - more compact */}
      <div className="space-y-0.5">
        <div className="flex items-center justify-between text-[10px]">
          <span className={isPlaceholder ? 'text-muted-foreground/60' : 'text-foreground'}>
            Progress
          </span>
          <span className={`font-medium ${isPlaceholder ? 'text-muted-foreground/60' : 'text-foreground'}`}>
            {progress}%
          </span>
        </div>
        <Progress 
          value={progress} 
          className={`h-1 ${
            isPlaceholder 
              ? 'bg-muted/20 [&>div]:bg-muted/40' 
              : 'bg-white/20 [&>div]:bg-white/80'
          }`} 
        />
      </div>
    </div>
  );
}
