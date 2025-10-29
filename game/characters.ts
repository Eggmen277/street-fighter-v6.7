import { Character } from '../types';

export const CHARACTERS: Character[] = [
    {
        name: "Telesheepy",
        size: { w: 80, h: 80 }, // Increased size
        color: "#FFFFFF",
        imageSrc: 'https://res.cloudinary.com/dlxbqsjpv/image/upload/v1761710993/telesheepy_r3mxn6.png',
        abilities: {
            ab1: { name: "Lightning Bolt", cd: 40 },
            ab2: { name: "Lightning Storm", cd: 78 },
            ab3: { name: "Lightning Wave", cd: 60 },
            hyper: { name: "MEGA STORM", cd: 900 }
        }
    },
    {
        name: "Rocket Hair",
        size: { w: 70, h: 90 }, // Increased size
        color: "#0077FF",
        imageSrc: 'https://res.cloudinary.com/dlxbqsjpv/image/upload/v1761710993/rockethair_tvmq8k.png',
        abilities: {
            ab1: { name: "Homing Rocket", cd: 40 },
            ab2: { name: "Rocket Barrage", cd: 78 },
            ab3: { name: "Super Rocket", cd: 100 },
            hyper: { name: "ROCKET STORM", cd: 900 }
        }
    },
    {
        name: "Sausage",
        size: { w: 70, h: 100 }, // Increased size
        color: "#8B4513",
        imageSrc: 'https://res.cloudinary.com/dlxbqsjpv/image/upload/v1761710993/sausage_vinps3.png',
        abilities: {
            ab1: { name: "Wasabi Sauce", cd: 30 },
            ab2: { name: "Ketchup Sauce", cd: 40 },
            ab3: { name: "BBQ Sauce", cd: 50 },
            hyper: { name: "GIANT SAUSAGE", cd: 900 }
        }
    },
    {
        name: "Fat Spoon",
        size: { w: 80, h: 90 }, // Adjusted for consistency
        color: "#333333",
        imageSrc: 'https://res.cloudinary.com/dlxbqsjpv/image/upload/v1761271794/fatspoon_2_c7fibr.png',
        abilities: {
            ab1: { name: "Business Trip", cd: 60 },
            ab2: { name: "Jump Slam", cd: 100 },
            ab3: { name: "Money Shield", cd: 120 },
            hyper: { name: "Detention Trap", cd: 900 }
        }
    },
    {
        name: "Ma Sir",
        size: { w: 80, h: 90 }, // Adjusted for consistency
        color: "#0000FF",
        imageSrc: 'https://res.cloudinary.com/dlxbqsjpv/image/upload/v1761316774/masir_nhqvat-removebg-preview_udsy3p.png',
        abilities: {
            ab1: { name: "Basketball", cd: 50 },
            ab2: { name: "Sliding Tackle", cd: 120 },
            ab3: { name: "Badminton Smash", cd: 180 },
            hyper: { name: "Rubbish Bin", cd: 900 }
        }
    }
];
