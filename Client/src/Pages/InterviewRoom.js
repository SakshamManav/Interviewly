import { useParams, useNavigate } from "react-router-dom";
import {
  connectSocket,
  disconnectSocket,
  joinRoom,
  offMessage,
  offUserJoined,
  onMessage,
  onUserJoined,
  sendAnswer,
  sendIceCandidate,
  sendMsg,
  sendOffer,
  onOffer,
  onAnswer,
  onIceCandidate,
  offOffer,
  offAnswer,
  offIceCandidate,
  onJoinedRoom,
  offJoinedRoom,
  setEditorControl,
  onEditorControlChange,
  offEditorControlChange,
  endInterview,
  onInterviewEnded,
  offInterviewEnded,
} from "../sockets/socket";
import { useEffect, useRef, useState } from "react";
import { createWebRTCHandler } from "../sockets/webRTC";
import { useDispatch, useSelector } from "react-redux";
import {
  getSingleInterview,
  updateInterviewStatus,
} from "../feature/interview/interviewAPI";
import Loader from "../Components/loader";
import CodeEditor from "../Components/CodeEditor";
import InterviewerNotesCard from "../Components/InterviewerNotesCard";

export default function InterviewRoom() {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const [userId, setUserId] = useState(null);
  const [msg, setMsg] = useState("");
  const [allMsgs, setAllMsgs] = useState([]);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isAudioOn, setIsAudioOn] = useState(true);
  const [expandedVideo, setExpandedVideo] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [isRemoteConnected, setIsRemoteConnected] = useState(false);
  const [interviewCompleted, setInterviewCompleted] = useState(false);
  const [showEditor, setShowEditor] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isRemoteScreenSharing, setIsRemoteScreenSharing] = useState(false);
  const [remoteCameraStream, setRemoteCameraStream] = useState(null); // Store remote camera stream
  const [remoteUserName, setRemoteUserName] = useState("Remote User"); // Store remote user's name
  const [editorControlledBy, setEditorControlledBy] = useState("candidate"); // Who can use the code editor

  // Refs for WebRTC
  const webrtcHandlerRef = useRef(null);
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const localScreenRef = useRef(null);
  const remoteScreenRef = useRef(null);
  const remoteCameraOverlayRef = useRef(null); // For camera overlay on screen share

  const currentInterview = useSelector(
    (state) => state.interview.currentInterview.data,
  );
  const loading = useSelector(
    (state) => state.interview.currentInterview.loading,
  );
  const dispatch = useDispatch();
  const handleOnChange = (e) => {
    setMsg(e.target.value);
  };

  const handleInterviewStatus = (status, id) => {
    dispatch(updateInterviewStatus({ status, id }));
  };

  const toggleScreenShare = async () => {

    const result =
      await webrtcHandlerRef.current?.toggleScreenShare(isScreenSharing);

    if (result?.success) {
      if (result.stream) {

        setIsScreenSharing(true);
        // Set stream after state update via setTimeout
        setTimeout(() => {
          if (localScreenRef.current) {
            localScreenRef.current.srcObject = result.stream;

          }
        }, 100);
      } else {
        setIsScreenSharing(false);
        if (localScreenRef.current) {
          localScreenRef.current.srcObject = null;
        }
      }
    }
  };

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      const userObj = JSON.parse(storedUser);
      setUserId(userObj._id);
      setUserRole(userObj.role);
    }

    dispatch(getSingleInterview(roomId));
  }, [dispatch, roomId]);

  useEffect(() => {
    document.title = `Interviewly - Interview Room ${roomId}`;
  }, [roomId]);

  useEffect(() => {

    // Don't automatically show completed screen on page load
    // Only show it when user actively clicks "End Interview"
    // if (currentInterview?.status === "completed") {
    //   setInterviewCompleted(true);
    // }

    // Determine remote user's name
    if (currentInterview && userId) {
      if (currentInterview.interviewerId?._id === userId) {
        // Current user is interviewer, remote user is candidate
        setRemoteUserName(currentInterview.candidateId?.name || "Remote User");
      } else if (currentInterview.candidateId?._id === userId) {
        // Current user is candidate, remote user is interviewer
        setRemoteUserName(currentInterview.interviewerId?.name || "Remote User");
      }
    }
  }, [currentInterview, userId]);

  // Sync remote camera stream to overlay when screen sharing starts or stream changes
  useEffect(() => {
    if (remoteCameraOverlayRef.current && remoteCameraStream) {
      remoteCameraOverlayRef.current.srcObject = remoteCameraStream;
      remoteCameraOverlayRef.current.play().catch(err => {

      });

    }
  }, [remoteCameraStream, isRemoteScreenSharing]);

  // WebRTC handler and initialize local stream and local screen
  const [localStreamReady, setLocalStreamReady] = useState(false);

  useEffect(() => {
    if (!currentInterview) return;

    // Allow camera initialization even if interview is marked as completed
    // This allows users to reload the page and continue

    webrtcHandlerRef.current = createWebRTCHandler(
      roomId,
      sendOffer,
      sendAnswer,
      sendIceCandidate,
    );

    // Initialize local video stream
    const initStream = async () => {
      try {

        const stream = await webrtcHandlerRef.current.initialLocalStream();
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }

        setLocalStreamReady(true);
      } catch (error) {

        alert('Failed to access camera/microphone. Please grant permissions and reload.');
      }
    };

    initStream();

    return () => {
      webrtcHandlerRef.current?.cleanup();
      setLocalStreamReady(false);
    };
  }, [roomId, currentInterview]);

  // Socket and WebRTC signaling setup
  useEffect(() => {
    // Wait for interview data to load
    if (!currentInterview) return;

    // Allow socket connection even if interview is marked as completed
    // This allows users to reload the page and continue

    // CRITICAL: Wait for local stream to be ready before connecting
    if (!localStreamReady) {

      return;
    }


    connectSocket();
    joinRoom(roomId);

    // Handle user joined - create offer
    onJoinedRoom(({ shouldCreateOffer }) => {
      console.log(
        "Successfully joined room, should create offer:",
        shouldCreateOffer,
      );
      if (shouldCreateOffer) {

        setTimeout(() => {
          webrtcHandlerRef.current?.createOffer(
            (remoteStream) => {
              // Camera + microphone stream

              if (remoteVideoRef.current) {
                remoteVideoRef.current.srcObject = remoteStream;
                // Explicitly play the video
                remoteVideoRef.current.play().catch(err => {

                });
                setIsRemoteConnected(true);
              }
              // Store in state for camera overlay
              setRemoteCameraStream(remoteStream);
              // Also set to camera overlay for screen share
              if (remoteCameraOverlayRef.current) {
                remoteCameraOverlayRef.current.srcObject = remoteStream;
                remoteCameraOverlayRef.current.play().catch(err => {

                });
              }
            },
            (remoteScreenStream) => {
              // Screen share stream

              if (remoteScreenRef.current) {
                remoteScreenRef.current.srcObject = remoteScreenStream;
                remoteScreenRef.current.play().catch(err => {

                });
                setIsRemoteScreenSharing(true);
              }
            }
          );
        }, 1000);
      }
    });
    onUserJoined((data) => {

    });

    // Handle incoming offer
    onOffer(({ offer }) => {

      webrtcHandlerRef.current?.handleOffer(
        offer,
        (remoteStream) => {
          // Camera + microphone stream

          if (remoteVideoRef.current) {
            remoteVideoRef.current.srcObject = remoteStream;
            // Explicitly play the video
            remoteVideoRef.current.play().catch(err => {

            });
            setIsRemoteConnected(true);
          }
          // Store in state for camera overlay
          setRemoteCameraStream(remoteStream);
          // Also set to camera overlay for screen share
          if (remoteCameraOverlayRef.current) {
            remoteCameraOverlayRef.current.srcObject = remoteStream;
            remoteCameraOverlayRef.current.play().catch(err => {

            });
          }
        },
        (remoteScreenStream) => {
          // Screen share stream

          if (remoteScreenRef.current) {
            remoteScreenRef.current.srcObject = remoteScreenStream;
            remoteScreenRef.current.play().catch(err => {

            });
            setIsRemoteScreenSharing(true);
          }
        }
      );
    });

    // Handle incoming answer
    onAnswer(({ answer }) => {

      webrtcHandlerRef.current?.handleAnswer(answer);
    });

    // Handle ICE candidates
    onIceCandidate(({ candidate }) => {

      webrtcHandlerRef.current?.handleIceCandidate(candidate);
    });

    // Handle chat messages
    onMessage(({ msg, userId, time }) => {
      setAllMsgs((prevMsgs) => [...prevMsgs, { msg, userId, time }]);
    });

    // Handle editor control changes
    onEditorControlChange(({ controlledBy }) => {

      setEditorControlledBy(controlledBy);
    });

    // Handle interview ended event
    onInterviewEnded(({ msg, roomId: endedRoomId }) => {
      console.log('Interview ended:', msg);
      setInterviewCompleted(true);
    });

    return () => {

      offUserJoined();
      offMessage();
      offOffer();
      offAnswer();
      offIceCandidate();
      offJoinedRoom();
      offEditorControlChange();
      offInterviewEnded();
      disconnectSocket();
    };
  }, [roomId, currentInterview, localStreamReady]);

  // Toggle video
  const toggleVideo = () => {
    const enabled = webrtcHandlerRef.current?.toggleVideo();
    setIsVideoOn(enabled);
  };

  // Toggle audio
  const toggleAudio = () => {
    const enabled = webrtcHandlerRef.current?.toggleAudio();
    setIsAudioOn(enabled);
  };

  // Toggle editor control (interviewer only)
  const toggleEditorControl = () => {
    const newControl = editorControlledBy === "candidate" ? "interviewer" : "candidate";
    setEditorControlledBy(newControl);
    setEditorControl({ roomId, controlledBy: newControl });
  };

  // End interview
  const handleEndInterview = () => {
    const confirmEnd = window.confirm(
      "Are you sure you want to end the interview?",
    );
    if (confirmEnd) {
      // Emit end interview event to notify all users in the room
      endInterview({ roomId });
      
      // Update interview status
      handleInterviewStatus("completed", roomId);
      
      // Show completion screen
      setInterviewCompleted(true);
    }
  };

  return loading ? (
    <Loader />
  ) : interviewCompleted ? (
    <div className="min-h-screen bg-[#452829] flex items-center justify-center px-4">
      <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl shadow-lg p-8 max-w-md w-full text-center">
        <div className="mb-6">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-green-500 rounded-full mb-4">
            <svg
              className="w-12 h-12 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-amber-300 mb-3">
            Interview Completed!
          </h1>
          <p className="text-amber-100 text-lg mb-6">
            Thank you for participating. The interview has been successfully
            completed and saved.
          </p>
          <div className="bg-amber-400/20 border border-amber-400/30 rounded-lg p-4 mb-6">
            <p className="text-amber-200 text-sm">
              You can now safely close this page or return to your dashboard to
              view your interview history.
            </p>
          </div>
        </div>
        <button
          onClick={() => {
            // Cleanup WebRTC and socket connections before leaving
            webrtcHandlerRef.current?.cleanup();
            offUserJoined();
            offMessage();
            offOffer();
            offAnswer();
            offIceCandidate();
            offJoinedRoom();
            offEditorControlChange();
            offInterviewEnded();
            disconnectSocket();
            navigate("/dashboard", { state: { interviewFinished: true } });
          }}
          className="w-full bg-amber-600 hover:bg-amber-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors shadow-lg"
        >
          Go to Dashboard
        </button>
      </div>
    </div>
  ) : (
    <>
      <div className="min-h-screen bg-gray-900 p-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-2xl font-bold mb-4 text-white">
            Interview Room: {roomId}
          </h1>

          {/* Video Container */}
          <div className="relative mb-4">
            {expandedVideo ? (
              // Expanded view - Picture in Picture layout
              <div className="relative">
                {/* Main expanded video */}
                <div
                  className="bg-gray-800 rounded-lg overflow-hidden aspect-video relative cursor-pointer"
                  onClick={() => setExpandedVideo(null)}
                >
                  {expandedVideo === "remote" && !isRemoteConnected && (
                    <div className="absolute inset-0 flex items-center justify-center bg-gray-800 z-10">
                      <div className="text-center">
                        <div className="inline-block animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-amber-400 mb-4"></div>
                        <p className="text-amber-200">
                          Waiting for {remoteUserName}...
                        </p>
                      </div>
                    </div>
                  )}
                  {/* Show screen share if remote is expanded and sharing */}
                  {expandedVideo === "remote" && isRemoteScreenSharing ? (
                    <>
                      <video
                        ref={remoteScreenRef}
                        autoPlay
                        playsInline
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-2 right-2 bg-purple-600 text-white px-2 py-1 rounded text-xs">
                        ● SCREEN SHARING
                      </div>
                    </>
                  ) : (
                    <video
                      ref={
                        expandedVideo === "remote"
                          ? remoteVideoRef
                          : localVideoRef
                      }
                      autoPlay
                      playsInline
                      muted={expandedVideo === "local"}
                      className={`w-full h-full object-cover ${expandedVideo === "local" ? "mirror" : ""}`}
                    />
                  )}
                  <div className="absolute bottom-2 left-2 bg-black bg-opacity-50 text-white px-3 py-1 rounded text-sm">
                    {expandedVideo === "remote" ? (isRemoteScreenSharing ? `${remoteUserName}'s Screen` : remoteUserName) : "You"}
                  </div>
                  {expandedVideo === "remote" && isRemoteConnected && !isRemoteScreenSharing && (
                    <div className="absolute top-2 right-2 bg-red-600 text-white px-2 py-1 rounded text-xs">
                      ● LIVE
                    </div>
                  )}
                  <div className="absolute top-2 left-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-xs hover:bg-opacity-70">
                    Click to minimize
                  </div>
                </div>

                {/* Small overlay video in bottom-right */}
                <div
                  className="absolute bottom-4 right-4 w-48 md:w-64 bg-gray-800 rounded-lg overflow-hidden shadow-2xl cursor-pointer border-2 border-white hover:border-blue-500 transition-all"
                  onClick={(e) => {
                    e.stopPropagation();
                    setExpandedVideo(
                      expandedVideo === "remote" ? "local" : "remote",
                    );
                  }}
                >
                  <video
                    ref={
                      expandedVideo === "remote"
                        ? localVideoRef
                        : remoteVideoRef
                    }
                    autoPlay
                    playsInline
                    muted={expandedVideo === "remote"}
                    className={`w-full h-full object-cover ${expandedVideo === "remote" ? "mirror" : ""}`}
                  />
                  <div className="absolute bottom-1 left-1 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-xs">
                    {expandedVideo === "remote" ? "You" : remoteUserName}
                  </div>
                  {expandedVideo === "local" && (
                    <div className="absolute top-1 right-1 bg-red-600 text-white px-1 py-0.5 rounded text-[10px]">
                      ● LIVE
                    </div>
                  )}
                </div>
              </div>
            ) : (
              // Default grid view
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Remote Video (Other Person) or Remote Screen Share */}
                <div
                  className="bg-gray-800 rounded-lg overflow-hidden aspect-video relative cursor-pointer hover:ring-2 hover:ring-blue-500 transition-all"
                  onClick={() => setExpandedVideo("remote")}
                >
                  {!isRemoteConnected && (
                    <div className="absolute inset-0 flex items-center justify-center bg-gray-800 z-10">
                      <div className="text-center">
                        <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-amber-400 mb-4"></div>
                        <p className="text-amber-200 text-sm">
                          Waiting for {remoteUserName}...
                        </p>
                      </div>
                    </div>
                  )}
                  {/* Show screen share if remote is sharing, otherwise show camera */}
                  {isRemoteScreenSharing ? (
                    <>
                      <video
                        ref={remoteScreenRef}
                        autoPlay
                        playsInline
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-2 right-2 bg-purple-600 text-white px-2 py-1 rounded text-xs z-10">
                        ● SCREEN SHARING
                      </div>
                    </>
                  ) : (
                    <video
                      ref={!isRemoteScreenSharing ? remoteVideoRef : null}
                      autoPlay
                      playsInline
                      className="w-full h-full object-cover"
                    />
                  )}
                  <div className="absolute bottom-2 left-2 bg-black bg-opacity-50 text-white px-3 py-1 rounded text-sm">
                    {isRemoteScreenSharing ? `${remoteUserName}'s Screen` : remoteUserName}
                  </div>
                  {isRemoteConnected && !isRemoteScreenSharing && (
                    <div className="absolute top-2 right-2 bg-red-600 text-white px-2 py-1 rounded text-xs">
                      ● LIVE
                    </div>
                  )}
                  <div className="absolute top-2 left-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-xs hover:bg-opacity-70">
                    Click to expand
                  </div>
                </div>

                {/* Second Panel: Local Video (You) OR Remote Camera (if remote is sharing screen) */}
                <div
                  className="bg-gray-800 rounded-lg overflow-hidden aspect-video relative cursor-pointer hover:ring-2 hover:ring-blue-500 transition-all"
                  onClick={() => setExpandedVideo("local")}
                >
                  {/* If remote is sharing screen, show their camera here with NEW video element */}
                  {isRemoteScreenSharing ? (
                    <>
                      <video
                        ref={remoteVideoRef}
                        autoPlay
                        playsInline
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute bottom-2 left-2 bg-black bg-opacity-50 text-white px-3 py-1 rounded text-sm">
                        {remoteUserName}
                      </div>
                      <div className="absolute top-2 right-2 bg-red-600 text-white px-2 py-1 rounded text-xs">
                        ● LIVE
                      </div>
                    </>
                  ) : (
                    <>
                      <video
                        ref={localVideoRef}
                        autoPlay
                        playsInline
                        muted
                        className="w-full h-full object-cover mirror"
                      />
                      <div className="absolute bottom-2 left-2 bg-black bg-opacity-50 text-white px-3 py-1 rounded text-sm">
                        You
                      </div>
                    </>
                  )}
                  <div className="absolute top-2 left-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-xs hover:bg-opacity-70">
                    Click to expand
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Code Editor */}
          {showEditor && (
            <div className="mb-4 bg-gray-800 rounded-lg p-4">
              <CodeEditor
                roomId={roomId}
                isCodeEditorOpen={showEditor}
                role={userRole}
                editorControlledBy={editorControlledBy}
              />
            </div>
          )}

          {/* Controls */}
          <div className="flex flex-wrap justify-center gap-2 sm:gap-4 mb-4 px-2">
            <button
              onClick={toggleVideo}
              className={`px-3 sm:px-6 py-2 sm:py-3 rounded-lg font-medium transition-colors flex items-center gap-1 sm:gap-2 text-sm sm:text-base ${
                isVideoOn
                  ? "bg-gray-700 hover:bg-gray-600 text-white"
                  : "bg-red-600 hover:bg-red-700 text-white"
              }`}
            >
              {isVideoOn ? (
                <>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4 sm:h-5 sm:w-5"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
                  </svg>
                  <span className="hidden sm:inline">Video On</span>
                  <span className="sm:hidden">Video</span>
                </>
              ) : (
                <>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4 sm:h-5 sm:w-5"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M3.707 2.293a1 1 0 00-1.414 1.414l14 14a1 1 0 001.414-1.414l-.004-.003A7.001 7.001 0 0018 8a1 1 0 10-2 0 5 5 0 01-1.295 3.295l-.003-.003L13.414 10H13a3 3 0 01-6 0v-.586L4 3.414V8z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span className="hidden sm:inline">Video Off</span>
                  <span className="sm:hidden">Video</span>
                </>
              )}
            </button>

            <button
              onClick={toggleAudio}
              className={`px-3 sm:px-6 py-2 sm:py-3 rounded-lg font-medium transition-colors flex items-center gap-1 sm:gap-2 text-sm sm:text-base ${
                isAudioOn
                  ? "bg-gray-700 hover:bg-gray-600 text-white"
                  : "bg-red-600 hover:bg-red-700 text-white"
              }`}
            >
              {isAudioOn ? (
                <>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4 sm:h-5 sm:w-5"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span className="hidden sm:inline">Mic On</span>
                  <span className="sm:hidden">Mic</span>
                </>
              ) : (
                <>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4 sm:h-5 sm:w-5"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M3.707 2.293a1 1 0 00-1.414 1.414l14 14a1 1 0 001.414-1.414l-.004-.003A7.001 7.001 0 0018 8a1 1 0 10-2 0 5 5 0 01-1.295 3.295l-.003-.003L13.414 10H13a3 3 0 01-6 0v-.586L5.293 7.707A3 3 0 017 4a1 1 0 100 2 1 1 0 00-1 1v1a1 1 0 102 0V7a1 1 0 10-2 0v1a3 3 0 003 3h.586l-1.293-1.293A1 1 0 007 9V4a1 1 0 011.707-.707L11 5.586V4a3 3 0 016 0v4c0 .81-.32 1.546-.842 2.086l1.414 1.414A4.978 4.978 0 0018 8a1 1 0 10-2 0 3 3 0 01-3 3h-.586l-1.707-1.707A1 1 0 0011 9V5.414L7.707 2.121A1 1 0 006 2a1 1 0 00-.293 1.707zM11 14.93A7.001 7.001 0 006 8a1 1 0 10-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span className="hidden sm:inline">Mic Off</span>
                  <span className="sm:hidden">Mic</span>
                </>
              )}
            </button>

            <button
              onClick={() => setShowEditor(!showEditor)}
              className={`px-3 sm:px-6 py-2 sm:py-3 rounded-lg font-medium transition-colors flex items-center gap-1 sm:gap-2 text-sm sm:text-base ${
                showEditor
                  ? "bg-green-600 hover:bg-green-700 text-white"
                  : "bg-gray-700 hover:bg-gray-600 text-white"
              }`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4 sm:h-5 sm:w-5"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M12.316 3.051a1 1 0 01.633 1.265l-4 12a1 1 0 11-1.898-.632l4-12a1 1 0 011.265-.633zM5.707 6.293a1 1 0 010 1.414L3.414 10l2.293 2.293a1 1 0 11-1.414 1.414l-3-3a1 1 0 010-1.414l3-3a1 1 0 011.414 0zm8.586 0a1 1 0 011.414 0l3 3a1 1 0 010 1.414l-3 3a1 1 0 11-1.414-1.414L16.586 10l-2.293-2.293a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
              <span className="hidden sm:inline">
                {showEditor ? "Hide Editor" : "Code Editor"}
              </span>
              <span className="sm:hidden">Code</span>
            </button>

            {/* Editor Control Toggle - Only for Interviewer */}
            {userRole === "interviewer" && showEditor && (
              <button
                onClick={toggleEditorControl}
                className={`px-3 sm:px-6 py-2 sm:py-3 rounded-lg font-medium transition-colors flex items-center gap-1 sm:gap-2 text-sm sm:text-base ${
                  editorControlledBy === "candidate"
                    ? "bg-purple-600 hover:bg-purple-700 text-white"
                    : "bg-orange-600 hover:bg-orange-700 text-white"
                }`}
                title={`Editor controlled by ${editorControlledBy === "candidate" ? "Candidate" : "You"}`}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 sm:h-5 sm:w-5"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z"
                    clipRule="evenodd"
                  />
                </svg>
                <span className="hidden sm:inline">
                  {editorControlledBy === "candidate" ? "Candidate's Turn" : "Your Turn"}
                </span>
                <span className="sm:hidden">
                  {editorControlledBy === "candidate" ? "Candidate" : "You"}
                </span>
              </button>
            )}

            <button
              onClick={toggleScreenShare}
              className={`px-3 sm:px-6 py-2 sm:py-3 rounded-lg font-medium transition-colors flex items-center gap-1 sm:gap-2 text-sm sm:text-base ${
                isScreenSharing
                  ? "bg-blue-600 hover:bg-blue-700 text-white"
                  : "bg-gray-700 hover:bg-gray-600 text-white"
              }`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4 sm:h-5 sm:w-5"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M3 5a2 2 0 012-2h10a2 2 0 012 2v8a2 2 0 01-2 2h-2.22l.123.489.804.804A1 1 0 0113 18H7a1 1 0 01-.707-1.707l.804-.804L7.22 15H5a2 2 0 01-2-2V5zm5.771 7H5V5h10v7H8.771z"
                  clipRule="evenodd"
                />
              </svg>
              <span className="hidden sm:inline">{isScreenSharing ? "Stop Sharing" : "Share Screen"}</span>
              <span className="sm:hidden">Screen</span>
            </button>

            {userRole === "interviewer" && (
              <button
                onClick={handleEndInterview}
                className="px-3 sm:px-6 py-2 sm:py-3 rounded-lg font-medium transition-colors flex items-center gap-1 sm:gap-2 text-sm sm:text-base bg-red-600 hover:bg-red-700 text-white"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 sm:h-5 sm:w-5"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                    clipRule="evenodd"
                  />
                </svg>
                <span className="hidden sm:inline">End Interview</span>
                <span className="sm:hidden">End</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Interviewer Notes - Only for Interviewer */}
      {userRole === "interviewer" && <InterviewerNotesCard roomId={roomId} />}

      {/* Chat Icon Button - Responsive */}
      <button
        onClick={() => setIsChatOpen(!isChatOpen)}
        className="fixed bottom-4 right-4 md:bottom-6 md:right-6 w-14 h-14 md:w-16 md:h-16 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-lg flex items-center justify-center transition-all duration-300 z-50"
      >
        {isChatOpen ? (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-8 w-8"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        ) : (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-8 w-8"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
            />
          </svg>
        )}
      </button>

      {/* Chat Popup Box - Responsive */}
      {isChatOpen && (
        <div className="fixed bottom-24 right-6 w-96 max-w-[calc(100vw-3rem)] h-[500px] max-h-[70vh] bg-white rounded-lg shadow-2xl flex flex-col z-50 border border-gray-200 md:w-96 sm:bottom-20 sm:right-4">
          <div className="bg-blue-600 text-white px-4 py-3 rounded-t-lg flex items-center justify-between">
            <h3 className="font-semibold text-base md:text-lg">Chat</h3>
            <button
              onClick={() => setIsChatOpen(false)}
              className="hover:bg-blue-700 rounded p-1"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
            {allMsgs.length === 0 ? (
              <p className="text-gray-400 text-center mt-8">
                No messages yet. Start the conversation!
              </p>
            ) : (
              allMsgs.map((cur_msg, idx) =>
                cur_msg.userId === userId ? (
                  <div key={idx} className="flex justify-end">
                    <div className="bg-blue-600 text-white px-3 py-2 md:px-4 rounded-lg max-w-[75%] md:max-w-xs break-words">
                      <p className="text-xs md:text-sm">{cur_msg.msg}</p>
                      <span className="text-[10px] md:text-xs text-blue-100 mt-1 block">
                        {new Date(cur_msg.time).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div key={idx} className="flex justify-start">
                    <div className="bg-gray-200 text-gray-800 px-3 py-2 md:px-4 rounded-lg max-w-[75%] md:max-w-xs break-words">
                      <p className="text-xs md:text-sm">{cur_msg.msg}</p>
                      <span className="text-[10px] md:text-xs text-gray-500 mt-1 block">
                        {new Date(cur_msg.time).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                ),
              )
            )}
          </div>

          <div className="border-t border-gray-200 p-3 md:p-4 bg-white rounded-b-lg">
            <div className="flex gap-2">
              <input
                type="text"
                onChange={handleOnChange}
                value={msg}
                placeholder="Type a message..."
                className="flex-1 border border-gray-300 rounded-lg px-3 py-2 md:px-4 text-sm md:text-base focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                onKeyPress={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    if (!userId || !msg.trim()) return;
                    const time = Date.now();
                    sendMsg({ roomId, msg, time });
                    setAllMsgs((prevMsgs) => [
                      ...prevMsgs,
                      { msg, userId, time },
                    ]);
                    setMsg("");
                  }
                }}
              />
              <button
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 md:px-6 rounded-lg font-medium text-sm md:text-base transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                onClick={() => {
                  if (!userId || !msg.trim()) return;
                  const time = Date.now();
                  sendMsg({ roomId, msg, time });
                  setAllMsgs((prevMsgs) => [
                    ...prevMsgs,
                    { msg, userId, time },
                  ]);
                  setMsg("");
                }}
                disabled={!msg.trim()}
              >
                Send
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Local Screen (if sharing) */}
      {isScreenSharing && (
        <div className="fixed bottom-32 right-6 w-96 bg-gray-800 rounded-lg overflow-hidden shadow-2xl z-40 border-2 border-blue-500">
          <video
            ref={localScreenRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover"
          />
          <div className="absolute bottom-2 left-2 bg-black bg-opacity-50 text-white px-3 py-1 rounded text-sm">
            Your Screen
          </div>
          <div className="absolute top-2 right-2 bg-blue-600 text-white px-2 py-1 rounded text-xs">
            ● SHARING
          </div>
        </div>
      )}

      {/* Remote Screen (if remote user is sharing) */}
      {isRemoteScreenSharing && (
        <div className="fixed bottom-32 left-6 w-96 bg-gray-800 rounded-lg overflow-hidden shadow-2xl z-40 border-2 border-purple-500">
          <video
            ref={remoteScreenRef}
            autoPlay
            playsInline
            className="w-full h-full object-cover"
          />
          {/* Small camera overlay on remote screen share */}
          <div className="absolute top-2 left-2 w-32 h-24 bg-black rounded-lg overflow-hidden border-2 border-white shadow-lg">
            <video
              ref={remoteCameraOverlayRef}
              autoPlay
              playsInline
              className="w-full h-full object-cover"
            />
          </div>
          <div className="absolute bottom-2 left-2 bg-black bg-opacity-50 text-white px-3 py-1 rounded text-sm">
            Remote Screen
          </div>
          <div className="absolute top-2 right-2 bg-purple-600 text-white px-2 py-1 rounded text-xs">
            ● SHARING
          </div>
        </div>
      )}

      <style jsx>{`
        .mirror {
          transform: scaleX(-1);
        }
      `}</style>
    </>
  );
}
