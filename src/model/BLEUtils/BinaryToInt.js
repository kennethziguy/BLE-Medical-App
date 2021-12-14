import {Buffer} from 'buffer';  



export const convertBinaryToInt = (rawBuffer)=>{

 if(Array.isArray(rawBuffer) && rawBuffer.length > 0){
  const binaryBuf = Buffer.from(rawBuffer,'base64');

  const ecgArrayValues = binaryBuf.toString("utf8").split(",");

  var resultRawECGArray = [];
  ecgArrayValues.forEach((ecg)=>{

    if(isNumeric(ecg) === true)
        resultRawECGArray.push(parseInt(ecg))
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
