import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  GraduationCap, LogOut, Trophy, PlayCircle, BarChart3, BookOpen, Clock,
  Users, HelpCircle, ListChecks, Plus, Trash2, X, Globe, ArrowLeft,
  Menu, Palette, History as HistoryIcon, Share2, Info,
} from "lucide-react";

/* ---------------------------------------------------------------------- */
/* Mock "backend" — stands in for Firestore/Firebase Auth in this preview */
/* ---------------------------------------------------------------------- */

const ACCENTS = {
  blue: { name: "Blue", c600: "#2f4bc0", c700: "#26399e", c50: "#eef4ff" },
  green: { name: "Green", c600: "#15803d", c700: "#14532d", c50: "#ecfdf5" },
  purple: { name: "Purple", c600: "#7c3aed", c700: "#5b21b6", c50: "#f5f3ff" },
};

const DIFFICULTY_LEVELS = {
  easy: {
    label: "Easy", labelHi: "आसान", range: "Class 1–3", color: "#16a34a",
    chapters: [
      {
        id: "e1", name: "Addition & Subtraction", name_hi: "जोड़ और घटाव",
        questions: [
          { text_en: "3 + 4 = ?", text_hi: "3 + 4 = ?", options_en: ["7", "6", "8", "5"], options_hi: ["7", "6", "8", "5"], correctIndex: 0 },
          { text_en: "9 − 5 = ?", text_hi: "9 − 5 = ?", options_en: ["4", "3", "5", "6"], options_hi: ["4", "3", "5", "6"], correctIndex: 0 },
          { text_en: "6 + 2 = ?", text_hi: "6 + 2 = ?", options_en: ["8", "7", "9", "6"], options_hi: ["8", "7", "9", "6"], correctIndex: 0 },
          { text_en: "10 − 4 = ?", text_hi: "10 − 4 = ?", options_en: ["6", "5", "7", "4"], options_hi: ["6", "5", "7", "4"], correctIndex: 0 },
        ],
      },
      {
        id: "e2", name: "Numbers up to 100", name_hi: "100 तक की संख्याएँ",
        questions: [
          { text_en: "Which number comes after 29?", text_hi: "29 के बाद कौन सी संख्या आती है?", options_en: ["30", "31", "28", "20"], options_hi: ["30", "31", "28", "20"], correctIndex: 0 },
          { text_en: "What is the smallest 2-digit number?", text_hi: "सबसे छोटी 2 अंकों की संख्या कौन सी है?", options_en: ["10", "11", "1", "99"], options_hi: ["10", "11", "1", "99"], correctIndex: 0 },
          { text_en: "Which is greater: 45 or 54?", text_hi: "कौन सी बड़ी है: 45 या 54?", options_en: ["54", "45", "Both equal", "Cannot say"], options_hi: ["54", "45", "दोनों बराबर", "कह नहीं सकते"], correctIndex: 0 },
        ],
      },
      {
        id: "e3", name: "Shapes & Patterns", name_hi: "आकार और पैटर्न",
        questions: [
          { text_en: "How many sides does a triangle have?", text_hi: "त्रिभुज की कितनी भुजाएँ होती हैं?", options_en: ["3", "4", "5", "2"], options_hi: ["3", "4", "5", "2"], correctIndex: 0 },
          { text_en: "How many corners does a square have?", text_hi: "वर्ग के कितने कोने होते हैं?", options_en: ["4", "3", "5", "6"], options_hi: ["4", "3", "5", "6"], correctIndex: 0 },
          { text_en: "Circle, square, circle, square, ___?", text_hi: "वृत्त, वर्ग, वृत्त, वर्ग, ___?", options_en: ["circle", "square", "triangle", "star"], options_hi: ["वृत्त", "वर्ग", "त्रिभुज", "तारा"], correctIndex: 0 },
        ],
      },
    ],
  },
  moderate: {
    label: "Moderate", labelHi: "मध्यम", range: "Class 3–6", color: "#d97706",
    chapters: [
      {
        id: "m1", name: "Multiplication Tables", name_hi: "पहाड़े",
        questions: [
          { text_en: "7 × 6 = ?", text_hi: "7 × 6 = ?", options_en: ["42", "36", "48", "45"], options_hi: ["42", "36", "48", "45"], correctIndex: 0 },
          { text_en: "9 × 8 = ?", text_hi: "9 × 8 = ?", options_en: ["72", "64", "81", "56"], options_hi: ["72", "64", "81", "56"], correctIndex: 0 },
          { text_en: "6 × 7 = ?", text_hi: "6 × 7 = ?", options_en: ["42", "36", "48", "49"], options_hi: ["42", "36", "48", "49"], correctIndex: 0 },
        ],
      },
      {
        id: "m2", name: "Fractions Basics", name_hi: "भिन्न की मूल बातें",
        questions: [
          { text_en: "1/2 + 1/4 = ?", text_hi: "1/2 + 1/4 = ?", options_en: ["3/4", "2/6", "1/6", "5/4"], options_hi: ["3/4", "2/6", "1/6", "5/4"], correctIndex: 0 },
          { text_en: "Simplify 4/8", text_hi: "4/8 को सरल करें", options_en: ["1/2", "2/4", "3/8", "1/4"], options_hi: ["1/2", "2/4", "3/8", "1/4"], correctIndex: 0 },
          { text_en: "Which is bigger: 3/5 or 2/5?", text_hi: "कौन सी बड़ी है: 3/5 या 2/5?", options_en: ["3/5", "2/5", "Equal", "Cannot say"], options_hi: ["3/5", "2/5", "बराबर", "कह नहीं सकते"], correctIndex: 0 },
        ],
      },
      {
        id: "m3", name: "Time & Money", name_hi: "समय और धन",
        questions: [
          { text_en: "How many minutes in an hour?", text_hi: "एक घंटे में कितने मिनट होते हैं?", options_en: ["60", "50", "100", "30"], options_hi: ["60", "50", "100", "30"], correctIndex: 0 },
          { text_en: "You have ₹50 and spend ₹20. How much is left?", text_hi: "आपके पास ₹50 हैं और आप ₹20 खर्च करते हैं। कितना बचा?", options_en: ["₹30", "₹20", "₹40", "₹10"], options_hi: ["₹30", "₹20", "₹40", "₹10"], correctIndex: 0 },
        ],
      },
    ],
  },
  hard: {
    label: "Hard", labelHi: "कठिन", range: "Class 6–8", color: "#dc2626",
    chapters: [
      {
        id: "h1", name: "Linear Equations", name_hi: "रैखिक समीकरण",
        questions: [
          { text_en: "Solve: 2x + 4 = 12", text_hi: "हल करें: 2x + 4 = 12", options_en: ["x = 4", "x = 6", "x = 8", "x = 2"], options_hi: ["x = 4", "x = 6", "x = 8", "x = 2"], correctIndex: 0 },
          { text_en: "Solve: 3x − 5 = 10", text_hi: "हल करें: 3x − 5 = 10", options_en: ["x = 5", "x = 3", "x = 15", "x = 4"], options_hi: ["x = 5", "x = 3", "x = 15", "x = 4"], correctIndex: 0 },
        ],
      },
      {
        id: "h2", name: "Mensuration", name_hi: "क्षेत्रमिति",
        questions: [
          { text_en: "Area of a square with side 6 cm?", text_hi: "6 सेमी भुजा वाले वर्ग का क्षेत्रफल?", options_en: ["36 cm²", "24 cm²", "12 cm²", "30 cm²"], options_hi: ["36 सेमी²", "24 सेमी²", "12 सेमी²", "30 सेमी²"], correctIndex: 0 },
          { text_en: "Perimeter of a rectangle 8×5?", text_hi: "8×5 आयत की परिधि?", options_en: ["26", "40", "13", "20"], options_hi: ["26", "40", "13", "20"], correctIndex: 0 },
        ],
      },
      {
        id: "h3", name: "Exponents & Powers", name_hi: "घातांक और शक्तियाँ",
        questions: [
          { text_en: "2³ = ?", text_hi: "2³ = ?", options_en: ["8", "6", "9", "4"], options_hi: ["8", "6", "9", "4"], correctIndex: 0 },
          { text_en: "5² = ?", text_hi: "5² = ?", options_en: ["25", "10", "20", "15"], options_hi: ["25", "10", "20", "15"], correctIndex: 0 },
        ],
      },
    ],
  },
};

