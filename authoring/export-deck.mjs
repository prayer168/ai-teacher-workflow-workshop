import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {Presentation,PresentationFile} from '@oai/artifact-tool';
const root=path.resolve(process.cwd());
const skill=process.env.WORKSHOP_PRESENTATION_SKILL;
const py=process.env.WORKSHOP_RUNTIME_PYTHON;
if(!skill||!py)throw Error('Provide bundled runtime paths');
const rows=JSON.parse(await fs.readFile(path.join(root,'data/slides.json'),'utf8'));
const sources=JSON.parse(await fs.readFile(path.join(root,'data/sources.json'),'utf8'));
const noteText=await fs.readFile(path.join(root,'downloads/speaker-notes.md'),'utf8');
const notes=noteText.split(/\n## \d+ /).slice(1);
const deck=Presentation.create({slideSize:{width:1600,height:900}});
for(const row of rows){
 const n=String(row.page).padStart(2,'0');
 const slide=deck.slides.add();slide.background.fill='#fffaf1';
 slide.images.add({blob:new Uint8Array(await fs.readFile(path.join(root,'.build/slides',n+'.jpg'))),contentType:'image/jpeg',alt:`第${n}頁：${row.title}`,fit:'contain',position:{left:0,top:0,width:1600,height:900}});
 slide.speakerNotes.text=[`新版圖文簡報 v2026-11-30 · ${n}/80`,row.title,row.body,notes[row.page-1]||'', '來源與支持界線：',...row.sources.map(k=>k+' '+sources[k].join(' | '))].join('\n\n');
}
await fs.mkdir(path.join(root,'.build'),{recursive:true});
const outputName=process.env.WORKSHOP_PPTX_FILENAME||'illustrated-80.pptx';
const candidate=path.join(root,'.build',outputName+'.candidate.pptx');
await(await PresentationFile.exportPptx(deck)).save(candidate);
const {finalizePresentation}=await import(pathToFileURL(path.join(skill,'container_tools/artifact_tool_utils.mjs')).href);
const result=await finalizePresentation({workspaceDir:root,candidatePath:candidate,finalPath:path.join(root,'downloads',outputName),pythonExecutable:py,integrityValidatorPath:path.join(skill,'container_tools/inspect_presentation_package_integrity.py'),layoutValidatorPath:path.join(skill,'container_tools/inspect_presentation_layout_geometry.py'),layoutArgs:['--expected-slide-size-emu','15240000,8572500'],explicitTotalSlideCount:80,requiredNativeTableOwnerSlides:[],requiredNativeChartOwnerSlides:[],verifyArtifactToolImport:true,receiptPath:path.join(root,'.build',outputName+'.validation.json')});
console.log(JSON.stringify(result));
