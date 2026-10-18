// components/EmptyState.jsx
import { Inbox } from "lucide-react";
import "./ui.css";

export default function EmptyState({ title, message, action }) {
  return (
    <div className="empty">
      <Inbox size={36} />
      <h3>{title}</h3>
      {message && <p className="muted">{message}</p>}
      {action}
    </div>
  );
}