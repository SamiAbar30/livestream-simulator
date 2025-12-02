const COMMENT_TYPES = {
    NORMAL: [
        "OMG this is amazing!", "Hello from Brazil! 🇧🇷", "Love the vibe ❤️", "Is this live?",
        "Wow 10k viewers!", "Cool setup", "Greetings from Germany", "More content like this pls",
        "🔥🔥🔥", "I'm hungry", "Lol", "Nice", "So satisfying to watch", "Hiiiii", "First!!"
    ],
    QUESTION: [
        "What song is this?", "Can you do a backflip?", "How old are you?", "Where are you from?",
        "What camera do you use?", "Are you single?", "Can you say hi to my mom?", "What's your skincare routine?"
    ],
    TROLL: [
        "Boring 😴", "Fake", "Unsubbed", "L stream", "Why is everyone watching this?", "Cringe"
    ],
    HYPE: [
        "LETS GOOOO", "W STREAM", "POG", "HYPERS", "🚀🚀🚀", "1M SOON"
    ]
};

const GIFTS = [
    { name: "Rose", icon: "🌹", value: 1 },
    { name: "Coffee", icon: "☕", value: 5 },
    { name: "Heart", icon: "💖", value: 10 },
    { name: "Galaxy", icon: "🌌", value: 100 }
];

class Simulation {
    constructor(io) {
        this.io = io;
        this.viewers = 1200;
        this.isRunning = false;
        this.intervalId = null;
        this.viewerTrend = 1;
        this.trendDuration = 0;

        // Default settings
        this.settings = {
            toxicity: 0.1, // 0 to 1
            chatSpeed: 1.0, // 0.5 to 5.0
            viewerTarget: 1200 // Target to drift towards
        };
    }

    updateSettings(newSettings) {
        this.settings = { ...this.settings, ...newSettings };
        console.log("Settings updated:", this.settings);
        // Adjust current viewers if target changed drastically
        if (newSettings.viewerTarget) {
            this.viewerTrend = newSettings.viewerTarget > this.viewers ? 1 : -1;
        }
    }

    start() {
        if (this.isRunning) return;
        this.isRunning = true;
        console.log("Simulation started");

        this.intervalId = setInterval(() => {
            this.updateViewers();
            this.maybeSendComment();
            this.maybeSendReaction();
            this.maybeSendGift();
            // Log occasionally to show activity
            if (Math.random() < 0.1) console.log(`Simulation running... Viewers: ${this.viewers}`);
        }, 1000);
    }

    stop() {
        this.isRunning = false;
        clearInterval(this.intervalId);
        console.log("Simulation stopped");
    }

    updateViewers() {
        // Change trend occasionally
        if (this.trendDuration <= 0) {
            this.viewerTrend = Math.random() > 0.5 ? 1 : -1;
            // If we are far from target, force trend towards it
            if (Math.abs(this.viewers - this.settings.viewerTarget) > 500) {
                this.viewerTrend = this.settings.viewerTarget > this.viewers ? 1 : -1;
            }
            this.trendDuration = Math.floor(Math.random() * 10) + 5;
        }
        this.trendDuration--;

        // Random walk with trend bias
        let change = (Math.floor(Math.random() * 10) - 3) + (this.viewerTrend * 2);

        // Occasional spike
        if (Math.random() < 0.05) change += 50;

        this.viewers = Math.max(0, this.viewers + change);
        this.io.emit('viewersUpdate', { count: this.viewers });
    }

    maybeSendComment() {
        // Adjust probability based on chatSpeed
        if (Math.random() < (0.4 * this.settings.chatSpeed)) {
            const rand = Math.random();
            let type = 'NORMAL';

            // Adjust probabilities based on toxicity
            const trollChance = 0.05 + (this.settings.toxicity * 0.4);

            if (rand < trollChance) type = 'TROLL';
            else if (rand > 0.7) type = 'QUESTION';
            else if (rand > 0.9) type = 'HYPE';

            const list = COMMENT_TYPES[type];
            const text = list[Math.floor(Math.random() * list.length)];
            const randomUser = "User" + Math.floor(Math.random() * 1000);

            const commentData = {
                id: Date.now() + Math.random(),
                username: randomUser,
                text: text,
                type: type,
                avatar: `https://api.dicebear.com/9.x/avataaars/svg?seed=${randomUser}`
            };

            this.io.emit('newComment', commentData);
        }
    }

    maybeSendReaction() {
        if (Math.random() < 0.5) {
            const count = Math.floor(Math.random() * 5) + 1;
            this.io.emit('reaction', { count, type: 'heart' });
        }
    }

    maybeSendGift() {
        if (Math.random() < 0.05) {
            const gift = GIFTS[Math.floor(Math.random() * GIFTS.length)];
            const randomUser = "User" + Math.floor(Math.random() * 1000);

            this.io.emit('gift', {
                id: Date.now() + Math.random(),
                username: randomUser,
                giftName: gift.name,
                giftIcon: gift.icon,
                value: gift.value
            });
        }
    }
}

module.exports = Simulation;
