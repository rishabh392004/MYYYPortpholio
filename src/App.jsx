import React, { useRef, useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useInView, useSpring } from 'framer-motion';
import {
  Github, Linkedin, Mail, Send, Rocket, Globe, Code,
  Star as StarIcon, Terminal, Cpu, Layers, Zap, Twitter,
  ChevronRight, ExternalLink, MapPin, Phone, BookOpen,
  Trophy, Users, Coffee, ArrowRight, Sparkles, Eye, Menu, X
} from 'lucide-react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Stars } from '@react-three/drei';

const Starfield = () => {
  const ref = useRef();
  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.x -= delta / 18;
      ref.current.rotation.y -= delta / 25;
    }
  });
  return (
    <group rotation={[0, 0, Math.PI / 4]}>
      <Stars ref={ref} radius={100} depth={50} count={7000} factor={4} saturation={0} fade speed={0.8} />
    </group>
  );
};

const CosmicBackground = ({ mouseX, mouseY }) => (
  <div className="fixed inset-0 z-[-1] bg-[#020010]">
    {/* Dynamic mouse-following glow */}
    <motion.div
      className="absolute w-[600px] h-[600px] rounded-full pointer-events-none"
      style={{
        background: 'radial-gradient(circle, rgba(139,92,246,0.08) 0%, transparent 70%)',
        x: mouseX,
        y: mouseY,
        translateX: '-50%',
        translateY: '-50%',
      }}
    />
    <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] rounded-full bg-purple-900/20 blur-[150px] animate-pulse" />
    <div className="absolute bottom-[-15%] right-[-10%] w-[70%] h-[70%] rounded-full bg-indigo-900/15 blur-[150px] animate-pulse" style={{ animationDelay: '1.5s' }} />
    <div className="absolute top-[40%] left-[50%] w-[40%] h-[40%] rounded-full bg-cyan-900/10 blur-[120px] animate-pulse" style={{ animationDelay: '3s' }} />
    <Canvas camera={{ position: [0, 0, 1] }}>
      <Starfield />
    </Canvas>
  </div>
);

const CursorGlow = () => {
  const [pos, setPos] = useState({ x: -200, y: -200 });
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const move = (e) => { setPos({ x: e.clientX, y: e.clientY }); setVisible(true); };
    const leave = () => setVisible(false);
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseleave', leave);
    return () => { window.removeEventListener('mousemove', move); window.removeEventListener('mouseleave', leave); };
  }, []);
  return (
    <motion.div
      className="fixed z-[100] pointer-events-none mix-blend-screen"
      animate={{ x: pos.x - 12, y: pos.y - 12, opacity: visible ? 1 : 0 }}
      transition={{ type: 'spring', stiffness: 500, damping: 40, mass: 0.1 }}
    >
      <div className="w-6 h-6 rounded-full bg-purple-400/60 border border-purple-300/40 blur-[1px]" />
    </motion.div>
  );
};

const useTypewriter = (words, speed = 80, pause = 2200) => {
  const [display, setDisplay] = useState('');
  const [wordIdx, setWordIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [deleting, setDeleting] = useState(false);
  useEffect(() => {
    const current = words[wordIdx];
    const timeout = setTimeout(() => {
      if (!deleting) {
        setDisplay(current.slice(0, charIdx + 1));
        if (charIdx + 1 === current.length) setTimeout(() => setDeleting(true), pause);
        else setCharIdx((c) => c + 1);
      } else {
        setDisplay(current.slice(0, charIdx - 1));
        if (charIdx === 0) { setDeleting(false); setWordIdx((w) => (w + 1) % words.length); }
        else setCharIdx((c) => c - 1);
      }
    }, deleting ? speed / 2 : speed);
    return () => clearTimeout(timeout);
  }, [charIdx, deleting, wordIdx, words, speed, pause]);
  return display;
};

const Counter = ({ to, suffix = '' }) => {
  const [count, setCount] = useState(0);
  const ref = useRef();
  const inView = useInView(ref, { once: true });
  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const step = Math.ceil(to / 60);
    const timer = setInterval(() => {
      start += step;
      if (start >= to) { setCount(to); clearInterval(timer); }
      else setCount(start);
    }, 25);
    return () => clearInterval(timer);
  }, [inView, to]);
  return <span ref={ref}>{count}{suffix}</span>;
};

const GITHUB = 'https://github.com/rishabh392004';
const LINKEDIN = 'https://www.linkedin.com/in/rishabh-kumar-gupta-1b597931a';

const NAV_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skill', label: 'Skills' },
  { id: 'project', label: 'Projects' },
  { id: 'contact', label: 'Contact' },
];

