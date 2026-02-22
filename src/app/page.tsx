"use client";

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { gsap } from 'gsap';
import {
  Cpu, ArrowRight, ShieldCheck, Zap, Activity,
  Globe, Sparkles, LayoutDashboard, Rocket,
  Fingerprint, Network, Boxes, Command, ChevronRight
} from 'lucide-react';

export default function HomePage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({
        x: (e.clientX / window.innerWidth - 0.5) * 10,
        y: (e.clientY / window.innerHeight - 0.5) * 10
      });
    };
    window.addEventListener('mousemove', handleMouseMove);

    const ctx = gsap.context(() => {
      gsap.from(".reveal", {
        y: 40,
        opacity: 0,
        duration: 1,
        stagger: 0.1,
        ease: "power4.out",
        delay: 0.2
      });
    }, containerRef);

    return () => {
      ctx.revert();
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return (
    <div ref={containerRef} className="min-h-screen bg-[#030303] text-white selection:bg-primary/30 overflow-x-hidden font-sans">

      {/* BACKGROUND ARCHITECTURE */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[800px] bg-gradient-to-b from-primary/5 via-transparent to-transparent opacity-50" />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white/[0.03] via-transparent to-transparent" />
      </div>

      {/* TOP NAVIGATION — REFINED */}
      <nav className="fixed top-0 left-0 right-0 z-[100] border-b border-white/[0.05] bg-black/20 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2 group cursor-pointer">
              <div className="w-8 h-8 helix-gradient rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(0,242,255,0.3)]">
                <Cpu className="text-black w-4 h-4" />
              </div>
              <span className="text-lg font-black tracking-tighter uppercase italic">Helix</span>
            </div>

            <div className="hidden lg:flex items-center gap-6">
              {['Solutions', 'Infrastructure', 'Intelligence'].map((item) => (
                <Link key={item} href="#" className="text-[10px] uppercase tracking-[0.2em] font-bold text-slate-400 hover:text-white transition-colors">
                  {item}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Link href="/login" className="text-[10px] uppercase tracking-[0.2em] font-bold text-slate-400 hover:text-white px-4">
              Log In
            </Link>
            <Link href="/signup" className="bg-white text-black px-6 py-2.5 rounded-full font-bold text-[10px] uppercase tracking-widest hover:bg-primary transition-all">
              Initialize
            </Link>
          </div>
        </div>
      </nav>

      <main className="relative z-10">

        {/* HERO SECTION — MINIMAL & BOLD */}
        <section className="pt-52 pb-32 px-6 flex flex-col items-center text-center">
          <div className="reveal mb-6 px-4 py-1.5 border border-primary/20 bg-primary/5 rounded-full">
            <span className="text-[9px] font-black uppercase tracking-[0.4em] text-primary">System Protocol v4.0.2</span>
          </div>

          <h1 className="reveal text-5xl md:text-7xl lg:text-9xl font-black tracking-tight leading-[0.95] mb-8">
            THE INTELLIGENCE <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-b from-white to-white/40 italic">STANDARD.</span>
          </h1>

          <p className="reveal text-slate-400 text-lg md:text-xl max-w-2xl font-light leading-relaxed mb-12">
            Engineered for high-concurrency inventory and neural-secured enterprise logistics.
            Experience the next evolution of operational management.
          </p>

          <div className="reveal flex flex-col sm:flex-row gap-4">
            <Link href="/signup" className="px-10 py-4 bg-primary text-black rounded-xl font-bold uppercase tracking-widest text-[11px] flex items-center gap-3 hover:shadow-[0_0_30px_rgba(0,242,255,0.4)] transition-all group">
              Get Started <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <button className="px-10 py-4 glass-strong border border-white/10 rounded-xl font-bold uppercase tracking-widest text-[11px] text-white hover:bg-white/5 transition-all">
              View Documentation
            </button>
          </div>
        </section>

        {/* BENTO GRID — THE PROFESSIONAL STANDARD */}
        <section className="max-w-7xl mx-auto px-6 py-24">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 auto-rows-[280px]">

            {/* Feature 1: The Foundation */}
            <div className="reveal md:col-span-8 glass-strong border border-white/5 rounded-[2rem] p-10 flex flex-col justify-between group overflow-hidden relative">
              <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-[100px] -mr-32 -mt-32" />
              <ShieldCheck className="text-primary w-10 h-10" />
              <div className="max-w-md">
                <h3 className="text-2xl font-black italic mb-3 uppercase tracking-tighter">Biometric Sovereignty</h3>
                <p className="text-slate-400 text-sm font-light leading-relaxed">
                  Multi-level neural patterns for enterprise security clearance. Role authorization is handled at the edge with zero-latency verification.
                </p>
              </div>
            </div>

            {/* Feature 2: High Performance */}
            <div className="reveal md:col-span-4 bg-primary p-10 rounded-[2rem] flex flex-col justify-between group">
              <Zap className="text-black w-10 h-10" />
              <div>
                <h3 className="text-2xl font-black italic mb-2 text-black leading-none">50MS</h3>
                <p className="text-black/60 text-[10px] font-bold uppercase tracking-widest">Global Response Time</p>
              </div>
            </div>

            {/* Feature 3: Interface */}
            <div className="reveal md:col-span-4 glass-strong border border-white/5 rounded-[2rem] p-10 flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-6">
                <LayoutDashboard className="text-white w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold italic uppercase tracking-tighter mb-2">Obsidian UI</h3>
              <p className="text-slate-500 text-xs">High-performance dark mode engineering.</p>
            </div>

            {/* Feature 4: Scalability */}
            <div className="reveal md:col-span-8 helix-card-glow rounded-[2rem] p-10 flex items-center justify-between group">
              <div className="max-w-xs">
                <h3 className="text-2xl font-black italic mb-3 uppercase tracking-tighter">Global Matrix</h3>
                <p className="text-slate-400 text-sm font-light">Scale your inventory operations across 40+ global regions with automated synaptic linking.</p>
              </div>
              <div className="hidden sm:block w-32 h-32 bg-primary/10 rounded-full border border-primary/20 animate-pulse flex items-center justify-center">
                <Globe className="text-primary" />
              </div>
            </div>

          </div>
        </section>

        {/* TRUST SECTION */}
        <section className="py-32 border-t border-white/5">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex flex-col md:flex-row items-center justify-between gap-12">
              <div className="text-center md:text-left">
                <h2 className="text-4xl font-black italic tracking-tighter mb-4">ENGINEERED FOR EXCELLENCE</h2>
                <p className="text-slate-500 text-sm tracking-[0.2em] uppercase font-bold">Trusted by industry leaders in secure logistics</p>
              </div>
              <div className="flex flex-wrap justify-center gap-12 opacity-30 grayscale hover:grayscale-0 transition-all">
                {/* Placeholder for Logos */}
                <div className="text-xl font-black italic tracking-tighter">PHANTOM</div>
                <div className="text-xl font-black italic tracking-tighter">AETHER</div>
                <div className="text-xl font-black italic tracking-tighter">NEBULA</div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER — THE PROFESSIONAL FINISH */}
      <footer className="bg-black border-t border-white/5 py-20 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-12">
          <div className="flex flex-col items-center md:items-start gap-4">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 helix-gradient rounded flex items-center justify-center">
                <Cpu size={12} className="text-black" />
              </div>
              <span className="font-black italic tracking-tighter">HELIX</span>
            </div>
            <p className="text-[10px] text-slate-600 font-bold uppercase tracking-[0.4em]">Setting the industrial standard</p>
          </div>

          <div className="flex gap-10">
            {['Privacy', 'Legal', 'Infrastructure', 'Console'].map(link => (
              <span key={link} className="text-[9px] font-bold uppercase tracking-widest text-slate-500 hover:text-white cursor-pointer transition-colors">
                {link}
              </span>
            ))}
          </div>

          <p className="text-[9px] text-slate-700 font-medium tracking-widest uppercase">
            © 2025 Helix Neural Systems
          </p>
        </div>
      </footer>
    </div>
  );
}