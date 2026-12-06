import threading
import torch
from fastapi import FastAPI, Request, Response
from pydantic import BaseModel
import uvicorn

app = FastAPI()

# Allow the hosted page to call this local endpoint.
# Access-Control-Allow-Private-Network is needed for Chrome's
# public-https-to-localhost requests.
CORS_HEADERS = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Private-Network": "true",
}


@app.middleware("http")
async def add_cors(request: Request, call_next):
    if request.method == "OPTIONS":
        return Response(status_code=200, headers=CORS_HEADERS)
    resp = await call_next(request)
    resp.headers.update(CORS_HEADERS)
    return resp


class ChatRequest(BaseModel):
    prompt: str
    max_new_tokens: int = 128
    temperature: float = 0.7


@app.post("/generate")
def generate_text(req: ChatRequest):
    inputs = tokenizer(req.prompt, return_tensors="pt").to(model.device)
    with torch.no_grad():
        outputs = model.generate(
            **inputs,
            max_new_tokens=req.max_new_tokens,
            do_sample=True,
            temperature=req.temperature,
        )
    text = tokenizer.decode(outputs[0], skip_special_tokens=True)
    return {"response": text}


def run_server():
    uvicorn.run(app, host="0.0.0.0", port=8000, log_level="warning")


threading.Thread(target=run_server, daemon=True).start()
print("Local endpoint running on http://127.0.0.1:8000/generate")