const skills = [
  { name: 'HTML5',      icon: '🌐', level: 92, color: 'from-orange-400 to-red-500',    glow: 'rgba(249,115,22,0.4)',  cat: 'Frontend' },
  { name: 'CSS',        icon: '🎨', level: 88, color: 'from-blue-400 to-indigo-500',   glow: 'rgba(99,102,241,0.4)', cat: 'Frontend' },
  { name: 'JavaScript', icon: '⚡', level: 85, color: 'from-yellow-400 to-amber-500',  glow: 'rgba(250,204,21,0.4)', cat: 'Frontend' },
  { name: 'React',      icon: '⚛️', level: 90, color: 'from-cyan-400 to-sky-600',      glow: 'rgba(34,211,238,0.4)', cat: 'Frontend' },
  { name: 'Next.js',   icon: '▲',  level: 80, color: 'from-slate-300 to-white',       glow: 'rgba(255,255,255,0.3)', cat: 'Frontend' },
  { name: 'Vite',      icon: '🚀', level: 82, color: 'from-purple-400 to-violet-600', glow: 'rgba(167,139,250,0.4)', cat: 'Tooling' },
  { name: 'Python',    icon: '🐍', level: 78, color: 'from-green-400 to-emerald-600', glow: 'rgba(52,211,153,0.4)',  cat: 'Backend' },
  { name: 'C',         icon: '🔧', level: 75, color: 'from-gray-300 to-slate-400',    glow: 'rgba(148,163,184,0.4)', cat: 'Backend' },
];

