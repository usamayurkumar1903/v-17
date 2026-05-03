import type { EmailFormData, ExperienceDuration, GeneratedEmail, Suggestion, Tone, EmailTag, EmploymentType } from '@/types';

// ─── Utility ──────────────────────────────────────────────────────────────────
function pick<T>(arr: T[], seed: number): T {
  return arr[Math.abs(seed) % arr.length];
}

function interpolate(tpl: string, vars: Record<string, string>): string {
  return tpl.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? k);
}

// ─── Subject lines — 8 per tone, tag-aware ────────────────────────────────────
const SUBJECTS: Record<Tone, Record<EmailTag, string[]>> = {
  professional: {
    job: [
      '{role} Application — {name}',
      'Experienced {role} | {name}',
      'Application for {role} at {company}',
      'Re: {role} Opening at {company} — {name}',
      '{name} — {role} Candidate',
      '{role} Interest — {company}',
      'Formal Application: {role} at {company}',
      'Reaching Out: {role} Position',
    ],
    internship: [
      '{role} Internship Application — {name}',
      'Internship Interest: {role} at {company}',
      'Aspiring {role} Intern — {name}',
      '{company} {role} Internship — {name}',
      'Internship Application: {name}',
      '{role} Intern Candidate | {name}',
      'Application: {role} Internship at {company}',
      '{name} — {role} Internship',
    ],
    freelance: [
      '{role} Services — {name}',
      'Freelance {role} Proposal | {name}',
      'Proposal: {role} for {company}',
      '{name} — Freelance {role}',
      '{role} Partnership Opportunity',
      'Collaboration Inquiry: {role}',
      'Freelance {role} Availability — {name}',
      '{company} × {name}: {role}',
    ],
  },
  friendly: {
    job: [
      'Excited about the {role} role at {company} 🚀',
      'Would love to join {company} as {role}!',
      'Hi! {role} candidate here — {name}',
      '{company} + {name} for {role}?',
      'Reaching out about {role} at {company}',
      'A quick note about the {role} opening',
      'Genuine interest in {company}\'s {role} role',
      '{name} here — big fan of {company}!',
    ],
    internship: [
      'Would love to intern at {company}! — {name}',
      'Excited to learn from {company} as {role}',
      'Internship interest at {company} — {name}',
      'Hi {company}! Aspiring {role} here',
      'Keen to grow at {company} — {role} intern',
      'Can I intern with your team? — {name}',
      'Huge fan of {company}, aspiring {role}',
      '{name}: {role} intern hopeful',
    ],
    freelance: [
      'Freelance {role} who loves what {company} does!',
      'Can I help {company} with {role}? — {name}',
      'Quick intro: {name}, freelance {role}',
      'Let\'s build something together — {name}',
      'Freelance {role} inquiry from {name}',
      '{company} × {name} — could be a great fit!',
      'Hi {company} — freelance {role} idea',
      'A {role} who\'s genuinely excited about {company}',
    ],
  },
  bold: {
    job: [
      'The {role} at {company} — here\'s why I\'m the one',
      'Hire me for {role} at {company}: no fluff, just results',
      '{role} @ {company} — your search ends here',
      'I\'ll transform {company}\'s {role} function',
      '{name} for {role} — results-first candidate',
      'Stop searching: your {role} is here',
      '{company} needs this {role}. That\'s me.',
      'Direct application: {role} at {company}',
    ],
    internship: [
      'The intern who will actually ship things — {name}',
      'Internship at {company}: I\'m ready to contribute day one',
      '{role} intern who hits the ground running',
      'Not your average intern application — {name}',
      '{name}: the {company} intern you\'ve been waiting for',
      'I don\'t just want to observe — I want to build',
      'Ambitious {role} intern seeking {company}',
      '{company} internship: a candidate who means it',
    ],
    freelance: [
      'Freelance {role} who delivers, not just pitches',
      '{name}: the {role} who gets results for clients',
      'A {role} offer you shouldn\'t pass on',
      'Straight to the point: I can help {company} win',
      'Freelance {role} — portfolio over promises',
      '{company} deserves a {role} who ships',
      'No retainer spin: real {role} value for {company}',
      '{name} — the last {role} you\'ll need to hire',
    ],
  },
};

