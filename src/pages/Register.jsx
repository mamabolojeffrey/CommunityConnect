import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createUserWithEmailAndPassword, deleteUser, updateProfile } from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db } from "../firebase";
import { friendlyError } from "../utils";

export default function Register() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(result.user, { displayName: fullName });
      try {
        await setDoc(doc(db, "users", result.user.uid), {
          fullName: fullName.trim(),
          email: email.trim(),
          role: "resident",
          createdAt: serverTimestamp()
        });
      } catch (profileError) {
        await deleteUser(result.user);
        throw profileError;
      }
      navigate("/dashboard");
    } catch (err) {
      setError(friendlyError(err));
    }
    setBusy(false);
  }

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <span className="eyebrow">Join your community</span>
        <h1>Create an account</h1>
        <p className="muted">Create an account to report and follow local issues.</p>
        {error && <div className="alert error">{error}</div>}
        <label>Full name<input value={fullName} onChange={(e) => setFullName(e.target.value)} required placeholder="Your full name" /></label>
        <label>Email address<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" /></label>
        <label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength="6" placeholder="At least 6 characters" /></label>
        <button className="button button-full" disabled={busy}>{busy ? "Creating account..." : "Create account"}</button>
        <p className="auth-switch">Already registered? <Link to="/login">Log in</Link></p>
      </form>
    </div>
  );
}
