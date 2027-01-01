export const CAD_LIMIT=45*1024*1024
export function validateCAD(name,buffer){
 const ext=name.split('.').at(-1).toLowerCase()
 if(!['pdf','dwg','dxf','ifc'].includes(ext))throw Error('Choose a PDF, DWG, DXF or IFC file.')
 if(!buffer.byteLength||buffer.byteLength>CAD_LIMIT)throw Error('CAD file must be between 1 byte and 45 MB.')
 const head=new TextDecoder('latin1').decode(new Uint8Array(buffer,0,Math.min(8192,buffer.byteLength)))
 const valid=ext==='pdf'?head.slice(0,1024).includes('%PDF-'):ext==='dwg'?/^AC10[0-9]{2}/.test(head):ext==='ifc'?/^\s*ISO-10303-21\s*;/i.test(head.replace(/^ï»¿/,'')):head.startsWith('AutoCAD Binary DXF')||/\bSECTION\b/i.test(head)
 if(!valid)throw Error('The file content does not match its '+ext.toUpperCase()+' extension or is unsupported/corrupted.')
 return ext
}