// ─── Openings — 8 per tone, tag-aware ────────────────────────────────────────
const OPENINGS: Record<Tone, Record<EmailTag, string[]>> = {
  professional: {
    job: [
      'I am writing to formally express my interest in the {role} position at {company}.',
      'I recently came across the {role} opening at {company} and would like to be considered.',
      'After reviewing {company}\'s work and mission, I am confident the {role} role is an excellent fit.',
      'I am a {experience}-level professional seeking the {role} position at {company}.',
      'Please consider this my formal application for the {role} role at {company}.',
      'I would like to put myself forward as a strong candidate for the {role} position at {company}.',
      'The {role} opportunity at {company} aligns precisely with my background and career goals.',
      'I am reaching out regarding the {role} opening and would welcome the chance to be considered.',
    ],
    internship: [
      'I am writing to apply for the {role} internship at {company}.',
      'I am eager to bring my academic background and enthusiasm to the {role} internship at {company}.',
      'As a student passionate about this field, the {role} internship at {company} represents an ideal opportunity.',
      'I would be grateful for the chance to contribute and learn as a {role} intern at {company}.',
      'I am applying for the {role} internship position and believe {company} is the ideal place to grow.',
      'The {role} internship at {company} is exactly the kind of hands-on experience I\'ve been seeking.',
      'With strong foundational skills and a drive to learn, I am applying for the {role} intern role at {company}.',
      'I am a highly motivated student writing to express interest in the {role} internship at {company}.',
    ],
    freelance: [
      'I am reaching out to propose my freelance {role} services to {company}.',
      'As an independent {role} professional, I believe I can bring real value to {company}.',
      'I would like to introduce my freelance {role} practice and explore how we might work together.',
      'Having reviewed {company}\'s work, I am writing to propose a freelance {role} engagement.',
      'I specialise in freelance {role} work and believe {company} could benefit from what I offer.',
      'I am writing to explore a potential freelance collaboration with {company} as a {role}.',
      'Please allow me to introduce myself as a freelance {role} professional interested in working with {company}.',
      'I am a dedicated freelance {role} with a track record of client results, reaching out to {company}.',
    ],
  },
  friendly: {
    job: [
      "I've been following {company}'s work for a while, and when I saw the {role} opening, I knew I had to reach out!",
      "Your team at {company} is doing genuinely impressive things — the {role} role feels like a perfect match.",
      "Hi! I'm {name}, and I'm really excited about the possibility of joining {company} as {role}.",
      "I stumbled on the {role} listing at {company} and it immediately caught my attention.",
      "What {company} is building is exactly the kind of work I want to be doing — hence this note about {role}!",
      "I'd love to bring my experience to {company} as {role} — here's a quick intro.",
      "{company} has been on my radar for a while, and the {role} opening finally gave me a reason to write.",
      "Honestly, few companies excite me the way {company} does — so here I am, applying for {role}.",
    ],
    internship: [
      "I've been admiring {company}'s work and would absolutely love to join as a {role} intern!",
      "Hi! I'm {name} — a passionate student who'd be thrilled to intern with {company} as {role}.",
      "The {role} internship at {company} looks incredible and I'd love to be part of it.",
      "{company} is exactly the kind of place I want to learn and grow — the {role} internship is perfect.",
      "I came across the {role} intern opening at {company} and got genuinely excited!",
      "I want to spend my internship somewhere that matters — and {company} fits that perfectly.",
      "Interning as {role} at {company} would be a dream — I'd work hard to make it worth it.",
      "I'm a student who's all-in on this field, and {company}'s {role} internship is exactly what I need.",
    ],
    freelance: [
      "I've been following {company}'s work and think there could be a great fit here — I'm a freelance {role}.",
      "Hi! I'm {name}, a freelance {role} who'd love to explore working with {company}.",
      "What {company} is doing is genuinely exciting, and I think my {role} skills could add real value.",
      "I don't often cold-email, but {company} caught my attention and I'd love to connect about {role}.",
      "I'm a freelance {role} who works with growing teams — {company} seems like a great fit.",
      "Quick intro: I'm {name}, a {role} with a habit of making clients happy. I'd love to work with {company}.",
      "{company}'s work resonates with me — which is why I'm reaching out as a freelance {role}.",
      "I've been looking for a new project that excites me, and {company} definitely qualifies!",
    ],
  },
  bold: {
    job: [
      "Here's the short version: I'm the {role} you're looking for at {company}.",
      "I'm not going to bury the lead — I'm a strong {role} candidate and I want to join {company}.",
      "Most applications you receive say the same things. Mine won't.",
      "{company} is hiring for {role}. I'm here because I'm the right fit — let me show you why.",
      "I'll keep this direct: my skills, results, and drive are exactly what the {role} at {company} requires.",
      "You're going to get dozens of applications for {role}. I'm the one worth reading.",
      "I don't do long preambles: I'm an outstanding {role} candidate, and {company} is where I want to be.",
      "Cut to it: I have what it takes for {role} at {company}, and I can prove it quickly.",
    ],
    internship: [
      "I'll be direct — I'm not here to make coffee and shadow people. I want to contribute from day one.",
      "Most intern applicants want to observe. I want to build. Here's why {company} should pick me for {role}.",
      "I'm applying for the {role} intern position and I'm going to be straight with you: I'm excellent.",
      "Give me the {role} internship at {company} and I'll make it worth your while.",
      "I know what you're looking for in a {role} intern — and I have it.",
      "Here's my pitch: I'm the intern who will ship things, learn fast, and make your team glad I'm here.",
      "I don't want a passive internship — I want to make a real impact at {company} as {role}.",
      "Why choose me for the {role} intern role? I'll give you three concrete reasons.",
    ],
    freelance: [
      "I help companies like {company} get more from their {role} function. Here's how.",
      "No fluff: I'm a freelance {role} who delivers what clients actually need, on time.",
      "I'll be direct — I think I can make a meaningful difference for {company} as a {role}.",
      "{company} could use a strong freelance {role}. I'm available and ready to start.",
      "I don't pitch in generalities — I'll tell you exactly what I'd do for {company} as {role}.",
      "Every client I've worked with has seen results. {company} would be no different.",
      "I'm a freelance {role} with a simple promise: I show up, I deliver, and I make it count.",
      "Here's my proposition to {company}: exceptional {role} work, clear communication, real outcomes.",
    ],
  },
};

