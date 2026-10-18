import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";
import "../components/ui.css";
import "../components/site.css";

const STACK = ["React", "Vite", "React Router", "Chart.js", "jsPDF", "Lucide icons", "localStorage"];

const TEAM = [
  { name: "Member 1", role: "Team lead: app foundation, Home, Auth, Dashboard" },
  { name: "Member 2", role: "Expenses and Budget" },
  { name: "Member 3", role: "Groups and Settlement" },
  { name: "Member 4", role: "Analytics, Insights, Profile and exports" },
];

const ROADMAP = [
  ["localStorage in the browser", "MySQL or PostgreSQL database"],
  ["Demo login (no hashing)", "JWT authentication with bcrypt"],
  ["Keyword-based categorisation", "OpenAI or Gemini language API"],
  ["jsPDF export in the browser", "Server-side PDF generation"],
  ["Manual data entry", "Bank statement CSV import"],
  ["No sync between devices", "Real-time sync"],
  ["No reminders", "Email or SMS reminders from a Node.js server"],
];

export default function About() {
  return (
    <>
      <SiteHeader />
      <main className="wrap">
        <section className="section">
          <h2>About SpendSmart</h2>
          <div className="prose">
            <p>
              People make hundreds of digital payments a month but rarely see where the money goes,
              and shared costs with friends or flatmates lead to confusion and late settlements.
              SpendSmart tackles both in one app: it categorises expenses, shows spending insights
              with a financial health score, and works out group settlements with a low number of payments.
            </p>
            <p>This is the React version of our Evaluation 1 project, which was built with HTML, CSS and vanilla JavaScript.</p>
          </div>
        </section>

        <section className="section">
          <h2>Built with</h2>
          <div className="chips" style={{ marginTop: 16 }}>
            {STACK.map((s) => <span className="chip" key={s}>{s}</span>)}
          </div>
        </section>

        <section className="section">
          <h2>Now and next</h2>
          <p className="section-sub">What this version does, and what a backend would add.</p>
          <div className="table-scroll">
            <table className="compare">
              <thead><tr><th scope="col">This version</th><th scope="col">Planned</th></tr></thead>
              <tbody>
                {ROADMAP.map(([now, next]) => (
                  <tr key={now}><td>{now}</td><td>{next}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="section">
          <h2>Team</h2>
          <div className="cards" style={{ marginTop: 20 }}>
            {TEAM.map((m) => (
              <div className="card" key={m.name}>
                <h3>{m.name}</h3>
                <p>{m.role}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="section">
          <h2>Help and privacy</h2>
          <div className="prose">
            <p>
              Your data is saved only in this browser. Use Profile → Full backup to keep a copy, and
              Profile → Delete my data to remove it. For questions about the project, contact the team at
              your-team-email@example.com.
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}