/**
 * Every word and link on the site lives here. Change this file, not the components.
 * Rule of the house: nothing goes in unless it is true.
 */

export const site = {
  name: 'BrikaByte',
  title: 'BrikaByte: software with a proper filling',
  description:
    'BrikaByte is a group of friends who build apps, automate dull jobs and work in the open.',
  repo: 'https://github.com/BrikaByte/BrikaByte',
  email: 'brikabyte@gmail.com',
};

/** Real, working links only. Add a social account here and it appears at the foot of the page. */
export const contactLinks: { label: string; href: string }[] = [
  { label: site.email, href: `mailto:${site.email}` },
  { label: 'BrikaByte on GitHub', href: 'https://github.com/BrikaByte' },
];

export const nav = [
  { label: 'What we do', href: '#services' },
  { label: 'Projects', href: '#projects' },
  { label: 'Contact', href: '#contact' },
  { label: 'GitHub', href: 'https://github.com/BrikaByte' },
];

export const hero = {
  heading: 'We make software with a proper filling.',
  text: "BrikaByte is a group of friends who build apps, automate dull jobs and work in the open. We're named after brik, a Tunisian pastry: thin crisp sheet, good things folded inside.",
  action: 'Open the brik',
};

/** Clockwise from the top left corner of the brik. `found` is said when the corner opens. `glyph` is an 8 by 8 pixel drawing. */
export const services: {
  id: string; name: string; line: string; detail: string; found: string;
  link?: { label: string; href: string }; glyph: string[];
}[] = [
  {
    id: 'apps',
    name: 'App development',
    line: 'We build apps for the web and for phones.',
    detail:
      "Tell us what people need to get done and we'll work out the screens, the code and the bits nobody sees. If a simple web page would do the job, we'll say so.",
    found: 'A whole phone in there. Mind your teeth.',
    glyph: ['.######.', '.#....#.', '.#....#.', '.#....#.', '.#....#.', '.######.', '.##..##.', '.######.'],
  },
  {
    id: 'automation',
    name: 'Automation',
    line: 'We get computers to do the boring bits.',
    detail:
      'Copying between spreadsheets, renaming files, sending the same message every Monday. If you do it the same way every time, a script can probably do it for you.',
    found: 'A cog. It turns itself.',
    glyph: ['..####.#', '.#....##', '#....###', '#.......', '.......#', '###....#', '##....#.', '#.####..'],
  },
  {
    id: 'open-source',
    name: 'Open source',
    line: 'We share code where we can.',
    detail:
      'Read it, learn from it, or tell us what we got wrong. Bug reports are a form of friendship.',
    found: 'Parsley, in brackets.',
    link: { label: 'The code for this page is a start.', href: site.repo },
    glyph: ['..#..#..', '.##..##.', '##....##', '#......#', '#......#', '##....##', '.##..##.', '..#..#..'],
  },
  {
    id: 'services',
    name: 'Digital services',
    line: 'We set up and tidy the tools around your work.',
    detail:
      'Websites, domains, hosting, and getting one tool to talk to another. The useful, unglamorous stuff.',
    found: 'A plug. Somebody had to find the socket.',
    glyph: ['.#....#.', '.#....#.', '########', '########', '.######.', '..####..', '...##...', '...##...'],
  },
];

export const brik = {
  heading: "What's inside",
  intro: 'Four corners, four things we do. Pull one open.',
  status: {
    closed: 'Go on, pull a corner.',
    some: "Careful, there's an egg in there.",
    all: "That's everything. No secret menu.",
  },
};

export const approach = {
  heading: 'How we fold it',
  intro: 'Good brik takes a few steps in the right order. So does software. Press a drawing to do that step yourself.',
  steps: [
    { name: 'Understand', text: 'You explain the problem. We ask questions, including the obvious ones.' },
    { name: 'Explore', text: "We try a few ideas while they're still cheap to throw away." },
    { name: 'Design', text: 'We choose one and work out how it looks, reads and behaves.' },
    { name: 'Build', text: 'We make it in small pieces, so you can see it taking shape.' },
    { name: 'Test', text: 'We poke it until it leaks, then fix the leak.' },
    { name: 'Release', text: 'We put it out there, watch how it holds up and mend what needs mending.' },
  ],
};

/** One plate per project. Add an entry and another plate is laid. */
export const projects: { name: string; text: string; link: { label: string; href: string } }[] = [
  {
    name: 'This website',
    text: 'One page, one moustache and a pastry that opens.',
    link: { label: 'Read the code', href: site.repo },
  },
];

export const projectsIntro = {
  heading: 'On the plate',
  text: "Just this for now. We're a new studio, so the first thing on the plate is the website you're reading.",
  aside: "More plates when there's something worth serving.",
};

export const about = {
  heading: "We're friends who like making things with computers, so we gave the habit a name.",
  text: 'BrikaByte is where we build apps, try odd ideas and learn in public. The brik is Tunisian, the bytes go anywhere.',
};

export const contact = {
  heading: 'Got something to fill?',
  text: "Tell us what you're trying to make, fix or stop doing by hand. A rough idea is fine.",
  kind: 'What kind of thing is it?',
  unsure: 'Not sure yet',
  need: 'What do you need?',
  action: 'Write it up on GitHub',
  note: "This opens a draft issue on GitHub. You'll need an account, and issues are public. No account, or something private? Email",
  empty: 'Add a few words first, even rough ones.',
  fallback: 'Open a blank issue instead',
  long: "That's too long for GitHub to take in one go. Shorten it, or open a blank issue and paste it there.",
  sent: "A GitHub tab should have opened with your draft. It isn't sent until you submit it there.",
};

export const footer = 'Made by friends, best served warm.';

export const notFound = {
  heading: "Nobody folded this page.",
  text: "The page you wanted isn't here.",
  action: 'Back to the table',
};