// ─── Value propositions — 4 per experience × tag ────────────────────────────
const VALUE_PROPS: Record<string, Record<EmailTag, string[]>> = {
  fresher: {
    job: [
      "I am a recent graduate eager to begin my professional journey and bring genuine enthusiasm, fresh academic knowledge, and a strong desire to prove myself.",
      "As a recent graduate, I bring up-to-date knowledge, a hunger to learn fast, and the drive to contribute meaningfully from day one.",
      "I have just completed my studies and am ready to channel my energy and foundational skills into making a real impact.",
      "My academic background is strong, and I am a recent graduate who is ready to translate that knowledge into professional results.",
    ],
    internship: [
      "I am a recent graduate looking for the right environment to begin my career — and I bring full commitment to make the most of every opportunity.",
      "As a fresh graduate, I offer current academic knowledge, an eagerness to learn, and the drive to exceed expectations.",
      "I am at the very start of my career and approach this with complete seriousness — I want to contribute, not just observe.",
      "My background is academic but my mindset is practical: I want to learn fast and contribute meaningfully from the outset.",
    ],
    freelance: [
      "I am at the start of my freelance journey and offer exceptional focus and dedication — at this stage, every client's success is my priority.",
      "As a newer freelancer, I bring current skills, fresh thinking, and the motivation to over-deliver on every project.",
      "I work with a small number of clients to ensure exceptional quality and personal attention on every engagement.",
      "I am building my practice and am highly invested in proving my value — I bring energy and precision to every project I take on.",
    ],
  },
  '1-3': {
    job: [
      "I have 1–3 years of experience and have spent that time building real depth — shipping production work, learning from senior colleagues, and developing strong professional instincts.",
      "With 1–3 years in the field, I bring a combination of practical hands-on delivery and the eagerness to keep growing quickly.",
      "My 1–3 years of focused experience means I've moved beyond theory: I've shipped real work, handled real challenges, and built the judgment to contribute effectively.",
      "I've spent the past 1–3 years building my skills deliberately and am ready to bring that growing expertise to a team where I can make a tangible difference.",
    ],
    internship: [
      "With 1–3 years of experience, I bring more practical grounding than a typical intern candidate while retaining the drive to absorb everything I can.",
      "My 1–3 years in the field means I can contribute meaningfully from day one, while still treating this as a focused learning opportunity.",
      "I bring early-career experience that means less ramp-up time and a stronger initial contribution than a fresh graduate.",
      "Having 1–3 years of hands-on experience, I'm ready to take on real responsibilities and deliver results rather than shadow.",
    ],
    freelance: [
      "With 1–3 years of experience, I've built a solid foundation through real client work and am now focused on deepening my expertise.",
      "My early career has been defined by hands-on delivery across multiple projects, building the skills and reliability that clients value.",
      "I've spent 1–3 years honing my craft through practical work, and I bring that experience to every engagement with focus and care.",
      "In my first years of freelancing, I've built a track record for quality and reliability that I'm proud to bring to new clients.",
    ],
  },
  '3-5': {
    job: [
      "With 3–5 years of focused experience, I've developed the skill depth and professional judgment to make a strong impact quickly.",
      "I've reached a stage in my career where I know what good looks like — and I consistently deliver it across complex, real-world projects.",
      "My 3–5 years of experience combines hands-on delivery with growing autonomy and the ability to collaborate effectively across teams.",
      "I bring a balance of technical depth and cross-functional experience built over 3–5 years that allows me to contribute with confidence from day one.",
    ],
    internship: [
      "My 3–5 years of experience positions me to contribute at a level well above the typical intern, while still benefiting from your team's expertise.",
      "I bring mid-career depth to this role: I can handle complex tasks independently and will require minimal onboarding.",
      "With 3–5 years behind me, I can treat this opportunity as a focused specialisation — hitting the ground running while expanding my skills.",
      "My background means I'll add immediate value and need less ramp-up time — I'm ready to contribute from week one.",
    ],
    freelance: [
      "With 3–5 years of freelance experience, I've built a reliable practice with a track record of on-time, high-quality delivery.",
      "My mid-career experience means I can scope work accurately, communicate proactively, and deliver consistently across engagements.",
      "I've worked with teams of different sizes and know how to integrate smoothly into an existing workflow without friction.",
      "Clients return to me because I deliver quality work, meet deadlines reliably, and communicate clearly throughout every project.",
    ],
  },
  '5+': {
    job: [
      "With over 5 years of experience in this domain, I bring strategic depth, cross-functional perspective, and a strong delivery record.",
      "I've spent 5+ years operating at a senior level and have developed the ability to navigate complexity while maintaining execution quality.",
      "My background spans both deep individual contribution and cross-team collaboration — I can operate at whatever level the role demands.",
      "At this stage of my career, I am selective about where I bring my expertise — {company} is precisely the kind of organisation I'm looking for.",
    ],
    internship: [
      "I'm seeking this opportunity as a deliberate pivot into a new specialisation, bringing 5+ years of professional discipline and transferable depth.",
      "While this is an intern role, I approach it with the seriousness and standards of a seasoned professional — I am here to add real value.",
      "My 5+ years of experience means I can leverage existing expertise to accelerate my growth in this new direction from day one.",
      "I bring a senior professional's discipline, communication skills, and work ethic to this opportunity.",
    ],
    freelance: [
      "With 5+ years of experience, I bring strategic thinking alongside hands-on delivery — a combination that produces consistently strong client outcomes.",
      "I've led complex, multi-phase engagements and delivered outcomes that clients describe as genuinely transformational.",
      "My approach combines deep domain expertise with the operational experience to manage projects efficiently from scoping through to delivery.",
      "Clients engage me when they need someone who can operate at a strategic level and still get deeply into the details.",
    ],
  },
};

// ─── Skill paragraphs — 8 per tone ───────────────────────────────────────────
const SKILL_INTROS: Record<Tone, string[]> = {
  professional: [
    'My core competencies include',
    'The skills I bring to this role encompass',
    'My technical and professional toolkit includes',
    'I have developed strong expertise in',
    'Across my career I have built proficiency in',
    'Key capabilities I would contribute include',
    'My professional skill set spans',
    'The experience I bring directly covers',
  ],
  friendly: [
    "On the skills front, I've built solid experience with",
    "My toolkit includes things like",
    "I've spent a good amount of time working with",
    "Skills-wise, I'm comfortable and confident with",
    "I've genuinely enjoyed building expertise in",
    "Some of the things I work with day-to-day include",
    "I've built real hands-on experience with",
    "My go-to stack and skill set includes",
  ],
  bold: [
    "I deliver results using",
    "My proven skill set includes",
    "I ship production-grade work using",
    "The tools I use to get results are",
    "I\'ve built real things with",
    "My technical arsenal covers",
    "I don't just know these — I've shipped with them:",
    "Skills I bring and actually use:",
  ],
};

const SKILL_CLOSERS: Record<Tone, string[]> = {
  professional: [
    "I am confident these skills translate directly to the requirements of the {role} position.",
    "These competencies position me well to contribute to the {role} function at {company}.",
    "I have applied these skills in professional contexts and am confident in their relevance to this role.",
    "This experience maps closely to what the {role} role at {company} demands.",
  ],
  friendly: [
    "I've used these in real projects and genuinely enjoy working with them — which I think shows in the results.",
    "It's a set of skills I've built deliberately and I'm excited to bring them to {company}.",
    "I'm not just listing buzzwords — these are things I use regularly and care about getting right.",
    "This is the toolkit I bring, and I think it's a strong match for what {company} needs.",
  ],
  bold: [
    "These aren't resume filler — I've shipped real work with every one of them.",
    "I don't list skills I can't back up. Every item here has produced real results.",
    "This is a stack I know deeply, not superficially.",
    "I bring proven command of these — not just familiarity.",
  ],
};

