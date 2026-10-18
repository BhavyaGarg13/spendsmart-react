import { useState } from "react";
import { Plus, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import "./ui.css";
import "./forms.css";
import "./groups.css";

export default function GroupForm({ onSubmit, onCancel }) {
  const { user } = useAuth();
  const [name, setName] = useState("");
  const [members, setMembers] = useState(["", ""]);
  const [errors, setErrors] = useState({});

  const setMember = (i, v) => setMembers((cur) => cur.map((m, idx) => (idx === i ? v : m)));

  function handleSubmit(e) {
    e.preventDefault();
    const er = {};
    if (!name.trim()) er.name = "Group name is required";

    const names = members.map((m) => m.trim()).filter(Boolean);
    const lower = [user.name.toLowerCase(), ...names.map((n) => n.toLowerCase())];
    if (names.length < 1) er.members = "Add at least one other member";
    else if (new Set(lower).size !== lower.length)
      er.members = "Member names must be different (you are already in the group)";

    setErrors(er);
    if (Object.keys(er).length) return;
    onSubmit(name.trim(), names);
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="field">
        <label htmlFor="g-name">Group name</label>
        <input id="g-name" value={name} placeholder="e.g. Goa Trip"
          onChange={(e) => { setName(e.target.value); setErrors((x) => ({ ...x, name: undefined })); }} autoFocus/>
        {errors.name && <p className="field-error">{errors.name}</p>}
      </div>

      <div className="field">
        <label>Members (you are added automatically)</label>
        <div className="member-inputs">
          {members.map((m, i) => (
            <div className="member-input-row" key={i}>
              <input value={m} placeholder={`Member ${i + 1} name`}
                onChange={(e) => { setMember(i, e.target.value); setErrors((x) => ({ ...x, members: undefined })); }} autoFocus/>
              {members.length > 1 && (
                <button type="button" className="icon-btn" aria-label="Remove member"
                  onClick={() => setMembers((cur) => cur.filter((_, idx) => idx !== i))}>
                  <X size={16} />
                </button>
              )}
            </div>
          ))}
        </div>
        <button type="button" className="btn btn-ghost" onClick={() => setMembers((cur) => [...cur, ""])}>
          <Plus size={14} /> Add another
        </button>
        {errors.members && <p className="field-error">{errors.members}</p>}
      </div>

      <div className="modal-actions">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary">Create group</button>
      </div>
    </form>
  );
}