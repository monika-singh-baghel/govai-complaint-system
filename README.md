# 🏛️ GovAi — Complaint Management & Resolution System

<p align="center">
  <b>A smart digital platform for submitting, tracking, and managing citizen complaints.</b>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-TypeScript-61DAFB?logo=react&logoColor=white" />
  <img src="https://img.shields.io/badge/Node.js-Express-339933?logo=node.js&logoColor=white" />
  <img src="https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white" />
  <img src="https://img.shields.io/badge/Tailwind-CSS-06B6D4?logo=tailwindcss&logoColor=white" />
  <img src="https://img.shields.io/badge/JWT-Authentication-black?logo=jsonwebtokens" />
</p>

<p align="center">
  <a href="https://govai-complaint-system.vercel.app/">🌐 Live Demo</a>
</p>

---

## 📌 About The Project

**GovAi** is a full-stack complaint management and resolution platform designed to connect **citizens, government authorities, and administrators** through a centralized digital system.

Citizens can submit and track complaints, authorities can manage assigned complaints and update their status, while administrators can monitor users, complaints, departments, analytics, and system activity.

> 💡 **AI Note:** The current prototype uses rule-based and simulated AI-style processing for complaint category, priority, urgency, and sentiment. The architecture is designed so that real AI/ML models can be integrated in future versions.

---

## ✨ Key Features

<table>
<tr>
<td width="25%" align="center">

### 👤 Citizen

Submit complaints
Track status
View updates
Give feedback

</td>

<td width="25%" align="center">

### 🏢 Authority

View assigned complaints
Update status
Manage resolutions
Track timelines

</td>

<td width="25%" align="center">

### 🛡️ Admin

Manage users
Monitor complaints
Manage departments
View analytics

</td>

<td width="25%" align="center">

### 🤖 Insights

Priority detection
AI-style insights
Analytics
Complaint heatmap

</td>
</tr>
</table>

---

## ⚡ Intelligent Processing

GovAi provides automated complaint processing features such as:

* 🏷️ Complaint categorization
* 🚨 Priority and urgency assignment
* 🏢 Department assignment
* 😊 Sentiment-style analysis
* 🔔 Automated notifications
* 📋 Complaint timeline tracking
* 📊 Analytics and statistics
* 🗺️ Complaint heatmap visualization
* 🤖 AI-style complaint insights

---

## 🖥️ Screenshots

### 📊 Dashboards

<p align="center">
  <img src="screenshots/dashboard.png" width="48%" />
  <img src="screenshots/complaint.png" width="48%" />
</p>

<p align="center">
  <img src="screenshots/admin-dashboard.png" width="48%" />
  <img src="screenshots/authority-dashboard.png" width="48%" />
</p>

### 🤖 Intelligence & Analytics

<p align="center">
  <img src="screenshots/analytics.png" width="48%" />
  <img src="screenshots/ai-insights.png" width="48%" />
</p>

<p align="center">
  <img src="screenshots/heatmap.png" width="48%" />
  <img src="screenshots/user-management.png" width="48%" />
</p>

---

## 🏗️ System Architecture

<p align="center">
  <img src="screenshots/system-architecture.png" width="100%" />
</p>

The system follows a layered full-stack architecture:

**Users → React Frontend → REST API → Node.js/Express Backend → Mongoose → MongoDB**

Additional services handle authentication, notifications, analytics, heatmap visualization, and intelligent complaint processing.

---

## 🔄 Complaint Workflow

```text
Citizen
   ↓
Submit Complaint
   ↓
Frontend Validation
   ↓
REST API Request
   ↓
Backend Validation
   ↓
Category + Priority + Department
   ↓
Store Complaint in MongoDB
   ↓
Notification
   ↓
Authority Processes Complaint
   ↓
Status Update
   ↓
Resolution
   ↓
Citizen Feedback
```

---

## 🔐 Authentication & Authorization

GovAi uses **JWT-based authentication** with role-based authorization.

```text
Email + Password
       ↓
User Verification
       ↓
bcrypt Password Comparison
       ↓
JWT Token Generated
       ↓
Authorization Header
       ↓
JWT Middleware
       ↓
Role Authorization
       ↓
Protected API / Page
```

