export const siteConfig = {
  name: "Robotics Club IIT Jodhpur",
  shortName: "ROBOTICS IITJ",
  tagline: "Building autonomous systems, intelligent drones, and state-of-the-art robotic solutions at the Indian Institute of Technology Jodhpur.",
  metaDescription: "Official website of the Robotics Club, IIT Jodhpur. Exploring the frontiers of autonomous and intelligent systems for a better world",
  email: "robotics@iitj.ac.in",
  socials: {
    github: "https://github.com/RoboticsClubIITJ",
    linkedin: "https://www.linkedin.com/company/robotics-club-iit-jodhpur/",
    instagram: "https://www.instagram.com/roboticsiitj?igsh=ajh1aGllejJ5bzEw",
    discord: "https://discord.com/channels/785215759411839018/785216829580771328",
  },
  notionRepo: "https://app.notion.com/p/Robotics-Society-Knowledge-Repository-3a5f496d3f73818a8866c490e687b164",
  iitjSite: "https://iitj.ac.in",
  location: {
    name: "Anand Rathi Tinkerers' Lab (E-16 Berm)",
    address: "Indian Institute of Technology Jodhpur",
    city: "Karwar, NH 62, Jodhpur, Rajasthan 342030",
  },
};

export const navLinks = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Projects", href: "/projects" },
  { label: "Team", href: "/team" },
  { label: "Alumni", href: "/alumni" },
  { label: "Blogs", href: "/blogs" },
  { label: "Join Us", href: "/contact" },
  { label: "Knowledge Base", href: "https://app.notion.com/p/Robotics-Society-Knowledge-Repository-3a5f496d3f73818a8866c490e687b164", external: true },
];

export const whatWeDo = [
  {
    id: "ros",
    title: "Robot Middleware & ROS",
    icon: "cpu",
    description: "Robot Operating System (ROS 1/2) development, simulation environments (Gazebo), navigation and path planning module development",
    color: "cyan",
  },
  {
    id: "control",
    title: "Control Systems",
    icon: "sliders",
    description: "Robust feedback loops, PID/MPC controllers, state estimators, Kalman filtering, stability models for precise autonomous locomotion.",
    color: "violet",
  },
  {
    id: "cv",
    title: "Computer Vision",
    icon: "eye",
    description: "Visual SLAM (Simultaneous Localization and Mapping), real-time object detection models, sensor fusion, and ML/DL approaches for classification and decision making.",
    color: "emerald",
  },
  {
    id: "autonomous",
    title: "Autonomous Systems",
    icon: "navigation",
    description: "Drones, Mobile Robots, and Swarm Platforms — autonomous path planning, navigation stacks, and collision avoidance algorithms integrating AI/ML and RL for truly intelligent decision making and control.",
    color: "orange",
  },
  {
    id: "mechanical",
    title: "Mechanical Design & Manufacturing",
    icon: "settings",
    description: "CAD design and assembly of mechanical structures and chassis, structural FEA strain analysis, fluid dynamics simulations, additive manufacturing, and smart manufacturing.",
    color: "rose",
  },
];

// Shared Google Form URL & Umbrella Programs for Club Projects
export const upcomingProjectsApplyUrl = "https://forms.gle/GoiKtNdcrfoPyWDH6";

export interface ProjectUmbrella {
  key: string;
  title: string;
  subtitle?: string;
  showApplyButton?: boolean;
}

// Ordered oldest -> newest; displayed newest -> oldest on /projects
export const projectUmbrellas: ProjectUmbrella[] = [
  {
    key: "inter-iit-14",
    title: "Inter-IIT Tech Meet 14.0",
  },
  {
    key: "spark-2026",
    title: "SPARK 2026",
    subtitle: "Summer Projects for Advanced Robotics and Kinematics",
  },
  {
    key: "inter-iit-15",
    title: "Inter-IIT Tech Meet 15.0",
  },
  {
    key: "winrar-2027",
    title: "WinRAR - 2027",
    subtitle: "Winter of Robotics and Automation with RoboSoc",
    showApplyButton: true,
  },
];

export interface Project {
  id: number;
  title: string;
  summary?: string;
  status: "Upcoming" | "Ongoing" | "Completed";
  program?: string;
  domains?: string[];
  mentors?: string[];
  contributors?: string[];
  docsLink?: string;
  projectDocLink?: string;
  demoLink?: string;
  /**
   * Optional images (up to 4; extras are ignored), e.g. ["/projects/my-project-1.jpg"] with files in
   * public/projects/. 1 image fills the frame; 2, 3 or 4 are laid out as a collage automatically.
   */
  images?: string[];
}

