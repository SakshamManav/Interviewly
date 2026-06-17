# Interviewly - Real-Time Technical Interview Platform

A full-stack real-time technical interview platform that allows interviewers to schedule meetings, conduct live audio/video calls with candidates via peer-to-peer connections, and collaborate simultaneously on a shared code editor.

The platform implements role-based access control, low-latency communication using WebRTC, and real-time document synchronization through Socket.io.

---

## Tech Stack

### Frontend
- React.js
- Tailwind CSS

### Backend
- Node.js
- Express.js

### Real-Time Communication
- WebRTC (Peer-to-Peer Audio & Video)
- Socket.io (Real-Time Code Sync & Chat Messaging)

### Database
- MongoDB
- Mongoose (ODM)

---

## Features

### Interviewer Features

- Create and schedule interviews via an interactive calendar dashboard
- Search and lookup candidate profiles by email or history
- Conduct dual-stream video and audio calls
- Access a collaborative code editor with live syntax highlighting
- Take private evaluator notes during live sessions
- End interviews to permanently save code snapshots and update session states

### Candidate Features

- View personalized upcoming interview schedules
- Join secure, unique interview rooms via generated room IDs
- Collaborate on code in real-time with automatic turn switching
- Exchange direct messages with the interviewer through an integrated chat panel
- Complete interviews with clear transition and completion states

### Real-Time Synchronization

- Peer-to-peer low-latency video and audio tracks via WebRTC mesh connections
- Event-driven WebSocket layer utilizing Socket.io for code updates
- Turn-based editor locking mechanics to cleanly prevent text-merge conflicts
- Instant synchronization of real-time text chat messages

---

## System Architecture

### User Roles

#### Interviewer

- Schedule interviews
- Manage calendar dashboard
- Edit live code template
- Access private developer evaluation notes
- End session controls

#### Candidate

- Join assigned interview room
- Write code dynamically during their turn
- Interact via live text and audio/video chat

---

## Database Design

Core collections include:

- Users (Interviewer/Candidate metadata)
- Interviews (Room status, scheduled timings, token codes)
- Candidates (Historical information, email entries)
- Interview Sessions (Saved code snapshots, private evaluation notes)

Relationships:

```text
Interviewer (User)
 ├── Schedules Interviews
 ├── Invites Candidates
 └── Saves Private Evaluation Notes

Interview Room
 ├── Establishes WebRTC Signaling
 ├── Syncs Code Editor via Socket.io
 └── Syncs Chat Logs

Candidate (User)
 ├── Receives Interview Invite
 └── Accesses Room Room via Token ID
