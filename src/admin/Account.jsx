import { useState } from "react";
import { api } from "../cms/api";

export default function Account({ email }) {
  const [message, setMessage] = useState("");
  const submit = (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    api("/admin/password", { method: "POST", body: Object.fromEntries(new FormData(form)) }).then(() => { form.reset(); setMessage("Password changed."); }, (err) => setMessage(err.message));
  };
  return (
    <>
      <h1>Account</h1>
      <form className="studio-card" onSubmit={submit}>
        <p>Signed in as {email}</p>
        <label>Current password<input name="current" type="password" autoComplete="current-password" required /></label>
        <label>New password (10 characters or more)<input name="next" type="password" autoComplete="new-password" minLength={10} required /></label>
        <p role="status">{message}</p>
        <button className="studio-btn studio-btn--main">Change password</button>
      </form>
    </>
  );
}
