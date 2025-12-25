import { useState, useEffect, useRef } from 'react';
import { Snowflake, Sparkles, Clock, Rocket } from 'lucide-react';

interface Firework {
  x: number;
  y: number;
  particles: Particle[];
  exploded: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  life: number;
}

function App() {
  const [timeUntilMidnight, setTimeUntilMidnight] = useState('');
  const [isMidnight, setIsMidnight] = useState(false);
  const [showNewYear, setShowNewYear] = useState(false);
  const [showCountdown, setShowCountdown] = useState(false);
  const [demoMode, setDemoMode] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fireworksRef = useRef<Firework[]>([]);
  const animationFrameRef = useRef<number>();

  useEffect(() => {
    const checkTime = () => {
      const now = new Date();
      const currentYear = now.getFullYear();
      const newYearEve = new Date(currentYear, 11, 31, 23, 59, 59);
      const newYear = new Date(currentYear + 1, 0, 1, 0, 0, 0);
      const tenMinutesBeforeMidnight = new Date(currentYear, 11, 31, 23, 50, 0);

      if (now >= newYear) {
        const nextNewYearEve = new Date(currentYear + 1, 11, 31, 23, 59, 59);
        const diff = nextNewYearEve.getTime() - now.getTime();

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);

        setTimeUntilMidnight(`${days}d ${hours}h ${minutes}m ${seconds}s`);
        setShowNewYear(true);
        setIsMidnight(false);
        setShowCountdown(false);
        setDemoMode(false);
      } else if (now >= newYearEve) {
        const diff = newYear.getTime() - now.getTime();

        if (diff <= 0) {
          setIsMidnight(true);
          setShowNewYear(true);
          setTimeUntilMidnight('Happy New Year! 🎆');
          setShowCountdown(false);
          setDemoMode(false);
        } else {
          const hours = Math.floor(diff / (1000 * 60 * 60));
          const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
          const seconds = Math.floor((diff % (1000 * 60)) / 1000);

          setTimeUntilMidnight(`${hours}h ${minutes}m ${seconds}s`);
          setShowNewYear(false);
          setShowCountdown(now >= tenMinutesBeforeMidnight);
          setDemoMode(false);
        }
      } else {
        const diff = newYearEve.getTime() - now.getTime();
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);

        setTimeUntilMidnight(`${days}d ${hours}h ${minutes}m ${seconds}s`);
        setShowNewYear(false);
        setShowCountdown(false);
      }
    };

    checkTime();
    const interval = setInterval(checkTime, 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if ((!isMidnight && !demoMode) || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ['#ff0000', '#ff6b00', '#ffea00', '#00ff00', '#0099ff', '#ff00ff', '#ffffff'];

    const createFirework = () => {
      const firework: Firework = {
        x: Math.random() * canvas.width,
        y: canvas.height,
        particles: [],
        exploded: false
      };

      const targetY = Math.random() * (canvas.height * 0.4) + canvas.height * 0.1;

      setTimeout(() => {
        firework.exploded = true;
        firework.y = targetY;

        for (let i = 0; i < 100; i++) {
          const angle = (Math.PI * 2 * i) / 100;
          const velocity = Math.random() * 4 + 2;
          firework.particles.push({
            x: firework.x,
            y: firework.y,
            vx: Math.cos(angle) * velocity,
            vy: Math.sin(angle) * velocity,
            color: colors[Math.floor(Math.random() * colors.length)],
            life: 1
          });
        }
      }, Math.random() * 1000);

      return firework;
    };

    const animate = () => {
      ctx.fillStyle = 'rgba(0, 0, 10, 0.1)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      if (Math.random() < 0.05) {
        fireworksRef.current.push(createFirework());
      }

      fireworksRef.current = fireworksRef.current.filter(firework => {
        if (firework.exploded) {
          firework.particles = firework.particles.filter(particle => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.vy += 0.1;
            particle.life -= 0.01;

            if (particle.life > 0) {
              ctx.beginPath();
              ctx.arc(particle.x, particle.y, 2, 0, Math.PI * 2);
              ctx.fillStyle = particle.color;
              ctx.globalAlpha = particle.life;
              ctx.fill();
              ctx.globalAlpha = 1;
              return true;
            }
            return false;
          });

          return firework.particles.length > 0;
        }
        return true;
      });

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animate();

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      window.removeEventListener('resize', handleResize);
    };
  }, [isMidnight, demoMode]);

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-b from-slate-900 via-blue-900 to-slate-900">
      {(isMidnight || demoMode) && (
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none z-10"
        />
      )}

      <div className="absolute inset-0 opacity-20">
        {[...Array(50)].map((_, i) => (
          <div
            key={i}
            className="absolute animate-float"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${5 + Math.random() * 10}s`
            }}
          >
            <Snowflake className="text-white" size={16} />
          </div>
        ))}
      </div>

      {demoMode && (
        <button
          onClick={() => setDemoMode(false)}
          className="absolute top-4 right-4 z-30 px-4 py-2 bg-red-500/80 hover:bg-red-600 text-white rounded-lg backdrop-blur-sm border border-red-300/30 transition-colors flex items-center gap-2"
        >
          <Rocket size={18} />
          Exit Demo Mode
        </button>
      )}

      <div className="relative z-20 min-h-screen flex flex-col items-center justify-center px-4 text-center">
        <div className="max-w-4xl mx-auto space-y-12 animate-fadeIn">
          {!showNewYear ? (
            <div className="space-y-8">
              <div className="flex justify-center mb-8">
                <Sparkles className="text-yellow-300 animate-pulse" size={64} />
              </div>

              <div className="space-y-4">
                <h1 className="text-5xl md:text-7xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-yellow-300 to-green-400 animate-shimmer">
                  Joyeux Noël!
                </h1>
                <h1 className="text-5xl md:text-7xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-yellow-300 to-green-400 animate-shimmer">
                  Merry Christmas!
                </h1>
              </div>

              <div className="space-y-6 text-base md:text-lg text-blue-100 max-w-2xl mx-auto leading-relaxed">
                <div className="space-y-3 p-4 bg-white/5 rounded-xl backdrop-blur-sm">
                  <p className="font-light italic">
                    Nous vous souhaitons une saison remplie de chaleur, de joie et de moments précieux avec vos proches.
                  </p>
                  <p className="font-light italic">
                    Que votre maison soit remplie de rires, votre cœur d'amour et vos jours de paix.
                  </p>
                </div>

                <div className="space-y-3 p-4 bg-white/5 rounded-xl backdrop-blur-sm">
                  <p className="font-light italic">
                    Wishing you a season filled with warmth, joy, and cherished moments with loved ones.
                  </p>
                  <p className="font-light italic">
                    May your home be filled with laughter, your heart with love, and your days with peace.
                  </p>
                </div>
              </div>

              {showCountdown && (
                <div className="mt-12 p-6 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 inline-block animate-fadeIn">
                  <div className="flex items-center gap-3 text-yellow-300 mb-2">
                    <Clock size={24} />
                    <span className="text-sm font-medium uppercase tracking-wider">
                      Compte à rebours | Countdown
                    </span>
                  </div>
                  <div className="text-4xl md:text-5xl font-bold text-white">
                    {timeUntilMidnight}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-8">
              <div className="flex justify-center mb-8">
                <Sparkles className="text-yellow-300 animate-spin-slow" size={64} />
              </div>

              <div className="space-y-4">
                <h1 className="text-5xl md:text-7xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-orange-400 to-pink-500 animate-shimmer">
                  Bonne Année!
                </h1>
                <h1 className="text-5xl md:text-7xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-orange-400 to-pink-500 animate-shimmer">
                  Happy New Year!
                </h1>
              </div>

              <div className="text-5xl md:text-7xl font-bold text-white animate-bounce">
                {new Date().getFullYear()}
              </div>

              <div className="space-y-6 text-base md:text-lg text-blue-100 max-w-2xl mx-auto leading-relaxed">
                <div className="space-y-3 p-4 bg-white/5 rounded-xl backdrop-blur-sm">
                  <p className="font-light italic">
                    Voici à de nouveaux départs, des possibilités infinies et des rêves qui se réalisent!
                  </p>
                  <p className="font-light italic">
                    Que cette année vous apporte succès, bonheur et des aventures au-delà de l'imagination.
                  </p>
                  <p className="font-light italic text-yellow-300">
                    Santé et à créer des souvenirs qui dureront toute une vie!
                  </p>
                </div>

                <div className="space-y-3 p-4 bg-white/5 rounded-xl backdrop-blur-sm">
                  <p className="font-light italic">
                    Here's to new beginnings, endless possibilities, and dreams coming true!
                  </p>
                  <p className="font-light italic">
                    May this year bring you success, happiness, and adventures beyond imagination.
                  </p>
                  <p className="font-light italic text-yellow-300">
                    Cheers to making memories that will last a lifetime!
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="pt-8 border-t border-white/20 mt-12">
            <p className="text-blue-200 text-sm md:text-base font-light">
              Avec amour et meilleurs vœux pour la saison et l'année à venir
            </p>
            <p className="text-blue-200 text-sm md:text-base font-light mt-2">
              With love and best wishes for the season and the year ahead
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
