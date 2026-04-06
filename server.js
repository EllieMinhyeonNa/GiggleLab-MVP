const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Store API key (will be set via environment variable)
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

// Endpoint to generate text variations
app.post('/api/generate', async (req, res) => {
    try {
        const { text, language, emoji } = req.body;

        if (!text || !emoji) {
            return res.status(400).json({ error: 'Text and emoji are required' });
        }

        // Simple rule-based generation (fallback if API fails)
        const generateSimpleVariations = (text, emoji) => {
            const emojiMeanings = {
                '😉': { tone: 'playful', prefix: 'Hehe,', suffix: 'ya know?', emphasis: 'pretty' },
                '😂': { tone: 'hilarious', prefix: 'LOL', suffix: 'hahaha', emphasis: 'so' },
                '😅': { tone: 'nervous', prefix: 'Umm,', suffix: '...awkward', emphasis: 'kinda' },
                '🤣': { tone: 'laughing', prefix: 'OMG', suffix: 'I can\'t even!', emphasis: 'literally' },
                '😍': { tone: 'loving', prefix: 'Aww,', suffix: '❤️', emphasis: 'absolutely' },
                '🥰': { tone: 'warm', prefix: 'Aww,', suffix: '💕', emphasis: 'totally' },
                '😘': { tone: 'sweet', prefix: 'Hey!', suffix: 'xoxo', emphasis: 'really' },
                '🤭': { tone: 'giggly', prefix: 'Oops,', suffix: 'tee hee', emphasis: 'super' }
            };

            const meaning = emojiMeanings[emoji] || { tone: 'expressive', prefix: 'Well,', suffix: '!', emphasis: 'very' };

            return [
                {
                    label: 'Casual & Fun',
                    text: `${meaning.prefix} ${text.toLowerCase()} ${emoji}`
                },
                {
                    label: 'Extra Expressive',
                    text: `${emoji} ${text}! ${meaning.suffix} ${emoji}`
                },
                {
                    label: 'Nuanced',
                    text: `${text} - and I'm feeling ${meaning.emphasis} ${meaning.tone} about it ${emoji}`
                }
            ];
        };

        if (!GEMINI_API_KEY) {
            // Use simple rule-based generation
            const variations = generateSimpleVariations(text, emoji);
            return res.json({ variations });
        }

        // Emoji to tone mapping
        const emojiTones = {
            '😉': 'playful and winking',
            '😂': 'laughing and amused',
            '😅': 'nervous or relieved',
            '🤣': 'laughing hysterically',
            '😍': 'loving and adoring',
            '🥰': 'warm and affectionate',
            '😘': 'flirty and sweet',
            '🤭': 'giggling and secretive'
        };

        const tone = emojiTones[emoji] || 'expressive';

        // Create the prompt for Gemini with translation and variation generation
        const prompt = `Create 3 variations of "${text}" in ${language} with ${tone} tone using ${emoji}.

IMPORTANT RULES:
- Keep the EXACT same meaning as the original text
- DO NOT add extra context or assumptions
- DO NOT change the subject or add new elements
- ONLY vary the style and expressiveness
- Include the emoji ${emoji}

Format:
[
{"label":"Casual","text":"variation ${emoji}"},
{"label":"Expressive","text":"variation ${emoji}"},
{"label":"Playful","text":"variation ${emoji}"}
]`;

        // Call Gemini API (using gemini-flash-latest)
        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${GEMINI_API_KEY}`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: prompt
                        }]
                    }],
                    generationConfig: {
                        temperature: 0.9,
                        topK: 40,
                        topP: 0.95,
                        maxOutputTokens: 2048,
                        responseMimeType: "application/json"
                    }
                })
            }
        );

        if (!response.ok) {
            const errorData = await response.json();
            console.error('Gemini API error:', errorData);
            console.log('Falling back to rule-based generation');
            // Fallback to simple generation
            const variations = generateSimpleVariations(text, emoji);
            return res.json({ variations });
        }

        const data = await response.json();

        // Extract the generated text
        const generatedText = data.candidates[0].content.parts[0].text;
        console.log('Gemini raw response:', generatedText);

        // Try to parse as JSON
        let variations;
        try {
            // Clean up the response (remove markdown code blocks if present)
            let cleanedText = generatedText
                .replace(/```json\n?/g, '')
                .replace(/```\n?/g, '')
                .replace(/`/g, '')
                .trim();

            // Try to extract JSON array if it's embedded in text
            const jsonMatch = cleanedText.match(/\[[\s\S]*\]/);
            if (jsonMatch) {
                cleanedText = jsonMatch[0];
            }

            variations = JSON.parse(cleanedText);

            // Validate that it's an array with proper structure
            if (!Array.isArray(variations) || variations.length === 0) {
                throw new Error('Invalid variations format');
            }
        } catch (parseError) {
            console.error('Failed to parse JSON:', generatedText);
            console.log('Falling back to simple generation due to parse error');
            // Fallback to simple rule-based generation
            variations = generateSimpleVariations(text, emoji);
        }

        res.json({ variations });

    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({
            error: 'Internal server error',
            message: error.message
        });
    }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        hasApiKey: !!GEMINI_API_KEY
    });
});

app.listen(PORT, () => {
    console.log(`🚀 GiggleLab server running on http://localhost:${PORT}`);
    console.log(`📝 API key configured: ${GEMINI_API_KEY ? 'Yes' : 'No (set GEMINI_API_KEY environment variable)'}`);
});
