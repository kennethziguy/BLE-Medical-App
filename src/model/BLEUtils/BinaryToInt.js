import {Buffer} from 'buffer';  
import { Base64 } from 'js-base64';
import { string } from 'mathjs';



export const convertBinaryToInt = (base64)=>{

//  const bytes = base64.toByteArray(Base64);
//  const view = new DataView(bytes.buffer);
//  const value = view.getFloat32();
 if(typeof base64 === "string"){
  const binaryBuf = Buffer.from(base64,'base64');

  const ecgArrayValues = binaryBuf.toString("utf8").split(",");
  var resultRawECGArray = [];
  ecgArrayValues.forEach((ecg)=>{
    if(isNumeric(ecg) === true){
      resultRawECGArray.push(parseInt(ecg))
    }

  })

  // console.log("resultRawECGArray",resultRawECGArray)
  // const height = binaryBuf[1];
  // const down = binaryBuf[0];
  // console.log("binaryBuf.readUInt16BE()",.readUInt16BE() )
//   const intUBE =  binaryBuf.readUInt16BE();
//  if(intUBE >= 1500 && intUBE <= 2500)return intUBE ;
//  else;
  // console.log("binaryBuf", binaryBuf.readUInt16BE(0))
  return resultRawECGArray;
 }
 return undefined;
}

function isNumeric(str) {
  if (typeof str != "string") return false // we only process strings!  
  return !isNaN(str) && // use type coercion to parse the _entirety_ of the string (`parseFloat` alone does not do this)...
         !isNaN(parseFloat(str)) // ...and ensure strings of whitespace fail
}