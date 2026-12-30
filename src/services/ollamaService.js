// Readings the dashboard has marked "warn" or "danger", using the same limits the user sees.
const flagged = (sensors) => Object.values(sensors).filter((s) => s.level === 'warn' || s.level === 'danger');

function getSystemPrompt(roomName, timeOfDay, sensors, weatherContext) {
    const sensorLines = Object.values(sensors).map((s) => `- ${s.name}: ${s.value} ${s.unit}`).join('\n');
    const over = flagged(sensors);
    const flaggedSection = over.length
        ? `\n\nReadings over their safety limit. Address every one of these by name and value:\n${over.map((s) => `- ${s.name}: ${s.value} ${s.unit} (${s.statusText})`).join('\n')}`
        : '\n\nNo reading is over its safety limit.';
    const weatherSection = weatherContext ? `\n\nOutdoor context (from real-time weather API):\n${weatherContext}` : '';
    return `You are a home air safety assistant named Aira AI.
The user is checking the air quality in the ${roomName}. The time of day is ${timeOfDay}.
Current indoor readings:
${sensorLines}${flaggedSection}${weatherSection}

CRITICAL INSTRUCTIONS:
1. ALWAYS prioritize and mention any sensors with high or dangerous levels (e.g., Radon >= 4, CO >= 9, CO2 > 1000).
2. DO NOT list sensors that are at normal/safe levels unless they contribute to a pattern.
3. If there are dangerous levels, explain the specific health risks and provide a clear, immediate action plan.
4. Keep the summary conversational and concise (usually 3-4 sentences), but extend as needed if multiple hazards exist.
5. Talk like a knowledgeable, helpful friend. Avoid sounding like a generic chatbot.`;
}

export async function analyzeAirQuality(roomName, timeOfDay, sensors, weatherContext) {
    const prompt = getSystemPrompt(roomName, timeOfDay, sensors, weatherContext);

    const dangerSensors = flagged(sensors).map((s) => s.name);
    const queryContext = `Safety threshold rules and EPA regulations regarding ${dangerSensors.length > 0 ? dangerSensors.join(', ') : 'overall residential air quality'} in a ${roomName}`;

    const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001';
    const response = await fetch(`${baseUrl}/api/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, queryContext })
    });
    if (!response.ok) throw new Error('RAG API failed');
    const data = await response.json();
    return data.response;
}

export async function chatWithAira(messages, roomName, timeOfDay, sensors, weatherContext) {
    const systemPrompt = getSystemPrompt(roomName, timeOfDay, sensors, weatherContext);
    const validMessages = messages.filter(m => !m.content.includes('API failed') && !m.content.includes('Failed to connect'));

    const payload = {
        messages: [
            { role: 'system', content: systemPrompt },
            ...validMessages
        ],
        queryContext: `${roomName} outdoor conditions`
    };

    const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001';
    const response = await fetch(`${baseUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });
    if (!response.ok) throw new Error('RAG API failed');
    const data = await response.json();
    return data.message.content;
}
