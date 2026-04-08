const express = require("express")
const cors = require("cors")
const { connectDB } = require("./db")

const laureatesRoutes = require("./routes/laureates")

const app = express()

app.use(cors())
app.use(express.json())

app.use("/api/laureates", laureatesRoutes)

const PORT = 5000

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log("Server running on port", PORT)
  })
})