export const projects: Project[] = [
  {
    id: 1,
    program: "inter-iit-14",
    title: "Powered Lift Wing Design : LAT Aerospace (HP), Inter-IIT Tech Meet 14.0",
    summary: "This project was done as part of the problem statement provided by LAT Aerospace at the Inter-IIT Tech Meet 14.0. The project involved mechanical design(CAD), structural and aerodynamic analysis (through CFD simulations), mathematical modelling and optimization of a novel wing and thrust device for ultra high-lift STOL aircraft for civil aviation.",
    status: "Completed",
    domains: ["Aeromodelling", "Mechanical Design and Simulation", "Mathematical Modelling", "ML-based Design Optimization"],
    mentors: ["Aaroh Kale", "Sambhav Jha", "Shubham Tamboli"],
    contributors: ["Amay Shetty", "Akshita Maheshwari", "Divyansh Gopalka", "Ishita Tyagi", "Piyush Singh Bhati", "Taksh Mehta"],
    docsLink: "https://drive.google.com/file/d/1FL8QvINLsDvrL0wH9TxOm_2ekblwgY-p/view?usp=drive_link",
    images: ["/projects/wing-drawing.png", "/projects/Wing_Side_view.jpeg", "/projects/pressure-contours.png", "/projects/cfd-simulation.png"],
  },
  {
    id: 2,
    program: "inter-iit-14",
    title: "Autonomous Rover for Warehouse Rack Inventory Management : Eternal Robotics (MP), Inter-IIT Tech Meet 14.0",
    summary: "This project was done as part of the problem statement provided by Eternal Robotics at the Inter-IIT Tech Meet 14.0. The project involved development of a comprehensive autonomous mobile robot system capable of navigating warehouse environments and performing vertical scanning operations on storage racks, while capturing high-resolution visual data and storing it for real-time analysis and management",
    status: "Completed",
    domains: ["ROS", "Mechanical Design", "Computer Vision", "Electronics and Microcontrollers"],
    mentors: ["Anuj Patil"],
    contributors: ["Deepanshi Jain", "Himkesh Tak", "Parv Dixit", "Saigirish S", "Suraj Kumar", "Sweni Mehta"],
    docsLink: "#",
    demoLink: "#",
    // images: ["/projects/Eternal.png"],
  },
  {
    id: 3,
    program: "inter-iit-14",
    title: "Control System for Drone Stabilization and Precision Motion : Drona Aviation (LP), Inter-IIT Tech Meet 14.0",
    summary: "This project was done as part of the problem statement provided by Drona Aviation at the Inter-IIT Tech Meet 14.0. The project involved development of a complete, on-board stabilization and precise-motion system running entirely within the MagisV2 flight control firmware for the provided Pluto drone",
    status: "Completed",
    domains: ["Control Systems", "Firmware Development", "Computer Vision"],
    mentors: ["Priyanshu Shah"],
    contributors: ["Anjaneya Damle", "Hamza Ali", "Pranav Kala", "Shams Quamar"],
    docsLink: "#",
    demoLink: "#",
  },
  {
    id: 4,
    program: "spark-2026",
    title: "Swarm Exploration and Autonomous Mapping using ROS2",
    summary: "The project aims to develop a simulation-based multi-robot exploration and mapping framework using ROS2.",
    status: "Completed",
    domains: ["ROS"],
    mentors: ["Saigirish S"],
    contributors: ["Aditya Agarwal", "Bajrang", "Manan Jain", "Parth Bansal", "Rahul Shreevatsavan R V", "Shivansh Sahu"],
    docsLink: "https://github.com/RoboticsClubIITJ/Autonomous-Swarm-Exploration",
    demoLink: "https://drive.google.com/file/d/17-wGOdKjuQcJRdd-GCUNtt5XkCtPQphJ/view?usp=sharing",
  },
  {
    id: 5,
    program: "spark-2026",
    title: "Not Rocket Science: Physical Visual Servoing based Missile Guidance Simulator",
    summary: "The project aims to develop a vision-based guidance platform capable of tracking a visual target and simulating autonomous interception using classical guidance algorithms.",
    status: "Completed",
    domains: ["Computer Vision", "Control Systems"],
    mentors: ["Amay Shetty", "Anjaneya Damle"],
    contributors: ["Akshat Sarda", "Aman Sharma", "Palak Majethia", "Pranav Kuppa", "Saswat Rao"],
    docsLink: "https://github.com/RoboticsClubIITJ/missileGNC",
    demoLink: " ",
  },
  {
    id: 6,
    program: "spark-2026",
    title: "Bob Ross without ROS: A 3-Link Robotic Arm for Painting",
    summary: "The project aims to design and develop a three-link (3 DoF) robotic painting manipulator capable of converting image contours into executable trajectories and accurately reproducing them on a 2D canvas.",
    status: "Completed",
    domains: ["Computer Vision", "Mechanical Design and Manufacturing"],
    mentors: ["Anjaneya Damle", "Parv Dixit"],
    contributors: ["Divya Jangir", "Het Thakkar", "Janhavi Pawar", "Mudasir Baba", "Nayasha Goyal", "Ojas Patil", "Prachi Patil", "Samraddha Badaya", "Siddharth Lande"],
    docsLink: "https://github.com/RoboticsClubIITJ/painting-arm",
    demoLink: "https://drive.google.com/file/d/195XHLkWy5iVjdRQLi7VZiMxJ2RWG6nYR/view?usp=sharing",
    images: ["/projects/BobROSS1.jpeg"],
  },
  {
    id: 7,
    program: "spark-2026",
    title: "Drone Swarm: Trajectory Tracking and Multi-Drone Formation Control",
    summary: "The project aims to design and implement a multi-drone system where three nano drones can follow a desired trajectory and hold a formation relative to each other, with motion tracked by external sensors and commands sent over ROS.",
    status: "Completed",
    domains: ["Control Systems", "Computer Vision"],
    mentors: ["Krish Jain"],
    contributors: [],
    docsLink: "#",
    demoLink: "https://drive.google.com/file/d/1q_NkDvuzEiU21PGW2Qjm7ZJQqleYSb1O/view?usp=sharing",
  },
  {
    id: 8,
    program: "spark-2026",
    title: "HAVEN: Hostile-Aware Verifiable Election Network",
    summary: "The project aims to achieve cryptographically secure leader election among a swarm of WSNs under suitable constraints, and implement the protocol on low-end embedded devices (collaborative project with DevLup Labs@IITJ).",
    status: "Completed",
    domains: ["Embedded Systems", "Cryptography", "Communication Protocols"],
    mentors: ["Taksh Mehta"],
    contributors: ["Aishwarya Jain", "Akshat Sarda", "Arnav Agarwal", "Daksh Malviya", "Devavrat Khandekar", "Manan Jain", "Pranav Kuppa"],
    docsLink: "https://github.com/devlup-labs/HAVEN",
  },
  {
    id: 9,
    program: "spark-2026",
    title: "HiveMind: Multi-Agent Foraging with Emergent Discrete Communication under Partial Observability",
    summary: "This project aims to develop a multi-agent reinforcement learning framework to train partially observable robots to develop emergent communication for cooperative resource foraging (collaborative project with RAID@IITJ).",
    status: "Completed",
    domains: ["Autonomous Systems", "Reinforcement Learning", "Physics-based Simulation"],
    mentors: ["Taksh Mehta", "Soham Wad"],
    contributors: ["Hariom Pawar", "Het Thakkar", "Karmanya Patil", "Shivansh Sahu", "Udayrajsinh Vala"],
    docsLink: "https://github.com/SohamW101/HiveMind",
    images: ["/projects/Hivemind-1.png"]
  },
  {
    id: 10,
    program: "inter-iit-15",
    title: "High-speed Locomotion Policy for Wheeled Quadruped: xTerra Robotics (MP), Inter-IIT Tech Meet 15.0",
    summary: "This project was done as part of the problem statement provided by xTerra Robotics at the Inter-IIT Tech Meet 15.0. The project involved development of a robust, high-speed locomotion policy using reinforcement learning, trained in simulation and deployed on physical hardware to navigate dynamic environments with improved stability,agility and mobility.",
    status: "Completed",
    domains: ["Reinforcement Learning", "Wheeled Quadrupeds", "Sim2Real"],
    mentors: ["Piyush Singh Bhati", "Saigirish S", "Taksh Mehta"],
    contributors: ["Akshat Sarda", "Akshat Sinha", "Het Thakkar", "Pranav Kuppa", "Shivansh Sahu"],
    docsLink: "https://drive.google.com/file/d/1t-jtIkt7vpdYckQJkFB0-TaT93-_J4RS/view?usp=sharing",
    images: ["/projects/DHavvy.jpeg"],
  },
  {
    id: 11,
    program: "inter-iit-15",
    title: "Synchronized Multi-Drone Swarm Execution: Drona Aviation (MP), Inter-IIT Tech Meet 15.0",
    summary: "This project was done as part of the problem statement provided by Drona Aviation at the Inter-IIT Tech Meet 15.0. The project involved development of a multi-drone swarm platform using Pluto drones that enables coordinated execution of predefined drone formations and synchronised movements.",
    status: "Completed",
    domains: ["Drone Dynamics", "Control Systems", "Computer Vision"],
    mentors: ["Anjaneya Damle", "Priyanshu Shah", "Sambhav Jha"],
    contributors: ["Aditya Agarwal", "Aman Sharma", "Anuj Dhaked", "Arnav Agarwal", "Ojas Patil"],
    docsLink: "https://drive.google.com/file/d/10IvcsUGfK3COWRAUSlVuXyb5sU-4hBHG/view?usp=sharing",
    demoLink: "https://drive.google.com/file/d/1e7tyZCgM7DYdXrfX3esfdYYSoCpvf8Gj/view?usp=sharing"
  },
  {
    id: 12,
    program: "inter-iit-15",
    title: "High-Precision Multi-Channel DAQ and Diagnostic System for Robotics: xTerra Robotics (LP), Inter-IIT Tech Meet 15.0",
    summary: "This project was done as part of the problem statement provided by xTerra Robotics at the Inter-IIT Tech Meet 15.0. The project involved development of a compact, cost-effective, high-precision Data Acquisition (DAQ) and diagnostic system for a robot.",
    status: "Completed",
    domains: ["PCB Design", "Electronics"],
    mentors: ["Rudra Khokhani", "Sambhav Jha", "Sohom Sarkar"],
    contributors: ["Bajrang", "Rithvik Uppali", "Sai Deepak", "Saswat Rao"],
    docsLink: "https://drive.google.com/file/d/1oTzuUyIIPMldqa0j93qGfIfQpgVUw7In/view?usp=sharing"
  },
  {
    id: 13,
    program: "winrar-2027",
    title: "AeroScout",
    status: "Upcoming",
    mentors: ["Siddharth Lande", "Ojas Patil"],
    projectDocLink: "https://drive.google.com/file/d/1VF2-muAkwOdYRc5_giuKEGOzD8waFIaC/view?usp=sharing",
  },
  {
    id: 14,
    program: "winrar-2027",
    title: "Kestrel",
    status: "Upcoming",
    mentors: ["Daksh Malviya", "Mohammad Mudasir Baba", "Janhavi Pawar"],
    projectDocLink: "https://drive.google.com/file/d/1PkBOASCmuWkaxKx9ZsPIlRnK1pY2eE9a/view?usp=sharing",
  },
  {
    id: 15,
    program: "winrar-2027",
    title: "TARS v2",
    status: "Upcoming",
    mentors: ["Parth Bansal"],
    projectDocLink: "https://drive.google.com/file/d/18LZyXdULO1bIj9vuO-8vjhTZCBn4G5xi/view?usp=sharing",
  },
  {
    id: 16,
    program: "winrar-2027",
    title: "Code To Chip",
    status: "Upcoming",
    mentors: ["Pranav Kuppa", "Saswat Rao"],
    projectDocLink: "https://drive.google.com/file/d/1trSc0UxmtExruyW8wTVkBxgLtVBDgfRP/view?usp=sharing",
  },
  {
    id: 17,
    program: "winrar-2027",
    title: "ATLAS (Robotics Society × RAID)",
    status: "Upcoming",
    mentors: ["Akshat Sinha", "Harish Babu Balaji"],
    projectDocLink: "https://drive.google.com/file/d/1lgW6mxtHYY-hRlbn3cQurV2khVOOCcMf/view?usp=sharing",
  },
  {
    id: 18,
    program: "winrar-2027",
    title: "Phantom Drive (Robotics Society × DevlUp Labs)",
    status: "Upcoming",
    mentors: ["Pranav Kuppa", "Rithvik Uppali"],
    projectDocLink: "https://drive.google.com/file/d/1SE2DP8QFeYu-FWdgHQ3hahYhoNmXwl4a/view?usp=sharing",
  },
];

