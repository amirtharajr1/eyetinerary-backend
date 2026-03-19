from openai import OpenAI

# 1. We tell the agent to talk to your local LM Studio server, NOT the internet
client = OpenAI(base_url="http://localhost:1234/v1", api_key="lm-studio")

print("Agent is thinking... (Watch your LM Studio server logs!)\n")

# 2. We give the agent its instructions
response = client.chat.completions.create(
  model="qwen3-4b-2507",
  messages=[
    {"role": "system", "content": "You are an expert backend Python developer. Output ONLY valid Python code, no conversational text."},
    {"role": "user", "content": "Write a short Python script that connects to a SQLite database and creates a table for Eyetinerary. The table must have a column specifically designed to store timestamps."}
  ],
  temperature=0.2, # Low temperature so it writes strict, accurate code
)

# 3. Output the code to your VS Code terminal
print("--- Agent Code Output ---")
print(response.choices[0].message.content)