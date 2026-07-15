python3 - <<'PY'
from pathlib import Path
import json

path = Path("games/memory-match/assets/sheet.json")

data = json.loads(path.read_text())

for key in ["image", "src", "texture", "file"]:
    if key in data:
        data[key] = "/games/memory-match/assets/sheet.svg"

path.write_text(json.dumps(data, indent=2))

print("Fixed sheet.json path")
PY