// ─── Company fit — 6 per tone × tag ──────────────────────────────────────────
const COMPANY_FIT: Record<Tone, Record<EmailTag, string[]>> = {
  professional: {
    job: [
      "{company}'s reputation for quality and its commitment to impact make this an especially compelling opportunity for me.",
      "I am drawn to {company} specifically because of the calibre of work and the clarity of mission I see in the organisation.",
      "The environment at {company} — one that values rigour and results — is precisely where I do my best work.",
      "{company} represents the kind of organisation where I can make a meaningful long-term contribution.",
      "I have followed {company}'s trajectory and believe this is a defining moment to join and contribute.",
      "Few companies combine {company}'s level of ambition with its execution quality — that's what attracts me.",
    ],
    internship: [
      "I chose to apply to {company} specifically because the internship programme has a reputation for being genuinely formative.",
      "{company} offers the mentorship and real-world exposure that will accelerate my development significantly.",
      "I want to intern somewhere that will challenge me — and {company}'s track record makes it that place.",
      "The culture and standards at {company} are exactly what I want to be shaped by early in my career.",
      "I believe an internship at {company} would be one of the most valuable experiences of my academic journey.",
      "The opportunity to learn from {company}'s team is one I'd approach with complete seriousness and dedication.",
    ],
    freelance: [
      "I approached {company} specifically because the work you're doing aligns with the type of projects I do best.",
      "I'm selective about freelance engagements and {company} represents exactly the kind of client partnership I value.",
      "The quality of {company}'s output tells me you have standards — which is exactly the kind of environment I work best in.",
      "I want to bring my best work to clients who will value it, and {company} fits that profile precisely.",
      "A freelance engagement with {company} would allow me to contribute meaningfully to work I genuinely respect.",
      "I prioritise long-term client relationships over quick projects — and I see potential for exactly that with {company}.",
    ],
  },
  friendly: {
    job: [
      "What draws me to {company} specifically is the culture — it genuinely seems like a place where people care about the work.",
      "I've been following {company} for a while and it consistently represents the kind of team I want to be part of.",
      "Honestly, {company} is one of those rare companies that I keep coming back to as a reference point for doing things right.",
      "The people, the mission, and the way {company} operates — it just feels like somewhere I'd thrive and contribute.",
      "I'm not applying everywhere — {company} stood out for real reasons and I'd love to bring my energy to the team.",
      "What {company} is building genuinely excites me and that kind of enthusiasm tends to produce great work.",
    ],
    internship: [
      "I've been paying attention to {company} and it feels like exactly the kind of place I'd learn and grow the most.",
      "There's something about the way {company} operates that tells me an internship here would be genuinely transformative.",
      "I want to spend my internship somewhere I'm proud to be — and {company} absolutely fits that.",
      "The culture at {company} seems like a place that takes interns seriously, and I'd absolutely rise to that.",
      "I wouldn't be reaching out if I didn't genuinely admire what {company} is doing — this matters to me.",
      "{company} seems like a place where good work gets noticed, which is exactly the environment I want to grow in.",
    ],
    freelance: [
      "I've been drawn to {company}'s work for a while — it's exactly the kind of project I'd love to be part of.",
      "The vibe and ambition at {company} is exactly what I look for in a freelance client — great work, clear purpose.",
      "I'm selectively reaching out to companies whose work I respect, and {company} is high on that list.",
      "What you're building at {company} is genuinely interesting and I think my skills could add something valuable.",
      "I enjoy working with teams who care about quality — and {company} clearly does.",
      "There's a real energy to what {company} is doing and I'd love to contribute to it as a freelancer.",
    ],
  },
  bold: {
    job: [
      "{company} is building something that matters — and the {role} role is where I can have the highest impact.",
      "I don't apply to every opening. I applied here because {company} is actually doing interesting work and I want in.",
      "{company}'s ambition matches mine. That's not something I say about many organisations.",
      "The {role} at {company} is the right role at the right company — I'm not here by accident.",
      "I've assessed the landscape and {company} stands out. I want to be part of what's being built here.",
      "{company} is at a stage where a strong {role} can make a real difference. I'm ready to be that person.",
    ],
    internship: [
      "I chose {company} because I want an internship that actually matters — not one I just put on a resume.",
      "I'm not looking for a passive experience. {company} is where I want to do real work and be held to real standards.",
      "{company} has a reputation for pushing interns to contribute. That's exactly what I'm looking for.",
      "I want to be stretched and challenged — {company} is the place that will do that.",
      "I don't want to be a shadow — I want to ship things. {company}'s internship is where that happens.",
      "I picked {company} deliberately. The standards are higher here, and I want to meet them.",
    ],
    freelance: [
      "{company} is doing work worth contributing to — and I have exactly the {role} skills you need.",
      "I'll be direct: I think I can help {company} achieve better outcomes in the {role} space. Let me prove it.",
      "I reach out to companies selectively. {company} earned that reach-out — the work is genuinely impressive.",
      "I don't take every client. I'm approaching {company} because I believe we'd produce exceptional work together.",
      "{company} has clear goals and a high bar. That's exactly the kind of engagement I deliver best in.",
      "The best freelance relationships are built on mutual respect for quality. That's what I see at {company}.",
    ],
  },
};

// ─── Employment type phrase builder ──────────────────────────────────────────
// Accepts an array of selected types and produces a single natural sentence.
// E.g. ["full-time", "remote"] → "I am seeking a full-time + remote position…"

const EMPLOYMENT_INTROS: Record<Tone, (combo: string) => string> = {
  professional: (combo) =>
    `I am seeking a ${combo} position and am fully committed to delivering excellent results within that arrangement.`,
  friendly: (combo) =>
    `I'm looking for a ${combo} role and genuinely excited about finding the right fit!`,
  bold: (combo) =>
    `I'm here for a ${combo} commitment — ready to deliver from day one.`,
};

// When no types are selected or only "full-time" for a standard job, omit the phrase
/**
 * FIX 1: Format employment types into natural human-readable English.
 *
 * ["full-time", "remote"]    → "full-time remote"
 * ["full-time", "part-time"] → "full-time or part-time"
 * ["remote"]                 → "remote"
 * ["full-time"]              → "full-time"
 * ["full-time", "remote", "contract"] → "full-time, remote, or contract"
 */
function formatEmployment(types: EmploymentType[]): string {
  if (!types || types.length === 0) return '';
  if (types.length === 1) return types[0];

  const hasRemote = types.includes('remote');
  const nonRemote = types.filter(t => t !== 'remote');

  // Special case: one work-type + remote → "full-time remote" (no "or")
  if (hasRemote && nonRemote.length === 1) {
    return `${nonRemote[0]} remote`;
  }
  // Two types: "full-time or part-time"
  if (types.length === 2) return `${types[0]} or ${types[1]}`;
  // Three+: "full-time, remote, or contract"
  return `${types.slice(0, -1).join(', ')}, or ${types[types.length - 1]}`;
}

function buildEmploymentPhrase(
  types: EmploymentType[],
  tone: Tone,
  tag: EmailTag,
): string {
  if (!types || types.length === 0) return '';
  // For a standard single full-time job, the phrase adds little — skip it
  if (types.length === 1 && types[0] === 'full-time' && tag !== 'freelance') return '';

  const combo = formatEmployment(types);
  return EMPLOYMENT_INTROS[tone](combo);
}

