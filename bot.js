// bot.js (Improved Version)

// 1. Import and configure dotenv FIRST
require('dotenv').config();
const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const { GoogleGenerativeAI } = require('@google/generative-ai');

// 2. Load API key securely from .env file
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const client = new Client({
    authStrategy: new LocalAuth(),
});

// 3. All your useful event listeners
client.on('qr', (qr) => qrcode.generate(qr, { small: true }));
client.on('ready', () => console.log('Client is ready! 🤖'));
client.on('authenticated', () => console.log('Client is authenticated!'));
client.on('disconnected', (reason) => console.log('Client was logged out:', reason));

// 4. The main message logic
client.on('message', async (message) => {
    // Ignore messages from yourself
    if (message.fromMe) {
        return;
    }

    // Only trigger on messages containing ".bot"
    if (message.body.includes('.bot')) {
        console.log(`Received command from ${message.from}`);

        // Extract the query after ".bot"
        const prompt = message.body.replace('.bot', '').trim();

        // Check if there is a prompt, otherwise use a default
        if (!prompt) {
            message.reply("Please provide a prompt after '.bot', for example: `.bot tell me a joke`");
            return;
        }

        // 5. Use a try...catch block for reliability
        try {
            const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash-latest" });
            const result = await model.generateContent(prompt);
            const response = result.response;

            // Check for a valid response
            if (response && typeof response.text === 'function' && response.text()) {
                const text = response.text();
                await message.reply(text);
            } else {
                await message.reply("I couldn't generate a response for that. It might have been blocked.");
            }
        } catch (error) {
            console.error("Gemini API Error:", error);
            await message.reply("Sorry, an error occurred while processing your request.");
        }
    }
});

client.initialize();