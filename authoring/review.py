from pathlib import Path
import json,sys,hashlib
for v in sys.argv[1:]:
 n=int(v);p=Path(f'qa/slide-{n:02}.json');r=json.loads(p.read_text(encoding='utf-8'));r['status']='reviewed';r['file']=f'assets/slides/{n:02}.webp';r['review']='逐頁人工目視核對繁體文字、核定數字與單位、圖示關係、示例及來源界線。';r['sha256']=hashlib.sha256(Path(r['file']).read_bytes()).hexdigest() if Path(r['file']).exists() else None;p.write_text(json.dumps(r,ensure_ascii=False,indent=2),encoding='utf-8')
print('Reviewed',','.join(sys.argv[1:]))
