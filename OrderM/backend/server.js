require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3001;
const VERIFY_TOKEN = process.env.VERIFY_TOKEN || 'baron_wa_secret_123';

// In-memory store for incoming WhatsApp messages
let messages = [
  // Starting with some demo messages for aesthetics, real ones will be added below.
  { id: 'm1', sender: '+91 99001 22334', platform: 'WHATSAPP', text: "Need 45 Standard Thalis for HR meeting tomorrow at 1:30 PM. Usual location.", time: new Date().toISOString() },
  { id: 'm2', sender: 'john@acme.com', platform: 'EMAIL', text: "Can we get 20 Executive Thalis for this Friday? Delivery by 12:45 PM.", time: new Date(Date.now() - 3600000).toISOString() },
  { id: 'm3', sender: 'Sarah (Global)', platform: 'WHATSAPP', text: "Urgent 10 thalis for late lunch today.", time: new Date(Date.now() - 7200000).toISOString() }
];

// 1. Meta Webhook Verification Endpoint
app.get('/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode && token) {
    if (mode === 'subscribe' && token === VERIFY_TOKEN) {
      console.log('WEBHOOK_VERIFIED');
      res.status(200).send(challenge);
    } else {
      res.sendStatus(403);
    }
  } else {
    res.status(400).send('Missing mode or token');
  }
});

// 2. Incoming WhatsApp Message Endpoint
app.post('/webhook', (req, res) => {
  const body = req.body;

  if (body.object === 'whatsapp_business_account') {
    if (
      body.entry && 
      body.entry[0].changes && 
      body.entry[0].changes[0].value.messages && 
      body.entry[0].changes[0].value.messages[0]
    ) {
      const message = body.entry[0].changes[0].value.messages[0];
      const contact = body.entry[0].changes[0].value.contacts?.[0];
      
      if (message.type === 'text') {
        const incomingMsg = {
          id: message.id,
          sender: contact ? (contact.profile.name || message.from) : message.from,
          platform: 'WHATSAPP',
          text: message.text.body,
          time: new Date().toISOString()
        };
        
        console.log('Received WhatsApp Message:', incomingMsg);
        
        // Add to the front of our messages array
        messages.unshift(incomingMsg);
      }
    }
    res.sendStatus(200);
  } else {
    // Return a 404 if the event is not from a WhatsApp API
    res.sendStatus(404);
  }
});

// 3. API for React Frontend to fetch pending messages
app.get('/api/messages', (req, res) => {
  res.json(messages);
});

app.delete('/api/messages/:id', (req, res) => {
  messages = messages.filter(m => m.id !== req.params.id);
  res.sendStatus(200);
});

// 4. API to run Gemini AI logic, keeping API key secure on backend
app.post('/api/extract', async (req, res) => {
  const { text } = req.body;
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey) {
    return res.status(500).json({ error: 'GEMINI_API_KEY not configured in backend' });
  }

  const systemPrompt = `Extract order details into JSON: {customer_name, delivery_date (YYYY-MM-DD), delivery_time, items: [{name, qty, unit_price}]}`;
  
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: `Analyze: "${text}"` }] }],
        systemInstruction: { parts: [{ text: systemPrompt }] },
        generationConfig: { responseMimeType: "application/json" }
      })
    });

    const result = await response.json();
    const content = result.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (content) {
      const jsonStr = content.replace(/^\s*```json/i, '').replace(/```\s*$/i, '');
      res.json(JSON.parse(jsonStr));
    } else {
      throw new Error("Extraction failed or empty response from Gemini");
    }
  } catch (err) {
    console.error('Gemini extraction error:', err);
    res.status(500).json({ error: 'Failed to extract data via AI' });
  }
});

app.listen(PORT, () => {
  console.log(`Backend server running on port ${PORT}`);
});
