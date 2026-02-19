import React, { useState } from "react";
import ReactDOM from "react-dom";

const ShareInvitation = ({ roomId, scheduledAt, onClose }) => {
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [copied, setCopied] = useState(false);

  // Construct the full URL
  const baseUrl = window.location.origin;
  const interviewLink = `${baseUrl}/interview/${roomId}`;

  // Format date for sharing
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

  // Share message
  const shareMessage = `You're invited to join an interview session scheduled for ${formatDate(scheduledAt)}. Click the link to join: ${interviewLink}`;

  // WhatsApp share
  const shareOnWhatsApp = () => {
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareMessage)}`;
    window.open(whatsappUrl, "_blank");
  };

  // Telegram share
  const shareOnTelegram = () => {
    const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(interviewLink)}&text=${encodeURIComponent(`Interview scheduled for ${formatDate(scheduledAt)}`)}`;
    window.open(telegramUrl, "_blank");
  };

  // Copy link
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(interviewLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {

    }
  };

  return (
    <>
      <button
        onClick={() => setShowShareMenu(!showShareMenu)}
        className="px-4 py-2 bg-amber-400/20 hover:bg-amber-400/30 text-amber-200 font-medium rounded-lg transition-colors flex items-center gap-2 border border-amber-400/30"
        title="Share invitation"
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
            d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
          />
        </svg>
        Share
      </button>

      {/* Popup Modal - Rendered via Portal */}
      {showShareMenu && ReactDOM.createPortal(
        <div 
          className="fixed inset-0 flex items-center justify-center" 
          style={{ 
            zIndex: 9999,
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            backdropFilter: 'blur(4px)'
          }}
        >
          {/* Backdrop - clicking closes the popup */}
          <div
            className="absolute inset-0"
            onClick={() => setShowShareMenu(false)}
          ></div>
          
          {/* Popup Content */}
          <div className="relative bg-[#452829] border border-amber-400/30 rounded-lg shadow-2xl w-full max-w-md mx-4 overflow-hidden"
            style={{ animation: 'fadeIn 0.2s ease-out' }}
          >
            <div className="p-4 border-b border-amber-400/20 flex items-center justify-between">
              <p className="text-lg text-amber-200 font-semibold">
                Share Interview Invitation
              </p>
              <button
                onClick={() => setShowShareMenu(false)}
                className="text-amber-200 hover:text-amber-100 transition-colors"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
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

            <div className="p-4 space-y-2">
              {/* WhatsApp */}
              <button
                onClick={() => {
                  shareOnWhatsApp();
                  setShowShareMenu(false);
                }}
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-amber-400/10 rounded-lg transition-colors text-left group border border-transparent hover:border-amber-400/20"
              >
                <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                  <svg
                    className="w-6 h-6 text-white"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                  </svg>
                </div>
                <div>
                  <p className="text-amber-100 font-medium">WhatsApp</p>
                  <p className="text-xs text-amber-100/60">
                    Share via WhatsApp
                  </p>
                </div>
              </button>

              {/* Telegram */}
              <button
                onClick={() => {
                  shareOnTelegram();
                  setShowShareMenu(false);
                }}
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-amber-400/10 rounded-lg transition-colors text-left group border border-transparent hover:border-amber-400/20"
              >
                <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                  <svg
                    className="w-6 h-6 text-white"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
                  </svg>
                </div>
                <div>
                  <p className="text-amber-100 font-medium">Telegram</p>
                  <p className="text-xs text-amber-100/60">
                    Share via Telegram
                  </p>
                </div>
              </button>

              {/* Copy Link */}
              <button
                onClick={copyLink}
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-amber-400/10 rounded-lg transition-colors text-left group border border-transparent hover:border-amber-400/20"
              >
                <div className="w-10 h-10 bg-amber-400/30 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                  {copied ? (
                    <svg
                      className="w-6 h-6 text-green-400"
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
                  ) : (
                    <svg
                      className="w-6 h-6 text-amber-200"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                      />
                    </svg>
                  )}
                </div>
                <div>
                  <p className="text-amber-100 font-medium">
                    {copied ? "Copied!" : "Copy Link"}
                  </p>
                  <p className="text-xs text-amber-100/60 truncate max-w-[180px]">
                    {copied ? "Link copied to clipboard" : interviewLink}
                  </p>
                </div>
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
};

export default ShareInvitation;
