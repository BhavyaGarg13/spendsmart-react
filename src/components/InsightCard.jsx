import "./insights.css";

const TAG = { warn: "Heads up", good: "Good news", info: "Insight" };

export default function InsightCard({ type, title, text }) {
  return (
    <li className={`insight ${type}`}>
      <span className="insight-tag">{TAG[type]}</span>
      <h3>{title}</h3>
      <p>{text}</p>
    </li>
  );
}