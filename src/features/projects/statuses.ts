type Status = { name: string; meaning: string; dot: string; older?: boolean };

/** In the order they're shown. "Older" ones stay hidden until someone asks for them. */
export const STATUSES: Status[] = [
  { name: 'Live', meaning: 'Working and in use', dot: 'bg-emerald-500' },
  { name: 'Ongoing', meaning: 'Being built', dot: 'bg-sky-500' },
  { name: 'Broken', meaning: 'Released, but not working', dot: 'bg-red-500' },
  { name: 'On hold', meaning: 'Unfinished, and work has stopped for now', dot: 'bg-amber-500' },
  { name: 'Experimental', meaning: 'Tryouts that were never released', dot: 'bg-violet-500' },
  { name: 'Unclear', meaning: 'Someone still has to confirm', dot: 'bg-pink-500' },
  { name: 'Finished', meaning: 'Done, or the event is over', dot: 'bg-neutral-500' },
  { name: 'Replaced', meaning: 'Something newer does its job', dot: 'bg-neutral-500', older: true },
  {
    name: 'Archived',
    meaning: 'Old projects, kept for reference',
    dot: 'bg-neutral-500',
    older: true,
  },
  { name: 'Never started', meaning: 'No real code', dot: 'bg-neutral-500', older: true },
];

export const TYPES = [
  'App',
  'Website',
  'Service',
  'Developer tool',
  'Infrastructure',
  'Event',
  'Training',
  'Unknown',
];

export const isOlder = (status: string) =>
  STATUSES.some(({ name, older }) => name === status && older === true);
