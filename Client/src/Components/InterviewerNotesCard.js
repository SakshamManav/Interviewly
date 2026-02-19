import React, { useEffect, useState } from 'react';
import { saveNotesForInterviewer } from '../feature/interview/interviewAPI';
import { useDispatch, useSelector } from 'react-redux';

export default function InterviewerNotesCard({roomId}) {
  const [notes, setNotes] = useState([]);
  const [currentNote, setCurrentNote] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const interviewerNotes = useSelector((state) => state.interview.notes.data);
  const dispatch = useDispatch();
  useEffect(() => {
    if(interviewerNotes){
        setNotes(interviewerNotes)
    }
  }, [interviewerNotes]);

  const handleSaveNote = () => {

    if (currentNote.trim() === '') return;
    
    const newNote = {
      roomId:roomId,
      text: currentNote,
      timestamp:Date.now(),
    };
    const {timestamp, ...noteForAPI} = newNote;
    dispatch(saveNotesForInterviewer(noteForAPI));
    setNotes([...notes, newNote]);
    setCurrentNote('');
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      handleSaveNote();
    }
  };

  return (
    <>
      {/* Toggle Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-4 left-4 bg-amber-600 text-white px-4 py-3 rounded-full shadow-lg hover:bg-amber-700 transition z-50 flex items-center gap-2"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
            <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd" />
          </svg>
          Notes {notes.length > 0 && `(${notes.length})`}
        </button>
      )}

      {/* Notes Card */}
      {isOpen && (
        <div className="fixed bottom-4 left-4 w-96 h-[500px] bg-white shadow-2xl rounded-lg border border-gray-300 flex flex-col z-50">
          {/* Header */}
          <div className="bg-amber-600 text-white px-4 py-3 rounded-t-lg flex justify-between items-center">
            <h3 className="font-semibold text-lg">Interview Notes (For Interviewer)</h3>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white hover:bg-amber-700 rounded-full p-1 transition"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>

          {/* Notes Display Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
            {notes.length === 0 ? (
              <p className="text-gray-400 text-sm text-center mt-8">No notes yet</p>
            ) : (
              notes.map((note) => (
                <div key={note.id} className="bg-yellow-100 border-l-4 border-yellow-500 p-3 rounded shadow-sm">
                  <div className="flex items-start gap-2">
                    <span className="text-yellow-600 mt-1">•</span>
                    <div className="flex-1">
                      <p className="text-sm text-gray-800 whitespace-pre-wrap">{note.text}</p>
                      <p className="text-xs text-gray-500 mt-2">
                        {new Date(note.timestamp).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="border-t border-gray-300 p-3 bg-white rounded-b-lg">
            <textarea
              value={currentNote}
              onChange={(e) => setCurrentNote(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Type your note... (Ctrl+Enter to save)"
              className="w-full p-2 border border-gray-300 rounded resize-none focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm"
              rows="3"
            />
            <button
              onClick={handleSaveNote}
              className="mt-2 w-full bg-amber-600 text-white py-2 rounded hover:bg-amber-700 transition text-sm font-medium"
            >
              Save Note
            </button>
          </div>
        </div>
      )}
    </>
  );
}
