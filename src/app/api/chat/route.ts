import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { message } = await request.json();

    // Basic mock logic for the AI Coaching Assistant
    let responseText = "I'm your AI coaching assistant. I'm here to help you with your fitness journey! How can I assist you today?";

    const lowerMsg = message.toLowerCase();
    
    if (lowerMsg.includes("hello") || lowerMsg.includes("hi")) {
      responseText = "Hello there! Ready to crush some goals?";
    } else if (lowerMsg.includes("workout") || lowerMsg.includes("exercise")) {
      responseText = "Consistency is key in any workout program. Make sure you're warming up properly and focusing on form!";
    } else if (lowerMsg.includes("diet") || lowerMsg.includes("food") || lowerMsg.includes("nutrition")) {
      responseText = "Nutrition is critical. Aim for a balanced intake of protein, complex carbs, and healthy fats. Remember to stay hydrated!";
    } else if (lowerMsg.includes("tired") || lowerMsg.includes("sore")) {
      responseText = "Listen to your body. Active recovery and proper sleep are just as important as the workouts themselves.";
    } else if (lowerMsg.includes("coach")) {
      responseText = "Your coach is monitoring your progress! If you need specific programming adjustments, let them know through your check-ins.";
    } else if (lowerMsg.includes("client")) {
      responseText = "I'm here to help manage clients. Remind them to log their workouts and stay consistent!";
    }

    // Simulate AI processing delay
    await new Promise(resolve => setTimeout(resolve, 800));

    return NextResponse.json({ reply: responseText });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to process chat message' }, { status: 500 });
  }
}
