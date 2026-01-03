import { motion } from "framer-motion";

// These polygons create jagged "shard" shapes. 
// They are defined to look like broken pieces radiating from the center.
const SHARD_PATHS = [
    "polygon(50% 50%, 0% 0%, 30% 0%)",
    "polygon(50% 50%, 30% 0%, 70% 0%)",
    "polygon(50% 50%, 70% 0%, 100% 30%)",
    "polygon(50% 50%, 100% 30%, 100% 70%)",
    "polygon(50% 50%, 100% 70%, 70% 100%)",
    "polygon(50% 50%, 70% 100%, 30% 100%)",
    "polygon(50% 50%, 30% 100%, 0% 70%)",
    "polygon(50% 50%, 0% 70%, 0% 0%)",
];

export const ShatteredGlass = () => {
    return (
        <div className="relative w-full h-full flex items-center justify-center">
            {SHARD_PATHS.map((clipPath, i) => {
                // Randomize the explosion direction and rotation for chaos
                // Using seeded randomness based on index to keep it consistent per render,
                // OR purely random for unique explosions every time.
                // Pure random is better for explosions.
                const randomX = (Math.random() - 0.5) * 400; // Fly out distance
                const randomY = (Math.random() - 0.5) * 400;
                const randomRotate = (Math.random() - 0.5) * 360;

                return (
                    <motion.div
                        key={i}
                        className="absolute w-full h-full"
                        initial={{
                            x: 0,
                            y: 0,
                            rotate: 0,
                            opacity: 1,
                            scale: 1
                        }}
                        animate={{
                            x: randomX,
                            y: randomY,
                            rotate: randomRotate,
                            opacity: 0,
                            scale: 0.8
                        }}
                        transition={{
                            duration: 0.8,
                            ease: [0.1, 0.9, 0.2, 1], // The "Explosion" Curve (Fast out, slow end)
                        }}
                        style={{
                            clipPath: clipPath,
                            // THE "GLASS" LOOK:
                            // Using Mint/Green tint for MoodMint brand identity
                            background: "linear-gradient(135deg, rgba(74, 222, 128, 0.3), rgba(0, 0, 0, 0.1))", // Mint Tint
                            backdropFilter: "blur(4px)", // The Frosting
                            border: "1px solid rgba(255, 255, 255, 0.4)", // The Sharp Edge
                            boxShadow: "0 0 15px rgba(74, 222, 128, 0.5)", // Radioactive Glow
                        }}
                    />
                );
            })}
        </div>
    );
};
