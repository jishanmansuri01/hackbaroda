import os
from datetime import datetime
from dotenv import load_dotenv
from groq import Groq
from memory import search_memory

print("🔑 GROQ KEY LOADED:", os.getenv("GROQ_API_KEY"))
load_dotenv()


# ✅ YOUR GROQ API KEY GOES IN .env FILE LIKE THIS:
GROQ_API_KEY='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'

api_key = os.getenv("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")
print("🔑 GROQ KEY LOADED:", api_key)
client = Groq(api_key=api_key)

MODEL = "meta-llama/llama-4-scout-17b-16e-instruct"

def generate(prompt: str) -> str:
    try:
        response = client.chat.completions.create(
            model=MODEL,
            messages=[{"role": "user", "content": prompt}], 
            max_tokens=1000
        )
        return response.choices[0].message.content.strip()
    except Exception as e:
        return f"AI error: {str(e)}"


def analyze_competitor(competitor_name: str, new_content: str, old_content: str = None) -> str:
    if old_content:
        prompt = f"""
        You are a competitive intelligence agent tracking {competitor_name}.
        We detected modifications on their landing page.
        
        PREVIOUS CONTENT:
        \"\"\"{old_content[:2000]}\"\"\"
        
        NEW RECENT CONTENT:
        \"\"\"{new_content[:2000]}\"\"\"
        
        Briefly point out exact structural changes, pricing shifts, or marketing messaging adjustments under 100 words.
        """
    else:
        prompt = f"""
        Analyze this initial baseline scrape content for {competitor_name}:
        \"\"\"{new_content[:2000]}\"\"\"
        
        Summarize their primary product offering and core value proposition in a single sentence.
        """
    return generate(prompt)


def chat_with_agent(question: str, competitor_name: str = None) -> str:
    memories = search_memory(question, competitor_name, n_results=5)
    
    memory_context = ""
    if memories:
        memory_context = "RELEVANT HISTORICAL DATA FROM MEMORY:\n"
        for m in memories:
            memory_context += f"- [{m['metadata'].get('timestamp', '')}] {m['content'][:300]}\n"

    prompt = f"""
    You are an AI Competitive Intelligence Assistant tracking {competitor_name if competitor_name else 'competitors'}.
    
    {memory_context}
    
    QUESTION: "{question}"
    
    Provide a professional, direct, and helpful response based on the memory context and your analytical knowledge.
    """
    return generate(prompt)


def generate_report(competitor_name: str, events: list) -> str:
    current_today = datetime.now().strftime("%B %d, %Y")
    
    events_summary = ""
    for idx, e in enumerate(events, 1):
        events_summary += f"{idx}. [{e.get('detected_at', 'Date Unknown')}] ({e.get('event_type')}) - {e.get('description')}\n"

    prompt = f"""
    You are an expert Competitive Intelligence Compiler.
    Create an Executive Intelligence Briefing Report for {competitor_name}.
    
    TODAY'S DATE: {current_today}
    
    EVENTS LOG:
    {events_summary if events_summary else 'No events recorded yet.'}
    
    Format with:
    1. Executive Summary
    2. Key Activities Detected
    3. Strategic Implications
    4. Recommended Actions
    
    Keep it professional and concise.
    """
    return generate(prompt)