// ─── Closings — 6 per tone × tag ─────────────────────────────────────────────
const CLOSINGS: Record<Tone, Record<EmailTag, string[]>> = {
  professional: {
    job: [
      "I would welcome the opportunity to discuss how my background aligns with your requirements. I am available for a conversation at your convenience.",
      "I look forward to the possibility of contributing to {company} and would appreciate the chance to speak further.",
      "Please do not hesitate to reach out if you would like to discuss my application in more detail.",
      "I am available for an interview at your earliest convenience and would be glad to provide any additional information.",
      "I hope to have the opportunity to demonstrate my capabilities in more detail — I am available at your convenience.",
      "Thank you for considering my application. I would be delighted to continue the conversation.",
    ],
    internship: [
      "I would greatly appreciate the opportunity to discuss the internship further and demonstrate my enthusiasm in person.",
      "I am available for an interview and would welcome any opportunity to learn more about the programme.",
      "Thank you for considering my application — I look forward to the possibility of joining the team.",
      "I hope to speak with you soon and am happy to provide references, transcripts, or any other supporting materials.",
      "I am enthusiastic about this opportunity and look forward to discussing it further at your convenience.",
      "I would be grateful for the chance to speak with you and demonstrate my genuine interest in this position.",
    ],
    freelance: [
      "I would be happy to arrange a brief call to explore whether there's a good fit here.",
      "If you'd like to discuss a potential engagement, I'm available for a no-obligation conversation.",
      "I can provide case studies, references, and a more detailed proposal at your request.",
      "A short introductory call would be the best way to determine whether this is the right fit — happy to schedule.",
      "Please feel free to reach out if you'd like to explore how we might work together.",
      "I look forward to hearing from you and would welcome the chance to discuss specifics.",
    ],
  },
  friendly: {
    job: [
      "I'd love to set up a quick chat if you're open to it — even 20 minutes would be great!",
      "Looking forward to hopefully connecting — feel free to reach out any time!",
      "Would love to find a time to talk. I'm super flexible and happy to work around your schedule.",
      "Let me know if you'd like to jump on a call — I'd genuinely enjoy learning more about the team.",
      "Hope to hear from you! And if you want any more info in the meantime, just ask.",
      "Excited about the possibility of this — really hope we get to chat!",
    ],
    internship: [
      "I'd absolutely love to chat more about the internship — whenever works for you!",
      "Feel free to reach out any time — I'm super excited about this and available to talk!",
      "I'd be so grateful for even a quick call to learn more about the programme.",
      "Looking forward to hearing from you! I'm available any time and really keen to connect.",
      "Hope we get to chat — this opportunity genuinely excites me and I'd love to tell you more!",
      "Thanks so much for reading this far — would love to continue the conversation!",
    ],
    freelance: [
      "If any of this resonates, I'd love a quick 20-minute call to see if there's a fit!",
      "Happy to send over some examples of past work if that helps — just say the word!",
      "Let me know if you'd like to explore this further — I'm flexible and easy to work with.",
      "Would love to hear your thoughts — feel free to reach out any time!",
      "Even a quick email back would be great. I'm genuinely excited about working with {company}!",
      "Open to a chat whenever suits you — looking forward to the conversation!",
    ],
  },
  bold: {
    job: [
      "Let's talk. I'm available this week — what time works?",
      "I'm ready to start contributing from day one. What's the next step?",
      "I'll keep this brief: schedule 30 minutes with me and you'll know immediately whether I'm the right fit.",
      "I'd rather show you than tell you more. When can we connect?",
      "Name the time — I'll be there, prepared, and ready to have a real conversation.",
      "One conversation is all it takes to know this is the right hire. I'm ready when you are.",
    ],
    internship: [
      "Give me a shot and I'll make this the most valuable intern hire you make this cycle.",
      "Let's get on a call this week — I'll show you exactly why I'm the right pick.",
      "I'm ready to start immediately. What's the next step?",
      "One interview and you'll see I mean what I say. When are you free?",
      "Tell me the next step and I'll take it — I'm serious about this and won't waste your time.",
      "I don't just want the internship — I want to earn it. Let's connect.",
    ],
    freelance: [
      "If you're interested, let's schedule a 15-minute call. I won't waste your time.",
      "Tell me what you need and I'll tell you how I'd approach it. Quick call?",
      "I move fast. If this sounds interesting, reach out and we can have a conversation this week.",
      "One call to scope it, then I get to work. Ready when you are.",
      "I'd rather demonstrate value in a conversation than over-promise in an email. When can we talk?",
      "Available to start quickly. Let's have a direct conversation about what you need.",
    ],
  },
};

// ─── Greeting ────────────────────────────────────────────────────────────────
function buildGreeting(recipientName: string | undefined): string {
  const name = recipientName?.trim();
  if (name) return `Dear ${name},`;
  return 'Hello,';
}

// ─── Experience phrase ────────────────────────────────────────────────────────
function buildExperiencePhrase(
  exp: ExperienceDuration,
  tone: Tone,
  previousRole?: string,
  previousJobType?: string,
): string {
  const { years, months } = exp;
  const isFresher = years === 0 && months === 0;
  const prev     = previousRole?.trim();
  const prevType = previousJobType?.trim();

  if (isFresher) {
    const phrases: Record<Tone, string> = {
      professional: 'I am at an early stage in my career and actively seeking opportunities to contribute and grow.',
      friendly:     "I'm early in my career and eager to find the right opportunity to grow and make an impact.",
      bold:         'I am at the start of my career and ready to bring full energy and commitment from day one.',
    };
    return phrases[tone];
  }

  // Build duration string
  const yLabel     = years === 10 ? '10+' : `${years}`;
  const yearLabel  = years  === 1 ? 'year'  : 'years';
  const monthLabel = months === 1 ? 'month' : 'months';

  let duration: string;
  if (years > 0 && months > 0) {
    duration = `${yLabel} ${yearLabel} and ${months} ${monthLabel}`;
  } else if (years > 0) {
    duration = `${yLabel} ${yearLabel}`;
  } else {
    duration = `${months} ${monthLabel}`;
  }

  // Build inline qualifier: "as a full-time Frontend Developer" / "as a Frontend Developer" / "in a full-time capacity"
  let roleQualifier = '';
  if (prev && prevType) {
    roleQualifier = `as a ${prevType} ${prev}`;
  } else if (prev) {
    roleQualifier = `as a ${prev}`;
  } else if (prevType) {
    roleQualifier = `in a ${prevType} capacity`;
  }

  // Weave previousRole + previousJobType into a clean, natural phrase
  if (roleQualifier) {
    const phrases: Record<Tone, string> = {
      professional: `I have ${duration} of professional experience ${roleQualifier}`,
      friendly:     `I have ${duration} of hands-on experience ${roleQualifier}`,
      bold:         `I bring ${duration} of focused, real-world experience ${roleQualifier}`,
    };
    return phrases[tone];
  }

  const phrases: Record<Tone, string> = {
    professional: `I have ${duration} of professional experience`,
    friendly:     `I have ${duration} of hands-on experience`,
    bold:         `I bring ${duration} of focused, real-world experience`,
  };
  return phrases[tone];
}

