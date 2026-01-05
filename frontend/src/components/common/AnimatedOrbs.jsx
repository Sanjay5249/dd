import { Box, keyframes } from '@mui/material';

const float1 = keyframes`
  0%, 100% { transform: translate(0, 0) scale(1); }
  25% { transform: translate(100px, -50px) scale(1.1); }
  50% { transform: translate(50px, 100px) scale(0.9); }
  75% { transform: translate(-50px, 50px) scale(1.05); }
`;

const float2 = keyframes`
  0%, 100% { transform: translate(0, 0) scale(1); }
  25% { transform: translate(-80px, 80px) scale(1.15); }
  50% { transform: translate(-120px, -40px) scale(0.95); }
  75% { transform: translate(40px, -80px) scale(1.1); }
`;

const float3 = keyframes`
  0%, 100% { transform: translate(0, 0) scale(1); }
  33% { transform: translate(60px, -100px) scale(1.2); }
  66% { transform: translate(-80px, 60px) scale(0.85); }
`;

const AnimatedOrbs = ({ variant = 'default' }) => {
    const orbConfigs = {
        default: [
            { size: 400, top: '-10%', left: '-5%', gradient: 'radial-gradient(circle, rgba(124,58,237,0.3) 0%, transparent 70%)', animation: float1, duration: 20 },
            { size: 350, top: '60%', right: '-10%', gradient: 'radial-gradient(circle, rgba(236,72,153,0.25) 0%, transparent 70%)', animation: float2, duration: 25 },
            { size: 300, bottom: '-10%', left: '30%', gradient: 'radial-gradient(circle, rgba(124,58,237,0.2) 0%, transparent 70%)', animation: float3, duration: 30 },
        ],
        landing: [
            { size: 600, top: '-20%', left: '-10%', gradient: 'radial-gradient(circle, rgba(124,58,237,0.4) 0%, transparent 70%)', animation: float1, duration: 25 },
            { size: 500, top: '30%', right: '-15%', gradient: 'radial-gradient(circle, rgba(236,72,153,0.35) 0%, transparent 70%)', animation: float2, duration: 30 },
            { size: 450, bottom: '-15%', left: '20%', gradient: 'radial-gradient(circle, rgba(124,58,237,0.25) 0%, transparent 70%)', animation: float3, duration: 35 },
            { size: 350, top: '50%', left: '50%', gradient: 'radial-gradient(circle, rgba(236,72,153,0.2) 0%, transparent 70%)', animation: float1, duration: 20 },
        ],
        subtle: [
            { size: 300, top: '-5%', right: '10%', gradient: 'radial-gradient(circle, rgba(124,58,237,0.15) 0%, transparent 70%)', animation: float1, duration: 30 },
            { size: 250, bottom: '10%', left: '5%', gradient: 'radial-gradient(circle, rgba(236,72,153,0.12) 0%, transparent 70%)', animation: float2, duration: 35 },
        ],
    };

    const orbs = orbConfigs[variant] || orbConfigs.default;

    return (
        <Box
            sx={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                overflow: 'hidden',
                pointerEvents: 'none',
                zIndex: 0,
            }}
        >
            {orbs.map((orb, index) => (
                <Box
                    key={index}
                    sx={{
                        position: 'absolute',
                        width: orb.size,
                        height: orb.size,
                        borderRadius: '50%',
                        background: orb.gradient,
                        filter: 'blur(40px)',
                        animation: `${orb.animation} ${orb.duration}s ease-in-out infinite`,
                        top: orb.top,
                        left: orb.left,
                        right: orb.right,
                        bottom: orb.bottom,
                    }}
                />
            ))}
        </Box>
    );
};

export default AnimatedOrbs;
