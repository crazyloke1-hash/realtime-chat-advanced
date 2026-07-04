# 💬 Advanced Real-Time Chat App

A full-featured real-time chat application with **login/signup, multiple rooms, private messaging (DMs), file/image sharing, and persistent message history**.

## Features
- 🔐 **User accounts** — signup/login with securely hashed passwords (bcrypt) and login tokens (JWT)
- 💾 **Message history** — every message is saved in MongoDB, so history survives refreshes/restarts
- 🏠 **Multiple rooms** — join the default `#general` room or create your own
- 📩 **Private messaging** — click any online user to open a 1-to-1 DM
- 📎 **File/image sharing** — send images (shown inline) or files (as a download link)
- ⌨️ **Typing indicators** — works in both rooms and DMs
- 🟢 **Online status** — see who's currently connected

## Tech Stack
- **Backend:** Node.js, Express
- **Real-time:** Socket.io
- **Database:** MongoDB (via Mongoose)
- **Auth:** JWT + bcrypt password hashing
- **File uploads:** Multer
- **Frontend:** Vanilla HTML/CSS/JavaScript (no framework needed)

## Project Structure
```
realtime-chat-advanced/
├── server.js              # Main server + Socket.io logic
├── package.json
├── .env.example            # Copy to .env and fill in your values
├── models/
│   ├── User.js
│   ├── Room.js
│   └── Message.js
├── routes/
│   ├── auth.js             # Signup/login REST endpoints
│   └── upload.js           # File upload REST endpoint
├── middleware/
│   └── auth.js             # Protects REST routes with JWT
└── public/
    ├── index.html          # Full frontend (login + chat UI)
    └── uploads/             # Uploaded files get saved here
```

## Setup Instructions

### Step 1: Install Node.js
Download from [nodejs.org](https://nodejs.org) if you don't already have it.

### Step 2: Get a free MongoDB database (MongoDB Atlas)
You don't need to install MongoDB locally — use the free cloud version:

1. Go to [cloud.mongodb.com](https://cloud.mongodb.com) and create a free account.
2. Create a new **free (M0) cluster**.
3. Under **Database Access**, create a database user with a username and password (save these).
4. Under **Network Access**, click **Add IP Address** → **Allow access from anywhere** (0.0.0.0/0) — fine for development/learning.
5. Click **Connect** on your cluster → **Drivers** → copy the connection string. It looks like:
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/
   ```
6. Replace `<username>` and `<password>` with the database user you created, and add `chatapp` as the database name at the end:
   ```
   mongodb+srv://myuser:mypassword@cluster0.xxxxx.mongodb.net/chatapp
   ```

### Step 3: Configure your environment
1. In the project folder, copy `.env.example` to a new file called `.env`
2. Open `.env` and paste in your MongoDB connection string:
   ```
   MONGODB_URI=mongodb+srv://myuser:mypassword@cluster0.xxxxx.mongodb.net/chatapp
   JWT_SECRET=any_long_random_string_you_make_up
   PORT=3000
   ```

### Step 4: Install dependencies
```powershell
npm install
```

### Step 5: Start the server
```powershell
npm start
```
You should see:
```
✅ Connected to MongoDB
✅ Server running at http://localhost:3000
```

### Step 6: Try it out
1. Open `http://localhost:3000` in your browser
2. Click "Sign up" and create an account
3. Open a **second browser** (or incognito window), sign up with a different username
4. Chat in `#general`, create a new room, click a username to DM them, or attach a file

## How the Advanced Features Work

**Authentication:** When you sign up/log in, the server creates a JWT (a signed token) and sends it back. The browser saves it and includes it every time it connects to Socket.io or calls the upload API, so the server always knows who you are.

**Message history:** Every message is saved to MongoDB as soon as it's sent. When you open a room or DM, the server fetches the last 100 messages and sends them to you before any new live messages arrive.

**Private messaging:** Each DM conversation gets a unique ID made from both usernames sorted alphabetically (e.g., `alex_sam`). Both people land in the same conversation "room" on the server no matter who opens it first.

**File sharing:** Files are uploaded via a normal HTTP request (not through the WebSocket) to keep things simple and reliable, saved into `public/uploads`, and then a chat message is sent containing the file's URL.

## Deploying It Live
1. Push the project to GitHub (the `.gitignore` already excludes `node_modules` and your `.env` secrets).
2. Create a free account on [Render](https://render.com).
3. Create a new Web Service, connect your repo, set the start command to `npm start`.
4. Add your `MONGODB_URI`, `JWT_SECRET`, and `PORT` as **environment variables** in Render's dashboard (don't upload your `.env` file — set them there instead).
5. Deploy — you'll get a live public URL.

## Ideas to Extend Further
- Message read receipts (double checkmarks)
- Edit/delete your own messages
- Push notifications for new DMs
- Group DMs (more than 2 people)
- Emoji reactions
- Profile pictures

## Resume Bullet Example
> Built a full-stack real-time chat application using Node.js, Express, Socket.io, and MongoDB, featuring JWT authentication, multi-room and private messaging, live file sharing, and persistent chat history; deployed publicly on Render.
