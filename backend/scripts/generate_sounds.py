"""Generate realistic dental surgical sound effects via ElevenLabs Sound Generation API.

Reads ELEVENLABS_API_KEY from the process environment or local `.env` file (never commit `.env`).
Outputs loopable and one-shot `.mp3` files into `public/audio/`.
"""

from __future__ import annotations

import json
import os
import time
import urllib.error
import urllib.request
from pathlib import Path

API_URL = "https://api.elevenlabs.io/v1/sound-generation"

SOUND_SPECS: list[dict[str, object]] = [
    {
        "name": "diamond_bur",
        "text": "High-speed dental air turbine diamond bur handpiece whining and grinding cleanly on hard tooth enamel in a sterile clinic, close-up Foley, steady continuous pitch, no background music or voices",
        "duration_seconds": 3.5,
        "loop": True,
        "prompt_influence": 0.5,
    },
    {
        "name": "excavator",
        "text": "Fine stainless steel dental excavator hand instrument gently scraping and scratching calcified tooth cavity surface, crisp close-up macro Foley, no voice, no background ambience",
        "duration_seconds": 3.0,
        "loop": True,
        "prompt_influence": 0.5,
    },
    {
        "name": "suction",
        "text": "Dental surgical saliva ejector vacuum suctioning wet liquid continuously with soft airy slurp, steady close-up clinical Foley, no speech",
        "duration_seconds": 3.5,
        "loop": True,
        "prompt_influence": 0.5,
    },
    {
        "name": "syringe_draw",
        "text": "Close-up medical syringe plunger slowly drawing clear liquid medicine up from a small rubber-stoppered glass anesthesia vial, subtle liquid draw suction sound, sterile Foley, no speech",
        "duration_seconds": 2.5,
        "loop": True,
        "prompt_influence": 0.5,
    },
    {
        "name": "syringe_inject",
        "text": "Gentle slow medical local anesthetic liquid injection push and subtle soft tissue fluid hiss, macro clinical Foley, very clean, no voice",
        "duration_seconds": 2.5,
        "loop": True,
        "prompt_influence": 0.5,
    },
    {
        "name": "bleed_ooze",
        "text": "Wet liquid blood droplet dripping gently and soft moist organic squelch, crisp close-up macro Foley, no music or voice",
        "duration_seconds": 1.5,
        "loop": False,
        "prompt_influence": 0.5,
    },
    {
        "name": "flinch_pain",
        "text": "Short sudden sharp human patient pain wince and quick muffled intake of breath in a dental chair, natural close-up reaction, no background noise",
        "duration_seconds": 1.2,
        "loop": False,
        "prompt_influence": 0.55,
    },
    {
        "name": "nerve_shock",
        "text": "Sudden sharp painful tooth nerve sting followed by brief crisp medical alert tone, clean Foley, no music",
        "duration_seconds": 1.2,
        "loop": False,
        "prompt_influence": 0.5,
    },
    {
        "name": "caries_pop",
        "text": "Tiny crisp calcified dental decay crumb scraping loose with light click, very short macro Foley, clean",
        "duration_seconds": 0.6,
        "loop": False,
        "prompt_influence": 0.55,
    },
    {
        "name": "tool_select",
        "text": "Crisp stainless steel dental surgical instrument picked up from sterile metal tray, light clean metallic tap Foley",
        "duration_seconds": 0.6,
        "loop": False,
        "prompt_influence": 0.55,
    },
    {
        "name": "bottle_place",
        "text": "Small glass anesthetic medicine vial set down gently onto a sterile stainless metal tray, crisp short Foley",
        "duration_seconds": 0.7,
        "loop": False,
        "prompt_influence": 0.55,
    },
    {
        "name": "anesthesia_ready",
        "text": "Calm clean dual-tone hospital medical monitor chime indicating anesthetic readiness, gentle soft electronic tone",
        "duration_seconds": 1.2,
        "loop": False,
        "prompt_influence": 0.5,
    },
    {
        "name": "coma_alarm",
        "text": "Urgent critical hospital patient monitor warning pulse alarm repeating steadily, clean medical electronics",
        "duration_seconds": 2.0,
        "loop": True,
        "prompt_influence": 0.55,
    },
    {
        "name": "prophy_polish",
        "text": "Gentle low-speed rotary dental rubber polishing prophy handpiece buffing tooth enamel in a sterile clinic, steady soft whir, no voice or music",
        "duration_seconds": 3.0,
        "loop": True,
        "prompt_influence": 0.5,
    },
    {
        "name": "barrier_place",
        "text": "Crisp medical dental liquid gingival barrier syringe application click and quick light tack beep, clean studio Foley",
        "duration_seconds": 0.8,
        "loop": False,
        "prompt_influence": 0.55,
    },
    {
        "name": "whitening_gel",
        "text": "Soft close-up viscous cooling dental bleaching gel brushed gently across smooth tooth enamel, subtle moist dab, clean Foley",
        "duration_seconds": 2.5,
        "loop": True,
        "prompt_influence": 0.5,
    },
    {
        "name": "uv_light",
        "text": "Steady clean medical dental UV LED curing lamp soft high-tech electronic hum and quiet cooling fan buzz, sterile clinic",
        "duration_seconds": 3.0,
        "loop": True,
        "prompt_influence": 0.5,
    },
    {
        "name": "etch_bond",
        "text": "Delicate dental micro-brush applicator stippling thin adhesive bonding liquid inside a small tooth cavity, soft macro Foley",
        "duration_seconds": 2.5,
        "loop": True,
        "prompt_influence": 0.5,
    },
    {
        "name": "composite_pack",
        "text": "Smooth stainless steel dental condenser pressing and sculpting putty composite filling inside a tooth, light crisp metallic tap and press, macro Foley",
        "duration_seconds": 2.5,
        "loop": True,
        "prompt_influence": 0.5,
    },
    {
        "name": "cure_complete",
        "text": "Clean short dental LED curing light cycle complete beep chime, crisp medical electronics",
        "duration_seconds": 0.8,
        "loop": False,
        "prompt_influence": 0.55,
    },
    {
        "name": "op_complete",
        "text": "Pleasant uplifting short clinical simulation success chime two-note chord, clean UI confirmation",
        "duration_seconds": 1.2,
        "loop": False,
        "prompt_influence": 0.5,
    },
    {
        "name": "elevator_luxate",
        "text": "Fine stainless steel dental root elevator gently levering and creaking a loose molar inside tooth socket bone, subtle periodontal fiber snap and crisp metallic creak, close-up clinical Foley, no music or voice",
        "duration_seconds": 2.8,
        "loop": True,
        "prompt_influence": 0.5,
    },
    {
        "name": "forceps_extract",
        "text": "Stainless steel dental extraction forceps firmly gripping and rocking a loosened molar tooth free from gum socket with wet periodontal release sound, close-up surgical Foley, clean, no voice",
        "duration_seconds": 2.8,
        "loop": True,
        "prompt_influence": 0.5,
    },
    {
        "name": "tooth_extract_pop",
        "text": "Crisp wet organic suction pop and light bone release snap as an extracted tooth lifts free from a dental socket, macro surgical Foley, clean, no voice",
        "duration_seconds": 0.9,
        "loop": False,
        "prompt_influence": 0.55,
    },
    {
        "name": "tray_drop",
        "text": "Extracted hard molar tooth dropped onto a sterile brushed stainless steel surgical tray, crisp resonant metallic clink and short rattle, close-up studio Foley, no voice",
        "duration_seconds": 1.0,
        "loop": False,
        "prompt_influence": 0.6,
    },
    {
        "name": "tooth_place",
        "text": "Pristine ceramic dental replacement tooth seating snugly with a clean soft wet clinical press and crisp click into an empty gum socket, close-up Foley, no voice",
        "duration_seconds": 1.0,
        "loop": False,
        "prompt_influence": 0.55,
    },
    {
        "name": "implant_torque",
        "text": "Precision stainless steel dental prosthetic torque driver ratcheting with crisp rhythmic mechanical clicks as a replacement tooth locks securely into place, macro clinical Foley, no voice",
        "duration_seconds": 2.5,
        "loop": True,
        "prompt_influence": 0.55,
    },
    {
        "name": "ortho_paste_brush",
        "text": "Soft sterile dental micro-brush delicately swabbing and dabbing smooth orthodontic bonding adhesive paste across dry tooth enamel margin, close-up clinical Foley, no voice",
        "duration_seconds": 2.4,
        "loop": True,
        "prompt_influence": 0.5,
    },
    {
        "name": "bracket_snap",
        "text": "Fine stainless steel orthodontic bracket placement tweezers releasing with a tiny crisp metallic lock snap against tooth enamel, close-up clinical Foley, no music or voice",
        "duration_seconds": 0.7,
        "loop": False,
        "prompt_influence": 0.6,
    },
    {
        "name": "wire_thread",
        "text": "Thin springy metallic titanium orthodontic archwire gliding smoothly through miniature metal bracket slots and locking with a subtle bright ping, close-up Foley, no voice",
        "duration_seconds": 1.4,
        "loop": False,
        "prompt_influence": 0.55,
    },
    {
        "name": "spring_attach",
        "text": "Miniature stainless orthodontic coil spring stretched taut and hooking cleanly with a crisp metallic twang and tiny click onto a bracket pin, macro Foley, no voice",
        "duration_seconds": 0.8,
        "loop": False,
        "prompt_influence": 0.6,
    },
    {
        "name": "ortho_timelapse_tick",
        "text": "Subtle gentle modern medical UI clock tick click crisp clean confirmation, ultra short minimal interface sound",
        "duration_seconds": 0.5,
        "loop": False,
        "prompt_influence": 0.55,
    },
]


