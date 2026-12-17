from tempfile import TemporaryDirectory
from pathlib import Path
import json
import subprocess
import sys

root = Path(__file__).resolve().parent
spec = json.loads((root / "check.json").read_text(encoding="utf-8"))
command = [sys.executable if item == "{python}" else item for item in spec["command"]]
result = subprocess.run([*command, "sample.json"], cwd=root, check=True, capture_output=True, text=True)
report = json.loads(result.stdout)
assert all(report[key] == value for key, value in spec["expected"].items()), report
invalid = subprocess.run([*command, "check.json"], cwd=root, capture_output=True, text=True)
assert invalid.returncode == 2 and invalid.stderr, "Malformed input was accepted"
print("Sample and invalid input checks passed.")

with TemporaryDirectory() as directory:
    path = Path(directory) / "case.json"
    data = {'areaM2': 1, 'efficiency': 1, 'capacityL': 10, 'initialL': 5, 'days': [[8, 4], [0, 7]]}
    path.write_text(json.dumps(data), encoding="utf-8-sig")
    result = subprocess.run([*command, str(path)], cwd=root, capture_output=True, check=True, timeout=30)
    actual = json.loads(result.stdout)
    assert actual["suppliedLiters"] == 10, actual

    data.update({'efficiency': 1.1})
    path.write_text(json.dumps(data), encoding="utf-8")
    bad = subprocess.run([*command, str(path)], cwd=root, capture_output=True, timeout=30)
    assert bad.returncode == 2 and bad.stderr and not bad.stdout, bad
print("suppliedLiters and input validation passed.")
