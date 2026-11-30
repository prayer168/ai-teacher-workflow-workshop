from pathlib import Path
import json,zipfile,fitz,textwrap,hashlib
from PIL import Image
root=Path('.');rows=json.loads((root/'data/slides.json').read_text(encoding='utf-8'))
assert len(rows)==80
for f in Path('assets/slides').glob('*.png'):
 if not f.with_suffix('.webp').exists() or f.stat().st_mtime>f.with_suffix('.webp').stat().st_mtime:
  Image.open(f).convert('RGB').save(f.with_suffix('.webp'),'WEBP',quality=90,method=6)
for r in rows:
 q=json.loads((root/f"qa/slide-{r['page']:02}.json").read_text(encoding='utf-8'));assert q['status']=='reviewed'
jpg=root/'.build/slides';jpg.mkdir(parents=True,exist_ok=True)
doc=fitz.open()
for r in rows:
 n=r['page'];im=Image.open(root/f'assets/slides/{n:02}.png').convert('RGB');im.save(jpg/f'{n:02}.jpg',quality=93,subsampling=0,optimize=True)
 page=doc.new_page(width=1600,height=900);page.insert_image(page.rect,filename=str(jpg/f'{n:02}.jpg'),keep_proportion=True)
 lines=[f"{n:02}/80 {r['title']}"]+textwrap.wrap(r['body'],width=70,replace_whitespace=False)
 page.insert_text((10,15),'\n'.join(lines),fontsize=9,fontname='china-t',render_mode=3)
doc.set_metadata({'title':'AI教師工作流｜80頁正式圖文簡報','author':'陳賢宗／黑熊老師','subject':'新版2026-11-30；教學用模擬資料非學生實測；自編示例'})
doc.save(root/'downloads/illustrated-80.pdf',garbage=4,deflate=True);doc.close()
with zipfile.ZipFile(root/'downloads/slide-images-80.zip','w',zipfile.ZIP_STORED) as z:
 for n in range(1,81):z.write(root/f'assets/slides/{n:02}.webp',f'{n:02}.webp')
 z.writestr('README.txt','AI教師工作流 新版2026-11-30\n80張獨立投影片圖像；頁序與網站、PDF、PPTX一致。\n原生PNG另保留在製作工作區。\n生成工具：Codex內建image_gen；內部模型版本未揭露。\n'.encode('utf-8'))
sources=json.loads((root/'data/sources.json').read_text(encoding='utf-8'))
text=['# AI教師工作流｜逐頁文字稿、來源與講師備忘','版本：2026-11-30-illustrated。80頁與網站及下載簡報同頁序。','全部學生作品、對話與介面均為自編示例或流程示意；資料為教學用模擬資料，非學生實測。']
for r in rows:
 text += [f"## {r['page']:02} {r['title']}",'### 文字稿',r['body'],'### 追問',r['question'],'### 講師備忘',r['notes'],'### 配套提示詞',r['prompt_title'],r['classroom_prompt'],'### 來源與支持界線']+[k+'：'+'；'.join(sources[k]) for k in r['sources']]
(root/'downloads/transcripts-sources-notes.md').write_text('\n\n'.join(text),encoding='utf-8')
print('PDF 80 pages; ZIP 80 images; transcripts complete')
