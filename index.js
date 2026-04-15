const express = require("express");
const fetch = require("node-fetch");

const app = express();
app.use(express.json());

const VERIFY_TOKEN = "my_verify_token";
const SYSTEM_USER_TOKEN = "your_system_user_token";
const ZAPIER_HOOK = "https://hooks.zapier.com/hooks/catch/XXXX/";

app.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode && token === VERIFY_TOKEN) {
    return res.status(200).send(challenge);
  }

  res.sendStatus(403);
});

app.post("/webhook", async (req, res) => {
  try {
    const body = req.body;

    if (body.object === "page") {
      for (const entry of body.entry) {
        for (const change of entry.changes) {

          const leadId = change.value.leadgen_id;

          const response = await fetch(
            `https://graph.facebook.com/v19.0/${leadId}?access_token=${SYSTEM_USER_TOKEN}`
          );

          const leadData = await response.json();

          await fetch(ZAPIER_HOOK, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(leadData)
          });
        }
      }
    }

    res.sendStatus(200);
  } catch (err) {
    console.log(err);
    res.sendStatus(500);
  }
});

app.listen(3000, () => console.log("Server running"));
