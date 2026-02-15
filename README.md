# 🐞 BugTracker Pro – Intelligent Bug & Job Management Dashboard

BugTracker Pro is a full-stack role-based issue tracking and workforce coordination platform developed as part of the Software Engineering and Project Management (SEPM) coursework.

The system simulates a real-world software development ecosystem where organizations can efficiently manage bugs, assign jobs, monitor freelancer availability, and track performance — all through a centralized dashboard.

## 🎯 Project Vision

Modern software development requires more than just bug logging — it demands structured workflows, resource allocation, and performance visibility.

BugTracker Pro bridges:

➡️ Issue Tracking  
➡️ Task Assignment  
➡️ Workforce Availability  
➡️ Performance Monitoring

into a single unified platform.

## 🧠 Software Engineering Concepts Implemented

This project demonstrates practical application of:

- **Role-Based Access Control (RBAC)**
- **Issue Lifecycle Management**
- **Resource Allocation**
- **Workflow Automation**
- **Task Prioritization**
- **System Monitoring**
- **RESTful Architecture**
- **Modular Frontend Design**

## 🌍 Real-World Relevance

BugTracker Pro mimics real industry tools like:

- **Jira**
- **Upwork Workflows**
- **GitHub Issues**

by integrating bug tracking + job management + talent availability into one system.

## 🏫 Academic Context

Developed as part of:

**Software Engineering & Project Management (SEPM)**

This project focuses on applying theoretical SDLC and project workflow concepts into a functional system.

## 📈 Key System Highlights

- Multi-role architecture (Admin / Company / Freelancer)
- Workforce availability tracking
- Bug-to-resource assignment mapping
- Performance monitoring dashboard
- Modular scalable backend design
- Expandable database-ready architecture

## Features

### For All Users
- **User Authentication**: Secure login and registration with role-based access
- **Role-Based Dashboards**: Customized dashboards for Admin, Company, and Freelancer roles
- **Bug Tracking**: Create, assign, update, and track bugs with priority levels
- **Job Management**: Create and manage jobs with deadlines and assignments

### For Companies
- **Market Availability**: View all freelancers and their availability status
- **Job Assignment**: Assign jobs to available freelancers based on workload
- **Bug Assignment**: Assign bugs to freelancers for resolution
- **Performance Monitoring**: Track freelancer performance and completion rates

### For Freelancers
- **Availability Management**: Set your availability status (Available/Busy)
- **Task Tracking**: View assigned bugs and jobs
- **Job Discovery**: Browse available open jobs
- **Performance Metrics**: Track your completed tasks

### For Admins
- **System Overview**: Comprehensive statistics and analytics
- **User Management**: View all users and their activity
- **Top Performers**: Identify and monitor top-performing freelancers
- **Market Monitoring**: Monitor overall market availability and trends

## Tech Stack

### Backend
- Node.js with Express
- JWT Authentication
- JSON-based data storage (easily upgradeable to MongoDB/PostgreSQL)
- RESTful API

### Frontend
- React 18
- React Router for navigation
- Axios for API calls
- Modern CSS with responsive design

## Installation

1. **Install root dependencies:**
   ```bash
   npm run install-all
   ```

2. **Start the development servers:**
   ```bash
   npm run dev
   ```

   This will start both the backend server (port 5000) and frontend (port 3000).

   Or start them separately:
   ```bash
   # Terminal 1 - Backend
   npm run server

   # Terminal 2 - Frontend
   npm run client
   ```

## Usage

1. **Register an Account:**
   - Visit `http://localhost:3000/register`
   - Choose your role: Admin, Company, or Freelancer
   - Complete registration

2. **Login:**
   - Visit `http://localhost:3000/login`
   - Enter your credentials

3. **Access Your Dashboard:**
   - Each role has a customized dashboard
   - Navigate using the top navigation bar

4. **Create Bugs/Jobs:**
   - Companies and Admins can create bugs and jobs
   - Assign them to available freelancers
   - Track their progress

5. **Manage Availability:**
   - Freelancers can update their availability status
   - Companies can view market availability

## Project Structure

```
bugtracker-pro/
├── server/
│   ├── index.js          # Express server and API routes
│   ├── data/             # JSON data storage (auto-created)
│   └── package.json
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/   # Reusable components
│   │   ├── context/      # React context (Auth)
│   │   ├── pages/        # Page components
│   │   ├── services/     # API service
│   │   └── App.js        # Main app component
│   └── package.json
└── package.json          # Root package.json
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Bugs
- `GET /api/bugs` - Get all bugs (filtered by role)
- `POST /api/bugs` - Create new bug
- `PUT /api/bugs/:id` - Update bug
- `DELETE /api/bugs/:id` - Delete bug

### Jobs
- `GET /api/jobs` - Get all jobs (filtered by role)
- `POST /api/jobs` - Create new job
- `PUT /api/jobs/:id` - Update job
- `DELETE /api/jobs/:id` - Delete job

### Admin
- `GET /api/admin/stats` - Get system statistics
- `GET /api/admin/users` - Get all users with stats

### Market
- `GET /api/market/availability` - Get freelancer availability
- `GET /api/market/freelancers` - Get available freelancers for assignment

## Default Roles

- **Admin**: Full system access, monitoring, and management
- **Company**: Create bugs/jobs, assign to freelancers, view market
- **Freelancer**: Manage availability, view assigned tasks, browse jobs

## Security Notes

- JWT tokens are used for authentication
- Passwords are hashed using bcrypt
- Role-based access control on all endpoints
- Change JWT_SECRET in production

## Future Enhancements

- Real-time notifications
- File attachments for bugs/jobs
- Comments and collaboration features
- Advanced analytics and reporting
- Email notifications
- Database integration (MongoDB/PostgreSQL)
- Search and filtering improvements
- Mobile responsive improvements

## License

MIT




