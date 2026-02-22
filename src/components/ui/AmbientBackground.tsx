'use client';

import { useEffect, useRef, useState } from 'react';

export function AmbientBackground() {
    const containerRef = useRef<HTMLDivElement>(null);
    const [mousePos, setMousePos] = useState({ x: 50, y: 50 });

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            setMousePos({
                x: (e.clientX / window.innerWidth) * 100,
                y: (e.clientY / window.innerHeight) * 100
            });
        };

        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    return (
        <div 
            ref={containerRef}
            className="fixed inset-0 pointer-events-none z-0 overflow-hidden"
        >
            {/* Primary ambient glow */}
            <div 
                className="absolute w-[800px] h-[800px] rounded-full blur-[150px] opacity-40 transition-all duration-1000 ease-out"
                style={{
                    background: 'radial-gradient(circle, rgba(0, 242, 255, 0.15) 0%, transparent 70%)',
                    top: `${mousePos.y - 50}%`,
                    left: `${mousePos.x - 50}%`,
                    transform: 'translate(0, 0)'
                }}
            />
            
            {/* Secondary violet ambient */}
            <div 
                className="absolute w-[600px] h-[600px] rounded-full blur-[120px] opacity-30 transition-all duration-1000 ease-out"
                style={{
                    background: 'radial-gradient(circle, rgba(139, 92, 246, 0.12) 0%, transparent 70%)',
                    top: `${(100 - mousePos.y) - 40}%`,
                    left: `${(100 - mousePos.x) - 40}%`,
                }}
            />
            
            {/* Tertiary blue accent */}
            <div 
                className="absolute w-[500px] h-[500px] rounded-full blur-[100px] opacity-25 transition-all duration-1000 ease-out"
                style={{
                    background: 'radial-gradient(circle, rgba(56, 189, 248, 0.1) 0%, transparent 70%)',
                    bottom: `${mousePos.y - 30}%`,
                    right: `${mousePos.x - 30}%`,
                }}
            />

            {/* Static ambient base */}
            <div 
                className="absolute inset-0 opacity-30"
                style={{
                    background: `
                        radial-gradient(ellipse 80% 50% at 20% 80%, rgba(0, 242, 255, 0.05) 0%, transparent 50%),
                        radial-gradient(ellipse 60% 40% at 80% 20%, rgba(139, 92, 246, 0.04) 0%, transparent 50%),
                        radial-gradient(ellipse 50% 30% at 50% 50%, rgba(56, 189, 248, 0.03) 0%, transparent 50%)
                    `
                }}
            />

            {/* Subtle gradient overlay */}
            <div 
                className="absolute inset-0 opacity-50"
                style={{
                    background: 'linear-gradient(180deg, rgba(3, 7, 18, 0) 0%, rgba(3, 7, 18, 0.3) 50%, rgba(3, 7, 18, 0) 100%)'
                }}
            />
        </div>
    );
}
