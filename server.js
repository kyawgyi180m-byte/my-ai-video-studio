
import express from "express";
import cors from "cors";

const app = express();

app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.static("public"));

const PORT = process.env.PORT || 3000;
const HF_KEY = process.env.HF_KEY;

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "MY AI VIDEO STUDIO backend is running"
  });
});

app.post("/api/generate", async (req, res) => {
  try {
    if (!HF_KEY) {
      return res.status(500).json({
        error: "Higgsfield API key is not configured"
      });
    }

    const { video_url, image_urls, prompt, resolution } = req.body;

    if (!video_url || !Array.isArray(image_urls) || image_urls.length === 0) {
      return res.status(400).json({
        error: "Video URL and reference image URLs are required"
      });
    }

    const response = await fetch(
      "https://api.higgsfield.ai/higgsfield/genjutsu/object-swap/v1.0",
      {
        method: "POST",
        headers: {
          "Authorization": `Key ${HF_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          video_url,
          image_urls,
          prompt: prompt || "",
          resolution: resolution || "720p"
        })
      }
    );

    const result = await response.json();

    if (!response.ok) {
      return res.status(response.status).json(result);
    }

    res.json(result);

  } catch (error) {
    res.status(500).json({
      error: "Video generation request failed",
      details: error.message
    });
  }
});

app.get("/api/status/:id", async (req, res) => {
  try {
    if (!HF_KEY) {
      return res.status(500).json({
        error: "Higgsfield API key is not configured"
      });
    }

    const response = await fetch(
      `https://api.higgsfield.ai/requests/${encodeURIComponent(req.params.id)}/status`,
      {
        headers: {
          "Authorization": `Key ${HF_KEY}`
        }
      }
    );

    const result = await response.json();
    res.status(response.status).json(result);

  } catch (error) {
    res.status(500).json({
      error: error.message
    });
  }
});

app.listen(PORT, () => {
  console.log(`MY AI VIDEO STUDIO running on port ${PORT}`);
});
