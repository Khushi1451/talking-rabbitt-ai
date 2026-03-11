const express = require("express")
const cors = require("cors")
const multer = require("multer")
const csv = require("csv-parser")
const fs = require("fs")

const app = express()

app.use(cors())
app.use(express.json())

let salesData = []

const upload = multer({
  dest: "uploads/",
  fileFilter: (req, file, cb) => {

    if (
      file.mimetype === "text/plain" ||
      file.mimetype === "text/csv"
    ) {
      cb(null, true)
    } else {
      cb(new Error("Only TXT or CSV files allowed"))
    }

  }
})

app.post("/upload", upload.single("file"), (req, res) => {

  const filePath = req.file.path
  salesData = []

  fs.createReadStream(filePath)
    .pipe(csv({ separator: "," }))
    .on("data", (row) => {

      row.Revenue = Number(row.Revenue)
      salesData.push(row)

    })
    .on("end", () => {

      res.json({
        message: "File uploaded successfully",
        rows: salesData.length
      })

    })

})

app.post("/query", (req, res) => {

  const question = req.body.question.toLowerCase()

  if (question.includes("revenue") && question.includes("region")) {

    const regionRevenue = {}

    salesData.forEach(r => {

      if (!regionRevenue[r.Region])
        regionRevenue[r.Region] = 0

      regionRevenue[r.Region] += r.Revenue

    })

    let topRegion = ""
    let max = 0

    Object.keys(regionRevenue).forEach(region => {

      if (regionRevenue[region] > max) {
        max = regionRevenue[region]
        topRegion = region
      }

    })

    res.json({
      answer: `Highest revenue region is ${topRegion} with ${max}`,
      chart: regionRevenue
    })

  } else if (question.includes("product")) {

    const productRevenue = {}

    salesData.forEach(r => {

      if (!productRevenue[r.Product])
        productRevenue[r.Product] = 0

      productRevenue[r.Product] += r.Revenue

    })

    res.json({
      answer: "Revenue by product",
      chart: productRevenue
    })

  } else {

    res.json({
      answer: "Try asking: Which region has highest revenue?"
    })

  }

})

app.listen(5000, () => {

  console.log("Server running on port 5000")

})