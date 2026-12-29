
import express from "express";

const app = express();
const PORT = process.env.PORT || 3000;
const HF_KEY = process.env.HF_KEY;
const API = "https://api.higgsfield.ai";

app.use(express.json({ limit: "1mb" }));
app.use(express.static("public"));

async function hfRequest(path, options = {}) {
  if (!HF_KEY) throw new Error("HF_KEY is missing");

  return fetch(API + path, {
    ...options,
    headers: {
      Authorization: `Key ${HF_KEY}`,
      ...(options.headers || {})
    }
  });
}

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", app: "MY AI VIDEO STUDIO" });
});

// Request a temporary upload URL
app.post("/api/upload-url", async (req, res) => {
  try {
    const { content_type } = req.body;

    if (!["video/mp4", "video/quicktime", "image/jpeg",
      "image/png", "image/webp"].includes(content_type)) {
      return res.status(400).json({ error: "Unsupported file type" });
    }

    const response = await hfRequest(
      "/files/generate-upload-url",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content_type })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json(data);
    }

    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Submit video generation
app.post("/api/generate", async (req, res) => {
  try {
    const { video_url, image_urls, prompt, resolution } = req.body;

    if (!video_url || !Array.isArray(image_urls) ||
        image_urls.length < 1 || image_urls.length > 8) {
      return res.status(400).json({
        error: "One video and 1-8 reference images are required"
      });
    }

    const response = await hfRequest(
      "/higgsfield/genjutsu/object-swap/v1.0",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          video_url,
          image_urls,
          prompt: prompt || "",
          resolution: resolution || "720p"
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json(data);
    }

    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Check generation progress
app.get("/api/status/:id", async (req, res) => {
  try {
    const id = encodeURIComponent(req.params.id);

    const response = await hfRequest(
      `/requests/${id}/status`
    );

    const data = await response.json();
    res.status(response.status).json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log("MY AI VIDEO STUDIO running on " + PORT);
});
