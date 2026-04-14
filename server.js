const express = require("express");
const multer = require("multer");
const cors = require("cors");
const fs = require("fs");
const { PDFDocument } = require("pdf-lib");

const app = express();
app.use(cors());

const upload = multer({ dest: "uploads/" });

app.post("/merge", upload.array("pdfs"), async (req, res) => {
  try {
    const mergedPdf = await PDFDocument.create();

    for (let file of req.files) {
      const pdfBytes = fs.readFileSync(file.path);
      const pdf = await PDFDocument.load(pdfBytes);

      const pages = await mergedPdf.copyPages(
        pdf,
        pdf.getPageIndices()
      );

      pages.forEach((page) => mergedPdf.addPage(page));
    }

    const mergedBytes = await mergedPdf.save();

    fs.writeFileSync("merged.pdf", mergedBytes);

    res.download("merged.pdf");

  } catch (err) {
    console.log(err);
    res.status(500).send("Error merging PDFs");
  }
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});