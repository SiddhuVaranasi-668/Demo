const express = require("express")
const cors = require("cors")
const path = require("path")

const app = express()
const PORT = process.env.PORT || 3000

const ollama = "http://127.0.0.1:11434/api/generate"
const MODEL = "mistral"

app.use(cors())
app.use(express.json())
app.use(express.static(path.join(__dirname, "public")))

app.post("/ask", async (req, res) => {
    try
    {
        const prompt = (req.body?.prompt || "").toString()
        if (!prompt) return res.status(400).json({ error: "missing prompt" });
        
        const response = await fetch(ollama, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: MODEL, prompt, stream: false }),
        })

        if (!response.ok) {
            const txt =await response.text()
            console.error("ollama error", txt)
            return res.status(502).json({ error: "ollama failed", details: txt })
        }
        const data = await response.json()
        res.json({ response: data.response || "no response from model"})
    }


    catch(err)
    {
        console.error("server Error :", err.message)
        res.status(500).json({ error: "Failed to connect to Ollama", detail: err.message })
    }
})


app.listen(PORT, () => {
    console.log(`MINI chatGPT running at http://localhost:${PORT}`)
    console.log("ensure ollama is running and mistral is pulled")
});