const projects = [
  { title: 'Algorush 🏆', desc: 'Full-stack competitive coding platform with real-time code execution, problem sets & leaderboards.', img: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?q=80&w=800&auto=format&fit=crop', tags: ['Next.js', 'Clerk', 'Prisma', 'Judge0'], link: `${GITHUB}/algorush`, border: 'border-fuchsia-500/40', hoverBorder: 'group-hover:border-fuchsia-400/70', glow: 'rgba(217,70,239,0.45)', featured: true },
  { title: 'SticKYYFyy', desc: 'Sticky-note web app for managing quick notes and ideas on the fly.', img: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?q=80&w=800&auto=format&fit=crop', tags: ['JavaScript', 'HTML', 'CSS'], link: `${GITHUB}/SticKYYFyy`, border: 'border-yellow-500/30', hoverBorder: 'group-hover:border-yellow-400/60', glow: 'rgba(234,179,8,0.35)' },
  { title: 'Eco-Reclaim', desc: 'TypeScript sustainability platform for promoting eco-friendly recycling initiatives.', img: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?q=80&w=800&auto=format&fit=crop', tags: ['TypeScript', 'Next.js', 'Tailwind'], link: `${GITHUB}/Eco-Reclaim`, border: 'border-emerald-500/30', hoverBorder: 'group-hover:border-emerald-400/60', glow: 'rgba(52,211,153,0.35)' },
  { title: 'TodoList ⭐', desc: 'Clean to-do list app with persistent local storage built in pure JavaScript.', img: 'https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?q=80&w=800&auto=format&fit=crop', tags: ['JavaScript', 'LocalStorage', 'CSS'], link: `${GITHUB}/TodoList`, border: 'border-cyan-500/30', hoverBorder: 'group-hover:border-cyan-400/60', glow: 'rgba(34,211,238,0.35)' },
  { title: 'CollageMenuHub', desc: 'College cafeteria menu web app for students to browse daily meal options.', img: 'https://images.unsplash.com/photo-1567521464027-f127ff144326?q=80&w=800&auto=format&fit=crop', tags: ['HTML', 'CSS', 'JavaScript'], link: `${GITHUB}/CollageMenuHub`, border: 'border-orange-500/30', hoverBorder: 'group-hover:border-orange-400/60', glow: 'rgba(249,115,22,0.35)' },
  { title: 'Currency Converter 💱', desc: 'Real-time currency converter using live exchange rate APIs to convert between world currencies.', img: 'https://images.unsplash.com/photo-1580519542036-c47de6196ba5?q=80&w=800&auto=format&fit=crop', tags: ['JavaScript', 'Exchange Rate API', 'CSS'], link: `${GITHUB}/CurrencyConverterr`, border: 'border-green-500/30', hoverBorder: 'group-hover:border-green-400/60', glow: 'rgba(34,197,94,0.35)' },
];

const timeline = [
  { year: '2023', title: 'Started Coding Journey', desc: 'Began learning HTML, CSS and JavaScript — fell in love with building for the web.', icon: '🚀', color: 'text-cyan-400', bar: 'from-cyan-500 to-blue-500' },
  { year: '2026', title: 'Dived into React & Next.js', desc: 'Built multiple projects with React and Next.js. Explored the full-stack world.', icon: '⚛️', color: 'text-purple-400', bar: 'from-purple-500 to-fuchsia-500' },
  { year: '2025', title: 'Built Eco-Reclaim & Algorush', desc: 'Created two major platforms — a sustainability tracker and a competitive coding judge.', icon: '🏆', color: 'text-fuchsia-400', bar: 'from-fuchsia-500 to-pink-500' },
  { year: '2026', title: 'Growing & Building More', desc: 'Continuously learning, collaborating, and shipping futuristic digital experiences.', icon: '✨', color: 'text-yellow-400', bar: 'from-yellow-500 to-orange-500' },
];

const stats = [
  { icon: <Trophy className="w-6 h-6 text-yellow-400" />, value: 6, suffix: '+', label: 'Projects Built', glow: 'rgba(250,204,21,0.25)' },
  { icon: <Code className="w-6 h-6 text-cyan-400" />, value: 8, suffix: '+', label: 'Skills Mastered', glow: 'rgba(34,211,238,0.25)' },
  { icon: <Coffee className="w-6 h-6 text-amber-400" />, value: 500, suffix: '+', label: 'Hours Coding', glow: 'rgba(251,191,36,0.25)' },
  { icon: <Users className="w-6 h-6 text-purple-400" />, value: 1, suffix: 'K+', label: 'GitHub Views', glow: 'rgba(168,85,247,0.25)' },
];

/* ═══════════════════════════════════════ SECTION BADGE ══ */
const SectionBadge = ({ children, color = 'purple' }) => {
  const c = { purple: 'border-purple-500/30 bg-purple-500/10 text-purple-300', cyan: 'border-cyan-500/30 bg-cyan-500/10 text-cyan-300', fuchsia: 'border-fuchsia-500/30 bg-fuchsia-500/10 text-fuchsia-300', yellow: 'border-yellow-500/30 bg-yellow-500/10 text-yellow-300' };
  return <div className={`inline-flex items-center gap-2 py-1.5 px-4 rounded-full border text-xs font-semibold tracking-widest uppercase mb-6 ${c[color]}`}>{children}</div>;
};

/* ═══════════════════════════════════════ SKILL BAR ══ */
const SkillBar = ({ skill, index }) => {
  const [hov, setHov] = useState(false);
  return (
    <motion.div
      initial={{ opacity: 0, x: index % 2 === 0 ? -40 : 40 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.07, duration: 0.55 }}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      className="p-5 rounded-2xl bg-white/[0.03] border border-white/8 backdrop-blur-sm hover:border-white/20 transition-all duration-300 cursor-default"
      style={{ boxShadow: hov ? `0 0 35px ${skill.glow}` : 'none' }}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <motion.span animate={{ rotate: hov ? [0, -10, 10, 0] : 0 }} transition={{ duration: 0.5 }} className="text-2xl">{skill.icon}</motion.span>
          <div>
            <span className="font-semibold text-white text-sm">{skill.name}</span>
            <span className="ml-2 text-[10px] text-slate-500 uppercase tracking-widest">{skill.cat}</span>
          </div>
        </div>
        <span className={`text-sm font-black bg-gradient-to-r ${skill.color} bg-clip-text text-transparent`}>{skill.level}%</span>
      </div>
      <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
        <motion.div
          className={`h-full rounded-full bg-gradient-to-r ${skill.color}`}
          initial={{ width: 0 }}
          whileInView={{ width: `${skill.level}%` }}
          viewport={{ once: true }}
          transition={{ delay: index * 0.07 + 0.3, duration: 1.3, ease: 'easeOut' }}
          style={{ boxShadow: `0 0 14px ${skill.glow}` }}
        />
      </div>
    </motion.div>
  );
};

/* ═══════════════════════════════════════ PROJECT CARD (3D tilt) ══ */
const ProjectCard = ({ p, i }) => {
  const cardRef = useRef();
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [hov, setHov] = useState(false);

  const handleMouseMove = (e) => {
    const rect = cardRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 20;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -20;
    setTilt({ x, y });
  };

  return (
    <motion.a
      ref={cardRef}
      href={p.link} target="_blank" rel="noopener noreferrer"
      initial={{ opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: i * 0.1, duration: 0.55 }}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => { setHov(false); setTilt({ x: 0, y: 0 }); }}
      animate={{ rotateX: tilt.y, rotateY: tilt.x, scale: hov ? 1.02 : 1 }}
      style={{ transformStyle: 'preserve-3d', perspective: 1000 }}
      className={`group relative bg-white/[0.03] backdrop-blur-xl border ${p.border} rounded-3xl overflow-hidden transition-colors duration-300 block ${p.hoverBorder}`}
    >
      {/* Glow overlay */}
      <motion.div className="absolute inset-0 rounded-3xl pointer-events-none" animate={{ opacity: hov ? 1 : 0 }} style={{ boxShadow: `0 0 60px ${p.glow}, inset 0 0 30px ${p.glow}30` }} />
      
      {p.featured && (
        <div className="absolute top-4 left-4 z-10 px-3 py-1 rounded-full bg-fuchsia-500/20 border border-fuchsia-500/40 text-fuchsia-300 text-[10px] font-bold tracking-widest uppercase flex items-center gap-1">
          <Sparkles className="w-3 h-3" /> Featured
        </div>
      )}
      <div className="aspect-video overflow-hidden relative">
        <div className="absolute inset-0 bg-cover bg-center opacity-60 group-hover:scale-110 group-hover:opacity-80 transition-all duration-700" style={{ backgroundImage: `url(${p.img})` }} />
        <div className="absolute inset-0 bg-gradient-to-t from-[#020010] via-[#020010]/50 to-transparent" />
        <AnimatePresence>
          {hov && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 flex items-center justify-center">
              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 text-white text-sm font-semibold backdrop-blur-md">
                <Eye className="w-4 h-4" /> View on GitHub
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="p-5" style={{ transform: 'translateZ(20px)' }}>
        <h4 className="text-lg font-bold mb-2 text-white group-hover:text-purple-300 transition-colors">{p.title}</h4>
        <p className="text-slate-400 mb-4 leading-relaxed text-sm">{p.desc}</p>
        <div className="flex flex-wrap gap-2">
          {p.tags.map((t) => <span key={t} className="px-3 py-1 rounded-full text-xs font-bold bg-white/5 border border-white/10 text-slate-300">{t}</span>)}
        </div>
      </div>
    </motion.a>
  );
};

/* ═══════════════════════════════════════ CONTACT ══ */
const ContactSection = () => {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [sent, setSent] = useState(false);
  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
    setTimeout(() => setSent(false), 4000);
    setForm({ name: '', email: '', message: '' });
  };
  const inp = 'w-full bg-white/[0.04] border border-white/10 rounded-xl px-5 py-3.5 text-white placeholder-slate-600 focus:outline-none focus:border-purple-500/60 focus:bg-purple-500/5 transition-all duration-300 text-sm backdrop-blur-sm';

  return (
    <section id="contact" className="py-28 border-t border-white/5">
      <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }} className="max-w-5xl mx-auto">
        <div className="text-center mb-16">
          <SectionBadge color="purple"><Zap className="w-4 h-4" /> Get In Touch</SectionBadge>
          <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-4">
            Send a <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-fuchsia-400 to-cyan-400">Transmission</span>
          </h2>
          <p className="text-slate-400 max-w-xl mx-auto">Open for collaborations, projects, or just a chat about the cosmos of code.</p>
        </div>
        <div className="grid md:grid-cols-5 gap-10">
          <div className="md:col-span-2 flex flex-col gap-5">
            {[
              { icon: <Mail className="w-5 h-5 text-purple-400" />, label: 'Email', value: 'rishabh392004@gmail.com', glow: 'rgba(168,85,247,0.2)' },
              { icon: <MapPin className="w-5 h-5 text-cyan-400" />, label: 'Location', value: 'India 🇮🇳', glow: 'rgba(34,211,238,0.2)' },
              { icon: <Phone className="w-5 h-5 text-fuchsia-400" />, label: 'Response Time', value: 'Within 24 hours', glow: 'rgba(232,121,249,0.2)' },
            ].map((item) => (
              <motion.div key={item.label} whileHover={{ x: 8, scale: 1.02 }}
                className="flex items-center gap-4 p-5 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-sm hover:border-white/20 transition-all"
                style={{ boxShadow: `0 0 20px ${item.glow}` }}>
                <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 flex-shrink-0">{item.icon}</div>
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">{item.label}</p>
                  <p className="text-slate-200 font-medium text-sm">{item.value}</p>
                </div>
              </motion.div>
            ))}
            <div className="flex gap-3 mt-2">
              {[
                { icon: <Github className="w-5 h-5" />, href: GITHUB, label: 'GitHub', color: 'hover:border-slate-400/50 hover:text-white' },
                { icon: <Linkedin className="w-5 h-5" />, href: LINKEDIN, label: 'LinkedIn', color: 'hover:border-blue-400/50 hover:text-blue-400' },
                { icon: <Twitter className="w-5 h-5" />, href: '#', label: 'Twitter', color: 'hover:border-sky-400/50 hover:text-sky-400' },
              ].map((s) => (
                <motion.a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" whileHover={{ y: -5, scale: 1.1 }}
                  className={`flex-1 flex flex-col items-center gap-2 py-3 bg-white/[0.04] border border-white/10 rounded-2xl ${s.color} transition-all text-slate-300 text-xs font-medium`}>
                  {s.icon}{s.label}
                </motion.a>
              ))}
            </div>
          </div>
          <motion.form onSubmit={handleSubmit} className="md:col-span-3 p-8 rounded-3xl bg-white/[0.03] border border-white/10 backdrop-blur-md flex flex-col gap-5"
            style={{ boxShadow: '0 0 80px rgba(168,85,247,0.08), inset 0 1px 0 rgba(255,255,255,0.05)' }}>
            <div className="grid sm:grid-cols-2 gap-5">
              <div><label className="text-xs text-slate-400 uppercase tracking-widest font-semibold mb-2 block">Name</label><input className={inp} placeholder="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
              <div><label className="text-xs text-slate-400 uppercase tracking-widest font-semibold mb-2 block">Email</label><input type="email" className={inp} placeholder="your@email.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></div>
            </div>
            <div><label className="text-xs text-slate-400 uppercase tracking-widest font-semibold mb-2 block">Message</label><textarea rows={5} className={`${inp} resize-none`} placeholder="Tell me about your project or idea 👋" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required /></div>
            <AnimatePresence mode="wait">
              {sent
                ? <motion.div key="ok" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="flex items-center justify-center gap-3 py-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-semibold">✅ Transmission sent! I'll respond within 24 hours.</motion.div>
                : <motion.button key="btn" type="submit" whileHover={{ scale: 1.02, boxShadow: '0 0 40px rgba(168,85,247,0.7)' }} whileTap={{ scale: 0.97 }} className="flex items-center justify-center gap-3 py-4 rounded-xl font-bold text-white bg-gradient-to-r from-purple-600 via-fuchsia-600 to-blue-600 hover:from-purple-500 hover:via-fuchsia-500 hover:to-blue-500 shadow-[0_0_30px_rgba(168,85,247,0.5)] transition-all duration-300"><Send className="w-5 h-5" /> Send Transmission</motion.button>
              }
            </AnimatePresence>
          </motion.form>
        </div>
      </motion.div>
    </section>
  );
};

