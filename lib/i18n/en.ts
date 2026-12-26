/**
 * English is the source dictionary: every other language must provide the
 * same keys (the `Dict` type enforces it).
 * In headings, *asterisks* mark the word set in the italic accent style.
 * `{years}` and `{n}` are filled in at render time.
 */
export const en = {
  // Navigation & chrome
  home: "Home",
  work: "Work",
  writing: "Writing",
  contact: "Contact",
  skipToContent: "Skip to content",
  menu: "Menu",
  close: "Close",
  commandMenu: "Open command menu",
  searchPlaceholder: "Type a command or search…",
  navigation: "Navigation",
  actions: "Actions",
  elsewhere: "Elsewhere",
  noResults: "No results found.",
  hintNavigate: "navigate",
  hintSelect: "select",
  hintClose: "close",
  theme: "Theme",
  themeLight: "Light",
  themeDark: "Dark",
  themeSystem: "System",
  language: "Language",
  backToTop: "Back to top",
  bookCall: "Book a call",
  role: "Senior Full-Stack Engineer",
  location: "Lagos, Nigeria",
  loading: "Loading…",

  // Hero
  availability: "Available for new projects",
  heroTitle: "I build *reliable* software that scales — from architecture to production.",
  heroIntro:
    "Senior full-stack engineer with {years}+ years of experience designing, building and running web platforms for teams in the UK, Ireland and Nigeria.",
  viewWork: "View my work",
  localTime: "Local time",
  portraitAlt: "Portrait of Valentine Eze",
  yearsExperience: "years of experience",

  // Stats
  statYears: "Years building software",
  statProducts: "Live products shipped",
  statCerts: "Certifications earned",
  statCountries: "Countries served",

  // About
  aboutMe: "About",
  aboutTitle: "Engineering that *holds up* in production.",
  aboutDescription1:
    "With over {years} years of experience in software development and infrastructure optimization, I focus on building reliable, scalable systems that solve real business problems. My work spans system design, development, deployment, and maintenance, with strong attention to performance, security, and long-term maintainability.",
  aboutDescription2:
    "I am proficient in automation, cloud technologies, and CI/CD practices, using them to improve delivery speed and operational reliability. I work comfortably across teams, translating business requirements into robust technical solutions, and I am driven by building resilient systems that enable organizations to scale efficiently.",
  highlights: "Highlights",
  highlight1: "Designed and deployed hotel and business management systems with integrated payments (Stripe).",
  highlight2: "Deployed and managed applications on AWS, with CI/CD pipelines using GitHub Actions.",
  highlight3: "Optimized databases and resolved performance issues under high traffic.",
  highlight4: "Served as a full-stack and cloud computing instructor and technical consultant.",

  // Selected work
  selectedWork: "Selected work",
  workTitle: "Products I’ve *built* and shipped.",
  projectsIntro:
    "From AI-powered event platforms to polling systems — live products for clients in the UK, Ireland and Nigeria.",
  visitSite: "Visit site",
  allProjects: "All projects",
  featured: "Featured",
  evenxDesc: "Event Management Platform | Ticketing | Event Analytics",
  pollDesc: "Polling Platform | Customer Rating System",
  prevailDesc: "Digital Accelerator | SaaS | Digital Marketing",
  rexaDesc: "Product Development | Cloud Solutions | Tech Consulting",
  wevestingDesc: "Web Application | Full-Stack Development",
  congressDesc: "AI-Powered Platform | Full-Stack Development",

  // Services
  howICanHelp: "How I can help",
  servicesTitle: "Senior engineering, *end to end*.",
  servicesIntro:
    "Hands-on support across the whole lifecycle — strategy, architecture, delivery and operations.",
  service1: "Technical Architecture & Strategic Planning",
  service1_desc: "Roadmaps and system designs that balance speed today with scale tomorrow.",
  service2: "Engineering Leadership & Team Mentorship",
  service2_desc: "Code reviews, standards and coaching that raise the whole team’s bar.",
  service3: "Distributed Systems Architecture",
  service3_desc: "Services, queues and APIs designed to stay fast and fault-tolerant.",
  service4: "System Modernization & Migration",
  service4_desc: "Move legacy systems to a modern stack without stopping the business.",
  service5: "Performance Engineering & Scalability",
  service5_desc: "Profiling, caching and database tuning for high-traffic workloads.",
  service6: "Technical Advisory & Code Review",
  service6_desc: "An experienced second opinion on your code, architecture and technical decisions.",
  service7: "Cloud Infrastructure & Deployment Strategy",
  service7_desc: "AWS, containers and CI/CD pipelines that make shipping routine.",
  service8: "Regulatory Compliance & Data Protection",
  service8_desc: "Security and privacy built in, aligned with UK and US standards.",

  // Experience
  workExperience: "Experience",
  experienceTitle: "Where I’ve *worked*.",
  viewFullExperience: "Full experience",
  present: "Present",
  remote: "Remote",
  job1_resp1:
    "Designed and developed robust, scalable, and secure web applications across the full stack (front-end, back-end, and database).",
  job1_resp2:
    "Defined system architecture, wrote clean and maintainable code, and enforced engineering best practices to ensure code quality.",
  job1_resp3:
    "Collaborated with UI/UX designers, product managers, and other engineers to translate requirements into functional solutions.",
  job1_resp4:
    "Optimized and maintained applications to ensure high performance, troubleshoot issues, and continuously improve scalability and efficiency.",
  job1_resp5:
    "Provided technical leadership and mentorship, conducted code reviews, and guided junior developers to enhance team capability.",
  job2_resp1: "Supported CI/CD pipeline implementation, enhancing software delivery efficiency and reducing errors.",
  job2_resp2:
    "Assisted in adopting IaC principles, streamlining resource management processes and improving provisioning time.",
  job2_resp3: "Contributed to the implementation of proactive monitoring solutions, reducing system downtime.",
  job2_resp4: "Administered and secured NGINX for load balancing, reverse proxy, and application delivery.",
  job2_resp5: "Developed and consumed RESTful APIs, enabling seamless communication between services.",
  job2_resp6:
    "Applied a strong understanding of TCP/IP, DNS, HTTP, SMTP, TLS/SSL, and PKI to design secure and reliable networked applications.",
  job3_resp1:
    "Designed and delivered Full-Stack Development courses covering HTML, CSS, JavaScript, React, and Node.js, helping students build real-world applications with clean coding practices.",
  job3_resp2:
    "Taught practical coding sessions using React, Express.js, and APIs, focusing on cloud deployment and version control with Git.",
  job3_resp3:
    "Guided students in building frontend and backend projects while providing career coaching on portfolios, debugging, and agile workflows.",
  job3_resp4:
    "Delivered lessons on React, Docker, Firebase, and AWS, organizing workshops to teach scalable application development.",
  job3_resp5:
    "Mentored students to create complete applications, focusing on responsive design, API integration, and agile project management.",
  job3_resp6: "Introduced students to the fundamentals of cloud computing.",
  job4_resp1:
    "Designed and implemented user-friendly frontend features using modern JavaScript frameworks such as React and Next.js.",
  job4_resp2:
    "Developed scalable backend services and RESTful APIs using technologies like Node.js and Python, with a 60% focus on backend development.",
  job4_resp3:
    "Implemented seamless integration between frontend and backend components to deliver cohesive user experiences and optimize system performance.",
  job4_resp4: "Adopted a micro-frontend architecture to speed up delivery and improve the user experience.",
  job4_resp5:
    "Hardened applications for security and scalability through proper authentication, encryption, validation, session management, and threat modeling.",

  // Work page
  workPageTitle: "A track record of *shipping*.",
  workIntro: "{years} years of designing, building and running software — and teaching others to do the same.",
  workExperienceTitle: "Experience",
  liveProjects: "Live projects",
  certificates: "Certifications",
  cert1: "Cloud DevOps Engineer",
  cert2: "Software Development Fundamentals",
  cert3: "Networking Fundamentals",
  cert4: "AWS: Addressing Security Risk | Coursera",
  cert5: "React (Basic) | HackerRank",
  cert6: "Oracle Cloud Infrastructure 2023 Certified Foundations Associate",
  cert7: "Database Fundamentals",
  cert8: "Introduction to Cloud Computing",
  cert9: "Security Fundamentals",
  cert10: "AWS Cloud Technical Essentials | Coursera",
  cert11: "JavaScript | HackerRank",

  // Writing
  writingTitle: "Writing",
  writingHeadline: "Notes from the *workbench*.",
  writingIntro: "Articles on architecture, delivery and running software in production.",
  latestWriting: "Latest writing",
  allArticles: "All articles",
  minRead: "{n} min read",
  readMore: "Read article",
  noArticles: "No articles published yet — subscribe below to hear about the first one.",
  viewMoreArticles: "Show more articles",
  newsletterTitle: "Newsletter",
  newsletterDescription: "Get notified when I publish new articles.",
  newsletterNote: "No spam — only new articles.",
  emailPlaceholder: "Enter your email",
  subscribe: "Subscribe",
  subscribing: "Subscribing…",
  subscribeSuccess: "Thank you for subscribing! You’ll receive updates on new articles.",
  subscribeError: "Failed to subscribe. Please try again.",
  invalidEmail: "Please enter a valid email address.",

  // Article
  backToWriting: "Back to writing",
  like: "Like",
  likes: "likes",
  liked: "Liked",
  share: "Share",
  shareArticle: "Share this article",
  copyLink: "Copy link",
  linkCopied: "Link copied!",
  shareOnX: "Share on X",
  shareOnLinkedIn: "Share on LinkedIn",
  keepReading: "Keep reading",
  writtenBy: "Written by",

  // Contact
  contactTitle: "Contact",
  contactHeadline: "Let’s build something *together*.",
  contactIntro: "Book a call or send a message — tell me about your product, your team and what you need.",
  getInTouch: "Get in touch",
  bookMeeting: "Book a meeting",
  bookCallDesc: "A 30-minute call to talk through your project, timeline and goals.",
  scheduleCall: "Schedule a meeting",
  sendMessage: "Send a message",
  sendMessageDesc: "Tell me about your project or question.",
  projectType: "What do you need?",
  optional: "Optional",
  ptProduct: "New product",
  ptWebApp: "Web application",
  ptCloud: "Cloud & DevOps",
  ptArchitecture: "Architecture review",
  ptMentoring: "Team mentoring",
  ptOther: "Something else",
  name: "Name",
  namePlaceholder: "Your name",
  email: "Email",
  message: "Message",
  messagePlaceholder: "Tell me about your project, goals and timeline…",
  sending: "Sending…",
  sendMessageBtn: "Send message",
  messageSent: "Message sent successfully! I’ll get back to you soon.",
  messageError: "Failed to send message. Please try again.",
  sendAnother: "Send another message",
  timeZone: "Time zone",

  // Closing call to action
  letsConnect: "Let’s connect",
  ctaTitle: "Have a project *in mind*?",
  ctaText: "Tell me what you’re building. A short call is usually enough to map out the next steps together.",

  // Footer
  footerTagline: "Building reliable, scalable software from Lagos — working remotely with teams anywhere.",
  footerPages: "Pages",

  // Not found
  notFoundTitle: "This page took a *wrong turn*.",
  notFoundText: "The page you’re looking for doesn’t exist or has moved.",
  backHome: "Back to home",

  // Booking & newsletter
  openInCalendly: "Open in Calendly",
  unsubscribeHeadline: "Leaving the *newsletter*?",
  unsubscribeText: "Confirm below and you’ll stop getting an email when a new article is published.",
  unsubscribeButton: "Unsubscribe",
  unsubscribing: "Unsubscribing…",
  unsubscribedHeadline: "You’re *unsubscribed*.",
  unsubscribedText: "You won’t get new-article emails any more. You can subscribe again at any time.",
  unsubscribeInvalid: "This link is invalid or incomplete. Please use the unsubscribe link from your latest email.",

  // Page sections
  currentRole: "Currently",
  techStack: "Tech stack",
  atAGlance: "At a glance",
  onThisPage: "On this page",
  certificatesTitle: "Always *learning*.",
  certificatesIntro: "Certifications across cloud, security, networking and software development.",
  locationLabel: "Location",
  genericError: "Something went wrong. Please try again.",
} satisfies Record<string, string>;

export type DictKey = keyof typeof en;
export type Dict = Record<DictKey, string>;
