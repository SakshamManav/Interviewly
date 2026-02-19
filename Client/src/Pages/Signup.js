import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { authenticate, signup } from "../feature/auth/authAPI";
import { Link, useNavigate } from "react-router-dom";
import Loader from "../Components/loader";

export default function Signup() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, authenticated } = useSelector((state) => state.auth);
  const { loading, success: msg } = useSelector((state) => state.auth.signup);
  const { loading: authLoading } = useSelector((state) => state.auth.authenticate);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "candidate",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(signup(form));
  };

  useEffect(() => {
    dispatch(authenticate());
  }, [dispatch]);

  useEffect(() => {




    if(authenticated && user){
      navigate('/dashboard')
    }
  }, [user, msg, loading, authenticated, navigate]);

  // Re-authenticate after signup to update authenticated state
  useEffect(() => {
    if(msg && !authenticated) {
      dispatch(authenticate());
    }
  }, [msg, authenticated, dispatch]);

  useEffect(() => {
    document.title = "Interviewly - SignUp"
  }, []);
  return (loading || authLoading) ? (
    <Loader />
  ) : (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#452829] py-8 px-4 sm:px-6 lg:px-8">
      <div className="mb-8 text-center px-4">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-amber-300 mb-2 drop-shadow-lg">
          Welcome to Interviewly
        </h1>
        <p className="text-base sm:text-lg text-amber-100 max-w-xl mx-auto">
          Create your account to join as an{" "}
          <span className="font-semibold text-amber-200">Interviewer</span> or{" "}
          <span className="font-semibold text-amber-200">Candidate</span> and
          experience seamless, real-time interviews!
        </p>
      </div>
      <form
        onSubmit={handleSubmit}
        className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl shadow-lg p-6 sm:p-8 w-full max-w-md flex flex-col gap-6"
      >
        <h2 className="text-xl sm:text-2xl font-bold text-amber-200 text-center mb-2">
          Sign Up
        </h2>
        <div className="flex flex-col gap-1">
          <label htmlFor="name" className="text-amber-100 font-medium">
            Name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            value={form.name}
            onChange={handleChange}
            className="rounded-lg px-4 py-2 bg-[#5a3a2b] text-amber-100 placeholder-amber-300 border border-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-400"
            placeholder="Enter your name"
          />
        </div>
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
        <div className="flex flex-col gap-1">
          <label htmlFor="role" className="text-amber-100 font-medium">
            Role
          </label>
          <select
            id="role"
            name="role"
            value={form.role}
            onChange={handleChange}
            className="rounded-lg px-4 py-2 bg-[#5a3a2b] text-amber-100 border border-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-400"
          >
            <option value="interviewer">Interviewer</option>
            <option value="candidate">Candidate</option>
          </select>
        </div>
        <button
          type="submit"
          className="mt-2 bg-amber-600 hover:bg-amber-700 text-white font-semibold py-2 rounded-lg transition-colors text-lg shadow"
        >
          Sign Up
        </button>
        <p className="text-amber-100 text-center text-sm sm:text-base">
          Already have an account?{" "}
          <Link to='/login' className="text-amber-300 hover:text-amber-400 font-semibold underline transition-colors">
            Log in
          </Link>
        </p>
      </form>
    </div>
      
    
    
  );
}
