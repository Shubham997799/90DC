import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Flame, ArrowRight, CheckCircle2, Users, Trophy,
  ChevronDown, ChevronUp, Rocket, HeartPulse, Utensils, Footprints, Sparkles
} from 'lucide-react';
import { useAuth, isAdminRole } from '../context/AuthContext';
import { Wellness3DCard } from '../components/landing/Wellness3DScenes';
import { PUBLIC_DEMO_NOTICE, PUBLIC_DEMO_ACTIVITY_PREVIEW, PUBLIC_DEMO_CHECKLIST } from '../data/publicDemoFixtures';
import '../styles/landing.css';

const Hero3DScene = lazy(() => import('../components/landing/Hero3DScene'));

function RevealSection({ id, className = '', style, children }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <section
      id={id}
      ref={ref}
      style={style}
      className={`${className} reveal-block ${visible ? 'is-visible' : ''}`}
    >
      {children}
    </section>
  );
}

const JOURNEY_STEPS = [
  { key: 'Discover', title: '1. Pick One 90-Day Focus', desc: 'Start with fitness, nutrition, mindfulness, coding, or a custom goal—one clear track at a time.' },
  { key: 'Create', title: '2. Set Realistic Daily Habits', desc: 'Use a beginner-to-advanced template or write your own daily and weekly tasks with scheduled rest days.' },
  { key: 'Commit', title: '3. Go Solo or With Friends', desc: 'Stay consistent on your own or invite up to 20 friends into a private accountability squad.' },
  { key: 'Track', title: '4. Log Tasks, Steps & Water', desc: 'Check off habits in one tap and watch your 90-day calendar fill with real completion history.' },
  { key: 'Transform', title: '5. Reach Day 90 With Proof', desc: 'Review weekly consistency trends, earn milestone badges from Day 7 to Day 90, and build lasting discipline.' },
];

const FAQS = [
  {
    q: 'Is 90DC free to use?',
    a: 'Yes. 90DC is currently 100% free (₹0) with personal challenges, fitness & nutrition templates, daily task tracking, the 90-day calendar, activity & hydration logs, analytics, journals, streaks, badges, and friends challenges included.',
  },
  {
    q: 'Are the nutrition meal ideas medically certified?',
    a: 'Our nutrition module provides guideline-informed meal ideas inspired by published ICMR-NIN (Dietary Guidelines for Indians 2024) and WHO Healthy Diet recommendations. It is educational and not a substitute for personalized medical or registered dietitian advice.',
  },
  {
    q: 'How does activity tracking work without a smartwatch?',
    a: 'You can log your daily steps, distance, active minutes, workouts, stretching, meditation, and hydration directly inside 90DC. Direct Health Connect and Apple Health sync are planned for a future release.',
  },
  {
    q: 'How does the streak system handle rest days?',
    a: 'You can mark scheduled rest days on your 90-day calendar. Rest days preserve your active streak so planned recovery never resets your hard-earned progress.',
  },
  {
    q: 'Can I export or delete my account data?',
    a: 'Yes. Inside your account Settings, you can export your personal challenge data or permanently delete your account at any time.',
  },
];

