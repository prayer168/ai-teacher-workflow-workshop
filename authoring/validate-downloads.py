from pathlib import Path
import zipfile,hashlib,json,fitz,posixpath,xml.etree.ElementTree as ET
rows=json.loads(Path('data/slides.json').read_text(encoding='utf-8'));doc=fitz.open('downloads/illustrated-80.pdf');assert len(doc)==80
for i,p in enumerate(doc):
 pics=p.get_images();assert len(pics)==1
 assert hashlib.sha256(doc.extract_image(pics[0][0])['image']).digest()==hashlib.sha256(Path(f'.build/slides/{i+1:02}.jpg').read_bytes()).digest(),i
 assert rows[i]['title'] in p.get_text(),i
 p.get_pixmap(matrix=fitz.Matrix(.5,.5)).save(f'.build/pdf-{i+1:02}.png')
z=zipfile.ZipFile('downloads/illustrated-80.pptx');ns={'a':'http://schemas.openxmlformats.org/drawingml/2006/main','p':'http://schemas.openxmlformats.org/presentationml/2006/main','r':'http://schemas.openxmlformats.org/package/2006/relationships'}
for i in range(1,81):
 rel=ET.fromstring(z.read(f'ppt/slides/_rels/slide{i}.xml.rels'));im=[r for r in rel if r.attrib['Type'].endswith('/image')];assert len(im)==1
 target=posixpath.normpath(posixpath.join('ppt/slides',im[0].attrib['Target'])).lstrip('/');assert hashlib.sha256(z.read(target)).digest()==hashlib.sha256(Path(f'.build/slides/{i:02}.jpg').read_bytes()).digest(),i
 assert f'ppt/notesSlides/notesSlide{i}.xml' in z.namelist()
print('PDF80: exact image/order/search text/render PASS; PPTX80: exact image/order and notes PASS')
