# Online Exam Proctoring & Grading System

A complete full-stack web application that allows students to take online exams with proctoring features, automatic MCQ grading, and subjective answer storage.

## Features
- **Student Authentication:** JWT-based login and registration.
- **Dashboard:** View available exams and duration.
- **Exam Interface:** 
  - Timer countdown with auto-submit.
  - Tab switching detection and warning.
  - Webcam preview simulation for proctoring.
  - Randomize questions for each student.
- **Instant Grading:** Auto-grading for MCQs.
- **Result Page:** View scores instantly and download as PDF.
- **Admin Panel:** Create exams and add MCQ or Subjective questions.

## Tech Stack
- **Frontend:** HTML, CSS (Custom Glassmorphism design), JavaScript.
- **Backend:** Node.js, Express.js.
- **Database:** MySQL.

---

## Folder Structure
\`\`\`
online_exam_system/
│
├── backend/               # Node.js server
│   ├── config/            # DB configuration
│   ├── controllers/       # API Logic
│   ├── routes/            # Express routes
│   ├── server.js          # Entry point
│   ├── package.json       # Dependencies
│   └── .env               # Environment variables
│
├── frontend/              # Web application
│   ├── css/               # Stylesheets
│   ├── js/                # Client-side scripts
│   ├── index.html         # Login / Register
│   ├── dashboard.html     # Student Dashboard
│   ├── exam.html          # Exam interface
│   ├── result.html        # Score and PDF download
│   └── admin.html         # Admin dashboard
│
└── database/
    └── schema.sql         # Database schema and sample data
\`\`\`

---

## Step-by-Step Instructions to Run Locally

### 1. Database Setup
1. Install [MySQL](https://dev.mysql.com/downloads/installer/) if you don't have it.
2. Open your MySQL client (e.g., MySQL Workbench, phpMyAdmin, or CLI).
3. Create a new database named \`online_exam_system\` or simply run the provided SQL script:
   - Import the \`database/schema.sql\` file into your MySQL server.
   - This will create the required tables and insert sample records (Exams, Questions, Students).

*(Note: The sample students are 'john@example.com' and 'jane@example.com' with password 'password123', but you can just register a new account on the frontend.)*

### 2. Backend Setup
1. Ensure you have [Node.js](https://nodejs.org/) installed.
2. Open a terminal and navigate to the \`backend\` folder:
   \`\`\`bash
   cd "backend"
   \`\`\`
3. Install the required dependencies:
   \`\`\`bash
   npm install
   \`\`\`
4. Configure your `.env` file inside the `backend/` folder. Update the database credentials to match your local MySQL setup:
   \`\`\`env
   PORT=5000
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=online_exam_system
   JWT_SECRET=supersecretjwtkey123
   \`\`\`
5. Start the server:
   \`\`\`bash
   npm start
   # or
   node server.js
   \`\`\`
   You should see: \`Server is running on port 5000\`.

### 3. Frontend Setup
1. The frontend relies on vanilla HTML/JS and calls the local API (\`http://localhost:5000/api\`).
2. You can simply double-click \`frontend/index.html\` to open it in your browser.
3. For best results (to prevent CORS or origin issues), use a local server extension like **Live Server** in VS Code to serve the \`frontend/\` folder.
   - Right-click \`index.html\` -> "Open with Live Server".

### 4. Testing the Flow
1. **Admin:** Open \`admin.html\` to create a new exam or add questions.
2. **Student:** Open \`index.html\`, register a new account, and log in.
3. Go to the dashboard, click "Start Exam".
4. Allow webcam access when prompted.
5. Answer questions, test the tab-switching warning by switching tabs.
6. Submit or wait for the timer to run out.
7. Click "Download as PDF" on the Results page.
