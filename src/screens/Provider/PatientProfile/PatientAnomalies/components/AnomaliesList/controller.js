import { convertToDate } from "../../utils";

export const convertDataToSectionList= (labeledList = [])=>{
    const dataDateSections = new Map();
    const result =[]

    for(let i = 0; i < labeledList.length; i++){
        const {time} = labeledList[i]

        const key = convertToDate(time)

        const value = dataDateSections.get(key);
        if(value === undefined){
            const section = []
            const item = labeledList[i]
            section.push(item)
            dataDateSections.set(key,section)
        }else{
            value.push(labeledList[i])
            dataDateSections.set(key,value)

        }
    }


    dataDateSections.forEach((value,key)=>{
        result.push({
            title:key,
            data:value
        })
    })
  

    return result
}