export default function LandingPage() {
  const { isAuthenticated, user } = useAuth();
  const isAdmin = isAdminRole(user?.role);
  const appHome = isAdmin ? '/admin/dashboard' : '/app/dashboard';

  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeStep, setActiveStep] = useState(0);
  const [demoTasks, setDemoTasks] = useState(PUBLIC_DEMO_CHECKLIST);
  const [demoRestDay, setDemoRestDay] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setScrollProgress(Math.min(1, window.scrollY / max));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const completedDemo = demoTasks.filter((t) => t.done).length;
  const demoPct = demoRestDay ? 100 : Math.round((completedDemo / demoTasks.length) * 100);

  return (
    <div className="landing-root">
      {/* Sticky Top Navigation */}
      <header className="landing-nav">
        <div className="container py-3 d-flex align-items-center justify-content-between gap-3">
          <Link to="/" className="d-flex align-items-center gap-2 text-decoration-none text-dark">
            <div
              className="d-flex align-items-center justify-content-center"
              style={{ width: 38, height: 38, borderRadius: 11, background: 'linear-gradient(135deg, #2563eb, #4f46e5)' }}
            >
              <Flame size={20} color="#fff" />
            </div>
            <div>
              <span className="fw-extrabold fs-5" style={{ letterSpacing: '-0.03em' }}>90DC</span>
              <span className="d-none d-sm-inline small ms-2 text-muted">Challenge Your Limits</span>
            </div>
          </Link>

          <nav className="d-none d-lg-flex align-items-center gap-4 small">
            <a href="#top" className="landing-nav-link">Home</a>
            <a href="#fitness" className="landing-nav-link">Fitness & Health</a>
            <a href="#nutrition" className="landing-nav-link">Nutrition</a>
            <a href="#how-it-works" className="landing-nav-link">How It Works</a>
            <a href="#friends" className="landing-nav-link">Friends</a>
            <a href="#faq" className="landing-nav-link">FAQ</a>
          </nav>

          <div className="d-flex align-items-center gap-2">
            {isAuthenticated ? (
              <Link to={appHome} className="btn btn-primary btn-sm rounded-pill px-3 fw-semibold">
                {isAdmin ? 'Admin Console' : 'Open App'} <ArrowRight size={14} className="ms-1" />
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-outline-secondary btn-sm rounded-pill px-3 fw-semibold">
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="btn btn-primary btn-sm rounded-pill px-3 fw-semibold"
                  style={{ background: 'linear-gradient(135deg, #2563eb, #4f46e5)', border: 'none' }}
                >
                  Start Free
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* 01. HERO SECTION */}
      <section id="top" className="landing-hero py-5">
        <div className="container py-lg-4">
          <div className="row align-items-center g-4 g-lg-5">
            <div className="col-lg-6">
              <div className="d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill bg-white border small fw-semibold text-primary mb-3 shadow-sm">
                <Sparkles size={14} /> 90 DAYS. ONE MISSION. A BETTER YOU.
              </div>
              <h1 className="landing-headline mb-3">
                CHALLENGE <span className="landing-headline-accent">YOUR LIMITS.</span>
              </h1>
              <p className="lead text-secondary mb-4" style={{ maxWidth: 530 }}>
                Build healthy habits, move with purpose, plan balanced meals, track your daily progress, and grow together with friends in one structured 90-day platform.
              </p>

              <div className="d-flex flex-wrap gap-3 mb-4">
                <Link
                  to={isAuthenticated ? appHome : '/register'}
                  className="btn btn-lg rounded-pill px-4 fw-bold text-white shadow"
                  style={{ background: 'linear-gradient(135deg, #2563eb, #4f46e5)' }}
                >
                  Start Your Free Journey <ArrowRight size={18} className="ms-1" />
                </Link>
                <a href="#fitness" className="btn btn-lg btn-outline-dark rounded-pill px-4 fw-semibold">
                  Explore 90DC
                </a>
              </div>

              <div className="d-flex flex-wrap gap-4 small text-secondary">
                <span className="d-flex align-items-center gap-1">
                  <CheckCircle2 size={15} className="text-success" /> Free Plan (₹0)
                </span>
                <span className="d-flex align-items-center gap-1">
                  <HeartPulse size={15} className="text-danger" /> Fitness, Nutrition & Habits
                </span>
                <span className="d-flex align-items-center gap-1">
                  <Users size={15} className="text-primary" /> Solo & Friends Squads
                </span>
              </div>
            </div>

            <div className="col-lg-6">
              <div className="d-flex flex-column gap-3">
                <Suspense fallback={<div className="rounded-4 border bg-white d-flex align-items-center justify-content-center" style={{ height: 300 }}>Loading 3D Experience...</div>}>
                  <Hero3DScene scrollProgress={scrollProgress} height={300} />
                </Suspense>

                <div className="position-relative">
                  <div className="rounded-4 overflow-hidden shadow-lg border bg-white">
                    <img
                      src="/images/hero-fitness.jpg"
                      alt="Runner building daily consistency outdoors"
                      className="w-100 object-fit-cover"
                      style={{ height: 220, objectPosition: 'center' }}
                    />
                  </div>
                  <div
                    className="bg-white rounded-4 shadow-lg border p-3 position-absolute d-none d-sm-block"
                    style={{ bottom: -16, left: 16, width: 280 }}
                  >
                    <div className="d-flex align-items-center justify-content-between mb-1">
                      <span className="badge rounded-pill text-bg-primary">Sample Preview</span>
                      <span className="small fw-bold text-success">{PUBLIC_DEMO_ACTIVITY_PREVIEW.dayLabel}</span>
                    </div>
                    <div className="text-muted mb-2" style={{ fontSize: 10 }}>{PUBLIC_DEMO_NOTICE}</div>
                    <div className="d-flex justify-content-between small text-muted mb-1">
                      <span>{PUBLIC_DEMO_ACTIVITY_PREVIEW.steps.toLocaleString()} steps</span>
                      <span>{PUBLIC_DEMO_ACTIVITY_PREVIEW.waterLiters}L water</span>
                    </div>
                    <div className="progress" style={{ height: 6 }}>
                      <div className="progress-bar bg-success" style={{ width: `${PUBLIC_DEMO_ACTIVITY_PREVIEW.completionPct}%` }} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 02. HIGHLIGHTS & TRANSFORMATION */}
      <RevealSection id="about" className="landing-section bg-white">
        <div className="container py-2">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <span className="text-primary fw-bold small text-uppercase">02 • Why 90 Days</span>
              <h2 className="fw-extrabold mt-2 mb-3">One calm workspace for daily discipline instead of scattered apps.</h2>
              <p className="text-secondary mb-4">
                Most goals fail when tasks live in one app, workouts in another, and accountability nowhere. 90DC brings daily habits, movement logs, meal ideas, and friend squads into a single 90-day timeline.
              </p>
              <div className="row g-3">
                {[
                  { title: 'Personal Challenges', desc: 'Run multiple 7-to-90-day challenges with custom daily targets.' },
                  { title: 'Protected Streaks', desc: 'Schedule rest days without breaking your active consistency streak.' },
                  { title: 'Real Completion History', desc: 'Every completed task is recorded by date so your charts stay honest.' },
                  { title: 'Fair Squad Leaderboards', desc: 'Compare target completion rates with friends—not raw task spam.' },
                ].map((item) => (
                  <div className="col-sm-6" key={item.title}>
                    <div className="landing-panel p-3 h-100">
                      <h6 className="fw-bold mb-1">{item.title}</h6>
                      <p className="small text-secondary mb-0">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="col-lg-6">
              <div className="rounded-4 overflow-hidden shadow border">
                <img
                  src="/images/yoga-mindfulness.jpg"
                  alt="Morning yoga and mindfulness routine"
                  className="w-100 object-fit-cover"
                  style={{ height: 370 }}
                />
              </div>
            </div>
          </div>
        </div>
      </RevealSection>

      {/* 03. FITNESS & YOGA + 3D EQUIPMENT */}
      <RevealSection id="fitness" className="landing-section landing-section-accent">
        <div className="container py-2">
          <div className="text-center mb-5">
            <span className="text-primary fw-bold small text-uppercase">03 • Fitness, Yoga & Mindfulness</span>
            <h2 className="fw-extrabold mt-2">Structured programs for beginner to advanced levels</h2>
            <p className="text-secondary mx-auto" style={{ maxWidth: 620 }}>
              Launch pre-built templates with clear daily schedules, equipment notes, easier alternatives, and built-in safety guidance.
            </p>
          </div>

          <div className="row g-4 align-items-stretch">
            <div className="col-lg-5">
              <div className="landing-panel p-3 h-100 d-flex flex-column justify-content-between">
                <img
                  src="/images/strength-gym.jpg"
                  alt="Strength and core training"
                  className="w-100 rounded-3 object-fit-cover mb-3"
                  style={{ height: 240 }}
                />
                <div className="px-2 pb-2">
                  <span className="badge rounded-pill text-bg-primary mb-2">Beginner • Intermediate • Advanced</span>
                  <h5 className="fw-bold">Strength, Mobility & Daily Steps</h5>
                  <p className="small text-secondary mb-0">
                    Progress safely at your own pace with clear warm-up reminders and scheduled recovery days.
                  </p>
                </div>
              </div>
            </div>

            <div className="col-lg-3">
              <div className="landing-panel p-3 h-100 d-flex flex-column justify-content-between text-center">
                <div>
                  <span className="badge rounded-pill text-bg-light border mb-2">Interactive 3D</span>
                  <h6 className="fw-bold mb-1">Drag or Hover</h6>
                  <p className="small text-secondary mb-2">Strength equipment preview</p>
                </div>
                <Wellness3DCard variant="fitness" height={235} />
              </div>
            </div>

            <div className="col-lg-4">
              <div className="landing-panel p-4 h-100 d-flex flex-column justify-content-between">
                <div>
                  <h5 className="fw-bold mb-3">Ready-to-Launch Templates</h5>
                  {[
                    { title: 'Morning Mobility & Yoga Flow', tag: '30 Days • Beginner' },
                    { title: 'Daily 8,000 Steps Consistency', tag: '90 Days • All Levels' },
                    { title: 'Strength & Core Foundation', tag: '60 Days • Intermediate' },
                    { title: 'Mindfulness & Deep Breathing', tag: '14 Days • Recovery' },
                  ].map((tpl) => (
                    <div key={tpl.title} className="d-flex justify-content-between align-items-center py-2 border-bottom">
                      <span className="small fw-semibold">{tpl.title}</span>
                      <span className="badge rounded-pill text-bg-light border">{tpl.tag}</span>
                    </div>
                  ))}
                </div>
                <Link to={isAuthenticated ? '/app/fitness' : '/register'} className="btn btn-primary rounded-pill mt-3 fw-semibold">
                  Explore Fitness Library <ArrowRight size={15} className="ms-1" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </RevealSection>

      {/* 04. NUTRITION & HYDRATION + 3D PLATE */}
      <RevealSection id="nutrition" className="landing-section bg-white">
        <div className="container py-2">
          <div className="row g-4 align-items-center">
            <div className="col-lg-5">
              <div className="rounded-4 overflow-hidden shadow border">
                <img
                  src="/images/nutrition-meal.jpg"
                  alt="Colorful balanced whole food bowl"
                  className="w-100 object-fit-cover"
                  style={{ height: 350 }}
                />
              </div>
            </div>
            <div className="col-lg-4">
              <span className="text-success fw-bold small text-uppercase">04 • Nutrition & Hydration</span>
              <h2 className="fw-extrabold mt-2 mb-3">Balanced daily meals & water goals</h2>
              <p className="text-secondary small mb-3">
                Browse vegetarian, eggetarian, vegan, and non-vegetarian Indian and balanced meal ideas built around food-group diversity, home-cooked staples, and daily hydration tracking.
              </p>
              <div className="p-3 rounded-3 bg-light border small text-secondary mb-3">
                <strong>Evidence-Informed Guidance:</strong> Meal ideas are informed by published{' '}
                <a href="https://www.nin.res.in/dietaryguidelines/" target="_blank" rel="noreferrer">ICMR-NIN 2024</a>{' '}
                and{' '}
                <a href="https://www.who.int/news-room/fact-sheets/detail/healthy-diet" target="_blank" rel="noreferrer">WHO Healthy Diet</a>{' '}
                recommendations. Educational only—not a medical or clinical diet prescription.
              </div>
              <Link to={isAuthenticated ? '/app/nutrition' : '/register'} className="btn btn-success rounded-pill px-4 fw-semibold">
                <Utensils size={15} className="me-1" /> Open Meal Planner
              </Link>
            </div>
            <div className="col-lg-3">
              <div className="landing-panel p-3 text-center">
                <span className="badge rounded-pill text-bg-light border mb-1">Interactive 3D</span>
                <h6 className="fw-bold mb-2">Balanced Plate & Water</h6>
                <Wellness3DCard variant="nutrition" height={240} />
              </div>
            </div>
          </div>
        </div>
      </RevealSection>

      {/* 05. HOW IT WORKS + INTERACTIVE DEMO */}
      <RevealSection id="how-it-works" className="landing-section landing-section-tinted">
        <div className="container py-2">
          <div className="text-center mb-5">
            <span className="text-primary fw-bold small text-uppercase">05 • How 90DC Works</span>
            <h2 className="fw-extrabold mt-2">Interactive 90-Day Habit & Activity Preview</h2>
            <p className="text-secondary">Click any step or toggle tasks below to see how daily tracking works.</p>
          </div>

          <div className="row g-4 align-items-stretch">
            <div className="col-lg-5">
              <div className="landing-panel p-4 h-100">
                <div className="d-flex flex-wrap gap-2 mb-3">
                  {JOURNEY_STEPS.map((s, idx) => (
                    <button
                      key={s.key}
                      type="button"
                      onClick={() => setActiveStep(idx)}
                      className={`btn btn-sm rounded-pill px-3 ${activeStep === idx ? 'btn-primary' : 'btn-outline-secondary'}`}
                    >
                      {s.key}
                    </button>
                  ))}
                </div>
                <h4 className="fw-bold mb-2">{JOURNEY_STEPS[activeStep].title}</h4>
                <p className="text-secondary mb-4">{JOURNEY_STEPS[activeStep].desc}</p>

                <div className="p-3 rounded-3 bg-light border">
                  <div className="d-flex align-items-center justify-content-between mb-2">
                    <span className="d-flex align-items-center gap-2 fw-semibold small">
                      <Footprints size={16} className="text-primary" /> Daily Activity Log
                    </span>
                    <span className="badge text-bg-light border">Sample</span>
                  </div>
                  <div className="row g-2 text-center">
                    <div className="col-4">
                      <div className="bg-white rounded-3 p-2 border">
                        <div className="fw-bold text-primary kpi-num">{PUBLIC_DEMO_ACTIVITY_PREVIEW.steps.toLocaleString()}</div>
                        <div className="text-muted" style={{ fontSize: 11 }}>Steps</div>
                      </div>
                    </div>
                    <div className="col-4">
                      <div className="bg-white rounded-3 p-2 border">
                        <div className="fw-bold text-success kpi-num">{PUBLIC_DEMO_ACTIVITY_PREVIEW.activeMinutes} min</div>
                        <div className="text-muted" style={{ fontSize: 11 }}>Active</div>
                      </div>
                    </div>
                    <div className="col-4">
                      <div className="bg-white rounded-3 p-2 border">
                        <div className="fw-bold text-info kpi-num">{PUBLIC_DEMO_ACTIVITY_PREVIEW.waterLiters} L</div>
                        <div className="text-muted" style={{ fontSize: 11 }}>Water</div>
                      </div>
                    </div>
                  </div>
                  <div className="text-muted mt-2" style={{ fontSize: 11 }}>
                    {PUBLIC_DEMO_NOTICE} Manual logging included; Health Connect & Apple Health sync on roadmap.
                  </div>
                </div>
              </div>
            </div>

            <div className="col-lg-7">
              <div className="landing-panel p-4 h-100">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <div>
                    <span className="badge rounded-pill text-bg-light border mb-1">{PUBLIC_DEMO_NOTICE}</span>
                    <h5 className="fw-bold mb-0">Day 24 Daily Checklist</h5>
                  </div>
                  <span className="fs-4 fw-extrabold text-primary kpi-num">{demoPct}%</span>
                </div>

                <div className="d-flex flex-column gap-2 mb-3">
                  {demoTasks.map((task) => (
                    <button
                      key={task.id}
                      type="button"
                      onClick={() =>
                        setDemoTasks((prev) =>
                          prev.map((t) => (t.id === task.id ? { ...t, done: !t.done } : t))
                        )
                      }
                      className={`btn text-start d-flex align-items-center gap-3 p-3 rounded-3 border ${
                        task.done ? 'bg-success-subtle border-success' : 'bg-white'
                      }`}
                    >
                      <CheckCircle2 size={18} className={task.done ? 'text-success' : 'text-muted'} />
                      <span className={task.done ? 'text-decoration-line-through text-muted' : 'fw-medium'}>
                        {task.title}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="d-flex justify-content-between align-items-center pt-2 border-top">
                  <button
                    type="button"
                    onClick={() => setDemoRestDay((v) => !v)}
                    className={`btn btn-sm rounded-pill ${demoRestDay ? 'btn-info text-white' : 'btn-outline-info'}`}
                  >
                    {demoRestDay ? 'Rest Day Active (Streak Protected)' : 'Mark as Scheduled Rest Day'}
                  </button>
                  <span className="small text-muted">90-Day Calendar Cell Updates Live</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </RevealSection>

      {/* 06. FRIENDS & SQUADS + 3D TROPHY MILESTONES */}
      <RevealSection id="friends" className="landing-section bg-white">
        <div className="container py-2">
          <div className="row g-4 align-items-center mb-5">
            <div className="col-lg-6">
              <div className="rounded-4 overflow-hidden shadow border">
                <img
                  src="/images/friends-running.jpg"
                  alt="Friends jogging together in morning sunlight"
                  className="w-100 object-fit-cover"
                  style={{ height: 340 }}
                />
              </div>
            </div>
            <div className="col-lg-6">
              <span className="text-primary fw-bold small text-uppercase">06 • Friends & Squads</span>
              <h2 className="fw-extrabold mt-2 mb-3">Stay accountable with friends—fairly.</h2>
              <p className="text-secondary mb-3">
                Invite friends via email or squad code into private challenge groups (up to 20 participants), compare streaks, share encouragement, and compete on target-normalized leaderboards.
              </p>
              <Link to={isAuthenticated ? '/app/social' : '/register'} className="btn btn-outline-primary rounded-pill px-4 fw-semibold">
                Explore Friends & Squads <ArrowRight size={15} className="ms-1" />
              </Link>
            </div>
          </div>

          <div className="row g-4 align-items-center pt-4 border-top">
            <div className="col-lg-4">
              <div className="landing-panel p-3 text-center">
                <span className="badge rounded-pill text-bg-light border mb-1">Interactive 3D</span>
                <h6 className="fw-bold mb-2">90-Day Milestone Trophy</h6>
                <Wellness3DCard variant="trophy" height={240} />
              </div>
            </div>
            <div className="col-lg-8">
              <span className="text-warning fw-bold small text-uppercase">07 • XP & Milestones</span>
              <h2 className="fw-extrabold mt-2 mb-3">Unlock badges as your consistency compounds</h2>
              <p className="text-secondary mb-3">
                Earn XP for every completed task and unlock milestones from First Step and 7-Day Warrior all the way to 90-Day Legend—verified automatically from your real completion history.
              </p>
              <div className="d-flex flex-wrap gap-2">
                {['First Step', '7-Day Warrior', '15-Day Fighter', '30-Day Champion', 'Halfway Hero — Day 45', '90-Day Legend'].map((b) => (
                  <span key={b} className="badge rounded-pill text-bg-light border px-3 py-2 text-dark">
                    <Trophy size={13} className="text-warning me-1" /> {b}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </RevealSection>

      {/* 08. FREE PLAN ONLY */}
      <RevealSection className="landing-section landing-section-accent">
        <div className="container py-2">
          <div className="text-center mb-4">
            <span className="text-primary fw-bold small text-uppercase">08 • Simple Pricing</span>
            <h2 className="fw-extrabold mt-2">Start Free — ₹0</h2>
            <p className="text-secondary">No credit card required. Full access to personal & social 90-day tracking.</p>
          </div>
          <div className="row justify-content-center">
            <div className="col-lg-7">
              <div className="landing-panel p-4 p-md-5 bg-white shadow">
                <div className="d-flex justify-content-between align-items-center mb-4 pb-3 border-bottom">
                  <div>
                    <h3 className="fw-extrabold mb-1">FREE PLAN</h3>
                    <div className="text-secondary small">Everything you need for your 90-day challenge</div>
                  </div>
                  <div className="display-6 fw-extrabold text-primary kpi-num">₹0</div>
                </div>
                <div className="row g-2 small mb-4">
                  {[
                    'Personal 90-day challenges',
                    'Fitness, Yoga & Mindfulness templates',
                    'ICMR-NIN / WHO-informed meal ideas',
                    'Daily tasks, steps & hydration logs',
                    'Interactive 90-day calendar & rest days',
                    'Real-time analytics & consistency charts',
                    'Daily journals & streak protection',
                    'Friends & private group challenges',
                  ].map((f) => (
                    <div className="col-sm-6 d-flex align-items-center gap-2" key={f}>
                      <CheckCircle2 size={15} className="text-success flex-shrink-0" />
                      <span>{f}</span>
                    </div>
                  ))}
                </div>
                <Link
                  to={isAuthenticated ? appHome : '/register'}
                  className="btn btn-primary btn-lg w-100 rounded-pill fw-bold"
                  style={{ background: 'linear-gradient(135deg, #2563eb, #4f46e5)', border: 'none' }}
                >
                  Start Your Free Challenge Now <Rocket size={17} className="ms-1" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </RevealSection>

      {/* 09. FAQ */}
      <RevealSection id="faq" className="landing-section bg-white">
        <div className="container py-2" style={{ maxWidth: 820 }}>
          <div className="text-center mb-4">
            <span className="text-primary fw-bold small text-uppercase">09 • Questions & Answers</span>
            <h2 className="fw-extrabold mt-2">Frequently Asked Questions</h2>
          </div>
          <div className="d-flex flex-column gap-3">
            {FAQS.map((item, idx) => (
              <div key={item.q} className="landing-panel p-3">
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                  className="btn w-100 d-flex justify-content-between align-items-center text-start fw-bold p-1"
                  aria-expanded={openFaq === idx}
                >
                  <span>{item.q}</span>
                  {openFaq === idx ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </button>
                {openFaq === idx && <p className="small text-secondary mt-2 mb-1 px-1">{item.a}</p>}
              </div>
            ))}
          </div>
        </div>
      </RevealSection>

      {/* 10. FOOTER */}
      <footer className="py-4 border-top bg-light">
        <div className="container d-flex flex-wrap justify-content-between align-items-center gap-3 small text-secondary">
          <div className="d-flex align-items-center gap-2">
            <Flame size={16} className="text-primary" />
            <strong className="text-dark">90DC — Challenge Your Limits</strong>
          </div>
          <div className="d-flex gap-3">
            <Link to="/login" className="text-decoration-none text-secondary">Sign In</Link>
            <Link to="/register" className="text-decoration-none text-secondary">Create Free Account</Link>
            <a href="#faq" className="text-decoration-none text-secondary">FAQ</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
