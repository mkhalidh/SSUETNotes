const fetch = require("node-fetch");

// Replace with your actual token
const token = "YOUR_AUTH_TOKEN_HERE";

const testUpload = async () => {
  try {
    const response = await fetch(
      "http://localhost:5000/api/content-management/upload",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: "Introduction to Software Engineering",
          description:
            "Comprehensive guide to software engineering fundamentals",
          category: "theory",
          university: "000000000000000000000000",
          technology: "Software Engineering",
          semester: "3",
          subject: "Software Engineering",
          tags: ["programming", "software", "engineering"],
        }),
      }
    );

    const data = await response.json();
    console.log("Response:", data);
  } catch (error) {
    console.error("Error:", error);
  }
};

testUpload();
