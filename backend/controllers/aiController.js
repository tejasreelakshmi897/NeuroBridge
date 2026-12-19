const {
  adaptLearningContent
} = require("../services/geminiService");

const allowedModes = [
  "simplify",
  "steps",
  "vocabulary",
  "concepts",
  "examples"
];

async function adaptContent(req, res) {

  try {

    const { text, mode = "simplify" } =
      req.body || {};

    if (
      typeof text !== "string" ||
      !text.trim()
    ) {

      return res.status(400).json({
        success: false,
        message: "Please provide textbook content."
      });
    }

    if (text.length > 15000) {

      return res.status(400).json({
        success: false,
        message:
          "Please select a shorter section of text."
      });
    }

    if (!allowedModes.includes(mode)) {

      return res.status(400).json({
        success: false,
        message: "Invalid adaptation mode."
      });
    }

    const adaptedContent =
      await adaptLearningContent(
        text.trim(),
        mode
      );

    return res.status(200).json({

      success: true,

      mode,

      originalContent: text.trim(),

      adaptedContent,

      generatedAt: new Date().toISOString(),

      reviewRequired: true
    });

  } catch (error) {
    console.error("Error status:", error.status);
console.error("Error name:", error.name);
console.error("Error message:", error.message);


    if (Number(error.status) === 429) {

      return res.status(429).json({
        success: false,
        message:
          "AI usage limit reached. Please try again later."
      });
    }

    return res.status(500).json({

      success: false,

      message:
        "Unable to adapt the content. Check the AI configuration or try again later."
    });
  }
}

module.exports = {
  adaptContent
};