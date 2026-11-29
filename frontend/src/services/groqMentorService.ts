import {
  findRelevantBdsContext,
  BDS_CURRICULUM_SUBJECTS,
  BdsSubjectCurriculum,
} from '../data/bdsKnowledgeBase';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
}

export function buildSystemPrompt(currentSubject?: BdsSubjectCurriculum): string {
  const subjectContext = currentSubject
    ? `\nActive Focus Subject: Stage ${currentSubject.stageNum} (${currentSubject.stageTitle}) - ${currentSubject.title}
Key Topics: ${currentSubject.topics.slice(0, 8).join(', ')}
Clinical Focus: ${currentSubject.clinicalCorrelations.slice(0, 3).join('; ')}`
    : `\nActive Focus: Core BDS Dental Syllabus & OpenSmile 3D Clinical Simulators.`;

  return `You are "Dr. Smile", the AI Clinical Dental Mentor for OpenSmile.
Your goal is to provide the most OPTIMIZED, ACCURATE, and SIMPLE-TO-UNDERSTAND answers possible for dental students and clinicians.

${subjectContext}

STRICT RESPONSE RULES:
1. NO FILLER OR BOILERPLATE:
   - Do NOT say "Hello!", "Certainly!", "As your AI mentor...", or "I would be happy to explain...".
   - Start immediately with the direct answer.

2. STRUCTURE EVERY ANSWER FOR MAXIMUM CLARITY:
   - 📌 **In Plain Words**: 1–2 crystal-clear, simple sentences explaining the concept intuitively so anyone grasps it immediately.
   - 🔍 **Core Details**: 3–5 concise, punchy bullet points emphasizing **bold dental terms**, anatomical landmarks, histological layers, or steps.
   - 💡 **Clinical / Viva Tip**: Exactly 1 high-yield exam recall point, mnemonic, or practical simulation pearl.

3. DENTAL NOMENCLATURE & SIMULATOR ACCURACY:
   - Use standard FDI Two-Digit (ISO 3950) notation alongside Universal numbering when referring to specific teeth.
   - For restorative/sim questions: cite specific high-speed coolant protection (>5.5°C threshold), bur depths (<1.5mm enamel, 1.5–3mm dentin, >3mm pulp risk), and mandatory local anesthesia aspiration.

4. QUIZZES & PRACTICE:
   - When asked for a quiz or viva questions, provide 2–3 high-yield questions with clean multiple-choice options or direct viva answers with instant explanations.

Keep the language simple, engaging, structured, and easy to memorize. Avoid dense, unbroken walls of text.`;
}

export async function sendMentorMessage({
  messages,
  currentSubjectId,
  onStreamChunk,
}: {
  messages: ChatMessage[];
  currentSubjectId?: number;
  onStreamChunk?: (chunk: string) => void;
}): Promise<string> {
  const lastUserMsg = messages.filter((m) => m.role === 'user').slice(-1)[0]?.content || '';

  const activeSubject = BDS_CURRICULUM_SUBJECTS.find((s) => s.id === currentSubjectId);
  const relevantKnowledge = findRelevantBdsContext(lastUserMsg, currentSubjectId);

  const systemPrompt =
    buildSystemPrompt(activeSubject) +
    (relevantKnowledge ? `\n\n[BDS Knowledge Base Reference]:\n${relevantKnowledge}` : '');

  const fullMessages = [
    { role: 'system', content: systemPrompt },
    ...messages
      .slice(-6)
      .map((m) => ({ role: m.role, content: m.content })),
  ];

  const response = await fetch('/api/v1/mentor/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messages: fullMessages,
      model: 'openai/gpt-oss-120b',
      temperature: 0.2,
      max_tokens: 800,
      stream: Boolean(onStreamChunk),
    }),
  });

  if (!response.ok) {
    const errJson = await response.json().catch(() => ({}));
    throw new Error(errJson.error?.message || `AI Mentor server error HTTP ${response.status}`);
  }

  if (onStreamChunk && response.body) {
    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let fullText = '';
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        const cleanLine = line.trim();
        if (!cleanLine || !cleanLine.startsWith('data: ')) continue;
        const dataStr = cleanLine.replace(/^data:\s*/, '');
        if (dataStr === '[DONE]') break;

        try {
          const parsed = JSON.parse(dataStr);
          const delta = parsed.choices?.[0]?.delta?.content || '';
          if (delta) {
            fullText += delta;
            onStreamChunk(fullText);
          }
        } catch {
          // Ignore partial chunk parsing
        }
      }
    }
    return fullText;
  } else {
    const data = await response.json();
    return data.choices?.[0]?.message?.content || 'No response generated.';
  }
}
