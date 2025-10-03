from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from pydantic import BaseModel
import torch
from transformers import pipeline
import soundfile as sf
import numpy as np
import os

app = FastAPI()

device = "cuda" if torch.cuda.is_available() else "cpu"
generator = pipeline("text-to-audio", model="facebook/musicgen-small", device=device)

class MusicPrompt(BaseModel):
    prompt: str  # текстовий опис
    duration: int = 30  # тривалість у секундах

@app.post("/generate")
def generate_music(prompt: MusicPrompt):
    try:
        audio_dict = generator(prompt.prompt, forward_params={"do_sample": True, "max_new_tokens": prompt.duration * 50})
        print(f"DEBUG: audio_dict type: {type(audio_dict)}")
        print(f"DEBUG: audio_dict content: {audio_dict}")
        if isinstance(audio_dict, tuple) and len(audio_dict) == 2:
            audio, rate = audio_dict
        elif isinstance(audio_dict, dict):
            audio = audio_dict.get("audio")
            rate = audio_dict.get("sampling_rate")
        else:
            raise RuntimeError("Невідомий формат відповіді від генератора")
        if hasattr(audio, 'ndim') and audio.ndim == 3:
            audio = np.squeeze(audio)
        filename = "generated.wav"
        sf.write(filename, audio, rate)  # Правильний порядок: file, data, samplerate
        return {"file": filename, "message": "Music generated successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get('/download/{filename}')
def download_file(filename: str):
    file_path = f'./{filename}'
    return FileResponse(file_path, media_type='audio/wav', filename=filename)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
