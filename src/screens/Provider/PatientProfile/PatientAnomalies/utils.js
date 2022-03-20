import moment from "moment"

export function  convertToDateTime(time){
    const dateArray = time.split(' ')
    const dateMinArray = dateArray[1].split(':')
    const itemDate =  moment(`${dateArray[0]} ${dateMinArray[0]}:${dateMinArray[1]}:${dateMinArray[2]}`).format('MMMM Do YYYY, h:mm:ss a')
    return itemDate
}

export function  convertToDate(time){
    const dateArray = time.split(' ')
    const dateMinArray = dateArray[1].split(':')
    const itemDate =  moment(`${dateArray[0]} ${dateMinArray[0]}:${dateMinArray[1]}:${dateMinArray[2]}`).format('MMM DD YYYY')
    return itemDate
}

export function  convertToTime(time){
    const dateArray = time.split(' ')
    const dateMinArray = dateArray[1].split(':')
    const itemDate =  moment(`${dateArray[0]} ${dateMinArray[0]}:${dateMinArray[1]}:${dateMinArray[2]}`).format('h:mm:ss a')
    return itemDate
}