export const domainColors: Record<string, string> = {
  "ROS": "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
  "Computer Vision": "bg-violet-500/10 text-violet-400 border-violet-500/20",
  "Control Systems": "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  "Mechanical Design and Manufacturing": "bg-orange-500/10 text-orange-400 border-orange-500/20",
  "Autonomous Systems": "bg-blue-500/10 text-blue-400 border-blue-500/20",
  "Embedded Systems": "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  "Cryptography": "bg-rose-500/10 text-rose-400 border-rose-500/20",
  "Communication Protocols": "bg-pink-500/10 text-pink-400 border-pink-500/20",
  "Reinforcement Learning": "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
  "Physics-based Simulation": "bg-teal-500/10 text-teal-400 border-teal-500/20",
};

export interface TeamMember {
  id: number;
  name: string;
  role: string;
  email?: string;
  linkedin?: string;
  github?: string;
  image?: string;
}

export const coordinators: TeamMember[] = [
  {
    id: 1,
    name: "Amay Shetty",
    role: "Overall Coordinator",
    email: "b24mt1005@iitj.ac.in",
    linkedin: "https://www.linkedin.com/in/amay-shetty-859ba2325/",
    github: "https://github.com/Divergent3156",
    image: "/profiles/AMAY.jpeg",
  },
  {
    id: 2,
    name: "Taksh A. Mehta",
    role: "Overall Coordinator",
    email: "b24cs1115@iitj.ac.in",
    linkedin: "https://www.linkedin.com/in/taksh-mehta-054893322/",
    github: "https://github.com/taksh2406",
    image: "/profiles/Taksh.jpeg",
  },
  {
    id: 3,
    name: "Saigirish S",
    role: "Overall Coordinator",
    email: "b24me1066@iitj.ac.in",
    linkedin: "https://www.linkedin.com/in/saigirish-s-329130335/",
    github: "https://github.com/Saigirish23",
    image: "/profiles/Saigirish.jpeg",
  },
];

