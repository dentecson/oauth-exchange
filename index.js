const express = require('express');
const fetch = require('node-fetch');

const app = express();

const CLIENT_ID = process.env.YT_CLIENT_ID;
const CLIENT_SECRET = process.env.YT_CLIENT_SECRET;
const REDIRECT_URI = process.env.REDIRECT_URI; // must match Google OAuth settings exactly

app.get('/oauth2/callback', async (req, res) => {
  const code = req.query.code;
  if (!code) return res.status(400).send('Missing code param');
  try {
    const params = new URLSearchParams();
    params.append('client_id', CLIENT_ID);
    params.append('client_secret', CLIENT_SECRET);
    params.append('code', code);
    params.append('grant_type', 'authorization_code');
    params.append('redirect_uri', REDIRECT_URI);

    const r = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params
    });
    const data = await r.json();
    if (data.error) {
      return res.status(500).send(`Token exchange error: ${JSON.stringify(data)}`);
    }
    const refresh = data.refresh_token || '(no refresh_token returned)';
    res.set('Content-Type', 'text/html');
    res.send(`
      <h1>YouTube OAuth Success</h1>
      <p>Copy your refresh token and store it securely in DeepAgent:</p>
      <pre>${refresh}</pre>
      <p>If no refresh_token appeared, revoke app access and try again with prompt=consent.</p>
    `);
  } catch (e) {
    res.status(500).send(`Unexpected error: ${e.message}`);
  }
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`Listening on port ${PORT}`));
