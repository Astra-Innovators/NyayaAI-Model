import { Scale, Gavel, FileText, Shield, BookOpen, Landmark } from 'lucide-react';

const floatingIcons = [
  { Icon: Scale, x: 8, y: 18, size: 64, delay: 0, duration: 18 },
  { Icon: Gavel, x: 82, y: 12, size: 56, delay: 2, duration: 22 },
  { Icon: FileText, x: 22, y: 72, size: 48, delay: 1, duration: 20 },
  { Icon: Shield, x: 70, y: 65, size: 52, delay: 3, duration: 24 },
  { Icon: BookOpen, x: 45, y: 40, size: 60, delay: 1.5, duration: 26 },
  { Icon: Landmark, x: 90, y: 80, size: 50, delay: 0.5, duration: 19 },
  { Icon: Scale, x: 35, y: 88, size: 44, delay: 4, duration: 23 },
  { Icon: Gavel, x: 58, y: 15, size: 40, delay: 2.5, duration: 21 },
];

export default function AnimatedBackground() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50 to-sky-100">
      {/* Soft radial glows */}
      <div className="absolute -top-40 -left-40 h-[36rem] w-[36rem] rounded-full bg-blue-200/40 blur-3xl" />
      <div className="absolute top-1/3 -right-32 h-[32rem] w-[32rem] rounded-full bg-sky-200/40 blur-3xl" />
      <div className="absolute -bottom-40 left-1/4 h-[34rem] w-[34rem] rounded-full bg-indigo-200/30 blur-3xl" />

      {/* Grid floor for 3D depth */}
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #1e3a8a 1px, transparent 1px), linear-gradient(to bottom, #1e3a8a 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          transform: 'perspective(600px) rotateX(60deg) translateY(-10%) scale(1.5)',
          transformOrigin: 'center bottom',
        }}
      />

      {/* Floating 3D legal icons */}
      <div className="absolute inset-0" style={{ perspective: '1000px' }}>
        {floatingIcons.map(({ Icon, x, y, size, delay, duration }, i) => (
          <div
            key={i}
            className="absolute"
            style={{
              left: `${x}%`,
              top: `${y}%`,
              animation: `float3d ${duration}s ease-in-out ${delay}s infinite`,
              transformStyle: 'preserve-3d',
            }}
          >
            <div
              className="text-blue-300/30"
              style={{
                transform: 'rotateY(20deg) rotateX(10deg)',
                transformStyle: 'preserve-3d',
              }}
            >
              <Icon size={size} strokeWidth={1.2} />
            </div>
          </div>
        ))}
      </div>

      <style>{`
        @keyframes float3d {
          0% {
            transform: translateY(0) translateZ(0) rotateY(0deg);
          }
          25% {
            transform: translateY(-24px) translateZ(40px) rotateY(90deg);
          }
          50% {
            transform: translateY(0) translateZ(0) rotateY(180deg);
          }
          75% {
            transform: translateY(24px) translateZ(40px) rotateY(270deg);
          }
          100% {
            transform: translateY(0) translateZ(0) rotateY(360deg);
          }
        }
      `}</style>
    </div>
  );
}
