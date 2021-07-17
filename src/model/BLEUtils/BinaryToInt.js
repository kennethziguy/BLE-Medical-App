import {Buffer} from 'buffer';  
import { Base64 } from 'js-base64';
import { string } from 'mathjs';



export const convertBinaryToInt = (base64)=>{

  // console.log("convertBinaryToInt",new Buffer.from(base64).toString());
 if(typeof base64 === 'object'){
  const binaryBuf = Buffer.from(base64,'base64');

  const ecgArrayValues = binaryBuf.toString("utf8").split(",");
  var resultRawECGArray = [];
  ecgArrayValues.forEach((ecg)=>{
    if(isNumeric(ecg) === true){
      resultRawECGArray.push(parseInt(ecg))
    }

  })
  return resultRawECGArray;
 }
 return undefined;
}

function isNumeric(str) {
  if (typeof str != "string") return false // we only process strings!  
  return !isNaN(str) && // use type coercion to parse the _entirety_ of the string (`parseFloat` alone does not do this)...
         !isNaN(parseFloat(str)) // ...and ensure strings of whitespace fail
}