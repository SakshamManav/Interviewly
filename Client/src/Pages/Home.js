import React, { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

export default function Home() {
  const navigate = useNavigate();
  const { authenticated, user } = useSelector((state) => state.auth);

  useEffect(() => {
    document.title = "Interviewly - Home";
  }, []);

  const handleGetStarted = () => {
    if (authenticated && user) {
      navigate("/dashboard");
    } else {
      navigate("/signup");
    }
  };

  return (
    <div className="min-h-screen bg-[#452829]">
      <section className="pt-24 pb-12 px-4 text-center">
        <h1 className="text-4xl md:text-5xl font-extrabold mb-6 text-amber-300 tracking-tight drop-shadow-lg">
          Interviewly - Real-Time Interview Platform
        </h1>
        <p className="text-lg md:text-xl text-amber-100 mb-8 max-w-2xl mx-auto">
          Conduct, schedule, and manage interviews seamlessly with real-time
          video, code collaboration, and instant feedback. Empower your hiring
          process with modern tools.
        </p>
        <button
          onClick={handleGetStarted}
          className="bg-amber-600 hover:bg-amber-700 text-white font-semibold py-3 px-10 rounded-full shadow-lg transition-colors text-lg"
        >
          Get Started
        </button>
      </section>

      <section className="flex flex-wrap justify-center gap-8 my-12 px-4">
        <div className="bg-[#5a3a2b] rounded-2xl shadow-lg p-8 max-w-xs min-w-[240px] flex-1 hover:scale-105 hover:shadow-2xl transition-transform border-t-4 border-amber-400">
          {/* <div className="text-4xl mb-4 text-amber-300">💻</div> */}
          <h3 className="font-bold text-xl mb-2 text-amber-100">Live Coding</h3>
          <p className="text-amber-200">
            Collaborate on code in real-time with syntax highlighting and
            instant execution for technical interviews.
          </p>
        </div>
        <div className="bg-[#5a3a2b] rounded-2xl shadow-lg p-8 max-w-xs min-w-[240px] flex-1 hover:scale-105 hover:shadow-2xl transition-transform border-t-4 border-orange-400">
          {/* <div className="text-4xl mb-4 text-orange-300">🎥</div> */}
          <h3 className="font-bold text-xl mb-2 text-amber-100">
            Video & Audio
          </h3>
          <p className="text-amber-200">
            High-quality video and audio for a seamless interview experience, no
            extra software needed.
          </p>
        </div>
        <div className="bg-[#5a3a2b] rounded-2xl shadow-lg p-8 max-w-xs min-w-[240px] flex-1 hover:scale-105 hover:shadow-2xl transition-transform border-t-4 border-yellow-400">
          {/* <div className="text-4xl mb-4 text-yellow-200">📝</div> */}
          <h3 className="font-bold text-xl mb-2 text-amber-100">
            Instant Feedback
          </h3>
          <p className="text-amber-200">
            Share feedback instantly and keep track of candidate performance
            with built-in evaluation tools.
          </p>
        </div>
        <div className="bg-[#5a3a2b] rounded-2xl shadow-lg p-8 max-w-xs min-w-[240px] flex-1 hover:scale-105 hover:shadow-2xl transition-transform border-t-4 border-amber-700">
          {/* <div className="text-4xl mb-4 text-amber-700">📅</div> */}
          <h3 className="font-bold text-xl mb-2 text-amber-100">
            Easy Scheduling
          </h3>
          <p className="text-amber-200">
            Schedule interviews, send invites, and manage your calendar all in
            one place.
          </p>
        </div>
      </section>

      <section className="bg-[#3a2222] py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12 text-amber-300">
            Why Choose Our Platform?
          </h2>
          <div className="grid md:grid-cols-2 gap-12">
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="bg-amber-600 rounded-full p-3 mt-1">
                  <svg
                    className="w-6 h-6 text-white"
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
                <div>
                  <h3 className="text-xl font-semibold text-amber-100 mb-2">
                    Real-Time Collaboration
                  </h3>
                  <p className="text-amber-200">
                    Experience seamless real-time collaboration with candidates.
                    Share code, whiteboard ideas, and communicate effectively
                    during technical interviews.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="bg-amber-600 rounded-full p-3 mt-1">
                  <svg
                    className="w-6 h-6 text-white"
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
                <div>
                  <h3 className="text-xl font-semibold text-amber-100 mb-2">
                    Secure & Reliable
                  </h3>
                  <p className="text-amber-200">
                    Your data is protected with enterprise-grade security.
                    Conduct interviews with confidence knowing your information
                    is safe and secure.
                  </p>
                </div>
              </div>
            </div>
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="bg-amber-600 rounded-full p-3 mt-1">
                  <svg
                    className="w-6 h-6 text-white"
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
                <div>
                  <h3 className="text-xl font-semibold text-amber-100 mb-2">
                    Multi-Language Support
                  </h3>
                  <p className="text-amber-200">
                    Support for multiple programming languages including
                    JavaScript, Python, Java, C++, and more. Test candidates in
                    their preferred language.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="bg-amber-600 rounded-full p-3 mt-1">
                  <svg
                    className="w-6 h-6 text-white"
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
                <div>
                  <h3 className="text-xl font-semibold text-amber-100 mb-2">
                    No Setup Required
                  </h3>
                  <p className="text-amber-200">
                    Get started instantly without any downloads or
                    installations. Everything runs in your browser for maximum
                    convenience.
                  </p>
                </div>
              </div>
              {/* <div className="flex items-start gap-4">
                <div className="bg-amber-600 rounded-full p-3 mt-1">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-amber-100 mb-2">Recording & Playback</h3>
                  <p className="text-amber-200">
                    Record interview sessions and review them later. Share recordings with your team to make better hiring decisions together.
                  </p>
                </div>
              </div> */}
              {/* <div className="flex items-start gap-4">
                <div className="bg-amber-600 rounded-full p-3 mt-1">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-amber-100 mb-2">Analytics & Insights</h3>
                  <p className="text-amber-200">
                    Get detailed analytics on interview performance, candidate metrics, and hiring trends to optimize your recruitment process.
                  </p>
                </div>
              </div> */}
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6 text-amber-300">
            How It Works
          </h2>
          <p className="text-lg text-amber-100 mb-12">
            Getting started is simple. Follow these three easy steps to begin
            conducting professional interviews.
          </p>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="relative">
              <div className="bg-[#5a3a2b] rounded-xl p-8 shadow-lg border-2 border-amber-400">
                <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 bg-amber-600 rounded-full w-12 h-12 flex items-center justify-center text-white font-bold text-xl shadow-lg">
                  1
                </div>
                <div className="mt-4">
                  <h3 className="text-xl font-bold text-amber-100 mb-3">
                    Create Account
                  </h3>
                  <p className="text-amber-200">
                    Sign up for free and set up your interviewer profile in
                    minutes. No credit card required.
                  </p>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="bg-[#5a3a2b] rounded-xl p-8 shadow-lg border-2 border-amber-400">
                <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 bg-amber-600 rounded-full w-12 h-12 flex items-center justify-center text-white font-bold text-xl shadow-lg">
                  2
                </div>
                <div className="mt-4">
                  <h3 className="text-xl font-bold text-amber-100 mb-3">
                    Schedule Interview
                  </h3>
                  <p className="text-amber-200">
                    Create an interview session, customize your questions, and
                    send invites to candidates.
                  </p>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="bg-[#5a3a2b] rounded-xl p-8 shadow-lg border-2 border-amber-400">
                <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 bg-amber-600 rounded-full w-12 h-12 flex items-center justify-center text-white font-bold text-xl shadow-lg">
                  3
                </div>
                <div className="mt-4">
                  <h3 className="text-xl font-bold text-amber-100 mb-3">
                    Start Interviewing
                  </h3>
                  <p className="text-amber-200">
                    Conduct the interview with our powerful tools. Collaborate,
                    evaluate, and make decisions faster.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#3a2222] py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12 text-amber-300">
            Trusted by Leading Companies
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-[#5a3a2b] rounded-xl p-8 shadow-lg">
              <div className="mb-4">
                <svg
                  className="w-12 h-12 text-amber-400 mx-auto"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              </div>
              <p className="text-amber-100 italic mb-4">
                "This platform has revolutionized our hiring process. We've
                reduced our time-to-hire by 40% and improved candidate
                experience significantly."
              </p>
              <p className="text-amber-300 font-semibold">Sarah Johnson</p>
              <p className="text-amber-200 text-sm">
                Head of Talent, Tech Corp
              </p>
            </div>
            <div className="bg-[#5a3a2b] rounded-xl p-8 shadow-lg">
              <div className="mb-4">
                <svg
                  className="w-12 h-12 text-amber-400 mx-auto"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              </div>
              <p className="text-amber-100 italic mb-4">
                "The real-time coding feature is incredible. We can properly
                assess technical skills and see how candidates think through
                problems."
              </p>
              <p className="text-amber-300 font-semibold">Michael Chen</p>
              <p className="text-amber-200 text-sm">
                Engineering Manager, StartupXYZ
              </p>
            </div>
            <div className="bg-[#5a3a2b] rounded-xl p-8 shadow-lg">
              <div className="mb-4">
                <svg
                  className="w-12 h-12 text-amber-400 mx-auto"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              </div>
              <p className="text-amber-100 italic mb-4">
                "Easy to use, reliable, and packed with features. Our entire
                recruitment team loves it. Highly recommended!"
              </p>
              <p className="text-amber-300 font-semibold">Emily Rodriguez</p>
              <p className="text-amber-200 text-sm">
                Talent Acquisition Lead, Global Solutions
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto bg-gradient-to-r from-amber-700 to-amber-600 rounded-2xl shadow-2xl p-12 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-white">
            Ready to Transform Your Hiring Process?
          </h2>
          <p className="text-xl text-amber-50 mb-8">
            Join thousands of companies already using our platform to find the
            best talent.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/dashboard" className="bg-white text-amber-700 hover:bg-amber-50 font-semibold py-3 px-8 rounded-full shadow-lg transition-colors text-lg">
              Start Free Trial
            </Link>
            <Link
              to="/dashboard"
              className="bg-transparent border-2 border-white text-white hover:bg-white hover:text-amber-700 font-semibold py-3 px-8 rounded-full shadow-lg transition-colors text-lg"
            >
              Schedule Demo
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