// ─── Role sentence (optional) ─────────────────────────────────────────────────
function buildRoleSentence(role: string, tone: Tone): string {
  if (!role.trim()) return '';
  const phrases: Record<Tone, string> = {
    professional: `I am seeking a ${role} position`,
    friendly:     `I'm looking for a ${role} role`,
    bold:         `I'm here for the ${role} position`,
  };
  return phrases[tone];
}

// ─── Opening sentence — the SINGLE intent sentence for the email ──────────────
/**
 * Returns exactly ONE sentence that covers the user's intent.
 * This REPLACES the P1 OPENINGS pool entirely — no pool is used for P1.
 *
 * Logic matrix (mutually exclusive, checked in order):
 *
 * jobSource ON  + role + company  → "I came across the {role} opening at {company}
 *                                    on {jobSource} and would like to be considered."
 * jobSource ON  + role only       → "I came across a {role} opening on {jobSource}
 *                                    and wanted to express my interest."
 * jobSource ON  + no role         → "I came across an opening on {jobSource} and
 *                                    wanted to reach out to explore any suitable opportunities."
 * jobSource OFF + role + company  → "I am writing to enquire about {role} opportunities
 *                                    at {company}."
 * jobSource OFF + role only       → "I am writing to enquire about {role} opportunities."
 * jobSource OFF + company only    → "I am reaching out to enquire about any openings
 *                                    that may be available at {company}."
 * Nothing                         → "I am reaching out to enquire about any openings
 *                                    that may be available within your organisation."
 */
function buildOpeningSentence(
  role: string,
  company: string,
  jobSource: string | undefined,
  tone: Tone,
): string {
  const r = role.trim();
  const c = company.trim();
  const s = jobSource?.trim();   // defined + non-empty = job source toggle ON

  // ── Job source ON ──────────────────────────────────────────────────────────
  if (s) {
    if (r && c) {
      return tone === 'friendly'
        ? `I came across the ${r} opening at ${c} on ${s} and I couldn't not reach out!`
        : tone === 'bold'
        ? `I found the ${r} role at ${c} on ${s} — and I'm writing because I'm the right fit.`
        : `I came across the ${r} opening at ${c} on ${s} and would like to be considered for the position.`;
    }
    if (r) {
      return tone === 'friendly'
        ? `I spotted a ${r} opening on ${s} and immediately wanted to reach out!`
        : tone === 'bold'
        ? `I found a ${r} opening on ${s} and I'm reaching out because I know I can deliver.`
        : `I came across a ${r} opening on ${s} and would like to express my interest.`;
    }
    // jobSource ON, no role
    return tone === 'friendly'
      ? `I came across your organisation on ${s} and would love to explore any openings that might be a great fit!`
      : tone === 'bold'
      ? `I found you on ${s} and I'm reaching out directly — I'd like to explore where I can add real value.`
      : `I came across your organisation on ${s} and am writing to enquire about any suitable openings.`;
  }

  // ── Job source OFF ─────────────────────────────────────────────────────────
  if (r && c) {
    return tone === 'friendly'
      ? `I'm reaching out to ask about ${r} opportunities at ${c} — it's the kind of work I really want to be doing!`
      : tone === 'bold'
      ? `I'm writing to put myself forward for a ${r} position at ${c} — directly and without waiting for a listing.`
      : `I am writing to enquire about ${r} opportunities at ${c}.`;
  }
  if (r) {
    return tone === 'friendly'
      ? `I'm reaching out to ask about any ${r} opportunities that might be a good fit for my background!`
      : tone === 'bold'
      ? `I'm proactively reaching out about ${r} roles — I don't wait for listings when I know what I want.`
      : `I am writing to enquire about any ${r} opportunities that may be available.`;
  }
  if (c) {
    return tone === 'friendly'
      ? `I wanted to reach out to ${c} to ask whether there are any openings that might suit my background!`
      : tone === 'bold'
      ? `I'm writing to ${c} directly to explore any openings where I can make a real impact.`
      : `I am reaching out to enquire about any openings that may be available at ${c}.`;
  }
  // Nothing provided
  return tone === 'friendly'
    ? `I wanted to reach out and ask whether there are any openings that might be a great fit for my background!`
    : tone === 'bold'
    ? `I'm writing directly to explore any openings where I can drive real results.`
    : `I am reaching out to enquire about any openings that may be available within your organisation.`;
}

// ─── Links block ─────────────────────────────────────────────────────────────
// Plain text URLs only — Gmail/Outlook auto-hyperlink bare https:// URLs.
// No <a> tags, no markdown, each on its own line, no trailing punctuation.
function buildLinksIntroSentence(
  linkedinUrl: string | undefined,
  portfolioUrl: string | undefined,
): string {
  const hasLinkedIn  = !!(linkedinUrl?.trim());
  const hasPortfolio = !!(portfolioUrl?.trim());
  if (hasLinkedIn && hasPortfolio) {
    return "I've included my LinkedIn profile and portfolio below for your review.";
  }
  if (hasLinkedIn) {
    return "I've included my LinkedIn profile for your review.";
  }
  if (hasPortfolio) {
    return "I've included my portfolio below for your review.";
  }
  return '';
}

function buildLinksBlock(
  linkedinUrl: string | undefined,
  portfolioUrl: string | undefined,
): string {
  const intro = buildLinksIntroSentence(linkedinUrl, portfolioUrl);
  if (!intro) return '';

  // Strip any trailing punctuation from URLs so Gmail/Outlook auto-link works
  const clean = (url: string) => url.trim().replace(/[.,;:!?]+$/, '');

  const lines: string[] = [intro, ''];
  if (linkedinUrl?.trim()) {
    lines.push(`LinkedIn: ${clean(linkedinUrl)}`);
  }
  if (portfolioUrl?.trim()) {
    lines.push(`Portfolio: ${clean(portfolioUrl)}`);
  }
  return lines.join('\n');
}

