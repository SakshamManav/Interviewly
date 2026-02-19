const express = require("express");
const authenticate = require("../middleware/authentication");
const {
  createInterview,
  getMyInterviews,
  getInterviewById,
  updateInterviewStatus,
  getAllCondidates,
  saveNotesForInterviewer,
} = require("../controller/interview");

const { rateLimiter } = require("../middleware/rateLimiter");
const router = express.Router();

// Create interview (INTERVIEWER only)
router.post("/", authenticate, createInterview);

// Get interviews for logged-in user
router.get("/me", authenticate, rateLimiter, getMyInterviews);

// Get single interview (auth + access check)
router.get("/:id", authenticate,  getInterviewById);

// Update interview status
router.patch("/:id/status", authenticate, rateLimiter, updateInterviewStatus);

// get all candidates
router.get("/all/candidates", authenticate, rateLimiter, getAllCondidates);

// store notes for interiewer
router.patch("/notes/:roomId", authenticate, saveNotesForInterviewer);
module.exports = router;