const T = {
  en: {
    tagline: "Practice math, chapter by chapter.",
    sub: "Timed multiple-choice quizzes for every difficulty level, with instant scoring, score history, and a live leaderboard — in English or Hindi.",
    studentDemo: "Continue as student",
    adminDemo: "Continue as admin",
    dashboard: "Dashboard", leaderboard: "Leaderboard", history: "History", admin: "Admin", logout: "Log out",
    welcome: "Welcome back", chooseLevel: "Choose a difficulty level to start a quiz",
    startQuiz: "Start quiz", recentScores: "Recent scores", noAttempts: "You haven't attempted any quizzes yet.",
    question: "Question", finish: "Finish quiz", next: "Next", yourScore: "Your score", backToDashboard: "Back to dashboard",
    scoreHistory: "Score history", date: "Date", classChapter: "Level / Chapter", score: "Score", time: "Time taken",
    rank: "Rank", name: "Name", adminTitle: "Admin dashboard", totalStudents: "Total students",
    totalQuestions: "Total questions", totalAttempts: "Total attempts", manageQuestions: "Manage questions",
    manageClasses: "Manage levels & chapters", addQuestion: "Add question", save: "Save", cancel: "Cancel",
    previewBanner: "PREVIEW — running on mock data, not connected to Firebase",
    leaderboardEmpty: "No quiz attempts yet. Take a quiz to appear on the leaderboard — the live app will rank you against your real classmates.",
    leaderboardNote: "This preview only shows your own best score — the live app will rank you against real classmates.",
    footerDisclaimer: "This is a preview environment for demonstration purposes only. No personal data entered here is stored, transmitted, or shared. It does not reflect the privacy practices of the deployed application.",
    privacyPolicy: "Privacy Policy",
    theme: "Colour theme", refer: "Refer a friend", about: "About",
    aboutTitle: "About Math Quiz", aboutBody: "Math Quiz is a bilingual practice platform with timed multiple-choice quizzes organised by difficulty level, a class leaderboard, and full score history — built with Next.js and Firebase.",
    referTitle: "Refer a friend", referBody: "Share Math Quiz with a friend or classmate:",
    copyLink: "Copy link", linkCopied: "Copied!",
  },
  hi: {
    tagline: "गणित का अभ्यास करें, अध्याय दर अध्याय।",
    sub: "हर स्तर के लिए समयबद्ध बहुविकल्पीय क्विज़, तुरंत स्कोरिंग, स्कोर इतिहास और लाइव लीडरबोर्ड — अंग्रेज़ी या हिंदी में।",
    studentDemo: "छात्र के रूप में जारी रखें",
    adminDemo: "एडमिन के रूप में जारी रखें",
    dashboard: "डैशबोर्ड", leaderboard: "लीडरबोर्ड", history: "इतिहास", admin: "एडमिन", logout: "लॉगआउट",
    welcome: "वापसी पर स्वागत है", chooseLevel: "क्विज़ शुरू करने के लिए एक स्तर चुनें",
    startQuiz: "क्विज़ शुरू करें", recentScores: "हाल के स्कोर", noAttempts: "आपने अभी तक कोई क्विज़ नहीं दिया है।",
    question: "प्रश्न", finish: "क्विज़ समाप्त करें", next: "अगला", yourScore: "आपका स्कोर", backToDashboard: "डैशबोर्ड पर वापस जाएं",
    scoreHistory: "स्कोर इतिहास", date: "तारीख", classChapter: "स्तर / अध्याय", score: "स्कोर", time: "लिया गया समय",
    rank: "रैंक", name: "नाम", adminTitle: "एडमिन डैशबोर्ड", totalStudents: "कुल छात्र",
    totalQuestions: "कुल प्रश्न", totalAttempts: "कुल प्रयास", manageQuestions: "प्रश्न प्रबंधित करें",
    manageClasses: "स्तर और अध्याय प्रबंधित करें", addQuestion: "प्रश्न जोड़ें", save: "सहेजें", cancel: "रद्द करें",
    previewBanner: "पूर्वावलोकन — मॉक डेटा पर चल रहा है, Firebase से जुड़ा नहीं है",
    leaderboardEmpty: "अभी तक कोई क्विज़ प्रयास नहीं हुआ। लीडरबोर्ड पर दिखने के लिए एक क्विज़ दें — लाइव ऐप आपको वास्तविक सहपाठियों के साथ रैंक करेगा।",
    leaderboardNote: "यह पूर्वावलोकन केवल आपका सर्वश्रेष्ठ स्कोर दिखाता है — लाइव ऐप आपको वास्तविक सहपाठियों के साथ रैंक करेगा।",
    footerDisclaimer: "यह केवल प्रदर्शन के लिए एक पूर्वावलोकन वातावरण है। यहाँ दर्ज किया गया कोई भी व्यक्तिगत डेटा संग्रहीत, प्रसारित या साझा नहीं किया जाता है। यह डिप्लॉय की गई एप्लिकेशन की गोपनीयता नीतियों को नहीं दर्शाता है।",
    privacyPolicy: "गोपनीयता नीति",
    theme: "रंग थीम", refer: "किसी मित्र को बताएं", about: "के बारे में",
    aboutTitle: "मैथ क्विज़ के बारे में", aboutBody: "मैथ क्विज़ एक द्विभाषी अभ्यास प्लेटफ़ॉर्म है जिसमें स्तर के अनुसार समयबद्ध बहुविकल्पीय क्विज़, कक्षा लीडरबोर्ड और पूर्ण स्कोर इतिहास है — Next.js और Firebase के साथ बनाया गया।",
    referTitle: "किसी मित्र को बताएं", referBody: "मैथ क्विज़ को किसी मित्र या सहपाठी के साथ साझा करें:",
    copyLink: "लिंक कॉपी करें", linkCopied: "कॉपी हो गया!",
  },
};

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const QUESTION_TIME = 20;