export const coreTeam: TeamMember[] = [
  {
    id: 1,
    name: "Anjaneya B. Damle",
    role: "Core Team",
    email: "b24ee1004@iitj.ac.in",
    linkedin: "https://www.linkedin.com/in/anjaneya-damle/",
    github: "https://github.com/anjaneya-damle",
    image: "/profiles/Anjaneya.jpeg",
  },
  {
    id: 2,
    name: "Parv Dixit",
    role: "Core Team",
    email: "b24ee1093@iitj.ac.in",
    linkedin: "https://www.linkedin.com/in/parv-dixit-095247311/",
    github: "https://github.com/parv2031",
    image: "/profiles/Parv_dixit.jpeg",
  },
  {
    id: 3,
    name: "Mohit Deharkar",
    role: "Core Team",
    email: "b24ch1023@iitj.ac.in",
    linkedin: "https://www.linkedin.com/in/mohitdeharkar/",
    github: "https://github.com/forbiddenscholar",
    image: "/profiles/Mohit.png",
  },
  {
    id: 4,
    name: "Piyush Singh Bhati",
    role: "Core Team",
    email: "b24cs1101@iitj.ac.in",
    linkedin: "https://www.linkedin.com/in/piyush-singh-bhati-5a074929a/",
    github: "https://github.com/Piyush2005-code",
    image: "/Piyush.png",
  },
  {
    id: 5,
    name: "Divyansh Gopalka",
    role: "Core Team",
    email: "b24me1025@iitj.ac.in",
    linkedin: "https://www.linkedin.com/in/divyansh-gopalka-b321b623b/",
    github: "",
    image: "",
  },
  {
    id: 6,
    name: "Deepanshi Jain",
    role: "Core Team",
    email: "b24me1022@iitj.ac.in",
    linkedin: "https://www.linkedin.com/in/deepanshi-jain-6a3b58316/",
    github: "",
    image: "",
  },
  {
    id: 7,
    name: "Himkesh Tak",
    role: "Core Team",
    email: "b24es1022@iitj.ac.in",
    linkedin: "https://www.linkedin.com/in/himkesh-tak/",
    github: "https://github.com/Himkeshtak",
    image: "",
  },
  {
    id: 8,
    name: "Krish Jain",
    role: "Core Team",
    email: "b24ee1097@iitj.ac.in",
    linkedin: "",
    github: "https://github.com/Krish-Jain-IITJ",
    image: ""
  }
];

