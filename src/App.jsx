import React, { useState } from "react";
import Tesseract from "tesseract.js";
import "./style.css";

// Remove overlapping sequence between images
function mergeWithoutOverlap(a, b) {
  const max = Math.min(a.length, b.length);
  for (let size = max; size > 0; size--) {
    if (
      a.slice(a.length - size).join(",") ===
      b.slice(0, size).join(",")
    ) {
      return [...a, ...b.slice(size)];
    }
  }
  return [...a, ...b];
}

// Extract roulette numbers (0–36) from OCR text
function extractNumbers(text) {
  const nums = text.match(/\b([0-9]|[12][0-9]|3[0-6])\b/g);
  return nums ? nums.map(Number) : [];
}

export default function App() {
  const [files, setFiles] = useState([]);
  const [processing, setProcessing] = useState(false);
  const [finalNumbers, setFinalNumbers] = useState([]);

  async function processImages() {
    if (!files.length) return;

    setProcessing(true);
    let combined = [];

    for (const file of files) {
      const { data } = await Tesseract.recognize(file, "eng", {
        tessedit_char_whitelist: "0123456789",
      });

      // Screenshot layout: newest top-left → oldest bottom-right
      // OCR reads top-down, so reverse
      let nums = extractNumbers(data.text).reverse();

      combined = mergeWithoutOverlap(combined, nums);
    }

    setFinalNumbers(combined);
    setProcessing(false);
  }

  function downloadTxt() {
    const blob = new Blob([finalNumbers.join(",")], {
      type: "text/plain",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "roulette_numbers.txt";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="app">
      <h1>🎰 Roulette History Extractor</h1>

      <p>
        Upload screenshots in order <b>oldest → newest</b>
        <br />
        Each screenshot: newest top-left, oldest bottom-right
      </p>

      <input
        type="file"
        multiple
        accept="image/*"
        onChange={(e) => setFiles([...e.target.files])}
      />

      <br /><br />

      <button onClick={processImages} disabled={processing}>
        {processing ? "Processing..." : "Process Images"}
      </button>

      {finalNumbers.length > 0 && (
        <>
          <h3>Extracted Numbers</h3>
          <textarea readOnly value={finalNumbers.join(",")} />
          <br />
          <button onClick={downloadTxt}>Download TXT</button>
        </>
      )}
    </div>
  );
}
