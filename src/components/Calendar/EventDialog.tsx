import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CalendarEvent } from '@/pages/Calendar';
import { format } from 'date-fns';

interface EventDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  event: CalendarEvent | null;
  isCreating: boolean;
  onSave: (data: Partial<CalendarEvent>) => void;
  onDelete: () => void;
}

export default function EventDialog({ open, onOpenChange, event, isCreating, onSave, onDelete }: EventDialogProps) {
  const [formData, setFormData] = useState<Partial<CalendarEvent>>({
    title: '',
    description: '',
    type: 'class',
    starts_at: '',
    ends_at: '',
  });

  useEffect(() => {
    if (event && !isCreating) {
      setFormData({
        title: event.title,
        description: event.description,
        type: event.type,
        starts_at: event.starts_at,
        ends_at: event.ends_at,
      });
    } else {
      const now = new Date();
      const startTime = format(now, "yyyy-MM-dd'T'HH:mm");
      const endTime = format(new Date(now.getTime() + 60 * 60 * 1000), "yyyy-MM-dd'T'HH:mm");
      
      setFormData({
        title: '',
        description: '',
        type: 'class',
        starts_at: startTime,
        ends_at: endTime,
      });
    }
  }, [event, isCreating, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{isCreating ? 'Create Event' : 'Event Details'}</DialogTitle>
          <DialogDescription>
            {isCreating ? 'Add a new event to the course calendar' : 'View and edit event details'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Event title"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="type">Type</Label>
            <Select
              value={formData.type}
              onValueChange={(value) => setFormData({ ...formData, type: value as CalendarEvent['type'] })}
            >
              <SelectTrigger id="type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="class">Class Session</SelectItem>
                <SelectItem value="deadline">Assignment Deadline</SelectItem>
                <SelectItem value="office_hours">Office Hours</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="starts_at">Start Time</Label>
              <Input
                id="starts_at"
                type="datetime-local"
                value={formData.starts_at ? format(new Date(formData.starts_at), "yyyy-MM-dd'T'HH:mm") : ''}
                onChange={(e) => setFormData({ ...formData, starts_at: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="ends_at">End Time</Label>
              <Input
                id="ends_at"
                type="datetime-local"
                value={formData.ends_at ? format(new Date(formData.ends_at), "yyyy-MM-dd'T'HH:mm") : ''}
                onChange={(e) => setFormData({ ...formData, ends_at: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description (Optional)</Label>
            <Textarea
              id="description"
              value={formData.description || ''}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Event description"
              rows={3}
            />
          </div>

          <DialogFooter>
            {!isCreating && (
              <Button type="button" variant="destructive" onClick={onDelete}>
                Delete
              </Button>
            )}
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">
              {isCreating ? 'Create' : 'Save'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