/* ═══════════════════════════════════════ INTERACTIVE NAVBAR ══ */
const Navbar = ({ activeSection }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className={`fixed w-full top-0 z-50 transition-all duration-500 ${scrolled ? 'bg-[#020010]/80 backdrop-blur-2xl border-b border-white/10 shadow-[0_8px_30px_rgba(0,0,0,0.6)]' : 'bg-transparent border-b border-transparent'}`}
      >
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <motion.a href="#home" whileHover={{ scale: 1.05 }} className="text-lg font-extrabold flex items-center gap-2 group">
            <motion.div animate={{ rotate: [0, 360] }} transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}>
              <Globe className="text-purple-400 w-5 h-5" />
            </motion.div>
            <span className="bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent tracking-tight">PortfolioDev</span>
          </motion.a>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1 relative">
            {/* Sliding pill indicator */}
            <div className="relative flex items-center gap-1">
              {NAV_LINKS.map((l) => {
                const isActive = activeSection === l.id;
                return (
                  <a key={l.id} href={`#${l.id}`} className="relative px-4 py-2 text-sm font-medium transition-colors duration-200 rounded-lg group">
                    {isActive && (
                      <motion.div layoutId="nav-pill" className="absolute inset-0 rounded-lg bg-white/8 border border-white/15" transition={{ type: 'spring', stiffness: 400, damping: 35 }} />
                    )}
                    <span className={`relative z-10 transition-colors duration-200 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'}`}>{l.label}</span>
                    {/* Dot indicator */}
                    {isActive && (
                      <motion.div layoutId="nav-dot" className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-purple-400" transition={{ type: 'spring', stiffness: 400, damping: 35 }} />
                    )}
                  </a>
                );
              })}
            </div>

            <div className="flex items-center gap-2 ml-3">
              <motion.a href={GITHUB} target="_blank" rel="noopener noreferrer" whileHover={{ scale: 1.05, backgroundColor: 'rgba(255,255,255,0.08)' }}
                className="flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-full border border-white/10 bg-white/[0.04] text-slate-200 transition-all">
                <Github className="w-4 h-4" /> GitHub
              </motion.a>
              <motion.a href="#contact" whileHover={{ scale: 1.05, boxShadow: '0 0 25px rgba(168,85,247,0.7)' }}
                className="px-5 py-2 text-sm font-bold rounded-full bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-[0_0_15px_rgba(168,85,247,0.4)] transition-all">
                Hire Me
              </motion.a>
            </div>
          </nav>

          {/* Mobile Toggle */}
          <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
            className="md:hidden p-2.5 rounded-xl bg-white/5 border border-white/10 text-slate-300 hover:text-white hover:bg-white/10 transition-all"
            onClick={() => setMenuOpen((o) => !o)}>
            <AnimatePresence mode="wait">
              {menuOpen
                ? <motion.div key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}><X className="w-5 h-5" /></motion.div>
                : <motion.div key="m" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.2 }}><Menu className="w-5 h-5" /></motion.div>
              }
            </AnimatePresence>
          </motion.button>
        </div>
      </motion.header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40" onClick={() => setMenuOpen(false)} />
            <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', stiffness: 350, damping: 35 }}
              className="fixed top-0 right-0 h-full w-72 bg-[#0a0520]/95 backdrop-blur-2xl border-l border-white/10 z-50 flex flex-col p-8">
              <div className="flex items-center justify-between mb-10">
                <span className="bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent font-extrabold text-lg">Menu</span>
                <button onClick={() => setMenuOpen(false)} className="p-2 rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:bg-white/10 transition-all"><X className="w-4 h-4" /></button>
              </div>
              <nav className="flex flex-col gap-2">
                {NAV_LINKS.map((l, i) => (
                  <motion.a key={l.id} href={`#${l.id}`} onClick={() => setMenuOpen(false)}
                    initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.07 }}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${activeSection === l.id ? 'bg-purple-500/15 border border-purple-500/30 text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}>
                    <ChevronRight className={`w-4 h-4 transition-transform ${activeSection === l.id ? 'text-purple-400' : ''}`} />
                    {l.label}
                    {activeSection === l.id && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-purple-400" />}
                  </motion.a>
                ))}
              </nav>
              <div className="mt-auto flex flex-col gap-3">
                <a href={GITHUB} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 py-3 rounded-xl border border-white/10 bg-white/[0.04] text-slate-200 text-sm font-semibold hover:bg-white/[0.08] transition-all"><Github className="w-4 h-4" /> GitHub</a>
                <a href="#contact" onClick={() => setMenuOpen(false)} className="py-3 rounded-xl text-center bg-gradient-to-r from-purple-600 to-blue-600 text-white text-sm font-bold shadow-[0_0_15px_rgba(168,85,247,0.4)]">Hire Me ✨</a>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

