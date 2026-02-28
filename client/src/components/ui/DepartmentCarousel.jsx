import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

const DEPARTMENTS = [
    {
        id: 'cst',
        short: 'CST',
        title: 'Computer Science & Technology',
        subtitle: 'Building the digital future with code, networks, and innovation.',
        image: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&q=80&w=1200',
    },
    {
        id: 'et',
        short: 'ET',
        title: 'Electrical Technology',
        subtitle: 'Powering the world through circuits, energy, and systems.',
        image: 'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&q=80&w=1200',
    },
    {
        id: 'ct',
        short: 'CT',
        title: 'Civil Technology',
        subtitle: 'Designing infrastructure that shapes communities and cities.',
        image: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&q=80&w=1200',
    },
    {
        id: 'ent',
        short: 'EnT',
        title: 'Electronics Technology',
        subtitle: 'Advancing communication and embedded systems for tomorrow.',
        image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=1200',
    },
    {
        id: 'tct',
        short: 'TcT',
        title: 'Telecommunication Technology',
        subtitle: 'Connecting the world through advanced communication networks.',
        image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&q=80&w=1200',
    },
    {
        id: 'pt',
        short: 'PT',
        title: 'Power Technology',
        subtitle: 'Harnessing energy resources for sustainable development.',
        image: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&q=80&w=1200',
    },
    {
        id: 'mt',
        short: 'MT',
        title: 'Mechanical Technology',
        subtitle: 'Engineering machines and mechanisms that move the world.',
        image: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=1200',
    },
];

const DepartmentCarousel = () => {
    const [active, setActive] = useState(0);
    const [isTransitioning, setIsTransitioning] = useState(false);
    const cardRef = useRef(null);
    const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, scale: 1 });
    const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });

    const goTo = useCallback((index) => {
        if (isTransitioning) return;
        setIsTransitioning(true);
        setActive(index);
        setTimeout(() => setIsTransitioning(false), 600);
    }, [isTransitioning]);

    const next = useCallback(() => {
        goTo((active + 1) % DEPARTMENTS.length);
    }, [active, goTo]);

    const prev = useCallback(() => {
        goTo((active - 1 + DEPARTMENTS.length) % DEPARTMENTS.length);
    }, [active, goTo]);

    // Auto-slide every 5 seconds
    useEffect(() => {
        const interval = setInterval(next, 5000);
        return () => clearInterval(interval);
    }, [next]);

    // 3D Tilt handlers
    const handleMouseMove = useCallback((e) => {
        const card = cardRef.current;
        if (!card) return;

        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = ((y - centerY) / centerY) * -8;
        const rotateY = ((x - centerX) / centerX) * 8;

        setTilt({ rotateX, rotateY, scale: 1.02 });
        setGlare({
            x: (x / rect.width) * 100,
            y: (y / rect.height) * 100,
            opacity: 0.15,
        });
    }, []);

    const handleMouseLeave = useCallback(() => {
        setTilt({ rotateX: 0, rotateY: 0, scale: 1 });
        setGlare({ x: 50, y: 50, opacity: 0 });
    }, []);

    const dept = DEPARTMENTS[active];

    return (
        <div className="w-full" style={{ perspective: '1200px' }}>
            {/* Carousel Container with 3D Tilt */}
            <div
                ref={cardRef}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                className="relative w-full aspect-[16/7] sm:aspect-[16/6] rounded-2xl overflow-hidden group"
                style={{
                    transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg) scale(${tilt.scale})`,
                    transition: 'transform 0.4s cubic-bezier(0.03, 0.98, 0.52, 0.99)',
                    transformStyle: 'preserve-3d',
                    willChange: 'transform',
                }}
            >
                {/* Background Images */}
                {DEPARTMENTS.map((d, i) => (
                    <div
                        key={d.id}
                        className={cn(
                            "absolute inset-0 transition-all duration-700 ease-in-out bg-cover bg-center",
                            i === active ? "opacity-100 scale-100" : "opacity-0 scale-105"
                        )}
                        style={{ backgroundImage: `url(${d.image})` }}
                    />
                ))}

                {/* Dark overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-slate-950/20" />
                <div className="absolute inset-0 bg-gradient-to-r from-slate-950/80 via-transparent to-transparent" />

                {/* Glare / light reflection effect */}
                <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                        background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255,255,255,${glare.opacity}), transparent 60%)`,
                        transition: 'opacity 0.4s ease',
                    }}
                />

                {/* Edge highlight on tilt */}
                <div
                    className="absolute inset-0 rounded-2xl pointer-events-none"
                    style={{
                        boxShadow: `
                            ${tilt.rotateY * -2}px ${tilt.rotateX * 2}px 30px rgba(59, 130, 246, 0.08),
                            inset 0 0 0 1px rgba(255,255,255,0.05)
                        `,
                        transition: 'box-shadow 0.4s ease',
                    }}
                />

                {/* Content (lifted in Z to feel 3D) */}
                <div
                    className="absolute inset-0 flex flex-col justify-end p-8 sm:p-12"
                    style={{
                        transform: 'translateZ(30px)',
                        transformStyle: 'preserve-3d',
                    }}
                >
                    <div
                        key={active}
                        className="animate-[fadeSlideUp_0.5s_ease-out]"
                    >
                        <span className="inline-block px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-semibold tracking-wider uppercase mb-4">
                            {dept.short} Department
                        </span>
                        <h3 className="text-2xl sm:text-4xl font-bold text-white mb-2 tracking-tight">
                            {dept.title}
                        </h3>
                        <p className="text-slate-300 text-sm sm:text-base max-w-lg">
                            {dept.subtitle}
                        </p>
                    </div>
                </div>

                {/* Arrows */}
                <button
                    onClick={prev}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm border border-white/10 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white/20"
                    style={{ transform: 'translateZ(40px) translateY(-50%)' }}
                >
                    <ChevronLeft size={20} />
                </button>
                <button
                    onClick={next}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm border border-white/10 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white/20"
                    style={{ transform: 'translateZ(40px) translateY(-50%)' }}
                >
                    <ChevronRight size={20} />
                </button>

                {/* Slide counter */}
                <div
                    className="absolute top-4 right-4 text-xs text-slate-400 font-mono bg-black/30 backdrop-blur-sm rounded-full px-3 py-1"
                    style={{ transform: 'translateZ(20px)' }}
                >
                    {String(active + 1).padStart(2, '0')} / {String(DEPARTMENTS.length).padStart(2, '0')}
                </div>
            </div>

            {/* Department Tabs Bar */}
            <div className="mt-4 flex items-center justify-center gap-1 sm:gap-2 flex-wrap">
                {DEPARTMENTS.map((d, i) => (
                    <button
                        key={d.id}
                        onClick={() => goTo(i)}
                        className={cn(
                            "relative px-3 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold tracking-wider uppercase transition-all duration-300",
                            i === active
                                ? "bg-blue-500/20 text-blue-300 border border-blue-400/30 shadow-lg shadow-blue-500/10"
                                : "text-slate-500 hover:text-slate-300 hover:bg-white/5 border border-transparent"
                        )}
                    >
                        {d.short}
                        {i === active && (
                            <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-0.5 bg-blue-400 rounded-full" />
                        )}
                    </button>
                ))}
            </div>

            {/* CSS animation keyframe */}
            <style>{`
                @keyframes fadeSlideUp {
                    from { opacity: 0; transform: translateY(16px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </div>
    );
};

export default DepartmentCarousel;