// ─── CV line ─────────────────────────────────────────────────────────────────
function buildCvLine(attachCv: boolean, tone: Tone): string {
  if (!attachCv) return '';
  const lines: Record<Tone, string> = {
    professional: 'I have attached my CV for your reference.',
    friendly:     "I've attached my CV in case it's helpful!",
    bold:         'My CV is attached — it speaks for itself.',
  };
  return lines[tone];
}

// ─── Smart suggestions ────────────────────────────────────────────────────────
function buildSuggestions(data: EmailFormData): Suggestion[] {
  const suggestions: Suggestion[] = [];
  const skills = data.skills.split(',').map(s => s.trim()).filter(Boolean);

  if (skills.length > 0 && skills.length < 3) {
    suggestions.push({
      type: 'warning',
      message: 'List at least 3 specific skills for a more targeted email.',
    });
  }
  if (skills.length === 0) {
    suggestions.push({
      type: 'improvement',
      message: 'Adding key skills (comma-separated) will make your email significantly more targeted.',
    });
  }
  if (data.name.split(' ').length < 2) {
    suggestions.push({
      type: 'tip',
      message: 'Using your full name (first + last) increases professionalism and searchability.',
    });
  }
  if (!data.jobDescription || data.jobDescription.trim().length < 50) {
    suggestions.push({
      type: 'improvement',
      message: 'Paste the job description — the generator will mirror their exact language.',
    });
  }
  if (!data.linkedinUrl) {
    suggestions.push({
      type: 'tip',
      message: 'Adding your LinkedIn URL gives recruiters an easy way to verify your background.',
    });
  }
  const isFresherOrEarly = data.experience.years === 0 ||
    (data.experience.years <= 1 && data.experience.months <= 6);
  if (!data.portfolioUrl && (data.tag === 'freelance' || isFresherOrEarly)) {
    suggestions.push({
      type: 'improvement',
      message: 'A portfolio or GitHub link is highly effective for freelance and early-career applications.',
    });
  }
  const genericSkills = ['microsoft office', 'ms office', 'computer', 'communication skills', 'teamwork', 'hardworking'];
  const hasGeneric = skills.some(s => genericSkills.some(g => s.toLowerCase().includes(g)));
  if (hasGeneric) {
    suggestions.push({
      type: 'improvement',
      message: 'Replace generic skills like "communication" with specific tools, languages, or methodologies.',
    });
  }
  if (data.tone === 'bold' && isFresherOrEarly) {
    suggestions.push({
      type: 'tip',
      message: 'Bold tone works best backed by a concrete portfolio. Make sure your LinkedIn shows real projects.',
    });
  }
  if (!data.recipientName) {
    suggestions.push({
      type: 'tip',
      message: "Adding the recipient's name personalises the greeting and improves open rates.",
    });
  }
  return suggestions;
}

// ─── Fallback subjects & openings for no-role outreach ───────────────────────
const GENERIC_SUBJECTS: Record<Tone, string[]> = {
  professional: [
    'Exploring Opportunities — {name}',
    '{name} — Open to Opportunities at {company}',
    'General Application — {name}',
    'Professional Enquiry — {name}',
  ],
  friendly: [
    'Would love to explore opportunities!',
    'Open to any opportunities — {name}',
    'Hi — exploring what might be a fit!',
    'Reaching out about opportunities — {name}',
  ],
  bold: [
    'Ready to contribute — {name}',
    '{name} — here to add value',
    'Straight to it: I want to work with your team',
    'Exploring where I can drive impact',
  ],
};

const GENERIC_OPENINGS: Record<Tone, string[]> = {
  professional: [
    'I am writing to express my genuine interest in exploring any opportunities that may suit my background.',
    'I am reaching out to explore any potential openings where my experience could be of value.',
    'Please allow me to introduce myself as a professional actively exploring new opportunities.',
    'I am contacting you to enquire whether there are any current or forthcoming opportunities that might align with my background.',
  ],
  friendly: [
    "I wanted to reach out to explore any opportunities that might be a great fit!",
    "Hi! I'm {name}, and I'd love to explore whether there's a place for me on your team.",
    "I'm reaching out because I'd love to see if there's any role where I could contribute.",
    "Even without an open listing, I wanted to reach out — great teams always have room for the right person.",
  ],
  bold: [
    "I'll be direct: I'm reaching out to explore any opening where I can make a real impact.",
    "I'm not waiting for a job board listing — I'm proactively reaching out because I'm ready to contribute.",
    "Here's my pitch: I'm available, motivated, and ready to drive real results.",
    "The best opportunities aren't always advertised — which is why I'm reaching out directly.",
  ],
};

// ─── Experience → VALUE_PROPS key ────────────────────────────────────────────
function getExpKey(exp: ExperienceDuration): string {
  if (exp.years === 0 && exp.months === 0) return 'fresher';
  if (exp.years < 3)  return '1-3';
  if (exp.years < 5)  return '3-5';
  return '5+';
}

// ─── Title case helper ────────────────────────────────────────────────────────
// Capitalises the first letter of each word, preserving common acronyms
// (e.g. "react" → "React", "ui ux" → "UI UX", "node.js" → "Node.js").
const ACRONYMS = new Set([
  'UI', 'UX', 'API', 'CSS', 'HTML', 'SQL', 'AWS', 'GCP', 'ML', 'AI',
  'JS', 'TS', 'HR', 'PR', 'QA', 'IT', 'SDE', 'MBA', 'SEO', 'CRM',
  'ERP', 'PHP', 'iOS', 'SDK', 'CLI', 'CI', 'CD', 'B2B', 'B2C',
]);