/* ═══════════════════════════════════════ MAIN APP ══ */
function App() {
  const [activeSection, setActiveSection] = useState('home');
  const [mouseX, setMouseX] = useState(0);
  const [mouseY, setMouseY] = useState(0);
  const typed = useTypewriter(['Full-Stack Developer', 'React Enthusiast', 'Problem Solver', 'Creative Coder', 'Open Source Builder'], 85, 2000);
  const { scrollYProgress } = useScroll();
  const barWidth = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);

  /* Track mouse for background parallax */
  useEffect(() => {
    const move = (e) => { setMouseX(e.clientX); setMouseY(e.clientY); };
    window.addEventListener('mousemove', move);
    return () => window.removeEventListener('mousemove', move);
  }, []);

  /* Active section tracker via IntersectionObserver */
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => { if (e.isIntersecting) setActiveSection(e.target.id); });
      },
      { threshold: 0.35 }
    );
    NAV_LINKS.forEach((l) => { const el = document.getElementById(l.id); if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, []);

  return (
    <div className="min-h-screen text-slate-200 font-sans">
      <CursorGlow />
      <CosmicBackground mouseX={mouseX} mouseY={mouseY} />

      {/* Scroll progress bar */}
      <motion.div className="fixed top-0 left-0 h-[2px] bg-gradient-to-r from-purple-500 via-fuchsia-500 to-cyan-500 z-[60]" style={{ width: barWidth }} />

      <Navbar activeSection={activeSection} />

      <main className="pt-16 px-6 max-w-6xl mx-auto">

        {/* ══ HOME ══ */}
        <section id="home" className="min-h-[95vh] flex flex-col items-center justify-center text-center py-20">
          <motion.div initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: 'easeOut' }} className="w-full">
            <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.3, duration: 0.5 }}
              className="inline-flex items-center gap-2 py-1.5 px-4 rounded-full border border-cyan-500/30 bg-cyan-500/10 text-cyan-300 text-xs font-semibold tracking-widest uppercase mb-8">
              <Terminal className="w-3.5 h-3.5" /> &lt; hello_world /&gt;
            </motion.div>

            <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.7 }}
              className="text-6xl md:text-8xl font-black tracking-tight mb-4 leading-none">
              <span className="text-white">Hi, I'm </span><br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-fuchsia-400 to-cyan-400" style={{ filter: 'drop-shadow(0 0 40px rgba(168,85,247,0.5))' }}>
                Rishabh
              </span>
            </motion.h1>

            <div className="h-10 flex items-center justify-center mb-8">
              <span className="text-xl md:text-2xl text-slate-300 font-light">
                {typed}
                <motion.span animate={{ opacity: [1, 0] }} transition={{ duration: 0.6, repeat: Infinity }} className="inline-block ml-1 w-0.5 h-6 bg-purple-400 align-middle" />
              </span>
            </div>

            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}
              className="text-lg text-slate-400 max-w-2xl mx-auto mb-12 leading-relaxed">
              A cosmic developer crafting <span className="text-cyan-400 font-semibold">stellar web experiences</span> with React, Next.js and a deep love for futuristic UI.
            </motion.p>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="flex flex-wrap items-center justify-center gap-4 mb-20">
              <motion.a href="#project" whileHover={{ scale: 1.06, boxShadow: '0 0 50px rgba(168,85,247,0.8)' }} whileTap={{ scale: 0.97 }}
                className="flex items-center gap-3 px-8 py-4 rounded-full font-bold text-white bg-gradient-to-r from-purple-600 to-blue-600 shadow-[0_0_35px_rgba(168,85,247,0.5)] transition-all">
                Explore Projects <Rocket className="w-5 h-5" />
              </motion.a>
              <motion.a href="#contact" whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.97 }}
                className="flex items-center gap-2 px-8 py-4 rounded-full font-bold text-slate-200 border border-white/10 bg-white/[0.04] hover:bg-white/[0.08] backdrop-blur-sm transition-all">
                Contact Me <ChevronRight className="w-4 h-4" />
              </motion.a>
            </motion.div>

            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }} className="flex flex-wrap justify-center gap-5">
              {[{ icon: <Code className="w-4 h-4 text-cyan-400" />, label: '8+ Skills' }, { icon: <Layers className="w-4 h-4 text-purple-400" />, label: 'Full-Stack' }, { icon: <Zap className="w-4 h-4 text-yellow-400" />, label: 'Fast Learner' }, { icon: <BookOpen className="w-4 h-4 text-emerald-400" />, label: 'Open Source' }].map((p, i) => (
                <motion.div key={p.label} whileHover={{ y: -6, scale: 1.05 }} transition={{ type: 'spring', stiffness: 400 }}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/10 bg-white/[0.04] backdrop-blur-sm text-sm text-slate-300 font-medium hover:border-white/20 hover:text-white transition-all">
                  {p.icon} {p.label}
                </motion.div>
              ))}
            </motion.div>

            <motion.div animate={{ y: [0, 12, 0] }} transition={{ duration: 2.5, repeat: Infinity }} className="mt-16 flex flex-col items-center gap-2 text-slate-700">
              <span className="text-xs tracking-widest uppercase">Scroll</span>
              <div className="w-px h-12 bg-gradient-to-b from-purple-500/50 to-transparent" />
            </motion.div>
          </motion.div>
        </section>

        {/* ══ ABOUT ══ */}
        <section id="about" className="py-28 border-t border-white/5">
          <div className="grid md:grid-cols-2 gap-16 items-start">
            <motion.div initial={{ opacity: 0, x: -60 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }}>
              <SectionBadge color="fuchsia"><Sparkles className="w-4 h-4" /> About Me</SectionBadge>
              <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-6">
                Coding from the <span className="text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-400 to-purple-400">cosmos</span>
              </h2>
              <p className="text-slate-400 leading-relaxed mb-5">I'm <span className="text-white font-semibold">Rishabh</span>, a passionate web developer from India. I started my journey in 2023 and fell in love with building experiences that push boundaries.</p>
              <p className="text-slate-400 leading-relaxed mb-8">From crafting pixel-perfect UIs to architecting full-stack platforms like <span className="text-fuchsia-400 font-semibold">Algorush</span>, I thrive on challenges that blend creativity with engineering.</p>
              <div className="flex gap-4 flex-wrap">
                <motion.a href={GITHUB} target="_blank" rel="noopener noreferrer" whileHover={{ scale: 1.05 }}
                  className="flex items-center gap-2 px-6 py-3 rounded-full bg-white/[0.05] border border-white/10 text-slate-200 hover:bg-white/[0.10] hover:border-white/20 text-sm font-semibold transition-all">
                  <Github className="w-4 h-4" /> View GitHub
                </motion.a>
                <motion.a href="#contact" whileHover={{ scale: 1.05 }}
                  className="flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white text-sm font-semibold shadow-[0_0_20px_rgba(168,85,247,0.4)] hover:opacity-90 transition-all">
                  Let's Connect <ArrowRight className="w-4 h-4" />
                </motion.a>
              </div>
            </motion.div>

            {/* Timeline */}
            <motion.div initial={{ opacity: 0, x: 60 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }} className="relative">
              <div className="absolute left-6 top-0 bottom-0 w-px bg-gradient-to-b from-purple-500/60 via-cyan-500/30 to-transparent" />
              <div className="space-y-6">
                {timeline.map((item, i) => (
                  <motion.div key={i} initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.12 }} className="relative pl-16">
                    <motion.div whileHover={{ scale: 1.15, rotate: 10 }} className="absolute left-0 w-12 h-12 rounded-full bg-white/[0.05] border border-white/10 flex items-center justify-center text-xl cursor-default">
                      {item.icon}
                    </motion.div>
                    <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/8 hover:border-white/15 hover:bg-white/[0.05] transition-all">
                      <div className={`text-xs font-bold tracking-widest uppercase mb-1 ${item.color}`}>{item.year}</div>
                      <h4 className="text-white font-semibold mb-1">{item.title}</h4>
                      <p className="text-slate-400 text-sm leading-relaxed">{item.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* ══ STATS ══ */}
        <section className="py-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {stats.map((s, i) => (
              <motion.div key={s.label} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                whileHover={{ y: -8, scale: 1.04 }}
                className="p-6 rounded-2xl bg-white/[0.03] border border-white/10 text-center hover:border-white/20 transition-all cursor-default"
                style={{ boxShadow: `0 0 30px ${s.glow}` }}>
                <div className="flex justify-center mb-3">{s.icon}</div>
                <div className="text-3xl md:text-4xl font-black text-white mb-1"><Counter to={s.value} suffix={s.suffix} /></div>
                <div className="text-xs text-slate-500 uppercase tracking-widest font-semibold">{s.label}</div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ══ SKILLS ══ */}
        <section id="skill" className="py-24 border-t border-white/5">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
            <SectionBadge color="cyan"><Cpu className="w-4 h-4" /> Tech Stack</SectionBadge>
            <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-4">Technical <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">Skills</span></h2>
            <p className="text-slate-400 max-w-xl mx-auto">Languages, frameworks and tools mastered on my journey across the code cosmos.</p>
          </motion.div>
          <div className="grid md:grid-cols-2 gap-5 max-w-4xl mx-auto">
            {skills.map((skill, i) => <SkillBar key={skill.name} skill={skill} index={i} />)}
          </div>
        </section>

        {/* ══ PROJECTS ══ */}
        <section id="project" className="py-24 border-t border-white/5">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
            <SectionBadge color="yellow"><StarIcon className="w-4 h-4" /> Portfolio</SectionBadge>
            <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-4">Stellar <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-fuchsia-400">Projects</span></h2>
            <p className="text-slate-400 max-w-xl mx-auto">Standout missions from my journey through the digital cosmos — click to explore.</p>
          </motion.div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-7">
            {projects.map((p, i) => <ProjectCard key={p.title} p={p} i={i} />)}
          </div>
          <div className="text-center mt-12">
            <motion.a href={GITHUB} target="_blank" rel="noopener noreferrer" whileHover={{ scale: 1.05, boxShadow: '0 0 30px rgba(168,85,247,0.4)' }}
              className="inline-flex items-center gap-3 px-8 py-3.5 rounded-full border border-white/10 bg-white/[0.04] text-slate-200 hover:bg-white/[0.08] hover:border-purple-500/40 transition-all font-semibold">
              <Github className="w-5 h-5" /> View All Repositories on GitHub
            </motion.a>
          </div>
        </section>

        <ContactSection />
      </main>

      <footer className="py-10 mt-10 text-center border-t border-white/5 bg-black/30 backdrop-blur-md">
        <p className="text-slate-600 text-sm">© {new Date().getFullYear()} <span className="text-purple-400 font-semibold">Rishabh</span> · PortfolioDev · Built with ❤️ using React + Vite + Three.js</p>
        <p className="text-slate-700 text-xs mt-2">Drifting endlessly through the void of code ✨</p>
      </footer>
    </div>
  );
}

export default App;
