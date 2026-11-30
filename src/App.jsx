import { Route, Routes } from "react-router-dom";
import React, { createContext, useContext, useEffect, useState } from 'react';
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import CreateReport from "./pages/CreateReport";
import Reports from "./pages/Reports";
import MyReports from "./pages/MyReports";
import ReportDetails from "./pages/ReportDetails";
import AdminDashboard from "./pages/AdminDashboard";
import { useAuth } from "./context/AuthContext";

function Footer() {
  return <footer className="footer"><div className="footer-inner"><span>© {new Date().getFullYear()} Community Connect</span><span>Report. Track. Improve.</span></div></footer>;
}

export default function App() {
  const { loading } = useAuth();
  if (loading) return <div className="page-loading">Community Connect is loading...</div>;

  return (
    <div className="app-shell">
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/create-report" element={<ProtectedRoute><CreateReport /></ProtectedRoute>} />
        <Route path="/reports" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
        <Route path="/reports/:id" element={<ProtectedRoute><ReportDetails /></ProtectedRoute>} />
        <Route path="/my-reports" element={<ProtectedRoute><MyReports /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>} />
        <Route path="*" element={<div className="page empty-state"><h1>Page not found</h1><a href="/" className="text-link">Return home</a></div>} />
      </Routes>
      <Footer />
    </div>
  );
}
