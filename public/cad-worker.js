import {readDwg,readIfc} from './cad-native.js';
self.onmessage=async({data:{type,data}})=>{
 const progress=message=>self.postMessage({progress:message});
 try{let result;if(type==='ifc'){progress('Loading Web-IFC geometry engine…');let {IfcAPI}=await import('./cad-vendor/ifc/web-ifc-api.js'),api=new IfcAPI();api.SetWasmPath(new URL('./cad-vendor/ifc/',import.meta.url).href,true);await api.Init(undefined,true);progress('Decoding IFC and placements…');result=await readIfc(api,data,progress)}
 else{progress('Loading native LibreDWG decoder…');let {LibreDwg,Dwg_File_Type}=await import('./cad-vendor/dwg/libredwg-web.js'),lib=await LibreDwg.create(new URL('./cad-vendor/dwg',import.meta.url).href);progress('Reading drawing entities and blocks…');result=await readDwg(lib,data,type==='dwg'?Dwg_File_Type.DWG:Dwg_File_Type.DXF)}
 self.postMessage({result});
 }catch(e){self.postMessage({error:e.message||String(e)})}
};
