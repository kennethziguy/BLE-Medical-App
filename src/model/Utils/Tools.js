import moment from "moment";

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
export function sortByDescendingOrder(result = []){
   return result.sort((a, b) => b.start_time - a.start_time)
}
function comparableTimeStamp(timestamp){
    const date = new Date(timestamp);
    date.setHours(0);
    date.setMinutes(0)
    date.setSeconds(0)
    date.setMilliseconds(0)
    return date.getTime()
}
function binarySearch ( arr = [],timestamp,resutt = [],start = 0,end = arr.length - 1){
    let middle = Math.floor((start + end)/2)
     

    if(start > end){

        return sortByDescendingOrder(resutt)
    }
    if(comparableTimeStamp(arr[middle].start_time) === comparableTimeStamp(timestamp)){

        resutt.push(arr[middle])
        let midToRight = middle + 1;
        let midToLeft = middle - 1;
        while(arr[midToLeft] !== undefined && (comparableTimeStamp(arr[midToLeft].start_time) === comparableTimeStamp(timestamp))){
            resutt.unshift(arr[midToLeft])
            midToLeft = midToLeft - 1;
        }
        while(arr[midToRight] !== undefined && (comparableTimeStamp(arr[midToRight].start_time) === comparableTimeStamp(timestamp))){
            resutt.push(arr[midToRight])
            midToRight = midToRight + 1;

        }
        
        return sortByDescendingOrder(resutt)
    }

    if(comparableTimeStamp(arr[middle].start_time) < comparableTimeStamp(timestamp)){
        end = middle-1;
        middle = Math.floor((start + end)/2)
    }else if(comparableTimeStamp(arr[middle].start_time) > comparableTimeStamp(timestamp)){
        start = middle+1;
        middle = Math.floor((start + end)/2)
    }else{
        return sortByDescendingOrder(resutt)
    }

  return  binarySearch(arr,timestamp,resutt,start,end)
}

export const filterDataByDescendingOrderOfDate= (data = [],timestamp)=>{
   if(data.length > 0){
        return binarySearch(data,timestamp)

   }
   return []
}