def load_api_key(repo_root: Path) -> str:
    env_key = os.environ.get("ELEVENLABS_API_KEY", "").strip()
    if env_key:
        return env_key

    for env_file in (
        repo_root / ".env",
        repo_root / "frontend" / ".env",
        repo_root / "backend" / ".env",
    ):
        if env_file.exists():
            for raw_line in env_file.read_text(encoding="utf-8").splitlines():
                line = raw_line.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                k, v = line.split("=", 1)
                if k.strip() == "ELEVENLABS_API_KEY":
                    return v.strip().strip('"').strip("'")

    raise RuntimeError("ELEVENLABS_API_KEY not found in environment or .env")


def generate_clip(api_key: str, spec: dict[str, object], out_path: Path) -> None:
    payload = json.dumps(
        {
            "text": spec["text"],
            "duration_seconds": spec["duration_seconds"],
            "loop": spec["loop"],
            "prompt_influence": spec["prompt_influence"],
            "model_id": "eleven_text_to_sound_v2",
        }
    ).encode("utf-8")

    req = urllib.request.Request(
        API_URL,
        data=payload,
        method="POST",
        headers={
            "xi-api-key": api_key,
            "Content-Type": "application/json",
            "Accept": "audio/mpeg",
        },
    )

    last_err: Exception | None = None
    audio_bytes = b""
    for attempt in range(1, 5):
        try:
            with urllib.request.urlopen(req, timeout=45) as resp:
                audio_bytes = resp.read()
            break
        except urllib.error.HTTPError as exc:
            body = exc.read().decode("utf-8", errors="replace")
            if exc.code in (429, 500, 502, 503, 504) and attempt < 4:
                time.sleep(2 * attempt)
                continue
            raise RuntimeError(f"ElevenLabs HTTP {exc.code} for {spec['name']}: {body}") from exc
        except (urllib.error.URLError, TimeoutError, OSError) as exc:
            last_err = exc
            if attempt < 4:
                print(f"Retrying {spec['name']} (attempt {attempt + 1}/4) after: {exc}")
                time.sleep(2 * attempt)
                continue
            raise RuntimeError(f"Network timeout for {spec['name']}: {last_err}") from last_err

    if len(audio_bytes) < 512:
        raise RuntimeError(f"Unexpected tiny response ({len(audio_bytes)} bytes) for {spec['name']}")

    out_path.write_bytes(audio_bytes)
    print(f"Generated {out_path.name} ({len(audio_bytes):,} bytes)")


def main() -> None:
    repo_root = Path(__file__).resolve().parent.parent.parent
    frontend_public = repo_root / "frontend" / "public"
    out_dir = (
        frontend_public / "audio"
        if frontend_public.exists()
        else repo_root / "public" / "audio"
    )
    out_dir.mkdir(parents=True, exist_ok=True)
    api_key = load_api_key(repo_root)

    for spec in SOUND_SPECS:
        name = str(spec["name"])
        target = out_dir / f"{name}.mp3"
        if target.exists() and target.stat().st_size > 1024:
            print(f"Skipping existing {target.name} ({target.stat().st_size:,} bytes)")
            continue
        generate_clip(api_key, spec, target)


if __name__ == "__main__":
    main()