export const mentors: TeamMember[] = [
  {
    id: 1,
    name: "Agam Harpreet Singh",
    role: "Mentor",
    email: "b23cm1004@iitj.ac.in",
    linkedin: "https://www.linkedin.com/in/agam-harpreet-singh/",
    github: "https://github.com/Agam77055",
    image: "",
  },
  {
    id: 2,
    name: "Bhargav Shekokar",
    role: "Mentor",
    email: "b23cs1008@iitj.ac.in",
    linkedin: "https://www.linkedin.com/in/bhargavshekokar/",
    github: "https://github.com/BhargavShekokar3425",
    image: "",
  },
  {
    id: 3,
    name: "Goutham A.S",
    role: "Mentor",
    email: "b23ee1024@iitj.ac.in",
    linkedin: "https://www.linkedin.com/in/gouthamas10/",
    github: "https://github.com/Goutham-IITJ",
    image: "",
  },
  {
    id: 4,
    name: "Priyanshu Shah",
    role: "Mentor",
    email: "b23cs1099@iitj.ac.in",
    linkedin: "https://www.linkedin.com/in/priyanshu-v-shah/",
    github: "https://github.com/Priyanshu-Shah",
    image: "",
  },
  {
    id: 5,
    name: "Rudra Thakar",
    role: "Mentor",
    email: "b23ee1100@iitj.ac.in",
    linkedin: "https://www.linkedin.com/in/rudra-thakar-19a83b287/",
    github: "https://github.com/BhargavShekokar3425",
    image: "",
  },
  {
    id: 6,
    name: "Sambhav Jha",
    role: "Mentor",
    email: "b23ee1092@iitj.ac.in",
    linkedin: "https://www.linkedin.com/in/sambhav-jha-61412528a/",
    github: "",
    image: "",
  },
  {
    id: 7,
    name: "Sohom Sarkar",
    role: "Mentor",
    email: "b23ee1099@iitj.ac.in",
    linkedin: "https://www.linkedin.com/in/sohom-sarkar-598b9b2aa/",
    github: "https://github.com/Sohom-Sarkar",
    image: "",
  },
  {
    id: 8,
    name: "Tula Mrudhul",
    role: "Mentor",
    email: "b23ee1076@iitj.ac.in",
    linkedin: "https://www.linkedin.com/in/tula-mrudhul/",
    github: "https://github.com/TulaMrudhul",
    image: "",
  },
];

