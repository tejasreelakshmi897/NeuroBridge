const {
  analyzeAccessibility
} = require("../services/barrierAIService");

async function analyzeMaterial(req, res) {

  try {

    const { text } = req.body || {};

    // Validate learning material

    if (
      typeof text !== "string" ||
      !text.trim()
    ) {

      return res.status(400).json({

        success: false,

        message: "Please provide learning material."

      });
    }

    if (text.length > 15000) {

      return res.status(400).json({

        success: false,

        message:
          "Learning material must be under 15000 characters."

      });
    }

    // Generate AI accessibility analysis

    const analysis =
      await analyzeAccessibility(text.trim());

    // Return structured report

    return res.status(200).json({

      success: true,

      originalContent: text.trim(),

      analysis,

      generatedAt: new Date().toISOString(),

      reviewRequired: true

    });

  } catch (error) {

    console.error(
      "BarrierLens AI error:",
      error.status || error.name
    );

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
        "Unable to analyze learning material. Please try again."

    });
  }
}

module.exports = {
  analyzeMaterial
};