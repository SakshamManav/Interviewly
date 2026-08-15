# Interviewly

Real-time technical interview platform with peer-to-peer video, a synchronized collaborative code editor, and role-based interview workflows for interviewers and candidates.

**Live demo:** https://interviewly-lake.vercel.app/


---

## What it does

Interviewly lets an interviewer schedule a session, then run it live: audio/video call, shared code editor, and chat, all in one room. Interviewers get a calendar dashboard, candidate lookup, and private evaluation notes; candidates join via a unique room link and collaborate on code in real time. When the session ends, the code snapshot and session state are saved for later review.

---

## Technical highlights

**WebRTC signaling server** — Peer-to-peer audio/video is negotiated through a custom signaling layer built on Socket.io: offer/answer exchange and ICE candidate relay happen over WebSockets, while the actual media streams flow directly between peers for low latency.

**Real-time collaborative code editor** — Code changes sync across interviewer and candidate via Socket.io events, with turn-based editor locking so both sides can't write to the same region simultaneously and clobber each other's edits — a simpler, more predictable alternative to full operational-transform/CRDT merging.

**Role-based access control** — Interviewer and candidate roles get distinct permissions and UI: only interviewers can end sessions, edit the code template, or see private evaluation notes; candidates get a scoped view limited to their assigned room.

**Session lifecycle management** — Interview rooms are generated with unique tokens, and ending a session triggers a permanent save of the final code snapshot plus a session-state transition, so nothing live is lost once the call ends.

**Dual-channel real-time layer** — WebRTC handles the media (video/audio) while Socket.io independently handles application state (code sync, chat, presence) — separating the low-latency media path from the event-driven app logic.

---

## Architecture

```
        ┌──────────────┐            ┌──────────────┐
        │  Interviewer │            │  Candidate   │
        │   (React)    │            │   (React)    │
        └──────┬───────┘            └──────┬───────┘
               │                            │
               │      WebRTC (P2P)          │
               │◄──────media stream────────►│
               │                            │
               │      Socket.io (WS)        │
               ├──────signaling/code────────┤
               │      /chat events          │
               └──────────────┬─────────────┘
                               │
                      ┌────────▼────────┐
                      │  Node.js /      │
                      │  Express server │
                      └────────┬────────┘
                               │
                      ┌────────▼────────┐
                      │  MongoDB        │
                      │  (Mongoose ODM) │
                      └─────────────────┘
```

**Interview room flow:**

1. Interviewer schedules an interview and generates a unique room token
2. Candidate joins the room via the token; WebRTC handshake negotiated through the Socket.io signaling channel
3. Audio/video streams connect peer-to-peer; code editor and chat state sync via Socket.io events
4. Editor locking hands write access back and forth by turn to prevent merge conflicts
5. On session end, the final code snapshot and evaluation notes are persisted and session state is updated

---

## User roles

**Interviewer**
- Schedule interviews via a calendar dashboard
- Look up candidates by email or interview history
- Edit the live code template
- Take private evaluation notes during the session
- End the session and finalize saved state

**Candidate**
- View upcoming assigned interviews
- Join a secure room via a generated token
- Collaborate on code with turn-based write access
- Chat directly with the interviewer in real time

---

## Tech stack

| Layer | Choices |
|---|---|
| Frontend | React.js, Tailwind CSS |
| Backend | Node.js, Express.js |
| Real-time | WebRTC (P2P audio/video), Socket.io (code sync, chat, signaling) |
| Database | MongoDB, Mongoose |

---

## Database design

Core collections:
- **Users** — interviewer/candidate metadata
- **Interviews** — room status, scheduled timings, room tokens
- **Candidates** — historical info, email records
- **Interview Sessions** — saved code snapshots, private evaluation notes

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
 └── Accesses Room via Token ID
```
