const express = require("express");
const cors = require("cors");
const fs = require("fs");

const app = express();

app.use(cors());
app.use(express.json());

const PIN = "1234";

app.post("/login", (req, res) => {
    const { pin } = req.body;

    if (pin === PIN) {
        res.json({ success: true });
    } else {
        res.json({ success: false });
    }
});

app.post("/save", (req, res) => {
    const { date, content } = req.body;

    let entries = JSON.parse(
        fs.readFileSync("entries.json")
    );

    entries[date] = content;

    fs.writeFileSync(
        "entries.json",
        JSON.stringify(entries, null, 2)
    );

    res.json({ success: true });
});

app.get("/entry/:date", (req, res) => {
    let entries = JSON.parse(
        fs.readFileSync("entries.json")
    );

    res.json({
        content: entries[req.params.date] || ""
    });
});

app.listen(5000, () => {
    console.log("Server running on port 5000");
});