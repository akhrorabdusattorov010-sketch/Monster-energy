/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useSpring } from 'motion/react';
import { 
  ShoppingCart, 
  ChevronRight, 
  ArrowDown, 
  Star, 
  X, 
  Check, 
  Zap, 
  Globe, 
  Trophy,
  Instagram,
  Twitter,
  Youtube,
  Menu
} from 'lucide-react';

// --- Types & Constants ---

interface Product {
  id: string;
  name: string;
  flavor: string;
  color: string;
  caffeine: string;
  price: number;
  packPrice: number;
}

const PRODUCTS: Product[] = [
  { id: 'original', name: 'Monster Energy Original', flavor: 'The classic. Original blend.', color: '#00FF41', caffeine: '160mg', price: 3.49, packPrice: 44.99 },
  { id: 'ultra', name: 'Monster Ultra Zero', flavor: 'Zero sugar. Zero compromise.', color: '#E0E0E0', caffeine: '150mg', price: 3.49, packPrice: 44.99 },
  { id: 'pacific', name: 'Monster Juice Pacific Punch', flavor: 'Tropical punch with Monster kick.', color: '#FF6B35', caffeine: '160mg', price: 3.49, packPrice: 44.99 },
  { id: 'rehab', name: 'Monster Rehab Tea', flavor: 'Recover and re-energize.', color: '#D4A017', caffeine: '160mg', price: 3.49, packPrice: 44.99 },
  { id: 'hydro', name: 'Monster Hydro', flavor: 'Still water energy. No carbonation.', color: '#00BFFF', caffeine: '100mg', price: 3.49, packPrice: 44.99 },
  { id: 'java', name: 'Java Monster', flavor: 'Premium coffee + Monster energy.', color: '#3E1F00', caffeine: '188mg', price: 3.49, packPrice: 44.99 },
];

const QUIZ_LOGIC: Record<string, string> = {
  'Energy Boost-Full Flavor-Morning Kickstart': 'original',
  'Energy Boost-Zero Sugar-Morning Kickstart': 'ultra',
  'Athletic Performance-Zero Sugar-Pre-Workout': 'ultra',
  'Focus & Gaming-Full Flavor-Late Night': 'original',
  'Recovery-Fruity & Refreshing-All Day': 'pacific',
  'Energy Boost-Coffee Blend-Morning Kickstart': 'java',
  'Recovery-Fruity & Refreshing-Morning Kickstart': 'rehab',
  'Athletic Performance-Fruity & Refreshing-Pre-Workout': 'hydro',
};

// --- Components ---

const ClawLogo = ({ className = "", pulse = true }: { className?: string, pulse?: boolean }) => (
  <motion.div 
    className={`claw-marks ${className}`}
    animate={pulse ? { scale: [1, 1.02, 1] } : {}}
    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
  >
    <div className="claw-mark"></div>
    <div className="claw-mark"></div>
    <div className="claw-mark"></div>
  </motion.div>
);

const SectionHeading = ({ children, sub }: { children: React.ReactNode, sub?: string }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    className="text-center mb-16"
  >
    {sub && <span className="text-monster-green text-sm font-bold tracking-widest uppercase mb-2 block">{sub}</span>}
    <h2 className="text-5xl md:text-7xl font-black">{children}</h2>
  </motion.div>
);

const StatCounter = ({ value, label, icon: Icon }: { value: string, label: string, icon: any }) => {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const numericValue = parseInt(value.replace(/\D/g, ''));
  const suffix = value.replace(/[0-9]/g, '');

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        let start = 0;
        const duration = 2000;
        const increment = numericValue / (duration / 16);
        const timer = setInterval(() => {
          start += increment;
          if (start >= numericValue) {
            setCount(numericValue);
            clearInterval(timer);
          } else {
            setCount(Math.floor(start));
          }
        }, 16);
      }
    }, { threshold: 0.5 });

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [numericValue]);

  return (
    <div ref={ref} className="text-center p-8 border border-monster-green/10 bg-monster-bg-secondary rounded-xl">
      <Icon className="w-8 h-8 text-monster-green mx-auto mb-4" />
      <div className="text-5xl font-black text-monster-green mb-2">{count}{suffix}</div>
      <div className="text-sm text-gray-400 uppercase tracking-wider">{label}</div>
    </div>
  );
};

