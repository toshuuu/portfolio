export const portfolioData = {
  person: {
    name: "Toshal Kirange",
    label: "Computer Science Student / Developer / Larper",
    shortBio: "Building software, solving problems, and sleeping in public.",
    fullBio: "I'm a Computer Science Engineering student focused on building practical software and improving my problem-solving skills by solving challenging DSA problems.",
    status: "Currently Sleeping"
  },
  links: {
    github: "https://github.com/toshuuu ",
    linkedin: "https://www.linkedin.com/in/toshal-kirange",
    email: "mailto:toshalkirange8@gmail.com"
  },
  info: {
    education: "Computer Science Engineering",
    focus: "Software Development · DSA · Web",
    interests: "AI/ML · Open Source · Systems",
    learning: "Advanced DSA · Backend Development · AI"
  },
  skills: [
    { category: "LANGUAGES", items: "C++ · JavaScript · Python" },
    { category: "FRONTEND", items: "React · Vite · HTML · CSS" },
    { category: "BACKEND", items: "Node.js · Express" },
    { category: "DATABASE", items: "MongoDB · MySql · Sqlite · PostgreSQL" },
    { category: "TOOLS", items: "Git · GitHub · Postman · Vercel · Render · Npm" },
    { category: "CS FUNDAMENTALS", items: "DSA · OOPS · DBMS · Operating Systems · Computer Networks" }
  ],
  projects: [
    {
      id: "01",
      name: "Crisis Information Detection",
      description: "A system for identifying and analyzing crisis-related information from online sources to help surface relevant incidents and information.",
      tech: "React · Node.js · Express · MongoDB · SocketIO",
      github: "https://github.com/toshuuu/crisis-information-detector",
      demo: "https://crisis-misinformation-detector-hput9wc08.vercel.app/"
    },
    {
      id: "02",
      name: "Document Forgery Detection",
      description: "An OCR-based system that extracts text from document images, compares it with reference data, and identifies altered or mismatched content",
      tech: "Python · OpenCV · React · Express · MongoDB",
      github: "#",
      demo: "#"
    },
    {
      id: "03",
      name: "P2P Automation Platform",
      description: "Multi-tenant Procure-to-Pay platform for manufacturers covering MRP & inventory, RFQs, purchase orders, goods receipt, 3-way invoice matching, and maker-checker payments—built with PostgreSQL row-level security, outbox event dispatching, deterministic email parsing, and 129 RBAC-guarded API endpoints.",
      tech: "TypeScript · NestJS · PostgreSQL · React · Vite · Docker",
      github: "#",
      demo: "#"
    },
    // {
    //   id: "03",
    //   name: "PROJECT NAME",
    //   description: "Description",
    //   tech: "Python · AI/ML",
    //   github: "#",
    //   demo: "#"
    // }
  ],
  stats: {
    leetcode: {
      // LeetCode username — used for live API fetch
      username: "toshal__",
      // Fallback values shown while loading or if API is unavailable
      solved: 364,
      easy: 183,
      medium: 164,
      hard: 17,
      contestRating: 1662,
      target: 500,
      // Approximate totals per difficulty (used for bar width % calculation)
      // These come from the API but are set here as reference values
      totalEasy: 961,
      totalMedium: 2105,
      totalHard: 967,
      recentSubmissions: [
        { id: 1, problem: "Two Sum", difficulty: "Easy", time: "2 hours ago" },
        { id: 2, problem: "LRU Cache", difficulty: "Medium", time: "1 day ago" },
        { id: 3, problem: "Merge K Sorted Lists", difficulty: "Hard", time: "2 days ago" }
      ]
    }
  },
  experience: [
    {
      year: "2026",
      role: "ROLE / CONTRIBUTION",
      org: "Organization",
      description: "Description of work or contribution."
    },
    {
      year: "2025",
      role: "ROLE / CONTRIBUTION",
      org: "Organization",
      description: "Description."
    }
  ],
  learning: [
    "Advanced DSA",
    "Backend Architecture",
    "AI / ML",
    "System Design"
    // "Open Source"
  ],
  currentWork: [
    {
      name: "Liquid Glass & Motion Animations",
      description: "Exploring physics-driven UI surfaces, optical refraction, and tactile neumorphism in React.",
      status: "Experimenting",
      stack: "React · Framer Motion · Tailwind CSS",
      href: "#projects"
    },
    {
      name: "DSA & Problem Solving",
      description: "Working consistently toward a 500-problem milestone across trees, graphs, and DP.",
      status: "Active",
      stack: "C++ · LeetCode · Algorithms",
      href: "#coding-journey"
    },
    {
      name: "P2P Automation Platform",
      description: "Architecting a multi-tenant Procure-to-Pay system with PostgreSQL RLS, 3-way invoice matching, MRP, and maker-checker payments.",
      status: "Building",
      stack: "NestJS · PostgreSQL · React",
      href: "#projects"
    },
    // {
    //   name: "Backend & System Design",
    //   description: "Building resilient REST APIs, real-time sockets, and clean database schemas.",
    //   status: "Building",
    //   stack: "Node.js · Express · MongoDB",
    //   href: "#skills"
    // }
  ]
};
