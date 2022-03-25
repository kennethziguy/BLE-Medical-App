import moment from "moment";
import { convertToDateTime, convertToTime } from "../../utils";

export class AnomalyItemData{
    #itemData
    #labeledRanges = new Map()
    constructor(data = {}){
        this.#itemData = data;
    }
    getLabel(){
       const {label = null} = this.#itemData;
       return label === null ?this.#itemData.rhythm === "Normal"?'PVC':this.#itemData.rhythm :label
    }
    getLabelTime(){
        const {time = null} = this.#itemData;
        if(time !== null){
          

            return convertToTime(time)
        }
       return ""
    }

    getAnomalyPredList(){
        const {pvc_pred= null} = this.#itemData;
        
       return pvc_pred === null?[]:pvc_pred
    }

  getFirstLabeledData(){ //returns the first labeled segment in the data
    const {beat_positions = [],signal = []} = this.#itemData;
    let result = []
    if(beat_positions.length > 0){
        beat_positions.forEach((v,i)=>{
            const key ={
                min:v - 217,
                rpeak:v,
                max:v+217
            }
            const value = signal.slice(key.min,key.max + 1)
            this.#labeledRanges.set(key,[...value])

        })
        const [firstKey] =  this.#labeledRanges.keys()
        result = [...this.#labeledRanges.get(firstKey)]
    }else{
       const firtAnomalyIndex =  getLabelTypeIndex(this.getAnomalyPredList());
       const labeledValues = retrieveLabelValues(signal,firtAnomalyIndex)
       result  =  [...labeledValues.result]

       const key ={
           min:labeledValues.min,
           rpeak:labeledValues.rpeak,
           max:labeledValues.max
       }

       
       this.#labeledRanges.set(key,[...labeledValues.result])

    }
    return result
  }
    getAllDataPoints(){
        const result = []

        const {signal} = this.#itemData
        const values = [...signal];
        let iterator = this.#labeledRanges.keys();
        let {value} = iterator.next()
        let key = value;
        let hasLabel = key !== undefined?true:false
        let window = key.max;
       
     while(values.length > 0 ){

        const newValues = values.splice(0,window + 1 )
        if(newValues.length > 99){
            result.push({
                label:hasLabel,
                signal:values.splice(0,window + 1 ),
                rhythm:this.getLabel()
            })
        }

        key = iterator.next().value

        if(key !== undefined){
            window =  key.max
            hasLabel =  true

        }else{
            hasLabel = false
        }
        
     }


        return result.filter((v)=>{
            return v.signal.length > 0
         });
    }

    hasBeenReviewed(){
        const {prov_seen = ''} = this.#itemData
        return prov_seen.length > 0 ?prov_seen:"Needs Review"
    }

    getPatientNotesForProvider(){
        const {pat_notes_for_prov=null} = this.#itemData


        return pat_notes_for_prov === null || pat_notes_for_prov === ''?'':pat_notes_for_prov
    }
    getProviderNotesForPatient(){
        const {prov_notes_for_pat=null} = this.#itemData

        return prov_notes_for_pat === null || prov_notes_for_pat === ''?'':prov_notes_for_pat
    }

    getProviderNotes(){
        const {prov_notes_for_prov=null} = this.#itemData

        return prov_notes_for_prov === null || prov_notes_for_prov === ''?'':prov_notes_for_prov
    }
}



function getLabelTypeIndex(anomalyType = []){
    if(anomalyType.length > 0){
     if(anomalyType.includes('PVC')){
         return anomalyType.indexOf('PVC')
        }
         else if(anomalyType.includes('AFIB')){
           return anomalyType.indexOf('AFIB')
         }
         return anomalyType.indexOf('Normal')
    }
    return -1
   }
  function  retrieveLabelValues(rawECGData = [],index){
     let start;
     let end;
     let result;
     let rpeak; 
     if(index !== -1){
          start = 436 * index;
          end = (436 * (index + 1 ) ) - 1;
         result = rawECGData.slice(start,end + 1)
         rpeak = start + 1;
     }else{
         start = 0;
         end = 435;
         result = rawECGData.slice(start,end + 1)
         rpeak = 218;
     }

     if(result.length === 0){
        start = 0;
        end = 435;
        result = rawECGData.slice(start,end + 1)
        rpeak = 218;
     }

 
     return  {
         min:start,
         rpeak:rpeak,
         max:end,
         result:result
     }
   }