export default function App() {
  const [cartCount, setCartCount] = useState(0);
  const [isHeaderSticky, setIsHeaderSticky] = useState(false);
  const [showExitModal, setShowExitModal] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [quizStep, setQuizStep] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<string[]>([]);
  const [quizResult, setQuizResult] = useState<Product | null>(null);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });

  useEffect(() => {
    const handleScroll = () => setIsHeaderSticky(window.scrollY > 100);
    const handleMouseLeave = (e: MouseEvent) => {
      if (e.clientY <= 0 && !sessionStorage.getItem('exit-modal-shown')) {
        setShowExitModal(true);
        sessionStorage.setItem('exit-modal-shown', 'true');
      }
    };

    window.addEventListener('scroll', handleScroll);
    document.addEventListener('mouseleave', handleMouseLeave);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  const addToCart = (e: React.MouseEvent<HTMLButtonElement>) => {
    const btn = e.currentTarget;
    const originalText = btn.innerHTML;
    btn.innerHTML = '<span class="flex items-center gap-2"><svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 6L9 17l-5-5"/></svg> ADDED!</span>';
    btn.classList.add('bg-white', 'text-black');
    setCartCount(prev => prev + 1);
    setTimeout(() => {
      btn.innerHTML = originalText;
      btn.classList.remove('bg-white', 'text-black');
    }, 1500);
  };

  const handleQuizAnswer = (answer: string) => {
    const newAnswers = [...quizAnswers, answer];
    setQuizAnswers(newAnswers);
    if (quizStep < 2) {
      setQuizStep(prev => prev + 1);
    } else {
      const key = newAnswers.join('-');
      const resultId = QUIZ_LOGIC[key] || 'original';
      setQuizResult(PRODUCTS.find(p => p.id === resultId) || PRODUCTS[0]);
      setQuizStep(3);
    }
  };

  const resetQuiz = () => {
    setQuizStep(0);
    setQuizAnswers([]);
    setQuizResult(null);
  };

  return (
    <div className="relative min-h-screen">
      {/* Urgency Banner */}
      {!bannerDismissed && (
        <div className="bg-monster-green text-black py-2 px-4 text-center text-sm font-bold relative z-50">
          <p>🔥 FREE SHIPPING on orders over $35 — Limited time offer! Use code: <span className="underline">BEAST</span></p>
          <button onClick={() => setBannerDismissed(true)} className="absolute right-4 top-1/2 -translate-y-1/2"><X size={16} /></button>
        </div>
      )}

      {/* Progress Bar */}
      <motion.div className="fixed top-0 left-0 right-0 h-1 bg-monster-green z-[100] origin-left" style={{ scaleX }} />

      {/* Sticky Header */}
      <header className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${isHeaderSticky ? 'bg-monster-black/95 backdrop-blur-md border-b border-monster-green/20 py-3' : 'bg-transparent py-6'}`}>
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <ClawLogo className="scale-50" pulse={false} />
            <span className="font-display text-2xl font-black tracking-tighter">MONSTER ENERGY</span>
          </div>
          
          <nav className="hidden lg:flex items-center gap-8 text-sm font-bold uppercase tracking-widest">
            {['Products', 'Story', 'Quiz', 'Subscribe'].map(item => (
              <a key={item} href={`#${item.toLowerCase()}`} className="hover:text-monster-green transition-colors relative group">
                {item}
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-monster-green transition-all duration-300 group-hover:w-full"></span>
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            <button className="btn-primary py-2 px-6 text-sm hidden sm:flex">SHOP NOW</button>
            <button onClick={() => setIsMobileMenuOpen(true)} className="lg:hidden text-white"><Menu /></button>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            className="fixed inset-0 bg-monster-black z-[110] flex flex-col p-10"
          >
            <button onClick={() => setIsMobileMenuOpen(false)} className="self-end mb-10"><X size={32} /></button>
            <nav className="flex flex-col gap-8 text-4xl font-black uppercase">
              {['Products', 'Story', 'Quiz', 'Subscribe'].map(item => (
                <a key={item} href={`#${item.toLowerCase()}`} onClick={() => setIsMobileMenuOpen(false)} className="hover:text-monster-green">{item}</a>
              ))}
            </nav>
            <button className="btn-primary mt-auto w-full py-6 text-xl">SHOP NOW</button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center pt-20 overflow-hidden">
        <div className="scanline absolute inset-0 z-0"></div>
        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center relative z-10">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <span className="text-monster-green font-bold text-sm tracking-[0.3em] uppercase mb-4 block">UNLEASH THE BEAST</span>
            <h1 className="text-7xl md:text-9xl font-black leading-[0.85] mb-6">MONSTER<br />ENERGY</h1>
            <p className="text-2xl md:text-3xl text-monster-green font-display font-bold uppercase mb-8 glow-text">FUEL YOUR GRIND. DOMINATE THE DAY.</p>
            <p className="text-gray-400 text-lg max-w-lg mb-10 leading-relaxed">
              Monster Energy isn't just a drink — it's a lifestyle. Engineered for athletes, gamers, creators, and anyone who refuses to settle.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <button className="btn-primary group">SHOP NOW <ChevronRight className="group-hover:translate-x-1 transition-transform" /></button>
              <button className="btn-outline group">EXPLORE PRODUCTS <ArrowDown className="group-hover:translate-y-1 transition-transform" /></button>
            </div>
          </motion.div>
          
          <motion.div 
            className="flex justify-center lg:justify-end"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
          >
            <ClawLogo className="w-[300px] h-[360px] md:w-[400px] md:h-[480px]" />
          </motion.div>
        </div>

        {/* Trust Bar */}
        <div className="absolute bottom-10 left-0 right-0">
          <div className="max-w-7xl mx-auto px-6 flex flex-wrap justify-center gap-8 md:gap-16 text-sm font-bold uppercase tracking-widest text-gray-400">
            <div className="flex items-center gap-2"><Zap className="text-monster-green" size={18} /> 25+ Flavors</div>
            <div className="flex items-center gap-2"><Globe className="text-monster-green" size={18} /> 140+ Countries</div>
            <div className="flex items-center gap-2"><Trophy className="text-monster-green" size={18} /> #1 Energy Brand</div>
          </div>
        </div>
      </section>

      {/* Product Showcase */}
      <section id="products" className="py-24 bg-monster-bg-secondary">
        <SectionHeading sub="OUR LINEUP">CHOOSE YOUR ENERGY</SectionHeading>
        
        <div className="max-w-7xl mx-auto px-6 overflow-x-auto pb-10 scrollbar-hide">
          <div className="flex gap-6 min-w-max md:min-w-0 md:grid md:grid-cols-3">
            {PRODUCTS.map((product, idx) => (
              <motion.div 
                key={product.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="w-[300px] md:w-auto bg-monster-bg-card border border-monster-green/10 rounded-2xl overflow-hidden group hover:border-monster-green/60 transition-all duration-500 hover:-translate-y-2"
              >
                <div className="h-2" style={{ backgroundColor: product.color }}></div>
                <div className="p-8 flex flex-col items-center text-center">
                  <div className="w-32 h-64 bg-monster-black rounded-lg mb-6 relative flex items-center justify-center overflow-hidden border border-white/5">
                    <div className="absolute inset-0 opacity-20" style={{ backgroundColor: product.color }}></div>
                    <span className="font-display font-black text-4xl -rotate-90 whitespace-nowrap opacity-40">MONSTER</span>
                  </div>
                  <h3 className="text-2xl font-black mb-2">{product.name}</h3>
                  <p className="text-gray-400 text-sm mb-4">{product.flavor}</p>
                  <div className="bg-monster-green/10 text-monster-green text-xs font-bold px-3 py-1 rounded-full mb-6">{product.caffeine} Caffeine</div>
                  <div className="text-3xl font-black mb-6">${product.price} <span className="text-sm text-gray-500 font-normal">/ can</span></div>
                  <button onClick={addToCart} className="btn-primary w-full py-3">ADD TO CART</button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
        <div className="text-center mt-10">
          <a href="#" className="text-monster-green font-bold uppercase tracking-widest hover:underline flex items-center justify-center gap-2">
            VIEW ALL FLAVORS <ChevronRight size={18} />
          </a>
        </div>
      </section>

      {/* Social Proof Ticker */}
      <div className="bg-monster-black border-y border-monster-green/20 py-4 overflow-hidden whitespace-nowrap relative">
        <div className="flex animate-ticker">
          {[1, 2].map(i => (
            <div key={i} className="flex gap-12 px-6 items-center">
              <span className="text-monster-green font-bold">⚡ JAKE FROM DENVER JUST ORDERED A 24-PACK</span>
              <span className="text-white opacity-20">|</span>
              <span className="text-monster-green font-bold">🔥 MONSTER ULTRA ZERO IS TRENDING TODAY</span>
              <span className="text-white opacity-20">|</span>
              <span className="text-monster-green font-bold">🏆 500,000+ HAPPY CUSTOMERS</span>
              <span className="text-white opacity-20">|</span>
              <span className="text-monster-green font-bold">⚡ MARIA FROM NYC JUST SUBSCRIBED</span>
              <span className="text-white opacity-20">|</span>
              <span className="text-monster-green font-bold">🎮 #1 DRINK FOR ESPORTS PROFESSIONALS</span>
              <span className="text-white opacity-20">|</span>
            </div>
          ))}
        </div>
      </div>

      {/* Stats & Testimonials */}
      <section className="py-24 bg-monster-black border-t-4 border-monster-green">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-24">
            <StatCounter value="8B+" label="Cans sold annually" icon={Zap} />
            <StatCounter value="140+" label="Countries worldwide" icon={Globe} />
            <StatCounter value="500+" label="Athletes sponsored" icon={Trophy} />
            <StatCounter value="25+" label="Unique flavors" icon={Star} />
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { name: "Jake R.", role: "Pro Esports Player", quote: "Monster keeps me locked in during 12-hour gaming sessions. Nothing else comes close." },
              { name: "Maria C.", role: "CrossFit Athlete", quote: "I grab a Monster before every training session. The energy is real and it lasts." },
              { name: "Devon T.", role: "Verified Buyer", quote: "Pacific Punch is unreal. Best tasting energy drink on the market, period." }
            ].map((t, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                className="bg-monster-bg-card p-8 rounded-2xl border-l-4 border-monster-green"
              >
                <div className="flex gap-1 mb-4">
                  {[1, 2, 3, 4, 5].map(s => <Star key={s} size={16} className="fill-monster-green text-monster-green" />)}
                </div>
                <p className="text-lg italic mb-6">"{t.quote}"</p>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-monster-green flex items-center justify-center text-black font-bold">{t.name[0]}</div>
                  <div>
                    <div className="font-bold">{t.name}</div>
                    <div className="text-xs text-gray-500 uppercase tracking-widest">{t.role}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Brand Story */}
      <section id="story" className="py-24 bg-monster-bg-secondary">
        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <span className="text-monster-green font-bold text-sm tracking-widest uppercase mb-4 block">THE MONSTER STORY</span>
            <h2 className="text-5xl md:text-6xl font-black mb-8">WE DON'T PLAY BY THE RULES</h2>
            <div className="space-y-6 text-gray-400 text-lg leading-relaxed">
              <p>Monster Energy was born in 2002 with a single mission: fuel the people who refuse to slow down. Not suits. Not spectators. Doers.</p>
              <p>We sponsor over 500 athletes, artists, and gamers across motorsports, action sports, esports, and music — because we live in those worlds, we don't just sponsor them.</p>
              <p>Every can is engineered with our Monster Energy Blend: caffeine, B vitamins, taurine, ginseng, and L-carnitine. Science meets savage.</p>
            </div>
            <button className="btn-outline mt-10">OUR STORY <ChevronRight /></button>
          </div>
          
          <div className="grid grid-cols-2 gap-4 h-[500px]">
            {[
              { bg: '#1A1A2E', label: 'ESPORTS & GAMING' },
              { bg: '#1A0A00', label: 'MOTORSPORTS' },
              { bg: '#001A0A', label: 'ACTION SPORTS' },
              { bg: '#1A001A', label: 'MUSIC & CULTURE' }
            ].map((tile, idx) => (
              <div key={idx} className="relative overflow-hidden rounded-xl group cursor-pointer" style={{ backgroundColor: tile.bg }}>
                <div className="absolute inset-0 bg-black/40 group-hover:bg-black/10 transition-colors duration-500"></div>
                <div className="absolute inset-0 flex items-center justify-center p-4 text-center">
                  <span className="font-display font-black text-xl md:text-2xl group-hover:scale-110 transition-transform duration-500">{tile.label}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Subscribe & Bundle */}
      <section id="subscribe" className="py-24 bg-monster-black border-y border-monster-green">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <div className="inline-block bg-monster-green text-black text-xs font-black px-4 py-1 rounded-full mb-6">BEST VALUE</div>
          <h2 className="text-6xl md:text-8xl font-black mb-4">NEVER RUN OUT.</h2>
          <p className="text-2xl text-monster-green font-display font-bold uppercase mb-16">Subscribe and save 20% on every delivery.</p>

          <div className="grid md:grid-cols-3 gap-8 items-end">
            {[
              { title: 'Starter', qty: '12-pack', price: '$33.50', old: '$41.88' },
              { title: 'Most Popular', qty: '24-pack', price: '$67.00', old: '$83.76', highlight: true },
              { title: 'Beast Mode', qty: '48-pack', price: '$134.00', old: '$167.52' }
            ].map((bundle, idx) => (
              <div key={idx} className={`bg-monster-bg-card p-10 rounded-2xl border ${bundle.highlight ? 'border-monster-green scale-105 z-10' : 'border-white/5'} flex flex-col`}>
                {bundle.highlight && <div className="text-monster-green text-xs font-bold mb-4">MOST POPULAR</div>}
                <h3 className="text-2xl font-black mb-2">{bundle.title}</h3>
                <div className="text-4xl font-black mb-2">{bundle.qty}</div>
                <div className="text-gray-500 text-sm mb-6 uppercase tracking-widest">Monthly Delivery</div>
                <div className="mt-auto">
                  <div className="text-gray-500 line-through mb-1">{bundle.old}</div>
                  <div className="text-5xl font-black text-monster-green mb-8">{bundle.price}</div>
                  <button className="btn-primary w-full">SUBSCRIBE</button>
                  <div className="text-monster-green text-xs font-bold mt-4">SAVE 20%</div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-12 flex flex-wrap justify-center gap-8 text-xs text-gray-500 font-bold uppercase tracking-widest">
            <span>✓ Cancel anytime</span>
            <span>✓ Free shipping</span>
            <span>✓ Skip or pause easily</span>
          </div>
          
          <div className="mt-12 flex justify-center gap-6 opacity-30 grayscale">
            {['VISA', 'MASTERCARD', 'PAYPAL', 'APPLE PAY'].map(p => (
              <div key={p} className="border border-white px-3 py-1 text-[10px] font-black">{p}</div>
            ))}
          </div>
        </div>
      </section>

      {/* Flavor Finder Quiz */}
      <section id="quiz" className="py-24 bg-monster-bg-secondary">
        <div className="max-w-3xl mx-auto px-6">
          <SectionHeading sub="FLAVOR FINDER">FIND YOUR MONSTER</SectionHeading>
          <p className="text-center text-gray-400 mb-12 -mt-12">Answer 3 questions. We'll match you to your perfect can.</p>

          <div className="bg-monster-bg-card rounded-3xl p-8 md:p-12 border border-monster-green/10 relative overflow-hidden">
            <div className="absolute top-0 left-0 h-1 bg-monster-green transition-all duration-500" style={{ width: `${(quizStep + 1) * 25}%` }}></div>
            
            <AnimatePresence mode="wait">
              {quizStep === 0 && (
                <motion.div key="s1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                  <h3 className="text-3xl font-black mb-8">1. What's your main goal?</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {['Energy Boost', 'Athletic Performance', 'Focus & Gaming', 'Recovery'].map(opt => (
                      <button key={opt} onClick={() => handleQuizAnswer(opt)} className="p-6 border border-white/10 rounded-xl hover:border-monster-green hover:bg-monster-green/5 transition-all text-left font-bold">{opt}</button>
                    ))}
                  </div>
                </motion.div>
              )}

              {quizStep === 1 && (
                <motion.div key="s2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                  <h3 className="text-3xl font-black mb-8">2. What's your preference?</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {['Full Flavor', 'Zero Sugar', 'Fruity & Refreshing', 'Coffee Blend'].map(opt => (
                      <button key={opt} onClick={() => handleQuizAnswer(opt)} className="p-6 border border-white/10 rounded-xl hover:border-monster-green hover:bg-monster-green/5 transition-all text-left font-bold">{opt}</button>
                    ))}
                  </div>
                </motion.div>
              )}

              {quizStep === 2 && (
                <motion.div key="s3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                  <h3 className="text-3xl font-black mb-8">3. When do you drink it?</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {['Morning Kickstart', 'Pre-Workout', 'Late Night', 'All Day'].map(opt => (
                      <button key={opt} onClick={() => handleQuizAnswer(opt)} className="p-6 border border-white/10 rounded-xl hover:border-monster-green hover:bg-monster-green/5 transition-all text-left font-bold">{opt}</button>
                    ))}
                  </div>
                </motion.div>
              )}

              {quizStep === 3 && quizResult && (
                <motion.div key="res" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
                  <div className="text-monster-green font-black text-sm tracking-widest mb-4">YOUR PERFECT MATCH</div>
                  <h3 className="text-4xl font-black mb-6">{quizResult.name}</h3>
                  <div className="w-24 h-48 bg-monster-black mx-auto mb-6 rounded-lg border border-white/10 flex items-center justify-center relative overflow-hidden">
                    <div className="absolute inset-0 opacity-20" style={{ backgroundColor: quizResult.color }}></div>
                    <span className="font-display font-black text-2xl -rotate-90 opacity-40">MONSTER</span>
                  </div>
                  <p className="text-gray-400 mb-8 max-w-md mx-auto">
                    Based on your need for {quizAnswers[0]} and preference for {quizAnswers[1]}, this is the ultimate fuel for your {quizAnswers[2]}.
                  </p>
                  <div className="flex flex-col gap-4">
                    <button onClick={addToCart} className="btn-primary">ADD TO CART</button>
                    <button onClick={resetQuiz} className="text-gray-500 hover:text-white font-bold uppercase tracking-widest text-sm">RETAKE QUIZ</button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-monster-black pt-24 pb-12 border-t-2 border-monster-green">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-20">
            <div>
              <div className="flex items-center gap-4 mb-6">
                <ClawLogo className="scale-50" pulse={false} />
                <span className="font-display text-2xl font-black tracking-tighter">MONSTER ENERGY</span>
              </div>
              <p className="text-monster-green font-black italic mb-8">Unleash The Beast®</p>
              <div className="flex gap-4">
                {[Instagram, Twitter, Youtube].map((Icon, i) => (
                  <a key={i} href="#" className="w-10 h-10 rounded-full border border-monster-green/20 flex items-center justify-center text-monster-green hover:bg-monster-green hover:text-black transition-all">
                    <Icon size={20} />
                  </a>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-lg font-black mb-6">PRODUCTS</h4>
              <ul className="space-y-4 text-gray-500 font-bold text-sm uppercase tracking-widest">
                {['Original', 'Ultra', 'Juice', 'Rehab', 'Hydro', 'Java Monster'].map(item => (
                  <li key={item}><a href="#" className="hover:text-monster-green transition-colors">{item}</a></li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-lg font-black mb-6">COMPANY</h4>
              <ul className="space-y-4 text-gray-500 font-bold text-sm uppercase tracking-widest">
                {['Our Story', 'Athletes', 'Sustainability', 'Careers', 'Press'].map(item => (
                  <li key={item}><a href="#" className="hover:text-monster-green transition-colors">{item}</a></li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-lg font-black mb-6">SUPPORT</h4>
              <ul className="space-y-4 text-gray-500 font-bold text-sm uppercase tracking-widest">
                {['FAQ', 'Store Locator', 'Contact Us', 'Shipping & Returns', 'Subscribe'].map(item => (
                  <li key={item}><a href="#" className="hover:text-monster-green transition-colors">{item}</a></li>
                ))}
              </ul>
            </div>
          </div>

          <div className="pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="text-xs text-gray-600 font-bold uppercase tracking-widest">
              © 2025 Monster Energy Company. All Rights Reserved.
            </div>
            <div className="text-[10px] text-monster-red font-black uppercase max-w-md text-center md:text-right">
              WARNING: Not recommended for children, pregnant women, or people sensitive to caffeine.
            </div>
            <div className="flex gap-6 text-[10px] text-gray-600 font-bold uppercase tracking-widest">
              <a href="#">Privacy Policy</a>
              <a href="#">Terms of Use</a>
              <a href="#">Do Not Sell My Info</a>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating Cart */}
      <motion.button 
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        className="fixed bottom-8 right-8 w-16 h-16 bg-monster-green text-black rounded-full flex items-center justify-center glow z-50"
      >
        <ShoppingCart size={24} />
        {cartCount > 0 && (
          <motion.span 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            key={cartCount}
            className="absolute -top-1 -right-1 w-6 h-6 bg-white text-black text-[10px] font-black rounded-full flex items-center justify-center border-2 border-monster-green"
          >
            {cartCount}
          </motion.span>
        )}
      </motion.button>

      {/* Exit Intent Modal */}
      <AnimatePresence>
        {showExitModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 z-[200] flex items-center justify-center p-6 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-monster-bg-card max-w-lg w-full rounded-3xl p-10 border-2 border-monster-green relative"
            >
              <button onClick={() => setShowExitModal(false)} className="absolute top-4 right-4 text-gray-500 hover:text-white"><X /></button>
              <h2 className="text-4xl font-black mb-4">WAIT — DON'T LEAVE EMPTY-HANDED</h2>
              <p className="text-xl text-monster-green font-display font-bold uppercase mb-8">Get 15% off your first order. Code: MONSTER15</p>
              <div className="space-y-4">
                <input type="email" placeholder="Enter your email" className="w-full bg-monster-black border border-white/10 rounded-xl py-4 px-6 focus:border-monster-green outline-none transition-colors" />
                <button className="btn-primary w-full py-4">CLAIM OFFER</button>
                <button onClick={() => setShowExitModal(false)} className="w-full text-gray-500 hover:text-white text-xs font-bold uppercase tracking-widest">No thanks, I'll pay full price.</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