### 👥 User Roles

| Role         | Access                             |
| ------------ | ---------------------------------- |
| 👤 Citizen   | Raise and track complaints         |
| 🏢 Authority | Manage assigned complaints         |
| 🛡️ Admin    | Manage users and system operations |

---

## 🧰 Technology Stack

| Layer             | Technology         |
| ----------------- | ------------------ |
| Frontend          | React + TypeScript |
| Styling           | Tailwind CSS       |
| Build Tool        | Vite               |
| Routing           | React Router       |
| State Management  | Context API        |
| Backend           | Node.js + Express  |
| Database          | MongoDB            |
| ODM               | Mongoose           |
| Authentication    | JWT                |
| Password Security | bcrypt             |

---

## 🔌 API Highlights

| Method | Endpoint                 | Purpose             |
| ------ | ------------------------ | ------------------- |
| `POST` | `/api/auth/login`        | User login          |
| `POST` | `/api/auth/register`     | Register user       |
| `POST` | `/api/complaints/create` | Create complaint    |
| `GET`  | `/api/complaints`        | Retrieve complaints |
| `PUT`  | `/api/complaints/:id`    | Update complaint    |
| `POST` | `/api/feedback`          | Submit feedback     |

---

## 📂 Project Structure

```text
GovAi/
│
├── Backend/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   └── server.js
│
├── Frontend/
│   └── src/
│       ├── components/
│       ├── contexts/
│       ├── pages/
│       ├── lib/
│       └── App.tsx
│
├── screenshots/
│   ├── dashboard.png
│   ├── complaint.png
│   ├── admin-dashboard.png
│   ├── authority-dashboard.png
│   ├── analytics.png
│   ├── ai-insights.png
│   ├── heatmap.png
│   ├── user-management.png
│   └── system-architecture.png
│
└── README.md
```

---

## 🎬 Demo

🌐 **Live Application:**
https://govai-complaint-system.vercel.app/

### Example User Journey

```text
Login
  ↓
Raise Complaint
  ↓
Complaint Categorization
  ↓
Priority Assignment
  ↓
Department Assignment
  ↓
Authority Processing
  ↓
Status Update
  ↓
Resolution
  ↓
Citizen Feedback
```

---

## 🚀 Run Locally

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/monika-singh-baghel/govai-complaint-system.git
cd govai-complaint-system
```

### 2️⃣ Start Frontend

```bash
cd Frontend
npm install
npm run dev
```

### 3️⃣ Start Backend

Open another terminal:

```bash
cd Backend
npm install
npm start
```

Configure the required **MongoDB** and **JWT environment variables** before starting the backend.

---

## 🔮 Future Enhancements

* 🤖 Real NLP-based complaint classification
* 🖼️ Computer vision for image-based complaints
* 🔍 Duplicate complaint detection
* 📊 Advanced predictive analytics
* 🗺️ Location-based complaint analysis
* 📱 Dedicated mobile application
* 🔔 Real-time notifications
* 🌐 Multi-language support

---

## 🎯 Project Highlights

* ✅ Full-stack web application
* ✅ Role-based authentication and authorization
* ✅ RESTful API architecture
* ✅ MongoDB data modeling
* ✅ Complaint lifecycle management
* ✅ Automated notifications
* ✅ Analytics dashboard
* ✅ Complaint heatmap
* ✅ User management
* ✅ AI-style complaint insights
* ✅ Responsive UI
* ✅ Modular frontend and backend architecture

---

## 👩‍💻 Author

### **Monika Singh Baghel**

🎓 Computer Science Student
💻 Full-Stack Developer | DSA & Software Development Enthusiast

**GitHub:**
https://github.com/monika-singh-baghel

**Project:**
https://github.com/monika-singh-baghel/govai-complaint-system

---

## ⭐ Support

If you found this project interesting, consider giving the repository a ⭐.

<p align="center">
  <b>GovAi — Making Citizen Complaint Management Smarter 🚀</b>
</p>
