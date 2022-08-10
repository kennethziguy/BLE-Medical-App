import moment from "moment";
import { updateModeltriggers } from "../../../../../../apis/modelTriggers/modelTriggers";
import { convertToDateTime, convertToTime } from "../../utils";
import {store} from '../../../../../../redux/index'

export class AnomalyItemData{

    itemData
    labeledRanges = new Map()
    assID
    firstLabelData
    originalSignal
    newLabel

    constructor(data = {},ID){
        const {signal,newLabel = undefined} = data
        this.itemData = data;
        this.assID = ID;
        this.firstLabelData = []
        this.originalSignal = signal
        this.newLabel = newLabel
        this.initFirstLabeledData()
    }
    getLabel(){
       const {label = null} = this.itemData;
       return this.newLabel?this.newLabel:label === null ?this.itemData.rhythm === "Normal"?'PVC':this.itemData.rhythm :label
    }
    getLabelTime(){
        const {time = null} = this.itemData;
        if(time !== null){
          

            return convertToTime(time)
        }
       return ""
    }

    getAnomalyPredList(){
        const {pvc_pred= null} = this.itemData;
        
       return pvc_pred === null?[]:pvc_pred
    }

  initFirstLabeledData(){ //returns the first labeled segment in the data
    const {beat_positions = [],signal = []} = this.itemData;
    let result = []
    if(beat_positions.length > 0){
        beat_positions.forEach((v,i)=>{
            const key ={
                min:v - 217,
                rpeak:v,
                max:v+217
            }
            const value = signal.slice(key.min,key.max + 1)
            this.firstLabelData = [...value]
            this.labeledRanges.set(key,[...value])
        })

        const [firstKey] =  this.labeledRanges.keys()
        result = [...this.labeledRanges.get(firstKey)]
    }else{
       const firtAnomalyIndex =  getLabelTypeIndex(this.getAnomalyPredList());

       const labeledValues = retrieveLabelValues(signal,firtAnomalyIndex)

       result  =  [...labeledValues.result]
       this.firstLabelData = [...labeledValues.result]

       const key ={
           min:labeledValues.min,
           rpeak:labeledValues.rpeak,
           max:labeledValues.max
       }

       this.labeledRanges.set(key,[...labeledValues.result])

    }

    return result
  }
  getFirstLabeledData(){
        return this.firstLabelData
    }
    getAllDataPoints(){
       
        const result = []
 
        const {signal} = this.itemData
        const values = [...signal];

        let iterator = Array.from(this.labeledRanges.keys());
        let prevMin;
        let prevMax;
        let count = 0;
        const isFalseLabel = iterator[0].min === 0

        if(isFalseLabel === true){
            result.push({
                label:false,
                signal:signal,
                rhythm:this.getLabel()
            }) 
        }else{
            for(let i = 0;i <= iterator.length;i++){
                //Get the index of the non-labelled graph 
            
                  prevMin = iterator[i - 1] !== undefined?iterator[i - 1].max + 1:0
         
                  prevMax = iterator[i] === undefined? signal.length:iterator[i].min - 1
      
                  result.push({
                      label:false,
                      signal:signal.slice(prevMin,prevMax + 1),
                      rhythm:this.getLabel()
                  })
                  count += signal.slice(prevMin,prevMax + 1).length

      
                    if(iterator[i] !== undefined){

                        result.push({
                            label:true,
                            signal:signal.slice(iterator[i].min,iterator[i].max ),
                            rhythm:this.getLabel()
                        })
                        count += signal.slice(iterator[i].min,iterator[i].max + 1).length
                    }
                   

              
      
          
            //   console.log(`orignal:${signal.length},left:${signal.length - count},iterator:${JSON.stringify(iterator[i])},length:${iterator.length},prevMin:${prevMin},prevMax:${prevMax}`)
      
                
             }
        }
      
        return result
   
    }

    hasBeenReviewed(){
        const {prov_seen = ''} = this.itemData
        return prov_seen.length > 0 ?prov_seen:"Needs Review"
    }

     setHasBeenReviewed(){
        if(this.itemData.hasOwnProperty('prov_seen')){
            this.itemData['prov_seen'] = "Reviewed"
            this.itemData['newLabel'] = this.newLabel

         
        }
    }
     setUnderReview(){
        if(this.itemData.hasOwnProperty('prov_seen'))
            this.itemData['prov_seen'] = "Under Review"
        
    }
    setNeedsReview(){
        if(this.itemData.hasOwnProperty('prov_seen'))
            this.itemData['prov_seen'] = "Needs Review"
        
    }

    setNewLabel(newLabel){
        console.log('newLabel',newLabel)
        this.newLabel = newLabel
    }
    getNewLabel(){
        return this.newLabel
    }

    getPatientNotesForProvider(){
        const {pat_notes_for_prov=null} = this.itemData


        return pat_notes_for_prov === null || pat_notes_for_prov === ''?'':pat_notes_for_prov
    }
    getProviderNotesForPatient(){
        const {prov_notes_for_pat=null} = this.itemData

        return prov_notes_for_pat === null || prov_notes_for_pat === ''?'':prov_notes_for_pat
    }

    getProviderNotes(){
        const {prov_notes_for_prov=null} = this.itemData

        return prov_notes_for_prov === null || prov_notes_for_prov === ''?'':prov_notes_for_prov
    }
   
    setPatientNotesForProvider(note){
        if(this.itemData.hasOwnProperty('pat_notes_for_prov') && typeof note === 'string')
            this.itemData['pat_notes_for_prov'] = note
    }

    setProviderNotesForPatient(note){
        if(this.itemData.hasOwnProperty('prov_notes_for_pat') && typeof note === 'string')
            this.itemData['prov_notes_for_pat'] = note
        
    }
    setProviderNotesForProvider(note){
        if(this.itemData.hasOwnProperty('prov_notes_for_prov') && typeof note === 'string')
            this.itemData['prov_notes_for_prov'] = note
    }
    async updateAPIAnomaly(){
        const token = store.getState().authRespObject.token;
        const {time = ''} = this.itemData
      try{
        await updateModeltriggers(this.itemData,this.assID,time,token)
      }catch(err){
          console.log('updateProviderAnomaly',err)
      }
    }

    getLabelDateTime(){
        const {time = ''} = this.itemData
       return convertToDateTime(time)
    }

      getAllDataPointsList(){
       
       return this.originalSignal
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