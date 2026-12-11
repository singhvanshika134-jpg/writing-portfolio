// Vanshika Singh: curriculum vitae (from Vanshika_Singh_Resume_2026.pdf), structured.

/** Two-line profile that opens the PDF resume, aimed at writing / editorial roles. */
export const summary =
  'Copywriter and content writer who spends an unreasonable amount of time on three-word taglines. Spec work spans brand naming, B2B website copy and a social campaign for Whisper. Trained in the <em>Bangalore Mirror</em> newsroom, where deadlines came daily and every fact got checked. B.A. (Honours) Communicative English, Mount Carmel College.';
export const experience = [
  {
    role: 'Exhibition Sales Assistant',
    kind: 'Freelance',
    org: 'Homegrown brands, Bengaluru',
    month: 'May',
    year: '2025',
    period: 'May 2025 – Present',
    place: 'Bengaluru, Karnataka',
    icon: 'Store',
    points: [
      'Promote products and communicate brand stories to customers through direct engagement.',
      'Represent homegrown brands at major flea markets and exhibitions across Bengaluru.',
      'Support sales activities and customer interactions in high-footfall event environments.',
    ],
    with: ['Namu Recommends', 'Sunday Soul Sante', 'A Hundred Hands', 'Go Swadeshi'],
  },
  {
    role: 'Journalism Intern',
    kind: 'Newsroom',
    org: 'Bangalore Mirror',
    month: 'Oct',
    year: '2024',
    period: 'Oct 2024 – Nov 2024',
    place: 'Bengaluru, Karnataka',
    icon: 'Newspaper',
    highlight: true,
    points: [
      'Researched, fact-checked, and wrote bylined news features and local stories for a daily newspaper.',
      'Conducted interviews, edited copy, and supported editorial workflows to meet daily publication deadlines.',
    ],
    link: { href: '/work/doddakallasandra-roads/', label: 'Read her Bangalore Mirror report', byline: '“Civic Neglect Turns Doddakallasandra Roads Into Dangerous Traps During Rains”' },
  },
  {
    role: 'Part-Time Associate',
    kind: 'Charity thrift store',
    org: 'The Preloved Co.',
    month: 'Sep',
    year: '2024',
    period: 'Sep 2024 – Apr 2025',
    place: 'Bengaluru, Karnataka',
    icon: 'HeartHandshake',
    points: [
      'Assisted in daily operations and supported fundraising initiatives for a charity-based thrift store.',
      'Coordinated event stalls and logistics to drive customer engagement during community events.',
      'Promoted sustainability and social impact initiatives to raise public awareness.',
    ],
  },
  {
    role: 'Fundraising Intern',
    kind: 'With WeLive Foundation',
    org: 'Project-18',
    month: 'Aug',
    year: '2024',
    period: 'Aug 2024 – Oct 2024',
    place: 'Bengaluru, Karnataka',
    icon: 'HandHelping',
    points: [
      'Collaborated with WeLive Foundation to plan fundraising initiatives and manage stakeholder communications and outreach.',
      'Coordinated project documentation and assisted with day-to-day operational planning to keep initiatives on track.',
    ],
  },
];

export const education = [
  {
    degree: 'B.A. (Honours) Communicative English',
    school: 'Mount Carmel College Autonomous',
    period: '2022 – 2026',
    place: 'Bengaluru, Karnataka',
    art: 'college',
    subjects: ['Journalism & Reporting', 'Media Studies', 'Creative Writing', 'Communication Theory', 'Literary Studies', 'Editing and Research'],
  },
  {
    degree: 'Class XII (CBSE)',
    school: 'Jawahar Vidya Mandir',
    period: '2020 – 2022',
    place: 'Ranchi, Jharkhand',
    art: 'school',
    score: 93,
  },
];

export const skills = [
  {
    group: 'Writing & Communication',
    items: [
      { label: 'Copywriting', icon: 'Type' },
      { label: 'Brand Naming & Positioning', icon: 'Tag' },
      { label: 'Content Writing', icon: 'PenLine' },
      { label: 'News & Feature Writing', icon: 'Newspaper' },
      { label: 'Copy Editing', icon: 'SpellCheck' },
      { label: 'Proofreading', icon: 'Search' },
      { label: 'Research & Fact-checking', icon: 'FileSearch' },
      { label: 'Interviewing', icon: 'MicVocal' },
      { label: 'Script & Creative Writing', icon: 'Clapperboard' },
    ],
  },
  {
    group: 'Media & Content Creation',
    items: [
      { label: 'Photography', icon: 'Camera' },
      { label: 'Videography', icon: 'Video' },
      { label: 'Canva', icon: 'Palette' },
      { label: 'Subtitling', icon: 'Captions' },
    ],
  },
  {
    group: 'Professional Skills',
    items: [
      { label: 'Event Coordination', icon: 'CalendarDays' },
      { label: 'Fundraising', icon: 'HandHeart' },
      { label: 'Community Outreach', icon: 'Users' },
      { label: 'Customer Relations', icon: 'MessagesSquare' },
      { label: 'Sales & Marketing', icon: 'Megaphone' },
    ],
  },
];

export const leadership = [
  { text: 'Reported and edited content for the college magazine, 2023–2024.', icon: 'Newspaper' },
  { text: "Organized and exhibited artwork in <em>Draw Until You Disappear</em>.", icon: 'Frame' },
  { text: 'Volunteered for CommE Live 2022, 2023 and 2024.', icon: 'HandHelping' },
  { text: 'Co-wrote and performed an original poetry piece at CommE Live 2023.', icon: 'Mic' },
  { text: 'Created a booklet on school nostalgia, built from collected stories.', icon: 'NotebookPen' },
  { text: "Designed and conducted <em>Look Up</em>, a birdwatching workshop.", icon: 'Binoculars' },
];

export const interests = [
  { label: 'Literature', icon: 'BookOpen' },
  { label: 'Poetry', icon: 'Feather' },
  { label: 'Photography', icon: 'Camera' },
  { label: 'Birdwatching', icon: 'Bird' },
  { label: 'Music', icon: 'Music' },
];
