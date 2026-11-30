import { useEffect, useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc
} from "firebase/firestore";
import { db } from "../firebase";
import { formatDate } from "../utils";

export default function ReportDiscussion({ reportId, user, profile }) {
  const [comments, setComments] = useState([]);
  const [supporters, setSupporters] = useState([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const commentsQuery = query(
      collection(db, "reports", reportId, "comments"),
      orderBy("createdAt", "desc")
    );
    const commentsUnsubscribe = onSnapshot(commentsQuery, (snapshot) => {
      setComments(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })));
    }, (loadError) => {
      console.error("Could not load report comments:", loadError);
      setError("Comments are unavailable. Check your Firestore rules.");
    });
    const supportsUnsubscribe = onSnapshot(
      collection(db, "reports", reportId, "supports"),
      (snapshot) => setSupporters(snapshot.docs.map((item) => item.id)),
      (loadError) => {
        console.error("Could not load report support:", loadError);
      }
    );

    return () => {
      commentsUnsubscribe();
      supportsUnsubscribe();
    };
  }, [reportId]);

  async function toggleSupport() {
    setBusy(true);
    setError("");
    try {
      const supportRef = doc(db, "reports", reportId, "supports", user.uid);
      if (supporters.includes(user.uid)) {
        await deleteDoc(supportRef);
      } else {
        await setDoc(supportRef, { userId: user.uid, createdAt: serverTimestamp() });
      }
    } catch (supportError) {
      console.error("Could not update report support:", supportError);
      setError("Could not update support. Check your Firestore rules.");
    } finally {
      setBusy(false);
    }
  }

  async function submitComment(event) {
    event.preventDefault();
    const cleanText = text.trim();
    if (!cleanText) return;

    setBusy(true);
    setError("");
    try {
      await addDoc(collection(db, "reports", reportId, "comments"), {
        text: cleanText,
        userId: user.uid,
        userName: profile?.fullName || user.displayName || "Resident",
        createdAt: serverTimestamp()
      });
      setText("");
    } catch (commentError) {
      console.error("Could not add report comment:", commentError);
      setError("Could not add your comment. Check your Firestore rules.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="report-discussion">
      <h3>Support and comments</h3>
      <button className="button button-outline" type="button" onClick={toggleSupport} disabled={busy}>
        {supporters.includes(user.uid) ? "You support this report" : "Support this report"} · {supporters.length}
      </button>
      <form className="comment-form" onSubmit={submitComment}>
        <label htmlFor="report-comment">Add a comment</label>
        <textarea
          id="report-comment"
          value={text}
          onChange={(event) => setText(event.target.value)}
          maxLength="500"
          rows="3"
          placeholder="Add helpful information or support..."
          required
        />
        <button className="button" type="submit" disabled={busy || !text.trim()}>
          Add comment
        </button>
      </form>
      {error && <div className="alert error" role="alert">{error}</div>}
      {comments.length === 0 ? <p className="muted small">No comments yet.</p> : (
        <ul className="comment-list">
          {comments.map((comment) => (
            <li key={comment.id}>
              <strong>{comment.userName || "Resident"}</strong>
              <span className="muted small">{formatDate(comment.createdAt)}</span>
              <p>{comment.text}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
