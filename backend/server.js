require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();

// Connect to MongoDB
connectDB();

// CORS — allow frontend served from file system and localhost dev servers
app.use(cors({
  origin: (origin, callback) => {
    const allowed = [
      'http://localhost:3000',
      'http://localhost:5500',
      'http://127.0.0.1:5500',
      'http://localhost:5000',
    ];
    // Allow requests with no origin (file:// protocol, Postman, etc.)
    if (!origin || allowed.includes(origin)) return callback(null, true);
    callback(null, true); // permissive for development
  },
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/jobs', require('./routes/jobs'));
app.use('/api/applications', require('./routes/applications'));

app.get('/', (req, res) => res.json({ message: 'Job Portal API running' }));

// 404 handler
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Server error', error: err.message });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, async () => {
  console.log(`Server running on port ${PORT}`);
  await seedData();
});

// ---------------------------------------------------------------------------
// Seed 6 dummy jobs on first run
// ---------------------------------------------------------------------------
async function seedData() {
  const Job = require('./models/Job');
  const User = require('./models/User');

  try {
    const count = await Job.countDocuments();
    if (count > 0) return;

    console.log('Seeding dummy data...');

    // Create a seed employer
    let employer = await User.findOne({ email: 'demo@employer.com' });
    if (!employer) {
      employer = await User.create({
        name: 'Demo Employer',
        email: 'demo@employer.com',
        password: 'password123',
        role: 'employer',
        company: 'TechCorp Inc.',
      });
    }

    // Create a seed student
    const studentExists = await User.findOne({ email: 'demo@student.com' });
    if (!studentExists) {
      await User.create({
        name: 'Demo Student',
        email: 'demo@student.com',
        password: 'password123',
        role: 'student',
      });
    }

    const jobs = [
      {
        title: 'Senior Frontend Developer',
        company: 'TechCorp Inc.',
        description: 'We are looking for a skilled Frontend Developer to join our growing team. You will be responsible for building and maintaining high-quality web applications. You will collaborate with designers and backend engineers to create seamless user experiences.',
        requirements: [
          '3+ years of experience with React or Vue.js',
          'Strong proficiency in HTML5, CSS3, and JavaScript (ES6+)',
          'Experience with REST APIs and GraphQL',
          'Familiarity with Git version control',
          'Excellent problem-solving skills',
        ],
        type: 'job',
        locationType: 'remote',
        location: 'New York, USA',
        salaryMin: 80000,
        salaryMax: 120000,
        skills: ['React', 'TypeScript', 'CSS', 'REST API'],
        deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        openings: 2,
        experience: 'senior',
        category: 'Technology',
        employer: employer._id,
        paymentVerified: true,
        applicantsCount: 34,
      },
      {
        title: 'UI/UX Design Intern',
        company: 'DesignStudio Co.',
        description: 'Exciting internship opportunity for a creative design student. You will work alongside senior designers on real client projects, contributing to wireframes, prototypes, and final UI designs.',
        requirements: [
          'Currently enrolled in a design or related program',
          'Proficiency in Figma or Adobe XD',
          'Basic understanding of design principles',
          'Portfolio demonstrating design work',
        ],
        type: 'internship',
        locationType: 'hybrid',
        location: 'San Francisco, USA',
        salaryMin: 1500,
        salaryMax: 2500,
        skills: ['Figma', 'Adobe XD', 'Prototyping', 'UI Design'],
        deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        openings: 3,
        experience: 'entry',
        category: 'Design',
        employer: employer._id,
        paymentVerified: true,
        applicantsCount: 58,
      },
      {
        title: 'Backend Node.js Engineer',
        company: 'CloudBase Solutions',
        description: 'Join our backend team to build scalable microservices and APIs. You will design, develop, and maintain server-side applications while ensuring performance, security, and reliability.',
        requirements: [
          '2+ years of Node.js development experience',
          'Strong knowledge of MongoDB or PostgreSQL',
          'Experience with Docker and Kubernetes',
          'Understanding of RESTful API design',
          'Familiarity with AWS or Azure cloud services',
        ],
        type: 'job',
        locationType: 'remote',
        location: 'Austin, TX',
        salaryMin: 90000,
        salaryMax: 130000,
        skills: ['Node.js', 'MongoDB', 'Docker', 'AWS', 'REST API'],
        deadline: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
        openings: 1,
        experience: 'mid',
        category: 'Technology',
        employer: employer._id,
        paymentVerified: true,
        applicantsCount: 22,
      },
      {
        title: 'Data Science Intern',
        company: 'Analytics Hub',
        description: 'We are seeking a motivated data science intern to assist with data analysis, model building, and visualization tasks. You will gain hands-on experience working with large datasets and machine learning algorithms.',
        requirements: [
          'Pursuing a degree in Data Science, Statistics, or CS',
          'Experience with Python (pandas, NumPy, scikit-learn)',
          'Basic knowledge of SQL',
          'Familiarity with data visualization tools',
        ],
        type: 'internship',
        locationType: 'onsite',
        location: 'Boston, MA',
        salaryMin: 2000,
        salaryMax: 3000,
        skills: ['Python', 'Machine Learning', 'SQL', 'pandas'],
        deadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
        openings: 2,
        experience: 'entry',
        category: 'Data Science',
        employer: employer._id,
        paymentVerified: false,
        applicantsCount: 91,
      },
      {
        title: 'Full Stack Developer',
        company: 'StartupX',
        description: 'Fast-growing startup looking for a versatile full stack developer. You will work across the entire stack from database design to pixel-perfect frontend implementation. Great opportunity to shape our product from the ground up.',
        requirements: [
          '2+ years full stack development experience',
          'Proficiency in React and Node.js',
          'Database design skills (SQL and NoSQL)',
          'Experience with cloud deployment',
          'Startup mindset and ability to work independently',
        ],
        type: 'job',
        locationType: 'hybrid',
        location: 'Chicago, IL',
        salaryMin: 75000,
        salaryMax: 110000,
        skills: ['React', 'Node.js', 'PostgreSQL', 'Redis', 'GraphQL'],
        deadline: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
        openings: 2,
        experience: 'mid',
        category: 'Technology',
        employer: employer._id,
        paymentVerified: true,
        applicantsCount: 47,
      },
      {
        title: 'Marketing & Growth Intern',
        company: 'BrandBoost Agency',
        description: 'Join our dynamic marketing team to learn growth hacking, content strategy, and digital marketing. You will contribute to real campaigns and see direct results of your work.',
        requirements: [
          'Studying Marketing, Communications, or related field',
          'Strong written and verbal communication',
          'Interest in social media and content creation',
          'Analytical mindset and attention to detail',
        ],
        type: 'internship',
        locationType: 'remote',
        location: 'Remote',
        salaryMin: 1000,
        salaryMax: 1800,
        skills: ['SEO', 'Content Marketing', 'Social Media', 'Analytics'],
        deadline: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
        openings: 4,
        experience: 'entry',
        category: 'Marketing',
        employer: employer._id,
        paymentVerified: true,
        applicantsCount: 113,
      },
    ];

    await Job.insertMany(jobs);
    console.log('Seed data created successfully.');
    console.log('Demo accounts:');
    console.log('  Employer - email: demo@employer.com | password: password123');
    console.log('  Student  - email: demo@student.com  | password: password123');
  } catch (err) {
    console.error('Seed error:', err.message);
  }
}