function toTitleCase(str: string): string {
  if (!str.trim()) return str;
  return str
    .trim()
    .split(/\s+/)
    .map(word => {
      const upper = word.toUpperCase();
      if (ACRONYMS.has(upper)) return upper;
      // Preserve casing of known mixed-case tech names
      const lc = word.toLowerCase();
      const knownMixed: Record<string, string> = {
        'node.js': 'Node.js', 'react.js': 'React.js', 'vue.js': 'Vue.js',
        'next.js': 'Next.js', 'mongodb': 'MongoDB', 'postgresql': 'PostgreSQL',
        'graphql': 'GraphQL', 'typescript': 'TypeScript', 'javascript': 'JavaScript',
        'linkedin': 'LinkedIn', 'github': 'GitHub', 'gitlab': 'GitLab',
        'tailwindcss': 'TailwindCSS', 'mysql': 'MySQL', 'nosql': 'NoSQL',
        'devops': 'DevOps', 'restful': 'RESTful', 'saas': 'SaaS',
        'fintech': 'FinTech', 'edtech': 'EdTech',
      };
      if (knownMixed[lc]) return knownMixed[lc];
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(' ');
}

// Capitalise first letter only (for sentences that start mid-field)
function toSentenceCase(str: string): string {
  if (!str.trim()) return str;
  return str.trim().charAt(0).toUpperCase() + str.trim().slice(1);
}

// ─── Main generator ───────────────────────────────────────────────────────────
export function generateEmail(data: EmailFormData, variation = 0): GeneratedEmail {
  // ── Normalise user inputs to proper casing ─────────────────────────────────
  const name         = toTitleCase(data.name);
  const company      = toTitleCase(data.company);
  const role         = toTitleCase(data.role);
  const recipientName= toTitleCase(data.recipientName ?? '');
  const previousRole = toTitleCase(data.previousRole ?? '');
  const jobSource    = toTitleCase(data.jobSource?.trim() ?? '');
  // Skills: title-case each token individually
  const skillTokensRaw = data.skills.split(',').map(s => toTitleCase(s.trim())).filter(Boolean);

  const hasRole    = !!role.trim();
  const hasCompany = !!company.trim();
  const hasSkills  = skillTokensRaw.length >= 2;
  const isGeneric  = !hasRole && !hasSkills;

  const vars: Record<string, string> = {
    role:    role    || 'a suitable position',
    company: company || 'your organisation',
    name,
  };

  const { tone, tag, experience, employmentTypes } = data;

  // Skill list — already title-cased via skillTokensRaw
  const skillTokens = skillTokensRaw;
  const skillList =
    skillTokens.length > 2
      ? skillTokens.slice(0, -1).join(', ') + ', and ' + skillTokens[skillTokens.length - 1]
      : skillTokens.length === 2
      ? skillTokens.join(' and ')
      : skillTokens[0] ?? '';

  const v = variation;

  // Subject
  const subject = hasRole
    ? interpolate(pick(SUBJECTS[tone][tag], v), vars)
    : interpolate(pick(GENERIC_SUBJECTS[tone], v), vars);

  // NOTE: opening pool (OPENINGS / GENERIC_OPENINGS) is NOT used here.
  // openingSentence (built below) is the sole P1 — avoids all duplication.

  // Value prop — map ExperienceDuration to the right pool key
  const expKey = isGeneric ? 'fresher' : getExpKey(experience);
  const valueProp = pick(VALUE_PROPS[expKey]?.[tag] ?? VALUE_PROPS['fresher'][tag], v % 4);

  const skillIntro  = pick(SKILL_INTROS[tone], v + 2);
  const skillCloser = interpolate(pick(SKILL_CLOSERS[tone], v + 3), vars);
  const companyFit  = interpolate(pick(COMPANY_FIT[tone][tag], v % 6), vars);
  const closing     = interpolate(pick(CLOSINGS[tone][tag], v % 6), vars);
  const employmentPhrase = buildEmploymentPhrase(employmentTypes ?? [], tone, tag);

  // Experience sentence — uses normalised previousRole + previousJobType
  const expPhrase = buildExperiencePhrase(experience, tone, previousRole, data.previousJobType);

  // FIX 4 & 5: single non-stacking opening sentence
  const openingSentence = buildOpeningSentence(role, company, jobSource || undefined, tone);

  // JD integration
  const jdLine =
    data.jobDescription && data.jobDescription.trim().split(/\s+/).length >= 10
      ? "Having reviewed your job description carefully, I'm confident that my background directly addresses what you're looking for. "
      : '';

  // Optional extras
  const linksBlock = buildLinksBlock(data.linkedinUrl, data.portfolioUrl);
  const cvLine     = buildCvLine(data.attachCv, tone);
  const greeting   = buildGreeting(recipientName || undefined);

  // ── Assemble body ──────────────────────────────────────────────────────────
  const paragraphs: string[] = [];

  paragraphs.push(greeting);
  paragraphs.push('');

  // P1: Single opening sentence — tone + jobSource + role + company aware.
  //     This is the ONLY place intent is stated. No other sentence repeats it.
  paragraphs.push(openingSentence);
  paragraphs.push('');

  if (isGeneric) {
    // ── GENERIC MODE: no role, no skills ──────────────────────────────────
    // P2: Experience
    paragraphs.push(`${expPhrase}.`);
    paragraphs.push('');

    // P3: Eager-to-contribute
    paragraphs.push(
      tone === 'friendly'
        ? "I'm genuinely eager to contribute, keep learning, and grow in the right environment."
        : tone === 'bold'
        ? 'I am ready to contribute from day one and will not need hand-holding to deliver results.'
        : 'I am eager to contribute, learn, and grow in a professional environment where I can add genuine value.'
    );
    paragraphs.push('');
  } else {
    // ── SPECIFIC MODE ──────────────────────────────────────────────────────
    // P2: Experience + optional JD line
    paragraphs.push(`${jdLine}${expPhrase}.`);
    paragraphs.push('');

    // P3: Skills — ONLY when >= 2 skills provided
    if (hasSkills && skillList) {
      paragraphs.push(`${skillIntro} ${skillList}. ${skillCloser}`);
      paragraphs.push('');
    }
  }

  // P4: Employment types
  if (employmentPhrase) {
    paragraphs.push(employmentPhrase);
    paragraphs.push('');
  }

  // P5: Company fit (only when company provided)
  if (hasCompany) {
    paragraphs.push(companyFit);
    paragraphs.push('');
  }

  // P6: Links + CV
  const extras = [linksBlock, cvLine].filter(Boolean);
  if (extras.length) {
    paragraphs.push(extras.join('\n'));
    paragraphs.push('');
  }

  // P7: Closing CTA
  paragraphs.push(closing);
  paragraphs.push('');

  // Signature
  paragraphs.push(`Best regards,\n${name}`);

  const body        = paragraphs.join('\n');
  const suggestions = buildSuggestions(data);

  return { subject, body, suggestions };
}

// ─── Regenerate with next variation ──────────────────────────────────────────
export function regenerateEmail(data: EmailFormData, currentVariation: number): GeneratedEmail {
  return generateEmail(data, (currentVariation + 1) % 8);
}

// ─── Refine actions ───────────────────────────────────────────────────────────
