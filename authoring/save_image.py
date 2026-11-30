from pathlib import Path
import json,sys,shutil,datetime
ROOT=Path(__file__).resolve().parents[1]
page=int(sys.argv[1]);src=Path(sys.argv[2]);assert 1<=page<=80 and src.is_file()
dst=ROOT/f'assets/slides/{page:02d}.png'
if dst.exists():
 archive=ROOT.parent/'image-revisions';archive.mkdir(exist_ok=True);shutil.copy2(dst,archive/f'{page:02d}-{datetime.datetime.now().strftime("%H%M%S")}.png')
shutil.copy2(src,dst)
from PIL import Image
Image.open(dst).convert("RGB").save(dst.with_suffix(".webp"),"WEBP",quality=90,method=6)
(ROOT/f'qa/slide-{page:02d}.json').write_text(json.dumps({'page':page,'status':'pending_visual_review','tool':'built-in image_gen','model_version':'not disclosed','file':f'assets/slides/{page:02d}.png','review':None},ensure_ascii=False,indent=2),encoding='utf-8')
print(f'Saved {page:02d}')
