const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

app.use(cors());
app.use(express.json());

// Data storage paths
const DATA_DIR = path.join(__dirname, 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const BUGS_FILE = path.join(DATA_DIR, 'bugs.json');
const JOBS_FILE = path.join(DATA_DIR, 'jobs.json');
const COMPANIES_FILE = path.join(DATA_DIR, 'companies.json');

// Initialize data files
async function initDataFiles() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    
    const files = [
      { path: USERS_FILE, default: [] },
      { path: BUGS_FILE, default: [] },
      { path: JOBS_FILE, default: [] },
      { path: COMPANIES_FILE, default: [] }
    ];
    
    for (const file of files) {
      try {
        await fs.access(file.path);
      } catch {
        await fs.writeFile(file.path, JSON.stringify(file.default, null, 2));
      }
    }
  } catch (error) {
    console.error('Error initializing data files:', error);
  }
}

// Helper functions
async function readData(filePath) {
  try {
    const data = await fs.readFile(filePath, 'utf8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

async function writeData(filePath, data) {
  await fs.writeFile(filePath, JSON.stringify(data, null, 2));
}

// Middleware
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Invalid or expired token' });
    req.user = user;
    next();
  });
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    next();
  };
}

// Auth Routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, name, role, companyName } = req.body;
    
    if (!email || !password || !name || !role) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const validRoles = ['admin', 'company', 'freelancer'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({ error: 'Invalid role' });
    }

    const users = await readData(USERS_FILE);
    
    if (users.find(u => u.email === email)) {
      return res.status(400).json({ error: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const userId = uuidv4();
    
    const newUser = {
      id: userId,
      email,
      password: hashedPassword,
      name,
      role,
      companyName: role === 'company' ? companyName : null,
      createdAt: new Date().toISOString(),
      isAvailable: role === 'freelancer' ? true : null,
      availabilityStatus: role === 'freelancer' ? 'available' : null
    };

    users.push(newUser);
    await writeData(USERS_FILE, users);

    if (role === 'company') {
      const companies = await readData(COMPANIES_FILE);
      companies.push({
        id: uuidv4(),
        userId,
        name: companyName,
        createdAt: new Date().toISOString()
      });
      await writeData(COMPANIES_FILE, companies);
    }

    const token = jwt.sign(
      { id: userId, email, role, name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: userId,
        email,
        name,
        role,
        companyName: newUser.companyName
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const users = await readData(USERS_FILE);
    const user = users.find(u => u.email === email);

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        companyName: user.companyName,
        isAvailable: user.isAvailable,
        availabilityStatus: user.availabilityStatus
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// User Routes
app.get('/api/users/me', authenticateToken, async (req, res) => {
  try {
    const users = await readData(USERS_FILE);
    const user = users.find(u => u.id === req.user.id);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      companyName: user.companyName,
      isAvailable: user.isAvailable,
      availabilityStatus: user.availabilityStatus
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/users/availability', authenticateToken, async (req, res) => {
  try {
    const { isAvailable, availabilityStatus } = req.body;
    const users = await readData(USERS_FILE);
    const userIndex = users.findIndex(u => u.id === req.user.id);
    
    if (userIndex === -1) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (users[userIndex].role !== 'freelancer') {
      return res.status(400).json({ error: 'Only freelancers can update availability' });
    }

    users[userIndex].isAvailable = isAvailable;
    users[userIndex].availabilityStatus = availabilityStatus;
    await writeData(USERS_FILE, users);

    res.json({
      isAvailable: users[userIndex].isAvailable,
      availabilityStatus: users[userIndex].availabilityStatus
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Bug Routes
app.get('/api/bugs', authenticateToken, async (req, res) => {
  try {
    const bugs = await readData(BUGS_FILE);
    const users = await readData(USERS_FILE);
    
    let filteredBugs = bugs;
    
    if (req.user.role === 'freelancer') {
      filteredBugs = bugs.filter(b => b.assignedTo === req.user.id);
    } else if (req.user.role === 'company') {
      filteredBugs = bugs.filter(b => b.companyId === req.user.id);
    }

    const bugsWithDetails = filteredBugs.map(bug => {
      const assignedUser = users.find(u => u.id === bug.assignedTo);
      const createdByUser = users.find(u => u.id === bug.createdBy);
      return {
        ...bug,
        assignedToName: assignedUser?.name || 'Unassigned',
        createdByName: createdByUser?.name || 'Unknown'
      };
    });

    res.json(bugsWithDetails);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/bugs', authenticateToken, async (req, res) => {
  try {
    const { title, description, priority, assignedTo } = req.body;
    
    if (!title || !description) {
      return res.status(400).json({ error: 'Title and description are required' });
    }

    const bugs = await readData(BUGS_FILE);
    const newBug = {
      id: uuidv4(),
      title,
      description,
      priority: priority || 'medium',
      status: 'open',
      createdBy: req.user.id,
      companyId: req.user.role === 'company' ? req.user.id : null,
      assignedTo: assignedTo || null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      comments: []
    };

    bugs.push(newBug);
    await writeData(BUGS_FILE, bugs);

    res.status(201).json(newBug);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/bugs/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, priority, status, assignedTo } = req.body;
    const bugs = await readData(BUGS_FILE);
    const bugIndex = bugs.findIndex(b => b.id === id);

    if (bugIndex === -1) {
      return res.status(404).json({ error: 'Bug not found' });
    }

    if (bugs[bugIndex].createdBy !== req.user.id && 
        bugs[bugIndex].assignedTo !== req.user.id && 
        req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to update this bug' });
    }

    if (title) bugs[bugIndex].title = title;
    if (description) bugs[bugIndex].description = description;
    if (priority) bugs[bugIndex].priority = priority;
    if (status) bugs[bugIndex].status = status;
    if (assignedTo !== undefined) bugs[bugIndex].assignedTo = assignedTo;
    bugs[bugIndex].updatedAt = new Date().toISOString();

    await writeData(BUGS_FILE, bugs);
    res.json(bugs[bugIndex]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/bugs/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const bugs = await readData(BUGS_FILE);
    const bugIndex = bugs.findIndex(b => b.id === id);

    if (bugIndex === -1) {
      return res.status(404).json({ error: 'Bug not found' });
    }

    if (bugs[bugIndex].createdBy !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to delete this bug' });
    }

    bugs.splice(bugIndex, 1);
    await writeData(BUGS_FILE, bugs);
    res.json({ message: 'Bug deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Job Routes
app.get('/api/jobs', authenticateToken, async (req, res) => {
  try {
    const jobs = await readData(JOBS_FILE);
    const users = await readData(USERS_FILE);
    
    let filteredJobs = jobs;
    
    if (req.user.role === 'freelancer') {
      filteredJobs = jobs.filter(j => j.assignedTo === req.user.id || j.status === 'open');
    } else if (req.user.role === 'company') {
      filteredJobs = jobs.filter(j => j.companyId === req.user.id);
    }

    const jobsWithDetails = filteredJobs.map(job => {
      const assignedUser = users.find(u => u.id === job.assignedTo);
      const createdByUser = users.find(u => u.id === job.createdBy);
      return {
        ...job,
        assignedToName: assignedUser?.name || 'Unassigned',
        createdByName: createdByUser?.name || 'Unknown'
      };
    });

    res.json(jobsWithDetails);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/jobs', authenticateToken, requireRole('company', 'admin'), async (req, res) => {
  try {
    const { title, description, priority, assignedTo, deadline } = req.body;
    
    if (!title || !description) {
      return res.status(400).json({ error: 'Title and description are required' });
    }

    const jobs = await readData(JOBS_FILE);
    const newJob = {
      id: uuidv4(),
      title,
      description,
      priority: priority || 'medium',
      status: 'open',
      createdBy: req.user.id,
      companyId: req.user.id,
      assignedTo: assignedTo || null,
      deadline: deadline || null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    jobs.push(newJob);
    await writeData(JOBS_FILE, jobs);

    res.status(201).json(newJob);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/jobs/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, priority, status, assignedTo, deadline } = req.body;
    const jobs = await readData(JOBS_FILE);
    const jobIndex = jobs.findIndex(j => j.id === id);

    if (jobIndex === -1) {
      return res.status(404).json({ error: 'Job not found' });
    }

    if (jobs[jobIndex].createdBy !== req.user.id && 
        jobs[jobIndex].assignedTo !== req.user.id && 
        req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to update this job' });
    }

    if (title) jobs[jobIndex].title = title;
    if (description) jobs[jobIndex].description = description;
    if (priority) jobs[jobIndex].priority = priority;
    if (status) jobs[jobIndex].status = status;
    if (assignedTo !== undefined) jobs[jobIndex].assignedTo = assignedTo;
    if (deadline) jobs[jobIndex].deadline = deadline;
    jobs[jobIndex].updatedAt = new Date().toISOString();

    await writeData(JOBS_FILE, jobs);
    res.json(jobs[jobIndex]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/jobs/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const jobs = await readData(JOBS_FILE);
    const jobIndex = jobs.findIndex(j => j.id === id);

    if (jobIndex === -1) {
      return res.status(404).json({ error: 'Job not found' });
    }

    if (jobs[jobIndex].createdBy !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to delete this job' });
    }

    jobs.splice(jobIndex, 1);
    await writeData(JOBS_FILE, jobs);
    res.json({ message: 'Job deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Admin Routes
app.get('/api/admin/stats', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const users = await readData(USERS_FILE);
    const bugs = await readData(BUGS_FILE);
    const jobs = await readData(JOBS_FILE);
    const companies = await readData(COMPANIES_FILE);

    const freelancers = users.filter(u => u.role === 'freelancer');
    const availableFreelancers = freelancers.filter(f => f.isAvailable);
    
    const stats = {
      totalUsers: users.length,
      totalCompanies: companies.length,
      totalFreelancers: freelancers.length,
      availableFreelancers: availableFreelancers.length,
      totalBugs: bugs.length,
      openBugs: bugs.filter(b => b.status === 'open').length,
      resolvedBugs: bugs.filter(b => b.status === 'resolved').length,
      totalJobs: jobs.length,
      openJobs: jobs.filter(j => j.status === 'open').length,
      completedJobs: jobs.filter(j => j.status === 'completed').length,
      topPerformers: getTopPerformers(users, bugs, jobs)
    };

    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/admin/users', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const users = await readData(USERS_FILE);
    const bugs = await readData(BUGS_FILE);
    const jobs = await readData(JOBS_FILE);

    const usersWithStats = users.map(user => {
      const userBugs = bugs.filter(b => b.assignedTo === user.id || b.createdBy === user.id);
      const userJobs = jobs.filter(j => j.assignedTo === user.id || j.createdBy === user.id);
      
      return {
        ...user,
        password: undefined,
        bugsCount: userBugs.length,
        jobsCount: userJobs.length,
        resolvedBugs: userBugs.filter(b => b.status === 'resolved').length,
        completedJobs: userJobs.filter(j => j.status === 'completed').length
      };
    });

    res.json(usersWithStats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

function getTopPerformers(users, bugs, jobs) {
  const freelancers = users.filter(u => u.role === 'freelancer');
  
  return freelancers.map(f => {
    const assignedBugs = bugs.filter(b => b.assignedTo === f.id);
    const assignedJobs = jobs.filter(j => j.assignedTo === f.id);
    
    return {
      id: f.id,
      name: f.name,
      email: f.email,
      bugsResolved: assignedBugs.filter(b => b.status === 'resolved').length,
      jobsCompleted: assignedJobs.filter(j => j.status === 'completed').length,
      totalTasks: assignedBugs.length + assignedJobs.length
    };
  }).sort((a, b) => (b.bugsResolved + b.jobsCompleted) - (a.bugsResolved + a.jobsCompleted))
    .slice(0, 10);
}

// Market Availability Route
app.get('/api/market/availability', authenticateToken, async (req, res) => {
  try {
    const users = await readData(USERS_FILE);
    const bugs = await readData(BUGS_FILE);
    const jobs = await readData(JOBS_FILE);

    const freelancers = users
      .filter(u => u.role === 'freelancer')
      .map(f => {
        const assignedBugs = bugs.filter(b => b.assignedTo === f.id);
        const assignedJobs = jobs.filter(j => j.assignedTo === f.id);
        
        return {
          id: f.id,
          name: f.name,
          email: f.email,
          isAvailable: f.isAvailable,
          availabilityStatus: f.availabilityStatus,
          currentBugs: assignedBugs.filter(b => b.status !== 'resolved').length,
          currentJobs: assignedJobs.filter(j => j.status !== 'completed').length,
          totalCompleted: assignedBugs.filter(b => b.status === 'resolved').length + 
                         assignedJobs.filter(j => j.status === 'completed').length
        };
      });

    res.json(freelancers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get available freelancers for assignment
app.get('/api/market/freelancers', authenticateToken, requireRole('company', 'admin'), async (req, res) => {
  try {
    const users = await readData(USERS_FILE);
    const bugs = await readData(BUGS_FILE);
    const jobs = await readData(JOBS_FILE);

    const freelancers = users
      .filter(u => u.role === 'freelancer' && u.isAvailable)
      .map(f => {
        const assignedBugs = bugs.filter(b => b.assignedTo === f.id && b.status !== 'resolved');
        const assignedJobs = jobs.filter(j => j.assignedTo === f.id && j.status !== 'completed');
        
        return {
          id: f.id,
          name: f.name,
          email: f.email,
          availabilityStatus: f.availabilityStatus,
          currentWorkload: assignedBugs.length + assignedJobs.length,
          completedTasks: bugs.filter(b => b.assignedTo === f.id && b.status === 'resolved').length +
                         jobs.filter(j => j.assignedTo === f.id && j.status === 'completed').length
        };
      });

    res.json(freelancers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Initialize and start server
initDataFiles().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});

