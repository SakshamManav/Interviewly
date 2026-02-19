const Interview = require("../model/interview");
const { v4: uuidv4 } = require("uuid");
const User = require("../model/User");

const checkAndUpdateInterviewStatus = async (interview) => {
  if (interview.shouldBeExpired()) {
    interview.status = 'expired';
    await interview.save();
  } else if (interview.shouldAutoComplete()) {
    interview.status = 'completed';
    interview.completedAt = new Date();
    await interview.save();
  }
  return interview;
};

const createInterview = async (req, res) => {
  try {
    const { candidateId, scheduledAt } = req.body;
    // 1. Role check
    if (req.user.role !== "interviewer") {
      return res
        .status(403)
        .json({ msg: "Only interviewers can create interviews" });
    }

    // 2. Basic validation
    if (!candidateId || !scheduledAt) {
      return res
        .status(400)
        .json({ msg: "candidateId and scheduledAt are required" });
    }
    const interview = await Interview.create({
      interviewerId: req.user.userId,
      candidateId,
      roomId: uuidv4(),
      scheduledAt,
      status: "scheduled",
    });

    return res
      .status(201)
      .json({ msg: "Room is created successfully!", interview: interview });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Failed to create interview" });
  }
};

const getMyInterviews = async (req, res) => {
  try {
    let interviews;
    // console.log(req.user)
    if (req.user.role === "interviewer") {
      interviews = await Interview.find({ interviewerId: req.user.userId });
    } else {
      interviews = await Interview.find({ candidateId: req.user.userId });
    }

    // Check and update status for each interview
    for (let interview of interviews) {
      await checkAndUpdateInterviewStatus(interview);
    }

    res.json({ msg: "fetched all the interviews", interviews: interviews });
  } catch (err) {
    res.status(500).json({ msg: "Failed to fetch interviews" });
  }
};

const getInterviewById = async (req, res) => {
  try {
    let interview = await Interview.findOne({ roomId: req.params.id })
      .populate('interviewerId', 'name email')
      .populate('candidateId', 'name email');

    if (!interview) {
      return res.status(404).json({ msg: "Interview not found" });
    }

    const userId = req.user.userId;

    // Access control
    const isInterviewer = interview.interviewerId._id.toString() === userId;
    const isCandidate = interview.candidateId._id.toString() === userId;

    if (!isInterviewer && !isCandidate) {
      return res.status(403).json({ msg: "Access denied" });
    }

    // Check and update status
    interview = await checkAndUpdateInterviewStatus(interview);

    // If interview is scheduled, mark as ongoing when user joins
    if (interview.status === 'scheduled' && !interview.joinedAt) {
      interview.status = 'ongoing';
      interview.joinedAt = new Date();
      await interview.save();
    }

    res.json({ interview: interview });
  } catch (error) {
    res.status(500).json({ msg: "Failed to fetch interview" });
  }
};

const updateInterviewStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (req.user.role !== "interviewer") {
      return res.status(403).json({ msg: "candidate cant end the interview" });
    }
    if (!["ongoing", "completed", "expired"].includes(status)) {
      return res.status(400).json({ msg: "Invalid status value" });
    }

    const interview = await Interview.findOne({ roomId: req.params.id });

    if (!interview) {
      return res.status(404).json({ msg: "Interview not found" });
    }

    // Only interviewer can update status
    if (interview.interviewerId.toString() !== req.user.userId) {
      return res
        .status(403)
        .json({ msg: "Only interviewer can update status" });
    }
    
    interview.status = status;
    
    // Set completedAt timestamp when marking as completed
    if (status === 'completed') {
      interview.completedAt = new Date();
    }
    
    await interview.save();
    res.json(interview);
  } catch (error) {
    console.log(error);
    res.status(500).json({ msg: "Failed to update status" });
  }
};

const getAllCondidates = async (req, res) => {
  try {
    if (req.user.role !== "interviewer") {
      // console.log("hello i am candidate")
      return res.status(403).json({
        msg: "Only interviewer can get the information for all other candidates",
      });
    }
    const candidates = await User.find({ role: "candidate" }).select(
      "-password",
    );
    return res.status(200).json({ candidates });
  } catch (error) {
    res.status(500).json({ msg: "Failed to get candidates" });
  }
};

const saveNotesForInterviewer = async (req,res) => {
  console.log("hello")
  try {
    const roomId = req.params.roomId;
    if(req.user.role !== "interviewer"){
      return res.status(403).json({msg:"candidates cant save the notes"})
    }
    const interview = await Interview.findOne({ roomId: roomId });
    if (!interview) {
      return res
        .status(404)
        .json({ msg: "No interview available with given roomid" });
    }
    const text = req.body.text;
    if (!text || text.trim() === "") {
      return res.status(400).json({
        msg: "Feedback text is required",
      });
    }
    interview.notes.push({ text });
    await interview.save();
    res.status(200).json({ msg: "Successfully saved the message" });
  } catch (error) {
    res.status(500).json({ msg: "Failed to get candidates" });
  }
};

module.exports = {
  createInterview,
  getMyInterviews,
  getInterviewById,
  updateInterviewStatus,
  getAllCondidates,
  saveNotesForInterviewer,
  checkAndUpdateInterviewStatus
};
