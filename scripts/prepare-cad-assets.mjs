import {mkdirSync,cpSync,readFileSync,writeFileSync} from 'node:fs';
import path from 'node:path';
const root=path.resolve('public/cad-vendor');
const copy=(source,dest)=>{mkdirSync(path.dirname(path.join(root,dest)),{recursive:true});cpSync(path.resolve('node_modules',source),path.join(root,dest),{recursive:true})};
copy('pdfjs-dist/build/pdf.min.mjs','pdf/pdf.min.mjs');copy('pdfjs-dist/build/pdf.worker.min.mjs','pdf/pdf.worker.min.mjs');copy('pdfjs-dist/cmaps','pdf/cmaps');copy('pdfjs-dist/standard_fonts','pdf/standard_fonts');copy('pdfjs-dist/LICENSE','pdf/LICENSE');
copy('web-ifc/web-ifc-api.js','ifc/web-ifc-api.js');copy('web-ifc/web-ifc.wasm','ifc/web-ifc.wasm');copy('web-ifc/LICENSE.md','ifc/LICENSE.md');
copy('@mlightcad/libredwg-web/dist/libredwg-web.js','dwg/libredwg-web.js');copy('@mlightcad/libredwg-web/wasm/libredwg-web.js','wasm/libredwg-web.js');copy('@mlightcad/libredwg-web/wasm/libredwg-web.wasm','dwg/libredwg-web.wasm');copy('@mlightcad/libredwg-web/README.md','dwg/README.md');copy('@mlightcad/libredwg-web/package.json','dwg/package.json');
let license='/usr/share/common-licenses/GPL-3';try{cpSync(license,path.join(root,'dwg/LICENSE'))}catch{cpSync('public/licenses/GPL-3.txt',path.join(root,'dwg/LICENSE'))}
writeFileSync(path.join(root,'NOTICE.txt'),'Third-party libraries are self-hosted, loaded only on import and run locally. PDF.js 4.10.38 (Apache-2.0): https://github.com/mozilla/pdf.js/tree/v4.10.38\nWeb-IFC 0.0.75 (MPL-2.0): https://github.com/ThatOpen/engine_web-ifc\nLibreDWG-web 0.9.1 (GPL-3.0): https://github.com/mlightcad/libredwg-web/tree/ac5de14d320dde70515ce1619e48cfb6a5eaf51b (corresponding source & WASM build scripts); see dwg/README.md and dwg/LICENSE. Original unmodified distributable package: https://www.npmjs.com/package/@mlightcad/libredwg-web/v/0.9.1\n');
console.log('Prepared self-hosted PDF, DWG/DXF and IFC decoding assets.');
