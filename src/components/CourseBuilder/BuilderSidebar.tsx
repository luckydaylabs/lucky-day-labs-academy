import { BookOpen, FolderOpen, ClipboardList } from 'lucide-react';
import GlassSurface from '@/components/GlassSurface';
import CourseMetadataForm from './CourseMetadataForm';
import SectionBuilder from './SectionBuilder';
import AssignmentBuilder from './AssignmentBuilder';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

export default function BuilderSidebar() {
  return (
    <div className="h-full overflow-y-auto pr-4">
      <GlassSurface className="p-6">
        <Accordion type="single" collapsible defaultValue="metadata" className="space-y-2">
          <AccordionItem value="metadata" className="border-none">
            <AccordionTrigger className="hover:no-underline">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-[hsl(var(--course-primary-icon))]" />
                <span className="font-semibold">Course Info</span>
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <CourseMetadataForm />
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="sections" className="border-none">
            <AccordionTrigger className="hover:no-underline">
              <div className="flex items-center gap-2">
                <FolderOpen className="w-5 h-5 text-[hsl(var(--course-primary-icon))]" />
                <span className="font-semibold">Lessons</span>
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <SectionBuilder />
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="assignments" className="border-none">
            <AccordionTrigger className="hover:no-underline">
              <div className="flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-[hsl(var(--course-primary-icon))]" />
                <span className="font-semibold">Assignments</span>
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <AssignmentBuilder />
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </GlassSurface>
    </div>
  );
}
