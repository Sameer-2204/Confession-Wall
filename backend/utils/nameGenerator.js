const adjectives = ['Neon', 'Silent', 'Misty', 'Cosmic', 'Hyper', 'Glitchy', 'Hidden', 'Anonymous', 'Quiet', 'Shadow', 'Lucky', 'Rapid', 'Brave', 'Calm', 'Eager', 'Fierce'];
const nouns = ['Panda', 'Tiger', 'Shadow', 'Ghost', 'Echo', 'Spectre', 'Falcon', 'Wolf', 'Owl', 'Fox', 'Hawk', 'Raven', 'Bear', 'Dragon', 'Phoenix', 'Ninja'];

export const generatePseudonym = () => {
    const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
    const noun = nouns[Math.floor(Math.random() * nouns.length)];
    const num = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `${adj} ${noun} #${num}`;
};