function AdSlot({ label = "Advertisement", height = 90 }) {
  return (
    <div
      style={{
        minHeight: height, width: "100%", display: "flex", alignItems: "center", justifyContent: "center",
        border: "1px dashed #cbd5e1", borderRadius: 10, background: "#f8fafc",
        color: "#94a3b8", fontSize: 12, fontWeight: 600, letterSpacing: 0.3,
      }}
    >
      {label} · space reserved for ads
    </div>
  );
}

/* ---------------------------------------------------------------------- */

export default function MathQuizAppPreview() {
  const [lang, setLang] = useState("en");
  const t = (key) => T[lang][key] ?? key;

  const [accent, setAccent] = useState("blue");
  const theme = ACCENTS[accent];

  const [screen, setScreen] = useState("landing");
  const [user, setUser] = useState(null);
  const [attempts, setAttempts] = useState([]);
  const [activeLevel, setActiveLevel] = useState(null);
  const [activeChapter, setActiveChapter] = useState(null);
  const [levels, setLevels] = useState(DIFFICULTY_LEVELS);
  const [menuOpen, setMenuOpen] = useState(false);

  function loginAs(role) {
    setUser(role === "admin" ? { name: "Mr. Verma", role: "admin" } : { name: "Aisha Sharma", role: "student" });
    setScreen("dashboard");
  }

  function logout() {
    setUser(null);
    setScreen("landing");
  }

  function startQuiz(levelKey, chapterId) {
    setActiveLevel(levelKey);
    setActiveChapter(chapterId);
    setScreen("quiz");
  }

  function recordAttempt(attempt) {
    setAttempts((prev) => [attempt, ...prev]);
  }

  function go(screenName) {
    setScreen(screenName);
    setMenuOpen(false);
  }

  const rootVars = { "--brand-600": theme.c600, "--brand-700": theme.c700, "--brand-50": theme.c50 };

  return (
    <div className="mq-root" style={rootVars}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        .mq-root {
          font-family: 'Inter', system-ui, sans-serif;
          background: #f8fafc;
          min-height: 700px;
          color: #0f172a;
        }
        .mq-btn-primary {
          background: var(--brand-600); color: white; font-weight: 600;
          border-radius: 8px; padding: 10px 18px; transition: background .15s ease;
        }
        .mq-btn-primary:hover { background: var(--brand-700); }
        .mq-btn-secondary {
          background: white; color: #334155; font-weight: 600; border: 1px solid #e2e8f0;
          border-radius: 8px; padding: 10px 18px; transition: background .15s ease;
        }
        .mq-btn-secondary:hover { background: #f1f5f9; }
        .mq-card { background: white; border: 1px solid #e2e8f0; border-radius: 14px; }
        .mq-input { border: 1px solid #cbd5e1; border-radius: 8px; padding: 8px 12px; width: 100%; }
        .mq-input:focus { outline: none; border-color: var(--brand-600); box-shadow: 0 0 0 2px color-mix(in srgb, var(--brand-600) 20%, transparent); }
        .mq-menu-item {
          display: flex; align-items: center; gap: 10px; width: 100%; text-align: left;
          padding: 9px 12px; border-radius: 8px; font-size: 14px; font-weight: 500; color: #334155;
        }
        .mq-menu-item:hover { background: #f1f5f9; }
        .mq-swatch { width: 20px; height: 20px; border-radius: 50%; cursor: pointer; border: 2px solid transparent; }
        .mq-swatch-active { border-color: #0f172a; }
        @media (max-width: 640px) {
          .mq-nav-inline { display: none !important; }
        }
      `}</style>

      <div style={{ background: "#fef3c7", color: "#92400e", fontSize: 12, fontWeight: 600, textAlign: "center", padding: "6px 10px" }}>
        {t("previewBanner")}
      </div>

      <header style={{ borderBottom: "1px solid #e2e8f0", background: "rgba(255,255,255,0.9)", position: "sticky", top: 0, zIndex: 30 }}>
        <div style={{ maxWidth: 960, margin: "0 auto", padding: "12px 16px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 800, color: "var(--brand-600)", flexShrink: 0 }}>
            <GraduationCap size={22} />
            <span style={{ whiteSpace: "nowrap" }}>Math Quiz</span>
          </div>

          {user && (
            <nav className="mq-nav-inline" style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 14, fontWeight: 500 }}>
              <button onClick={() => go("dashboard")} style={{ color: screen === "dashboard" ? "var(--brand-600)" : "#475569" }}>{t("dashboard")}</button>
              {user.role === "student" && (
                <button onClick={() => go("leaderboard")} style={{ color: screen === "leaderboard" ? "var(--brand-600)" : "#475569" }}>{t("leaderboard")}</button>
              )}
              {user.role === "admin" && (
                <button onClick={() => go("admin")} style={{ color: screen.startsWith("admin") ? "var(--brand-600)" : "#475569" }}>{t("admin")}</button>
              )}
            </nav>
          )}

          <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
            <button
              onClick={() => setLang(lang === "en" ? "hi" : "en")}
              className="mq-btn-secondary"
              style={{ padding: "6px 10px", display: "flex", alignItems: "center", gap: 6, fontSize: 13 }}
            >
              <Globe size={14} /> {lang === "en" ? "EN" : "हिं"}
            </button>

            <button
              onClick={() => setMenuOpen((o) => !o)}
              className="mq-btn-secondary"
              style={{ padding: "6px 10px", display: "flex", alignItems: "center" }}
              aria-label="Menu"
            >
              <Menu size={18} />
            </button>

            {user && (
              <button onClick={logout} className="mq-btn-secondary mq-nav-inline" style={{ padding: "6px 12px", fontSize: 13, display: "flex", alignItems: "center", gap: 6 }}>
                <LogOut size={14} /> {t("logout")}
              </button>
            )}

            {menuOpen && (
              <div className="mq-card" style={{ position: "absolute", top: "calc(100% + 8px)", right: 0, width: 230, padding: 10, boxShadow: "0 8px 24px rgba(0,0,0,0.12)", zIndex: 40 }}>
                {user && (
                  <div className="mq-nav-only-mobile" style={{ display: "flex", flexDirection: "column", marginBottom: 6 }}>
                    <button className="mq-menu-item" onClick={() => go("dashboard")}><BookOpen size={16} /> {t("dashboard")}</button>
                    {user.role === "student" && (
                      <button className="mq-menu-item" onClick={() => go("leaderboard")}><Trophy size={16} /> {t("leaderboard")}</button>
                    )}
                    {user.role === "admin" && (
                      <button className="mq-menu-item" onClick={() => go("admin")}><ListChecks size={16} /> {t("admin")}</button>
                    )}
                    <div style={{ borderTop: "1px solid #f1f5f9", margin: "6px 0" }} />
                  </div>
                )}

                <div style={{ padding: "6px 12px 4px", fontSize: 12, fontWeight: 700, color: "#94a3b8", display: "flex", alignItems: "center", gap: 6 }}>
                  <Palette size={13} /> {t("theme")}
                </div>
                <div style={{ display: "flex", gap: 8, padding: "2px 12px 10px" }}>
                  {Object.entries(ACCENTS).map(([key, c]) => (
                    <button
                      key={key}
                      onClick={() => setAccent(key)}
                      className={`mq-swatch ${accent === key ? "mq-swatch-active" : ""}`}
                      style={{ background: c.c600 }}
                      title={c.name}
                    />
                  ))}
                </div>
                <div style={{ borderTop: "1px solid #f1f5f9", margin: "4px 0" }} />

                {user?.role === "student" && (
                  <button className="mq-menu-item" onClick={() => go("history")}><HistoryIcon size={16} /> {t("history")}</button>
                )}
                <button className="mq-menu-item" onClick={() => go("refer")}><Share2 size={16} /> {t("refer")}</button>
                <button className="mq-menu-item" onClick={() => go("about")}><Info size={16} /> {t("about")}</button>

                {user && (
                  <>
                    <div style={{ borderTop: "1px solid #f1f5f9", margin: "4px 0" }} />
                    <button className="mq-menu-item" onClick={() => { logout(); setMenuOpen(false); }} style={{ color: "#dc2626" }}>
                      <LogOut size={16} /> {t("logout")}
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      <main style={{ maxWidth: 960, margin: "0 auto", padding: "24px 16px" }}>
        <div style={{ marginBottom: 20 }}>
          <AdSlot label="Top banner" height={80} />
        </div>

        {screen === "landing" && <Landing t={t} onLogin={loginAs} />}

        {screen === "dashboard" && user?.role === "student" && (
          <StudentDashboard t={t} lang={lang} user={user} attempts={attempts} levels={levels} onStartQuiz={startQuiz} />
        )}
        {screen === "dashboard" && user?.role === "admin" && <AdminHome t={t} onNav={go} levels={levels} />}

        {screen === "quiz" && (
          <QuizFlow
            t={t} lang={lang} levelKey={activeLevel} chapterId={activeChapter}
            chapter={levels[activeLevel]?.chapters.find((c) => c.id === activeChapter)}
            levelLabel={levels[activeLevel]?.label}
            onFinish={(attempt) => { recordAttempt(attempt); go("result"); }}
          />
        )}
        {screen === "result" && <ResultScreen t={t} attempt={attempts[0]} onBack={() => go("dashboard")} />}
        {screen === "history" && <HistoryScreen t={t} attempts={attempts} />}
        {screen === "leaderboard" && <LeaderboardScreen t={t} user={user} attempts={attempts} />}

        {screen === "admin" && <AdminHome t={t} onNav={go} levels={levels} />}
        {screen === "admin-classes" && <AdminLevels t={t} levels={levels} setLevels={setLevels} onBack={() => go("admin")} />}
        {screen === "admin-questions" && <AdminQuestions t={t} levels={levels} setLevels={setLevels} onBack={() => go("admin")} />}

        {screen === "about" && <AboutScreen t={t} onBack={() => go(user ? "dashboard" : "landing")} />}
        {screen === "refer" && <ReferScreen t={t} onBack={() => go(user ? "dashboard" : "landing")} />}
      </main>

      <div style={{ maxWidth: 960, margin: "0 auto", padding: "0 16px" }}>
        <AdSlot label="Footer banner" height={80} />
      </div>

      <footer style={{ borderTop: "1px solid #e2e8f0", padding: "18px 20px", textAlign: "center" }}>
        <p style={{ maxWidth: 640, margin: "0 auto", fontSize: 12, color: "#94a3b8", lineHeight: 1.5 }}>
          {t("footerDisclaimer")}{" "}
          <span style={{ textDecoration: "underline", cursor: "pointer", color: "#64748b" }}>
            {t("privacyPolicy")}
          </span>
        </p>
      </footer>
    </div>
  );
}

/* ---------------------------------- Landing ---------------------------------- */

function Landing({ t, onLogin }) {
  return (
    <div style={{ textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: 32, padding: "20px 0" }}>
      <div style={{ maxWidth: 600 }}>
        <h1 style={{ fontSize: 34, fontWeight: 800, letterSpacing: "-0.02em" }}>{t("tagline")}</h1>
        <p style={{ marginTop: 12, color: "#475569", fontSize: 16, lineHeight: 1.5 }}>{t("sub")}</p>
        <div style={{ marginTop: 24, display: "flex", justifyContent: "center", gap: 12, flexWrap: "wrap" }}>
          <button onClick={() => onLogin("student")} className="mq-btn-primary">{t("studentDemo")}</button>
          <button onClick={() => onLogin("admin")} className="mq-btn-secondary">{t("adminDemo")}</button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px,1fr))", gap: 14, width: "100%", maxWidth: 800 }}>
        {[
          { icon: BookOpen, title: "Difficulty levels" },
          { icon: Clock, title: "Timed questions" },
          { icon: BarChart3, title: "Track progress" },
          { icon: Trophy, title: "Leaderboard" },
        ].map((f) => (
          <div key={f.title} className="mq-card" style={{ padding: 16, textAlign: "left" }}>
            <f.icon size={20} color="var(--brand-600)" />
            <div style={{ marginTop: 8, fontWeight: 600, fontSize: 13 }}>{f.title}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------ Student Dashboard ------------------------------ */

function StudentDashboard({ t, lang, user, attempts, levels, onStartQuiz }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
      <div>
        <h1 style={{ fontSize: 22, fontWeight: 700 }}>{t("welcome")}, {user.name}</h1>
      </div>

      <section>
        <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 14 }}>{t("chooseLevel")}</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px,1fr))", gap: 16 }}>
          {Object.entries(levels).map(([key, level]) => (
            <div key={key} className="mq-card" style={{ padding: 18 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>{lang === "hi" ? level.labelHi : level.label}</div>
                  <div style={{ fontSize: 12, color: "#94a3b8" }}>{level.range}</div>
                </div>
                <span style={{ width: 10, height: 10, borderRadius: "50%", background: level.color, flexShrink: 0 }} />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {level.chapters.map((ch) => (
                  <div key={ch.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 10px", borderRadius: 8, background: "#f8fafc" }}>
                    <span style={{ fontSize: 13.5, fontWeight: 500 }}>{lang === "hi" ? ch.name_hi : ch.name}</span>
                    <button
                      onClick={() => onStartQuiz(key, ch.id)}
                      className="mq-btn-primary"
                      style={{ fontSize: 12, padding: "6px 10px", display: "flex", gap: 5, alignItems: "center" }}
                    >
                      <PlayCircle size={13} /> {t("startQuiz")}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <AdSlot label="In-content" height={250} />

      <section>
        <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>{t("recentScores")}</h2>
        {attempts.length === 0 ? (
          <p style={{ color: "#64748b" }}>{t("noAttempts")}</p>
        ) : (
          <div className="mq-card" style={{ overflow: "hidden" }}>
            {attempts.slice(0, 5).map((a, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "12px 16px", borderTop: i ? "1px solid #f1f5f9" : "none", fontSize: 14 }}>
                <span style={{ color: "#475569" }}>{a.levelLabel} · {a.chapterName}</span>
                <span style={{ fontWeight: 700, color: "var(--brand-600)" }}>{a.correctCount}/{a.totalQuestions}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

/* --------------------------------- Quiz Flow --------------------------------- */

function QuizFlow({ t, lang, levelKey, chapterId, chapter, levelLabel, onFinish }) {
  const [pool] = useState(() => shuffle(chapter?.questions || []).map((q) => ({ ...q, optionOrder: shuffle([0, 1, 2, 3]) })));
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [timeLeft, setTimeLeft] = useState(QUESTION_TIME);
  const startRef = useRef(Date.now());

  const goNext = useCallback((choiceIdx) => {
    const q = pool[current];
    const isCorrect = choiceIdx !== null && q.optionOrder[choiceIdx] === q.correctIndex;
    const nextCorrect = isCorrect ? correctCount + 1 : correctCount;
    setCorrectCount(nextCorrect);

    if (current + 1 >= pool.length) {
      onFinish({
        levelKey, levelLabel, chapterId, chapterName: chapter?.name,
        correctCount: nextCorrect, totalQuestions: pool.length,
        timeTaken: Math.round((Date.now() - startRef.current) / 1000),
        date: new Date(),
      });
    } else {
      setCurrent((c) => c + 1);
    }
  }, [current, pool, correctCount, levelKey, levelLabel, chapterId, chapter, onFinish]);

  useEffect(() => { setTimeLeft(QUESTION_TIME); setSelected(null); }, [current]);

  useEffect(() => {
    if (timeLeft <= 0) { goNext(null); return; }
    const timer = setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft, goNext]);

  if (pool.length === 0) {
    return <p style={{ color: "#64748b", textAlign: "center" }}>No questions available for this chapter in the preview data.</p>;
  }

  const q = pool[current];
  const text = lang === "hi" ? q.text_hi : q.text_en;
  const options = lang === "hi" ? q.options_hi : q.options_en;
  const pct = (timeLeft / QUESTION_TIME) * 100;
  const barColor = pct > 50 ? "#22c55e" : pct > 20 ? "#f59e0b" : "#ef4444";

  return (
    <div style={{ maxWidth: 560, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#64748b", marginBottom: 8, fontWeight: 500 }}>
        <span>{t("question")} {current + 1}/{pool.length}</span>
        <span>{timeLeft}s</span>
      </div>
      <div style={{ height: 8, background: "#e2e8f0", borderRadius: 6, overflow: "hidden", marginBottom: 24 }}>
        <div style={{ width: `${pct}%`, height: "100%", background: barColor, transition: "width 1s linear" }} />
      </div>

      <div className="mq-card" style={{ padding: 24 }}>
        <h2 style={{ fontSize: 19, fontWeight: 700 }}>{text}</h2>
        <div style={{ marginTop: 20, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px,1fr))", gap: 10 }}>
          {q.optionOrder.map((origIdx, idx) => (
            <button
              key={idx}
              onClick={() => setSelected(idx)}
              style={{
                textAlign: "left", padding: "12px 14px", borderRadius: 10, fontWeight: 500, fontSize: 15,
                border: selected === idx ? "2px solid var(--brand-600)" : "2px solid #e2e8f0",
                background: selected === idx ? "var(--brand-50)" : "white",
                color: selected === idx ? "var(--brand-600)" : "#334155",
              }}
            >
              {options[origIdx]}
            </button>
          ))}
        </div>
        <button
          onClick={() => goNext(selected)}
          disabled={selected === null}
          className="mq-btn-primary"
          style={{ marginTop: 22, width: "100%", opacity: selected === null ? 0.5 : 1 }}
        >
          {current + 1 >= pool.length ? t("finish") : t("next")}
        </button>
      </div>
    </div>
  );
}

function ResultScreen({ t, attempt, onBack }) {
  if (!attempt) return null;
  return (
    <div className="mq-card" style={{ maxWidth: 440, margin: "0 auto", padding: 32, textAlign: "center" }}>
      <h1 style={{ fontSize: 22, fontWeight: 700 }}>{t("yourScore")}</h1>
      <p style={{ fontSize: 48, fontWeight: 800, color: "var(--brand-600)", margin: "16px 0" }}>
        {attempt.correctCount}/{attempt.totalQuestions}
      </p>
      <p style={{ color: "#64748b", fontSize: 14 }}>{attempt.levelLabel} · {attempt.chapterName} · {attempt.timeTaken}s</p>
      <button onClick={onBack} className="mq-btn-primary" style={{ marginTop: 22 }}>{t("backToDashboard")}</button>
    </div>
  );
}

/* ------------------------------- History / Leaderboard ------------------------------- */

function HistoryScreen({ t, attempts }) {
  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 20 }}>{t("scoreHistory")}</h1>
      {attempts.length === 0 ? (
        <p style={{ color: "#64748b" }}>{t("noAttempts")}</p>
      ) : (
        <div className="mq-card" style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead style={{ background: "#f8fafc", color: "#64748b", textAlign: "left" }}>
              <tr>
                <th style={{ padding: "10px 16px" }}>{t("date")}</th>
                <th style={{ padding: "10px 16px" }}>{t("classChapter")}</th>
                <th style={{ padding: "10px 16px" }}>{t("score")}</th>
                <th style={{ padding: "10px 16px" }}>{t("time")}</th>
              </tr>
            </thead>
            <tbody>
              {attempts.map((a, i) => (
                <tr key={i} style={{ borderTop: "1px solid #f1f5f9" }}>
                  <td style={{ padding: "10px 16px", color: "#64748b", whiteSpace: "nowrap" }}>{a.date.toLocaleString()}</td>
                  <td style={{ padding: "10px 16px", whiteSpace: "nowrap" }}>{a.levelLabel} / {a.chapterName}</td>
                  <td style={{ padding: "10px 16px", fontWeight: 700, color: "var(--brand-600)" }}>{a.correctCount}/{a.totalQuestions}</td>
                  <td style={{ padding: "10px 16px", color: "#94a3b8" }}>{a.timeTaken}s</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function LeaderboardScreen({ t, user, attempts }) {
  const myBest = attempts.reduce((best, a) => {
    const pct = a.correctCount / a.totalQuestions;
    return !best || pct > best.pct ? { pct, correctCount: a.correctCount, totalQuestions: a.totalQuestions } : best;
  }, null);

  const rows = myBest ? [{ name: `${user.name} (you)`, ...myBest }] : [];

  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 20, display: "flex", alignItems: "center", gap: 8 }}>
        <Trophy color="#f59e0b" size={22} /> {t("leaderboard")}
      </h1>
      {rows.length === 0 ? (
        <p style={{ color: "#64748b" }}>{t("leaderboardEmpty")}</p>
      ) : (
        <div className="mq-card" style={{ overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead style={{ background: "#f8fafc", color: "#64748b", textAlign: "left" }}>
              <tr>
                <th style={{ padding: "10px 16px" }}>{t("rank")}</th>
                <th style={{ padding: "10px 16px" }}>{t("name")}</th>
                <th style={{ padding: "10px 16px" }}>{t("score")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i} style={{ borderTop: "1px solid #f1f5f9" }}>
                  <td style={{ padding: "10px 16px", fontWeight: 700 }}>#{i + 1}</td>
                  <td style={{ padding: "10px 16px" }}>{r.name}</td>
                  <td style={{ padding: "10px 16px", fontWeight: 700, color: "var(--brand-600)" }}>{r.correctCount}/{r.totalQuestions}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p style={{ fontSize: 12, color: "#94a3b8", padding: "10px 16px", borderTop: "1px solid #f1f5f9" }}>
            {t("leaderboardNote")}
          </p>
        </div>
      )}
    </div>
  );
}

/* ----------------------------------- About / Refer ----------------------------------- */

function AboutScreen({ t, onBack }) {
  return (
    <div style={{ maxWidth: 520, margin: "0 auto" }}>
      <button onClick={onBack} style={{ display: "flex", alignItems: "center", gap: 6, color: "#64748b", fontSize: 13, fontWeight: 600, marginBottom: 20 }}>
        <ArrowLeft size={14} /> {t("backToDashboard")}
      </button>
      <div className="mq-card" style={{ padding: 28 }}>
        <h1 style={{ fontSize: 20, fontWeight: 700, marginBottom: 10 }}>{t("aboutTitle")}</h1>
        <p style={{ color: "#475569", lineHeight: 1.6, fontSize: 14.5 }}>{t("aboutBody")}</p>
      </div>
    </div>
  );
}

function ReferScreen({ t, onBack }) {
  const [copied, setCopied] = useState(false);
  const fakeLink = "https://math-quiz.example.com/invite/DEMO123";

  function handleCopy() {
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div style={{ maxWidth: 520, margin: "0 auto" }}>
      <button onClick={onBack} style={{ display: "flex", alignItems: "center", gap: 6, color: "#64748b", fontSize: 13, fontWeight: 600, marginBottom: 20 }}>
        <ArrowLeft size={14} /> {t("backToDashboard")}
      </button>
      <div className="mq-card" style={{ padding: 28 }}>
        <h1 style={{ fontSize: 20, fontWeight: 700, marginBottom: 10 }}>{t("referTitle")}</h1>
        <p style={{ color: "#475569", fontSize: 14.5, marginBottom: 16 }}>{t("referBody")}</p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <input readOnly value={fakeLink} className="mq-input" style={{ flex: 1, minWidth: 200, color: "#64748b" }} />
          <button onClick={handleCopy} className="mq-btn-primary">{copied ? t("linkCopied") : t("copyLink")}</button>
        </div>
      </div>
    </div>
  );
}

/* ----------------------------------- Admin ----------------------------------- */

function AdminHome({ t, onNav, levels }) {
  const totalChapters = Object.values(levels).reduce((n, lvl) => n + lvl.chapters.length, 0);
  const totalQuestions = Object.values(levels).reduce((n, lvl) => n + lvl.chapters.reduce((m, ch) => m + ch.questions.length, 0), 0);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
      <h1 style={{ fontSize: 22, fontWeight: 700 }}>{t("adminTitle")}</h1>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px,1fr))", gap: 14 }}>
        <StatCard icon={Users} label={t("totalStudents")} value={"128"} />
        <StatCard icon={HelpCircle} label={t("totalQuestions")} value={totalQuestions} />
        <StatCard icon={ListChecks} label={t("totalAttempts")} value={"342"} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px,1fr))", gap: 14 }}>
        <button onClick={() => onNav("admin-questions")} className="mq-card" style={{ padding: 20, display: "flex", alignItems: "center", gap: 12, textAlign: "left" }}>
          <HelpCircle color="var(--brand-600)" />
          <span style={{ fontWeight: 600 }}>{t("manageQuestions")}</span>
        </button>
        <button onClick={() => onNav("admin-classes")} className="mq-card" style={{ padding: 20, display: "flex", alignItems: "center", gap: 12, textAlign: "left" }}>
          <BookOpen color="var(--brand-600)" />
          <span style={{ fontWeight: 600 }}>{t("manageClasses")}</span>
        </button>
      </div>
      <p style={{ fontSize: 12, color: "#94a3b8" }}>Student/attempt counts above are illustrative — the live app reads these from Firestore. {totalChapters} chapters currently configured.</p>
    </div>
  );
}

function StatCard({ icon: Icon, label, value }) {
  return (
    <div className="mq-card" style={{ padding: 18, display: "flex", alignItems: "center", gap: 12 }}>
      <div style={{ background: "var(--brand-50)", color: "var(--brand-600)", borderRadius: 10, padding: 10 }}>
        <Icon size={20} />
      </div>
      <div>
        <div style={{ fontSize: 12, color: "#64748b" }}>{label}</div>
        <div style={{ fontSize: 18, fontWeight: 700 }}>{value}</div>
      </div>
    </div>
  );
}

function AdminLevels({ t, levels, setLevels, onBack }) {
  const [levelKey, setLevelKey] = useState("easy");
  const [chName, setChName] = useState("");

  function addChapter(e) {
    e.preventDefault();
    if (!chName.trim()) return;
    const id = `${levelKey}-${Date.now()}`;
    setLevels((prev) => ({
      ...prev,
      [levelKey]: { ...prev[levelKey], chapters: [...prev[levelKey].chapters, { id, name: chName.trim(), name_hi: chName.trim(), questions: [] }] },
    }));
    setChName("");
  }

  function removeChapter(lvlKey, id) {
    if (!confirm("Delete this chapter and its questions?")) return;
    setLevels((prev) => ({ ...prev, [lvlKey]: { ...prev[lvlKey], chapters: prev[lvlKey].chapters.filter((c) => c.id !== id) } }));
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <button onClick={onBack} style={{ display: "flex", alignItems: "center", gap: 6, color: "#64748b", fontSize: 13, fontWeight: 600 }}>
        <ArrowLeft size={14} /> {t("adminTitle")}
      </button>
      <h1 style={{ fontSize: 22, fontWeight: 700 }}>{t("manageClasses")}</h1>

      <section>
        <h2 style={{ fontWeight: 600, marginBottom: 10 }}>Add a chapter</h2>
        <form onSubmit={addChapter} style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
          <select className="mq-input" style={{ width: "auto" }} value={levelKey} onChange={(e) => setLevelKey(e.target.value)}>
            {Object.entries(levels).map(([key, lvl]) => <option key={key} value={key}>{lvl.label} ({lvl.range})</option>)}
          </select>
          <input className="mq-input" style={{ flex: 1, minWidth: 160 }} placeholder="e.g. Geometry Basics" value={chName} onChange={(e) => setChName(e.target.value)} />
          <button className="mq-btn-primary" style={{ display: "flex", alignItems: "center", gap: 6 }}><Plus size={15} /> Add</button>
        </form>
      </section>

      {Object.entries(levels).map(([key, lvl]) => (
        <section key={key}>
          <h2 style={{ fontWeight: 600, marginBottom: 10, display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ width: 10, height: 10, borderRadius: "50%", background: lvl.color, display: "inline-block" }} />
            {lvl.label} <span style={{ color: "#94a3b8", fontWeight: 400, fontSize: 13 }}>({lvl.range})</span>
          </h2>
          <div className="mq-card">
            {lvl.chapters.map((ch, i) => (
              <div key={ch.id} style={{ padding: "10px 16px", borderTop: i ? "1px solid #f1f5f9" : "none", display: "flex", justifyContent: "space-between" }}>
                <span>{ch.name} <span style={{ color: "#94a3b8", fontSize: 12 }}>({ch.questions.length} questions)</span></span>
                <button onClick={() => removeChapter(key, ch.id)} style={{ color: "#94a3b8" }}><Trash2 size={16} /></button>
              </div>
            ))}
            {lvl.chapters.length === 0 && <div style={{ padding: 16, color: "#94a3b8", textAlign: "center" }}>No chapters yet.</div>}
          </div>
        </section>
      ))}
    </div>
  );
}

const emptyQForm = { levelKey: "easy", chapterId: "", text_en: "", text_hi: "", options_en: ["", "", "", ""], options_hi: ["", "", "", ""], correctIndex: 0 };

function AdminQuestions({ t, levels, setLevels, onBack }) {
  const [filterLevel, setFilterLevel] = useState("");
  const [form, setForm] = useState(emptyQForm);
  const [showForm, setShowForm] = useState(false);

  const chaptersForForm = levels[form.levelKey]?.chapters || [];

  const flatQuestions = Object.entries(levels).flatMap(([lvlKey, lvl]) =>
    lvl.chapters.flatMap((ch) => ch.questions.map((q, idx) => ({ ...q, levelKey: lvlKey, levelLabel: lvl.label, chapterId: ch.id, chapterName: ch.name, idx })))
  );
  const visible = flatQuestions.filter((q) => !filterLevel || q.levelKey === filterLevel);

  function handleSave(e) {
    e.preventDefault();
    setLevels((prev) => {
      const lvl = prev[form.levelKey];
      const chapters = lvl.chapters.map((ch) =>
        ch.id === form.chapterId
          ? { ...ch, questions: [...ch.questions, { text_en: form.text_en, text_hi: form.text_hi, options_en: form.options_en, options_hi: form.options_hi, correctIndex: form.correctIndex }] }
          : ch
      );
      return { ...prev, [form.levelKey]: { ...lvl, chapters } };
    });
    setShowForm(false);
    setForm(emptyQForm);
  }

  function handleDelete(levelKey, chapterId, idx) {
    setLevels((prev) => {
      const lvl = prev[levelKey];
      const chapters = lvl.chapters.map((ch) => (ch.id === chapterId ? { ...ch, questions: ch.questions.filter((_, i) => i !== idx) } : ch));
      return { ...prev, [levelKey]: { ...lvl, chapters } };
    });
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <button onClick={onBack} style={{ display: "flex", alignItems: "center", gap: 6, color: "#64748b", fontSize: 13, fontWeight: 600 }}>
        <ArrowLeft size={14} /> {t("adminTitle")}
      </button>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700 }}>{t("manageQuestions")}</h1>
        <button onClick={() => setShowForm(true)} className="mq-btn-primary" style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <Plus size={15} /> {t("addQuestion")}
        </button>
      </div>

      <select className="mq-input" style={{ width: 220 }} value={filterLevel} onChange={(e) => setFilterLevel(e.target.value)}>
        <option value="">All levels</option>
        {Object.entries(levels).map(([key, lvl]) => <option key={key} value={key}>{lvl.label}</option>)}
      </select>

      <div className="mq-card" style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
          <thead style={{ background: "#f8fafc", color: "#64748b", textAlign: "left" }}>
            <tr><th style={{ padding: "10px 16px" }}>Question (EN)</th><th style={{ padding: "10px 16px" }}>Level</th><th style={{ padding: "10px 16px" }}>Chapter</th><th></th></tr>
          </thead>
          <tbody>
            {visible.map((q) => (
              <tr key={`${q.chapterId}-${q.idx}`} style={{ borderTop: "1px solid #f1f5f9" }}>
                <td style={{ padding: "10px 16px" }}>{q.text_en}</td>
                <td style={{ padding: "10px 16px", color: "#64748b" }}>{q.levelLabel}</td>
                <td style={{ padding: "10px 16px", color: "#64748b" }}>{q.chapterName}</td>
                <td style={{ padding: "10px 16px", textAlign: "right" }}>
                  <button onClick={() => handleDelete(q.levelKey, q.chapterId, q.idx)} style={{ color: "#94a3b8" }}><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
            {visible.length === 0 && <tr><td colSpan={4} style={{ padding: 24, textAlign: "center", color: "#94a3b8" }}>No questions found.</td></tr>}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16, zIndex: 50 }}>
          <div className="mq-card" style={{ maxWidth: 560, width: "100%", maxHeight: "85vh", overflowY: "auto", padding: 24 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
              <h2 style={{ fontWeight: 700, fontSize: 17 }}>{t("addQuestion")}</h2>
              <button onClick={() => setShowForm(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                <select required className="mq-input" value={form.levelKey} onChange={(e) => setForm({ ...form, levelKey: e.target.value, chapterId: "" })}>
                  {Object.entries(levels).map(([key, lvl]) => <option key={key} value={key}>{lvl.label}</option>)}
                </select>
                <select required className="mq-input" value={form.chapterId} onChange={(e) => setForm({ ...form, chapterId: e.target.value })}>
                  <option value="">Select chapter</option>
                  {chaptersForForm.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <textarea required className="mq-input" placeholder="Question text (English)" value={form.text_en} onChange={(e) => setForm({ ...form, text_en: e.target.value })} />
              <textarea required className="mq-input" placeholder="Question text (Hindi)" value={form.text_hi} onChange={(e) => setForm({ ...form, text_hi: e.target.value })} />
              {[0, 1, 2, 3].map((i) => (
                <div key={i} style={{ display: "grid", gridTemplateColumns: "auto 1fr 1fr", gap: 8, alignItems: "center" }}>
                  <input type="radio" name="correctIndex" checked={form.correctIndex === i} onChange={() => setForm({ ...form, correctIndex: i })} />
                  <input required className="mq-input" placeholder={`Option ${i + 1} (EN)`} value={form.options_en[i]} onChange={(e) => { const n = [...form.options_en]; n[i] = e.target.value; setForm({ ...form, options_en: n }); }} />
                  <input required className="mq-input" placeholder={`Option ${i + 1} (HI)`} value={form.options_hi[i]} onChange={(e) => { const n = [...form.options_hi]; n[i] = e.target.value; setForm({ ...form, options_hi: n }); }} />
                </div>
              ))}
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 8 }}>
                <button type="button" onClick={() => setShowForm(false)} className="mq-btn-secondary">{t("cancel")}</button>
                <button type="submit" className="mq-btn-primary">{t("save")}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

