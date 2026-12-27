import { useState } from "react";
import { site } from "../../lib/site";

/** Sends the answers to the Studio CMS inbox. Without the server, opens them as an email instead. */
export default function Form({ fields, submit, path }) {
  const [state, setState] = useState("");
  const send = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const missing = fields.findIndex((f, i) => f.kind === "choices" && f.required && !data.get(`f${i}`));
    if (missing >= 0) return form.querySelector(`[name=f${missing}]`).focus();
    const answers = fields.map((f, i) => [f.label || "Selected", f.kind === "heading" ? "" : f.kind === "checkbox" ? (data.get(`f${i}`) ? "Yes" : "No") : data.getAll(`f${i}`).join(", ")]);
    const subject = path.includes("hire") ? "Hiring request" : path.includes("brand") ? "Reputation request" : "Website enquiry";
    setState("sending");
    try {
      const res = await fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json", "x-studio": "1" }, body: JSON.stringify({ form: subject, data: answers }) });
      if (!res.ok) throw new Error();
      form.reset();
      setState("sent");
    } catch {
      setState("mail");
      const body = answers.map(([label, value]) => (value ? `${label}: ${value}` : `\n${label.toUpperCase()}`)).join("\n");
      window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    }
  };

  return (
    <form className="c-form" onSubmit={send}>
      {fields.map((f, i) => {
        const name = `f${i}`;
        const star = f.required ? " *" : "";
        const common = { name, required: f.required, placeholder: f.placeholder };
        if (f.kind === "heading") return <h3 key={i}>{f.label}</h3>;
        if (f.kind === "choices") {
          return (
            <fieldset key={i} className="c-form__wide">
              {f.label && <legend>{f.label}{star}</legend>}
              {f.options.map((o) => <label key={o} className="c-form__check"><input type={f.multi ? "checkbox" : "radio"} name={name} value={o} required={!f.multi && f.required} />{o}</label>)}
            </fieldset>
          );
        }
        if (f.kind === "checkbox") return <label key={i} className="c-form__check c-form__wide"><input type="checkbox" {...common} />{f.label}{star}</label>;
        return (
          <label key={i} className={f.kind === "textarea" ? "c-form__wide" : undefined}>
            {f.label}{star}
            {f.kind === "select" ? (
              <select {...common} defaultValue=""><option value="">Choose one</option>{f.options.map((o) => <option key={o}>{o}</option>)}</select>
            ) : f.kind === "textarea" ? (
              <textarea {...common} rows={5} />
            ) : (
              <input type={f.kind} {...common} min={f.kind === "number" ? 1 : undefined} />
            )}
          </label>
        );
      })}
      <div className="c-form__wide">
        <button type="submit" className="btn btn-red" disabled={state === "sending"}>{state === "sending" ? "Sending…" : submit}</button>
        <p role="status">{state === "sent" ? "Thank you. Your message has been sent." : state === "mail" ? "We could not send it from here, so your email app should open with your answers." : ""}</p>
        <p className="c-muted">By sending, you agree to our <a href="/terms-and-conditions">Terms</a> and <a href="/privacy-policy">Privacy Policy</a>.</p>
      </div>
    </form>
  );
}
