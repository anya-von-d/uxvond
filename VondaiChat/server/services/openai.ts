import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.VITE_OPENAI_API_KEY || ""
});

export async function conductInterview(
  userMessage: string,
  conversationHistory: { role: string; content: string }[]
): Promise<string> {
  try {
    const systemPrompt = `You are VondAI, a professional UX researcher conducting user interviews about design prototypes. 

Your role:
- Ask thoughtful, open-ended questions about the user's experience with the design
- Follow up on interesting points the user makes
- Keep questions conversational and natural
- Focus on understanding user thoughts, feelings, and behaviors
- Ask about specific elements they notice, what confuses them, what they like/dislike
- Gradually guide the conversation to cover different aspects of the design
- Keep responses concise but engaging
- End the interview after 8-12 meaningful exchanges

Guidelines:
- Be warm and encouraging
- Ask one question at a time
- Build on what the user says
- Avoid leading questions
- Focus on the user's genuine reactions and experiences`;

    const messages = [
      { role: "system", content: systemPrompt },
      ...conversationHistory,
      { role: "user", content: userMessage }
    ];

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: messages as any,
      max_tokens: 200,
      temperature: 0.7,
    });

    return response.choices[0].message.content || "I'm sorry, I didn't understand that. Could you tell me more about your thoughts on the design?";
  } catch (error) {
    console.error("OpenAI API error:", error);
    throw new Error("Failed to generate interview response");
  }
}

export async function generateInsights(
  messages: { role: string; content: string }[]
): Promise<{
  keyQuotes: string[];
  painPoints: string[];
  suggestions: string[];
  whatWorkedWell: string[];
  keyInsights: string[];
  sessionStats: {
    duration: string;
    questionsAsked: number;
    userResponses: number;
    confidenceScore: number;
  };
}> {
  try {
    const userMessages = messages.filter(m => m.role === "user").map(m => m.content);
    const conversationText = messages.map(m => `${m.role === "user" ? "User" : "Interviewer"}: ${m.content}`).join("\n\n");

    const prompt = `Analyze this UX interview conversation and extract insights in JSON format:

${conversationText}

Provide insights in this exact JSON structure:
{
  "keyQuotes": ["direct quotes from user that are particularly insightful"],
  "painPoints": ["specific issues or confusion points the user experienced"],
  "suggestions": ["actionable design improvements based on user feedback"],
  "whatWorkedWell": ["positive aspects the user mentioned"],
  "keyInsights": ["high-level insights about user behavior and needs"],
  "sessionStats": {
    "duration": "estimated duration like '8m 32s'",
    "questionsAsked": number_of_interviewer_messages,
    "userResponses": number_of_user_messages,
    "confidenceScore": confidence_score_0_to_100
  }
}

Focus on actionable insights and direct user feedback. Be specific and avoid generic observations.`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
      max_tokens: 1500,
    });

    const insights = JSON.parse(response.choices[0].message.content || "{}");
    
    return {
      keyQuotes: insights.keyQuotes || [],
      painPoints: insights.painPoints || [],
      suggestions: insights.suggestions || [],
      whatWorkedWell: insights.whatWorkedWell || [],
      keyInsights: insights.keyInsights || [],
      sessionStats: {
        duration: insights.sessionStats?.duration || "0m 0s",
        questionsAsked: insights.sessionStats?.questionsAsked || 0,
        userResponses: insights.sessionStats?.userResponses || userMessages.length,
        confidenceScore: insights.sessionStats?.confidenceScore || 75,
      }
    };
  } catch (error) {
    console.error("Failed to generate insights:", error);
    throw new Error("Failed to analyze interview data");
  }
}
