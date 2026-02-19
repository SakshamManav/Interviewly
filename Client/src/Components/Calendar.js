import React, { useState, useMemo } from 'react';

export default function Calendar({ interviews = [] }) {
  const [currentDate, setCurrentDate] = useState(() => {
    const now = new Date();
    // Set to first day of current month to avoid any day-of-month issues
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState(null);

  // Get the first day of the month
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const lastDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
  
  // Get the day of week for the first day (0-6, Sunday-Saturday)
  const startingDayOfWeek = firstDayOfMonth.getDay();
  
  // Total days in month
  const daysInMonth = lastDayOfMonth.getDate();

  // Month names
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // Day names
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Group interviews by date
  const interviewsByDate = useMemo(() => {
    const grouped = {};
    interviews.forEach(interview => {
      const date = new Date(interview.scheduledAt);
      // Use local timezone date components for grouping
      const dateKey = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
      if (!grouped[dateKey]) {
        grouped[dateKey] = [];
      }
      grouped[dateKey].push(interview);
    });
    return grouped;
  }, [interviews]);

  // Get interviews for a specific date
  const getInterviewsForDate = (day) => {
    const dateKey = `${currentDate.getFullYear()}-${currentDate.getMonth()}-${day}`;
    return interviewsByDate[dateKey] || [];
  };

  // Get the dominant status color for a date (priority: ongoing > scheduled > completed > expired)
  const getDateColor = (day) => {
    const dayInterviews = getInterviewsForDate(day);
    if (dayInterviews.length === 0) return null;

    const statusPriority = { ongoing: 4, scheduled: 3, completed: 2, expired: 1 };
    let dominantStatus = dayInterviews[0].status;
    let highestPriority = statusPriority[dominantStatus] || 0;

    dayInterviews.forEach(interview => {
      const priority = statusPriority[interview.status] || 0;
      if (priority > highestPriority) {
        highestPriority = priority;
        dominantStatus = interview.status;
      }
    });

    switch (dominantStatus) {
      case 'scheduled':
        return 'bg-blue-500 border-blue-600 text-white hover:bg-blue-600';
      case 'ongoing':
        return 'bg-green-500 border-green-600 text-white hover:bg-green-600';
      case 'completed':
        return 'bg-gray-500 border-gray-600 text-white hover:bg-gray-600';
      case 'expired':
        return 'bg-red-500 border-red-600 text-white hover:bg-red-600';
      default:
        return null;
    }
  };

  // Navigate months
  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    setSelectedDate(null);
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    setSelectedDate(null);
  };

  const goToToday = () => {
    const now = new Date();
    setCurrentDate(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedDate(null);
  };

  // Check if date is today
  const isToday = (day) => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const compareDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    return today.getTime() === compareDate.getTime();
  };

  // Handle date click
  const handleDateClick = (day) => {
    const dayInterviews = getInterviewsForDate(day);
    if (dayInterviews.length > 0) {
      setSelectedDate(day);
    }
  };

  // Format time
  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  // Render calendar days
  const renderCalendarDays = () => {
    const days = [];
    
    // Empty cells before first day of month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(
        <div key={`empty-${i}`} className="aspect-square p-1 sm:p-2 opacity-40"></div>
      );
    }

    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const dayInterviews = getInterviewsForDate(day);
      const dateColor = getDateColor(day);
      const today = isToday(day);
      const isSelected = selectedDate === day;

      days.push(
        <div
          key={day}
          onClick={() => handleDateClick(day)}
          className={`
            aspect-square p-1 sm:p-2 border-2 rounded-lg transition-all duration-200 flex flex-col items-center justify-center
            ${dateColor ? dateColor + ' cursor-pointer shadow-lg transform hover:scale-110' : 'border-amber-400/20 bg-[#6b4848] hover:bg-[#7a5555] hover:border-amber-400/40'}
            ${today && !dateColor ? 'border-amber-500 border-2 bg-amber-600/30 ring-2 ring-amber-400/50' : ''}
            ${isSelected ? 'ring-2 ring-amber-300 scale-105' : ''}
            relative
          `}
        >
          <div className={`
            text-xs sm:text-sm font-semibold 
            ${dateColor ? 'text-white' : today ? 'text-amber-100' : 'text-amber-200'}
          `}>
            {day}
          </div>
          {dayInterviews.length > 0 && (
            <div className="absolute bottom-0.5 sm:bottom-1 left-1/2 transform -translate-x-1/2 flex gap-0.5">
              {dayInterviews.slice(0, 3).map((_, idx) => (
                <div key={idx} className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-white shadow-sm"></div>
              ))}
            </div>
          )}
        </div>
      );
    }

    return days;
  };

  return (
    <div className="bg-[#6b4848] border border-amber-400/30 rounded-xl shadow-lg p-4 sm:p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl sm:text-2xl font-bold text-amber-200">
          {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
        </h2>
        <div className="flex gap-2">
          <button
            onClick={previousMonth}
            className="p-2 rounded-lg bg-amber-600/20 hover:bg-amber-600/40 transition-colors border border-amber-400/30"
            aria-label="Previous month"
          >
            <svg className="w-4 h-4 sm:w-5 sm:h-5 text-amber-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button
            onClick={goToToday}
            className="px-3 py-2 text-xs sm:text-sm font-medium text-amber-100 bg-amber-600/20 hover:bg-amber-600/40 rounded-lg transition-colors border border-amber-400/30 hidden sm:block"
          >
            Today
          </button>
          <button
            onClick={nextMonth}
            className="p-2 rounded-lg bg-amber-600/20 hover:bg-amber-600/40 transition-colors border border-amber-400/30"
            aria-label="Next month"
          >
            <svg className="w-4 h-4 sm:w-5 sm:h-5 text-amber-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      {/* Day names */}
      <div className="grid grid-cols-7 gap-1 sm:gap-2 mb-2">
        {dayNames.map(day => (
          <div key={day} className="text-center text-xs sm:text-sm font-bold text-amber-300 py-2">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-1 sm:gap-2 mb-4">
        {renderCalendarDays()}
      </div>

      {/* Legend */}
      <div className="border-t border-amber-400/30 pt-4 mt-4">
        <h3 className="text-sm font-semibold text-amber-200 mb-3">Status Legend</h3>
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded border-2 border-blue-600 bg-blue-500 shadow"></div>
            <span className="text-xs sm:text-sm text-amber-100">Scheduled</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded border-2 border-green-600 bg-green-500 shadow"></div>
            <span className="text-xs sm:text-sm text-amber-100">Ongoing</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded border-2 border-gray-600 bg-gray-500 shadow"></div>
            <span className="text-xs sm:text-sm text-amber-100">Completed</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded border-2 border-red-600 bg-red-500 shadow"></div>
            <span className="text-xs sm:text-sm text-amber-100">Expired</span>
          </div>
        </div>
      </div>

      {/* Selected date details */}
      {selectedDate && (
        <div className="border-t border-amber-400/30 pt-4 mt-4">
          <h3 className="text-sm font-semibold text-amber-200 mb-3">
            Interviews on {monthNames[currentDate.getMonth()]} {selectedDate}
          </h3>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {getInterviewsForDate(selectedDate).map((interview, idx) => (
              <div
                key={idx}
                className={`
                  p-3 rounded-lg border-l-4 shadow-md
                  ${interview.status === 'scheduled' ? 'border-blue-500 bg-blue-500/20 backdrop-blur-sm' : ''}
                  ${interview.status === 'ongoing' ? 'border-green-500 bg-green-500/20 backdrop-blur-sm' : ''}
                  ${interview.status === 'completed' ? 'border-gray-500 bg-gray-500/20 backdrop-blur-sm' : ''}
                  ${interview.status === 'expired' ? 'border-red-500 bg-red-500/20 backdrop-blur-sm' : ''}
                `}
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="text-sm font-medium text-amber-100">
                      {formatTime(interview.scheduledAt)}
                    </div>
                    <div className="text-xs text-amber-200/70 mt-1">
                      Room: {interview.roomId}
                    </div>
                  </div>
                  <span className={`
                    px-2 py-1 text-xs font-medium rounded-full shadow
                    ${interview.status === 'scheduled' ? 'bg-blue-500 text-white' : ''}
                    ${interview.status === 'ongoing' ? 'bg-green-500 text-white' : ''}
                    ${interview.status === 'completed' ? 'bg-gray-500 text-white' : ''}
                    ${interview.status === 'expired' ? 'bg-red-500 text-white' : ''}
                  `}>
                    {interview.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
