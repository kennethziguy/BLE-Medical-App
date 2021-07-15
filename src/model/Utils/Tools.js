//Returns true if two js objects are equal
export const isEqual = (...objects) => objects.every(obj => JSON.stringify(obj) === JSON.stringify(objects[0]));

export const convertTimestampsToDays =(startTime,endTime)=>{
    return parseInt((endTime - startTime)/(1000 * 60 * 60 * 24))
}

export const convertTimestampsToHours =(startTime,endTime)=>{
    return parseInt(Math.abs(endTime - startTime)/(1000 * 60 * 60) % 24)
}

export const convertTimestampsToMinutes =(startTime,endTime)=>{
    return parseInt(Math.abs(endTime - startTime) / (1000 * 60) % 60)
}

export const convertTimestampsToSeconds=(startTime,endTime)=>{
    return parseInt(Math.abs(endTime - startTime)/1000 % 60)
}
