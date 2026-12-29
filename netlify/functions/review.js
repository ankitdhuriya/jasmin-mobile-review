
exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: "Method not allowed" })
    };
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      throw new Error("API key not configured");
    }

    const data = JSON.parse(event.body || "{}");
    const experience = String(data.experience || "").slice(0, 1000);
    const language = ["Hindi", "Gujarati", "English"].includes(data.language)
      ? data.language
      : "Hindi";

    if (!experience.trim()) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: "Experience is required" })
      };
    }

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `Write a long, natural Google review in ${language}, based ONLY on this customer's actual experience. Do not invent facts, ratings or claims. Return only the review text.\nCustomer experience: ${experience}`
            }]
          }]
        })
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error("Gemini API request failed");
    }

    const review =
      result.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!review) throw new Error("No review generated");

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ review })
    };

  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: "Review generate nahi ho paya. Dobara try karein."
      })
    };
  }
};
