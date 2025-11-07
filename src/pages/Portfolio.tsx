import { Briefcase } from 'lucide-react';
import { AspectRatio } from '@/components/ui/aspect-ratio';

export default function Portfolio() {
  return (
    <div className="h-full overflow-y-auto pb-6">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div className="flex-1">
          <h1 className="text-4xl font-bold text-foreground mb-2">Portfolio</h1>
          <p className="text-lg text-foreground">Your achievements and completed work</p>
        </div>
        
        {/* Icon Thumbnail */}
        <div className="w-40 flex-shrink-0">
          <AspectRatio ratio={16 / 9}>
            <div className="w-full h-full rounded-xl bg-[hsl(var(--course-primary))]/20 flex items-center justify-center border-2 border-black">
              <Briefcase className="w-12 h-12 text-[hsl(var(--course-primary))]" />
            </div>
          </AspectRatio>
        </div>
      </div>

      <div className="rounded-2xl bg-[#F8F5E9]/75 border border-gray-200 p-8">
        <div className="text-center py-12">
          <p className="text-black text-lg">Portfolio content coming soon</p>
        </div>
      </div>
    </div>
  );
}
