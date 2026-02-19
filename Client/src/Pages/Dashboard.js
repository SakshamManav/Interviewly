import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  getAllCandidates,
  myInterviews,
  createRomm,
} from "../feature/interview/interviewAPI";
import { useDispatch, useSelector } from "react-redux";
import Loader from "../Components/loader";
import ShareInvitation from "../Components/ShareInvitation";
import Calendar from "../Components/Calendar";
import { authenticate } from "../feature/auth/authAPI";

const Dashboard = ({ interviewFinsished }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const candidates = useSelector((state) => state.interview.candidates.data);
  const interviews = useSelector((state) => state.interview.interviews.data);
  const candidatesLoading = useSelector(
    (state) => state.interview.candidates.loading,
  );
  const interviewsLoading = useSelector(
    (state) => state.interview.interviews.loading,
  );
  const candidatesError = useSelector(
    (state) => state.interview.candidates.error,
  );
  const interviewsError = useSelector(
    (state) => state.interview.interviews.error,
  );
  const loading = candidatesLoading || interviewsLoading;
  const error = candidatesError || interviewsError;
  const [user, setUser] = useState();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [searchEmail, setSearchEmail] = useState("");
  const [searchResult, setSearchResult] = useState(null);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [scheduledAt, setScheduledAt] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  useEffect(() => {
    document.title = "Interviewly - Dashboard";
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      // Only fetch candidates if user is an interviewer
      if (user?.role === "interviewer") {
        await dispatch(getAllCandidates());
      }

      const interviewsResult = await dispatch(myInterviews());

      // Check if request failed with authentication error
      if (interviewsResult.error?.message === "Authentication required.") {
        localStorage.removeItem("user");
        navigate("/login");
      }
    };

    if (user) {
      fetchData();
    }
  }, [dispatch, navigate, user]);

  // Refetch interviews when coming from completed interview
  useEffect(() => {
    if (location.state?.interviewFinished && user) {
      console.log('Refetching interviews after completion');
      dispatch(myInterviews());
      // Clear the state to prevent refetch on subsequent renders
      window.history.replaceState({}, document.title);
    }
  }, [location.state, dispatch, user]);

  useEffect(() => {
    if (user) {

    }
  }, [user]);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Helper function to get user info by ID
  const getUserInfo = (userId) => {
    // Check if it's the current user
    if (user && user._id === userId) {
      return { name: user.name, email: user.email };
    }
    
    // Look up in candidates array (for interviewers)
    if (candidates && candidates.length > 0) {
      const candidate = candidates.find(c => c._id === userId);
      if (candidate) {
        return { name: candidate.name, email: candidate.email };
      }
    }
    
    return { name: null, email: null };
  };

  // Get the other participant's info for an interview
  const getParticipantInfo = (interview) => {
    if (!user) return { name: null, email: null, role: null, id: null };
    
    // If current user is interviewer, show candidate info
    if (user._id === interview.interviewerId) {
      const userInfo = getUserInfo(interview.candidateId);
      return {
        name: userInfo.name,
        email: userInfo.email,
        role: 'Candidate',
        id: interview.candidateId
      };
    }
    
    // If current user is candidate, show interviewer info
    if (user._id === interview.candidateId) {
      const userInfo = getUserInfo(interview.interviewerId);
      return {
        name: userInfo.name,
        email: userInfo.email,
        role: 'Interviewer',
        id: interview.interviewerId
      };
    }
    
    return { name: null, email: null, role: null, id: null };
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "scheduled":
        return "bg-blue-500";
      case "ongoing":
        return "bg-green-500";
      case "completed":
        return "bg-gray-500";
      case "expired":
        return "bg-red-500";
      default:
        return "bg-gray-400";
    }
  };

  useEffect(() => {
    // Filter out expected permission errors
    const permissionErrors = [
      "Only interviewer can get the information for all other candidates",
      "Only interviewer",
      "unauthorized",
    ];

    if (
      error &&
      !permissionErrors.some((permError) =>
        error.toLowerCase().includes(permError.toLowerCase()),
      )
    ) {
      alert(error);
    }
  }, [error]);

  // Get last 5 candidates
  const lastFiveCandidates =
    candidates && candidates.length > 0 ? candidates.slice(-5).reverse() : [];

  // Search handler
  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchEmail) return;
    const found = candidates.find((c) => c.email === searchEmail.trim());
    setSearchResult(found || null);
  };

  // Handle candidate selection
  const handleSelectCandidate = (candidate) => {
    setSelectedCandidate(candidate);
  };

  // Handle create interview
  const handleCreateInterview = async (e) => {
    e.preventDefault();
    if (!selectedCandidate || !scheduledAt) return;

    await dispatch(
      createRomm({
        candidateId: selectedCandidate._id,
        scheduleAt: scheduledAt,
      }),
    );

    // Reset form and close modal
    setShowCreateModal(false);
    setSelectedCandidate(null);
    setScheduledAt("");
    setSearchEmail("");
    setSearchResult(null);

    // Refresh interviews list
    dispatch(myInterviews());
  };

  // Handle join interview with confirmation for completed interviews
  const handleJoinInterview = (interview) => {
    if (interview.status === "completed") {
      const confirmed = window.confirm(
        "This interview has already been completed. Do you want to view it anyway?",
      );
      if (confirmed) {
        navigate(`/interview/${interview.roomId}`);
      }
    } else if (interview.status === "expired") {
      const confirmed = window.confirm(
        "This interview has expired. Do you want to view it anyway?",
      );
      if (confirmed) {
        navigate(`/interview/${interview.roomId}`);
      }
    } else {
      navigate(`/interview/${interview.roomId}`);
    }
  };

  // Sort interviews: scheduled/ongoing at top, then completed/expired at bottom
  // Within each group, sort by latest first
  const sortedInterviews = [...interviews].sort((a, b) => {
    const statusOrder = { scheduled: 1, ongoing: 1, expired: 2, completed: 2 };
    const aOrder = statusOrder[a.status] || 3;
    const bOrder = statusOrder[b.status] || 3;

    // If same group, sort by scheduledAt (latest first)
    if (aOrder === bOrder) {
      return new Date(b.scheduledAt) - new Date(a.scheduledAt);
    }

    return aOrder - bOrder;
  });

  // Pagination calculations
  const totalPages = Math.ceil(sortedInterviews.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedInterviews = sortedInterviews.slice(startIndex, endIndex);

  // Reset to page 1 when interviews change
  useEffect(() => {
    setCurrentPage(1);
  }, [interviews?.length]);

  // Pagination handlers
  const goToPage = (page) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const nextPage = () => goToPage(currentPage + 1);
  const prevPage = () => goToPage(currentPage - 1);

  useEffect(() => {
    const stopAllMediaStreams = () => {


      // Stop all video elements on the page
      document.querySelectorAll("video").forEach((video) => {
        if (video.srcObject) {
          const stream = video.srcObject;
          stream.getTracks().forEach((track) => {
            track.stop();

          });
          video.srcObject = null;
          video.load(); // Force reload to clear
        }
      });

      // Stop all audio elements
      document.querySelectorAll("audio").forEach((audio) => {
        if (audio.srcObject) {
          const stream = audio.srcObject;
          stream.getTracks().forEach((track) => {
            track.stop();

          });
          audio.srcObject = null;
        }
      });


    };

    if (location.state?.interviewFinsished) {
      // Small delay to ensure DOM is ready
      setTimeout(stopAllMediaStreams, 100);
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  return (
    <div className="min-h-screen bg-[#5a3738] text-white">
      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {user?.role === "interviewer" && (
          <button
            onClick={() => setShowCreateModal(true)}
            className="mb-6 px-6 py-3 bg-amber-400 hover:bg-amber-500 text-[#452829] font-semibold rounded-lg shadow-lg flex items-center gap-2 transition-colors"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
            Create Interview
          </button>
        )}

        {/* Calendar and Interviews Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Calendar - Takes 1 column on large screens */}
          <div className="lg:col-span-1">
            <Calendar interviews={interviews || []} />
          </div>

          {/* Recent Interviews Preview - Takes 2 columns on large screens */}
          <div className="lg:col-span-2">
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl shadow-lg p-6">
              <h2 className="text-2xl font-bold text-amber-200 mb-4">Upcoming Interviews</h2>
              {loading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-amber-400"></div>
                </div>
              ) : interviews && interviews.length > 0 ? (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {interviews
                    .filter(i => i.status === 'scheduled' || i.status === 'ongoing')
                    .slice(0, 5)
                    .map((interview) => {
                      const participantInfo = getParticipantInfo(interview);
                      return (
                      <div
                        key={interview._id}
                        className="bg-white/5 border border-white/10 rounded-lg p-4 hover:bg-white/10 transition-colors"
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="text-sm font-medium text-amber-100">
                              {formatDate(interview.scheduledAt)}
                            </div>
                            {participantInfo.name && (
                              <>
                                <div className="text-sm text-amber-200/90 mt-1 font-medium">
                                  {participantInfo.role}: {participantInfo.name}
                                </div>
                                {participantInfo.email && (
                                  <div className="text-xs text-amber-200/70 mt-0.5">
                                    {participantInfo.email}
                                  </div>
                                )}
                              </>
                            )}
                            <div className="text-xs text-amber-200/60 mt-1">
                              Room: {interview.roomId}
                            </div>
                          </div>
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-medium ${
                              interview.status === 'scheduled'
                                ? 'bg-blue-500/20 text-blue-300'
                                : 'bg-green-500/20 text-green-300'
                            }`}
                          >
                            {interview.status}
                          </span>
                        </div>
                      </div>
                    );})}
                </div>
              ) : (
                <div className="text-center py-8 text-amber-100/60">
                  No upcoming interviews
                </div>
              )}
            </div>
          </div>
        </div>

        {/* All Interviews List */}
        <div className="mt-8">
          <h2 className="text-2xl font-bold text-amber-200 mb-4">All Interviews</h2>
          {loading ? (
            <Loader />
          ) : (
            <div className="space-y-4">
            {interviews.length === 0 ? (
              <div className="text-center py-12 bg-white/5 rounded-lg border border-white/10">
                <p className="text-amber-100/60 text-lg">No interviews yet</p>
                {user?.role === "interviewer" && (
                  <p className="text-amber-100/40 text-sm mt-2">
                    Create your first interview to get started
                  </p>
                )}
              </div>
            ) : (
              <>
              {paginatedInterviews.map((interview) => {
                const participantInfo = getParticipantInfo(interview);
                return (
                <div
                  key={interview._id}
                  className={`backdrop-blur-md border rounded-lg p-4 sm:p-6 transition-colors z-0 ${
                    interview.status === "completed"
                      ? "bg-gray-700/30 border-gray-500/30 hover:bg-gray-700/40"
                      : interview.status === "expired"
                        ? "bg-red-900/20 border-red-500/30 hover:bg-red-900/30"
                        : "bg-white/10 border-white/20 hover:bg-white/15 cursor-pointer"
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3
                          className={`text-xl font-semibold ${
                            interview.status === "completed"
                              ? "text-gray-300"
                              : interview.status === "expired"
                                ? "text-red-300"
                                : "text-amber-200"
                          }`}
                        >
                          Interview Room
                        </h3>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium text-white ${getStatusColor(
                            interview.status,
                          )}`}
                        >
                          {interview.status}
                        </span>
                        {interview.status === "completed" && (
                          <span className="text-xs text-gray-400 italic">
                            (Archived)
                          </span>
                        )}
                        {interview.status === "expired" && (
                          <span className="text-xs text-red-400 italic">
                            (Expired)
                          </span>
                        )}
                      </div>
                      <p
                        className={`text-sm mb-1 ${
                          interview.status === "completed"
                            ? "text-gray-400"
                            : interview.status === "expired"
                              ? "text-red-300/70"
                              : "text-amber-100/70"
                        }`}
                      >
                        Room ID: {interview.roomId}
                      </p>
                      {participantInfo.name && (
                        <>
                          <p
                            className={`text-sm mb-1 flex flex-wrap items-center gap-2 ${
                              interview.status === "completed"
                                ? "text-gray-300"
                                : interview.status === "expired"
                                  ? "text-red-300/80"
                                  : "text-amber-100"
                            }`}
                          >
                            <span className="font-medium">{participantInfo.role}:</span>
                            <span className="font-semibold">{participantInfo.name}</span>
                            {participantInfo.id && (
                              <span className={`text-xs ${
                                interview.status === "completed"
                                  ? "text-gray-400"
                                  : interview.status === "expired"
                                    ? "text-red-300/60"
                                    : "text-amber-100/60"
                              }`}>
                                (ID: {participantInfo.id.substring(0, 8)}...)
                              </span>
                            )}
                          </p>
                          {participantInfo.email && (
                            <p
                              className={`text-xs mb-1 ml-2 ${
                                interview.status === "completed"
                                  ? "text-gray-400"
                                  : interview.status === "expired"
                                    ? "text-red-300/70"
                                    : "text-amber-100/70"
                              }`}
                            >
                               {participantInfo.email}
                            </p>
                          )}
                        </>
                      )}
                      {!participantInfo.name && participantInfo.id && (
                        <>
                          <p
                            className={`text-sm mb-1 ${
                              interview.status === "completed"
                                ? "text-gray-400"
                                : interview.status === "expired"
                                  ? "text-red-300/70"
                                  : "text-amber-100/70"
                            }`}
                          >
                            {participantInfo.role} ID: {participantInfo.id}
                          </p>
                          {participantInfo.email && (
                            <p
                              className={`text-xs mb-1 ml-2 ${
                                interview.status === "completed"
                                  ? "text-gray-400"
                                  : interview.status === "expired"
                                    ? "text-red-300/70"
                                    : "text-amber-100/70"
                              }`}
                            >
                              {participantInfo.email}
                            </p>
                          )}
                        </>
                      )}
                      <div
                        className={`flex items-center gap-2 text-sm ${
                          interview.status === "completed"
                            ? "text-gray-400"
                            : interview.status === "expired"
                              ? "text-red-300/60"
                              : "text-amber-100/60"
                        }`}
                      >
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                          />
                        </svg>
                        <span>{formatDate(interview.scheduledAt)}</span>
                      </div>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center mt-4 sm:mt-0">
                      {/* Share button - only show for scheduled interviews */}
                      {interview.status === "scheduled" && (
                        <ShareInvitation
                          roomId={interview.roomId}
                          scheduledAt={interview.scheduledAt}
                        />
                      )}

                      {/* Join/View button */}
                      <button
                        className={`px-4 py-2 font-medium rounded-lg transition-colors whitespace-nowrap ${
                          interview.status === "completed"
                            ? "bg-gray-500/50 hover:bg-gray-500/70 text-gray-200"
                            : interview.status === "expired"
                              ? "bg-red-500/50 hover:bg-red-500/70 text-red-100"
                              : "bg-amber-400/80 hover:bg-amber-400 text-[#452829]"
                        }`}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleJoinInterview(interview);
                        }}
                      >
                        {interview.status === "completed" ||
                        interview.status === "expired"
                          ? "View"
                          : "Join"}
                      </button>
                    </div>
                  </div>
                </div>
              );})}
              
              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 bg-white/5 rounded-lg p-4 border border-white/10">
                  {/* Page Info */}
                  <div className="text-amber-100/70 text-sm">
                    Showing {startIndex + 1} to {Math.min(endIndex, sortedInterviews.length)} of {sortedInterviews.length} interviews
                  </div>

                  {/* Navigation Buttons */}
                  <div className="flex items-center gap-2">
                    {/* Previous Button */}
                    <button
                      onClick={prevPage}
                      disabled={currentPage === 1}
                      className={`px-3 py-2 rounded-lg font-medium transition-colors ${
                        currentPage === 1
                          ? 'bg-gray-600/30 text-gray-400 cursor-not-allowed'
                          : 'bg-amber-600/30 hover:bg-amber-600/50 text-amber-100'
                      }`}
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                      </svg>
                    </button>

                    {/* Page Numbers */}
                    <div className="flex gap-1">
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                        // Show first page, last page, current page, and pages around current
                        const showPage = 
                          page === 1 || 
                          page === totalPages || 
                          (page >= currentPage - 1 && page <= currentPage + 1);
                        
                        // Show ellipsis
                        const showEllipsisBefore = page === currentPage - 2 && currentPage > 3;
                        const showEllipsisAfter = page === currentPage + 2 && currentPage < totalPages - 2;

                        if (showEllipsisBefore || showEllipsisAfter) {
                          return (
                            <span key={page} className="px-2 py-2 text-amber-100/50">
                              ...
                            </span>
                          );
                        }

                        if (!showPage) return null;

                        return (
                          <button
                            key={page}
                            onClick={() => goToPage(page)}
                            className={`px-3 py-2 rounded-lg font-medium transition-colors min-w-[40px] ${
                              currentPage === page
                                ? 'bg-amber-500 text-white'
                                : 'bg-amber-600/30 hover:bg-amber-600/50 text-amber-100'
                            }`}
                          >
                            {page}
                          </button>
                        );
                      })}
                    </div>

                    {/* Next Button */}
                    <button
                      onClick={nextPage}
                      disabled={currentPage === totalPages}
                      className={`px-3 py-2 rounded-lg font-medium transition-colors ${
                        currentPage === totalPages
                          ? 'bg-gray-600/30 text-gray-400 cursor-not-allowed'
                          : 'bg-amber-600/30 hover:bg-amber-600/50 text-amber-100'
                      }`}
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  </div>
                </div>
              )}
              </>
            )}
          </div>
          )}
        </div>
      </div>

      {/* Create Interview Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-[#5a3738] border border-amber-400/20 rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold text-amber-200 mb-4">
              Create Interview
            </h2>

            {/* Search Section */}
            <form
              className="flex flex-col sm:flex-row gap-2 mb-4"
              onSubmit={handleSearch}
            >
              <input
                type="email"
                placeholder="Search candidate by email..."
                value={searchEmail}
                onChange={(e) => setSearchEmail(e.target.value)}
                className="px-4 py-2 rounded-lg bg-white/10 text-white border border-amber-400/30 focus:outline-none focus:border-amber-400 flex-1"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-400 hover:bg-amber-500 text-[#452829] font-semibold rounded-lg shadow transition-colors flex-1 sm:flex-none"
                >
                  Search
                </button>
                {searchEmail && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchEmail("");
                      setSearchResult(null);
                    }}
                    className="px-4 py-2 bg-white/10 hover:bg-white/20 text-amber-100 rounded-lg transition-colors flex-1 sm:flex-none"
                  >
                    Clear
                  </button>
                )}
              </div>
            </form>

            {/* Candidates List */}
            {!selectedCandidate ? (
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-amber-200 mb-3">
                  {searchResult
                    ? "Search Result"
                    : "Recent Candidates (Last 5)"}
                </h3>
                {searchResult ? (
                  <div className="bg-white/10 border border-white/20 rounded-lg p-4 hover:bg-white/15 transition-colors">
                    <h4 className="text-lg font-semibold text-amber-200">
                      {searchResult.name}
                    </h4>
                    <p className="text-amber-100/80">
                      Email: {searchResult.email}
                    </p>
                    <p className="text-amber-100/60">ID: {searchResult._id}</p>
                    <button
                      onClick={() => handleSelectCandidate(searchResult)}
                      className="mt-2 px-4 py-2 bg-amber-400 hover:bg-amber-500 text-[#452829] font-medium rounded-lg transition-colors"
                    >
                      Select Candidate
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-96 overflow-y-auto">
                    {lastFiveCandidates.length === 0 ? (
                      <p className="text-amber-100/60">No candidates found.</p>
                    ) : (
                      lastFiveCandidates.map((candidate) => (
                        <div
                          key={candidate._id}
                          className="bg-white/10 border border-white/20 rounded-lg p-4 hover:bg-white/15 transition-colors"
                        >
                          <h4 className="text-lg font-semibold text-amber-200">
                            {candidate.name}
                          </h4>
                          <p className="text-amber-100/80 text-sm">
                            Email: {candidate.email}
                          </p>
                          <p className="text-amber-100/60 text-sm">
                            ID: {candidate._id}
                          </p>
                          <button
                            onClick={() => handleSelectCandidate(candidate)}
                            className="mt-2 px-3 py-1 bg-amber-400 hover:bg-amber-500 text-[#452829] font-medium rounded-lg transition-colors text-sm"
                          >
                            Select
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-amber-200 mb-3">
                  Schedule Interview
                </h3>
                <div className="bg-white/10 border border-white/20 rounded-lg p-4 mb-4">
                  <h4 className="text-lg font-semibold text-amber-200">
                    Selected Candidate
                  </h4>
                  <p className="text-amber-100/80">
                    Name: {selectedCandidate.name}
                  </p>
                  <p className="text-amber-100/60">
                    Email: {selectedCandidate.email}
                  </p>
                </div>
                <form onSubmit={handleCreateInterview}>
                  <div className="mb-4">
                    <label className="block text-amber-200 font-medium mb-2">
                      Schedule Date & Time
                    </label>
                    <input
                      type="datetime-local"
                      value={scheduledAt}
                      onChange={(e) => setScheduledAt(e.target.value)}
                      min={new Date().toISOString().slice(0, 16)}
                      className="px-4 py-2 rounded-lg bg-white/10 text-white border border-amber-400/30 focus:outline-none focus:border-amber-400 w-full"
                      required
                    />
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <button
                      type="submit"
                      className="px-6 py-2 bg-amber-400 hover:bg-amber-500 text-[#452829] font-semibold rounded-lg shadow transition-colors"
                    >
                      Create Interview
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedCandidate(null)}
                      className="px-4 py-2 bg-white/10 hover:bg-white/20 text-amber-100 rounded-lg transition-colors"
                    >
                      Back to Candidates
                    </button>
                  </div>
                </form>
              </div>
            )}

            <button
              onClick={() => {
                setShowCreateModal(false);
                setSearchEmail("");
                setSearchResult(null);
                setSelectedCandidate(null);
                setScheduledAt("");
              }}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 text-amber-100 font-medium rounded-lg transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
