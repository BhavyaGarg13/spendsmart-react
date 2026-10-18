// components/ConfirmDialog.jsx
import Modal from "./Modal";

export default function ConfirmDialog({ open, title = "Are you sure?", message, confirmText = "Delete", onConfirm, onCancel }) {
  return (
    <Modal open={open} title={title} onClose={onCancel}>
      <p className="muted">{message}</p>
      <div className="modal-actions">
        <button className="btn btn-ghost" onClick={onCancel}>Cancel</button>
        <button className="btn btn-danger" onClick={onConfirm}>{confirmText}</button>
      </div>
    </Modal>
  );
}