from pathlib import Path
import json
d=Path(__file__).resolve().parent/'assets/data'
(d/'offline-data.js').write_text('window.BicMatesOffline = '+json.dumps({x.name:json.loads(x.read_text()) for x in d.glob('*.json')},ensure_ascii=False)+';\n',encoding='utf-8')
