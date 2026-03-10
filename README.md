# Vibe — Social Media Platform
### Prodigy Infotech Internship Task-05

A full-stack social media application built with **React + Node.js/Express + MongoDB**.

---

## 🚀 Features

### Core Features
- ✅ User profiles (create / edit)
- ✅ Create posts with text, images, and videos
- ✅ Like and unlike posts
- ✅ Comment on posts
- ✅ Post tagging system
- ✅ Delete your own posts

### Optional (Industry-standard) Features
- ✅ Follow / Unfollow users
- ✅ Personalized feed (only following's posts)
- ✅ Real-time notifications (like, comment, follow)
- ✅ Explore page with search & sort
- ✅ Trending tags
- ✅ Who to Follow suggestions

---

## 📁 Project Structure

```
socialapp/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   ├── Post.js
│   │   └── Notification.js
│   ├── routes/
│   │   ├── users.js
│   │   ├── posts.js
│   │   └── notifications.js
│   ├── uploads/          ← auto-created for media files
│   ├── server.js
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── Sidebar.jsx
    │   │   ├── PostCard.jsx
    │   │   └── CreatePostModal.jsx
    │   ├── context/
    │   │   └── AppContext.jsx
    │   ├── pages/
    │   │   ├── LoginPage.jsx
    │   │   ├── FeedPage.jsx
    │   │   ├── ExplorePage.jsx
    │   │   ├── NotificationsPage.jsx
    │   │   └── ProfilePage.jsx
    │   ├── api.js
    │   ├── App.js
    │   ├── index.js
    │   └── index.css
    └── package.json
```

---

## ⚙️ Prerequisites

Make sure you have these installed:
- **Node.js** (v16 or higher) — https://nodejs.org
- **MongoDB** — https://www.mongodb.com/try/download/community
- **npm** (comes with Node.js)

---

## 🛠️ Setup Instructions

### Step 1: Start MongoDB

**Windows:**
```bash
# Open Command Prompt as Administrator
net start MongoDB
```
Or just open the **MongoDB Compass** app — it starts the server automatically.

**Mac/Linux:**
```bash
brew services start mongodb-community
# OR
sudo systemctl start mongod
```

---

### Step 2: Setup & Start Backend

```bash
# Navigate to backend folder
cd socialapp/backend

# Install dependencies
npm install

# Start the backend server
npm run dev
```

You should see:
```
MongoDB connected
Server running on port 5000
```

---

### Step 3: Setup & Start Frontend

Open a **new terminal window**, then:

```bash
# Navigate to frontend folder
cd socialapp/frontend

# Install dependencies
npm install

# Start the React app
npm start
```

The app will open at: **http://localhost:3000**

---

## 🎮 How to Use

1. **Open** http://localhost:3000
2. **Create a new account** (enter username + display name)
3. **Create posts** using the "New Post" button in the sidebar
4. **Explore** posts from all users in the Explore tab
5. **Follow** other users to see their posts in your Feed
6. **Like and comment** on posts
7. **Check notifications** when others interact with your posts

> **Tip:** Open multiple browser tabs with different users (create multiple profiles) to test the follow and notification features!

---

## 🔌 API Endpoints

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users` | Get all users |
| POST | `/api/users` | Create user |
| GET | `/api/users/:id` | Get user by ID |
| PUT | `/api/users/:id` | Update profile |
| POST | `/api/users/:id/follow` | Follow/Unfollow |
| GET | `/api/users/:id/suggestions` | Suggested users |

### Posts
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/posts/feed/:userId` | Get personalized feed |
| GET | `/api/posts/explore` | Get all posts (with filters) |
| GET | `/api/posts/trending-tags` | Get trending hashtags |
| GET | `/api/posts/user/:userId` | Get user's posts |
| POST | `/api/posts` | Create post (supports media) |
| POST | `/api/posts/:id/like` | Like/Unlike post |
| POST | `/api/posts/:id/comment` | Add comment |
| DELETE | `/api/posts/:id` | Delete post |

### Notifications
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/notifications/:userId` | Get notifications |
| PUT | `/api/notifications/:userId/read` | Mark all as read |
| GET | `/api/notifications/:userId/unread-count` | Get unread count |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6 |
| State | React Context API |
| HTTP | Axios |
| Styling | CSS Variables + Custom Design System |
| Fonts | DM Sans + Syne (Google Fonts) |
| Toasts | react-hot-toast |
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose |
| File Uploads | Multer |

---

## 🐛 Troubleshooting

**"Cannot connect to MongoDB"**
→ Make sure MongoDB is running (see Step 1)

**"Port 5000 already in use"**
→ Kill the process: `npx kill-port 5000` then restart

**Media uploads not working**
→ The `uploads/` folder is auto-created on first upload. Make sure the backend is running.

**CORS errors in browser**
→ Ensure backend is running on port 5000 and frontend on 3000

---

## 📝 Note

This project skips authentication intentionally (as per requirements). Users simply select a profile to "log in". For production, you would add JWT-based authentication.

---

*Built for Prodigy Infotech Internship — Task 05*
