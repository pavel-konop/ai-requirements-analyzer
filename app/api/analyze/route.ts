import Anthropic from '@anthropic-ai/sdk';
import { NextRequest, NextResponse } from 'next/server';

const client = new Anthropic();

export async function POST(request: NextRequest) {
  const { brief } = await request.json();

  const prompt = `You are a Senior Technical Project Manager specializing in AI-first MVP development. Analyze the following client project brief and produce a structured analysis.

CLIENT BRIEF:
${brief}

Return a JSON object with this exact structure (no markdown, raw JSON only):
{
  "projectName": "suggested project name",
  "summary": "2-3 sentence executive summary",
  "mvpScope": {
    "in": ["feature 1", "feature 2", "feature 3", "feature 4"],
    "out": ["excluded feature 1", "excluded feature 2", "excluded feature 3"]
  },
  "userStories": [
    {"role": "user type", "action": "what they do", "benefit": "why it matters"},
    {"role": "user type", "action": "what they do", "benefit": "why it matters"},
    {"role": "user type", "action": "what they do", "benefit": "why it matters"}
  ],
  "techStack": {
    "frontend": "recommendation with reason",
    "backend": "recommendation with reason",
    "ai": "recommendation with reason",
    "database": "recommendation with reason",
    "hosting": "recommendation with reason"
  },
  "architecture": [
    {"layer": "layer name", "component": "component name", "description": "what it does"},
    {"layer": "layer name", "component": "component name", "description": "what it does"},
    {"layer": "layer name", "component": "component name", "description": "what it does"},
    {"layer": "layer name", "component": "component name", "description": "what it does"}
  ],
  "sprints": [
    {"sprint": 1, "name": "sprint name", "goals": ["goal 1", "goal 2"], "deliverable": "what gets shipped"},
    {"sprint": 2, "name": "sprint name", "goals": ["goal 1", "goal 2"], "deliverable": "what gets shipped"},
    {"sprint": 3, "name": "sprint name", "goals": ["goal 1", "goal 2"], "deliverable": "what gets shipped"}
  ],
  "estimation": {
    "timeline": "X weeks",
    "teamSize": "X people",
    "roles": ["role 1", "role 2", "role 3"],
    "budgetRange": "$X,000 - $X,000"
  },
  "risks": [
    {"risk": "risk description", "impact": "High/Medium/Low", "mitigation": "how to handle it"},
    {"risk": "risk description", "impact": "High/Medium/Low", "mitigation": "how to handle it"},
    {"risk": "risk description", "impact": "High/Medium/Low", "mitigation": "how to handle it"}
  ],
  "aiOpportunities": ["AI use case 1", "AI use case 2", "AI use case 3"]
}`;

  const message = await client.messages.create({
    model: 'claude-sonnet-4-5',
    max_tokens: 4000,
    messages: [{ role: 'user', content: prompt }],
  });
const content = message.content[0];
if (content.type !== 'text') throw new Error('Unexpected response type');

let jsonText = content.text;

// Extract JSON from markdown code blocks if present
const codeBlockMatch = jsonText.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
if (codeBlockMatch) {
  jsonText = codeBlockMatch[1];
}

// Handle case where Claude wraps JSON in quotes
jsonText = jsonText.trim();
if (jsonText.startsWith('"') && jsonText.endsWith('"')) {
  try {
    jsonText = JSON.parse(jsonText);
  } catch {
    // Not a quoted string, proceed as-is
  }
}

// Clean up common issues
jsonText = jsonText
  .replace(/^\uFEFF/, '') // Remove BOM
  .replace(/[\u0000-\u001F]+/g, ' ') // Replace control chars with space
  .trim();

let parsed;
try {
  parsed = JSON.parse(jsonText);
} catch (parseError) {
  console.error('JSON parse failed. Raw text:', content.text);
  console.error('Cleaned text:', jsonText);
  throw new Error(`Invalid JSON from AI: ${parseError instanceof Error ? parseError.message : 'Unknown error'}`);
}

return NextResponse.json(parsed);
}

