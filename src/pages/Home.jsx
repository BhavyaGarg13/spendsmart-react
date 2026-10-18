import { Link, useNavigate } from "react-router-dom";
import { Receipt, Wallet, Users, ArrowLeftRight, BarChart3, Sparkles, Check, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";
import ScoreRing from "../components/ScoreRing";
import "../components/ui.css";
import "../components/site.css";

const LINKS = [
  { href: "#features", label: "Features" },
  { href: "#how", label: "How it works" },
  { href: "#faq", label: "FAQ" },
];

const FEATURES = [
  { icon: Receipt, title: "Smart categorisation", text: "Type a merchant like Zomato and the category fills in. You can always change it." },
  { icon: Wallet, title: "Budget planner", text: "Set monthly limits per category and see warnings before you overspend." },
  { icon: Users, title: "Group expenses", text: "Split costs equally or by exact amounts with friends, roommates or teams." },
  { icon: ArrowLeftRight, title: "Fewer payments", text: "Settlement suggests a low number of payments to square everyone up." },
  { icon: BarChart3, title: "Analytics and reports", text: "Monthly trends, category comparisons and top merchants, with CSV and PDF export." },
  { icon: Sparkles, title: "Insights and badges", text: "A transparent health score, spending insights and milestones to unlock." },
];

const STEPS = [
  { title: "Add expenses", text: "Log what you spend. Categories are suggested from the merchant." },
  { title: "Get insights", text: "See charts, budget progress and a financial health score update instantly." },
  { title: "Settle groups", text: "Record shared costs and see who should pay whom." },
];

const COMPARE = [
  ["Categorising", "Type every category yourself", "Suggested from the merchant name"],
  ["Budgets", "Add up your own totals", "Progress bars and warnings"],
  ["Group splits", "Calculator or chat messages", "Balances and suggested payments"],
  ["Reports", "Copy into a spreadsheet", "CSV and PDF export"],
];

const SAMPLE_REVIEWS = [
  { name: "Sample user A", role: "College student", text: "Seeing my food spending in one chart made me cook more often." },
  { name: "Sample user B", role: "Flatmate", text: "The settlement screen ended our monthly argument about who owes what." },
  { name: "Sample user C", role: "Freelancer", text: "Budget warnings help me notice overspending before the month ends." },
];

const FAQ = [
  ["Is SpendSmart free?", "SpendSmart is a student project and has no pricing."],
  ["Where is my data stored?", "In your browser's local storage on this device. Nothing is sent to a server. Clearing site data removes it, so use the backup export in Profile."],
  ["Is this real AI?", "Not yet. Categories and insights use transparent rules and pattern matching. A language-model API is planned for a later version."],
  ["How does group settlement work?", "It works out each person's net balance, then matches people who owe money with people owed money. The method gives a low number of payments, though not always the provable minimum."],
  ["Can I use it on my phone?", "Yes. The layout adapts to small screens, and the app can be installed to your home screen in supported browsers."],
  ["Is my password safe?", "This demo stores passwords in your browser without hashing, so don't reuse a real password. A server version would use proper hashing and sessions."],
];

export default function Home() {
  const { startDemo } = useAuth();
  const navigate = useNavigate();

  function handleDemo() {
    startDemo();
    navigate("/dashboard");
  }

  return (
    <>
      <SiteHeader links={LINKS} />
      <main>
        <section className="hero">
          <div className="wrap">
            <h1>Know where your money goes. <span>Always.</span></h1>
            <p>Track expenses, set budgets, and settle group costs with the fewest payments. All in one place.</p>
            <div className="hero-actions">
              <Link to="/auth" state={{ mode: "register" }} className="btn btn-primary">Get Started</Link>
              <button className="btn btn-ghost" onClick={handleDemo}>Explore Demo</button>
            </div>
            <p className="muted small" style={{ marginTop: 14 }}>
              Explore Demo creates a sample account with data in this browser.
            </p>
          </div>
        </section>

        <section id="features" className="section">
          <div className="wrap">
            <h2>Everything you need</h2>
            <p className="section-sub">Personal finance and group splitting, together.</p>
            <div className="cards">
              {FEATURES.map(({ icon: Icon, title, text }) => (
                <div className="card" key={title}>
                  <div className="card-icon"><Icon size={22} /></div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="how" className="section">
          <div className="wrap">
            <h2>How it works</h2>
            <p className="section-sub">Three steps.</p>
            <div className="cards">
              {STEPS.map((s, i) => (
                <div className="card" key={s.title}>
                  <div className="step-num">{i + 1}</div>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section">
          <div className="wrap">
            <h2>Why SpendSmart</h2>
            <p className="section-sub">Compared with tracking by hand.</p>
            <div className="table-scroll">
              <table className="compare">
                <thead>
                  <tr><th scope="col">Task</th><th scope="col">By hand</th><th scope="col">SpendSmart</th></tr>
                </thead>
                <tbody>
                  {COMPARE.map(([task, manual, app]) => (
                    <tr key={task}>
                      <th scope="row">{task}</th>
                      <td><X size={14} aria-hidden="true" style={{ verticalAlign: "middle" }} /> {manual}</td>
                      <td className="good"><Check size={14} aria-hidden="true" style={{ verticalAlign: "middle" }} /> {app}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="section">
          <div className="wrap preview">
            <ScoreRing score={78} label="Healthy" size={180} />
            <div>
              <h2 style={{ textAlign: "left" }}>A health score you can understand</h2>
              <p>
                It combines budget adherence, savings rate and spending trend, and shows exactly how
                each part contributes. This is a sample score for illustration.
              </p>
            </div>
          </div>
        </section>

        <section className="section">
          <div className="wrap">
            <h2>What users might say</h2>
            <p className="section-sub">Sample feedback written for this demo, not real reviews.</p>
            <div className="cards">
              {SAMPLE_REVIEWS.map((r) => (
                <figure className="card testimonial" key={r.name}>
                  <blockquote><p>“{r.text}”</p></blockquote>
                  <figcaption className="who">
                    <span className="avatar-sm" aria-hidden="true">{r.name.slice(-1)}</span>
                    <span><strong>{r.name}</strong><br /><span className="muted small">{r.role}</span></span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        <section id="faq" className="section">
          <div className="wrap">
            <h2>Questions</h2>
            <p className="section-sub">Quick answers.</p>
            <div className="faq">
              {FAQ.map(([q, a]) => (
                <details key={q}>
                  <summary>{q}</summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}