export const facultyAdvisor = {
  name: "Dr. Binod Kumar",
  department: "Department of Electronics Engineering",
  institution: "IIT Jodhpur",
};

export const alumni = [
  {
    id: 1,
    name: "Aaroh Kale",
    batch: "B.Tech Class of 2026",
    position: "Masters student @ Delft University of Technology (TU Delft)",
    linkedin: "https://www.linkedin.com/in/aaroh-kale-4650a7253/",
  },
  {
    id: 2,
    name: "Anuj Patil",
    batch: "B.Tech Class of 2026",
    position: "Software Engineer @ Deloitte",
    linkedin: "https://www.linkedin.com/in/anuj-vijay-patil/",
  },
  {
    id: 3,
    name: "Dhruva Kumar Kaushal",
    batch: "B.Tech Class of 2026",
    position: "Software Engineer @ Plaid",
    linkedin: "https://www.linkedin.com/in/dhruvakkaushal/",
  },
  {
    id: 4,
    name: "Yash Golani",
    batch: "B.Tech Class of 2026",
    position: "Associate @ Caterpillar Inc",
    linkedin: "https://www.linkedin.com/in/yash-golani-144210106/",
  },
  {
    id: 5,
    name: "Dhyan Naik",
    batch: "B.Tech Class of 2025",
    position: "Analyst (Strategy, Corporate R&D) @ IHI Corporation",
    linkedin: "https://www.linkedin.com/in/dhyan-naik-a98974244/",
  },
  {
    id: 6,
    name: "Manan Jain",
    batch: "B.Tech Class of 2025",
    position: "Business Solutions Analyst @ ICICI Bank",
    linkedin: "https://www.linkedin.com/in/manan-srivastava-623097230/",
  },
  {
    id: 7,
    name: "Manan Srivastava",
    batch: "B.Tech Class of 2025",
    position: "Business Technology Solutions Associate @ ZS",
    linkedin: "https://www.linkedin.com/in/manan-srivastava-623097230/",
  },
  {
    id: 8,
    name: "Rishav Aich",
    batch: "B.Tech Class of 2025",
    position: "AI Engineer @ ICICI Bank",
    linkedin: "https://www.linkedin.com/in/rishav-aich-216a56227/",
  },
  {
    id: 9,
    name: "Vinay Tailor",
    batch: "B.Tech Class of 2025",
    position: "Assistant Manager @ International Tractors Limited",
    linkedin: "https://www.linkedin.com/in/vinay-tailor-9ab25a23a/",
  },
];
