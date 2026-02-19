import React from "react";

export default function ScreensSharing({localScreenRef}) {
  return (
    <div className="bg-gray-800 rounded-lg overflow-hidden aspect-video relative">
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
  );
}
