import Editor from "@monaco-editor/react";
import { useEffect, useState } from "react";
import {
  emitChangeCode,
  CodeEditorOn,
  onCodeChange,
  saveCode,
} from "../sockets/socket";
import { useSelector } from "react-redux";

export default function CodeEditor({ roomId, isCodeEditorOpen, role, editorControlledBy }) {
  const [language, setLanguage] = useState("javascript");
  const [codeSnapshot, setCodeSnapShot] = useState("");
  const [lastSavedCode, setlastSavedCode] = useState("");
  const { codeEditorCode, codeLanguage } = useSelector(
    (state) => state.interview,
  );
  
  // Determine if editor should be read-only
  // Editor is editable only when role matches editorControlledBy
  const isReadOnly = role !== editorControlledBy;
  
  // Only update from socket if in read-only mode to avoid race conditions
  useEffect(() => {
    onCodeChange((code) => {
      // Only update if this user is in read-only mode
      // If they have edit control, ignore socket updates to prevent race conditions
      if (isReadOnly) {
        setCodeSnapShot(code)
      }
    });
  }, [role, isReadOnly]);
  
  useEffect(() => {
    if (codeLanguage) {
      setLanguage(codeLanguage);
    }
    if (codeEditorCode) {
      setCodeSnapShot(codeEditorCode);
      setlastSavedCode(codeEditorCode);
    }
  }, [codeEditorCode, codeLanguage]);
  const handleLanguageChange = (e) => {
    const newLanguage = e.target.value;
    setLanguage(newLanguage);
    saveCode({ roomId, codeSnapshot, language: newLanguage });
  };
  const handleEditorChange = (value) => {
    setCodeSnapShot(value);
    // Only emit changes if user has edit control
    if (!isReadOnly) {
      emitChangeCode({ roomId, codeSnapshot: value });
    }
  };
  useEffect(() => {
    if (codeSnapshot === lastSavedCode) return;

    const timer = setTimeout(() => {
      saveCodeSnapshot();
      setlastSavedCode(codeSnapshot);
    }, 5000);
    return () => clearTimeout(timer);
  }, [codeSnapshot, lastSavedCode]);

  const saveCodeSnapshot = () => {
    saveCode({ roomId, codeSnapshot, language });
  };

  useEffect(() => {
    CodeEditorOn(roomId);
  }, [isCodeEditorOpen, roomId]);

  return (
    <div className="flex flex-col w-full h-full bg-gray-900 rounded-lg overflow-hidden border border-gray-700 shadow-xl">
      {/* Header with language selector */}
      <div className="flex items-center justify-between px-4 py-3 bg-gray-800 border-b border-gray-700">
        <div className="flex items-center gap-3">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5 text-green-400"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M12.316 3.051a1 1 0 01.633 1.265l-4 12a1 1 0 11-1.898-.632l4-12a1 1 0 011.265-.633zM5.707 6.293a1 1 0 010 1.414L3.414 10l2.293 2.293a1 1 0 11-1.414 1.414l-3-3a1 1 0 010-1.414l3-3a1 1 0 011.414 0zm8.586 0a1 1 0 011.414 0l3 3a1 1 0 010 1.414l-3 3a1 1 0 11-1.414-1.414L16.586 10l-2.293-2.293a1 1 0 010-1.414z"
              clipRule="evenodd"
            />
          </svg>
          <h3 className="text-white font-semibold text-lg">Code Editor</h3>
          {/* Control indicator */}
          <span
            className={`px-2 py-1 rounded text-xs font-medium ${
              isReadOnly
                ? "bg-red-500/20 text-red-300"
                : "bg-green-500/20 text-green-300"
            }`}
          >
            {isReadOnly ? "🔒 Read-only" : "✏️ Editing"}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="language-select"
            className="text-gray-300 text-sm font-medium"
          >
            Language:
          </label>
          <select
            id="language-select"
            onChange={handleLanguageChange}
            value={language}
            className="bg-gray-700 text-white border border-gray-600 px-3 py-1.5 rounded-md text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 hover:bg-gray-600 transition-colors cursor-pointer"
          >
            <option value="javascript">JavaScript</option>
            <option value="python">Python</option>
            <option value="cpp">C++</option>
            <option value="java">Java</option>
            <option value="typescript">TypeScript</option>
            <option value="csharp">C#</option>
          </select>
        </div>
      </div>

      {/* Editor */}
      <div className="flex-1">
        <Editor
          height="60vh"
          language={language}
          value={codeSnapshot}
          theme="vs-dark"
          defaultValue="// Start coding here..."
          onChange={(value) => handleEditorChange(value)}
          options={{
            fontSize: 14,
            minimap: { enabled: true },
            scrollBeyondLastLine: false,
            wordWrap: "on",
            lineNumbers: "on",
            roundedSelection: true,
            cursorStyle: "line",
            automaticLayout: true,
            padding: { top: 16, bottom: 16 },
            suggestOnTriggerCharacters: true,
            quickSuggestions: true,
            wordBasedSuggestions: true,
            acceptSuggestionOnEnter: "on",
            tabSize: 2,
            renderLineHighlight: "all",
            scrollbar: {
              vertical: "auto",
              horizontal: "auto",
              useShadows: false,
            },
            readOnly: isReadOnly,
          }}
        />
      </div>
    </div>
  );
}
