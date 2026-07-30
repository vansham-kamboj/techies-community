const fs = require("fs");

async function testUpload() {
  const buffer = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
    "base64"
  );
  
  const blob = new Blob([buffer], { type: "image/png" });
  
  const formData = new FormData();
  formData.append("file", blob, "test.png");
  
  try {
    const res = await fetch("http://localhost:3000/api/test-upload", {
      method: "POST",
      body: formData
    });
    console.log("Status:", res.status);
    const text = await res.text();
    console.log("Response:", text);
  } catch (e) {
    console.error(e);
  }
}

testUpload();
