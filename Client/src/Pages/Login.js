import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { authenticate, login } from "../feature/auth/authAPI";
import { Link, useNavigate } from "react-router-dom";
import Loader from "../Components/loader";

export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, authenticated } = useSelector((state) => state.auth);
  const { loading, error, success: msg } = useSelector((state) => state.auth.login);
  const { loading: authLoading } = useSelector((state) => state.auth.authenticate);

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(login(form));
    dispatch(authenticate());
  };

  
  useEffect(() => {
    dispatch(authenticate());
  }, [authenticated, user]);

  useEffect(() => {
    document.title = "Interviewly - Login";
  }, []);

  useEffect(() => {
    if(authenticated && user){
        navigate('/dashboard');
    }



  }, [user, msg, authenticated, loading, error]);
  return (loading || authLoading) ? (
    <Loader/>
  ) : (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#452829] py-8 px-4 sm:px-6 lg:px-8">
      <div className="mb-8 text-center px-4">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-amber-300 mb-2 drop-shadow-lg">
          Welcome Back!
        </h1>
        <p className="text-base sm:text-lg text-amber-100 max-w-xl mx-auto">
          Log in to your account to access the{" "}
          <span className="font-semibold text-amber-200">
            Interviewly Platform
          </span>
          .
        </p>
      </div>
      {/* Message Section */}
      {(msg || error) && (
        <div className="w-full max-w-md mb-4 flex flex-col items-center px-4">
          {msg && (
            <div className="bg-amber-200/80 border-2 border-amber-400 text-[#452829] font-semibold px-4 py-2 rounded-lg mb-2 shadow text-center animate-fade-in w-full">
              {msg}
            </div>
          )}
          {error && (
            <div className="bg-[#5a3a2b]/80 border-2 border-red-400 text-red-200 font-semibold px-4 py-2 rounded-lg shadow text-center animate-fade-in w-full">
              {error}
            </div>
          )}
        </div>
      )}
      <form
        onSubmit={handleSubmit}
        className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl shadow-lg p-6 sm:p-8 w-full max-w-md flex flex-col gap-6"
      >
        <h2 className="text-xl sm:text-2xl font-bold text-amber-200 text-center mb-2">
          Login
        </h2>
        <div className="flex flex-col gap-1">
          <label htmlFor="email" className="text-amber-100 font-medium">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            value={form.email}
            onChange={handleChange}
            className="rounded-lg px-4 py-2 bg-[#5a3a2b] text-amber-100 placeholder-amber-300 border border-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-400"
            placeholder="Enter your email"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="password" className="text-amber-100 font-medium">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            value={form.password}
            onChange={handleChange}
            className="rounded-lg px-4 py-2 bg-[#5a3a2b] text-amber-100 placeholder-amber-300 border border-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-400"
            placeholder="Enter your password"
          />
        </div>
        <button
          type="submit"
          className="mt-2 bg-amber-600 hover:bg-amber-700 text-white font-semibold py-2 rounded-lg transition-colors text-lg shadow"
        >
          Login
        </button>
         <p className="text-amber-100 text-center text-sm sm:text-base">
          Don't have an account?{" "}
          <Link to='/signup' className="text-amber-300 hover:text-amber-400 font-semibold underline transition-colors">
            Sign up
          </Link>
        </p>
      </form>
     
    </div>
  );
}
