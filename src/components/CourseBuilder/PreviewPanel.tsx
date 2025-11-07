import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BookOpen, ClipboardList, Maximize2 } from 'lucide-react';
import GlassSurface from '@/components/GlassSurface';
import PreviewLessons from './PreviewLessons';
import PreviewAssignments from './PreviewAssignments';
import { Button } from '@/components/ui/button';

export default function PreviewPanel() {
  return (
    <div className="h-full flex flex-col">
      <GlassSurface className="flex-1 flex flex-col p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-foreground">Live Preview</h3>
          <Button variant="outline" size="sm">
            <Maximize2 className="w-4 h-4 mr-2" />
            Fullscreen
          </Button>
        </div>

        <Tabs defaultValue="lessons" className="flex-1 flex flex-col">
          <TabsList className="w-full justify-start mb-4">
            <TabsTrigger value="lessons" className="flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              Lessons View
            </TabsTrigger>
            <TabsTrigger value="assignments" className="flex items-center gap-2">
              <ClipboardList className="w-4 h-4" />
              Assignments View
            </TabsTrigger>
          </TabsList>

          <TabsContent value="lessons" className="flex-1 overflow-hidden mt-0">
            <PreviewLessons />
          </TabsContent>

          <TabsContent value="assignments" className="flex-1 overflow-hidden mt-0">
            <PreviewAssignments />
          </TabsContent>
        </Tabs>
      </GlassSurface>
    </div>
  );
}
